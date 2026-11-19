"""hedefler/<bolum>.txt TASLAGI uretir — maskeden ve kenar haritasindan.

Oklarin koordinatini her resme izgara basip gozle okumak plan basina
yarim saat aliyordu. Buradaki is onu "oku" degil "DUZELT"e cevirir:

  1. nokta (anlatilan sey): oznenin DISINDA kalan, kenar yogunlugu en
     yuksek bolgenin merkezi. Urun genelde orasi: makine metal, keskin
     kenarli; arka plan (duvar, cim, gokyuzu) duz.
  2. nokta (etiket / okun obur ucu): yazi_yeri.py'nin kose puanlamasi
     ile secilen EN BOS kose.

Kesin degildir ve oyle olmasi da beklenmez. Hepsini gozle okumak
yerine kontrol sayfasinda bakip yanlis olanlari duzeltmek icin.
Dosyanin basina hangi planin ne kadar guvenilir oldugu yazilir.

Kullanim:
    hedef_taslak.py <video_klasoru> <bolum>
"""

import argparse
import sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import plan_oku  # noqa: E402

EN, BOY = 1920, 1080

# Tip -> kac nokta gerekiyor (Video.tsx'teki kurallarla ayni)
NOKTA_SAYISI = {
    "olcu": 2, "olcut": 2, "halka": 2, "etiket": 2, "kontur": 2,
    "odak": 2, "tarama": 2, "elektrik": 2,
    "akis": 3, "sis": 3,
}


def oznesiz_kenar(resim: Path, maske: Path):
    """Ozne disinda kalan kenar yogunlugu haritasi."""
    img = cv2.imread(str(resim))
    if img is None:
        return None
    img = cv2.resize(img, (EN, BOY), interpolation=cv2.INTER_AREA)
    gri = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    kenar = cv2.Canny(gri, 60, 160).astype(np.float32) / 255.0
    kenar = cv2.GaussianBlur(kenar, (0, 0), 24)

    if maske.exists():
        m = cv2.imread(str(maske), 0)
        m = cv2.resize(m, (EN, BOY), interpolation=cv2.INTER_LINEAR)
        m = (m > 100).astype(np.uint8)
        m = cv2.dilate(m, np.ones((61, 61), np.uint8))
        kenar[m > 0] = 0.0                 # ozne haric
    # kadrajin en disindaki %6'lik serit: genelde kirpik nesne
    pay = int(EN * 0.06)
    kenar[:, :pay] = 0; kenar[:, -pay:] = 0
    # Ust %10 (gokyuzu/tavan) ve ALT %20 kapatilir. Alt bant hem
    # amazon/abone katmanlarinin yeri, hem de zemin dokusu orada cok
    # kenarli: ilk denemede 15 planin 11'inde hedef %86-88'e, yani
    # yere dusmustu. Urun kadrajin ortasinda duruyor.
    kenar[:int(BOY * 0.10), :] = 0
    kenar[int(BOY * 0.80):, :] = 0
    return kenar


def en_bos_kose(kenar) -> tuple[float, float]:
    """Yaziyi/etiketi koyacak en bos kose (yuzde)."""
    adaylar = {
        "TL": (18, 18), "TC": (50, 15), "TR": (82, 18),
        "ML": (16, 50), "MR": (84, 50),
        "BL": (18, 82), "BC": (50, 85), "BR": (82, 82),
    }
    enIyi, puan = None, 1e9
    for _, (x, y) in adaylar.items():
        cx, cy = int(x / 100 * EN), int(y / 100 * BOY)
        d = kenar[max(0, cy - 140):cy + 140, max(0, cx - 260):cx + 260]
        p = float(d.mean()) if d.size else 1.0
        if p < puan:
            puan, enIyi = p, (x, y)
    return enIyi


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("bolum")
    a = ap.parse_args()

    k = Path(a.klasor)
    plan = plan_oku(k / "uretim" / "plan.json")
    bol = None
    for b in plan["bolumler"]:
        ad = (f"part{b['no']}" if b.get("tur") == "part" and b.get("no")
              else b.get("tur", ""))
        if ad == a.bolum:
            bol = b
            break
    if bol is None:
        print(f"bolum yok: {a.bolum}")
        return 1

    satir = [
        f"# {a.bolum.upper()} — vurgu koordinatlari (TASLAK)",
        "#",
        "# Makine uretti: 1. nokta oznenin disindaki en kenarli bolge,",
        "# 2. nokta en bos kose. Kontrol sayfasina bakip yanlis olanlari",
        "# duzelt. Satir sonundaki 'guven' dusukse once ona bak.",
        "",
    ]
    sayac = {"iyi": 0, "zayif": 0}
    for i, p in enumerate(bol.get("planlar", []), 1):
        vurgular = p.get("vurgu") or []
        if not vurgular:
            continue
        tip = vurgular[0].get("tip", "halka")
        # plan.json tipi kucuk harfle tutabiliyor ("olcuT" -> "olcut");
        # arama kucuk harf uzerinden yapilir, yoksa 2 noktali tip tek
        # nokta alip sessizce cizilmiyordu.
        gerek = NOKTA_SAYISI.get(tip.lower(), 1)

        gorsel = p.get("gorsel")
        if gorsel:
            resim = k / "gorsel" / a.bolum / gorsel
            maske = (k / "uretim" / "maske"
                     / f"{a.bolum}_{Path(gorsel).stem}.png")
            kenar = oznesiz_kenar(resim, maske)
        else:
            kenar = None

        if kenar is None or float(kenar.max()) <= 0:
            hx, hy, guven = 50.0, 55.0, "zayif"
            ex, ey = 20.0, 20.0
            sayac["zayif"] += 1
        else:
            bul = cv2.GaussianBlur(kenar, (0, 0), 40)
            _, _, _, enYuksek = cv2.minMaxLoc(bul)
            hx = round(enYuksek[0] / EN * 100, 1)
            hy = round(enYuksek[1] / BOY * 100, 1)
            ex, ey = en_bos_kose(kenar)
            guven = "iyi"
            sayac["iyi"] += 1

        if gerek >= 3:
            ox = round((hx + ex) / 2, 1); oy = round((hy + ey) / 2, 1)
            deger = f"{hx},{hy} -> {ox},{oy} -> {ex},{ey}"
        elif gerek == 2:
            deger = f"{hx},{hy} -> {ex},{ey}"
        else:
            deger = f"{hx},{hy}"
        satir.append(f"{i:02d} = {deger:<30} # {tip}  guven: {guven}")

    cikti = k / "hedefler" / f"{a.bolum}.txt"
    cikti.parent.mkdir(parents=True, exist_ok=True)
    cikti.write_text("\n".join(satir) + "\n", encoding="utf-8")
    print(f"{cikti}")
    print(f"iyi: {sayac['iyi']}   zayif: {sayac['zayif']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
