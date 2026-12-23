import { supabaseRequest } from "./_supabase.js";
import { normalizePhone } from "./loyalty.js";
import { sendPushToAll, sendPushToMember } from "./_push.js";

// Cheaters Club by CHEATCODE, team side. Same admin key as the orders dashboard.
// A stamp is added only against a real paid website order whose phone
// matches the member, and each order number can earn exactly one stamp.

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

async function findMember(body) {
  const code = String(body.memberCode || "").trim().toUpperCase();
  const phone = normalizePhone(body.phone);
  const filter = code
    ? `member_code=eq.${encodeURIComponent(code)}`
    : phone
      ? `phone=eq.${phone}`
      : null;
  if (!filter) return null;
  const rows = await supabaseRequest(
    `loyalty_members?${filter}&select=id,name,phone,member_code`
  );
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

async function activeStamps(memberId) {
  const rows = await supabaseRequest(
    `loyalty_stamps?member_id=eq.${memberId}&status=eq.active&select=id,order_number,created_at&order=created_at.asc`
  );
  return Array.isArray(rows) ? rows : [];
}

function summary(member, stamps) {
  return {
    name: member.name,
    phone: member.phone,
    memberCode: member.member_code,
    activeStamps: stamps.length,
    rewardReady: stamps.length >= 5,
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return respond(res, 405, { error: "Method not allowed" });
  const adminKey = process.env.ORDERS_ADMIN_KEY;
  const given = req.headers?.["x-admin-key"] || req.headers?.get?.("x-admin-key");
  if (!adminKey || given !== adminKey) return respond(res, 401, { error: "Unauthorized" });

  try {
    const body = await getBody(req);

    if (body.action === "push") {
      const title = String(body.title || "").trim().slice(0, 80);
      const text = String(body.body || "").trim().slice(0, 180);
      if (!title || !text) return respond(res, 400, { error: "Enter a push title and message." });
      const payload = { title, body: text, url: "/cheaters-club" };
      const target = await findMember(body);
      const result = target
        ? await sendPushToMember(target.id, payload)
        : await sendPushToAll(payload);
      return respond(res, 200, result);
    }

    const member = await findMember(body);
    if (!member) return respond(res, 404, { error: "Member not found. Check the mobile or member code." });

    if (body.action === "lookup") {
      return respond(res, 200, { member: summary(member, await activeStamps(member.id)) });
    }

    if (body.action === "stamp") {
      const orderNumber = String(body.orderNumber || "").trim().toUpperCase();
      if (!orderNumber) return respond(res, 400, { error: "Enter the order number." });
      const orders = await supabaseRequest(
        `orders?order_number=eq.${encodeURIComponent(orderNumber)}&select=order_number,phone,payment_status`
      );
      const order = Array.isArray(orders) && orders.length ? orders[0] : null;
      if (!order) return respond(res, 404, { error: "Order not found." });
      if (order.payment_status !== "paid") {
        return respond(res, 400, { error: "This order is not marked paid, so no stamp yet." });
      }
      if (normalizePhone(order.phone) !== member.phone) {
        return respond(res, 400, { error: "Order mobile does not match this member." });
      }
      try {
        await supabaseRequest("loyalty_stamps", {
          method: "POST",
          body: JSON.stringify({ member_id: member.id, order_number: orderNumber }),
        });
      } catch (error) {
        if (/duplicate|unique/i.test(String(error?.message || ""))) {
          return respond(res, 409, { error: "This order already earned its stamp." });
        }
        throw error;
      }
      const stampsNow = await activeStamps(member.id);
      await sendPushToMember(member.id, {
        title: stampsNow.length >= 5 ? "Your free tub is unlocked" : "Stamp earned",
        body: stampsNow.length >= 5
          ? "Five stamps done. Message CHEATCODE on WhatsApp before your next order to claim your free tub."
          : `You now have ${stampsNow.length} of 5 Cheaters Club stamps. ${5 - stampsNow.length} to your free tub.`,
        url: "/cheaters-club",
      }).catch(() => {});
      return respond(res, 201, { member: summary(member, stampsNow) });
    }

    if (body.action === "redeem") {
      const stamps = await activeStamps(member.id);
      if (stamps.length < 5) {
        return respond(res, 400, {
          error: `Only ${stamps.length} of 5 stamps. Reward is not ready yet.`,
        });
      }
      const ids = stamps.slice(0, 5).map((s) => s.id).join(",");
      await supabaseRequest(`loyalty_stamps?id=in.(${ids})`, {
        method: "PATCH",
        body: JSON.stringify({ status: "redeemed", redeemed_at: new Date().toISOString() }),
      });
      return respond(res, 200, {
        redeemed: true,
        member: summary(member, await activeStamps(member.id)),
      });
    }

    return respond(res, 400, { error: "Unknown action." });
  } catch (error) {
    const message = String(error?.message || "");
    if (/loyalty_members|loyalty_stamps|does not exist|schema cache/i.test(message)) {
      return respond(res, 503, {
        error: "Loyalty tables are not set up yet. Run supabase/loyalty.sql once in Supabase.",
      });
    }
    return respond(res, 500, { error: "Something went wrong. Please try again." });
  }
}
