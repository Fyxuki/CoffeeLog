"""Which coffees the site lists: SINGLE ORIGIN only (person's decision, 10 Dec 2026).

A coffee (all bag sizes with the same `group`, else roastery + name) is judged by its
smallest bag size. It is left out when it is
  - a BLEND: name/type says blend, house or arabusta, gives an arabica/robusta split
    (e.g. "50% Arabica / 50% Robusta", "50r/50a"), or origin.island is
    "Multi-origin blend";
  - OTHER: capsules, box sets, bundles, gift sets, samplers, kits;
  - UNCLEAR: no stated origin (origin.island "Not stated" or "Indonesia (mixed)",
    or no origin text), unless the name says "single origin" and an origin is known.
  - Two origins in the origin text ("Guatemala / Peru", "Indonesian Washed /
    Indonesian Wet Hulled") count as a BLEND.
js/data/group.js applies the same rule when the page loads.
"""
import re

BLEND = re.compile(r"blend|arabusta|house|\d+\s*%?\s*arabica\s*/?\s*\d+\s*%?\s*robusta|robusta\s*/?\s*-?\s*\d+\s*%?\s*arabica|\d+\s*r\s*/\s*\d+\s*a\b", re.I)
TWO_ORIGINS = re.compile(r"\w\s/\s\w")
UNCLEAR = ("Not stated", "Indonesia (mixed)")
OTHER = re.compile(r"capsule|box set|bundle|gift|sampler|kit", re.I)


def grams(s):
    m = re.search(r"(?:(\d+)\s*x\s*)?(\d+(?:[.,]\d+)?)\s*(kg|g)\b", str(s or "").lower())
    if not m:
        return float("inf")
    return (int(m.group(1)) if m.group(1) else 1) * float(m.group(2).replace(",", ".")) * (1000 if m.group(3) == "kg" else 1)


def kind(b):
    t = " ".join([b.get("name") or "", b.get("category") or ""])
    o = b.get("origin") or {}
    if BLEND.search(t) or o.get("island") == "Multi-origin blend" or TWO_ORIGINS.search(o.get("text") or ""):
        return "blend"
    if OTHER.search(t):
        return "other"
    if o.get("island") in UNCLEAR or not o.get("text"):
        return "unclear"
    return "single"


# Origins the catalogue leaves blank or vague but the coffee's name makes clear
ORIGIN_FIX = {
    "Bajawa CM Natural": ("Flores", "Bajawa, Flores"),
    "Mountwa Rancabali - Anaerobic Natural": ("Java", "Rancabali, West Java"),
    "Wanoja Extended Natural": ("Java", "Kamojang, West Java"),
    "Metaverse Wind, Peanut Butter, Espresso Based": ("Outside Indonesia", None),
    "Brazil Single Origin Espresso": ("Outside Indonesia", "Brazil"),
    "Bromo Natural Vacum": ("Java", "Bromo, East Java"),
}


def fix_origins(beans):
    for b in beans:
        if b.get("name") in ORIGIN_FIX:
            isl, txt = ORIGIN_FIX[b["name"]]
            b["origin"]["island"] = isl
            b["origin"]["text"] = b["origin"].get("text") or txt


def key(b):
    return b.get("group") or (b["roastery"] + "|" + b["name"].strip().lower())


def keep_single_origin(beans):
    """Return (kept listings, removed listings), judging each coffee by its smallest size."""
    fix_origins(beans)
    groups = {}
    for b in beans:
        groups.setdefault(key(b), []).append(b)
    kept, removed = [], []
    for b in beans:
        first = sorted(groups[key(b)], key=lambda x: (grams(x.get("size")), x.get("price") or 0))[0]
        (kept if kind(first) == "single" else removed).append(b)
    return kept, removed
