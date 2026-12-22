// Shared server-side pricing. Keep in sync with PRODUCTS in index.html.
// Founder-confirmed 2026-12-23: per-tub prices, no offer. Single-flavour
// pack = flavour price x tubs. Mixed box = sum of selected tubs.
// Delivery Rs 60 on 3/6 tub boxes, free on 9/12. All flavours in stock.
export const FLAVOURS = {
  "vanilla-crunch": { name: "Vanilla Crunch", price: 139 },
  "belgian-chocolate": { name: "Belgian Chocolate", price: 149 },
  "blueberry-cheesecake": { name: "Blueberry Cheesecake", price: 119 },
  "guava-chilli": { name: "Guava Chilli", price: 99 },
  "midnight-cookies": { name: "Midnight Cookies", price: 129 },
};
export const PACK_SIZES = new Set([3, 6, 9, 12]);
export const DELIVERY_FEE = 60;
export const FREE_DELIVERY_FROM = 9;

const slugByName = Object.fromEntries(
  Object.entries(FLAVOURS).map(([slug, f]) => [f.name, slug])
);

// Validates client items and recomputes totals server-side.
// Throws Error("Invalid product selection.") on anything unexpected.
export function priceOrder(items) {
  if (!Array.isArray(items) || !items.length || items.length > 20) {
    throw new Error("Invalid product selection.");
  }
  const normalized = items.map(item => {
    const quantity = Number(item.quantity ?? item.tubs);
    if (!PACK_SIZES.has(quantity)) throw new Error("Invalid product selection.");
    if (item.type === "box") {
      const mix = Object.entries(item.items && typeof item.items === "object" ? item.items : {});
      const valid = mix.length
        && mix.every(([slug, n]) => FLAVOURS[slug] && Number.isInteger(n) && n > 0)
        && mix.reduce((sum, [, n]) => sum + n, 0) === quantity;
      if (!valid) throw new Error("Invalid product selection.");
      const total = mix.reduce((sum, [slug, n]) => sum + FLAVOURS[slug].price * n, 0);
      return {
        name: "Custom Box",
        quantity,
        total,
        flavours: Object.fromEntries(mix.map(([slug, n]) => [FLAVOURS[slug].name, n])),
      };
    }
    const slug = item.slug && FLAVOURS[item.slug] ? item.slug : slugByName[String(item.name || "").trim()];
    if (!slug) throw new Error("Invalid product selection.");
    return { name: FLAVOURS[slug].name, slug, quantity, price: FLAVOURS[slug].price, total: FLAVOURS[slug].price * quantity };
  });
  const tubs = normalized.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = normalized.reduce((sum, item) => sum + item.total, 0);
  const deliveryCharge = tubs >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { normalized, tubs, subtotal, deliveryCharge, total: subtotal + deliveryCharge };
}
