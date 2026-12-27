// Qureshi Software Hub: accounts sirf yahan se bante hain (koi khud sign up nahi kar sakta)
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const EMAIL_DOMAIN = "users.qureshibrothers.digital";
const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,29}$/;
// Irum 10 Dec: malik khud zyada se zyada 2 chalu staff bana sakta hai (Super Admin par koi had nahi)
const MAX_STAFF = 2;
const MAX_STAFF_REPAIR = 15; // Mobile Repairing Shop: har ustad ka apna login

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: who, error: whoErr } = await admin.auth.getUser(token);
  if (whoErr || !who?.user) return json({ error: "Please log in first" }, 401);
  const me = who.user.id;

  const { data: sa } = await admin.from("hub_super_admins").select("user_id").eq("user_id", me).maybeSingle();
  const isSuper = !!sa;
  const { data: myMem } = await admin.from("hub_members").select("business_id, role, is_active").eq("user_id", me).maybeSingle();
  const isOwner = !!myMem && myMem.role === "owner" && myMem.is_active;

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const action = String(body.action || "");

  // Demo account (demo / 12345): Irum clients ko dikhati hai, is se logins/password nahi badalte
  if (!isSuper && myMem && ["create_user", "reset_password", "set_active", "change_username"].includes(action)) {
    const { data: myBiz } = await admin.from("hub_businesses").select("is_demo").eq("id", myMem.business_id).maybeSingle();
    if (myBiz?.is_demo) return json({ error: "This is a demo account. Logins and passwords cannot be changed in the demo." }, 403);
  }

  // Malik sirf apne business ke staff par kaam kar sakta hai
  async function canManage(userId: string): Promise<boolean> {
    if (isSuper) return true;
    if (!isOwner) return false;
    const { data: t } = await admin.from("hub_members").select("business_id, role").eq("user_id", userId).maybeSingle();
    return !!t && t.business_id === myMem!.business_id && t.role === "staff";
  }

  async function maxStaff(bid: string): Promise<number> {
    const { data } = await admin.from("hub_licenses").select("module_code").eq("business_id", bid).eq("module_code", "mr").eq("is_enabled", true).maybeSingle();
    return data ? MAX_STAFF_REPAIR : MAX_STAFF;
  }

  if (action === "create_user") {
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const fullName = String(body.full_name || "").trim();
    let role = String(body.role || "staff");
    let businessId = String(body.business_id || "");
    if (!isSuper) {
      if (!isOwner) return json({ error: "Not allowed" }, 403);
      role = "staff";
      businessId = myMem!.business_id;
    }
    if (!["owner", "staff"].includes(role)) return json({ error: "Wrong role" }, 400);
    if (!USERNAME_RE.test(username)) return json({ error: "Username 3-30 characters: small English letters, numbers, . _ -" }, 400);
    if (password.length < 6) return json({ error: "Password must be at least 6 characters" }, 400);
    const { data: biz } = await admin.from("hub_businesses").select("id").eq("id", businessId).maybeSingle();
    if (!biz) return json({ error: "Business not found" }, 400);
    if (!isSuper && role === "staff") {
      const { count } = await admin.from("hub_members").select("user_id", { count: "exact", head: true }).eq("business_id", businessId).eq("role", "staff").eq("is_active", true);
      const max = await maxStaff(businessId);
      if ((count || 0) >= max) return json({ error: `You can have up to ${max} staff. Turn off an old staff login, or contact Qureshi Software Hub for more.` }, 400);
    }
    const { data: taken } = await admin.from("hub_members").select("user_id").eq("username", username).maybeSingle();
    if (taken) return json({ error: "This username is already taken" }, 409);

    const { data: created, error } = await admin.auth.admin.createUser({
      email: `${username}@${EMAIL_DOMAIN}`, password, email_confirm: true,
      user_metadata: { full_name: fullName, username, hub: true },
    });
    if (error || !created.user) return json({ error: error?.message || "Account could not be created" }, 400);
    const { error: mErr } = await admin.from("hub_members").insert({
      user_id: created.user.id, business_id: businessId, role, full_name: fullName || null, username,
    });
    if (mErr) {
      await admin.auth.admin.deleteUser(created.user.id);
      return json({ error: mErr.message }, 400);
    }
    return json({ ok: true, user_id: created.user.id });
  }

  if (action === "reset_password") {
    const userId = String(body.user_id || "");
    const password = String(body.password || "");
    if (password.length < 6) return json({ error: "Password must be at least 6 characters" }, 400);
    if (!(await canManage(userId))) return json({ error: "Not allowed" }, 403);
    const { error } = await admin.auth.admin.updateUserById(userId, { password });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === "set_active") {
    const userId = String(body.user_id || "");
    const active = !!body.active;
    if (!(await canManage(userId))) return json({ error: "Not allowed" }, 403);
    if (!isSuper && active) {
      const { count } = await admin.from("hub_members").select("user_id", { count: "exact", head: true }).eq("business_id", myMem!.business_id).eq("role", "staff").eq("is_active", true).neq("user_id", userId);
      const max = await maxStaff(myMem!.business_id);
      if ((count || 0) >= max) return json({ error: `You can have up to ${max} active staff. Turn off another staff login first.` }, 400);
    }
    const { error } = await admin.from("hub_members").update({ is_active: active }).eq("user_id", userId);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === "list_staff") {
    if (!isOwner && !isSuper) return json({ error: "Not allowed" }, 403);
    const bid = isSuper ? String(body.business_id || "") : myMem!.business_id;
    const { data, error } = await admin.from("hub_members")
      .select("user_id, username, full_name, role, is_active, last_seen_at").eq("business_id", bid).order("created_at");
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true, members: data });
  }

  if (action === "change_username") {
    // Super admin kisi ka bhi; malik apne staff ka; har user apna khud (Irum 10 Dec)
    const userId = String(body.user_id || me);
    if (!isSuper && userId !== me && !(await canManage(userId))) return json({ error: "Not allowed" }, 403);
    if (!isSuper && !myMem?.is_active) return json({ error: "Not allowed" }, 403);
    const username = String(body.username || "").trim().toLowerCase();
    if (!USERNAME_RE.test(username)) return json({ error: "Username 3-30 characters: small English letters, numbers, . _ -" }, 400);
    const email = `${username}@${EMAIL_DOMAIN}`;
    const { data: taken } = await admin.from("hub_members").select("user_id").eq("username", username).maybeSingle();
    if (taken && taken.user_id !== userId) return json({ error: "This username is already taken" }, 409);
    const { error } = await admin.auth.admin.updateUserById(userId, { email, email_confirm: true });
    if (error) return json({ error: /already/i.test(error.message) ? "This username is already taken" : error.message }, 400);
    await admin.from("hub_members").update({ username }).eq("user_id", userId);
    return json({ ok: true, username });
  }

  if (action === "investor_my_username") {
    // Mobile Shop investor apna username khud badle (Irum 22 Dec); password wo app se khud badalta hai
    const { data: inv } = await admin.from("ms_investors").select("id, business_id, login_active").eq("user_id", me).maybeSingle();
    if (!inv || !inv.login_active) return json({ error: "Not allowed" }, 403);
    const { data: ib } = await admin.from("hub_businesses").select("is_demo").eq("id", inv.business_id).maybeSingle();
    if (ib?.is_demo) return json({ error: "This is a demo account. Logins and passwords cannot be changed in the demo." }, 403);
    const username = String(body.username || "").trim().toLowerCase();
    if (!USERNAME_RE.test(username)) return json({ error: "Username 3-30 characters: small English letters, numbers, . _ -" }, 400);
    const { data: t1 } = await admin.from("hub_members").select("user_id").eq("username", username).maybeSingle();
    const { data: t2 } = await admin.from("ms_investors").select("id").eq("login_name", username).neq("id", inv.id).maybeSingle();
    if (t1 || t2) return json({ error: "This username is already taken" }, 409);
    const { error } = await admin.auth.admin.updateUserById(me, { email: `${username}@${EMAIL_DOMAIN}`, email_confirm: true });
    if (error) return json({ error: /already/i.test(error.message) ? "This username is already taken" : error.message }, 400);
    await admin.from("ms_investors").update({ login_name: username }).eq("id", inv.id);
    return json({ ok: true, username });
  }

  if (action === "investor_login" || action === "investor_login_active") {
    // Mobile Shop: malik apne investor ka login banaye / password badle / band-chalu kare.
    // Investor hub_members mein nahi hota (is liye dukan ka koi data RLS se nahi parh sakta), sirf ms_investor_me se apna hisaab.
    const invId = String(body.investor_id || "");
    const { data: inv } = await admin.from("ms_investors").select("id, business_id, name, user_id, login_name").eq("id", invId).maybeSingle();
    if (!inv) return json({ error: "Investor not found" }, 400);
    if (!isSuper && !(isOwner && myMem!.business_id === inv.business_id)) return json({ error: "Not allowed" }, 403);
    if (!isSuper) {
      const { data: myBiz } = await admin.from("hub_businesses").select("is_demo").eq("id", inv.business_id).maybeSingle();
      if (myBiz?.is_demo) return json({ error: "This is a demo account. Logins and passwords cannot be changed in the demo." }, 403);
    }
    if (action === "investor_login_active") {
      const { error } = await admin.from("ms_investors").update({ login_active: !!body.active }).eq("id", invId);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }
    const username = String(body.username || inv.login_name || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!USERNAME_RE.test(username)) return json({ error: "Username 3-30 characters: small English letters, numbers, . _ -" }, 400);
    if (password.length < 6) return json({ error: "Password must be at least 6 characters" }, 400);
    const { data: t1 } = await admin.from("hub_members").select("user_id").eq("username", username).maybeSingle();
    const { data: t2 } = await admin.from("ms_investors").select("id").eq("login_name", username).neq("id", invId).maybeSingle();
    if ((t1 && t1.user_id !== inv.user_id) || t2) return json({ error: "This username is already taken" }, 409);
    const email = `${username}@${EMAIL_DOMAIN}`;
    if (inv.user_id) {
      const { error } = await admin.auth.admin.updateUserById(inv.user_id, { email, email_confirm: true, password });
      if (error) return json({ error: /already/i.test(error.message) ? "This username is already taken" : error.message }, 400);
    } else {
      const { data: created, error } = await admin.auth.admin.createUser({
        email, password, email_confirm: true,
        user_metadata: { full_name: inv.name, username, ms_investor: true },
      });
      if (error || !created.user) return json({ error: /already/i.test(error?.message || "") ? "This username is already taken" : (error?.message || "Login could not be created") }, 400);
      const { error: uErr } = await admin.from("ms_investors").update({ user_id: created.user.id }).eq("id", invId);
      if (uErr) { await admin.auth.admin.deleteUser(created.user.id); return json({ error: uErr.message }, 400); }
    }
    const { error: lErr } = await admin.from("ms_investors").update({ login_name: username, login_active: true }).eq("id", invId);
    if (lErr) return json({ error: lErr.message }, 400);
    return json({ ok: true, username });
  }

  if (action === "create_demo") {
    // Irum 12 Dec: Super Admin client ke liye apni marzi ka username/password wala demo banaye (is_trial, data online save)
    if (!isSuper) return json({ error: "Not allowed" }, 403);
    const name = String(body.name || "").trim().slice(0, 60);
    const shop = String(body.shop || "").trim().slice(0, 60);
    // Irum 12 Dec: demo ka username = client ka mobile number
    const phone = String(body.phone || "").replace(/[^0-9]/g, "").replace(/^92/, "0");
    const username = phone;
    const password = String(body.password || "");
    const days = Math.min(Math.max(Math.round(Number(body.days) || 7), 1), 60);
    const codes = Array.isArray(body.modules) ? (body.modules as unknown[]).map(String) : [];
    if (name.length < 2) return json({ error: "Client ka naam likhein" }, 400);
    if (shop.length < 2) return json({ error: "Shop ka naam likhein" }, 400);
    if (!/^03\d{9}$/.test(phone)) return json({ error: "Mobile number aise likhein: 03001234567 (11 hindse)" }, 400);
    if (password.length < 6) return json({ error: "Password kam se kam 6 harf/number" }, 400);
    const { data: mods } = await admin.from("hub_modules").select("code").eq("is_available", true);
    const pick = (mods || []).map((m) => m.code).filter((c) => !codes.length || codes.includes(c));
    if (!pick.length) return json({ error: "Kam se kam ek app chunein" }, 400);
    const { data: taken } = await admin.from("hub_members").select("user_id").eq("username", username).maybeSingle();
    if (taken) return json({ error: "Is mobile number se pehle se login bana hua hai" }, 409);
    const { data: biz, error: bErr } = await admin.from("hub_businesses")
      .insert({ name: shop, owner_name: name, phone, is_trial: true, notes: `Super Admin ne demo banaya (${days} din)` }).select("id").single();
    if (bErr || !biz) return json({ error: bErr?.message || "Demo nahi bana" }, 400);
    const { data: created, error: uErr } = await admin.auth.admin.createUser({
      email: `${username}@${EMAIL_DOMAIN}`, password, email_confirm: true,
      user_metadata: { full_name: name, username, hub: true, trial: true },
    });
    if (uErr || !created.user) {
      await admin.from("hub_businesses").delete().eq("id", biz.id);
      return json({ error: /already/i.test(uErr?.message || "") ? "Is mobile number se pehle se login bana hua hai" : (uErr?.message || "Login nahi bana") }, 400);
    }
    const exp = new Date(Date.now() + 5 * 3600e3 + days * 864e5).toISOString().slice(0, 10);
    const { error: mErr } = await admin.from("hub_members").insert({ user_id: created.user.id, business_id: biz.id, role: "owner", full_name: name, username });
    const { error: lErr } = mErr ? { error: null } : await admin.from("hub_licenses").insert(pick.map((c) => ({ business_id: biz.id, module_code: c, plan: "monthly", fee_amount: 0, expires_on: exp })));
    if (mErr || lErr) {
      await admin.auth.admin.deleteUser(created.user.id);
      await admin.from("hub_businesses").delete().eq("id", biz.id);
      return json({ error: (mErr || lErr)!.message }, 400);
    }
    return json({ ok: true, business_id: biz.id, username, expires_on: exp });
  }

  if (action === "view_as") {
    // Irum 12 Dec: "Dekho" — Super Admin demo client ki app bina password khol kar dekhe. Sirf demo (is_trial) business.
    // Magic link (OTP) wala login: hub_my_context / hub_module_opened is par client ka "aakhri istemal" nahi badalte.
    if (!isSuper) return json({ error: "Not allowed" }, 403);
    const bid = String(body.business_id || "");
    const { data: b } = await admin.from("hub_businesses").select("id, is_trial").eq("id", bid).maybeSingle();
    if (!b) return json({ error: "Business not found" }, 400);
    if (!b.is_trial) return json({ error: "Sirf demo client ko yahan se dekh sakte hain" }, 400);
    const { data: m } = await admin.from("hub_members").select("user_id").eq("business_id", bid).eq("role", "owner").order("created_at").limit(1).maybeSingle();
    if (!m) return json({ error: "Is demo ka login nahi mila" }, 400);
    const { data: u } = await admin.auth.admin.getUserById(m.user_id);
    if (!u?.user?.email) return json({ error: "Is demo ka login nahi mila" }, 400);
    const { data: link, error } = await admin.auth.admin.generateLink({ type: "magiclink", email: u.user.email });
    if (error || !link?.properties?.hashed_token) return json({ error: error?.message || "Nahi khula" }, 400);
    return json({ ok: true, token_hash: link.properties.hashed_token });
  }

  if (action === "delete_trial") {
    // Sirf demo (is_trial) business ka saara data aur us ke logins mitao
    if (!isSuper) return json({ error: "Not allowed" }, 403);
    const bid = String(body.business_id || "");
    const { data: b } = await admin.from("hub_businesses").select("id, is_trial").eq("id", bid).maybeSingle();
    if (!b) return json({ error: "Business not found" }, 400);
    if (!b.is_trial) return json({ error: "This is a real client, not a demo. It cannot be deleted from here." }, 400);
    const { data: mem } = await admin.from("hub_members").select("user_id").eq("business_id", bid);
    for (const m of mem || []) await admin.auth.admin.deleteUser(m.user_id);
    const { error } = await admin.from("hub_businesses").delete().eq("id", bid);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: "Unknown action" }, 400);
});
