"""Prepare body-only side cutout and paint mask for the shader configurator."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "images", "cutouts")
src = Image.open(os.path.join(OUT, "gt3-side.png")).convert("RGBA")
W, H = src.size
WHEELS = [(650, 546, 209), (2052, 548, 203)]

# --- body-only cutout: clear wheel discs ---
body = src.copy()
d = ImageDraw.Draw(body)
for cx, cy, r in WHEELS:
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(0, 0, 0, 0))
# feather the erased rings a touch so the replacement wheel sits naturally
alpha = body.getchannel("A").filter(ImageFilter.GaussianBlur(0.6))
body.putalpha(alpha)
# trim 10 px bottom/left? keep exact coordinate space for SVG overlay
body.save(os.path.join(OUT, "gt3-body.webp"), "WEBP", quality=92, method=6)

# --- paint mask: blue pixels of the factory "Shark Blue" body ---
arr = np.asarray(src).astype(np.float32) / 255.0
r, g, b, a = arr[..., 0], arr[..., 1], arr[..., 2], arr[..., 3]
# Blue dominance picks up paint; neutral reflections/speculars are retained by luminance in shader.
dominance = b - np.maximum(r, g) * 0.96
mask = np.clip((dominance - 0.015) * 5.2, 0, 1)
# Remove wheel region completely from mask (new wheels are separate)
yy, xx = np.mgrid[0:H, 0:W]
for cx, cy, rad in WHEELS:
    hole = ((xx - cx) ** 2 + (yy - cy) ** 2) < (rad + 4) ** 2
    mask[hole] = 0
mask *= (a > 0.6)
m_img = Image.fromarray((mask * 255).astype(np.uint8), "L")
# Exclude glazing, carbon wing endplate and wheel arches from the paint mask.
sx = W / 1500.0
polys_preview = [
    # side glass + rear quarter glass
    [(382, 126), (420, 100), (470, 76), (520, 57), (560, 45), (620, 43), (680, 57),
     (730, 77), (780, 95), (830, 111), (868, 127), (864, 155), (800, 160), (730, 164),
     (660, 168), (590, 171), (530, 171), (480, 166), (430, 151), (398, 140)],
    # windscreen sliver ahead of the A-pillar
    [(872, 113), (902, 100), (930, 108), (936, 137), (912, 148), (884, 140)],
    # rear wing endplate
    [(12, 18), (172, 22), (176, 105), (135, 112), (62, 108), (14, 88)],
]
for poly in polys_preview:
    ImageDraw.Draw(m_img).polygon([(x * sx, y * sx) for x, y in poly], fill=0)
# soften edges slightly to avoid hard aliasing at shader boundaries
m_img = m_img.filter(ImageFilter.GaussianBlur(0.8))
m_img.save(os.path.join(OUT, "gt3-body-mask.png"), optimize=True)
# also rgb version used by the texture loader
Image.merge("RGB", (m_img, m_img, m_img)).save(os.path.join(OUT, "gt3-body-mask.webp"), "WEBP", quality=88, method=6)

# debug overlay
dbg = Image.new("RGBA", (W, H), "#22262b")
dbg.alpha_composite(body)
red = Image.new("RGBA", (W, H), (226, 27, 45, 255))
red.putalpha(m_img.point(lambda p: int(p * 0.55)))
dbg.alpha_composite(red)
dbg.convert("RGB").resize((1500, round(H * 1500 / W))).save(r"C:\tmp\body_mask_preview.jpg", quality=88)
print("WHEELS", WHEELS, "size", (W, H), "mask coverage", round(float(mask.mean()), 3))
