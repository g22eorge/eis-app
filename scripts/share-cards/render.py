"""Share cards (1200x630) for the Eagle website, care and Duukar.

Usage: python3 render.py <eis-app dir> <MRMS dir> <fonts dir> <out dir>

Needs Python 3 with Pillow, a copy of the MRMS repo (care and Duukar, for the
logos, the care photo and the Duukar dashboard picture) and these Google Fonts
in <fonts dir>: DMSerifDisplay-Regular.ttf, DMSerifDisplay-Italic.ttf,
Manrope.ttf (the variable font), Barlow-Medium.ttf, Barlow-SemiBold.ttf and
BarlowCondensed-Bold.ttf.

It writes eagle-*.jpg (copy into this repo's public/share/), care.jpg and
duukar-*.jpg (copy into MRMS public/share/). Every card is 1200 x 630 and
stays under 300 KB, so WhatsApp shows it as a large preview.
"""
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

EIS, MRMS, FONTS, OUT = sys.argv[1:5]
W, H = 1200, 630
os.makedirs(OUT, exist_ok=True)


def font(name, size, weight=None):
    f = ImageFont.truetype(os.path.join(FONTS, name), size)
    if weight is not None:
        try:
            f.set_variation_by_axes([weight])
        except Exception:
            pass
    return f


SERIF = lambda s: font("DMSerifDisplay-Regular.ttf", s)
SERIF_I = lambda s: font("DMSerifDisplay-Italic.ttf", s)
SANS = lambda s, w=500: font("Manrope.ttf", s, w)
COND = lambda s: font("BarlowCondensed-Bold.ttf", s)
BAR = lambda s: font("Barlow-Medium.ttf", s)
BAR_B = lambda s: font("Barlow-SemiBold.ttf", s)


def hexc(h, a=255):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def cover(img, w, h, focus=(0.5, 0.5)):
    """Crop img to fill w x h, keeping the focus point in view."""
    iw, ih = img.size
    scale = max(w / iw, h / ih)
    nw, nh = round(iw * scale), round(ih * scale)
    img = img.resize((nw, nh), Image.LANCZOS)
    x = min(max(int(nw * focus[0] - w / 2), 0), nw - w)
    y = min(max(int(nh * focus[1] - h / 2), 0), nh - h)
    return img.crop((x, y, x + w, y + h))


def rounded(img, r):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, img.size[0] - 1, img.size[1] - 1), r, fill=255)
    out = Image.new("RGBA", img.size)
    out.paste(img.convert("RGBA"), (0, 0), mask)
    return out


def shadow(canvas, box, r, blur=24, color=(0, 0, 0, 150), offset=(0, 12)):
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    x0, y0, x1, y1 = box
    ImageDraw.Draw(layer).rounded_rectangle((x0 + offset[0], y0 + offset[1], x1 + offset[0], y1 + offset[1]), r, fill=color)
    canvas.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)))


def glow(canvas, cx, cy, rx, ry, color):
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=color)
    canvas.alpha_composite(layer.filter(ImageFilter.GaussianBlur(120)))


def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= width or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def fit(draw, text, make, width, max_lines, sizes):
    for s in sizes:
        f = make(s)
        lines = wrap(draw, text, f, width)
        if len(lines) <= max_lines:
            return f, lines, s
    f = make(sizes[-1])
    return f, wrap(draw, text, f, width), sizes[-1]


def logo(path, height):
    img = Image.open(path).convert("RGBA")
    w = round(img.size[0] * height / img.size[1])
    return img.resize((w, height), Image.LANCZOS)


def pill(canvas, draw, x, y, text, f, fg, bg, pad=(26, 14), r=12):
    tw = draw.textlength(text, font=f)
    asc, desc = f.getmetrics()
    h = asc + desc + pad[1] * 2 - 6
    draw.rounded_rectangle((x, y, x + tw + pad[0] * 2, y + h), r, fill=bg)
    draw.text((x + pad[0], y + h / 2), text, font=f, fill=fg, anchor="lm")
    return x + tw + pad[0] * 2, h


def save(canvas, name, quality=88):
    path = os.path.join(OUT, name)
    canvas.convert("RGB").save(path, "JPEG", quality=quality, optimize=True, progressive=True, subsampling=0)
    print(f"{name}: {os.path.getsize(path) // 1024} KB")


# ---------------------------------------------------------------- Eagle website
NIGHT = "#0a0a0f"
GOLD = "#c9a227"
CREAM = "#f3efe6"
SOFT = "#bdb6a7"
EAGLE_LOGO = os.path.join(MRMS, "public/brand/eagle-lockup-dark.png")


def eagle_frame(photo_path, focus=(0.5, 0.5)):
    c = Image.new("RGBA", (W, H), hexc(NIGHT))
    glow(c, 1050, 40, 520, 300, hexc(GOLD, 40))
    d = ImageDraw.Draw(c)
    # photo on the right, rounded, with a thin gold edge
    box = (764, 52, 1148, 578)
    shadow(c, box, 22)
    ph = cover(Image.open(photo_path).convert("RGB"), box[2] - box[0], box[3] - box[1], focus)
    c.alpha_composite(rounded(ph, 22), box[:2])
    d.rounded_rectangle(box, 22, outline=hexc(GOLD, 110), width=2)
    c.alpha_composite(logo(EAGLE_LOGO, 50), (72, 60))
    return c, d, box


def eagle_footer(c, d, y=506):
    f = SANS(27, 700)
    right, h = pill(c, d, 72, y, "Call or WhatsApp 0772 006 344", f, hexc("#14110a"), hexc(GOLD))
    d.text((72, y + h + 20), "Shop L28, Nalubega Complex, Bombo Road, Kampala", font=SANS(21, 500), fill=hexc(SOFT))


def badge(c, d, x, y, text):
    f = SANS(19, 700)
    tw = d.textlength(text, font=f)
    d.rounded_rectangle((x, y, x + tw + 36, y + 40), 10, fill=hexc("#14110a", 235), outline=hexc(GOLD, 160), width=1)
    d.text((x + 18, y + 20), text, font=f, fill=hexc(GOLD), anchor="lm")


def eagle_home():
    c, d, box = eagle_frame(os.path.join(EIS, "public/hero-repair.jpg"), (0.5, 0.42))
    f = SERIF(74)
    fi = SERIF_I(74)
    y = 160
    d.text((72, y), "Apple, HP, Dell", font=f, fill=hexc(CREAM))
    d.text((72, y + 82), "and Lenovo repairs", font=f, fill=hexc(CREAM))
    d.text((72, y + 164), "in Kampala.", font=fi, fill=hexc(GOLD))
    d.text((72, y + 268), "Free diagnosis. A quote before any work starts.", font=SANS(25, 500), fill=hexc(SOFT))
    eagle_footer(c, d, 470)
    badge(c, d, box[0] + 18, box[1] + 18, "ACMT Certified")
    badge(c, d, box[0] + 18, box[3] - 58, "4.9 on Google")
    save(c, "eagle-home.jpg")


CARD_PHOTO = {"repair-guides": "/about-shop.jpg", "/shop-counter.jpg": "/hero-repair.jpg"}
KICKER = {"repair": "REPAIRS IN KAMPALA", "guide": "REPAIR GUIDE", "guides-index": "FREE ADVICE FROM OUR BENCH"}


def eagle_pages():
    pages = json.load(open(os.path.join(EIS, "src/repair-pages/pages.json")))
    for p in pages:
        kind = p.get("kind", "repair")
        # The shop counter photo crops the sign's lettering in a tall frame,
        # so cards use the bench photo (repairs) or the shop floor (index).
        src = CARD_PHOTO.get(p["slug"]) or CARD_PHOTO.get(p["photo"]["src"]) or p["photo"]["src"]
        c, d, box = eagle_frame(os.path.join(EIS, "public", src.lstrip("/")), (0.5, 0.42))
        d.text((72, 158), KICKER[kind], font=SANS(20, 800), fill=hexc(GOLD))
        f, lines, s = fit(d, p["h1"], SERIF, 640, 3, [76, 70, 64, 58, 54, 50])
        y = 196
        for ln in lines:
            d.text((72, y), ln, font=f, fill=hexc(CREAM))
            y += int(s * 1.1)
        eagle_footer(c, d)
        save(c, f"eagle-{p['slug']}.jpg")


# ------------------------------------------------------------------------ care
GROUND = "#0B0A08"
BONE = "#EDE6D6"
BONE_2 = "#DCD2BD"
MUTED = "#8C8579"
BRASS = "#C9962C"


def care():
    c = Image.new("RGBA", (W, H), hexc(GROUND))
    glow(c, 1080, 0, 520, 300, hexc(BRASS, 45))
    d = ImageDraw.Draw(c)
    box = (776, 52, 1148, 578)
    shadow(c, box, 18)
    ph = cover(Image.open(os.path.join(MRMS, "public/landing/eis-hero-repair.jpg")).convert("RGB"), box[2] - box[0], box[3] - box[1], (0.5, 0.42))
    c.alpha_composite(rounded(ph, 18), box[:2])
    d.rounded_rectangle(box, 18, outline=hexc(BRASS, 120), width=2)
    c.alpha_composite(logo(EAGLE_LOGO, 48), (72, 60))
    f = COND(96)
    y = 146
    d.text((72, y), "YOU'LL KNOW THE", font=f, fill=hexc(BONE))
    d.text((72, y + 92), "PRICE ", font=f, fill=hexc(BONE))
    d.text((72 + d.textlength("PRICE ", font=f), y + 92), "BEFORE", font=f, fill=hexc(BRASS))
    d.text((72, y + 184), "WE OPEN IT.", font=f, fill=hexc(BONE))
    d.text((72, y + 300), "Book your repair online. No fix, no fee.", font=BAR(28), fill=hexc(BONE_2))
    fb = font("BarlowCondensed-Bold.ttf", 32)
    right, h = pill(c, d, 72, 494, "CALL 0772 006 344", fb, hexc("#14110a"), hexc(BRASS), pad=(26, 14), r=4)
    d.text((right + 24, 494 + h / 2), "care.eagleinfosolutions.com", font=BAR_B(24), fill=hexc(BONE_2), anchor="lm")
    save(c, "care.jpg")


# ---------------------------------------------------------------------- Duukar
PAPER = "#F5F3EF"
INK = "#111111"
INK_2 = "#4B4B4B"
ACCENT = "#C9A227"
RULE = "#D4CEC6"


def duukar_frame():
    c = Image.new("RGBA", (W, H), hexc(PAPER))
    glow(c, 1100, 80, 420, 260, hexc(ACCENT, 50))
    d = ImageDraw.Draw(c)
    # the dashboard, bleeding off the right edge
    shot = Image.open(os.path.join(MRMS, "public/landing/dashboard.png")).convert("RGB")
    sw = 760
    shot = shot.resize((sw, round(shot.size[1] * sw / shot.size[0])), Image.LANCZOS)
    sh = 474
    shot = shot.crop((0, 0, sw, sh))
    x, y = 676, 92
    shadow(c, (x, y, x + sw, y + sh), 16, blur=30, color=(40, 30, 10, 70), offset=(0, 18))
    c.alpha_composite(rounded(shot, 16), (x, y))
    d.rounded_rectangle((x, y, x + sw, y + sh), 16, outline=hexc(RULE), width=2)
    c.alpha_composite(logo(os.path.join(MRMS, "public/brand/duukar-lockup-light.png"), 34), (72, 64))
    return c, d


def duukar_footer(c, d, y=500):
    right, h = pill(c, d, 72, y, "Start free", SANS(26, 700), hexc("#191204"), hexc(ACCENT))
    d.text((right + 24, y + h / 2), "duukar.com  ·  Made in Kampala", font=SANS(24, 600), fill=hexc(INK_2), anchor="lm")


def duukar_home():
    c, d = duukar_frame()
    f = SERIF(80)
    y = 150
    for ln in ["Know where", "your shop's", "money is."]:
        d.text((72, y), ln, font=f, fill=hexc(INK))
        y += 84
    d.text((72, y + 22), "Sales, stock, repairs and invoices, on your phone.", font=SANS(23, 500), fill=hexc(INK_2))
    duukar_footer(c, d)
    save(c, "duukar-home.jpg")


AUDIENCES = [
    ("repair-shops", "FOR REPAIR SHOPS", "Software for phone and computer repair shops"),
    ("retail-shops", "FOR RETAIL SHOPS", "Software for retail shops"),
    ("wholesalers", "FOR WHOLESALERS", "Software for wholesalers"),
    ("clinics-and-workshops", "FOR CLINICS AND WORKSHOPS", "Software for clinics and workshops"),
]


def duukar_audiences():
    for slug, kicker, h1 in AUDIENCES:
        c, d = duukar_frame()
        d.text((72, 160), kicker, font=SANS(20, 800), fill=hexc("#665214"))
        f, lines, s = fit(d, h1, SERIF, 580, 3, [78, 72, 66, 60, 56, 52])
        y = 198
        for ln in lines:
            d.text((72, y), ln, font=f, fill=hexc(INK))
            y += int(s * 1.08)
        duukar_footer(c, d)
        save(c, f"duukar-for-{slug}.jpg")


eagle_home()
eagle_pages()
care()
duukar_home()
duukar_audiences()
