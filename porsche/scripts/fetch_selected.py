"""Fetch hand-picked Wikimedia Commons assets with attribution metadata.
Usage: python scripts/fetch_selected.py
"""
import json
import os
import re
import time
import urllib.parse
import urllib.request
from io import BytesIO
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "images")
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "PorscheBeyondTheRedline/1.0 (concept design; local build)"}


def api_titles(titles, width=2200):
    params = {
        "action": "query", "format": "json", "titles": "|".join(titles),
        "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": width,
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)["query"]["pages"]


def clean(html):
    return re.sub(r"<[^>]+>", "", html or "").replace("&amp;", "&").replace("&#160;", " ").strip()


def fetch_group(spec, limit_w=2200, quality=84):
    group, mapping = spec["group"], spec["files"]
    data = api_titles(list(mapping.values()), spec.get("width", limit_w))
    by_title = {p["title"]: p for p in data.values() if "imageinfo" in p}
    credits = []
    for slug, title in mapping.items():
        p = by_title.get(title)
        if not p:
            print("MISSING", slug, title)
            continue
        ii = p["imageinfo"][0]
        em = ii.get("extmetadata", {})
        url = ii.get("thumburl") or ii["url"]
        dest = os.path.join(OUT, f"{slug}.webp")
        try:
            for attempt in range(3):
                try:
                    req = urllib.request.Request(url, headers=UA)
                    raw = urllib.request.urlopen(req, timeout=50).read()
                    img = Image.open(BytesIO(raw)).convert("RGB")
                    img = ImageOps.exif_transpose(img)
                    w = spec.get("width", limit_w)
                    if img.width > w:
                        img.thumbnail((w, w * 2), Image.LANCZOS)
                    img.save(dest, "WEBP", quality=quality, method=6)
                    print("OK", slug, img.size, f"{os.path.getsize(dest)//1024}KB", title)
                    credits.append({
                        "slug": slug, "group": group,
                        "title": title.replace("File:", ""),
                        "artist": clean(em.get("Artist", {}).get("value")) or "Wikimedia Commons contributor",
                        "license": clean(em.get("LicenseShortName", {}).get("value")),
                        "licenseUrl": em.get("LicenseUrl", {}).get("value", ""),
                        "source": ii.get("descriptionurl", ""),
                    })
                    break
                except Exception as e:
                    print("retry", slug, e)
                    time.sleep(2 + attempt * 2)
        except Exception as e:
            print("FAIL", slug, title, e)
    return credits


if __name__ == "__main__":
    specs = json.load(open(os.path.join(ROOT, "scripts", "selected_media.json"), encoding="utf-8"))
    all_credits = []
    for spec in specs:
        all_credits += fetch_group(spec)
    with open(os.path.join(ROOT, "src", "data", "credits.json"), "w", encoding="utf-8") as f:
        # Keep existing credits for slugs not in this run
        json.dump(all_credits, f, indent=2)
    print("TOTAL", len(all_credits))
