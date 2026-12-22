"""Generate the social preview image (og.png), apple-touch-icon.png and favicon.ico.

Run once after changing the headline: python3 scripts/make_images.py
Uses the Geist font from node_modules (converted from woff2 to a temporary TTF).
"""
import os
import tempfile

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
FONTS = os.path.join(ROOT, "node_modules", "@fontsource-variable")

BG = (15, 14, 12)
INK = (242, 238, 232)
MUTED = (168, 161, 150)
ACCENT = (255, 122, 69)
LINE = (36, 34, 31)


def ttf(name: str) -> str:
    """Convert a fontsource latin woff2 to a TTF that Pillow can read."""
    src = os.path.join(FONTS, name, "files", f"{name}-latin-wght-normal.woff2")
    font = TTFont(src)
    font.flavor = None
    out = os.path.join(tempfile.gettempdir(), f"{name}.ttf")
    font.save(out)
    return out


SANS = ttf("geist")
MONO = ttf("geist-mono")


def font(path: str, size: int, weight: int) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(path, size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


def og() -> None:
    w, h = 1200, 630
    img = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(img)
    for x in range(0, w, 56):
        d.line([(x, 0), (x, h)], fill=(22, 21, 19))
    for y in range(0, h, 56):
        d.line([(0, y), (w, y)], fill=(22, 21, 19))

    # Monogram + name
    d.rounded_rectangle([72, 64, 72 + 52, 64 + 52], radius=12, fill=ACCENT)
    d.text((98, 90), "SA", font=font(SANS, 22, 700), fill=BG, anchor="mm")
    d.text((140, 90), "Shubham Agarwal", font=font(SANS, 28, 600), fill=INK, anchor="lm")

    # Headline, two lines, "tested" in the accent colour
    big = font(SANS, 76, 600)
    y1, y2 = 232, 322
    d.text((72, y1), "AI products for e-commerce,", font=big, fill=INK, anchor="ls")
    x = 72
    for word, colour in (("tested", ACCENT), (" before they ship.", INK)):
        d.text((x, y2), word, font=big, fill=colour, anchor="ls")
        x += d.textlength(word, font=big)

    mono = font(MONO, 22, 450)
    d.text((72, 420), "EX-ADIDAS E-COMMERCE  ·  MDI GURGAON  ·  INFOSYS", font=mono, fill=MUTED, anchor="ls")
    d.line([(72, 500), (w - 72, 500)], fill=LINE, width=2)
    d.text((72, 560), "shubhamagarwal-pm.pages.dev", font=font(SANS, 26, 500), fill=INK, anchor="ls")
    d.text((w - 72, 560), "AI PM portfolio", font=font(SANS, 26, 500), fill=ACCENT, anchor="rs")
    img.save(os.path.join(PUBLIC, "og.png"))


def icon(size: int) -> Image.Image:
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=ACCENT)
    d.text((s / 2, s / 2), "SA", font=font(SANS, int(s * 0.44), 700), fill=BG, anchor="mm")
    return img.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    og()
    apple = Image.new("RGB", (180, 180), ACCENT)
    apple.paste(icon(180), (0, 0), icon(180))
    apple.save(os.path.join(PUBLIC, "apple-touch-icon.png"))
    icon(32).save(os.path.join(PUBLIC, "favicon.ico"), sizes=[(32, 32)])
    print("wrote og.png, apple-touch-icon.png, favicon.ico")
