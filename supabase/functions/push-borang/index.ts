// Sends a phone notification to the owner when a new order form (borang) arrives.
// Called by the database trigger push_borang with {id}. It never trusts the caller:
// it only sends if that borang really exists, and only once per borang.
// Secrets (set in Supabase > Edge Functions > Secrets, never in GitHub):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided to the function by Supabase itself.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT")!,
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

const ok = () => new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return ok();
  let id = "";
  try {
    id = String((await req.json()).id || "");
  } catch {
    return ok();
  }
  if (!/^b\d{10,}-[a-f0-9]{6}$/.test(id)) return ok();

  const { data: doc } = await sb.from("docs").select("data").eq("col", "borang").eq("id", id).maybeSingle();
  if (!doc) return ok();

  const { error: dup } = await sb.from("push_sent").insert({ id });
  if (dup) return ok(); // already notified (or table missing: see function logs)

  const d = (doc.data || {}) as Record<string, unknown>;
  const qty = Number(d.qty) || 0;
  const from = d.via === "customer" || !d.by ? "link HQ" : "link " + String(d.by).slice(0, 30);
  const payload = JSON.stringify({
    title: "📝 Order baru dari borang",
    body: `${qty} botol · ${from}`,
    tag: id,
    go: "borang",
  });

  const { data: subs } = await sb.from("push_subs").select("endpoint,p256dh,auth");
  await Promise.all((subs || []).map(async (s) => {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        payload,
        { TTL: 86400, urgency: "high" },
      );
    } catch (e) {
      const sc = (e as { statusCode?: number }).statusCode;
      if (sc === 404 || sc === 410) await sb.from("push_subs").delete().eq("endpoint", s.endpoint);
      else console.error("push failed", sc);
    }
  }));
  return ok();
});
