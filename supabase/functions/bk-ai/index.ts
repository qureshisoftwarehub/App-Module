// Bike-Workshop (bk): awaaz ke liye OpenAI. Key sirf yahan (secret OPENAI_API_KEY), client ko kabhi nahi milti.
// Sirf wahi login chala sakta hai jis ke business ka bk license chalu ho aur features.voice = true ho.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-path",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const PATHS = new Set(["audio/transcriptions", "chat/completions", "audio/speech"]);
const MODELS = new Set(["gpt-4o-transcribe", "gpt-4o-mini-transcribe", "whisper-1", "gpt-4o", "gpt-4o-mini", "gpt-4o-mini-tts"]);
const MAX = 8 * 1024 * 1024;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: { message: "POST only" } }, 405);

  const path = req.headers.get("x-path") || "";
  const auth = req.headers.get("Authorization") || "";
  const user = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false }, global: { headers: { Authorization: auth } },
  });
  const { data: ctx, error } = await user.rpc("hub_my_context");
  if (error || !ctx || ctx.no_account || !ctx.business) return json({ error: { message: "Please log in" } }, 401);
  const m = (ctx.modules || []).find((x: { code: string }) => x.code === "bk");
  const ok = ctx.business.active && ctx.member_active !== false && m && m.status === "active";
  if (!ok || !(m.features && m.features.voice === true)) return json({ error: { message: "Voice is off for this shop" } }, 403);

  const key = Deno.env.get("OPENAI_API_KEY") || "";
  if (path === "ping") return json({ ok: true, has_key: !!key });
  if (!PATHS.has(path)) return json({ error: { message: "Bad path" } }, 400);
  if (!key) return json({ error: { message: "OpenAI key is not set" } }, 503);

  const ct = req.headers.get("content-type") || "";
  const body = await req.arrayBuffer();
  if (body.byteLength > MAX) return json({ error: { message: "Too big" } }, 413);

  // model ki pabandi (koi mehnga model na chalaye)
  if (ct.includes("application/json")) {
    try { const j = JSON.parse(new TextDecoder().decode(body)); if (!MODELS.has(String(j.model))) return json({ error: { message: "Model not allowed" } }, 400); }
    catch { return json({ error: { message: "Bad request" } }, 400); }
  } else if (ct.includes("multipart/form-data")) {
    try {
      const fd = await new Request("http://x", { method: "POST", headers: { "content-type": ct }, body }).formData();
      if (!MODELS.has(String(fd.get("model")))) return json({ error: { message: "Model not allowed" } }, 400);
    } catch { return json({ error: { message: "Bad request" } }, 400); }
  } else return json({ error: { message: "Bad request" } }, 400);

  const r = await fetch("https://api.openai.com/v1/" + path, {
    method: "POST", headers: { Authorization: "Bearer " + key, "content-type": ct }, body,
  });
  const h = new Headers(cors);
  h.set("content-type", r.headers.get("content-type") || "application/json");
  return new Response(r.body, { status: r.status, headers: h });
});
