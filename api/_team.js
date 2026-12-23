import { supabaseRequest } from "./_supabase.js";
import crypto from "node:crypto";

// Cheaters Club team accounts. Stored as tagged private rows in the existing
// orders table (payment_status = 'cheaters_club_team'), filtered out of all
// order dashboards. Passwords are scrypt-hashed with a per-user salt.
// Sessions are HMAC-signed tokens; the signing secret stays in Vercel env.

export function normalizeLogin(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(raw)) return raw;
  const digits = raw.replace(/\D/g, "").slice(-10);
  if (/^[6-9]\d{9}$/.test(digits)) return digits;
  return null;
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password, salt, expected) {
  if (!salt || !expected) return false;
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function signingSecret() {
  return process.env.ORDERS_ADMIN_KEY || process.env.ADMIN_PASSWORD || "";
}

export function makeSession(team) {
  const payload = Buffer.from(JSON.stringify({
    login: team.loginId,
    role: team.role,
    exp: Date.now() + 1000 * 60 * 60 * 12,
    v: team.pwdVersion || 1,
  })).toString("base64url");
  const sig = crypto.createHmac("sha256", signingSecret()).update(payload).digest("base64url");
  return payload + "." + sig;
}

export function readSession(token) {
  const secret = signingSecret();
  if (!secret || !token || !String(token).includes(".")) return null;
  const [payload, sig] = String(token).split(".");
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  const a = Buffer.from(sig || "");
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.login || !data.exp || data.exp < Date.now()) return null;
    return data;
  } catch { return null; }
}

const FILTER = "payment_status=eq.cheaters_club_team";
const SELECT = "id,order_number,customer_name,phone,email,items,created_at";

export function teamFromRow(row) {
  if (!row) return null;
  const team = (Array.isArray(row.items) ? row.items[0]?.team : null) || {};
  return {
    id: row.id,
    loginId: team.login_id,
    name: team.name || row.customer_name,
    email: team.email || row.email || "",
    phone: team.phone || row.phone || "",
    role: team.role || "staff",
    active: team.active !== false,
    salt: team.salt,
    hash: team.hash,
    pwdVersion: team.pwd_version || 1,
    resetHash: team.reset_hash || "",
    resetExpires: team.reset_expires || 0,
    createdAt: row.created_at,
  };
}

export async function listTeam() {
  const rows = await supabaseRequest(
    `orders?${FILTER}&select=${SELECT}&order=created_at.asc&limit=100`
  );
  return (Array.isArray(rows) ? rows : []).map(teamFromRow).filter(Boolean);
}

export async function findTeam(loginId) {
  const all = await listTeam();
  return all.find((t) => t.loginId === loginId) || null;
}

export async function createTeam({ loginId, name, email, phone, role, password }) {
  const { salt, hash } = hashPassword(password);
  const created = await supabaseRequest("orders", {
    method: "POST",
    body: JSON.stringify({
      order_number: "TEAM-" + crypto.createHash("sha256").update(loginId).digest("hex").slice(0, 16).toUpperCase(),
      customer_name: name,
      phone: phone || "0000000000",
      email: email || null,
      address: "Cheaters Club team",
      city: "Ahmedabad",
      state: "Gujarat",
      pincode: "380001",
      items: [{
        name: "Cheaters Club Team",
        quantity: 1,
        total: 0,
        team: { login_id: loginId, name, email: email || "", phone: phone || "", role, active: true, salt, hash, pwd_version: 1 },
      }],
      subtotal: 0, discount: 0, delivery_charge: 0, total_amount: 0,
      payment_status: "cheaters_club_team",
      order_status: "club_team",
    }),
  });
  return teamFromRow(Array.isArray(created) ? created[0] : created);
}

export async function saveTeam(team) {
  const items = [{
    name: "Cheaters Club Team",
    quantity: 1,
    total: 0,
    team: {
      login_id: team.loginId, name: team.name, email: team.email || "",
      phone: team.phone || "", role: team.role, active: team.active !== false,
      salt: team.salt, hash: team.hash, pwd_version: team.pwdVersion || 1,
      reset_hash: team.resetHash || "", reset_expires: team.resetExpires || 0,
    },
  }];
  const updated = await supabaseRequest(`orders?id=eq.${team.id}`, {
    method: "PATCH",
    body: JSON.stringify({ items, customer_name: team.name, email: team.email || null }),
  });
  return teamFromRow(Array.isArray(updated) && updated.length ? updated[0] : null) || team;
}

export function publicTeam(team) {
  return {
    loginId: team.loginId, name: team.name, email: team.email,
    phone: team.phone, role: team.role, active: team.active,
    createdAt: team.createdAt,
  };
}

// Resolve who is calling an admin API: signed team session, or the legacy
// orders admin key which acts as owner for bootstrap and recovery.
export async function resolveActor(req) {
  const auth = req.headers?.authorization || req.headers?.get?.("authorization") || "";
  const token = String(auth).replace(/^Bearer\s+/i, "");
  const session = readSession(token);
  if (session) {
    const team = await findTeam(session.login);
    if (team && team.active && (session.v || 1) === (team.pwdVersion || 1)) return { loginId: team.loginId, name: team.name, role: team.role, team };
    return null;
  }
  const adminKey = process.env.ORDERS_ADMIN_KEY;
  const given = req.headers?.["x-admin-key"] || req.headers?.get?.("x-admin-key");
  if (adminKey && given && given === adminKey) {
    return { loginId: "owner-key", name: "Owner", role: "owner", team: null };
  }
  return null;
}

export function can(actor, action) {
  if (!actor) return false;
  if (actor.role === "owner") return true;
  if (actor.role === "admin") return action !== "team";
  // staff
  return ["lookup", "stamp", "redeem", "dashboard", "search"].includes(action);
}
