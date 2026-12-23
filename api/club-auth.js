import crypto from "node:crypto";
import {
  normalizeLogin, listTeam, findTeam, createTeam, saveTeam,
  verifyPassword, hashPassword, makeSession, publicTeam, resolveActor,
} from "./_team.js";
import { queueMail } from "./_config.js";

// Cheaters Club team login, first owner setup, and team management.
// First owner: Siddharth sets his own ID and password once, proving he
// holds the existing orders admin key. No password is ever sent in chat.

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
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); } });
    req.on("error", () => resolve({}));
  });
}
function validPassword(p) { return String(p || "").length >= 8; }
// One-time first owner setup. Plain token was emailed only to Siddharth.
// Only its SHA-256 hash lives here. Setup closes forever once an owner exists.
const SETUP_TOKEN_HASH = "07701a3daf2b6bde576c4e19cfc0d1e718978ad57059c4ba8ec3b85bbc281922";
const SETUP_EXPIRES = "2026-12-25T20:43:47.886923+00:00";
let setupAttempts = 0;
const loginAttempts = new Map();
const forgotAttempts = new Map();
function validSetupToken(given) {
  if (!given || Date.now() > Date.parse(SETUP_EXPIRES)) return false;
  const h = crypto.createHash("sha256").update(String(given)).digest();
  const e = Buffer.from(SETUP_TOKEN_HASH, "hex");
  return h.length === e.length && crypto.timingSafeEqual(h, e);
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const team = await listTeam();
      return respond(res, 200, { setupNeeded: team.length === 0 });
    } catch { return respond(res, 500, { error: "Something went wrong." }); }
  }
  if (req.method !== "POST") return respond(res, 405, { error: "Method not allowed" });
  try {
    const body = await getBody(req);

    if (body.action === "setup_owner") {
      const team = await listTeam();
      if (team.length) return respond(res, 409, { error: "Owner is already set up. Please log in." });
      setupAttempts++;
      if (setupAttempts > 20) return respond(res, 429, { error: "Too many setup attempts. Please wait and try again." });
      if (!validSetupToken(body.setupToken)) {
        await new Promise((r) => setTimeout(r, 800));
        return respond(res, 401, { error: "Open the one-time setup link sent to Siddharth email, then set your login here." });
      }
      const loginId = normalizeLogin(body.loginId);
      const name = String(body.name || "").trim().slice(0, 60);
      if (!loginId) return respond(res, 400, { error: "Login ID must be an email or 10 digit mobile." });
      if (name.length < 2) return respond(res, 400, { error: "Enter your name." });
      if (String(body.password || "").length < 10) return respond(res, 400, { error: "Password must be at least 10 characters." });
      const owner = await createTeam({
        loginId, name,
        email: loginId.includes("@") ? loginId : String(body.email || "").trim(),
        phone: loginId.includes("@") ? String(body.phone || "").trim() : loginId,
        role: "owner", password: body.password,
      });
      return respond(res, 201, { token: makeSession(owner), user: publicTeam(owner) });
    }

    if (body.action === "login") {
      const loginId = normalizeLogin(body.loginId);
      const ip = String(req.headers?.["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
      const key = ip + ":" + (loginId || "none");
      const now = Date.now();
      const rec = loginAttempts.get(key) || { count: 0, reset: now + 15 * 60 * 1000 };
      if (now > rec.reset) { rec.count = 0; rec.reset = now + 15 * 60 * 1000; }
      rec.count++; loginAttempts.set(key, rec);
      if (rec.count > 10) return respond(res, 429, { error: "Too many login attempts. Please wait 15 minutes." });
      const team = loginId ? await findTeam(loginId) : null;
      if (!team || !team.active || !verifyPassword(body.password || "", team.salt, team.hash)) {
        await new Promise((r) => setTimeout(r, 700));
        return respond(res, 401, { error: "Wrong login ID or password." });
      }
      loginAttempts.delete(key);
      return respond(res, 200, { token: makeSession(team), user: publicTeam(team) });
    }


    if (body.action === "forgot_password") {
      const generic = { ok: true, message: "If this email has a team login, a reset link is on its way." };
      const loginId = normalizeLogin(body.loginId);
      const ip = String(req.headers?.["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
      const key = ip + ":" + (loginId || "none"); const now = Date.now();
      const rec = forgotAttempts.get(key) || { count: 0, reset: now + 60 * 60 * 1000 };
      if (now > rec.reset) { rec.count = 0; rec.reset = now + 60 * 60 * 1000; }
      rec.count++; forgotAttempts.set(key, rec);
      if (rec.count > 5) return respond(res, 200, generic);
      const team = loginId ? await findTeam(loginId) : null;
      const email = team && team.active ? (team.email || (loginId.includes("@") ? loginId : "")) : "";
      if (team && email) {
        const token = crypto.randomBytes(32).toString("base64url");
        team.resetHash = crypto.createHash("sha256").update(token).digest("hex");
        team.resetExpires = Date.now() + 60 * 60 * 1000;
        await saveTeam(team);
        const link = "https://houseofcheatcode.com/admin/cheaters-club?reset=" + token;
        const mailText = "Hi " + team.name + ",\n\nSet a new Cheaters Club admin password here. This link works once and expires in 1 hour:\n" + link + "\n\nIf you did not ask for this, ignore this email.\nCHEATCODE";
        if (!process.env.RESEND_API_KEY) {
          // Free fallback: queue for the CHEATCODE mailer, which sends within
          // about a minute. Resend, once configured, sends instantly instead.
          await queueMail({ to: email, subject: "Reset your Cheaters Club admin password", text: mailText }).catch(() => {});
        }
        if (process.env.RESEND_API_KEY) {
          await fetch("https://api.resend.com/emails", { method: "POST",
            headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
            body: JSON.stringify({ from: process.env.MAIL_FROM || "CHEATCODE <hello@houseofcheatcode.com>", to: [email],
              subject: "Reset your Cheaters Club admin password",
              text: "Hi " + team.name + ",\n\nSet a new Cheaters Club admin password here. This link works once and expires in 1 hour:\n" + link + "\n\nIf you did not ask for this, ignore this email.\nCHEATCODE" })
          }).catch(() => {});
        }
      }
      await new Promise((r) => setTimeout(r, 600));
      return respond(res, 200, generic);
    }

    if (body.action === "reset_password") {
      if (!validPassword(body.newPassword)) return respond(res, 400, { error: "New password must be at least 8 characters." });
      const hash = crypto.createHash("sha256").update(String(body.token || "")).digest("hex");
      const all = await listTeam();
      const team = all.find((t) => t.resetHash && t.resetHash === hash && t.resetExpires > Date.now() && t.active);
      if (!team) return respond(res, 400, { error: "This reset link has expired or was already used. Tap Forgot password to get a fresh one." });
      const hp = hashPassword(body.newPassword);
      team.salt = hp.salt; team.hash = hp.hash;
      team.resetHash = ""; team.resetExpires = 0;
      team.pwdVersion = (team.pwdVersion || 1) + 1;
      await saveTeam(team);
      return respond(res, 200, { ok: true });
    }

    const actor = await resolveActor(req);
    if (!actor) return respond(res, 401, { error: "Please log in again." });

    if (body.action === "me") {
      return respond(res, 200, { user: { loginId: actor.loginId, name: actor.name, role: actor.role } });
    }

    if (body.action === "change_password") {
      if (!actor.team) return respond(res, 400, { error: "Log in with your team ID to change your password." });
      if (!verifyPassword(body.currentPassword || "", actor.team.salt, actor.team.hash)) {
        return respond(res, 401, { error: "Current password is wrong." });
      }
      if (!validPassword(body.newPassword)) return respond(res, 400, { error: "New password must be at least 8 characters." });
      const { salt, hash } = hashPassword(body.newPassword);
      actor.team.salt = salt; actor.team.hash = hash; actor.team.pwdVersion = (actor.team.pwdVersion || 1) + 1;
      await saveTeam(actor.team);
      return respond(res, 200, { ok: true });
    }

    // Team management is owner only.
    if (actor.role !== "owner") return respond(res, 403, { error: "Only the owner can manage team members." });

    if (body.action === "team_list") {
      const team = await listTeam();
      return respond(res, 200, { team: team.map(publicTeam) });
    }
    if (body.action === "team_add") {
      const loginId = normalizeLogin(body.loginId);
      const name = String(body.name || "").trim().slice(0, 60);
      const role = ["owner", "admin", "staff"].includes(body.role) ? body.role : "staff";
      if (!loginId) return respond(res, 400, { error: "Login ID must be an email or 10 digit mobile." });
      if (name.length < 2) return respond(res, 400, { error: "Enter the team member name." });
      if (!validPassword(body.password)) return respond(res, 400, { error: "Set a password of at least 8 characters for this member. They can change it after login." });
      if (await findTeam(loginId)) return respond(res, 409, { error: "This login ID already exists." });
      const member = await createTeam({
        loginId, name, role, password: body.password,
        email: loginId.includes("@") ? loginId : String(body.email || "").trim(),
        phone: loginId.includes("@") ? String(body.phone || "").trim() : loginId,
      });
      return respond(res, 201, { user: publicTeam(member) });
    }
    if (body.action === "team_update") {
      const loginId = normalizeLogin(body.loginId);
      const member = loginId ? await findTeam(loginId) : null;
      if (!member) return respond(res, 404, { error: "Team member not found." });
      if (body.role && ["owner", "admin", "staff"].includes(body.role)) member.role = body.role;
      if (typeof body.active === "boolean") {
        if (member.loginId === actor.loginId && body.active === false) {
          return respond(res, 400, { error: "You cannot deactivate yourself." });
        }
        member.active = body.active;
      }
      if (body.newPassword) {
        if (!validPassword(body.newPassword)) return respond(res, 400, { error: "New password must be at least 8 characters." });
        const { salt, hash } = hashPassword(body.newPassword);
        member.salt = salt; member.hash = hash; member.pwdVersion = (member.pwdVersion || 1) + 1; member.resetHash = ""; member.resetExpires = 0;
      }
      const saved = await saveTeam(member);
      return respond(res, 200, { user: publicTeam(saved) });
    }
    return respond(res, 400, { error: "Unknown action." });
  } catch (e) {
    console.error("club-auth", e?.message || e);
    return respond(res, 500, { error: "Something went wrong. Please try again." });
  }
}
