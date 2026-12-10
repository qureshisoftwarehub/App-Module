// Mobile Shop: customer apna login khud banata hai (ya password bhool jaye to naya rakhta hai).
// Shart: dukan ne pehle se us ka mobile number aur CNIC customer record mein save kiya ho.
// Customer hub_members mein nahi jata; sirf ms_customer_logins mein (apni qisten dekhne ke liye).
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const EMAIL_DOMAIN = "users.qureshibrothers.digital";
const MAX_FAILS_PER_HOUR = 8; // ek number par ghalat koshishen
const MAX_FAILS_ALL_PER_HOUR = 200; // sab numbers mila kar

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const phone = String(body.phone || "").replace(/[^0-9]/g, "").replace(/^92/, "0");
  const cnic = String(body.cnic || "").replace(/[^0-9]/g, "");
  const password = String(body.password || "");

  if (!/^03\d{9}$/.test(phone)) return json({ error: "Please write mobile number like 03001234567 (11 digits)" }, 400);
  if (!/^\d{13}$/.test(cnic)) return json({ error: "Please write your CNIC number (13 digits)" }, 400);
  if (password.length < 6) return json({ error: "Password must be at least 6 characters" }, 400);

  const hourAgo = new Date(Date.now() - 3600e3).toISOString();
  const [{ count: mine }, { count: all }] = await Promise.all([
    admin.from("ms_customer_login_attempts").select("id", { count: "exact", head: true }).eq("phone", phone).eq("ok", false).gte("created_at", hourAgo),
    admin.from("ms_customer_login_attempts").select("id", { count: "exact", head: true }).eq("ok", false).gte("created_at", hourAgo),
  ]);
  if ((mine ?? 0) >= MAX_FAILS_PER_HOUR || (all ?? 0) >= MAX_FAILS_ALL_PER_HOUR)
    return json({ error: "Too many tries. Please try again after one hour." }, 429);

  const { data: rows, error: mErr } = await admin.rpc("ms_customer_match", { p_phone: phone, p_cnic: cnic });
  if (mErr) return json({ error: mErr.message }, 400);
  if (!rows || !rows.length) {
    await admin.from("ms_customer_login_attempts").insert({ phone, ok: false });
    return json({ error: "not_found" }, 404);
  }

  // Pehle se login hai? To naya password (bhool jane par yahi tareeqa)
  const { data: old } = await admin.from("ms_customer_logins").select("user_id").eq("phone", phone).limit(1).maybeSingle();
  let userId = old?.user_id as string | undefined;
  let reset = false;
  if (userId) {
    const { error } = await admin.auth.admin.updateUserById(userId, { password });
    if (error) return json({ error: error.message }, 400);
    reset = true;
  } else {
    const { data: created, error } = await admin.auth.admin.createUser({
      email: `c${phone}@${EMAIL_DOMAIN}`, password, email_confirm: true,
      user_metadata: { full_name: rows[0].name, username: phone, ms_customer: true },
    });
    if (error || !created.user) return json({ error: /already/i.test(error?.message || "") ? "A login already exists with this number. Please tap Log in." : (error?.message || "Could not create login") }, 400);
    userId = created.user.id;
  }

  const links = rows.map((r: { customer_id: string; business_id: string }) => ({
    user_id: userId, business_id: r.business_id, customer_id: r.customer_id, phone, updated_at: new Date().toISOString(),
  }));
  const { error: lErr } = await admin.from("ms_customer_logins").upsert(links, { onConflict: "user_id,customer_id" });
  if (lErr) {
    if (!reset) await admin.auth.admin.deleteUser(userId!);
    return json({ error: lErr.message }, 400);
  }
  await admin.from("ms_customer_login_attempts").insert({ phone, ok: true });
  return json({ ok: true, reset, username: phone });
});
