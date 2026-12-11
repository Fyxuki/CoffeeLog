#!/usr/bin/env python3
"""Rebuild js/data/beans.js and js/data/roasteries.js from the catalogue spreadsheet.

  python3 tools/build_from_catalog.py Roastery_Bean_Catalog.xlsx

One spreadsheet row = one bean entry (one bag size). Rows sharing a "Bean Key"
get the same `group`, so js/data/group.js shows them as one card (smallest
size first) with a size dropdown. Fields the site derives (category, island,
processGroups) are kept from the current beans.js when the same listing and
size is already there, otherwise guessed from the text.
"""
import json, pathlib, re, sys, datetime
import openpyxl

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from catalog_sync import load, save, bump, pid  # noqa: E402
from single_origin import keep_single_origin  # noqa: E402

ROASTERY_IDS = {
    "Herd Coffee Roaster": "herd", "The Espresso Embassy": "espresso-embassy",
    "Fugol Coffee Roasters": "fugol", "Morning Person Coffee Roaster": "morning-person",
    "TTKR Coffee": "ttkr", "Hana Roastery": "hana", "Ultra Coffee": "ultra",
    "Jack Runners Roastery (JR)": "jr", "Two Hands Full Coffee Roasters (THF)": "thf",
    "Makmur Jaya Coffee Roasters": "makmur-jaya",
    "Hayati Coffee Roaster": "hayati", "Arutala Coffee": "arutala", "Kurokoffee": "kurokoffee",
    "ta.ti.do coffee roasters": "tatido", "Navva Coffee Roasters": "navva",
}
ISLANDS = [
    ("Outside Indonesia", r"ethiopia|colombia|kenya|brazil|panama|costa rica|ecuador|rwanda|burundi|guatemala|honduras|nicaragua|el salvador|peru|bolivia|mexico|yemen|tanzania|uganda|china|yunnan|thailand|vietnam|india|myanmar|laos|papua new guinea|png|jamaica|hawaii|burundi|congo|malawi|zambia|timor|sidama|yirgacheffe|guji|huila|nari[nñ]o|cauca|tolima|antioquia|boquete|tarraz[uú]|minas gerais|cerrado"),
    ("Sumatra", r"sumatra|sumatera|aceh|gayo|kerinci|toba|mandailing|lintong|sipirok|pollung|seriburaja|jambi|lampung|bengkulu|semendo|riau|solok|takengon|bener meriah|leuser|karo|sidikalang|simalungun|humbang|dairi|pagar ?alam"),
    ("Java", r"\bjava\b|jawa|garut|bandung|ciwidey|kamojang|malabar|ijen|puntang|papandayan|pangalengan|halu|preanger|temanggung|mekarwangi|sukahurip|cikuray|manglayang|tilu|jampang|wanoja|indragiri|rancabali|sumedang|tasik|kuningan|ciamis|cianjur|sindoro|sumbing|dieng|merapi|merbabu|bromo|semeru|malang|dampit|argopuro|raung|lumajang|priangan|wanayasa|burangrang|sunda|don obar|de berman|raos|cibeber|tangkuban"),
    ("Bali", r"bali|kintamani|batur|pupuan"),
    ("Flores", r"flores|bajawa|manggarai|ngada|ende|gulang"),
    ("Sulawesi", r"sulawesi|toraja|enrekang|kalosi|malino|mamasa|gowa|sinjai|bantaeng|tirta"),
    ("Papua", r"papua|wamena|baliem|moanemani|nabire|pegunungan bintang"),
]
PROCESS = [
    ("Decaf", r"decaf"),
    ("Experimental fermentation", r"anaerob|carbonic|yeast|thermal|co-?ferment|infus|lactic|ferment|hypoxia|anoxia|maceration|koji|mossto|extended|double|triple|\bdrf\b|cm\b"),
    ("Wet-hulled", r"wet[- ]?hull|giling basah|semi[- ]?washed"),
    ("Honey", r"honey|pulped natural|miel"),
    ("Natural", r"natural|dry process|sun[- ]?dried"),
    ("Washed", r"washed|wash\b|fully washed"),
]


def na(v):
    return None if v in (None, "", "N/A", "n/a", "-") else v


def slug(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")


def grams(size):
    m = re.search(r"(?:(\d+)\s*x\s*)?(\d+(?:[.,]\d+)?)\s*(kg|g)\b", str(size or "").lower())
    if not m:
        return 0
    return (int(m.group(1)) if m.group(1) else 1) * float(m.group(2).replace(",", ".")) * (1000 if m.group(3) == "kg" else 1)


def island(r):
    text = " ".join(str(na(r[k]) or "") for k in ("Origin", "Bean Name", "Producer / Farm")).lower()
    if re.search(r"blend|house|campuran", str(r["Bean Name"]).lower()) and not na(r["Origin"]):
        return "Multi-origin blend"
    hits = [name for name, rx in ISLANDS if re.search(rx, text)]
    if len(hits) == 1:
        return hits[0]
    if len(hits) > 1:
        return "Multi-origin blend" if "Outside Indonesia" in hits else "Indonesia (mixed)"
    if re.search(r"indonesia|arabica|robusta|arabika", text):
        return "Indonesia (mixed)"
    return "Not stated"


def process_groups(r):
    text = " ".join(str(na(r[k]) or "") for k in ("Process", "Bean Name")).lower()
    out = [name for name, rx in PROCESS if re.search(rx, text)]
    return out or ["Not stated"]


def category(r, isl):
    t = " ".join(str(na(r[k]) or "") for k in ("Bean Name", "Listing Title", "Roast Level")).lower()
    if grams(r["Bag Weight"]) >= 5000:
        return "Wholesale"
    if "capsule" in t or "kapsul" in t:
        return "Capsule"
    if re.search(r"gift|box set|hampers|bundle|bundling", t):
        return "Gift Set"
    if re.search(r"ground|bubuk", str(r["Bean Name"]).lower()):
        return "Ground Coffee"
    if "kopi susu" in t:
        return "Es Kopi Susu Blend"
    if "espresso" in t:
        return "Specialty Espresso"
    if re.search(r"blend|robusta", t):
        return "Blend"
    return "International Specialty" if isl == "Outside Indonesia" else "Indonesia Specialty"


def main(xlsx):
    wb = openpyxl.load_workbook(xlsx, read_only=True)
    ws = wb["Beans"]
    it = ws.iter_rows(values_only=True)
    hdr = next(it)
    rows = [dict(zip(hdr, r)) for r in it if r and r[0]]
    # one entry per coffee and size: when a store lists the same size twice, keep the cheaper listing
    best = {}
    for r in rows:
        k = (r["Bean Key"], r["Bag Weight"])
        if k not in best or (na(r["Price (IDR)"]) or 1e12) < (na(best[k]["Price (IDR)"]) or 1e12):
            best[k] = r
    dropped = len(rows) - len(best)
    rows = [r for r in rows if best[(r["Bean Key"], r["Bag Weight"])] is r]
    head, old = load()
    old_by = {(pid(b["link"]), b["size"]): b for b in old}
    old_by_name = {(b["roastery"], b["name"], b["size"]): b for b in old}
    beans, ids = [], set()
    for r in rows:
        rid = ROASTERY_IDS.get(r["Roastery"]) or slug(r["Roastery"])
        name = r["Bean Name"].strip()
        size = na(r["Bag Weight"])
        prev = old_by.get((pid(r["Product Link"]), size)) or old_by_name.get((rid, name, size))
        isl = prev["origin"]["island"] if prev else island(r)
        base = f"{rid}-{slug(name)}-{slug(str(size or ''))}".strip("-")
        bid, n = base, 2
        while bid in ids:
            bid, n = f"{base}-{n}", n + 1
        ids.add(bid)
        img = na(r["Image File Name"])
        image = f"assets/beans/{img}" if img else None
        stem = image.rsplit(".", 1)[0] if image else None
        alts = [stem + ".jpeg", stem + ".png"] if stem else []
        if prev:
            alts += [prev["image"]] + [a for a in prev.get("imageAlts", []) if a not in alts]
        beans.append({
            "id": bid, "name": name, "group": r["Bean Key"], "roastery": rid,
            "category": prev["category"] if prev else category(r, isl),
            "origin": {"text": na(r["Origin"]), "island": isl},
            "process": na(r["Process"]),
            "processGroups": prev["processGroups"] if prev else process_groups(r),
            "variety": na(r["Variety"]), "roast": na(r["Roast Level"]), "size": size,
            "price": na(r["Price (IDR)"]), "normalPrice": na(r["Normal Price (IDR)"]),
            "priceNote": na(r["Price Note"]), "notes": na(r["Roaster's Notes"]),
            "altitude": na(r["Altitude"]), "producer": na(r["Producer / Farm"]),
            "source": na(r["Source"]), "link": na(r["Product Link"]),
            "checked": str(na(r["Date Checked"]) or datetime.date.today().isoformat())[:10],
            "image": image, "imageAlts": alts, "review": prev["review"] if prev else None,
        })
    head = re.sub(r"Source: .*?\n   (each|from).*?\n", "Source: the catalogue spreadsheet (Roastery_Bean_Catalog.xlsx), from\n   each roastery's official Tokopedia store.\n", head, flags=re.S)
    if "group  " not in head:
        head = head.replace("   id, name,", "   group      rows with the same group are one coffee in several bag sizes\n   id, name,")
    beans, dropped = keep_single_origin(beans)          # single-origin coffee only (tools/single_origin.py)
    print(f"left out {len(dropped)} non-single-origin listing(s)")
    save(head, beans)

    # roasteries: keep existing entries, add new ones from the Roasteries sheet
    rpath = ROOT / "js/data/roasteries.js"
    src = rpath.read_text(encoding="utf-8")
    rhead, rrest = src.split("const ROASTERIES = [", 1)
    have = [json.loads(l.strip().rstrip(",")) for l in rrest.rsplit("];", 1)[0].splitlines() if l.strip().startswith("{")]
    known = {x["id"] for x in have}
    for r in wb["Roasteries"].iter_rows(min_row=2, values_only=True):
        if not r[0]:
            continue
        rid = ROASTERY_IDS.get(r[0]) or slug(r[0])
        if rid in known:
            continue
        loc = r[1] or ""
        city = re.sub(r"\s*\(.*\)", "", loc).strip() or None
        area = (re.search(r"\((.*)\)", loc) or [None, None])[1]
        have.append({"id": rid, "name": r[0], "city": city, "area": area, "since": None, "image": None,
                     "shop": r[2], "website": None, "instagram": r[3],
                     "about": f"{'Roaster in ' + city if city else 'Roaster'}. Listings come from its official Tokopedia store."})
    rpath.write_text(rhead + "const ROASTERIES = [\n" + ",\n".join("  " + json.dumps(x, ensure_ascii=False) for x in have) + "\n];\n", encoding="utf-8")
    bump()
    print(dropped, "duplicate size listings skipped;", len(beans), "beans,", len({b["group"] for b in beans}), "coffees,", len(have), "roasteries")


if __name__ == "__main__":
    main(sys.argv[1])
