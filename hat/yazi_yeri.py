"""
Sahne yazilarinin yerini, fontunu, rengini ve hareketini secer.

premium_edit_kit/textpass.py'deki yerlestirme mantigi:
  * 8 kose adayi: TL TC TR ML MR BL BC BR
  * her aday, oznenin maskesi + YUZ bolgesi + kenar yogunluguyla puanlanir
  * yuz bolgesi agir cezali: yazi ASLA adamin yuzune binmez
  * bir onceki yaziyla ayni kose secilirse ceza -> yazilar hep ayni
    yerden cikmaz
  * font, renk ve hareket sirayla doner

Sonuc plan.json'a yazilir: yazi.yer / fontNo / renkNo / hareket / sira

Kullanim:
    yazi_yeri.py <video_klasoru> [--bolum part05]
"""

import argparse
import json
import sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import plan_oku, plan_yaz  # noqa: E402

EN, BOY = 1920, 1080
KENAR = 40
PAY = 70

KOSELER = ["TL", "TC", "TR", "ML", "MR", "BL", "BC", "BR"]
# SahneYazi.tsx'teki YAZI_HAREKETLERI ile AYNI olmali.
# Alti bicim: her biri girdigi gibi cikar (daktilo harf harf yazip
# harf harf siler, perde acilip kapanir, kelimeler sirayla duser...).
HAREKETLER = ["daktilo", "perde", "kelime", "bulanik", "sikisma", "kayan"]
FONT_SAYISI = 5
RENK_SAYISI = 5

# Sahne yazisinin hedef puntosu. SahneYazi.tsx'teki HEDEF_PUNTO ile
# AYNI olmali; ayrisirsa Python yaziyi gercekte oldugundan buyuk/kucuk
# sanip yanlis koseye koyar.
# 50 -> 72: SahneYazi.tsx'teki HEDEF_PUNTO ile AYNI olmali. Ayrisirsa
# Python yaziyi gercekte oldugundan kucuk sanip kose secerken
# yuze/ozneye bindiriyor.
PUNTO = [80, 80, 80, 80, 80]

MODEL = Path(__file__).resolve().parent / "models" / "yunet.onnx"


def dedektor_kur():
    """YuNet'i yukler.

    OpenCV'nin ONNX okuyucusu Windows'ta ASCII olmayan yollari acamiyor
    (kullanici klasorunde Turkce 'I' var). Model gerekiyorsa once
    gecici ASCII bir yola kopyalanir.
    """
    import shutil
    import tempfile
    yol = str(MODEL)
    if not yol.isascii():
        gecici = Path(tempfile.gettempdir()) / "yunet_kurgu.onnx"
        if not gecici.exists():
            shutil.copy2(MODEL, gecici)
        yol = str(gecici)
    return cv2.FaceDetectorYN.create(yol, "", (EN, BOY), 0.6)


# Bu iki sayi SahneYazi.tsx ile AYNI olmali. Ayrisirlarsa Python
# yaziyi gercekte oldugundan dar sanip yanlis koseye koyar, yazi
# karsi kenardaki katmanin icine tasar.
EN_COK_GENIS = 1050
HARF_ORANI = 0.72


def kutu_olcusu(metin: str, fontNo: int) -> tuple[int, int]:
    """Yazi kutusunun kaba olcusu - yerlestirme icin yeterli."""
    punto = PUNTO[fontNo % len(PUNTO)]
    olcek = min(1.0, EN_COK_GENIS / max(1, len(metin) * punto * HARF_ORANI))
    punto = max(48, punto * olcek)
    en = int(len(metin) * punto * HARF_ORANI) + 2 * PAY
    boy = int(punto * 1.35) + 2 * PAY
    return min(en, EN - 2 * KENAR), min(boy, BOY - 2 * KENAR)


# Part boyunca ekranda duran katmanlarin kapladigi alanlar.
# Sahne yazisi bunlarin uzerine binmemeli.
#   (x0, y0, x1, y1, agirlik)
SABIT_KATMANLAR = [
    # Agirliklar 0..1 olceginde: puanlamada 60 ile carpilirlar.
    # Yuz cezasi 8 (=480 puan) mutlak yasaktir; katmanlar caydiricidir,
    # yasak degil. Fazla buyuk verilirse tek kose kalir ve butun
    # yazilar oraya yigilir.
    (0,    0,  300,  210, 0.60),  # sol ust: logo
    (0,  930,  820, 1080, 0.60),  # sol alt: part basligi bandi
    (1240, 110, 1920, 840, 0.45),  # sag: teknik etiket sutunu
    # Alt bant (amazon yazisi / abone dugmesi) 0.40 iken yeterince
    # caydirmiyordu: finalin 6. planinda "ZWEIMAL ACHT TONNEN"
    # abone dugmesinin arkasinda kaldi. 0.75'e cikarildi.
    (120, 880, 1800, 1080, 0.95),  # alt orta: amazon alt bandi / abone
]


def katman_engeli() -> np.ndarray:
    h = np.zeros((BOY, EN), np.float32)
    for x0, y0, x1, y1, a in SABIT_KATMANLAR:
        h[y0:y1, x0:x1] = np.maximum(h[y0:y1, x0:x1], a)
    return h


# Vurgu etiketinin karti da ekranda YAZIDIR. Hesaba katilmazsa sahne
# yazisi onun uzerine biner: finalde 1. planda "MEHR TONNEN?" ile
# "DIE FRAGE VOM ANFANG" kartı ust uste geldi.
KART_EN, KART_BOY = 620, 190       # kartin kabaca kapladigi alan (px)
KART_AGIRLIK = 0.95                # neredeyse yasak
# Tek noktali isaretler (soru, unlem, tik, carpi, damga...) ekranda
# cember + yayilan halkalarla ~520 px yer kaplar. Daha kucuk bir alan
# verilince yazi isaretin uzerine biniyordu (finalde 14. plan).
ISARET_CAP = 520


def ozne_engeli(goruntu: np.ndarray) -> np.ndarray:
    """Karedeki NET bolge (adam) engel sayilir. Flow karelerinde maske
    yok; yazi adamin kafasina biniyordu (04 part05 "S BIS XXL").
    Arka plan sig alan derinliginden bulanik, adam net: Laplacian
    enerjisinin ust %12'si, genisletilmis."""
    g = cv2.cvtColor(cv2.resize(goruntu, (EN, BOY)), cv2.COLOR_BGR2GRAY).astype(np.float32)
    lap = cv2.blur(np.abs(cv2.Laplacian(g, cv2.CV_32F, ksize=3)), (61, 61))
    m = (lap >= np.percentile(lap, 88)).astype(np.uint8)
    m = cv2.dilate(m, np.ones((41, 41), np.uint8))
    e = m.astype(np.float32)
    # BAS BOLGESI 4 KAT AGIR (04): yazi yuze biniyordu. Oznenin dikey
    # uzanticisinin ust %35'i bas sayilir.
    ys, xs = np.nonzero(m)
    if len(ys):
        ust, alt = np.percentile(ys, 3), np.percentile(ys, 97)
        sinir = int(ust + 0.35 * (alt - ust))
        e[:sinir] *= 4.0
    return e


def klip_kareleri(k: Path, ad: str, klip: str) -> list:
    """Videonun %20, %50, %80'inden uc kare: adam yer degistirince tek
    kareye bakmak yaziyi onun ustune birakiyordu (04 part03)."""
    for kok in ("flow", "klip"):
        yol = k / kok / ad / Path(klip).name
        if yol.exists():
            c = cv2.VideoCapture(str(yol)); n = int(c.get(cv2.CAP_PROP_FRAME_COUNT))
            out = []
            for o in (0.2, 0.5, 0.8):
                c.set(cv2.CAP_PROP_POS_FRAMES, max(0, int(n * o))); ok, fr = c.read()
                if ok:
                    out.append(fr)
            c.release()
            return out
    return []


def klip_karesi(k: Path, ad: str, klip: str) -> np.ndarray | None:
    kl = klip_kareleri(k, ad, klip)
    return kl[len(kl) // 2] if kl else None


def vurgu_engeli(plan: dict) -> np.ndarray:
    h = np.zeros((BOY, EN), np.float32)
    for v in plan.get("vurgu", []):
        n = v.get("noktalar") or []
        # etiket/olcu kartinin yeri: 2. nokta; sayac icin 1. nokta
        p = n[1] if (v.get("tip") in ("etiket", "olcu") and len(n) > 1) else (
            n[0] if n else None)
        if not p:
            continue
        cx = int(p[0] / 100.0 * EN)
        cy = int(p[1] / 100.0 * BOY)
        tekNokta = len(n) == 1
        gen = ISARET_CAP if tekNokta else KART_EN
        boy = ISARET_CAP if tekNokta else KART_BOY
        x0 = max(0, cx - gen // 2); x1 = min(EN, cx + gen // 2)
        y0 = max(0, cy - boy // 2); y1 = min(BOY, cy + boy // 2)
        # Isaretin kendisi YASAK bolgedir, caydirici degil: 0.95 ile
        # diger koseler daha da kotuyse yazi yine isaretin ustune
        # biniyordu (14. planda soru isareti). Yuz cezasiyla ayni
        # buyuklukte (8.0) verilince kose kesinlikle elenir.
        agirlik = 8.0 if tekNokta else KART_AGIRLIK
        h[y0:y1, x0:x1] = np.maximum(h[y0:y1, x0:x1], agirlik)
    return h


def engel_haritasi(resimYol: Path, maskeYol: Path, dedektor,
                   plan: dict | None = None) -> tuple:
    """Ozne maskesi (genisletilmis) + yuz bolgesi + kenar yogunlugu."""
    m = cv2.imread(str(maskeYol), 0)
    m = cv2.resize(m, (EN, BOY), interpolation=cv2.INTER_LINEAR)
    m = (m > 100).astype(np.uint8)
    m = cv2.dilate(m, np.ones((71, 71), np.uint8)).astype(np.float32)

    img = cv2.imread(str(resimYol))
    img = cv2.resize(img, (EN, BOY), interpolation=cv2.INTER_AREA)
    gri = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    kenar = cv2.Canny(gri, 60, 160).astype(np.float32) / 255.0

    yuz = np.zeros((BOY, EN), np.float32)
    dedektor.setInputSize((EN, BOY))
    _, bulunan = dedektor.detect(img)
    if bulunan is not None:
        for r in bulunan:
            x, y, w, h = [int(v) for v in r[:4]]
            y0 = max(0, int(y - 0.8 * h)); y1 = min(BOY, int(y + 1.7 * h))
            x0 = max(0, int(x - 0.9 * w)); x1 = min(EN, int(x + 1.9 * w))
            yuz[y0:y1, x0:x1] = 1.0
    ek = vurgu_engeli(plan) if plan else 0.0
    return np.maximum(m, yuz) + yuz * 8.0 + katman_engeli() + ek, kenar


def kose_sec(engel, kenar, kw: int, kh: int, son: list[str]):
    """son: en yeniden eskiye dogru son secilen koseler.

    Ayni kosenin pes pese gelmesi agir, bir atlayarak gelmesi hafif
    cezali. Ceza olmazsa en bos kose surekli kazanir ve butun yazilar
    ayni yerden cikar.
    """
    adaylar = {
        "TL": (KENAR, KENAR),
        "TC": ((EN - kw) // 2, KENAR),
        "TR": (EN - kw - KENAR, KENAR),
        "ML": (KENAR, (BOY - kh) // 2),
        "MR": (EN - kw - KENAR, (BOY - kh) // 2),
        "BL": (KENAR, BOY - kh - KENAR),
        "BC": ((EN - kw) // 2, BOY - kh - KENAR),
        "BR": (EN - kw - KENAR, BOY - kh - KENAR),
    }
    enIyi = None
    for ad, (x, y) in adaylar.items():
        x = max(0, min(EN - kw, x))
        y = max(0, min(BOY - kh, y))
        dilim = (slice(y + PAY, max(y + PAY + 1, y + kh - PAY)),
                 slice(x + PAY, max(x + PAY + 1, x + kw - PAY)))
        tekrar = 0.0
        if len(son) > 0 and ad == son[0]:
            tekrar += 3.0
        if len(son) > 1 and ad == son[1]:
            tekrar += 1.2
        if len(son) > 0 and ad[0] == son[0][0]:
            tekrar += 0.6          # ayni satir (ust/orta/alt) ard arda
        puan = (engel[dilim].mean() * 60.0
                + kenar[dilim].mean() * 2.0
                + tekrar
                + (0.2 if ad[0] == "B" else 0.0))
        if enIyi is None or puan < enIyi[0]:
            enIyi = (puan, ad, float(engel[dilim].mean()))
    return enIyi


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("--bolum")
    a = ap.parse_args()

    k = Path(a.klasor)
    planYol = k / "uretim" / "plan.json"
    plan = plan_oku(planYol)

    if not MODEL.exists():
        print(f"yuz modeli yok: {MODEL}")
        return 1
    dedektor = dedektor_kur()

    sira = 0
    son: list[str] = []
    degisen = 0
    for b in plan["bolumler"]:
        ad = (f"part{b['no']}" if b.get("tur") == "part" and b.get("no")
              else b.get("tur", ""))
        if a.bolum and a.bolum != ad:
            continue
        print(f"\n{ad}")
        for p in b.get("planlar", []):
            y = p.get("yazi")
            if not y or not y.get("metin"):
                continue
            fontNo = sira % FONT_SAYISI
            renkNo = (sira * 2) % RENK_SAYISI
            hareket = HAREKETLER[sira % len(HAREKETLER)]

            kw, kh = kutu_olcusu(y["metin"], fontNo)

            gorsel = p.get("gorsel")
            kose, ortulme = "TL", 0.0
            if gorsel:
                resim = k / "gorsel" / ad / gorsel
                maske = k / "uretim" / "maske" / f"{ad}_{Path(gorsel).stem}.png"
                if resim.exists() and maske.exists():
                    engel, kenar = engel_haritasi(resim, maske, dedektor, p)
                    _, kose, ortulme = kose_sec(engel, kenar, kw, kh, son)
                elif resim.exists():
                    # Maske yok (04'te gorsel_hazirla calismiyor): adam
                    # netlik haritasindan bulunur.
                    img = cv2.imread(str(resim))
                    engel = katman_engeli() + vurgu_engeli(p) + ozne_engeli(img)
                    kenar = np.zeros((BOY, EN), np.float32)
                    _, kose, ortulme = kose_sec(engel, kenar, kw, kh, son)
            else:
                # Klip planinda maske yok: sabit katmanlar + karedeki adam
                engel = katman_engeli() + vurgu_engeli(p)
                for fr in (klip_kareleri(k, ad, p.get("klip") or "") if p.get("klip") else []):
                    engel = engel + ozne_engeli(fr)
                kenar = np.zeros((BOY, EN), np.float32)
                _, kose, ortulme = kose_sec(engel, kenar, kw, kh, son)

            y.update({"yer": kose, "fontNo": fontNo, "renkNo": renkNo,
                      "hareket": hareket, "sira": sira})
            son.insert(0, kose); del son[2:]
            sira += 1
            degisen += 1
            print(f"  {p['bas']:>6.1f}s  {kose:<3} {hareket:<10} "
                  f"font{fontNo} renk{renkNo}  ortulme {ortulme:.2f}  "
                  f"\"{y['metin'][:30]}\"")

    plan_yaz(planYol, plan)
    print(f"\n{degisen} yaziya yer, font, renk ve hareket atandi")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

