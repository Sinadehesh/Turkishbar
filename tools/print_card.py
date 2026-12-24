#!/usr/bin/env python3
"""
Draws the printed NFC card for the customers (front and back, 1011x638 px, 300 DPI).
To change its words: edit the text below, then run  python3 tools/print_card.py
Needs Pillow and the free DejaVu fonts. The files go to public/loyalty/print-card/.
"""

import os

from PIL import Image, ImageDraw, ImageEnhance, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTO = os.path.join(ROOT, "public/foto/chiosco-sera.jpg")
OUT = os.path.join(ROOT, "public/loyalty/print-card")

FONT_SERIF_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_SANS_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

BG_NAVY = (15, 22, 34)
GOLD = (242, 198, 109)
CREAM = (249, 245, 236)
MUTED = (167, 179, 196)


def load_font(path, size):
    return ImageFont.truetype(path, size)


def cover_crop(img, target_w, target_h, focus_y=0.32):
    """Resize and crop image to cover (target_w, target_h) focusing around focus_y (0=top, 1=bottom)."""
    iw, ih = img.size
    target_ratio = target_w / target_h
    img_ratio = iw / ih

    if img_ratio > target_ratio:
        # Image wider than target -> fit height, crop width centered
        new_h = target_h
        new_w = int(round(iw * (target_h / ih)))
        resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        left = (new_w - target_w) // 2
        return resized.crop((left, 0, left + target_w, target_h))
    else:
        # Image taller than target -> fit width, crop height around focus_y
        new_w = target_w
        new_h = int(round(ih * (target_w / iw)))
        resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        max_top = new_h - target_h
        top = int(round(max_top * focus_y))
        top = max(0, min(max_top, top))
        return resized.crop((0, top, target_w, top + target_h))


def enhance_bar_photo(img):
    """Subtle warmth, contrast, and crispness boost for card printing/wallet display."""
    img = ImageEnhance.Contrast(img).enhance(1.08)
    img = ImageEnhance.Color(img).enhance(1.12)
    img = ImageEnhance.Sharpness(img).enhance(1.15)
    return img


def add_vertical_gradient(img, top_alpha=70, bottom_alpha=195, color=(12, 18, 28)):
    """Overlay a smooth top + bottom darkening gradient for crisp text contrast."""
    w, h = img.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = overlay.load()
    r, g, b = color
    for y in range(h):
        t = y / max(1, h - 1)
        if t < 0.28:
            # Top subtle shade
            a = int(top_alpha * (1.0 - t / 0.28) ** 1.4)
        elif t > 0.45:
            # Bottom smooth dark fade
            u = (t - 0.45) / 0.55
            a = int(bottom_alpha * (u ** 1.45))
        else:
            a = 0
        for x in range(w):
            px[x, y] = (r, g, b, a)
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def draw_nfc_waves(draw, cx, cy, scale=1.0, color=GOLD, width=4):
    """Draw a clean contactless NFC waves icon."""
    for i, radius in enumerate([10, 19, 28]):
        r = int(radius * scale)
        bbox = [cx - r, cy - r, cx + r, cy + r]
        draw.arc(bbox, start=-50, end=50, fill=color, width=max(2, int(width * scale)))
    # Tiny dot on left
    dot_r = max(2, int(3.2 * scale))
    draw.ellipse([cx - dot_r, cy - dot_r, cx + dot_r, cy + dot_r], fill=color)


def build_print_front(bar_photo):
    """Create 1011x638 (CR80 300 DPI) front NFC VIP card featuring the Turkish Bar night photo."""
    W, H = 1011, 638
    base = cover_crop(bar_photo, W, H, focus_y=0.36)
    base = enhance_bar_photo(base)

    # Rich vignette / bottom dark band for luxury contrast while keeping kiosk bright & clear
    img = add_vertical_gradient(base, top_alpha=110, bottom_alpha=230, color=(11, 16, 26))
    draw = ImageDraw.Draw(img)

    # Refined double hairline gold border inset
    m = 26
    draw.rounded_rectangle([m, m, W - m, H - m], radius=24, outline=(242, 198, 109, 170), width=2)

    # Top-left pill badge
    pill_x, pill_y = 52, 48
    f_pill = load_font(FONT_SANS_BOLD, 20)
    pill_text = "CLUB VIP"
    pb = draw.textbbox((0, 0), pill_text, font=f_pill)
    pw = (pb[2] - pb[0]) + 34
    ph = 38
    draw.rounded_rectangle([pill_x, pill_y, pill_x + pw, pill_y + ph],
                           radius=19, fill=(15, 22, 34, 210), outline=GOLD, width=2)
    draw.text((pill_x + 17, pill_y + 8), pill_text, font=f_pill, fill=GOLD)

    # Top-right contactless NFC symbol
    draw_nfc_waves(draw, W - 78, 67, scale=1.05, color=GOLD, width=4)

    # Bottom typography block
    f_title = load_font(FONT_SERIF_BOLD, 54)
    f_sub = load_font(FONT_SANS_BOLD, 22)
    f_loc = load_font(FONT_SANS, 20)

    draw.text((54, H - 154), "TURKISH BAR", font=f_title, fill=CREAM)
    draw.text((56, H - 88), "TORINO  ·  PARCO BRACCINI", font=f_sub, fill=GOLD)
    draw.text((56, H - 56), "Via Osasco, 21a  ·  Tutti i giorni 08:00 - 22:00", font=f_loc, fill=(224, 230, 238))

    # Bottom-right reward seal (auto-sized with clean padding)
    f_r1 = load_font(FONT_SANS_BOLD, 21)
    f_r2 = load_font(FONT_SANS, 17)
    r1_txt = "5 BEVANDE, LA 6ª È GRATIS"
    r2_txt = "Tessera gratis, senza app"
    b1 = draw.textbbox((0, 0), r1_txt, font=f_r1)
    b2 = draw.textbbox((0, 0), r2_txt, font=f_r2)
    box_w = max(b1[2] - b1[0], b2[2] - b2[0]) + 44
    rx, ry = W - 52 - box_w, H - 122
    seal_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(seal_layer)
    sdraw.rounded_rectangle([rx, ry, W - 52, H - 48], radius=16,
                            fill=(15, 22, 34, 225), outline=GOLD + (255,), width=2)
    sdraw.text((rx + 22, ry + 13), r1_txt, font=f_r1, fill=GOLD + (255,))
    sdraw.text((rx + 22, ry + 42), r2_txt, font=f_r2, fill=CREAM + (255,))
    img = Image.alpha_composite(img, seal_layer)

    return img.convert("RGB")


def build_print_back():
    """Create 1011x638 (CR80 300 DPI) back of the NFC VIP card."""
    W, H = 1011, 638
    img = Image.new("RGBA", (W, H), BG_NAVY + (255,))
    draw = ImageDraw.Draw(img)

    # Soft golden corner glow
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    for step in range(20, 0, -1):
        r = int(280 * (step / 20))
        gdraw.ellipse([W - r, -r, W + r, r], fill=(242, 198, 109, 5))
        gdraw.ellipse([-r, H - r, r, H + r], fill=(242, 198, 109, 4))
    img = Image.alpha_composite(img, glow)
    draw = ImageDraw.Draw(img)

    # Outer gold hairline border
    m = 26
    draw.rounded_rectangle([m, m, W - m, H - m], radius=24, outline=(242, 198, 109, 150), width=2)

    # Left side: large clear NFC Tap target
    cx, cy = 235, H // 2 - 10
    for r, a in [(136, 45), (104, 85), (72, 150)]:
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(242, 198, 109, a), width=2)
    draw.ellipse([cx - 54, cy - 54, cx + 54, cy + 54], fill=(26, 37, 54, 255), outline=GOLD, width=3)
    draw_nfc_waves(draw, cx - 10, cy, scale=1.15, color=GOLD, width=4)

    f_tap = load_font(FONT_SANS_BOLD, 20)
    f_tap_sub = load_font(FONT_SANS, 17)
    t1 = "APPOGGIA QUI IL TELEFONO"
    tb = draw.textbbox((0, 0), t1, font=f_tap)
    draw.text((cx - (tb[2] - tb[0]) / 2, cy + 162), t1, font=f_tap, fill=GOLD)
    t2 = "Senza app · Tap your phone here"
    tb2 = draw.textbbox((0, 0), t2, font=f_tap_sub)
    draw.text((cx - (tb2[2] - tb2[0]) / 2, cy + 195), t2, font=f_tap_sub, fill=MUTED)

    # Vertical gold divider
    draw.line([(450, 76), (450, H - 76)], fill=(242, 198, 109, 80), width=2)

    # Right side: Simple steps & bar details
    rx = 492
    f_head = load_font(FONT_SERIF_BOLD, 34)
    f_tag = load_font(FONT_SANS_BOLD, 19)
    f_step = load_font(FONT_SANS_BOLD, 22)
    f_desc = load_font(FONT_SANS, 19)

    draw.text((rx, 74), "CLUB VIP", font=f_head, fill=CREAM)
    draw.text((rx, 120), "TURKISH BAR TORINO", font=f_tag, fill=GOLD)

    steps = [
        ("1. Avvicina il telefono", "Si apre la pagina del Club VIP"),
        ("2. Raccogli 5 timbri", "Caffè, tè turco, birra, spritz o cocktail"),
        ("3. La 6ª bevanda è gratis", "Offre il Turkish Bar"),
    ]
    sy = 188
    for title, desc in steps:
        draw.text((rx, sy), title, font=f_step, fill=CREAM)
        draw.text((rx, sy + 30), desc, font=f_desc, fill=MUTED)
        sy += 88

    # Footer info
    draw.line([(rx, H - 122), (W - 60, H - 122)], fill=(242, 198, 109, 60), width=1)
    f_foot = load_font(FONT_SANS, 18)
    f_url = load_font(FONT_SANS_BOLD, 20)
    draw.text((rx, H - 104), "Via Osasco, 21a (Parco Braccini) · Torino", font=f_foot, fill=CREAM)
    draw.text((rx, H - 74), "turkishbartorino.it  ·  +39 391 493 0306", font=f_url, fill=GOLD)

    return img.convert("RGB")


if __name__ == "__main__":
    front = build_print_front(Image.open(PHOTO).convert("RGB"))
    front.save(os.path.join(OUT, "turkish-bar-nfc-front.png"), dpi=(300, 300), optimize=True)
    build_print_back().save(os.path.join(OUT, "turkish-bar-nfc-back.png"), dpi=(300, 300), optimize=True)
