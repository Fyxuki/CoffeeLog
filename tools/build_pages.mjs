/* Builds the deployed site: a copy of the repository plus one real page per
   coffee, roastery, origin and city, and sitemap.xml.

     node tools/build_pages.mjs [output folder, default _site]

   The pages are made from js/data/ with the same components the main page uses,
   and the header and footer are taken from index.html. No packages needed. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://fyxuki.github.io/CoffeeLog/";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.resolve(process.argv[2] || path.join(ROOT, "_site"));
if (OUT === ROOT || ROOT.startsWith(OUT + path.sep)) throw new Error("The output folder must not contain the repository");

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const { BEANS, ROASTERIES, GLOSSARY, esc, slugify, roasteryOf, beansOf, orNA, place, sinceText, PriceTag, formatDate,
  BeanImage, RoasteryImage, PhotoCredit, BeanCard, RoasteryCard, MapsList, beanPath, roasteryPath, HomeStats, homeBeans, homeRoasteries } = new Function(
  ["js/data/roasteries.js", "js/data/beans.js", "js/data/group.js", "js/data/glossary.js", "js/components.js"].map(read).join("\n") +
  "\nreturn { BEANS, ROASTERIES, GLOSSARY, esc, slugify, roasteryOf, beansOf, orNA, place, sinceText, PriceTag, formatDate, BeanImage, RoasteryImage, PhotoCredit, BeanCard, RoasteryCard, MapsList, beanPath, roasteryPath, HomeStats, homeBeans, homeRoasteries };")();
if (!BEANS.length || !ROASTERIES.length) throw new Error("No beans or roasteries found in js/data/");

/* ---------- Copy the repository ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const name of fs.readdirSync(ROOT)) {
  const from = path.join(ROOT, name);
  if ([".git", ".github", "_site"].includes(name) || from === OUT) continue;
  fs.cpSync(from, path.join(OUT, name), { recursive: true });
}

/* Generated pages have no script to replace a missing photo, so settle it here */
for (const b of BEANS) b.image = [b.image, ...(b.imageAlts || [])].find((p) => p && fs.existsSync(path.join(ROOT, p))) || null;

/* ---------- Page shell ---------- */
const index = read("index.html");
const between = (a, b) => {
  const i = index.indexOf(a), j = index.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error(`index.html no longer contains ${i < 0 ? a : b}`);
  return index.slice(i, j);
};
const header = between('<div class="top-nav">', "<main>").replace(/ data-hash="[^"]*"/g, "");
const footer = between("<footer>", "<dialog").replace(/ data-hash="[^"]*"/g, "");
const fontsAndStyles = between('<link rel="preconnect"', "</head>");
const version = (index.match(/\?v=[\w-]+/) || [""])[0];

const urls = [""];
const written = new Set();
const json = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
const sentence = (s) => s.replace(/\s+/g, " ").trim();

/* crumbs: [[name, path], ...] ending with this page */
function page({ url, title, description, nav, crumbs, body, image }) {
  if (written.has(url)) throw new Error(`Two pages share the address ${url}`);
  written.add(url);
  const depth = url.split("/").length - 1;
  const trail = [["Home", ""], ...crumbs];
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="${"../".repeat(depth)}">
<title>${esc(title)} | CoffeeLog</title>
<meta name="description" content="${esc(sentence(description))}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CoffeeLog">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(sentence(description))}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}${image ? esc(image.split("/").map(encodeURIComponent).join("/")) : "assets/hero/Hero-1.jpg"}">
${json({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: trail.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + p })) })}
${fontsAndStyles}</head>
<body>
${header.replace(`data-nav="${nav}"`, `data-nav="${nav}" class="active"`)}
<main><div class="wrap band">
<nav class="crumbs" aria-label="Breadcrumb">${trail.map(([name, p], i) => i === trail.length - 1 ? `<span aria-current="page">${esc(name)}</span>` : `<a href="${p || "./"}">${esc(name)}</a>`).join(" / ")}</nav>
${body}
</div></main>

${footer}<script src="js/page.js${version}"></script>
</body>
</html>
`;
  fs.mkdirSync(path.join(OUT, url), { recursive: true });
  fs.writeFileSync(path.join(OUT, url, "index.html"), html);
  urls.push(url);
}

/* ---------- Shared pieces ---------- */
const byName = (a, b) => a.name.localeCompare(b.name);
const plural = (n, word, many = word + "s") => `${n} ${n === 1 ? word : many}`;
const list = (items) => items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + " and " + items.at(-1);
const cards = (beans) => `<div class="grid">${[...beans].sort(byName).map((b) => BeanCard(b, null)).join("")}</div>`;
const links = (items) => `<nav class="page-links" aria-label="Related pages">${items.map(([t, u]) => `<a class="tag" href="${esc(u)}">${esc(t)}</a>`).join("")}</nav>`;
const head = (h1, text) => `<div class="page-head"><h1>${esc(h1)}</h1><p class="muted">${esc(text)}</p></div>`;
const section = (title, content) => `<section class="page-section"><div class="section-head"><h2>${esc(title)}</h2></div>${content}</section>`;
const values = (beans, fn) => {             // most common first
  const n = new Map();
  for (const v of beans.flatMap(fn).filter((v) => v && v !== "Not stated")) n.set(v, (n.get(v) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map((x) => x[0]);
};

const ORIGINS = "indonesia-single-origin/";
const indonesian = BEANS.filter((b) => b.origin.island !== "Outside Indonesia");
const islands = values(indonesian, (b) => [b.origin.island]);
const islandPath = (i) => `${ORIGINS}${slugify(i)}/`;
const cities = values(ROASTERIES, (r) => [r.city]).filter((c) => ROASTERIES.filter((r) => r.city === c).length > 1);
const cityPath = (c) => `roasteries/city/${slugify(c)}/`;

/* ---------- Lists ---------- */
page({
  url: "beans/", nav: "beans", crumbs: [["Beans", "beans/"]],
  title: "Filter Coffee Beans from Indonesian Roasteries",
  description: `${BEANS.length} coffees from ${ROASTERIES.length} Indonesian roasteries, most of them for filter brewing. See origin, process, tasting notes, bag sizes and prices for each one.`,
  body: head("Filter coffee beans from Indonesian roasteries", `${BEANS.length} single-origin coffees from ${ROASTERIES.length} roasteries, most of them roasted for filter. Open one for its origin, process, tasting notes, bag sizes and prices.`) +
    links([["Search and filter", "#beans"], ["Indonesia single origin", ORIGINS], ...islands.map((i) => [i, islandPath(i)])]) + cards(BEANS)
});
page({
  url: "roasteries/", nav: "roastery", crumbs: [["Roasteries", "roasteries/"]],
  title: "Local Coffee Roasteries in Indonesia",
  description: `${ROASTERIES.length} local coffee roasteries in ${list(values(ROASTERIES, (r) => [r.city]))}, with the filter coffees each one sells.`,
  body: head("Local coffee roasteries in Indonesia", `${ROASTERIES.length} independent roasteries. Open one to see the coffees it sells and where to buy them.`) +
    links(cities.map((c) => [`Roasteries in ${c}`, cityPath(c)])) +
    `<div class="grid grid-wide">${[...ROASTERIES].sort(byName).map(RoasteryCard).join("")}</div>`
});
for (const c of cities) {
  const here = ROASTERIES.filter((r) => r.city === c).sort(byName), beans = here.flatMap(beansOf);
  page({
    url: cityPath(c), nav: "roastery", crumbs: [["Roasteries", "roasteries/"], [c, cityPath(c)]],
    title: `Coffee Roasteries in ${c}`,
    description: `${here.length} local coffee roasteries in ${c}: ${list(here.map((r) => r.name))}. Compare the ${beans.length} coffees they sell.`,
    body: head(`Coffee roasteries in ${c}`, `${list(here.map((r) => r.name))} sell ${beans.length} coffees listed here.`) +
      `<div class="grid grid-wide">${here.map(RoasteryCard).join("")}</div>` + section(`Coffees roasted in ${c}`, cards(beans))
  });
}
page({
  url: ORIGINS, nav: "beans", crumbs: [["Indonesia single origin", ORIGINS]],
  title: "Indonesia Single Origin Coffee Beans",
  description: `${indonesian.length} Indonesian single-origin coffees from ${list(islands)}, sold by local roasteries. Compare process, tasting notes and price.`,
  body: head("Indonesia single origin coffee", `${indonesian.length} coffees grown in Indonesia and roasted by local roasteries, by island.`) +
    links(islands.map((i) => [`${i} (${indonesian.filter((b) => b.origin.island === i).length})`, islandPath(i)])) +
    islands.map((i) => section(i, cards(indonesian.filter((b) => b.origin.island === i)))).join("")
});
for (const i of islands) {
  const beans = indonesian.filter((b) => b.origin.island === i);
  const processes = values(beans, (b) => b.processGroups).slice(0, 3).map((p) => p.toLowerCase());
  const roasters = new Set(beans.map((b) => b.roastery)).size;
  page({
    url: islandPath(i), nav: "beans", crumbs: [["Indonesia single origin", ORIGINS], [i, islandPath(i)]],
    title: `${i} Single Origin Coffee Beans`,
    description: `${plural(beans.length, "single-origin coffee")} grown in ${i}, from ${plural(roasters, "Indonesian roastery", "Indonesian roasteries")}. Compare process, tasting notes and price.`,
    body: head(`${i} single origin coffee`, `${plural(beans.length, "coffee")} grown in ${i}, from ${plural(roasters, "roastery", "roasteries")}.${processes.length ? ` Most common processing: ${list(processes)}.` : ""}`) +
      links(islands.filter((x) => x !== i).map((x) => [x, islandPath(x)])) + cards(beans)
  });
}

/* ---------- One page per roastery ---------- */
for (const r of ROASTERIES) {
  const beans = beansOf(r);
  const out = [["Official shop", r.shop], ["Website", r.website], ["Instagram", r.instagram]].filter((x) => x[1]);
  page({
    url: roasteryPath(r), nav: "roastery", crumbs: [["Roasteries", "roasteries/"], [r.name, roasteryPath(r)]],
    title: `${r.name}, Coffee Roastery in ${r.city}`,
    description: `${r.name} is a coffee roastery in ${r.city}, Indonesia. See ${plural(beans.length, "coffee")} with origin, process, tasting notes and prices.`,
    image: r.image,
    body: `<div class="detail detail-roastery page-detail"><div class="detail-img">${RoasteryImage(r)}${PhotoCredit(r)}</div><div class="detail-body">
<span class="muted small">${cities.includes(r.city) ? `<a href="${cityPath(r.city)}">${place(r)}</a>` : place(r)}${sinceText(r)}</span>
<h1>${esc(r.name)}</h1><p>${esc(r.about)}</p>
<p class="small">${out.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t} →</a>`).join(" &nbsp; ")}</p>${MapsList(r)}</div></div>` +
      section(`Coffees from ${r.name} (${beans.length})`, beans.length ? cards(beans) : `<p class="muted">No coffees listed yet.</p>`)
  });
}

/* ---------- One page per coffee ---------- */
for (const b of BEANS) {
  const r = roasteryOf(b), abroad = b.origin.island === "Outside Indonesia", url = beanPath(b);
  const more = beansOf(r).filter((x) => x !== b).sort((x, y) => (y.origin.island === b.origin.island) - (x.origin.island === b.origin.island) || byName(x, y)).slice(0, 4);
  const facts = [["Type", b.category], ["Origin", b.origin.text], ["Process", b.process], ["Variety", b.variety], ["Roast", b.roast], ["Altitude", b.altitude]];
  page({
    url, nav: "beans", image: b.image,
    crumbs: [...(abroad ? [["Beans", "beans/"]] : [["Indonesia single origin", ORIGINS], [b.origin.island, islandPath(b.origin.island)]]), [b.name, url]],
    title: `${b.name} by ${r.name}`,
    description: `${b.name}, a single-origin coffee from ${b.origin.text}, roasted by ${r.name} in ${r.city}.${b.process ? ` Process: ${b.process}.` : ""}${b.notes ? ` Tasting notes: ${b.notes}.` : ""}`,
    body: `<div class="detail page-detail"><div class="detail-img">${BeanImage(b).replace(' loading="lazy"', "")}</div><div class="detail-body">
<a class="muted small" href="${esc(roasteryPath(r))}">${esc(r.name)} · ${place(r)} →</a>
<h1>${esc(b.name)}</h1>
<ul class="size-list">${b.sizes.map((s) => `<li><span>${esc(s.size || "Size not stated")} · <b>${PriceTag(s)}</b></span>${s.link ? `<a class="small" href="${esc(s.link)}" target="_blank" rel="noopener">View listing →</a>` : ""}${s.priceNote ? `<span class="muted small">Price note: ${esc(s.priceNote)}</span>` : ""}</li>`).join("")}</ul>
<div class="facts">${facts.map(([k, v]) => `<div><span>${k}</span>${orNA(v)}</div>`).join("")}${b.producer ? `<div><span>Producer</span>${esc(b.producer)}</div>` : ""}</div>
<div><h2>Roaster's notes</h2><p>${orNA(b.notes)}</p></div>
${b.checked ? `<p class="small muted">Price checked ${formatDate(b.checked)} on ${esc(b.source || "the shop")}.</p>` : ""}
<div class="actions"><a class="btn" href="#bean-${esc(b.id)}">♡ Add to wishlist</a></div></div></div>` +
      (more.length ? section(`More from ${r.name}`, `<div class="grid">${more.map((x) => BeanCard(x, null)).join("")}</div>`) : "")
  });
}

/* ---------- Glossary ---------- */
page({
  url: "glossary/", nav: "glossary", crumbs: [["Glossary", "glossary/"]],
  title: "Indonesian Coffee Glossary",
  description: "Plain explanations of the words on Indonesian coffee bags: processing methods, varieties, roast terms and tasting words.",
  body: head("Glossary", "Words you will meet on Indonesian coffee bags and in cupping notes.") +
    `<div class="glossary">${[...GLOSSARY].sort((a, b) => a[0].localeCompare(b[0])).map(([t, m]) => `<div class="term"><b>${esc(t)}</b><span>${esc(m)}</span></div>`).join("")}</div>`
});

/* ---------- Main page: fill in the Home sections so they are in the HTML ---------- */
let home = index;
for (const [id, content] of [["home-stats", HomeStats()], ["home-beans", homeBeans().map((b) => BeanCard(b)).join("")], ["home-roasteries", homeRoasteries().map(RoasteryCard).join("")]]) {
  const next = home.replace(new RegExp(`(<div [^>]*id="${id}">)(</div>)`), (m, a, z) => a + content + z);
  if (next === home) throw new Error(`index.html no longer contains an empty #${id}`);
  home = next;
}
fs.writeFileSync(path.join(OUT, "index.html"), home);

fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${esc(u)}</loc></url>`).join("\n")}
</urlset>
`);
console.log(`${urls.length} pages: ${BEANS.length} coffees, ${ROASTERIES.length} roasteries, ${islands.length} islands, ${cities.length} cities`);
