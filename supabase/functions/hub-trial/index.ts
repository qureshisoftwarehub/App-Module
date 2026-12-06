// Qureshi Software Hub: website se aane wale ka 7 din ka apna demo (naam, shop, mobile, email, password)
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const EMAIL_DOMAIN = "users.qureshibrothers.digital";
const TRIAL_DAYS = 7;
const MAX_PER_HOUR = 30; // ghalat istemal rokne ke liye

function karachiDate(addDays = 0): string {
  const d = new Date(Date.now() + 5 * 3600e3 + addDays * 864e5);
  return d.toISOString().slice(0, 10);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const name = String(body.name || "").trim().slice(0, 60);
  const shop = String(body.shop || "").trim().slice(0, 60);
  const phone = String(body.phone || "").replace(/[^0-9]/g, "").replace(/^92/, "0");
  const password = String(body.password || "");
  const email = String(body.email || "").trim().toLowerCase().slice(0, 120);

  if (name.length < 2) return json({ error: "Please write your name" }, 400);
  if (shop.length < 2) return json({ error: "Please write your shop / business name" }, 400);
  if (!/^03\d{9}$/.test(phone)) return json({ error: "Please write mobile number like 03001234567 (11 digits)" }, 400);
  if (password.length < 6) return json({ error: "Password must be at least 6 characters" }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: "Please write a correct email (e.g. name@gmail.com). Password reset link comes here." }, 400);

  // Ek number se ek hi demo
  const { data: taken } = await admin.from("hub_members").select("user_id").eq("username", phone).maybeSingle();
  if (taken) return json({ error: "A demo already exists with this number. Tap Log in and use this number and your password.", exists: true }, 409);

  const hourAgo = new Date(Date.now() - 3600e3).toISOString();
  const { count } = await admin.from("hub_businesses").select("id", { count: "exact", head: true }).eq("is_trial", true).gte("created_at", hourAgo);
  if ((count ?? 0) >= MAX_PER_HOUR) return json({ error: "Too many demos right now. Please try again after some time." }, 429);

  const { data: biz, error: bErr } = await admin.from("hub_businesses")
    .insert({ name: shop, owner_name: name, phone, is_trial: true, notes: "Website se demo (7 din)" }).select("id").single();
  if (bErr || !biz) return json({ error: bErr?.message || "Could not create demo" }, 400);

  const { data: created, error: uErr } = await admin.auth.admin.createUser({
    email: `${phone}@${EMAIL_DOMAIN}`, password, email_confirm: true,
    user_metadata: { full_name: name, username: phone, hub: true, trial: true, contact_email: email },
  });
  if (uErr || !created.user) {
    await admin.from("hub_businesses").delete().eq("id", biz.id);
    return json({ error: /already/i.test(uErr?.message || "") ? "An account already exists with this number. Please log in." : (uErr?.message || "Could not create account") }, 400);
  }
  const { error: mErr } = await admin.from("hub_members").insert({ user_id: created.user.id, business_id: biz.id, role: "owner", full_name: name, username: phone, email: email || null });
  const { data: mods } = await admin.from("hub_modules").select("code").eq("is_available", true);
  const exp = karachiDate(TRIAL_DAYS);
  const { error: lErr } = await admin.from("hub_licenses").insert((mods || []).map((m) => ({ business_id: biz.id, module_code: m.code, plan: "monthly", fee_amount: 0, expires_on: exp })));
  if (mErr || lErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    await admin.from("hub_businesses").delete().eq("id", biz.id);
    return json({ error: (mErr || lErr)!.message }, 400);
  }
  return json({ ok: true, username: phone, expires_on: exp });
});
