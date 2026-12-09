"""Derinlik efekti maskelerini denetler: maske_denetle.py <video_klasoru> <bolum>
Neden (2026-12-06, 17 part01): ön pafta tek kare oldugu icin bozuk maske gorunmedi; kullanici videoda
"el kopuyor, adam yarıdan kayiyor, kenar kararıyor" diye buldu. Maske = adamla birlikte kayan katman;
eli eksikse el arka planda kalir (kopar), kaput/araba/masa varsa adamla birlikte kayar.
Cikti: uretim/tarama/<bolum>_maske.jpg (yesil = adamla kayan) -> GOZLE bak.
Otomatik uyari: yuz maskenin disinda, maske ayri parcali, maske resmin cok buyuk kismi, maskenin alt
kenari adamin gövdesinden cok genis (masa/kaput). Uyari varsa cikis 1 ("MASKE KALDI").
"""
import json
import shutil
import sys
import tempfile
from pathlib import Path

import cv2
import numpy as np

k, B = Path(sys.argv[1]), sys.argv[2]
d = json.loads((k / "uretim" / "plan.json").read_text(encoding="utf-8"))
b = [x for x in d["bolumler"] if (f"part{x.get('no')}" if x.get("tur") == "part" else x.get("tur")) == B][0]
gorseller = []
for p in b["planlar"]:
    if p.get("efekt") and p.get("gorsel") and p["gorsel"] not in gorseller:
        gorseller.append(p["gorsel"])

hx = Path(tempfile.gettempdir()) / "haar_yuz.xml"
if not hx.exists():
    shutil.copy(Path(cv2.data.haarcascades) / "haarcascade_frontalface_default.xml", hx)
yuz = cv2.CascadeClassifier(str(hx))

# GOZLE ONAY (2026-12-08, 19 part01 p26): kedi onde, adam arkada uzakta -> maske kediyi ayirir, dogru; yuz uyarisi yanlis.
# promptlar/maske_onay.txt: her satir "<bolum>:<resim>" (ornek part01:p26). Listede olan resmin uyarisi yazilir ama durdurmaz.
_of = k / "promptlar" / "maske_onay.txt"
ONAY = {s.strip() for s in _of.read_text(encoding="utf-8").splitlines() if s.strip() and not s.startswith("#")} if _of.exists() else set()
uyari, kareler = [], []
for g in gorseller:
    ad = Path(g).stem
    im = cv2.imread(str(k / "gorsel" / B / g))
    mp = k / "uretim" / "maske" / f"{B}_{ad}.png"
    if im is None or not mp.exists():
        uyari.append(f"{ad}: maske yok")
        continue
    H, W = im.shape[:2]
    m = cv2.resize(cv2.imread(str(mp), 0), (W, H))
    bm = (m > 128).astype(np.uint8)
    notlar = []
    n, lab, st, _ = cv2.connectedComponentsWithStats(bm, 8)
    alan = st[1:, 4] if n > 1 else np.array([0])
    if n > 2 and np.sort(alan)[-2] > 0.03 * alan.max():
        notlar.append("parcali")
    if bm.mean() > 0.40:
        notlar.append(f"maske %{bm.mean() * 100:.0f}")
    g4 = cv2.cvtColor(cv2.resize(im, (W // 4, H // 4)), cv2.COLOR_BGR2GRAY)
    yz = yuz.detectMultiScale(g4, 1.1, 5, minSize=(30, 30))
    # yuz bulucu bazen arka plani/eldeki cihazi yuz sanar (17 part02 p26): yalniz maske kutusunun ust %40'inda,
    # yatayda kutunun icinde kalan yuzlere bak; hicbiri maskede degilse uyar
    ys0, xs0 = np.nonzero(bm)
    if len(ys0):
        y0, y1, x0, x1 = ys0.min(), ys0.max(), xs0.min(), xs0.max()
        aday = [(x, y, w, h) for x, y, w, h in yz
                if x0 <= (x + w // 2) * 4 <= x1 and (y + h // 2) * 4 <= y0 + 0.4 * (y1 - y0)]
        if aday and not any(bm[min(H - 1, (y + h // 2) * 4), min(W - 1, (x + w // 2) * 4)] for x, y, w, h in aday):
            notlar.append("yuz maskede yok")
    satir = bm.sum(1)
    ys = np.nonzero(satir)[0]
    if len(ys):
        govde = np.median(satir[ys[0] + (ys[-1] - ys[0]) // 3: ys[0] + (ys[-1] - ys[0]) // 2 + 1])
        alt = satir[max(ys[0], ys[-1] - H // 20): ys[-1] + 1].max()
        if govde > 0 and alt > 2.2 * govde:
            notlar.append("alt kenar genis (masa/kaput?)")
    if notlar and f"{B}:{ad}" in ONAY:
        print(f"   (gozle onayli) {ad}: " + ", ".join(notlar))
    elif notlar:
        uyari.append(f"{ad}: " + ", ".join(notlar))
    t = cv2.resize(im, (640, 360))
    a = cv2.resize(m, (640, 360)) > 128
    t[a] = (0.5 * t[a] + [0, 110, 0]).astype(np.uint8)
    cv2.putText(t, ad + (" !" if notlar else ""), (12, 40), 0, 1.2, (0, 0, 255) if notlar else (0, 255, 255), 3)
    kareler.append(t)

if kareler:
    while len(kareler) % 4:
        kareler.append(np.zeros_like(kareler[0]))
    pafta = np.vstack([np.hstack(kareler[i:i + 4]) for i in range(0, len(kareler), 4)])
    cik = k / "uretim" / "tarama" / f"{B}_maske.jpg"
    cik.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(cik), pafta)
    print(f"  maske paftasi: {cik}  (GOZLE bak: el/kol tam mi, arac/masa yesil mi)")
for u in uyari:
    print("   ! " + u)
print("MASKE KALDI" if uyari else "maske denetimi: GECTI")
sys.exit(1 if uyari else 0)
