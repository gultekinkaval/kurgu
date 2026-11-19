"""
PREMIUM AUSLESE — METIN KONTROL ARACI

Kontrol listesindeki sayilabilir maddeleri olcer. Goz karari yok.

Kullanim:
    .venv\\Scripts\\python.exe metin_kontrol.py scriptler\\01_holzspalter.txt
    .venv\\Scripts\\python.exe metin_kontrol.py yeni.txt --karsilastir scriptler
"""

import argparse
import re
import sys
from collections import Counter
from pathlib import Path

# --- Kurallardan gelen sabitler ---
HEDEF_MIN, HEDEF_MAX = 3150, 3230

YASAK_KALIPLAR = [
    "Unser Fazit", "Jetzt zur Kritik", "die ehrliche Kehrseite",
    "die schonungslose Wahrheit", "Und damit zu", "Kommen wir zu",
    "Schauen wir uns das genauer an", "Lass uns eintauchen",
    "ohne Umschweife", "Spoiler:",
]
TEK_PART_KALIP = ["Aber Vorsicht"]

KELIME_TIKLERI = [
    "eigentlich", "ehrlich", "wirklich", "genau", "tatsächlich",
    "echt", "übrigens", "durchaus", "definitiv",
]
KOPRU_KALIPLARI = [
    "und genau deshalb", "damit sind wir bei", "was uns zu",
]
AI_BAGLAC = [
    "was bedeutet", "weshalb", "genau das ist", "und das heißt",
    "was dazu führt", "das ist der Grund",
]
YAZI_DILI = [
    "hinsichtlich", "bezüglich", "diesbezüglich", "demzufolge",
    "infolgedessen", "seitens", "im Hinblick auf", "darüber hinaus",
    "des Weiteren", "ferner", "zudem", "somit", "gemäß",
    "nichtsdestotrotz", "letztendlich", "im Rahmen", "in puncto",
    "insbesondere", "maßgeblich", "erheblich", "gewährleisten",
    "aufweisen", "verfügen über", "sich auszeichnen durch",
    "überzeugt mit", "punktet mit", "in Sachen",
    "kann sich sehen lassen", "lässt keine Wünsche offen",
    "das Gesamtpaket stimmt", "beziehungsweise",
]
SAHTE_DENEYIM = [
    "getestet", "ausprobiert", "bei mir", "zu Hause", "in meiner",
]
KONUSMA_ISARETLERI = [
    r"\bgibt's\b", r"\bgeht's\b", r"\bhab\b", r"\bmal\b", r"\bdrin\b",
    r"\bdrauf\b", r"\brein\b", r"\bwird's\b", r"\bist's\b", r"\bwir's\b",
    r"\bkriegst\b", r"\bschau\b", r"\bhalt\b",
]
AVUSTURYA_ISVICRE = ["Jänner", "Paradeiser", "Velo", "parkieren"]

ETIKET = re.compile(r"\[(short pause|chuckles|matter-of-fact|thoughtful|[^\]]*)\]")
ZAMAN_SATIRI = re.compile(r"^\s*\[\d{2}:\d{2}")
KUTU_SATIRI = re.compile(r"^\s*(Sol Alt|Sağ Kutu)\b")
MADDE_SATIRI = re.compile(r"^\s*\*\s")


def bolumle(ham: str):
    """Metni bolumlere ayirir, her bolumun yalniz seslendirilen kismini dondurur."""
    bolumler = []
    simdiki = None
    for satir in ham.splitlines():
        if ZAMAN_SATIRI.match(satir):
            ad = satir.split("]", 1)[1].strip() or "BASLIK"
            simdiki = {"ad": ad, "satirlar": []}
            bolumler.append(simdiki)
            continue
        if simdiki is None:
            continue
        if KUTU_SATIRI.match(satir) or MADDE_SATIRI.match(satir):
            continue
        if satir.strip():
            simdiki["satirlar"].append(satir.strip())
    for b in bolumler:
        metin = "\n".join(b["satirlar"])
        b["metin"] = ETIKET.sub("", metin).strip()
        b["kelimeler"] = re.findall(r"\b[\wÄÖÜäöüß'-]+\b", b["metin"])
    return [b for b in bolumler if b["kelimeler"]]


def ngramlar(kelimeler, n=6):
    k = [w.lower() for w in kelimeler]
    return Counter(tuple(k[i:i + n]) for i in range(len(k) - n + 1))


def say(metin, kalip, kelime_siniri=True):
    d = re.escape(kalip)
    if kelime_siniri and kalip[0].isalpha():
        d = r"\b" + d + r"\b"
    return len(re.findall(d, metin, re.IGNORECASE))


def satir(ad, deger, sinir, gecti):
    isaret = "GECTI " if gecti else "DUZELT"
    return f"  {isaret} | {ad:<42} {str(deger):>14}   ({sinir})"


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("dosya")
    p.add_argument("--karsilastir", help="Onceki scriptlerin bulundugu klasor")
    a = p.parse_args()

    yol = Path(a.dosya)
    if not yol.exists():
        print(f"Bulunamadi: {yol}", file=sys.stderr)
        return 1
    ham = yol.read_text(encoding="utf-8")
    bolumler = bolumle(ham)
    tum = " ".join(b["metin"] for b in bolumler)
    tum_kelime = [w for b in bolumler for w in b["kelimeler"]]
    n = len(tum_kelime)

    print(f"\n{'='*78}\n  {yol.name}\n{'='*78}")

    # --- E18/35 UZUNLUK ---
    print("\n-- UZUNLUK --")
    dk = n / 163
    print(satir("Seslendirilen kelime", n, f"{HEDEF_MIN}-{HEDEF_MAX}",
                HEDEF_MIN <= n <= HEDEF_MAX))
    print(f"         | Tahmini sure (163 kel/dk){int(dk):>14} dk {int((dk%1)*60):02d} sn")

    print("\n-- PART DAGILIMI --")
    partlar = [b for b in bolumler if re.search(r"PRODUCT|PART", b["ad"], re.I)]
    for b in bolumler:
        k = len(b["kelimeler"])
        ad = b["ad"][:46]
        print(f"         | {ad:<46} {k:>6} kelime")
    if len(partlar) >= 4:
        dort = [len(b["kelimeler"]) for b in partlar[1:]]
        fark = (max(dort) - min(dort)) / max(dort) * 100
        print(satir("04-01 arasi en uzun/en kisa farki", f"%{fark:.1f}", "<=%5", fark <= 5))
        p05 = len(partlar[0]["kelimeler"])
        ort = sum(dort) / len(dort)
        kisalik = (ort - p05) / ort * 100
        print(satir("PART 05 kisaligi", f"%{kisalik:.1f}", "~%15", 10 <= kisalik <= 20))

    # --- E23 TTS ---
    print("\n-- TTS --")
    rakamlar = re.findall(r"\d", tum)
    print(satir("Rakam sayisi (0 olmali)", len(rakamlar), "0", not rakamlar))
    kisaltma = [k for k in ["bzw.", "z. B.", "ca.", "kW", "m²", "Nr."] if k in tum]
    print(satir("Kisaltma", ", ".join(kisaltma) or "yok", "yok", not kisaltma))
    allcaps = [w for w in tum_kelime if len(w) > 1 and w.isupper() and w.isalpha()]
    print(satir("Vurgu icin ALL CAPS kelime", len(allcaps), "0", not allcaps))

    # --- B5 YASAK KALIPLAR ---
    print("\n-- YASAK KALIPLAR --")
    bulunan = {k: say(tum, k) for k in YASAK_KALIPLAR if say(tum, k)}
    print(satir("Yasak kalip", bulunan or "yok", "yok", not bulunan))
    for k in TEK_PART_KALIP:
        adet = sum(1 for b in bolumler if say(b["metin"], k))
        print(satir(f"'{k}' kac partta", adet, "<=1", adet <= 1))

    # --- B6 KELIME TIKLERI ---
    print("\n-- KELIME TIKLERI (her biri <=3) --")
    for k in KELIME_TIKLERI + KOPRU_KALIPLARI:
        c = say(tum, k)
        if c:
            print(satir(k, c, "<=3", c <= 3))

    # --- C10 AI BAGLAC ---
    print("\n-- AI BAGLAC DOKUSU (her biri <=2) --")
    for k in AI_BAGLAC:
        c = say(tum, k)
        if c:
            print(satir(k, c, "<=2", c <= 2))

    # --- A2 YAZI DILI ---
    print("\n-- YAZI DILI / TEST DERGISI KELIMELERI --")
    yd = {k: say(tum, k) for k in YAZI_DILI if say(tum, k)}
    print(satir("Bulunan", yd or "yok", "yok", not yd))

    # --- F34 SAHTE DENEYIM ---
    print("\n-- SAHTE DENEYIM --")
    sd = {k: say(tum, k) for k in SAHTE_DENEYIM if say(tum, k)}
    print(satir("Bulunan", sd or "yok", "yok", not sd))

    # --- D17 MENSE ---
    cin = say(tum, "China") + say(tum, "chinesisch")
    print(satir("'China' gecisi", cin, "0 (genelleme olmamali)", cin == 0))

    # --- F29 SORU YOGUNLUGU ---
    print("\n-- SORU YOGUNLUGU (500 kelimede <=4) --")
    for b in partlar:
        k = len(b["kelimeler"])
        s = b["metin"].count("?")
        oran = s / k * 500 if k else 0
        print(satir(b["ad"][:42], f"{s} soru / {k} kel", f"{oran:.1f}/500", oran <= 4))

    # --- C13 KONUSMA DILI ---
    print("\n-- KONUSMA DILI (100 kelimede 1,5-3) --")
    kd = sum(len(re.findall(r, tum, re.IGNORECASE)) for r in KONUSMA_ISARETLERI)
    oran = kd / n * 100
    print(satir("Isaret sayisi", f"{kd} ({oran:.2f}/100)", "1,5-3", 1.5 <= oran <= 3))

    # --- C12 CUMLE UZUNLUGU ---
    print("\n-- CUMLE UZUNLUK DAGILIMI --")
    cumleler = [c for c in re.split(r"(?<=[.!?])\s+", tum) if c.strip()]
    uz = [len(re.findall(r"\b[\wÄÖÜäöüß'-]+\b", c)) for c in cumleler]
    kisa = sum(1 for u in uz if u <= 6)
    uzun = sum(1 for u in uz if u >= 20)
    print(f"         | {'Cumle sayisi':<42} {len(uz):>14}")
    print(f"         | {'En kisa / ortalama / en uzun':<42} "
          f"{min(uz)} / {sum(uz)/len(uz):.1f} / {max(uz):>3}")
    print(satir("1-6 kelimelik cumle", f"{kisa} (%{kisa/len(uz)*100:.0f})", "var olmali", kisa >= 5))
    print(satir("20+ kelimelik cumle", f"{uzun} (%{uzun/len(uz)*100:.0f})", "var olmali", uzun >= 5))

    # --- C9 PARAGRAF SONU VURUSU ---
    print("\n-- PARAGRAF --")
    paragraflar = [s for b in bolumler for s in b["metin"].split("\n") if s.strip()]
    kisa_son = 0
    for pg in paragraflar:
        c = [x for x in re.split(r"(?<=[.!?])\s+", pg.strip()) if x.strip()]
        if c and len(re.findall(r"\b[\wÄÖÜäöüß'-]+\b", c[-1])) <= 9:
            kisa_son += 1
    o = kisa_son / len(paragraflar) * 100
    print(satir("<=9 kelimeyle biten paragraf", f"%{o:.0f}", "<=%25", o <= 25))
    uzun_pg = [p for p in paragraflar
               if len(re.findall(r"\b[\wÄÖÜäöüß'-]+\b", p)) > 100]
    print(satir("100+ kelimelik paragraf", len(uzun_pg), "0", not uzun_pg))

    # --- B3 IC TEKRAR ---
    print("\n-- TEKRAR --")
    ic = {g: c for g, c in ngramlar(tum_kelime).items() if c > 1}
    print(satir("Tekrar eden 6-gram", len(ic), "az olmali", len(ic) <= 3))
    for g, c in list(ic.items())[:5]:
        print(f"         |   {c}x  \"{' '.join(g)}\"")

    # --- B4 TASINAN KALIP ---
    if a.karsilastir:
        print("\n-- ONCEKI SCRIPTLERLE CAKISMA (hedef 0) --")
        bu = set(ngramlar(tum_kelime))
        for onceki in sorted(Path(a.karsilastir).glob("*.txt")):
            if onceki.resolve() == yol.resolve():
                continue
            ok = bolumle(onceki.read_text(encoding="utf-8"))
            okel = [w for b in ok for w in b["kelimeler"]]
            ortak = bu & set(ngramlar(okel))
            print(satir(onceki.name, len(ortak), "0", not ortak))
            for g in list(ortak)[:3]:
                print(f"         |   \"{' '.join(g)}\"")

    # --- E16 TIRNAK ---
    duz = tum.count('"')
    print("\n-- BICIM --")
    print(satir("Duz tirnak (\") kullanimi", duz, "0, „...\" olmali", duz == 0))
    av = [k for k in AVUSTURYA_ISVICRE if say(tum, k)]
    print(satir("Avusturya/Isvicre kelimesi", av or "yok", "yok", not av))

    print()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
