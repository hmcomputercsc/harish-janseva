#!/usr/bin/env python3
"""HJS app icons — rounded square, blue->saffron gradient, white 'ह' monogram."""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = "/home/z/my-project/janseva/public/icons"
FONT = "/home/z/my-project/janseva/fonts/NotoSansDevanagari-Bold.ttf"
os.makedirs(OUT, exist_ok=True)

BLUE = (30, 64, 175)      # #1e40af
BLUE2 = (37, 99, 235)     # #2563eb
SAFFRON = (245, 158, 11)  # #f59e0b
WHITE = (255, 255, 255)


def gradient(size, c1, c2):
    img = Image.new("RGB", (size, size))
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        # diagonal-ish blend: horizontal shift toward saffron
        r = int(c1[0] + (c2[0] - c1[0]) * t)
        g = int(c1[1] + (c2[1] - c1[1]) * t)
        b = int(c1[2] + (c2[2] - c1[2]) * t)
        d.line([(0, y), (size, y)], fill=(r, g, b))
    # saffron glow bottom-right
    glow = Image.new("L", (size, size), 0)
    gd = ImageDraw.Draw(glow)
    gd.ellipse([size * 0.45, size * 0.45, size * 1.5, size * 1.5], fill=70)
    overlay = Image.new("RGB", (size, size), SAFFRON)
    img = Image.composite(overlay, img, glow)
    return img


def rounded_mask(size, radius):
    m = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    return m


def make_icon(size, letter_ratio=0.52, radius_ratio=0.22, pad_ratio=0.0):
    """Regular icon with rounded corners."""
    base = gradient(size, BLUE, BLUE2)
    font_size = int(size * letter_ratio)
    font = ImageFont.truetype(FONT, font_size)
    d = ImageDraw.Draw(base)
    # measure with anchor via textbbox
    bbox = d.textbbox((0, 0), "ह", font=font)
    w = bbox[2] - bbox[0]
    h = bbox[3] - bbox[1]
    x = (size - w) // 2 - bbox[0]
    y = (size - h) // 2 - bbox[1] - int(size * 0.02)
    d.text((x, y), "ह", font=font, fill=WHITE)
    # rounded corners
    mask = rounded_mask(size, int(size * radius_ratio))
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(base, (0, 0), mask)
    return out


def make_maskable(size):
    """Android maskable: full-bleed square, letter inside 66% safe zone."""
    base = gradient(size, BLUE, BLUE2)
    font_size = int(size * 0.34)
    font = ImageFont.truetype(FONT, font_size)
    d = ImageDraw.Draw(base)
    bbox = d.textbbox((0, 0), "ह", font=font)
    w = bbox[2] - bbox[0]
    h = bbox[3] - bbox[1]
    x = (size - w) // 2 - bbox[0]
    y = (size - h) // 2 - bbox[1] - int(size * 0.01)
    d.text((x, y), "ह", font=font, fill=WHITE)
    return base.convert("RGBA")


# regular icons (rounded, transparent corners)
make_icon(512).save(f"{OUT}/icon-512.png")
make_icon(192).save(f"{OUT}/icon-192.png")
make_icon(96).save(f"{OUT}/icon-96.png")

# maskable (full bleed)
make_maskable(512).save(f"{OUT}/icon-maskable-512.png")

# apple touch icon (iOS: opaque square, no transparency, no rounding)
a = make_icon(180, radius_ratio=0.0)
bg = Image.new("RGB", (180, 180), BLUE)
bg.paste(a, (0, 0), a)
bg.save(f"{OUT}/apple-touch-icon.png")

# favicon 32
make_icon(32, radius_ratio=0.3).save(f"{OUT}/favicon-32.png")

for f in sorted(os.listdir(OUT)):
    p = os.path.join(OUT, f)
    print(f, os.path.getsize(p), "bytes")
print("OK")
