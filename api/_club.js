import { supabaseRequest } from "./_supabase.js";
import { randomBytes } from "node:crypto";

// Cheaters Club storage.
// The loyalty_* tables were never created in Supabase, which broke joining.
// Members are stored as clearly tagged rows in the existing private orders
// table (payment_status = 'cheaters_club'), which the site already uses
// server-side with the service role key. Orders dashboards filter these rows
// out, totals are zero, and no customer data is exposed to the browser
// except the member's own card after mobile + member code check.

export function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  const last10 = digits.slice(-10);
  return /^[6-9]\d{9}$/.test(last10) ? last10 : null;
}

export function newMemberCode() {
  return "CC-OG-" + randomBytes(4).toString("hex").toUpperCase().slice(0, 6);
}

const CLUB_FILTER = "payment_status=eq.cheaters_club";
const SELECT = "id,order_number,customer_name,phone,email,items,created_at";

export function clubData(row) {
  const item = Array.isArray(row?.items) ? row.items[0] : null;
  const club = item?.club || {};
  return {
    memberCode: club.member_code || String(row?.order_number || "").replace(/^CLUB-/, ""),
    stamps: Array.isArray(club.stamps) ? club.stamps : [],
    push: Array.isArray(club.push) ? club.push : [],
    referredBy: club.referred_by || '',
    referredByName: club.referred_by_name || '',
  };
}

export function memberFromRow(row) {
  if (!row) return null;
  const club = clubData(row);
  return {
    id: row.id,
    name: row.customer_name,
    phone: normalizePhone(row.phone) || row.phone,
    email: row.email || "",
    memberCode: club.memberCode,
    stamps: club.stamps,
    push: club.push,
    referredBy: club.referredBy,
    referredByName: club.referredByName,
    createdAt: row.created_at,
    row,
  };
}

export async function findMemberByPhone(phone) {
  const rows = await supabaseRequest(
    `orders?${CLUB_FILTER}&phone=eq.${phone}&select=${SELECT}&order=created_at.asc&limit=1`
  );
  return Array.isArray(rows) && rows.length ? memberFromRow(rows[0]) : null;
}

export async function findMemberByCode(code) {
  const clean = String(code || "").trim().toUpperCase();
  if (!clean) return null;
  const rows = await supabaseRequest(
    `orders?${CLUB_FILTER}&order_number=eq.${encodeURIComponent("CLUB-" + clean)}&select=${SELECT}&limit=1`
  );
  return Array.isArray(rows) && rows.length ? memberFromRow(rows[0]) : null;
}

export async function listMembers(limit = 200) {
  const rows = await supabaseRequest(
    `orders?${CLUB_FILTER}&select=${SELECT}&order=created_at.desc&limit=${limit}`
  );
  return (Array.isArray(rows) ? rows : []).map(memberFromRow);
}

export async function createMember({ name, phone, email, referredBy, referredByName }) {
  const memberCode = newMemberCode();
  const created = await supabaseRequest("orders", {
    method: "POST",
    body: JSON.stringify({
      order_number: "CLUB-" + memberCode,
      customer_name: name,
      phone,
      email: email || null,
      address: "Cheaters Club member",
      city: "Ahmedabad",
      state: "Gujarat",
      pincode: "380001",
      items: [{
        name: "Cheaters Club Member",
        quantity: 1,
        total: 0,
        club: { member_code: memberCode, stamps: [], push: [], referred_by: referredBy || '', referred_by_name: referredByName || '' },
      }],
      subtotal: 0,
      discount: 0,
      delivery_charge: 0,
      total_amount: 0,
      payment_status: "cheaters_club",
      order_status: "club_member",
    }),
  });
  const row = Array.isArray(created) ? created[0] : created;
  return memberFromRow(row);
}

export async function saveMember(member) {
  const items = [{
    name: "Cheaters Club Member",
    quantity: 1,
    total: 0,
    club: {
      member_code: member.memberCode,
      stamps: member.stamps,
      push: member.push || [],
      referred_by: member.referredBy || '',
      referred_by_name: member.referredByName || '',
    },
  }];
  const updated = await supabaseRequest(`orders?id=eq.${member.id}`, {
    method: "PATCH",
    body: JSON.stringify({ items, customer_name: member.name, email: member.email || null }),
  });
  const row = Array.isArray(updated) && updated.length ? updated[0] : null;
  return row ? memberFromRow(row) : member;
}

export function activeStamps(member) {
  return member.stamps.filter((s) => s.status !== "redeemed");
}

export function cardFor(member) {
  const active = activeStamps(member);
  return {
    name: member.name,
    memberCode: member.memberCode,
    stamps: Math.min(active.length, 5),
    totalActiveStamps: active.length,
    rewardReady: active.length >= 5,
    stampsNeeded: Math.max(0, 5 - active.length),
    stampOrders: active.map((s) => s.order_number),
    referralUrl: 'https://houseofcheatcode.com/cheaters-club?ref=' + member.memberCode,
  };
}

// Add one tick for a paid order. Duplicate order numbers never tick twice.
export async function awardStamp(member, orderNumber) {
  const clean = String(orderNumber || "").trim().toUpperCase();
  if (!clean) return { member, added: false };
  if (member.stamps.some((s) => String(s.order_number).toUpperCase() === clean)) {
    return { member, added: false };
  }
  member.stamps = [...member.stamps, {
    order_number: clean,
    status: "active",
    at: new Date().toISOString(),
  }];
  const saved = await saveMember(member);
  return { member: saved, added: true };
}

// Sync ticks from every paid website order on this mobile number.
// This is what makes the tick appear on the card after a successful order,
// even if a payment webhook was missed.
export async function syncStampsFromOrders(member) {
  const rows = await supabaseRequest(
    `orders?payment_status=eq.paid&phone=ilike.*${member.phone}*&select=order_number,phone,created_at&order=created_at.asc&limit=100`
  );
  const paid = (Array.isArray(rows) ? rows : [])
    .filter((o) => normalizePhone(o.phone) === member.phone);
  let current = member;
  let added = 0;
  for (const order of paid) {
    const result = await awardStamp(current, order.order_number);
    current = result.member;
    if (result.added) added += 1;
  }
  return { member: current, added };
}

export async function awardStampForPaidOrder(phoneValue, orderNumber, extra = {}) {
  if (!orderNumber) return null;
  let member = null;
  if (extra.memberCode) member = await findMemberByCode(extra.memberCode);
  const phone = normalizePhone(phoneValue);
  if (!member && phone) member = await findMemberByPhone(phone);
  if (!member && extra.email) {
    const all = await listMembers(500);
    member = all.find((m) => m.email && m.email.toLowerCase() === String(extra.email).trim().toLowerCase()) || null;
  }
  if (!member) return null;
  const before = activeStamps(member).length;
  const result = await awardStamp(member, orderNumber);
  if (result.added) {
    const stamp = result.member.stamps.find((s) => s.order_number === String(orderNumber).toUpperCase());
    if (stamp) {
      stamp.by = "auto";
      if (extra.paymentId) stamp.payment_id = extra.paymentId;
      result.member = await saveMember(result.member);
    }
    try {
      const { sendPushToMember } = await import("./_push.js");
      const now = activeStamps(result.member).length;
      await sendPushToMember(result.member, {
        title: now >= 5 ? "Your free tub is unlocked" : "Tick earned",
        body: now >= 5
          ? "Five ticks done. Your free tub is ready on your Cheaters Club card."
          : `Payment successful. You now have ${now} of 5 Cheaters Club ticks.`,
        url: "/cheaters-club",
      });
    } catch {}
  }
  return result.member;
}

// Refund or cancellation removes the tick for that order, unless the
// reward was already redeemed against it.
export async function removeStampForOrder(orderNumber, paymentId) {
  const members = await listMembers(500);
  for (const member of members) {
    const idx = member.stamps.findIndex((s) =>
      s.status !== "redeemed" &&
      (String(s.order_number).toUpperCase() === String(orderNumber || "").toUpperCase() ||
        (paymentId && s.payment_id === paymentId)));
    if (idx >= 0) {
      member.stamps = member.stamps.filter((_, i) => i !== idx);
      return saveMember(member);
    }
  }
  return null;
}

export async function historyFor(member){
 const rows=await supabaseRequest(`orders?phone=ilike.*${member.phone}*&payment_status=neq.cheaters_club&select=order_number,phone,email,items,total_amount,payment_status,order_status,created_at&order=created_at.desc&limit=100`);
 const stamps=new Map((member.stamps||[]).map(s=>[String(s.order_number).toUpperCase(),s]));
 return (Array.isArray(rows)?rows:[]).filter(o=>normalizePhone(o.phone)===member.phone||(member.email&&o.email&&o.email.toLowerCase()===member.email.toLowerCase())).map(o=>{
  const ps=String(o.payment_status||'').toLowerCase(), os=String(o.order_status||'').toLowerCase();
  const status=ps==='paid'?'Success':(ps.includes('fail')||os.includes('fail'))?'Failed':(ps.includes('refund')||os.includes('refund'))?'Refunded':(os.includes('cancel')||ps.includes('cancel'))?'Cancelled':'Pending';
  const items=(Array.isArray(o.items)?o.items:[]).map(i=>({name:i.name||i.flavour||i.flavor||'CHEATCODE tub',quantity:i.quantity||i.qty||1})).filter(i=>i.name!=='Cheaters Club Member');
  const stamp=stamps.get(String(o.order_number||'').toUpperCase());
  return {orderNumber:o.order_number,at:o.created_at,items,amount:Number(o.total_amount||0),status,tick:!!stamp,redeemed:stamp?.status==='redeemed'};
 });
}
