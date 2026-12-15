// Sends a phone notification to the owner when a new order form (borang) arrives.
// Called by the database trigger push_borang with {id}. It never trusts the caller:
// it only sends if that borang really exists, and only once per borang.
// The reply says why it stopped ("r") so it can be read from net._http_response in the database.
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

const reply = (r: string, extra: Record<string, unknown> = {}) => {
  console.log("push-borang:", r, JSON.stringify(extra));
  return new Response(JSON.stringify({ ok: true, r, ...extra }), { headers: { "Content-Type": "application/json" } });
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return reply("method");
  let id = "";
  try {
    id = String((await req.json()).id || "");
  } catch {
    return reply("badjson");
  }
  if (!/^b\d{10,}-[a-f0-9]{6}$/.test(id)) return reply("badid");

  const { data: doc, error: de } = await sb.from("docs").select("data").eq("col", "borang").eq("id", id).maybeSingle();
  if (de) return reply("docs_error", { code: de.code, msg: String(de.message).slice(0, 100) });
  if (!doc) return reply("noborang");

  // once per borang. A unique-violation means already sent; any other error is logged but we still send.
  const { error: dup } = await sb.from("push_sent").insert({ id });
  if (dup && dup.code === "23505") return reply("dup");
  if (dup) console.error("push_sent error", dup.code, dup.message);

  const d = (doc.data || {}) as Record<string, unknown>;
  const qty = Number(d.qty) || 0;
  const from = d.via === "customer" || !d.by ? "link HQ" : "link " + String(d.by).slice(0, 30);
  const payload = JSON.stringify({
    title: "📝 Order baru dari borang",
    body: `${qty} botol · ${from}`,
    tag: id,
    go: "borang",
  });

  const { data: subs, error: se } = await sb.from("push_subs").select("endpoint,p256dh,auth");
  if (se) return reply("subs_error", { code: se.code, msg: String(se.message).slice(0, 100) });
  if (!subs || !subs.length) return reply("nosubs");

  let sent = 0;
  const errs: string[] = [];
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        payload,
        { TTL: 86400, urgency: "high" },
      );
      sent++;
    } catch (e) {
      const x = e as { statusCode?: number; body?: string; message?: string };
      errs.push(`${x.statusCode ?? "?"}: ${String(x.body || x.message || e).slice(0, 100)}`);
      if (x.statusCode === 404 || x.statusCode === 410) await sb.from("push_subs").delete().eq("endpoint", s.endpoint);
    }
  }));
  return reply("sent", { sent, subs: subs.length, errs });
});
