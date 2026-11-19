r"""Vurgu hedefleri OZNENIN UZERINE dusuyor mu — denetler.

Koordinatlar elle yaziliyor ve resim uretilmeden once yaziliyor; hangi
noktada ne oldugu bilinmiyor. Elektrokamin part02'de bir cagri cizgisi
adamin kasigini gosterdi. Goz kontrolu bunu yakalamiyor cunku 40+ plan
var ve kontrol sayfasindaki kareler kucuk.

Oysa her resmin rembg MASKESI elimizde. Nokta maskenin icine dusuyorsa
isaret ozneyi gosteriyor demektir — istenen sey urun, insan degil.

Her plan icin:
  * hedef nokta oznenin uzerinde mi
  * uzerindeyse, oznenin DISINDA en yakin bos nokta onerilir

Kullanim:
    hedef_denetle.py <video_klasoru> <bolum>
"""

import argparse
import json
import sys
from pathlib import Path

import cv2
import numpy as np

EN, BOY = 1920, 1080
ESIK = 90          # efekt.py'deki 'sert' esigiyle ayni


def oneri_bul(resimYol: Path, maske):
    """Oznenin DISINDAKI en 'urun gibi' noktayi bulur.

    Ilk surum sadece siluetin disina ciktigi icin oneriler adamin
    kenarina dusuyordu — gosterdigi sey yine insandi.
    Burada hedef_taslak.py'nin yontemi kullaniliyor: urun metal,
    keskin kenarli; duvar, zemin, kanepe duz. Oznenin disinda kenar
    yogunlugu en yuksek bolge urunun kendisidir.
    """
    img = cv2.imread(str(resimYol))
    if img is None:
        return None
    img = cv2.resize(img, (EN, BOY), interpolation=cv2.INTER_AREA)
    gri = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    kenar = cv2.Canny(gri, 60, 160).astype(np.float32) / 255.0
    kenar = cv2.GaussianBlur(kenar, (0, 0), 24)

    m = cv2.dilate((maske > ESIK).astype(np.uint8),
                   np.ones((81, 81), np.uint8))
    kenar[m > 0] = 0.0                       # ozne ve cevresi haric
    pay = int(EN * 0.07)
    kenar[:, :pay] = 0
    kenar[:, -pay:] = 0
    kenar[:int(BOY * 0.12), :] = 0           # tavan
    kenar[int(BOY * 0.82):, :] = 0           # alt bant ve zemin
    if float(kenar.max()) <= 0:
        return None
    _, _, _, enYuksek = cv2.minMaxLoc(cv2.GaussianBlur(kenar, (0, 0), 40))
    return (round(enYuksek[0] / EN * 100, 1),
            round(enYuksek[1] / BOY * 100, 1))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("bolum")
    a = ap.parse_args()

    k = Path(a.klasor)
    plan = json.loads((k / "uretim" / "plan.json").read_text(encoding="utf-8"))
    bolum = None
    for b in plan["bolumler"]:
        ad = (f"part{b['no']}" if b.get("tur") == "part" and b.get("no")
              else b.get("tur", ""))
        if ad == a.bolum:
            bolum = b
            break
    if bolum is None:
        print(f"bolum yok: {a.bolum}")
        return 1

    sorunlu = 0
    for i, p in enumerate(bolum.get("planlar", []), 1):
        gorsel = p.get("gorsel")
        if not gorsel or not p.get("vurgu"):
            continue
        mYol = (k / "uretim" / "maske"
                / f"{a.bolum}_{Path(gorsel).stem}.png")
        if not mYol.exists():
            continue
        m = cv2.imread(str(mYol), 0)
        if m is None:
            continue
        m = cv2.resize(m, (EN, BOY), interpolation=cv2.INTER_LINEAR)

        for v in p["vurgu"]:
            n = v.get("noktalar") or []
            if not n:
                continue
            x, y = n[0][0], n[0][1]
            px, py = int(x / 100 * EN), int(y / 100 * BOY)
            px = max(0, min(EN - 1, px))
            py = max(0, min(BOY - 1, py))
            if m[py, px] > ESIK:
                sorunlu += 1
                yeni = oneri_bul(k / 'gorsel' / a.bolum / gorsel, m)
                print(f"  {i:>3}. plan  {v['tip']:<10} hedef {x},{y} "
                      f"OZNENIN UZERINDE"
                      + (f"  ->  {yeni[0]},{yeni[1]} onerilir" if yeni else ""))

    if sorunlu:
        print(f"\n{sorunlu} vurgu ozneyi gosteriyor — promptlar\\"
              f"{a.bolum}.txt icinde duzelt")
    else:
        print("butun hedefler oznenin disinda")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
