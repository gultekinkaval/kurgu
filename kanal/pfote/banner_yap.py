"""Premium Pfote YouTube banner'ı (2560x1440). Güvenli alan: ortadaki 1546x423."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import numpy as np
import os

KLASOR = os.path.dirname(os.path.abspath(__file__))
W, H = 2560, 1440
TURUNCU = (242, 140, 40)
F_KALIN = r"C:\Windows\Fonts\seguibl.ttf"
F_ORTA = r"C:\Windows\Fonts\segoeuib.ttf"

# Güvenli alan
GX0, GY0 = (W - 1546) // 2, (H - 423) // 2
GX1, GY1 = GX0 + 1546, GY0 + 423
CY = H // 2


def radyal(w, h, cx, cy, ic, dis, yaricap):
    y, x = np.mgrid[0:h, 0:w]
    t = np.clip(np.hypot(x - cx, y - cy) / yaricap, 0, 1) ** 1.4
    ic, dis = np.array(ic, float), np.array(dis, float)
    return (ic[None, None] * (1 - t[..., None]) + dis[None, None] * t[..., None])


def dikey_dolgu(maske, renkler):
    """Maskeyi dikey renk geçişiyle boya (metal görünüm)."""
    w, h = maske.size
    bb = maske.getbbox()
    y0, y1 = bb[1], bb[3]
    y = np.arange(h)[:, None]
    t = np.clip((y - y0) / max(1, y1 - y0), 0, 1)
    duraklar = np.linspace(0, 1, len(renkler))
    kanal = []
    for k in range(3):
        kanal.append(np.interp(t, duraklar, [r[k] for r in renkler]) * np.ones((1, w)))
    rgb = np.stack(kanal, -1).astype(np.uint8)
    im = Image.fromarray(rgb, "RGB").convert("RGBA")
    im.putalpha(maske)
    return im


def yazi_maske(metin, font, aralik=0):
    x = 0
    gen = sum(font.getlength(c) for c in metin) + aralik * (len(metin) - 1)
    asc, desc = font.getmetrics()
    m = Image.new("L", (int(gen) + 20, asc + desc + 20), 0)
    d = ImageDraw.Draw(m)
    for c in metin:
        d.text((10 + x, 10), c, font=font, fill=255)
        x += font.getlength(c) + aralik
    return m.crop(m.getbbox())


def golge(maske, kaydir, bulanik, opak):
    g = Image.new("RGBA", (maske.width + 4 * bulanik, maske.height + 4 * bulanik), (0, 0, 0, 0))
    a = Image.new("L", g.size, 0)
    a.paste(maske, (2 * bulanik, 2 * bulanik))
    a = a.filter(ImageFilter.GaussianBlur(bulanik)).point(lambda v: int(v * opak))
    g.putalpha(a)
    return g, (kaydir[0] - 2 * bulanik, kaydir[1] - 2 * bulanik)


# Ölçüler: grup (logo + yazı) güvenli alanın ortasına
LS = 270
BOSLUK = 52
f1 = ImageFont.truetype(F_KALIN, 82)
m1 = yazi_maske("PREMIUM PFOTE", f1, aralik=4)
f2 = ImageFont.truetype(F_ORTA, 56)
m2 = yazi_maske("Besser gewählt.", f2, aralik=2)
grup = LS + BOSLUK + max(m1.width, m2.width)
lx = W // 2 - grup // 2
logo_cx = lx + LS // 2

# 1) Zemin: ortası hafif aydınlık antrasit, kenarlara doğru koyulaşan
zemin = radyal(W, H, W * 0.47, CY, (66, 66, 72), (10, 10, 12), 1450)
img = Image.fromarray(zemin.astype(np.uint8), "RGB").convert("RGBA")

# 2) Derinlik katmanları: uzak -> orta -> zemin; her katman farklı netlikte
rng0 = np.random.default_rng(11)


def bokeh(sayi, r_ar, bulanik, opak_ar, renkler, alan, kac_yazidan=True):
    kat = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(kat)
    n = 0
    while n < sayi:
        x = rng0.uniform(alan[0], alan[2]); y = rng0.uniform(alan[1], alan[3])
        if kac_yazidan and GX0 - 60 < x < GX1 + 60 and GY0 - 40 < y < GY1 + 40:
            continue
        r = rng0.uniform(*r_ar); c = renkler[rng0.integers(len(renkler))]
        d.ellipse([x - r, y - r, x + r, y + r], fill=c + (int(rng0.uniform(*opak_ar)),))
        n += 1
    return kat.filter(ImageFilter.GaussianBlur(bulanik))


SICAK = [(242, 140, 40), (255, 178, 92), (255, 214, 160)]
# Uzak katman: çok bulanık, küçük, silik ışık noktaları (arka plan odak dışı)
img = Image.alpha_composite(img, bokeh(70, (18, 46), 16, (40, 90), SICAK, (0, 0, W, H * 0.72)))
# Orta katman: daha büyük, yarı bulanık ışıklar
img = Image.alpha_composite(img, bokeh(16, (50, 95), 9, (35, 70), SICAK, (0, 0, W, H * 0.68)))

# Zemin katmanı: logonun ve yazının üstünde durduğu parlak zemin çizgisi + aşağı doğru kararan yüzey
ZEMIN_Y = CY + LS // 2 + 30
yy, xx = np.mgrid[0:H, 0:W]
yuzey = np.clip((yy - ZEMIN_Y) / 520.0, 0, 1)
kar = Image.fromarray((np.where(yy >= ZEMIN_Y, 40 + 150 * yuzey, 0)).astype(np.uint8), "L")
koyu = Image.new("RGBA", (W, H), (6, 6, 8, 255)); koyu.putalpha(kar)
img = Image.alpha_composite(img, koyu)
ufuk = Image.new("RGBA", (W, H), (0, 0, 0, 0))
yatay = np.exp(-((xx[0] - W / 2) / 760.0) ** 2)
for kal, op, bl in [(2, 200, 0), (10, 70, 8), (60, 28, 40)]:
    k = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    al = np.zeros((H, W)); al[ZEMIN_Y - kal // 2:ZEMIN_Y + kal // 2 + 1, :] = op * yatay
    k.putalpha(Image.fromarray(al.astype(np.uint8), "L"))
    rgb = Image.new("RGBA", (W, H), (255, 170, 80, 0)); rgb.putalpha(k.getchannel("A"))
    ufuk = Image.alpha_composite(ufuk, rgb.filter(ImageFilter.GaussianBlur(bl)) if bl else rgb)
img = Image.alpha_composite(img, ufuk)

# 3) Logonun arkasında yumuşak turuncu ışık
isik = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(isik).ellipse([logo_cx - 260, CY - 260, logo_cx + 260, CY + 260], fill=TURUNCU + (95,))
img = Image.alpha_composite(img, isik.filter(ImageFilter.GaussianBlur(120)))

# 4) Logo + gölge
logo = Image.open(os.path.join(KLASOR, "premium_pfote_logo.png")).convert("RGBA")
logo = logo.resize((LS, LS), Image.LANCZOS)
ly = CY - LS // 2
g, (gx, gy) = golge(logo.getchannel("A"), (lx + 10, ly + 22), 26, 0.75)
img.alpha_composite(g, (gx, gy))
img.alpha_composite(logo, (lx, ly))
# Zemindeki silik yansıma
yans = logo.transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(3))
ya = np.asarray(yans.getchannel("A")).astype(float)
ya *= (np.clip(1 - np.arange(LS) / (LS * 0.55), 0, 1) ** 1.6 * 0.22)[:, None]
yans.putalpha(Image.fromarray(ya.astype(np.uint8), "L"))
img.alpha_composite(yans, (lx, ZEMIN_Y + (ZEMIN_Y - (ly + LS))))

# 5) Yazılar
tx = lx + LS + BOSLUK
gumus = dikey_dolgu(m1, [(255, 255, 255), (236, 238, 242), (178, 182, 190), (214, 217, 223), (140, 144, 152)])

turuncu = dikey_dolgu(m2, [(255, 190, 110), (242, 140, 40), (196, 98, 18)])

cizgi_y_bosluk = 28
toplam = m1.height + cizgi_y_bosluk * 2 + 6 + m2.height
y1 = CY - toplam // 2
y2 = y1 + m1.height + cizgi_y_bosluk * 2 + 6

for m, renkli, y in [(m1, gumus, y1), (m2, turuncu, y2)]:
    g, (gx, gy) = golge(m, (tx + 6, y + 12), 14, 0.8)
    img.alpha_composite(g, (gx, gy))
    img.alpha_composite(renkli, (tx, y))

# İnce turuncu ayırıcı çizgi (soldan sağa sönen)
cy_line = y1 + m1.height + cizgi_y_bosluk
cizgi_gen = m1.width
alpha = (np.linspace(1, 0, cizgi_gen) ** 0.8 * 255).astype(np.uint8)[None, :].repeat(6, 0)
cz = Image.new("RGBA", (cizgi_gen, 6), TURUNCU + (255,))
cz.putalpha(Image.fromarray(alpha, "L"))
img.alpha_composite(cz, (tx, cy_line))

# Ön katman: kameraya çok yakın, aşırı bulanık büyük ışıklar (yalnız kenarlarda)
on = bokeh(5, (110, 180), 34, (30, 55), SICAK, (0, 0, W, H))
img = Image.alpha_composite(img, on)

# 6) Hafif film dokusu (düz renk bantlaşmasını kırar)
rng = np.random.default_rng(7)
grain = rng.normal(0, 3.2, (H, W, 1))
arr = np.asarray(img.convert("RGB")).astype(float) + grain
img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")

sag_kenar = tx + max(m1.width, m2.width)
print("güvenli alan", (GX0, GY0, GX1, GY1), "içerik x", lx, "-", sag_kenar, "y", ly, "-", ly + LS)
assert lx >= GX0 and sag_kenar <= GX1 and ly >= GY0 and ly + LS <= GY1, "güvenli alan taştı"
img.save(os.path.join(KLASOR, "premium_pfote_banner.png"), optimize=True)
print("kaydedildi", os.path.getsize(os.path.join(KLASOR, "premium_pfote_banner.png")) // 1024, "KB")
