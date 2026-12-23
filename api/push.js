import { supabaseRequest } from "./_supabase.js";
import { normalizePhone } from "./loyalty.js";
import { pushConfigured } from "./_push.js";

// Customer push opt-in. A subscription is saved only for a verified member
// (mobile + member code) and only after the browser grants permission.

function respond(res, status, data) {
  res.statusCode = status;
  res.setHeader?.("Content-Type", "application/json");
  res.setHeader?.("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

async function getBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.json === "function") return await req.json().catch(() => ({}));
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); }
    });
    req.on("error", () => resolve({}));
  });
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (!pushConfigured()) return respond(res, 503, { error: "setup_pending" });
    return respond(res, 200, { publicKey: process.env.VAPID_PUBLIC_KEY });
  }
  if (req.method !== "POST") return respond(res, 405, { error: "Method not allowed" });

  try {
    const body = await getBody(req);

    if (body.action === "unsubscribe") {
      const endpoint = String(body.endpoint || "");
      if (!endpoint) return respond(res, 400, { error: "Missing subscription." });
      await supabaseRequest(
        `loyalty_push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`,
        { method: "DELETE", prefer: "return=minimal" }
      );
      return respond(res, 200, { unsubscribed: true });
    }

    if (body.action === "subscribe") {
      if (!pushConfigured()) return respond(res, 503, { error: "setup_pending" });
      const phone = normalizePhone(body.phone);
      const code = String(body.memberCode || "").trim().toUpperCase();
      const sub = body.subscription || {};
      const endpoint = String(sub.endpoint || "");
      const p256dh = String(sub.keys?.p256dh || "");
      const auth = String(sub.keys?.auth || "");
      if (!phone || !code || !endpoint || !p256dh || !auth) {
        return respond(res, 400, { error: "Join OG first, then turn on notifications." });
      }
      const members = await supabaseRequest(
        `loyalty_members?phone=eq.${phone}&member_code=eq.${encodeURIComponent(code)}&select=id`
      );
      if (!Array.isArray(members) || !members.length) {
        return respond(res, 404, { error: "No Cheaters Club card found for this mobile and member code." });
      }
      await supabaseRequest("loyalty_push_subscriptions?on_conflict=endpoint", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=minimal",
        body: JSON.stringify({
          member_id: members[0].id,
          endpoint,
          p256dh,
          auth,
        }),
      });
      return respond(res, 201, { subscribed: true });
    }

    return respond(res, 400, { error: "Unknown action." });
  } catch (error) {
    const message = String(error?.message || "");
    if (/loyalty_|does not exist|schema cache/i.test(message)) {
      return respond(res, 503, { error: "setup_pending" });
    }
    return respond(res, 500, { error: "Something went wrong. Please try again." });
  }
}
