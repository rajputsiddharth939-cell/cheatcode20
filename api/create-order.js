import { supabaseRequest } from "./_supabase.js";
import { priceOrder } from "./_pricing.js";

function respond(res, status, data) {
  res.statusCode = status;
  res.setHeader?.("Content-Type", "application/json");
  res.setHeader?.("Access-Control-Allow-Origin", "*");
  res.end(JSON.stringify(data));
}

async function getRequestBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.json === "function") return await req.json();
  return new Promise(resolve => {
    let raw = "";
    req.on("data", c => raw += c);
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); } });
    req.on("error", () => resolve({}));
  });
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.setHeader?.("Access-Control-Allow-Origin", "*");
    res.end();
    return;
  }
  if (req.method !== "POST") return respond(res, 405, { error: "Method not allowed" });

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return respond(res, 500, { error: "Razorpay is not configured on the server." });

  try {
    const body = await getRequestBody(req);
    const customer = body.customer || {};
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customer.name || !customer.phone || !customer.address || !customer.pincode) {
      return respond(res, 400, { error: "Name, phone, address and pincode are required." });
    }
    if (!items.length || items.length > 20) return respond(res, 400, { error: "Please select a valid product quantity." });

    // Server-side pricing: per-flavour tub prices, mixed box is the sum
    // of selected tubs, delivery Rs 60 on 3/6 and free on 9/12.
    const { normalized, subtotal, deliveryCharge, total } = priceOrder(items);
    const amount = total * 100;
    const orderNumber = "CC" + Date.now().toString().slice(-7);
    const receipt = "cc_" + Date.now();

    const auth = Buffer.from(keyId + ":" + keySecret).toString("base64");
    const rzpResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: "Basic " + auth, "Content-Type": "application/json" },
      body: JSON.stringify({ amount, currency: "INR", receipt })
    });
    const data = await rzpResponse.json().catch(() => ({}));

    if (!rzpResponse.ok || !data.id) {
      return respond(res, rzpResponse.status || 500, {
        error: data?.error?.description || "Failed to create Razorpay order."
      });
    }

    const saved = await supabaseRequest("orders", {
      method: "POST",
      body: JSON.stringify({
        order_number: orderNumber,
        customer_name: String(customer.name).trim(),
        phone: String(customer.phone).trim(),
        email: customer.email ? String(customer.email).trim() : null,
        address: String(customer.address).trim(),
        city: customer.city ? String(customer.city).trim() : "Ahmedabad",
        state: customer.state ? String(customer.state).trim() : "Gujarat",
        pincode: String(customer.pincode).trim(),
        items: normalized,
        subtotal,
        discount: 0,
        delivery_charge: deliveryCharge,
        total_amount: total,
        razorpay_order_id: data.id,
        payment_status: "pending",
        order_status: "pending"
      })
    });

    return respond(res, 200, {
      order_id: data.id,
      order_number: orderNumber,
      amount: data.amount,
      currency: data.currency,
      db_order_id: saved?.[0]?.id || null
    });
  } catch (error) {
    return respond(res, 500, { error: error?.message || "Unable to create order." });
  }
}
