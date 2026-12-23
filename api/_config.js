import { supabaseRequest } from "./_supabase.js";
import crypto from "node:crypto";

// Private Cheaters Club server config (VAPID keys + reset mail queue).
// Stored as one tagged row in the existing private orders table, read only
// server-side with the service role key. Dashboards filter this row out.
// This removes the need to set VAPID env vars by hand: keys are generated
// once on first use and reused. Env vars, if ever set, take priority.

const FILTER = "payment_status=eq.cheaters_club_config";
const SELECT = "id,order_number,items,created_at";

async function loadRow() {
  const rows = await supabaseRequest(`orders?${FILTER}&select=${SELECT}&order=created_at.asc&limit=1`);
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}
function configOf(row) {
  const item = Array.isArray(row?.items) ? row.items[0] : null;
  return item?.config || {};
}
async function saveConfig(row, config) {
  const items = [{ name: "Cheaters Club Config", quantity: 1, total: 0, config }];
  if (row?.id) {
    const updated = await supabaseRequest(`orders?id=eq.${row.id}`, {
      method: "PATCH", body: JSON.stringify({ items }),
    });
    return Array.isArray(updated) && updated.length ? updated[0] : row;
  }
  const created = await supabaseRequest("orders", {
    method: "POST",
    body: JSON.stringify({
      order_number: "CLUB-CONFIG",
      customer_name: "Cheaters Club Config",
      phone: "0000000000", email: null,
      address: "Cheaters Club config", city: "Ahmedabad", state: "Gujarat", pincode: "380001",
      items, subtotal: 0, discount: 0, delivery_charge: 0, total_amount: 0,
      payment_status: "cheaters_club_config", order_status: "club_config",
    }),
  });
  return Array.isArray(created) ? created[0] : created;
}

let cachedKeys = null;
export async function getVapidKeys() {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
  }
  if (cachedKeys) return cachedKeys;
  const row = await loadRow();
  const config = configOf(row);
  if (config.vapid?.publicKey && config.vapid?.privateKey) {
    cachedKeys = config.vapid;
    return cachedKeys;
  }
  const webpush = (await import("web-push")).default;
  const keys = webpush.generateVAPIDKeys();
  config.vapid = { publicKey: keys.publicKey, privateKey: keys.privateKey, created_at: new Date().toISOString() };
  await saveConfig(row, config);
  // Re-read in case a parallel request created keys first; keep the stored pair.
  const again = configOf(await loadRow());
  cachedKeys = again.vapid?.publicKey ? again.vapid : config.vapid;
  return cachedKeys;
}

export async function queueMail({ to, subject, text, html: html || "", html }) {
  const row = await loadRow();
  const config = configOf(row);
  const queue = Array.isArray(config.mail_queue) ? config.mail_queue : [];
  const mail = {
    id: crypto.randomBytes(8).toString("hex"),
    to, subject, text, html: html || "",
    queued_at: new Date().toISOString(), sent_at: null,
  };
  queue.push(mail);
  config.mail_queue = queue.slice(-50);
  await saveConfig(row, config);
  return mail.id;
}

export async function pendingMail() {
  const config = configOf(await loadRow());
  const queue = Array.isArray(config.mail_queue) ? config.mail_queue : [];
  return queue.filter((m) => !m.sent_at && Date.now() - Date.parse(m.queued_at) < 2 * 60 * 60 * 1000);
}

export async function markMailSent(id) {
  const row = await loadRow();
  const config = configOf(row);
  const queue = Array.isArray(config.mail_queue) ? config.mail_queue : [];
  for (const m of queue) if (m.id === id) { m.sent_at = new Date().toISOString(); m.text = ""; m.html = ""; }
  config.mail_queue = queue;
  await saveConfig(row, config);
}
