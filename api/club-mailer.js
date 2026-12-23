import crypto from "node:crypto";
import { pendingMail, markMailSent } from "./_config.js";

// Free reset-mail delivery until Resend is configured. The CHEATCODE mailer
// polls the pending count, then fetches and sends queued mail with a private
// token. Only the token hash lives here; mail contents need the token.
const MAILER_TOKEN_HASH = "79f8fc658309990f9a16fec198c21c4e085a737839f5ce686efd1c8acba8598a";

function respond(res, status, data) {
  res.statusCode = status;
  res.setHeader?.("Content-Type", "application/json");
  res.setHeader?.("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}
async function getBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); } });
    req.on("error", () => resolve({}));
  });
}
function authorized(req) {
  const given = req.headers?.["x-mailer-token"] || "";
  if (!given) return false;
  const h = crypto.createHash("sha256").update(String(given)).digest();
  const e = Buffer.from(MAILER_TOKEN_HASH, "hex");
  return h.length === e.length && crypto.timingSafeEqual(h, e);
}

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const pending = await pendingMail();
      return respond(res, 200, { pending: pending.length });
    }
    if (req.method !== "POST") return respond(res, 405, { error: "Method not allowed" });
    if (!authorized(req)) return respond(res, 401, { error: "Unauthorized" });
    const body = await getBody(req);
    if (body.action === "list") return respond(res, 200, { mail: await pendingMail() });
    if (body.action === "mark_sent" && body.id) {
      await markMailSent(String(body.id));
      return respond(res, 200, { ok: true });
    }
    return respond(res, 400, { error: "Unknown action." });
  } catch (e) {
    console.error("club-mailer", e?.message || e);
    return respond(res, 500, { error: "Something went wrong." });
  }
}
