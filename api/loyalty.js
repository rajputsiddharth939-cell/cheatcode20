import { supabaseRequest } from "./_supabase.js";
import { randomBytes } from "node:crypto";

// Cheaters Club by CHEATCODE, customer side.
// Join with name + mobile, then view the stamp card with mobile + member code.
// Member data is only touched server-side with the Supabase service role key.
// Nothing here returns another customer's details: an existing phone number
// only gets "already a member", never the member code.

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

export function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  const last10 = digits.slice(-10);
  return /^[6-9]\d{9}$/.test(last10) ? last10 : null;
}

function memberCode() {
  return "CC-OG-" + randomBytes(4).toString("hex").toUpperCase().slice(0, 6);
}

async function cardFor(member) {
  const stamps = await supabaseRequest(
    `loyalty_stamps?member_id=eq.${member.id}&status=eq.active&select=id&order=created_at.asc`
  );
  const count = Array.isArray(stamps) ? stamps.length : 0;
  return {
    name: member.name,
    memberCode: member.member_code,
    stamps: Math.min(count, 5),
    totalActiveStamps: count,
    rewardReady: count >= 5,
    stampsNeeded: Math.max(0, 5 - count),
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return respond(res, 405, { error: "Method not allowed" });
  try {
    const body = await getBody(req);
    const phone = normalizePhone(body.phone);
    if (!phone) return respond(res, 400, { error: "Enter a valid 10 digit mobile number." });

    if (body.action === "join") {
      const name = String(body.name || "").trim().slice(0, 60);
      if (name.length < 2) return respond(res, 400, { error: "Enter your name." });
      const existing = await supabaseRequest(
        `loyalty_members?phone=eq.${phone}&select=id,name,member_code`
      );
      if (Array.isArray(existing) && existing.length) {
        return respond(res, 200, { exists: true });
      }
      const created = await supabaseRequest("loyalty_members", {
        method: "POST",
        body: JSON.stringify({ name, phone, member_code: memberCode() }),
      });
      const member = Array.isArray(created) ? created[0] : created;
      return respond(res, 201, { exists: false, card: await cardFor(member) });
    }

    if (body.action === "lookup") {
      const code = String(body.memberCode || "").trim().toUpperCase();
      if (!code) return respond(res, 400, { error: "Enter your member code." });
      const rows = await supabaseRequest(
        `loyalty_members?phone=eq.${phone}&member_code=eq.${encodeURIComponent(code)}&select=id,name,member_code`
      );
      if (!Array.isArray(rows) || !rows.length) {
        return respond(res, 404, { error: "No Cheaters Club card found for this mobile and member code." });
      }
      return respond(res, 200, { card: await cardFor(rows[0]) });
    }

    return respond(res, 400, { error: "Unknown action." });
  } catch (error) {
    const message = String(error?.message || "");
    if (/loyalty_members|loyalty_stamps|does not exist|schema cache/i.test(message)) {
      return respond(res, 503, { error: "setup_pending" });
    }
    return respond(res, 500, { error: "Something went wrong. Please try again." });
  }
}
