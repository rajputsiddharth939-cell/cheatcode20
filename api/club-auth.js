import {
  normalizeLogin, listTeam, findTeam, createTeam, saveTeam,
  verifyPassword, hashPassword, makeSession, publicTeam, resolveActor,
} from "./_team.js";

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
      const adminKey = process.env.ORDERS_ADMIN_KEY;
      if (!adminKey || String(body.bootstrapKey || "") !== adminKey) {
        return respond(res, 401, { error: "Enter the existing orders admin key to set up the first owner." });
      }
      const loginId = normalizeLogin(body.loginId);
      const name = String(body.name || "").trim().slice(0, 60);
      if (!loginId) return respond(res, 400, { error: "Login ID must be an email or 10 digit mobile." });
      if (name.length < 2) return respond(res, 400, { error: "Enter your name." });
      if (!validPassword(body.password)) return respond(res, 400, { error: "Password must be at least 8 characters." });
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
      const team = loginId ? await findTeam(loginId) : null;
      if (!team || !team.active || !verifyPassword(body.password || "", team.salt, team.hash)) {
        return respond(res, 401, { error: "Wrong login ID or password." });
      }
      return respond(res, 200, { token: makeSession(team), user: publicTeam(team) });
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
      actor.team.salt = salt; actor.team.hash = hash;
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
        member.salt = salt; member.hash = hash;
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
