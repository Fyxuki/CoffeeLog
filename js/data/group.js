/* =====================================================================
   GROUP BAG SIZES
   ---------------------------------------------------------------------
   beans.js has one entry per shop listing, so the same coffee in
   200 g and 1 kg is two entries. This file merges entries with the same
   `group` (the spreadsheet's Bean Key; else roastery and name) into one bean, with its sizes listed smallest first
   in `sizes`. The bean keeps the id of its smallest size.
   BEAN_LISTINGS keeps the original list; BEAN_ALIAS maps every listing
   id to the merged bean's id (old links and wishlists keep working).
   ===================================================================== */

const BEAN_LISTINGS = BEANS.slice();
const BEAN_ALIAS = {};
/* Grams in a size like "250 g", "1 kg", "2 x 200 g" or "15 g tube" */
const sizeGrams = (s) => {
  const m = String(s || "").toLowerCase().match(/(?:(\d+)\s*x\s*)?(\d+(?:[.,]\d+)?)\s*(kg|g)\b/);
  if (!m) return Infinity;
  return (m[1] ? Number(m[1]) : 1) * Number(m[2].replace(",", ".")) * (m[3] === "kg" ? 1000 : 1);
};
(() => {
  const groups = new Map();
  for (const b of BEAN_LISTINGS) {
    const k = b.group || b.roastery + "|" + b.name.trim().toLowerCase();
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(b);
  }
  const merged = [];
  for (const list of groups.values()) {
    list.sort((a, b) => sizeGrams(a.size) - sizeGrams(b.size) || (a.price ?? 0) - (b.price ?? 0));
    const sizes = list.map((x) => ({ id: x.id, size: x.size, price: x.price, normalPrice: x.normalPrice, priceNote: x.priceNote,
      link: x.link, source: x.source, checked: x.checked, image: x.image, imageAlts: x.imageAlts }));
    const bean = { ...list[0], sizes };
    list.forEach((x) => (BEAN_ALIAS[x.id] = bean.id));
    merged.push(bean);
  }
  BEANS.length = 0;
  BEANS.push(...merged);
})();
