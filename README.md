# CoffeeLog

A journal of Indonesian specialty coffee: roasteries and the beans they roast, starting with Bandung and Jakarta. Plain HTML, CSS and JavaScript. When `main` is pushed, GitHub Actions also builds a page for every coffee, roastery and origin (see "Pages for search engines").

## Deploy on GitHub Pages
1. Create a repository on GitHub and upload everything in this folder (keep the folder structure; `index.html` must be at the top level).
2. In the repository go to **Settings → Pages**, set **Source** to "GitHub Actions".
3. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Folder structure
```
index.html              page structure (Home, Roastery, Beans, Glossary, Contact Us)
css/styles.css          all styling; colours and type sizes are at the top
js/data/roasteries.js   ROASTERIES list  ← add roasteries here
js/data/beans.js        BEANS list       ← add beans here
js/data/glossary.js     GLOSSARY terms   ← add terms here
js/data/hero.js         HERO_IMAGES      ← Home sliding pictures
js/data/tastes.js       TASTES families  ← Taste dropdown on Beans (matched to bean notes)
js/components.js        reusable card / detail components
js/app.js               page switching, filters, sorting
js/account.js           log in / sign up / wishlist (Supabase)
js/config.js            your Supabase URL + anon key  ← fill in
js/vendor/supabase.js   Supabase client library (MIT), served from this site
supabase-setup.sql      wishlist table + privacy rules, run once in Supabase
assets/beans/           Beans-1.jpg, Beans-2.jpg, …   bean thumbnails
assets/roastery/        Roastery-1.jpg, Roastery-2.jpg, … roastery thumbnails
assets/logo.png, assets/hero/Hero-N.jpg (Home slides, listed in js/data/hero.js)
```

## Adding a bean
1. Save the photo as `assets/beans/Beans-41.jpg` (next free number). Portrait 4:5 works best.
2. In `js/data/beans.js` copy one line (one coffee listing), change the values and set `image: "assets/beans/Beans-41.jpg"`.

## Adding a roastery
1. Save the photo as `assets/roastery/Roastery-3.jpg`. Landscape 16:10 works best.
2. In `js/data/roasteries.js` copy one line, change the values and set `image: "assets/roastery/Roastery-3.jpg"`.

All roasteries, beans and scores in this version are sample data.

## Beans filters

The Beans page has one **Filters** dropdown with three sections: Origins (regions grouped by island), Taste (flavour families from `js/data/tastes.js`) and Roastery & process (city, process, show).

## Pages for search engines

`node tools/build_pages.mjs` copies the site to `_site/` and adds real pages made from `js/data/`: `/beans/`, `/roasteries/` (and `/roasteries/city/…` for cities with two or more roasteries), `/indonesia-single-origin/` (and one page per island), `/glossary/`, plus `sitemap.xml`. The deploy workflow runs it on every push, so nothing generated is committed. Header, footer and cards come from `index.html` and `js/components.js`. If the site moves to another address, change `SITE` in the script and the addresses at the top of `index.html`.

## Accounts and wishlist (Supabase)

Visitors can create an account, log in and save beans to a wishlist. Accounts are stored by [Supabase](https://supabase.com) (passwords are hashed by Supabase; this site never stores them).

1. Create a free project at supabase.com.
2. **SQL Editor → New query**: paste all of `supabase-setup.sql` and press Run.
3. **Authentication → URL Configuration**: set *Site URL* to your GitHub Pages address (for example `https://yourname.github.io/coffeelog/`) and add the same address under *Redirect URLs*. Email confirm and password-reset links come back here.
4. **Project Settings → API**: copy the *Project URL* and the *anon public* key into `js/config.js`. Never use the `service_role` / secret key in the website.
5. Upload the site again. The Menu now shows **Log in / Sign up**.

Note: free Supabase projects pause after about a week without visits; wake it from the Supabase dashboard. Accounts don't work inside the Claude artifact preview (it blocks outside connections); they work on GitHub Pages.

## Data source

Roasteries and coffees come from the catalogue spreadsheet Roastery_Bean_Catalog.xlsx (official Tokopedia stores of Herd Coffee Roaster, The Espresso Embassy, Fugol Coffee Roasters, Morning Person Coffee Roaster, TTKR Coffee, Hana Roastery, Ultra Coffee and Jack Runners Roastery). Rebuild with `python3 tools/build_from_catalog.py Roastery_Bean_Catalog.xlsx`. Each bag size is its own entry; entries with the same `group` (the sheet's Bean Key) show as one card with the smallest size and a size dropdown. Fields a listing doesn't state are `null` and show as "Not stated". Bean photos are in `assets/beans/`, one per coffee named as the sheet's Image File Name; if one is missing the site draws a placeholder bag. A daily refresh is described in `tools/DAILY_REFRESH.md`.
