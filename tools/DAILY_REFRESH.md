# Daily catalogue refresh

If the catalogue spreadsheet changed since the last run, first run
`python3 tools/build_from_catalog.py <xlsx>` and copy any new photos from the
project's photo zip into `assets/beans/` (names = the sheet's Image File Name).

Runs every day at 9:00 AM Asia/Jakarta, reading only that day's stores (see "Store rotation" below). Source of truth: each roastery's official
Tokopedia store (the `shop` field in `js/data/roasteries.js`).

1. For each roastery, open `<shop>/product?perpage=80` in a real browser, scroll to the
   end, and collect every product card: `{roastery, id, href, name, price, normal}`
   (`id` = the long number in the product URL; `price` = first Rp price, `normal` =
   the crossed-out one). Skip merch, water, tools, drip bags, cold brew, samples,
   tasting kits. Keep wholesale bags (5 kg / 10 kg).
2. `python3 tools/catalog_sync.py diff scrape.json` lists price changes, new listings
   and listings no longer shown (often sold out: report them, don't delete them).
3. For each new listing, open the product page and read origin, process, variety,
   roast, bag sizes and prices, roaster's notes, altitude, producer. Write one bean
   object per bag size with the same fields as `js/data/beans.js` (missing = `null`).
   Give every bag size of the same coffee exactly the same `name` (and roastery):
   js/data/group.js merges them into one card showing the smallest size, with a
   size dropdown in the pop-up that switches price, link and photo.
   Pick `category`, `origin.island` and `processGroups` from values already used.
   SINGLE ORIGIN ONLY (person, 10 Dec 2026): don't add blends, house blends,
   arabica/robusta mixes, capsules, box sets, kits, or coffees with no stated
   origin. `apply` drops them anyway (tools/single_origin.py) and lists what it left out.
4. Image (since 21 Dec 2026; no zip, no download by the person): on the product page,
   in the browser, take the first `white-pad-v1:1600:1600` URL from
   `document.documentElement.outerHTML` (unescape `&amp;`). It is a signed URL on
   p16/p19-images-sign-sg.tokopedia-static.net, and the environment now allows those hosts. So `curl` it
   straight from the container to `assets/beans/<Roastery short name> - <Bean Name>.jpg`,
   set `image` on every size of that coffee, and append the file to
   /mnt/project-files/bean-catalog/Roastery_Bean_Images_HD_All.zip (`zip -q -j`).
   The URLs expire, so download them in the same run.
5. `python3 tools/catalog_sync.py apply patch.json`, check the beans count, then run
   `node tools/build_pages.mjs` and check that it finishes without an error (it writes
   to `_site/`, which git ignores). Commit to `main` and push. The deploy runs the same
   script, so new coffees get their own page and sitemap entry; if it fails, the site
   stays on the previous version.

## Notes from the first run (10 Dec 2026)

- The store page only renders 10 cards, but its HTML carries the full list: in the
  browser tab, `fetch('/<shop>/product?perpage=80')`, cut out the JSON after
  `window.__cache=`, and read every key ending `.data.N` (name, product_url) with its
  `.data.N.price.text_idr` and `.data.N.campaign` (original price). Page 2 is
  `/<shop>/product/page/2?perpage=80` while `.links.next` is set.
- Fugol and Morning Person serve a client-rendered page with an empty cache. Read
  them in the live tab instead: collect the 10 cards, click
  `a[data-testid="btnShopProductPageNext"]`, repeat. Fugol's "Semua Produk" stops
  after 4 pages, so also click through each `/fugolcoffee/etalase/...` section.
  Keep each browser call under ~40 s (start long loops in the background and save
  progress to localStorage).
- Only update `price`. Leave `normalPrice` as the catalogue has it: most stores show
  a crossed-out price exactly Rp25.000 higher, which is a voucher, not a real price.
- Mark every listing whose price was confirmed with `"checked": [ids]` in the patch;
  `apply` then also moves the "Prices checked" date in index.html (Jakarta date).
- The list price is the listing's default variant, not always the smallest size.
  Only update a price directly when the listing has one size on the site; for
  multi-size listings a list price that equals one of the sizes is not a change.
- Many store cards are not roasted coffee (green beans, merch, grinders, bundles,
  samples, packaging) or duplicate listings of a coffee already on the site.
  Only add a listing when it is a roasted coffee the site does not have yet.

## Non-espresso roasteries
For hayati, arutala, kurokoffee, tatido and navva, add only filter (non-espresso)
coffees: skip espresso roasts, Navva's "Premium 100% ..." lines and its flavour-infused
coffees. Navva's Tokopedia store is navva-roastery ("Navva Roastery").

## Store rotation (since 25 Dec 2026)

The person asked to read fewer stores per day so Tokopedia blocks less, with every
store fully checked at least once a month. `tools/rotation.json` holds the plan:

1. Today's group = `groups` key `"ABCDE"[(today - start).days % 5]` (Jakarta date).
2. Add every store whose `last_full` is 5 or more days before today (carry-over
   for stores that were blocked). If that makes more than 5 stores, take the 5
   stalest and leave the rest for tomorrow.
3. Read only those stores (all store-list pages), compare, and put only their
   confirmed listings in `checked`. New coffees from those stores are added as usual.
4. Set `last_full` to today for each store whose store-list pages all loaded. A
   store with any blank page keeps its old date, so it is carried over.
5. Multi-page stores (`pages` in rotation.json: Fugol, Navva, Arutala, JR) may be read
   a page or two a day. Record each loaded page in `pages_read` with today's date and
   confirm the listings found on it. The store counts as fully checked once every page
   has a date within the last 4 days; then set `last_full` to the oldest of those dates.
   Prefer the overdue store's unread pages first. If ~2 page loads a day can't cover
   every store within a month, say so in the report.
6. Commit rotation.json with the data. In the report, name the stores read, any
   carried over, and any store whose `last_full` is now older than 14 days.

The header reads "Prices updated <date> · shops rechecked in rotation";
each listing's pop-up shows its own "Price checked" date.
