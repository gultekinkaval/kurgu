r"""SABIT TEST KLIBI — koda her dokunulduktan sonra calisir.

Neden: her degisiklikte baska bir yer bozuluyordu (derinlik efekti
kapaninca hareket ve isik huzmesi gitti, yazi kurali degisince
grafikler dustu) ve kullanici hatayi izleyerek buluyordu. Bu betik
ayni 10 saniyeyi (04 part05'in iki resmi: "ARME OHNE" yazili plan ve
termometre grafikli plan) render eder ve OLCER. Bir madde bozuksa
KALDI der; o zaman kullaniciya hicbir sey gosterilmez.

Veri video\_test\ altinda DONDURULMUS: plan, iki resim, rozet.
Videonun kendi plani degisse de test ayni seyi olcer.

Olculenler:
  1 HAREKET   iki resim de plan boyunca kayar; son aralik ilk araligin
              en az yarisi (yavaslayip duran egri yakalanir), toplam
              kayma yeterli
  2 KENAR     hicbir anda resmin kenari acilmaz (kare kenari siyah degil)
  3 ISILTI    Video.tsx'teki huzme bandi genisligi 26 (+-3)
  4 YAZI      "ARME OHNE" kutusu gorunur (sari piksel sol ustte)
  5 GRAFIK    termometre paneli gorunur ve kadrajdan tasmaz
  6 TASMA     sari/amber grafik pikseli kare kenarina degmez

    test_klip.py            # render + olc
    test_klip.py --olc      # render etmeden son test videosunu olc
"""
import re
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

KOK = Path(__file__).resolve().parent.parent
K = KOK / "video" / "_test"
CIKTI = K / "uretim" / "test.mp4"
BAS, BIT = 84.68, 94.80          # iki resim: p13 (84.68-89.74), p14 (89.74-94.80)
R2 = 89.74 - BAS                 # ikinci resmin klipteki baslangici


def render() -> bool:
    r = subprocess.run([sys.executable, str(KOK / "hat" / "render.py"), str(K),
                        "--bas", str(BAS), "--bit", str(BIT), "--cikti", str(CIKTI)],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0 or not CIKTI.exists():
        print((r.stdout + r.stderr)[-1500:])
        return False
    return True


def kare(t: float, kirp: bool = False):
    c = cv2.VideoCapture(str(CIKTI)); c.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    ok, f = c.read(); c.release()
    if not ok:
        return None
    return cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)[200:800, 300:1200] if kirp else f


ORB = cv2.ORB_create(3000)
BF = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)


def kayma(a, z) -> float:
    ka, da = ORB.detectAndCompute(a, None); kz, dz = ORB.detectAndCompute(z, None)
    m = sorted(BF.match(da, dz), key=lambda x: x.distance)[:300]
    M, _ = cv2.estimateAffinePartial2D(np.float32([ka[x.queryIdx].pt for x in m]),
                                       np.float32([kz[x.trainIdx].pt for x in m]))
    olcek = float(np.hypot(M[0, 0], M[1, 0]))
    return abs(float(M[0, 2])) + abs(float(M[1, 2])) + abs(olcek - 1) * 900


def sari_maske(f):
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    return cv2.inRange(hsv, (12, 120, 170), (35, 255, 255)) > 0


def olc() -> list[tuple[str, bool, str]]:
    s = []
    # 1 HAREKET
    for ad, t0, enAz in (("resim1 iceri", 0.0, 100), ("resim2 soldan", R2, 60)):
        ref = kare(t0 + 0.9, True)
        noktalar = [t0 + x for x in (1.8, 2.7, 3.6, 4.5)]
        degerler = [kayma(ref, kare(t, True)) for t in noktalar]
        ilk, son = degerler[0], degerler[-1] - degerler[-2]
        tamam = degerler[-1] >= enAz and son >= 0.5 * ilk
        s.append((f"HAREKET {ad}", tamam,
                  f"toplam {degerler[-1]:.0f} (en az {enAz}), ilk aralik {ilk:.0f}, son aralik {son:.0f}"))
    # 2 KENAR
    kotu = []
    for t in np.arange(0.3, BIT - BAS - 0.2, 0.5):
        f = kare(float(t))
        if f is None:
            continue
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        kenar = [g[:4].mean(), g[-4:].mean(), g[:, :4].mean(), g[:, -4:].mean()]
        if min(kenar) < 6:
            kotu.append(round(float(t), 1))
    s.append(("KENAR acilmiyor", not kotu, f"siyah kenarli anlar: {kotu or 'yok'}"))
    # 3 ISILTI
    v = (KOK / "animasyon" / "src" / "Video.tsx").read_text(encoding="utf-8")
    m = re.search(r"linear-gradient\(115deg, rgba\(255,190,110,0\) \$\{\((-?\d+) \+ t \* \d+\)", v)
    m2 = re.search(r"rgba\(255,190,110,0\) \$\{\((\d+) \+ t \* \d+\)\.toFixed\(1\)\}%\)`", v)
    gen = (int(m2.group(1)) - int(m.group(1))) if (m and m2) else None
    s.append(("ISILTI bant genisligi", gen is not None and abs(gen - 26) <= 3, f"{gen} (hedef 26)"))
    # 4 YAZI
    f = kare(3.0)
    sol = sari_maske(f)[100:700, 0:900].mean() if f is not None else 0
    s.append(("YAZI 'ARME OHNE' gorunur", sol > 0.004, f"sol ust sari oran {sol:.4f}"))
    # 5 GRAFIK + 6 TASMA
    f = kare(R2 + 3.5)
    if f is not None:
        mk = sari_maske(f)
        sag = mk[60:700, 1100:1920].mean()
        kenarda = mk[:, :3].any() or mk[:, -3:].any() or mk[:3].any() or mk[-3:].any()
    else:
        sag, kenarda = 0, True
    s.append(("GRAFIK termometre gorunur", sag > 0.003, f"sag ust amber oran {sag:.4f}"))
    s.append(("TASMA grafik kenara degmiyor", not kenarda, "kenarda sari piksel " + ("VAR" if kenarda else "yok")))
    return s


def main() -> int:
    if "--olc" not in sys.argv:
        print("test klibi render ediliyor (~1-2 dk)...")
        if not render():
            print("KALDI: render basarisiz")
            return 1
    sonuc = olc()
    for ad, ok, ayrinti in sonuc:
        print(f"  {'GECTI' if ok else 'KALDI'}  {ad:<30} {ayrinti}")
    hepsi = all(ok for _, ok, _ in sonuc)
    print("\nTEST " + ("GECTI" if hepsi else "KALDI — kullaniciya gosterme, once duzelt"))
    print(f"klip: {CIKTI}")
    return 0 if hepsi else 1


if __name__ == "__main__":
    raise SystemExit(main())
