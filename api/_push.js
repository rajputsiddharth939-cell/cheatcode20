import { supabaseRequest } from "./_supabase.js";

// Free web push with VAPID. No paid service.
// One-time setup in Vercel environment variables:
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:hello@houseofcheatcode.com)
// Generate a key pair once with: npx web-push generate-vapid-keys
// Until those are set, push reports setup_pending and nothing is faked.

export function pushConfigured() {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export async function sendPushToMember(memberId, payload) {
  if (!pushConfigured()) return { sent: 0, setupPending: true };
  const rows = await supabaseRequest(
    `loyalty_push_subscriptions?member_id=eq.${memberId}&select=id,endpoint,p256dh,auth`
  );
  return sendToRows(Array.isArray(rows) ? rows : [], payload);
}

export async function sendPushToAll(payload) {
  if (!pushConfigured()) return { sent: 0, setupPending: true };
  const rows = await supabaseRequest(
    "loyalty_push_subscriptions?select=id,endpoint,p256dh,auth&limit=1000"
  );
  return sendToRows(Array.isArray(rows) ? rows : [], payload);
}

async function sendToRows(rows, payload) {
  if (!rows.length) return { sent: 0, setupPending: false };
  const webpush = (await import("web-push")).default;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:hello@houseofcheatcode.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  let sent = 0;
  for (const row of rows) {
    try {
      await webpush.sendNotification(
        { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
        JSON.stringify(payload)
      );
      sent += 1;
    } catch (error) {
      if (error?.statusCode === 404 || error?.statusCode === 410) {
        await supabaseRequest(`loyalty_push_subscriptions?id=eq.${row.id}`, {
          method: "DELETE",
          prefer: "return=minimal",
        }).catch(() => {});
      }
    }
  }
  return { sent, setupPending: false };
}
