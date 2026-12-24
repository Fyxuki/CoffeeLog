#!/usr/bin/env python3
"""Daily catalogue refresh helper for CoffeeLog.

  diff  SCRAPE.json   compare a store scrape with js/data/beans.js
  apply PATCH.json    write price updates and new beans into beans.js,
                      then bump the ?v= cache tags in index.html
  image B64FILE NAME  save a base64 JPEG (data URL or bare) as assets/beans/NAME.jpg

SCRAPE.json: [{"roastery": "ttkr", "id": "1734...", "href": "...", "name": "...",
               "price": 71000, "normal": 96000}, ...]
PATCH.json:  {"update": [{"id": "<bean id>", "price": 1, "normalPrice": 2, ...}],
              "checked": ["<bean id whose price was confirmed today>", ...],
              "add":    [<full bean object, same fields as beans.js>]}
"""
import base64, datetime, json, pathlib, re, subprocess, sys
from zoneinfo import ZoneInfo
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from single_origin import keep_single_origin  # noqa: E402


def jakarta_today():
    return datetime.datetime.now(ZoneInfo("Asia/Jakarta")).date()

ROOT = pathlib.Path(__file__).resolve().parent.parent
BEANS = ROOT / "js/data/beans.js"
INDEX = ROOT / "index.html"
PID = re.compile(r"-(\d{15,})(?:-\d{15,})?(?:\?|$)")


def load():
    src = BEANS.read_text(encoding="utf-8")
    head, rest = src.split("const BEANS = [", 1)
    body = rest.rsplit("];", 1)[0]
    beans = [json.loads(l.strip().rstrip(",")) for l in body.splitlines() if l.strip().startswith("{")]
    return head, beans


def save(head, beans):
    lines = ",\n".join("  " + json.dumps(b, ensure_ascii=False) for b in beans)
    BEANS.write_text(head + "const BEANS = [\n" + lines + "\n];\n", encoding="utf-8")


def pid(link):
    m = PID.search(link or "")
    return m.group(1) if m else None


def diff(path):
    scrape = json.loads(pathlib.Path(path).read_text())
    _, beans = load()
    by = {}
    for b in beans:
        by.setdefault(pid(b["link"]), []).append(b)
    seen = set()
    out = {"price_changes": [], "new": [], "missing": []}
    for s in scrape:
        seen.add(s["id"])
        entries = by.get(s["id"])
        if not entries:
            out["new"].append(s)
            continue
        low = min(entries, key=lambda b: b["price"] or 0)
        if len(entries) == 1 and (low["price"] != s["price"] or low["normalPrice"] != s.get("normal")):
            out["price_changes"].append({"id": low["id"], "old": [low["price"], low["normalPrice"]], "new": [s["price"], s.get("normal")]})
        elif len(entries) > 1 and low["price"] != s["price"]:
            out["price_changes"].append({"multi_size": [e["id"] for e in entries], "list_price": s["price"], "href": s["href"],
                                         "note": "several sizes: open the listing and read each size's price"})
    roasteries = {s["roastery"] for s in scrape}
    for k, entries in by.items():
        if k not in seen and entries[0]["roastery"] in roasteries:
            out["missing"].append([e["id"] for e in entries])
    print(json.dumps(out, ensure_ascii=False, indent=1))


def bump(checked=None):
    """Bump the ?v= cache tags; with `checked` (a date) also update the "Prices checked" labels."""
    html = INDEX.read_text(encoding="utf-8")
    if checked:
        label = f"{checked.day} {checked.strftime('%b %Y')}"
        # Shops are read in rotation (tools/rotation.json), so the header gives the date of
        # the latest update; each listing's pop-up shows its own "Price checked" date.
        html = re.sub(r"Prices (?:checked|updated) [^<]*<", f"Prices updated {label} · shops rechecked in rotation<", html)
        html = re.sub(r"(?:checked|updated) \d{1,2} \w{3} \d{4}", f"updated {label}", html)
    today = jakarta_today().strftime("%Y%m%d")
    cur = re.search(r"\?v=(\d{8})-(\d+)", html)
    n = int(cur.group(2)) + 1 if cur and cur.group(1) == today else 1
    INDEX.write_text(re.sub(r"\?v=[\w-]+", f"?v={today}-{n}", html), encoding="utf-8")


def apply(path):
    patch = json.loads(pathlib.Path(path).read_text())
    head, beans = load()
    idx = {b["id"]: b for b in beans}
    today = jakarta_today().isoformat()
    for u in patch.get("update", []):
        b = idx[u["id"]]
        b.update({k: v for k, v in u.items() if k != "id"})
        b["checked"] = u.get("checked", today)
    for nb in patch.get("add", []):
        if nb["id"] in idx:
            sys.exit(f"duplicate id {nb['id']}")
        nb.setdefault("checked", today)
        nb.setdefault("review", None)
        beans.append(nb)
        idx[nb["id"]] = nb
    for k in patch.get("checked", []):
        idx[k]["checked"] = today
    beans, dropped = keep_single_origin(beans)          # the site lists single-origin coffee only
    if dropped:
        print(f"left out {len(dropped)} non-single-origin listing(s): " + ", ".join(sorted({b['name'] for b in dropped})))
    save(head, beans)
    # sanity: the site must still parse
    subprocess.run(["node", "-e", f'eval(require("fs").readFileSync({json.dumps(str(BEANS))},"utf8").replace("const BEANS","globalThis.BEANS"));console.log(BEANS.length+" beans")'], check=True)
    bump(jakarta_today() if patch.get("checked") or patch.get("update") else None)


def image(b64file, name):
    data = pathlib.Path(b64file).read_text().strip()
    data = data.split(",", 1)[1] if data.startswith("data:") else data
    raw = base64.b64decode(data)
    if raw[:3] != b"\xff\xd8\xff":
        sys.exit("not a JPEG")
    dest = ROOT / "assets/beans" / f"{name}.jpg"
    dest.write_bytes(raw)
    print(dest, len(raw))


if __name__ == "__main__":
    cmd, *args = sys.argv[1:]
    {"diff": diff, "apply": apply, "image": image}[cmd](*args)
