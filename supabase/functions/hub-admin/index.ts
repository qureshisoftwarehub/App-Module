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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: who, error: whoErr } = await admin.auth.getUser(token);
  if (whoErr || !who?.user) return json({ error: "Login zaroori hai" }, 401);
  const me = who.user.id;

  const { data: sa } = await admin.from("hub_super_admins").select("user_id").eq("user_id", me).maybeSingle();
  const isSuper = !!sa;
  const { data: myMem } = await admin.from("hub_members").select("business_id, role, is_active").eq("user_id", me).maybeSingle();
  const isOwner = !!myMem && myMem.role === "owner" && myMem.is_active;

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Ghalat request" }, 400); }
  const action = String(body.action || "");

  // Malik sirf apne business ke staff par kaam kar sakta hai
  async function canManage(userId: string): Promise<boolean> {
    if (isSuper) return true;
    if (!isOwner) return false;
    const { data: t } = await admin.from("hub_members").select("business_id, role").eq("user_id", userId).maybeSingle();
    return !!t && t.business_id === myMem!.business_id && t.role === "staff";
  }

  if (action === "create_user") {
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const fullName = String(body.full_name || "").trim();
    let role = String(body.role || "staff");
    let businessId = String(body.business_id || "");
    if (!isSuper) {
      if (!isOwner) return json({ error: "Ijazat nahi" }, 403);
      role = "staff";
      businessId = myMem!.business_id;
    }
    if (!["owner", "staff"].includes(role)) return json({ error: "Role ghalat" }, 400);
    if (!USERNAME_RE.test(username)) return json({ error: "Username 3-30 harf: chhote angrezi harf, number, . _ -" }, 400);
    if (password.length < 6) return json({ error: "Password kam az kam 6 harf" }, 400);
    const { data: biz } = await admin.from("hub_businesses").select("id").eq("id", businessId).maybeSingle();
    if (!biz) return json({ error: "Business nahi mila" }, 400);
    const { data: taken } = await admin.from("hub_members").select("user_id").eq("username", username).maybeSingle();
    if (taken) return json({ error: "Ye username pehle se hai" }, 409);

    const { data: created, error } = await admin.auth.admin.createUser({
      email: `${username}@${EMAIL_DOMAIN}`, password, email_confirm: true,
      user_metadata: { full_name: fullName, username, hub: true },
    });
    if (error || !created.user) return json({ error: error?.message || "Account nahi bana" }, 400);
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
    if (password.length < 6) return json({ error: "Password kam az kam 6 harf" }, 400);
    if (!(await canManage(userId))) return json({ error: "Ijazat nahi" }, 403);
    const { error } = await admin.auth.admin.updateUserById(userId, { password });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === "set_active") {
    const userId = String(body.user_id || "");
    const active = !!body.active;
    if (!(await canManage(userId))) return json({ error: "Ijazat nahi" }, 403);
    const { error } = await admin.from("hub_members").update({ is_active: active }).eq("user_id", userId);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === "list_staff") {
    if (!isOwner && !isSuper) return json({ error: "Ijazat nahi" }, 403);
    const bid = isSuper ? String(body.business_id || "") : myMem!.business_id;
    const { data, error } = await admin.from("hub_members")
      .select("user_id, username, full_name, role, is_active, last_seen_at").eq("business_id", bid).order("created_at");
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true, members: data });
  }

  if (action === "change_username") {
    // Super admin apna ya kisi ka bhi username badal sakta hai
    if (!isSuper) return json({ error: "Ijazat nahi" }, 403);
    const userId = String(body.user_id || me);
    const username = String(body.username || "").trim().toLowerCase();
    if (!USERNAME_RE.test(username)) return json({ error: "Username 3-30 harf: chhote angrezi harf, number, . _ -" }, 400);
    const email = `${username}@${EMAIL_DOMAIN}`;
    const { data: taken } = await admin.from("hub_members").select("user_id").eq("username", username).maybeSingle();
    if (taken && taken.user_id !== userId) return json({ error: "Ye username pehle se hai" }, 409);
    const { error } = await admin.auth.admin.updateUserById(userId, { email, email_confirm: true });
    if (error) return json({ error: /already/i.test(error.message) ? "Ye username pehle se hai" : error.message }, 400);
    await admin.from("hub_members").update({ username }).eq("user_id", userId);
    return json({ ok: true, username });
  }

  if (action === "delete_trial") {
    // Sirf demo (is_trial) business ka saara data aur us ke logins mitao
    if (!isSuper) return json({ error: "Ijazat nahi" }, 403);
    const bid = String(body.business_id || "");
    const { data: b } = await admin.from("hub_businesses").select("id, is_trial").eq("id", bid).maybeSingle();
    if (!b) return json({ error: "Business nahi mila" }, 400);
    if (!b.is_trial) return json({ error: "Ye demo nahi, asli client hai. Isay yahan se nahi mitaya ja sakta." }, 400);
    const { data: mem } = await admin.from("hub_members").select("user_id").eq("business_id", bid);
    for (const m of mem || []) await admin.auth.admin.deleteUser(m.user_id);
    const { error } = await admin.from("hub_businesses").delete().eq("id", bid);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: "Action nahi pehchana" }, 400);
});
