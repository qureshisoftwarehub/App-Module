// Qureshi Software Hub: website se aane wale ka 7 din ka apna demo (naam, shop, mobile, email, password)
// + hamesha free account: Qaza Namaz (body.free = "qn"; Irum 22 Dec) aur Rijal ul Fajr (body.free = "rf"; Irum 24 Dec):
//   username, mobile, email, city, password; rf mein madrasa ka naam (shop) aur malik ka naam (name) bhi
// + ek app ka demo (body.app = "<code>"; Irum 27 Dec): app ke alag link se, 7 din, sirf wohi app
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
// Demo nahi, sab ke liye free. org = madrasa/masjid: malik ka account, wo apne ustadon ke login bana sakta hai (hub-admin ki hadd tak).
// Qaza Namaz ka role "staff" jaan boojh kar: aage aur login nahi bana sakta.
const FREE_APPS: Record<string, { label: string; org: boolean }> = {
  qn: { label: "Qaza Namaz", org: false },
  rf: { label: "Rijal ul Fajr", org: true },
};
const isFree = (c: unknown): c is string => typeof c === "string" && Object.hasOwn(FREE_APPS, c);
const MAX_FREE_PER_HOUR = 200;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function karachiDate(addDays = 0): string {
  const d = new Date(Date.now() + 5 * 3600e3 + addDays * 864e5);
  return d.toISOString().slice(0, 10);
}

// Free account: is_trial nahi, license 2099 tak, fee 0, sirf wohi app. Pehchan: hub_licenses.features.free_account.
// deno-lint-ignore no-explicit-any
async function freeAccount(admin: any, code: string, body: Record<string, unknown>) {
  const app = FREE_APPS[code];
  const shop = String(body.shop || "").trim().slice(0, 60);
  const name = String(body.name || "").trim().slice(0, 60);
  const username = String(body.username || "").trim().toLowerCase();
  const phone = String(body.phone || "").replace(/[^0-9]/g, "").replace(/^92/, "0");
  const email = String(body.email || "").trim().toLowerCase().slice(0, 120);
  const city = String(body.city || "").trim().slice(0, 60);
  const password = String(body.password || "");

  if (app.org && shop.length < 2) return json({ error: "Please write the name of your madrasa or masjid" }, 400);
  if (app.org && name.length < 2) return json({ error: "Please write your name" }, 400);
  // Harf se shuru: mobile number wale username demo ke hain, c<number> Mobile Shop ke customers ke
  if (!/^[a-z][a-z0-9._-]{2,29}$/.test(username) || /^c[0-9]+$/.test(username)) return json({ error: "Username: 3-30 small English letters or numbers, no spaces, starting with a letter (e.g. ali.raza)" }, 400);
  if (!/^03\d{9}$/.test(phone)) return json({ error: "Please write mobile number like 03001234567 (11 digits)" }, 400);
  if (!EMAIL_RE.test(email)) return json({ error: "Please write a correct Gmail (e.g. name@gmail.com). Password reset link comes here." }, 400);
  if (city.length < 2) return json({ error: "Please write your city" }, 400);
  if (password.length < 6) return json({ error: "Password must be at least 6 characters" }, 400);

  const TAKEN = "This username is already taken. Please choose another one, or log in if it is yours.";
  const { data: taken } = await admin.from("hub_members").select("user_id").eq("username", username).maybeSingle();
  if (taken) return json({ error: TAKEN, exists: true }, 409);

  const hourAgo = new Date(Date.now() - 3600e3).toISOString();
  const { count } = await admin.from("hub_licenses").select("id", { count: "exact", head: true }).contains("features", { free_account: true }).gte("created_at", hourAgo);
  if ((count ?? 0) >= MAX_FREE_PER_HOUR) return json({ error: "Too many new accounts right now. Please try again after some time." }, 429);

  const { data: biz, error: bErr } = await admin.from("hub_businesses")
    .insert({ name: app.org ? shop : username, owner_name: app.org ? name : username, phone, city, notes: `${app.label} free account (khud banaya)` }).select("id").single();
  if (bErr || !biz) return json({ error: bErr?.message || "Could not create account" }, 400);

  const { data: created, error: uErr } = await admin.auth.admin.createUser({
    email: `${username}@${EMAIL_DOMAIN}`, password, email_confirm: true,
    user_metadata: { full_name: app.org ? name : username, username, hub: true, free_account: true, contact_email: email },
  });
  if (uErr || !created.user) {
    await admin.from("hub_businesses").delete().eq("id", biz.id);
    return json({ error: /already/i.test(uErr?.message || "") ? TAKEN : (uErr?.message || "Could not create account") }, 400);
  }
  const { error: mErr } = await admin.from("hub_members").insert({ user_id: created.user.id, business_id: biz.id, role: app.org ? "owner" : "staff", full_name: app.org ? name : username, username, email });
  const { error: lErr } = await admin.from("hub_licenses").insert({ business_id: biz.id, module_code: code, plan: "yearly", fee_amount: 0, expires_on: "2099-12-31", features: { free_account: true } });
  if (mErr || lErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    await admin.from("hub_businesses").delete().eq("id", biz.id);
    return json({ error: (mErr || lErr)!.message }, 400);
  }
  return json({ ok: true, username });
}

// Isi number ka demo pehle se hai aur ab doosri app ke link se aaya: password sahi ho to ye app bhi 7 din ke liye. Har app ek hi dafa.
// deno-lint-ignore no-explicit-any
async function addApp(admin: any, userId: string, phone: string, password: string, code: string) {
  const login = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false } });
  const { data: s } = await login.auth.signInWithPassword({ email: `${phone}@${EMAIL_DOMAIN}`, password });
  if (s?.user?.id !== userId) return json({ error: "An account already exists with this number. Please write the password of that account, or tap Log in.", exists: true }, 409);
  await login.auth.signOut({ scope: "local" });
  const { data: m } = await admin.from("hub_members").select("business_id, role, hub_businesses(is_trial)").eq("user_id", userId).single();
  if (m?.role === "owner" && m.hub_businesses?.is_trial) {
    const { error } = await admin.from("hub_licenses").upsert(
      { business_id: m.business_id, module_code: code, plan: "monthly", fee_amount: 0, expires_on: karachiDate(TRIAL_DAYS) },
      { onConflict: "business_id,module_code", ignoreDuplicates: true });
    if (error) return json({ error: error.message }, 400);
  }
  return json({ ok: true, username: phone });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  if (isFree(body.free)) return await freeAccount(admin, body.free, body);
  const name = String(body.name || "").trim().slice(0, 60);
  const shop = String(body.shop || "").trim().slice(0, 60);
  const phone = String(body.phone || "").replace(/[^0-9]/g, "").replace(/^92/, "0");
  const password = String(body.password || "");
  const email = String(body.email || "").trim().toLowerCase().slice(0, 120);

  if (name.length < 2) return json({ error: "Please write your name" }, 400);
  if (shop.length < 2) return json({ error: "Please write your shop / business name" }, 400);
  if (!/^03\d{9}$/.test(phone)) return json({ error: "Please write mobile number like 03001234567 (11 digits)" }, 400);
  if (password.length < 6) return json({ error: "Password must be at least 6 characters" }, 400);
  if (email && !EMAIL_RE.test(email)) return json({ error: "Please write a correct email (e.g. name@gmail.com). Password reset link comes here." }, 400);

  // Alag link (/?app=<code>, ms/app.html): sirf wohi app
  let app: { code: string; name: string } | null = null;
  if (body.app) {
    const { data } = await admin.from("hub_modules").select("code, name").eq("code", String(body.app)).eq("is_available", true).maybeSingle();
    if (!data || isFree(data.code)) return json({ error: "Demo is not available for this app" }, 400);
    app = data;
  }

  // Ek number se ek hi demo
  const { data: taken } = await admin.from("hub_members").select("user_id").eq("username", phone).maybeSingle();
  if (taken && app) return await addApp(admin, taken.user_id, phone, password, app.code);
  if (taken) return json({ error: "A demo already exists with this number. Tap Log in and use this number and your password.", exists: true }, 409);

  const hourAgo = new Date(Date.now() - 3600e3).toISOString();
  const { count } = await admin.from("hub_businesses").select("id", { count: "exact", head: true }).eq("is_trial", true).gte("created_at", hourAgo);
  if ((count ?? 0) >= MAX_PER_HOUR) return json({ error: "Too many demos right now. Please try again after some time." }, 429);

  const { data: biz, error: bErr } = await admin.from("hub_businesses")
    .insert({ name: shop, owner_name: name, phone, is_trial: true, notes: app ? `${app.name} ke link se demo (7 din)` : "Website se demo (7 din)" }).select("id").single();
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
  const { data: mods } = app ? { data: [app] } : await admin.from("hub_modules").select("code").eq("is_available", true).not("code", "in", `(${Object.keys(FREE_APPS).join(",")})`);
  const exp = karachiDate(TRIAL_DAYS);
  const { error: lErr } = await admin.from("hub_licenses").insert((mods || []).map((m) => ({ business_id: biz.id, module_code: m.code, plan: "monthly", fee_amount: 0, expires_on: exp })));
  if (mErr || lErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    await admin.from("hub_businesses").delete().eq("id", biz.id);
    return json({ error: (mErr || lErr)!.message }, 400);
  }
  return json({ ok: true, username: phone, expires_on: exp });
});
