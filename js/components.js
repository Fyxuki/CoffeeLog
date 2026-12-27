/* =====================================================================
   UI COMPONENTS
   Small functions that turn data into HTML. They never change data;
   app.js decides what to show and when. Change a component here and
   every page that uses it updates.
   ===================================================================== */

/* ---------- Helpers ---------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rupiah = (n) => (n ? "Rp " + Number(n).toLocaleString("id-ID") : "—");
const roasteryOf = (bean) => ROASTERIES.find((r) => r.id === bean.roastery) || { name: "Unknown roastery", city: "—", area: "" };
const beansOf = (roastery) => BEANS.filter((b) => b.roastery === roastery.id);
const scoreLabel = (s) => (s >= 94 ? "Exceptional" : s >= 90 ? "Outstanding" : s >= 87 ? "Very good" : "Good");
const orNA = (v) => (v == null || v === "" ? `<span class="muted">Not stated</span>` : esc(v));
/* Price as listed, with the crossed-out normal price when there is one */
const place = (r) => esc([r.area, r.city].filter(Boolean).join(", "));
const PriceTag = (b) => b.price == null ? "Price not listed"
  : `${rupiah(b.price)}${b.normalPrice && b.normalPrice !== b.price ? ` <s class="muted">${rupiah(b.normalPrice)}</s>` : ""}`;
const sinceText = (r) => (r.since ? ` · since ${r.since}` : "");
const formatDate = (d) => { const [y, m, day] = d.split("-").map(Number); return new Date(y, m - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
const initials = (name) => name.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/* ---------- Page addresses ----------
   Every coffee and roastery has its own page, made by tools/build_pages.mjs.
   On the main page app.js catches clicks on data-hash links and opens the
   pop-up instead, so these addresses are for search engines and new tabs. */
const slugify = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const beanPath = (b) => `beans/${slugify(b.name)}-${b.roastery}/`;
const roasteryPath = (r) => `roasteries/${r.id}/`;
const beanLink = (b) => `href="${esc(beanPath(b))}" data-hash="bean-${esc(b.id)}"`;
const roasteryLink = (r) => `href="${esc(roasteryPath(r))}" data-hash="roastery-${esc(r.id)}"`;

const ATTRS = [["aroma", "Aroma"], ["acidity", "Acidity"], ["body", "Body"], ["flavor", "Flavor"], ["aftertaste", "Aftertaste"]];

/* ---------- Image placeholders (shown when image is null) ---------- */
/* A coffee bag drawn in SVG, with the bean name printed on it */
function BagPlaceholder(name) {
  return `<div class="ph ph-bag" aria-hidden="true">
    <svg viewBox="0 0 120 150" class="bag">
      <path d="M28 22h64l6 122H22z" fill="#c9a57c"/>
      <path d="M28 22h64l1 14H27z" fill="#b48e66"/>
      <path d="M60 22h32l6 122H62z" fill="#000" opacity=".08"/>
      <rect x="36" y="62" width="48" height="44" fill="#f6efe7"/>
      <path d="M60 70c-7 5-7 21 0 26M60 70c7 5 7 21 0 26" stroke="#3f1f10" stroke-width="3" fill="none"/>
    </svg>
    <span class="ph-name">${esc(name)}</span>
  </div>`;
}
/* A storefront drawn in SVG, with the roastery initials on the sign */
function ShopPlaceholder(name) {
  return `<div class="ph ph-shop" aria-hidden="true">
    <svg viewBox="0 0 160 110" class="shop">
      <rect x="20" y="34" width="120" height="70" fill="#f1e6da"/>
      <path d="M14 34h132l-8-20H22z" fill="#3f1f10"/>
      <path d="M14 34h132v8c-7 6-15 6-22 0-7 6-15 6-22 0-7 6-15 6-22 0-7 6-15 6-22 0-7 6-15 6-22 0-7 6-15 6-22 0z" fill="#c0392b"/>
      <rect x="34" y="56" width="40" height="30" fill="#d9c4ae"/><rect x="94" y="56" width="26" height="48" fill="#5a3a28"/>
      <text x="54" y="77" text-anchor="middle" font-size="15" font-weight="600" fill="#3f1f10" font-family="Inter Tight,Helvetica,Arial,sans-serif">${esc(initials(name))}</text>
    </svg>
  </div>`;
}
/* File names have spaces and brackets, so each part of the path is URL-encoded.
   If a photo is missing, app.js tries data-alts in turn, then draws the bag. */
const urlPath = (p) => p.split("/").map(encodeURIComponent).join("/");
const BeanImage = (b) => (b.image
  ? `<img src="${esc(urlPath(b.image))}" alt="${esc(b.name)}" loading="lazy" data-alts="${esc((b.imageAlts || []).map(urlPath).join("|"))}" data-ph="${esc(b.name)}">`
  : BagPlaceholder(b.name));
const RoasteryImage = (r) => (r.image ? `<img src="${esc(r.image)}" alt="${esc(r.name)}" loading="lazy"${r.imagePos ? ` style="object-position: ${esc(r.imagePos)}"` : ""}>` : ShopPlaceholder(r.name));
/* Who took the roastery photo; links to where it was posted */
const PhotoCredit = (r) => (r.image && r.imageCredit
  ? `<a class="photo-credit" href="${esc(r.imageCredit.url)}" target="_blank" rel="noopener">Photo: ${esc(r.imageCredit.name)}, Google Maps</a>` : "");

/* ---------- Score badge ---------- */
function ScoreBadge(review, size = "") {
  if (!review) return "";            // no badge until a bean has been cupped
  return `<div class="score ${size}" title="${scoreLabel(review.score)}"><b>${review.score}</b><span>pts</span></div>`;
}

/* ---------- Five attribute bars ---------- */
function RatingBars(review) {
  if (!review) return `<p class="muted">Not cupped yet.</p>`;
  return `<div class="bars">${ATTRS.map(([k, label]) => `
    <div class="bar-row"><span>${label}</span><i><b style="width:${review[k] * 10}%"></b></i><em>${review[k]}</em></div>`).join("")}</div>`;
}

/* ---------- Wishlist button (needs an account) ---------- */
function WishButton(id, on, extra = "") {
  return `<button class="btn ${on ? "btn-on" : ""} ${extra}" data-wish="${esc(id)}" aria-pressed="${on}">
    ${on ? "♥ In wishlist" : "♡ Add to wishlist"}</button>`;
}

/* wished = null leaves the wishlist button out (pages without accounts) */
function BeanCard(b, wished = false) {
  const r = roasteryOf(b);
  return `<article class="card">
    <a class="card-img" ${beanLink(b)} aria-label="${esc(b.name)}">${BeanImage(b)}${ScoreBadge(b.review)}</a>
    <div class="card-body">
      <a class="card-title" ${beanLink(b)}>${esc(b.name)}</a>
      <div class="muted small">${esc(r.name)} · ${esc(r.city)}</div>
      <div class="card-price">${b.size ? `<span>${esc(b.size)}</span> · ` : ""}${PriceTag(b)}${b.sizes && b.sizes.length > 1 ? ` <span class="muted n-sizes">· ${b.sizes.length} sizes</span>` : ""}</div>
      <div class="tags"><span class="tag">${esc(b.origin.island)}</span>${b.category ? `<span class="tag tag-p">${esc(b.category)}</span>` : ""}</div>
      ${wished === null ? "" : WishButton(b.id, wished, "btn-sm")}
    </div>
  </article>`;
}

/* ---------- Google Maps links of a roastery, one per place ---------- */
const mapsLink = (m, text) => `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const MapsList = (r) => (r.maps && r.maps.length ? `<div><h3>On Google Maps</h3><ul class="maps-list">${r.maps.map((m) =>
  `<li>${mapsLink(m, m.name + " →")}<span class="muted small">${esc(m.address)}</span></li>`).join("")}</ul></div>` : "");

/* ---------- Roastery card (grid) ---------- */
function RoasteryCard(r) {
  const n = beansOf(r).length, maps = r.maps || [];
  return `<article class="card">
    <a class="card-img card-img-wide" ${roasteryLink(r)} aria-label="${esc(r.name)}">${RoasteryImage(r)}</a>
    <div class="card-body">
      <a class="card-title" ${roasteryLink(r)}>${esc(r.name)}</a>
      <div class="muted small">${place(r)}${sinceText(r)}</div>
      <div class="small">${n} coffee${n === 1 ? "" : "s"} listed</div>
      ${maps.length > 1 ? `<div class="small"><span class="muted">Google Maps:</span> ${maps.map((m) => mapsLink(m, m.address)).join(" · ")}</div>` : ""}
      ${maps.length === 1 || r.instagram ? `<div class="small card-links">${maps.length === 1 ? mapsLink(maps[0], "Google Maps →") : ""}${r.instagram
        ? `<a href="${esc(r.instagram)}" target="_blank" rel="noopener" aria-label="${esc(r.name)} on Instagram">Instagram →</a>` : ""}</div>` : ""}
    </div>
  </article>`;
}

/* ---------- Home sections (also written into index.html by tools/build_pages.mjs) ---------- */
function HomeStats() {
  const cities = [...new Set(ROASTERIES.map((r) => r.city))].sort();
  const singles = BEANS.filter((b) => /single origin|specialty/i.test(b.category || "") && !/espresso/i.test(b.category || ""));
  return [
    [ROASTERIES.length, "roasteries"], [BEANS.length, "coffees listed"], [singles.length, "single-origin & specialty lots"], [cities.length, "cities: " + cities.join(" & ")]
  ].map(([n, l]) => `<div class="stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("");
}
const homeBeans = () => ROASTERIES.flatMap((r) => beansOf(r).filter((b) => b.notes).slice(0, 2)).slice(0, 4);   // fixed picks for the generated page; visitors get randomHomeBeans()
/* Copy of a list in random order */
function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/* Random coffees for the home page, each from a different roastery */
function randomHomeBeans() {
  const seen = new Set();
  return shuffle(BEANS.filter((b) => b.notes)).filter((b) => !seen.has(b.roastery) && seen.add(b.roastery)).slice(0, 4);
}
const homeRoasteries = () => [...ROASTERIES].sort((a, b) => beansOf(b).length - beansOf(a).length || a.name.localeCompare(b.name)).slice(0, 4);

/* ---------- Toolbar pieces ---------- */
/* One column of checkboxes inside the Beans "Filter" dropdown */
function FilterColumn(group, selected) {
  return `<fieldset class="filter-col"><legend>${esc(group.title)}</legend>
    ${group.options.map(([v, label, hint]) => `
      <label><input type="checkbox" data-filter="${group.key}" value="${esc(v)}" ${selected.includes(v) ? "checked" : ""}>
        <span>${esc(label)}${hint ? ` <small>${esc(hint)}</small>` : ""}</span></label>`).join("")}
  </fieldset>`;
}
/* Small tags under the toolbar showing which filters are on.
   Several groups may share one key (Origins has a column per island). */
function ActiveFilters(groups, filters) {
  const tags = [];
  for (const key of [...new Set(groups.map((g) => g.key))]) {
    const options = groups.filter((g) => g.key === key).flatMap((g) => g.options);
    for (const v of filters[key] || []) {
      const label = (options.find((o) => o[0] === v) || [v, v])[1];
      tags.push(`<button class="active-tag" data-unfilter="${key}" data-v="${esc(v)}" aria-label="Remove filter ${esc(label)}">${esc(label)} ×</button>`);
    }
  }
  return tags.length ? tags.join("") + `<button class="link" id="filter-clear">Clear all</button>` : "";
}
function SortSelect(id, options, value) {
  return `<label class="sort"><span class="chip-label">Sort</span><select id="${id}">${options.map(([v, l]) =>
    `<option value="${v}" ${v === value ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
}

/* ---------- Bean detail (modal) ---------- */
function BeanDetail(item, wished = false, sizeIdx = 0) {
  const sizes = item.sizes || [];
  const b = sizes[sizeIdx] ? { ...item, ...sizes[sizeIdx] } : item;    // the chosen bag size's price, link and photo
  const r = roasteryOf(b), rv = b.review;
  const [bean, ground] = rv ? rv.agtron.split("/").map(Number) : [0, 0];
  const pos = (v) => Math.max(0, Math.min(100, ((v - 25) / 70) * 100)); // Agtron scale 25 (dark) – 95 (light)
  return `<div class="detail">
    <div class="detail-img">${BeanImage(b)}${ScoreBadge(rv, "lg")}</div>
    <div class="detail-body">
      <a class="muted small" ${roasteryLink({ id: item.roastery })}>${esc(r.name)} · ${place(r)} →</a>
      <h2 id="modal-title">${esc(b.name)}</h2>
      ${rv ? `<p class="verdict">${rv.score} points · ${scoreLabel(rv.score)}</p>` : `<p class="muted">Not cupped yet</p>`}
      ${sizes.length > 1
        ? `<div class="detail-price size-row"><label class="size-pick"><span class="chip-label">Size</span>
            <select data-size-select aria-label="Bag size">${sizes.map((s, i) => `<option value="${i}" ${i === sizeIdx ? "selected" : ""}>${esc(s.size || "Size " + (i + 1))}</option>`).join("")}</select></label>
            <span>${PriceTag(b)}</span></div>`
        : `<p class="detail-price">${b.size ? esc(b.size) + " · " : ""}${PriceTag(b)}</p>`}
      ${b.priceNote ? `<p class="muted small">Price note: ${esc(b.priceNote)}</p>` : ""}
      <div class="facts">
        <div><span>Type</span>${orNA(b.category)}</div>
        <div><span>Origin</span>${orNA(b.origin.text)}</div>
        <div><span>Process</span>${orNA(b.process)}</div>
        <div><span>Variety</span>${orNA(b.variety)}</div>
        <div><span>Roast</span>${orNA(b.roast)}</div>
        <div><span>Altitude</span>${orNA(b.altitude)}</div>
        ${b.producer ? `<div><span>Producer</span>${esc(b.producer)}</div>` : ""}
      </div>
      <div><h3>Roaster's notes</h3><p>${orNA(b.notes)}</p></div>
      ${b.link ? `<p class="small muted">Price checked ${b.checked ? formatDate(b.checked) : ""} on ${esc(b.source || "the shop")}. <a href="${esc(b.link)}" target="_blank" rel="noopener">View listing →</a></p>` : ""}
      ${rv ? `
      <div><h3>Cupping scores</h3>${RatingBars(rv)}</div>
      <div><h3>Roast colour (Agtron)</h3>
        <div class="agtron"><u style="left:${pos(bean)}%">Bean ${bean}</u><u class="dn" style="left:${pos(ground)}%">Ground ${ground}</u></div>
        <div class="agtron-scale"><span>Darker</span><span>Lighter</span></div></div>
      <div><h3>Blind assessment</h3><p>${esc(rv.blind)}</p></div>
      <div><h3>Bottom line</h3><p>${esc(rv.bottomLine)}</p></div>` : ""}
      <div class="actions">${WishButton(item.id, wished)}</div>
    </div>
  </div>`;
}

/* ---------- Roastery detail (modal) ----------
   Shows a few random coffees, new each time it opens; the roastery's own page lists them all. */
const ROASTERY_PICKS = 4;
function RoasteryDetail(r) {
  const all = beansOf(r), list = shuffle(all).slice(0, ROASTERY_PICKS);
  return `<div class="detail detail-roastery">
    <div class="detail-img">${RoasteryImage(r)}${PhotoCredit(r)}</div>
    <div class="detail-body">
      <span class="muted small">${place(r)}${sinceText(r)}</span>
      <h2 id="modal-title">${esc(r.name)}</h2>
      <p>${esc(r.about)}</p>
      <p class="small">${r.shop ? `<a href="${esc(r.shop)}" target="_blank" rel="noopener">Official shop →</a>` : ""}${r.website ? ` &nbsp; <a href="${esc(r.website)}" target="_blank" rel="noopener">Website →</a>` : ""}${r.instagram ? ` &nbsp; <a href="${esc(r.instagram)}" target="_blank" rel="noopener">Instagram →</a>` : ""}</p>
      ${MapsList(r)}
      <h3>${all.length > list.length ? `${list.length} of ${all.length} coffees` : `Coffees listed (${all.length})`}</h3>
      ${list.length ? `<div class="mini-list">${list.map((b) => `
        <a ${beanLink(b)} class="mini">
          <span class="mini-img">${BeanImage(b)}</span>
          <span><b>${esc(b.name)}</b><br><span class="muted small">${b.size ? esc(b.size) + " · " : ""}${b.price != null ? rupiah(b.price) : "price not listed"}</span></span>
        </a>`).join("")}</div>` : `<p class="muted">No coffees listed yet.</p>`}
      ${all.length > list.length ? `<p class="small"><a href="${esc(roasteryPath(r))}">See all ${all.length} coffees →</a></p>` : ""}
    </div>
  </div>`;
}
