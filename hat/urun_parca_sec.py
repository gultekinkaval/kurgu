r"""Urun videosundan TEMIZ 4 sn'lik parcalari otomatik bulur, numarali paftayla gosterir, secilenleri keser.

12 Galaxy Buds'ta karelere tek tek bakip yazili (uretici basligi, "Metal Blade" gibi etiket) ve yanlis modelli
sahneleri elle ayikladim. Bu betik o isin mekanik kismini yapar; yanlis modeli (Buds4 / Buds4 Pro gibi) makine
ayiramaz, onu paftaya bakan kisi ayirir.

  1) tara  : python hat/urun_parca_sec.py <video_klasoru> tara
     urun_ham/ icindeki butun videolar (alt klasorler HARIC) taranir:
       * sahne kesimleri (renk histogrami farki)
       * yazi: kenar yogunlugundan yaziya benzeyen yatay bloklar; kadraj kenarindaki kucuk yasal metin SAYILMAZ
       * siyah/bos kare, kararma
     Uygun 4 sn pencereler secilir (yazisiz, siyahsiz, en cok 2 kesim), birbiriyle cakismaz.
     Cikti: uretim/parca_secim/aday.json + aday_pafta.jpg (her aday: bas | orta | son, numarali)
  2) kes   : python hat/urun_parca_sec.py <video_klasoru> kes part01 3,7,12,5
     Verilen aday numaralari VERILEN SIRAYLA urun_ham/part01/01.mp4, 02.mp4 ... olarak 25 fps, sessiz kesilir.
     Sonra her zamanki gibi: klip_bol.py <klasor> part01 --tur urun
     Ayni aday baska partta tekrar kullanilabilir; kullanilanlar aday.json'a 'kullanildi' diye yazilir.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

UZANTI = (".mp4", ".mov", ".mkv", ".webm", ".m4v")
ORNEK_FPS = 4            # tarama ornekleme hizi
PENCERE = 4.0            # parca boyu (klip_bol PARCA_SURE ile ayni)
ADIM = 0.5
EN_COK_KESIM = 2
SAHNE_ESIK = 0.45        # histogram korelasyon dususu (1 - corr)
YAZI_MIN_YUKSEKLIK = 22  # 1080p'de; daha kucuk yazi (yasal not, kose model adi) sayilmaz
KENAR_PAY = 0.07         # kadraj kenarinin bu orani: kucuk kose yazilari yok sayilir


def yazi_puani(gri: np.ndarray) -> int:
    """Yaziya benzeyen blok sayisi. Yazi: siki dikey kenarlar, yatay dizilmis, belirli yukseklik araliginda."""
    h, w = gri.shape
    olcek = 1080 / h
    kucuk = cv2.resize(gri, (int(w * 960 / w), int(h * 960 / w))) if w != 960 else gri
    kh, kw = kucuk.shape
    f = kh / h  # tarama olcegi
    grad = cv2.morphologyEx(kucuk, cv2.MORPH_GRADIENT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    _, bw = cv2.threshold(grad, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)
    bag = cv2.morphologyEx(bw, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (9, 1)))
    n, _, st, _ = cv2.connectedComponentsWithStats(bag, 8)
    sayi = 0
    for i in range(1, n):
        x, y, ww, hh, alan = st[i]
        gercek_h = hh / f * olcek
        if gercek_h < YAZI_MIN_YUKSEKLIK or gercek_h > 160:
            continue
        if ww < 2.5 * hh:            # yazi satiri yatay ve uzun
            continue
        dolu = alan / float(ww * hh)
        if not (0.35 < dolu < 0.95):
            continue
        # kenara yapisik kucuk bloklar (yasal not, kose etiketi) sayilmaz
        kenar = (y < kh * KENAR_PAY or y + hh > kh * (1 - KENAR_PAY) or x < kw * KENAR_PAY or x + ww > kw * (1 - KENAR_PAY))
        if kenar and gercek_h < 40:
            continue
        # arka plani duz mu (yazi karti) yoksa doku mu (yaprak, kalabalik) — doku yalanci yazi uretir
        cevre = kucuk[max(0, y - hh):min(kh, y + 2 * hh), max(0, x - hh):min(kw, x + ww + hh)]
        if cevre.size and float(np.std(cevre)) > 70 and dolu < 0.55:
            continue
        sayi += 1
    return sayi


def tara_video(yol: Path) -> dict:
    cap = cv2.VideoCapture(str(yol))
    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    adim = max(1, int(round(fps / ORNEK_FPS)))
    kareler = []
    onceki = None
    i = 0
    while True:
        ok = cap.grab()
        if not ok:
            break
        if i % adim == 0:
            ok, fr = cap.retrieve()
            if not ok:
                break
            gri = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
            hsv = cv2.cvtColor(cv2.resize(fr, (320, 180)), cv2.COLOR_BGR2HSV)
            hist = cv2.calcHist([hsv], [0, 1], None, [32, 32], [0, 180, 0, 256]); cv2.normalize(hist, hist)
            kesim = bool(onceki is not None and 1 - cv2.compareHist(onceki, hist, cv2.HISTCMP_CORREL) > SAHNE_ESIK)
            onceki = hist
            kareler.append({"t": round(i / fps, 3), "kesim": kesim, "yazi": yazi_puani(gri),
                            "parlak": float(gri.mean()), "std": float(gri.std())})
        i += 1
    cap.release()
    return {"fps": fps, "sure": n / fps, "kareler": kareler}


def pencereler(ad: str, v: dict) -> list[dict]:
    K = v["kareler"]
    if not K:
        return []
    son = v["sure"] - PENCERE
    aday = []
    t = 0.0
    while t <= son + 1e-6:
        ic = [k for k in K if t <= k["t"] < t + PENCERE]
        if ic:
            kesim = sum(1 for k in ic[1:] if k["kesim"])
            yazili = sum(1 for k in ic if k["yazi"] > 0)
            siyah = any(k["parlak"] < 18 or k["std"] < 6 for k in ic)
            if yazili == 0 and not siyah and kesim <= EN_COK_KESIM:
                # tercih: az kesim, kontrasti yuksek
                puan = -kesim * 2 + min(np.mean([k["std"] for k in ic]) / 30, 2)
                aday.append({"kaynak": ad, "bas": round(t, 2), "kesim": kesim, "puan": round(float(puan), 2)})
        t += ADIM
    # cakismayan en iyi pencereler: zaman sirasina gore acgozlu, ayni yerde birden fazla aday olmasin
    aday.sort(key=lambda a: -a["puan"])
    secilen = []
    for a in aday:
        if all(abs(a["bas"] - s["bas"]) >= PENCERE for s in secilen):
            secilen.append(a)
    return sorted(secilen, key=lambda a: a["bas"])


def kare_al(yol: Path, t: float) -> Image.Image:
    cap = cv2.VideoCapture(str(yol)); cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    ok, fr = cap.read(); cap.release()
    if not ok:
        return Image.new("RGB", (320, 180), "black")
    return Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)).resize((320, 180))


def tara(k: Path) -> int:
    ham = k / "urun_ham"
    videolar = sorted(p for p in ham.iterdir() if p.suffix.lower() in UZANTI) if ham.is_dir() else []
    if not videolar:
        print(f"urun_ham/ icinde video yok: {ham}")
        return 1
    hepsi = []
    for v in videolar:
        print(f"  taraniyor: {v.name}")
        sonuc = tara_video(v)
        p = pencereler(v.name, sonuc)
        yazili = sum(1 for kk in sonuc["kareler"] if kk["yazi"] > 0)
        print(f"    {sonuc['sure']:.1f} sn · {len(sonuc['kareler'])} ornek kare · yazili {yazili} · aday {len(p)}")
        hepsi += p
    for i, a in enumerate(hepsi, 1):
        a["no"] = i
    cik = k / "uretim" / "parca_secim"
    cik.mkdir(parents=True, exist_ok=True)
    (cik / "aday.json").write_text(json.dumps(hepsi, ensure_ascii=False, indent=1), encoding="utf-8")
    # pafta: her satir bir aday (bas | orta | son)
    W, H, YAZ = 320, 180, 26
    pafta = Image.new("RGB", (W * 3 * 2, (H + YAZ) * ((len(hepsi) + 1) // 2)), (20, 22, 28))
    d = ImageDraw.Draw(pafta)
    try:
        font = ImageFont.truetype("arial.ttf", 20)
    except OSError:
        font = ImageFont.load_default()
    for j, a in enumerate(hepsi):
        x0 = (j % 2) * W * 3; y0 = (j // 2) * (H + YAZ)
        for m, dt in enumerate((0.15, PENCERE / 2, PENCERE - 0.15)):
            pafta.paste(kare_al(ham / a["kaynak"], a["bas"] + dt), (x0 + m * W, y0 + YAZ))
        d.text((x0 + 6, y0 + 3), f"{a['no']:>2}  {a['kaynak']}  {a['bas']:.1f} sn  kesim {a['kesim']}", fill=(255, 210, 90), font=font)
    pafta.save(cik / "aday_pafta.jpg", quality=85)
    print(f"\n{len(hepsi)} aday · PAFTA: {cik / 'aday_pafta.jpg'}")
    print("Paftaya bak: yanlis model (or. Pro olmayan), baska urun, kotu kare olani SECME.")
    print(f"Sonra: python hat/urun_parca_sec.py {k} kes partNN 3,7,12")
    return 0


def kes(k: Path, bolum: str, nolar: list[int]) -> int:
    yol = k / "uretim" / "parca_secim" / "aday.json"
    if not yol.exists():
        print("once 'tara' calistir")
        return 1
    aday = {a["no"]: a for a in json.loads(yol.read_text(encoding="utf-8"))}
    eksik = [n for n in nolar if n not in aday]
    if eksik:
        print(f"aday yok: {eksik}")
        return 1
    hedef = k / "urun_ham" / bolum
    hedef.mkdir(parents=True, exist_ok=True)
    for s, n in enumerate(nolar, 1):
        a = aday[n]
        cikti = hedef / f"{s:02d}.mp4"
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a["bas"]), "-i", str(k / "urun_ham" / a["kaynak"]),
                            "-t", str(PENCERE), "-r", "25", "-an", "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", str(cikti)])
        if r.returncode:
            print(f"  ! kesilemedi: {n}")
            return 1
        a.setdefault("kullanildi", [])
        if bolum not in a["kullanildi"]:
            a["kullanildi"].append(bolum)
        print(f"  {cikti.name} <- {n:>2} {a['kaynak']} {a['bas']:.1f} sn")
    yol.write_text(json.dumps(sorted(aday.values(), key=lambda a: a["no"]), ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\nSonra: python hat/klip_bol.py {k} {bolum} --tur urun")
    return 0


def main() -> int:
    if len(sys.argv) < 3 or sys.argv[2] not in ("tara", "kes"):
        print(__doc__)
        return 1
    k = Path(sys.argv[1])
    if sys.argv[2] == "tara":
        return tara(k)
    if len(sys.argv) < 5:
        print("kullanim: urun_parca_sec.py <klasor> kes partNN 3,7,12")
        return 1
    return kes(k, sys.argv[3], [int(x) for x in sys.argv[4].split(",") if x.strip()])


if __name__ == "__main__":
    raise SystemExit(main())
