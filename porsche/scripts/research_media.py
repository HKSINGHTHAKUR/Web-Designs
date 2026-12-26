"""Search Wikimedia Commons for reusable Porsche media and build contact sheets."""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from io import BytesIO

from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.environ.get("TEMP", "."), "porsche_media_research")
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "PorscheBeyondTheRedline/1.0 (concept design research; contact: local)"}

QUERIES = {
    "gt3rs": "Porsche 911 GT3 RS 992",
    "gt3rs_int": "Porsche 911 GT3 RS interior",
    "gt3rs_detail": "Porsche 911 GT3 RS wing",
    "turbo_s": "Porsche 911 Turbo S 992",
    "taycan": "Porsche Taycan Turbo S",
    "gt4rs": "Porsche 718 Cayman GT4 RS",
    "panamera": "Porsche Panamera 2024",
    "macan": "Porsche Macan 2024 electric",
    "heritage_917": "Porsche 917",
    "heritage_956": "Porsche 956",
    "heritage_962": "Porsche 962",
    "heritage_935": "Porsche 935",
    "heritage_904": "Porsche 904",
    "heritage_550": "Porsche 550 Spyder",
    "heritage_919": "Porsche 919 Hybrid",
    "heritage_963": "Porsche 963",
    "heritage_rsr": "Porsche 911 Carrera RSR",
    "interior_992": "Porsche 992 interior",
    "engine": "Porsche 911 engine",
    "track": "Porsche 911 GT3 RS race track",
}


def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def clean(html):
    return re.sub(r"<[^>]+>", "", html or "").replace("&amp;", "&").strip()


def search(query, limit=12):
    data = api({
        "action": "query", "format": "json", "generator": "search",
        "gsrsearch": query + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": limit,
        "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 640,
    })
    items = []
    for p in sorted(data.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
        ii = p["imageinfo"][0]
        em = ii.get("extmetadata", {})
        items.append({
            "title": p["title"], "w": ii["width"], "h": ii["height"], "mime": ii["mime"],
            "license": clean(em.get("LicenseShortName", {}).get("value")),
            "artist": clean(em.get("Artist", {}).get("value"))[:120],
            "thumb": ii.get("thumburl"), "url": ii["url"].split("?")[0],
            "page": ii.get("descriptionurl"),
        })
    return items


def contact_sheet(key, items):
    cols, cw, ch = 4, 480, 300
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cw, rows * (ch + 26)), "#111111")
    draw = ImageDraw.Draw(sheet)
    for i, it in enumerate(items):
        if not it.get("thumb"):
            continue
        path = os.path.join(OUT, f"{key}_{i}.jpg")
        if not os.path.exists(path):
            try:
                req = urllib.request.Request(it["thumb"], headers=UA)
                raw = urllib.request.urlopen(req, timeout=30).read()
                img = Image.open(BytesIO(raw)).convert("RGB")
                img.save(path, quality=88)
            except Exception as e:
                print("download fail", it["title"], e)
                continue
        img = Image.open(path).convert("RGB")
        img.thumbnail((cw, ch), Image.LANCZOS)
        x, y = (i % cols) * cw, (i // cols) * (ch + 26)
        sheet.paste(img, (x + (cw - img.width) // 2, y + (ch - img.height) // 2))
        draw.text((x + 6, y + ch + 5), f"{key}_{i}  {it['license']}", fill="#ff4343")
    out = os.path.join(OUT, f"sheet_{key}.jpg")
    sheet.save(out, quality=82)
    return out


if __name__ == "__main__":
    keys = sys.argv[1:] or list(QUERIES)
    manifest_path = os.path.join(OUT, "manifest.json")
    manifest = json.load(open(manifest_path)) if os.path.exists(manifest_path) else {}
    for k in keys:
        if k not in QUERIES:
            continue
        try:
            items = search(QUERIES[k], 12)
            manifest[k] = items
            sheet = contact_sheet(k, items)
            print(k, len(items), sheet)
            time.sleep(0.3)
        except Exception as e:
            print("ERR", k, e)
    json.dump(manifest, open(manifest_path, "w"), indent=2)
