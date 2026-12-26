"""Isolate cars from credited source photos and trim the alpha bounds."""
import os
import sys
from PIL import Image
from rembg import remove, new_session

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "public", "images")
OUT = os.path.join(IMG, "cutouts")
os.makedirs(OUT, exist_ok=True)


def cut(src, dst, max_width=2600, model="isnet-general-use"):
    im = Image.open(os.path.join(IMG, src)).convert("RGB")
    if im.width > max_width:
        h = round(im.height * max_width / im.width)
        im = im.resize((max_width, h), Image.LANCZOS)
    session = new_session(model)
    out = remove(im, session=session)
    alpha = out.getchannel("A")
    # Keep only solid-ish alpha, clean low-alpha halo
    alpha = alpha.point(lambda a: 0 if a < 18 else (255 if a > 238 else a))
    out.putalpha(alpha)
    bbox = alpha.point(lambda a: 255 if a > 40 else 0).getbbox()
    if bbox:
        pad = 24
        bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(out.width, bbox[2] + pad), min(out.height, bbox[3] + pad))
        out = out.crop(bbox)
    out.save(os.path.join(OUT, dst))
    print("saved", dst, out.size, bbox if bbox else None)


if __name__ == "__main__":
    tasks = {
        "hero": ("gt3-hero-rear.webp", "gt3-hero.png", 2400, "isnet-general-use"),
        "side": ("gt3-side.webp", "gt3-side.png", 3000, "isnet-general-use"),
    }
    for key in (sys.argv[1:] or tasks.keys()):
        cut(*tasks[key])
