"""Which coffees the site lists: SINGLE ORIGIN only (person's decision, 10 Dec 2026).

A coffee (all bag sizes with the same `group`, else roastery + name) is judged by its
smallest bag size. It is left out when it is
  - a BLEND: name/type says blend, house or arabusta, gives an arabica/robusta split
    (e.g. "50% Arabica / 50% Robusta", "50r/50a"), or origin.island is
    "Multi-origin blend";
  - OTHER: capsules, box sets, bundles, gift sets, samplers, kits;
  - UNCLEAR: no stated origin (origin.island "Not stated" or no origin text),
    unless the name says "single origin".
js/data/group.js applies the same rule when the page loads.
"""
import re

BLEND = re.compile(r"blend|arabusta|house|\d+\s*%?\s*arabica\s*/?\s*\d+\s*%?\s*robusta|robusta\s*/?\s*-?\s*\d+\s*%?\s*arabica|\d+\s*r\s*/\s*\d+\s*a\b", re.I)
OTHER = re.compile(r"capsule|box set|bundle|gift|sampler|kit", re.I)


def grams(s):
    m = re.search(r"(?:(\d+)\s*x\s*)?(\d+(?:[.,]\d+)?)\s*(kg|g)\b", str(s or "").lower())
    if not m:
        return float("inf")
    return (int(m.group(1)) if m.group(1) else 1) * float(m.group(2).replace(",", ".")) * (1000 if m.group(3) == "kg" else 1)


def kind(b):
    t = " ".join([b.get("name") or "", b.get("category") or ""])
    o = b.get("origin") or {}
    if BLEND.search(t) or o.get("island") == "Multi-origin blend":
        return "blend"
    if OTHER.search(t):
        return "other"
    if re.search(r"single origin", t, re.I):
        return "single"
    if o.get("island") == "Not stated" or not o.get("text"):
        return "unclear"
    return "single"


def key(b):
    return b.get("group") or (b["roastery"] + "|" + b["name"].strip().lower())


def keep_single_origin(beans):
    """Return (kept listings, removed listings), judging each coffee by its smallest size."""
    groups = {}
    for b in beans:
        groups.setdefault(key(b), []).append(b)
    kept, removed = [], []
    for b in beans:
        first = sorted(groups[key(b)], key=lambda x: (grams(x.get("size")), x.get("price") or 0))[0]
        (kept if kind(first) == "single" else removed).append(b)
    return kept, removed
