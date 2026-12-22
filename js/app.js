/* =====================================================================
   APP: page routing, the Beans filter dropdown, sorting, the header
   menu. Reads ROASTERIES, BEANS and GLOSSARY
   from js/data/ and draws them with components.js. You should not need to edit this
   file to add roasteries, beans or glossary terms.
   ===================================================================== */
{
  const $ = (s) => document.querySelector(s);
  const PAGES = ["home", "roastery", "beans", "glossary", "contact", "account"];
  const unique = (arr) => [...new Set(arr)].sort();
  const byName = (a, b) => a.name.localeCompare(b.name);

  /* ---------- State (remembered in this browser) ---------- */
  const EMPTY_FILTERS = () => ({ island: [], taste: [], city: [], process: [], category: [] });
  const state = {
    beans: { q: "", filters: EMPTY_FILTERS(), sort: "az" },
    roastery: { q: "", sort: "az" }
  };
  try {
    const saved = JSON.parse(localStorage.getItem("surya-journal") || "{}");
    if (saved.beans && saved.beans.sort) state.beans.sort = saved.beans.sort;
    if (saved.beans && saved.beans.filters) for (const k in state.beans.filters) if (Array.isArray(saved.beans.filters[k])) state.beans.filters[k] = saved.beans.filters[k];
    if (saved.roastery && saved.roastery.sort) state.roastery.sort = saved.roastery.sort;
  } catch (e) {}
  const save = () => { try { localStorage.setItem("surya-journal", JSON.stringify(state)); } catch (e) {} };

  /* ---------- Sorting options ---------- */
  const BEAN_SORTS = [["az", "Name A–Z"], ["za", "Name Z–A"], ["location", "Roastery location"], ["origin", "Origin"], ["price", "Price: low to high"], ["price-desc", "Price: high to low"]];
  const ROASTERY_SORTS = [["az", "Name A–Z"], ["za", "Name Z–A"], ["location", "Location (city, area)"], ["beans", "Most coffees listed"]];

  const beanSorters = {
    az: byName,
    za: (a, b) => b.name.localeCompare(a.name),
    location: (a, b) => (roasteryOf(a).city + (roasteryOf(a).area || "")).localeCompare(roasteryOf(b).city + (roasteryOf(b).area || "")) || byName(a, b),
    origin: (a, b) => a.origin.island.localeCompare(b.origin.island) || byName(a, b),
    price: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity) || byName(a, b),
    "price-desc": (a, b) => (b.price ?? -1) - (a.price ?? -1) || byName(a, b)
  };
  const roasterySorters = {
    az: byName,
    za: (a, b) => b.name.localeCompare(a.name),
    location: (a, b) => (a.city + (a.area || "")).localeCompare(b.city + (b.area || "")) || byName(a, b),
    beans: (a, b) => beansOf(b).length - beansOf(a).length || byName(a, b)
  };

  /* ---------- Beans "Filters" dropdown ----------
     One panel with three sections: Origins, Taste, Roastery & process. */
  const ISLAND_ORDER = ["Sumatra", "Java", "Bali", "Sulawesi", "Flores", "Papua", "Indonesia (mixed)", "Multi-origin blend", "Outside Indonesia", "Not stated"];
  const PROCESS_ORDER = ["Washed", "Natural", "Honey", "Wet-hulled", "Experimental fermentation", "Decaf", "Other", "Not stated"];
  const rank = (order) => (a, b) => { const x = order.indexOf(a), y = order.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || a.localeCompare(b); };
  const count = (fn) => (v) => [v, v, String(BEANS.filter((b) => fn(b, v)).length)];
  const wordRe = (w) => new RegExp("(^|[^a-z])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");   // match at the start of a word
  const TASTE_RE = TASTES.map((t) => ({ id: t.id, res: t.words.map(wordRe) }));
  const tasteOf = (b) => TASTE_RE.filter((t) => b.notes && t.res.some((re) => re.test(b.notes))).map((t) => t.id);
  const SECTIONS = () => [
    { id: "origin", title: "Origins", groups: [
      { key: "island", title: "Where it's from", options: unique(BEANS.map((b) => b.origin.island)).sort(rank(ISLAND_ORDER)).map(count((b, v) => b.origin.island === v)) }
    ] },
    { id: "taste", title: "Taste", groups: [
      { key: "taste", title: "Flavour family", options: TASTES.filter((t) => BEANS.some((b) => tasteOf(b).includes(t.id))).map((t) => [t.id, t.name, t.words.slice(0, 4).join(", ")]) }
    ] },
    { id: "more", title: "Roastery, process & type", groups: [
      { key: "city", title: "Roastery city", options: unique(ROASTERIES.map((r) => r.city)).map(count((b, v) => roasteryOf(b).city === v)) },
      { key: "process", title: "Process", options: unique(BEANS.flatMap((b) => b.processGroups)).sort(rank(PROCESS_ORDER)).map(count((b, v) => b.processGroups.includes(v))) },
      { key: "category", title: "Type", options: unique(BEANS.map((b) => b.category || "Not stated")).map(count((b, v) => (b.category || "Not stated") === v)) }
    ] }
  ];
  const allGroups = () => SECTIONS().flatMap((x) => x.groups);
  let panelOpen = false;
  function beanMatches(b, f, q) {
    const r = roasteryOf(b);
    const has = (k, v) => !f[k].length || f[k].includes(v);
    return has("city", r.city) && has("island", b.origin.island) && has("category", b.category || "Not stated") &&
      (!f.process.length || b.processGroups.some((p) => f.process.includes(p))) &&
      (!f.taste.length || tasteOf(b).some((t) => f.taste.includes(t))) &&
      (!q || [b.name, r.name, b.category, b.origin.text, b.origin.island, b.process, b.variety, b.roast, b.notes].join(" ").toLowerCase().includes(q));
  }

  /* ---------- HOME ---------- */
  function renderHome() {
    const cities = unique(ROASTERIES.map((r) => r.city));
    const singles = BEANS.filter((b) => /single origin|specialty/i.test(b.category || "") && !/espresso/i.test(b.category || ""));
    $("#home-stats").innerHTML = [
      [ROASTERIES.length, "roasteries"], [BEANS.length, "coffees listed"], [singles.length, "single-origin & specialty lots"], [cities.length, "cities: " + cities.join(" & ")]
    ].map(([n, l]) => `<div class="stat"><b>${esc(n)}</b><span>${l}</span></div>`).join("");
    const latest = ROASTERIES.flatMap((r) => beansOf(r).filter((b) => b.notes).slice(0, 2)).slice(0, 4);   // a few from each roastery
    $("#home-beans").innerHTML = latest.map((b) => BeanCard(b, Account.has(b.id))).join("");
    const featured = [...ROASTERIES].sort(roasterySorters.beans).slice(0, 4);
    $("#home-roasteries").innerHTML = featured.map(RoasteryCard).join("");
  }

  /* ---------- BEANS ---------- */
  function renderToggles() {
    const btn = $("#filter-toggle"), n = Object.values(state.beans.filters).reduce((t, a) => t + a.length, 0);
    btn.innerHTML = `Filters${n ? ` (${n})` : ""} <span aria-hidden="true">${panelOpen ? "▴" : "▾"}</span>`;
    btn.classList.toggle("on", n > 0);
    btn.setAttribute("aria-expanded", panelOpen);
    $("#active-filters").innerHTML = ActiveFilters(allGroups(), state.beans.filters);
  }
  function renderBeanTools() {
    renderToggles();
    if (panelOpen) $("#filter-groups").innerHTML = SECTIONS().map((x) => `<section class="fsec fsec-${x.id}"><h3>${esc(x.title)}</h3>
      <div class="filter-cols">${x.groups.map((g) => FilterColumn(g, state.beans.filters[g.key])).join("")}</div></section>`).join("");
    $("#bean-sort").innerHTML = SortSelect("bean-sort-select", BEAN_SORTS, state.beans.sort);
  }
  function filteredBeans() {
    const q = state.beans.q.trim().toLowerCase();
    return BEANS.filter((b) => beanMatches(b, state.beans.filters, q)).sort(beanSorters[state.beans.sort] || byName);
  }
  const BEAN_BATCH = 40;                                // how many beans each "Show more" adds
  let beansShown = BEAN_BATCH;
  const beanCards = (list) => list.map((b) => BeanCard(b, Account.has(b.id))).join("");
  function renderMoreButton(total) {
    const left = total - beansShown;
    $("#bean-more").hidden = left <= 0;
    $("#bean-more-count").textContent = `Showing ${Math.min(beansShown, total)} of ${total}`;
    $("#bean-more-btn").textContent = `Show ${Math.min(left, BEAN_BATCH)} more`;
  }
  function showMoreBeans() {
    const list = filteredBeans(), from = beansShown, grid = $("#bean-grid");
    beansShown += BEAN_BATCH;
    grid.insertAdjacentHTML("beforeend", beanCards(list.slice(from, beansShown)));
    renderMoreButton(list.length);
    const first = grid.children[from];                  // keyboard users carry on from the first new bean
    if (first) first.querySelector("a").focus({ preventScroll: true });
  }
  /* keepShown: redraw without going back to the first batch (used when the wishlist changes) */
  function renderBeans(keepShown = false) {
    const list = filteredBeans();
    if (!keepShown) beansShown = BEAN_BATCH;
    $("#bean-count").textContent = `${list.length} of ${BEANS.length} beans`;
    $("#filter-apply").textContent = `Show ${list.length} bean${list.length === 1 ? "" : "s"}`;
    $("#filter-total").textContent = `${list.length} of ${BEANS.length} beans`;
    $("#bean-grid").innerHTML = list.length
      ? beanCards(list.slice(0, beansShown))
      : `<div class="empty">No beans match these filters. <button class="link" data-reset="beans">Clear filters</button></div>`;
    renderMoreButton(list.length);
  }
  function openFilter(open) {
    panelOpen = !!open;
    $("#filter-panel").hidden = !panelOpen;
    renderBeanTools();
  }

  /* ---------- Missing photos: try the next file name, then the drawn bag ---------- */
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.hasAttribute("data-ph")) return;
    const alts = (img.dataset.alts || "").split("|").filter(Boolean);
    if (alts.length) { img.dataset.alts = alts.slice(1).join("|"); img.src = alts[0]; return; }
    img.outerHTML = BagPlaceholder(img.dataset.ph);
  }, true);

  /* ---------- HOME HERO: pictures that slide on their own (js/data/hero.js) ----------
     Moves every 5 s. Swipe on phone, or drag with the mouse on PC; it carries on after. */
  function initHero() {
    const track = $("#hero-track"), n = HERO_IMAGES.length;
    track.innerHTML = HERO_IMAGES.map((h, i) =>
      `<figure class="hero-slide" aria-label="${i + 1} of ${n}"><img src="${esc(h.src)}" alt="${esc(h.alt)}" draggable="false" ${i ? 'loading="lazy"' : ""}></figure>`).join("");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const width = () => Math.max(1, track.clientWidth);
    let idx = 0, timer = null, settle = null, drag = null;
    const go = (i, smooth = !reduce) => { idx = ((i % n) + n) % n; track.scrollTo({ left: idx * width(), behavior: smooth ? "smooth" : "auto" }); };
    const restart = () => { clearInterval(timer); timer = setInterval(() => { if (basePage === "home" && !document.hidden && !drag) go(idx + 1); }, 5000); };

    // touch swipes scroll natively; remember where they stop
    track.addEventListener("scroll", () => { clearTimeout(settle); settle = setTimeout(() => { if (!drag) idx = Math.round(track.scrollLeft / width()); }, 160); }, { passive: true });
    track.addEventListener("touchstart", restart, { passive: true });

    // mouse drag on PC
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: track.scrollLeft, moved: 0 };
      track.classList.add("dragging"); track.setPointerCapture(e.pointerId);
    });
    track.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x; drag.moved = dx;
      track.scrollLeft = drag.left - dx;
    });
    const endDrag = () => {
      if (!drag) return;
      const dx = drag.moved, start = Math.round(drag.left / width());
      drag = null; track.classList.remove("dragging");
      go(Math.abs(dx) > width() * 0.12 ? start + (dx < 0 ? 1 : -1) : start);
      restart();
    };
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(idx + (e.key === "ArrowRight" ? 1 : -1)); restart(); }
    });
    addEventListener("resize", () => go(idx, false));
    restart();
  }

  /* ---------- ROASTERY ---------- */
  function renderRoasteryTools() {
    $("#roastery-sort").innerHTML = SortSelect("roastery-sort-select", ROASTERY_SORTS, state.roastery.sort);
  }
  function renderRoasteries() {
    const s = state.roastery, q = s.q.trim().toLowerCase();
    const list = ROASTERIES.filter((r) => !q || [r.name, r.city, r.area, r.about].join(" ").toLowerCase().includes(q)).sort(roasterySorters[s.sort] || byName);
    $("#roastery-count").textContent = `${list.length} of ${ROASTERIES.length} roasteries`;
    if (s.sort === "location") {           // group under a city heading
      let html = "", last = "";
      for (const r of list) { if (r.city !== last) { last = r.city; html += `<h3 class="group-head">${esc(r.city)}</h3>`; } html += RoasteryCard(r); }
      $("#roastery-grid").innerHTML = html;
    } else {
      $("#roastery-grid").innerHTML = list.map(RoasteryCard).join("");
    }
    if (!list.length) $("#roastery-grid").innerHTML = `<div class="empty">No roasteries match your search.</div>`;
  }

  /* ---------- GLOSSARY ---------- */
  function renderGlossary() {
    const q = $("#glossary-q").value.trim().toLowerCase();
    const list = [...GLOSSARY].sort((a, b) => a[0].localeCompare(b[0])).filter((g) => !q || (g[0] + " " + g[1]).toLowerCase().includes(q));
    let html = "", last = "";
    for (const [term, meaning] of list) {
      const letter = term[0].toUpperCase();
      if (letter !== last) { last = letter; html += `<div class="letter">${letter}</div>`; }
      html += `<div class="term"><b>${esc(term)}</b><span>${esc(meaning)}</span></div>`;
    }
    $("#glossary-list").innerHTML = html || `<p class="muted">No term found.</p>`;
  }

  function renderAll() { renderHome(); renderBeanTools(); renderBeans(); renderRoasteryTools(); renderRoasteries(); save(); }

  /* ---------- Header dropdown (☰ My journal) ---------- */
  const menuBtn = $("#menu-toggle"), menu = $("#main-menu");
  function setMenu(open) { menu.hidden = !open; menuBtn.setAttribute("aria-expanded", open); }
  menuBtn.addEventListener("click", (e) => { e.stopPropagation(); setMenu(menu.hidden); });
  menu.addEventListener("click", (e) => { if (e.target.closest("a, button")) setMenu(false); });

  /* ---------- Router ---------- */
  const modal = $("#modal");
  let basePage = null, openBeanId = null;
  /* Back and Forward return to where the visitor was on each page; links start at the top.
     A history entry is marked the first time it is visited, so a marked one means Back or Forward. */
  const place = {};
  const MARK = { visited: true };
  history.scrollRestoration = "manual";
  function showPage(name) {
    if (basePage) place[basePage] = scrollY;
    basePage = name;
    document.querySelectorAll("[data-page]").forEach((p) => (p.hidden = p.dataset.page !== name));
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === name));
    const cur = document.querySelector(`.menu [data-nav="${name}"]`);   // keep the current page link in view on phone
    if (cur) { const m = cur.parentElement; m.scrollLeft = cur.offsetLeft - m.offsetLeft - 16; }
    if (name !== "beans") openFilter(false);
  }
  function route() {
    const h = location.hash.slice(1) || "home";
    const returning = !!(history.state && history.state.visited);
    if (!returning) history.replaceState(MARK, "");
    if (h.startsWith("bean-")) {
      const id = h.slice(5), b = BEANS.find((x) => x.id === (BEAN_ALIAS[id] || id));
      if (b) {
        if (!["beans", "home", "roastery"].includes(basePage)) showPage("beans");
        openBeanId = b.id; openSize = Math.max(0, (b.sizes || []).findIndex((s) => s.id === id));
        return openModal(beanDetailHtml(b));
      }
    }
    if (h.startsWith("roastery-")) {
      const r = ROASTERIES.find((x) => x.id === h.slice(9));
      if (r) { showPage("roastery"); openBeanId = null; return openModal(RoasteryDetail(r)); }
    }
    if (modal.open) modal.close();
    if (h === "wishlist") { showPage("account"); return setTimeout(() => { const w = $("#wishlist"); if (!w.hidden) w.scrollIntoView(); }, 30); }
    const page = PAGES.includes(h) ? h : "home";
    const top = !returning ? 0 : page === basePage ? scrollY : place[page] || 0;
    showPage(page);
    scrollTo({ top });
  }
  let openSize = 0;                                     // which bag size the open bean shows
  const beanDetailHtml = (b) => BeanDetail(b, Account.has(b.id), openSize);
  document.addEventListener("change", (e) => {
    if (e.target.matches("[data-size-select]")) { openSize = Number(e.target.value) || 0; refreshBeanModal(); const sel = $("[data-size-select]"); if (sel) sel.focus(); }
  });
  window.addEventListener("account:changed", () => { renderHome(); renderBeans(true); if (openBeanId) refreshBeanModal(); });
  function refreshBeanModal() { const b = BEANS.find((x) => x.id === openBeanId); if (b) $("#modal-content").innerHTML = beanDetailHtml(b); }
  function openModal(html) {
    $("#modal-content").innerHTML = html;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  modal.addEventListener("close", () => { openBeanId = null; if (location.hash.slice(1) !== basePage) history.replaceState(MARK, "", "#" + basePage); });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  addEventListener("hashchange", route);

  /* ---------- Events ---------- */
  document.addEventListener("click", (e) => {
    // close dropdowns when clicking elsewhere
    if (!e.target.closest("#main-menu, #menu-toggle")) setMenu(false);
    if (panelOpen && !e.target.closest("#filter-panel, #filter-toggle")) openFilter(false);

    const t = e.target.closest("button");
    if (!t) return;
    if (t.id === "close-modal") return modal.close();
    if (t.id === "bean-more-btn") return showMoreBeans();
    if (t.id === "filter-toggle") return openFilter(!panelOpen);
    if (t.id === "filter-apply" || t.id === "filter-close") return openFilter(false);
    if (t.dataset.reset === "beans" || t.id === "filter-clear") {
      state.beans.filters = EMPTY_FILTERS(); state.beans.q = ""; $("#bean-q").value = "";
      return renderAll();
    }
    if (t.dataset.unfilter) {                  // × on an active-filter tag
      const [key, v] = [t.dataset.unfilter, t.dataset.v];
      state.beans.filters[key] = state.beans.filters[key].filter((x) => x !== v);
      return renderAll();
    }
  });
  document.addEventListener("change", (e) => {
    const c = e.target;
    if (c.dataset.filter) {                    // checkbox in the Filter dropdown
      const arr = state.beans.filters[c.dataset.filter];
      state.beans.filters[c.dataset.filter] = c.checked ? [...arr, c.value] : arr.filter((v) => v !== c.value);
      renderToggles(); renderBeans(); save();
    }
    if (c.id === "bean-sort-select") { state.beans.sort = c.value; renderAll(); }
    if (c.id === "roastery-sort-select") { state.roastery.sort = c.value; renderAll(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { setMenu(false); openFilter(false); } });
  $("#bean-q").addEventListener("input", (e) => { state.beans.q = e.target.value; renderBeans(); });
  $("#roastery-q").addEventListener("input", (e) => { state.roastery.q = e.target.value; renderRoasteries(); });
  $("#glossary-q").addEventListener("input", renderGlossary);

  /* ---------- Contact form: delivered to the owner's inbox by Web3Forms (key in js/config.js) ---------- */
  $("#contact-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target, btn = $("#contact-send"), note = $("#contact-note");
    const say = (text, bad) => { note.textContent = text; note.classList.toggle("err", !!bad); };
    if (!CONTACT_FORM_KEY) return say("This form can't send messages yet. Your text is still here, so you can copy it.", true);
    const data = Object.fromEntries(new FormData(form));
    btn.disabled = true; say("Sending…");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, access_key: CONTACT_FORM_KEY, subject: "CoffeeLog: " + data.topic, from_name: "CoffeeLog" })
      });
      if (!res.ok) throw new Error(res.status);
      form.reset(); say("Thanks. Your message has been sent.");
    } catch (err) {                          // keep the text so nothing is lost
      say("Your message wasn't sent. Please try again in a moment.", true);
    }
    btn.disabled = false;
  });

  Account.init();
  initHero();
  renderAll();
  renderGlossary();
  route();
}
