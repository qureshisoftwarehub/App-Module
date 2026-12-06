// Qureshi Software Hub: "Forgot password?" — client ki apni email (Gmail) par naya password rakhne ka link
// Email Gmail se jati hai: secret GMAIL_APP_PASSWORD (qureshisoftwarehub@gmail.com ka App Password).
// (Mutabadil: RESEND_API_KEY + RESET_FROM)
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.16";

const GMAIL_USER = "qureshisoftwarehub@gmail.com";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const EMAIL_DOMAIN = "users.qureshibrothers.digital";
const APP_URL = "https://apps.qureshibrothers.digital/";
const WAIT_MIN = 2; // ek account par 2 minute mein ek hi email
const DONE = { ok: true }; // hamesha yehi jawab, taake koi ye na jaan sake ke kaun sa number registered hai

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const gpass = (Deno.env.get("GMAIL_APP_PASSWORD") || "").replace(/\s+/g, "");
  const key = Deno.env.get("RESEND_API_KEY"), from = Deno.env.get("RESET_FROM");
  if (!gpass && !(key && from)) return json({ error: "not_ready" }, 503);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  let u = String(body.username || "").trim().toLowerCase().slice(0, 60);
  if (/^[+0-9 -]{10,15}$/.test(u)) u = u.replace(/[^0-9]/g, "").replace(/^92/, "0");
  if (u.length < 2) return json({ error: "Please write your mobile number or username first." }, 400);

  const { data: m } = await admin.from("hub_members").select("user_id, full_name, email, is_active, reset_sent_at").eq("username", u).maybeSingle();
  if (!m || !m.email || m.is_active === false) return json(DONE);
  if (m.reset_sent_at && Date.now() - new Date(m.reset_sent_at).getTime() < WAIT_MIN * 60e3) return json(DONE);

  const { data: link, error: lErr } = await admin.auth.admin.generateLink({ type: "recovery", email: `${u}@${EMAIL_DOMAIN}` });
  const tok = link?.properties?.hashed_token;
  if (lErr || !tok) { console.error("generateLink", lErr?.message); return json(DONE); }
  await admin.from("hub_members").update({ reset_sent_at: new Date().toISOString() }).eq("user_id", m.user_id);

  const url = `${APP_URL}#reset=${encodeURIComponent(tok)}`;
  const name = esc(String(m.full_name || "").slice(0, 60));
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#0b1f4d">
<h2 style="color:#0b47c9">Qureshi Software Hub</h2>
<p>Assalam o Alaikum${name ? " " + name : ""},</p>
<p>We got a request to reset the password for your account <b>${esc(u)}</b>.</p>
<p><a href="${url}" style="display:inline-block;background:#0b47c9;color:#fff;padding:12px 22px;border-radius:24px;text-decoration:none;font-weight:bold">Set a new password</a></p>
<p style="font-size:13px;color:#55678a">This link works one time and expires in 1 hour. If you did not ask for this, ignore this email. Your password will not change.</p>
</div>`;
  const subject = "Reset your Qureshi Software Hub password";
  try {
    if (gpass) {
      const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: GMAIL_USER, pass: gpass } });
      await t.sendMail({ from: `Qureshi Software Hub <${GMAIL_USER}>`, to: m.email, subject, html });
    } else {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [m.email], subject, html }),
      });
      if (!r.ok) console.error("resend", r.status, await r.text());
    }
  } catch (e) { console.error("mail", (e as Error).message); }
  return json(DONE);
});
