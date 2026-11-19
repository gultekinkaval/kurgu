"""
Montaj hattinin ortak parcalari: script ayristirma, zaman damgasi,
cumle arama.
"""

import json
import re
import unicodedata
from dataclasses import dataclass, field, asdict
from pathlib import Path
from typing import Optional

ZAMAN_SATIRI = re.compile(r"^\s*\[(\d{2}):(\d{2})\s*[–-]\s*(\d{2}):(\d{2})\]\s*(.*)$")
SOL_ALT = re.compile(r"^\s*Sol Alt\s*\([^)]*\)\s*:\s*(.+)$")
SAG_KUTU = re.compile(r"^\s*Sağ Kutu\b")
MADDE = re.compile(r"^\s*\*\s*(.+)$")
ETIKET = re.compile(r"\[[^\]]{1,40}\]")

# "05 | Scheppach HL460 — BUDGET"
# Ayrac yalniz uzun tire; duz tire urun adinda gecebiliyor (AL-KO gibi).
BASLIK = re.compile(r"^\s*(\d{2})\s*\|\s*(.+?)\s*[—–]\s*([^|]+?)\s*$")


@dataclass
class Bolum:
    tur: str                      # hook / imza / part / final / logo
    ad: str
    no: Optional[str] = None
    urun: Optional[str] = None
    rol: Optional[str] = None
    metin: str = ""
    etiket: list = field(default_factory=list)
    bas: float = 0.0
    bit: float = 0.0


def temizle(s: str) -> str:
    """Cumle aramak icin sadelestirir: kucuk harf, noktalama yok."""
    s = unicodedata.normalize("NFKD", s.lower())
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def script_ayristir(yol: Path) -> list[Bolum]:
    """Script dosyasini bolumlere ayirir; her bolumun seslendirilecek
    metnini, sol alt basligini ve sag kutu maddelerini cikarir."""
    bolumler: list[Bolum] = []
    simdiki: Optional[Bolum] = None
    kutuda = False

    for satir in yol.read_text(encoding="utf-8-sig").splitlines():
        z = ZAMAN_SATIRI.match(satir)
        if z:
            ad = z.group(5).strip() or "BOLUM"
            tur = "part"
            u = ad.upper()
            if "HOOK" in u:
                tur = "hook"
            elif "İMZA" in u or "IMZA" in u:
                tur = "imza"
            elif "FINAL" in u or "FİNAL" in u:
                tur = "final"
            elif "LOGO" in u or "INTRO" in u:
                tur = "intro"
            # Zaman damgasi bas/bit'e yazilir. Kesin sure seslendirmeden
            # cikar, ama prompt taslagi metin.txt gelir gelmez, ses
            # beklemeden uretilebilsin diye kaba sure burada duruyor.
            simdiki = Bolum(
                tur=tur, ad=ad,
                bas=int(z.group(1)) * 60 + int(z.group(2)),
                bit=int(z.group(3)) * 60 + int(z.group(4)),
            )
            bolumler.append(simdiki)
            kutuda = False
            continue

        if simdiki is None:
            continue

        sa = SOL_ALT.match(satir)
        if sa:
            b = BASLIK.match(sa.group(1))
            if b:
                simdiki.no, simdiki.urun, simdiki.rol = (
                    b.group(1), b.group(2).strip(), b.group(3).strip()
                )
            kutuda = False
            continue

        if SAG_KUTU.match(satir):
            kutuda = True
            continue

        m = MADDE.match(satir)
        if m:
            if kutuda:
                simdiki.etiket.append("* " + m.group(1).strip())
            continue

        if satir.strip():
            kutuda = False
            simdiki.metin += satir.strip() + "\n"

    for b in bolumler:
        b.metin = ETIKET.sub("", b.metin).strip()

    return [b for b in bolumler if b.metin or b.etiket]


# --------------------------------------------------------------------
#  Zaman damgalari
# --------------------------------------------------------------------

@dataclass
class Parca:
    """Seslendirmenin bir bolumu: metin ve kacinci saniyede oldugu."""
    metin: str
    bas: float
    bit: float


def srt_oku(yol: Path) -> list[Parca]:
    ham = yol.read_text(encoding="utf-8-sig")
    parcalar = []
    for blok in re.split(r"\r?\n\r?\n", ham):
        satirlar = [s for s in blok.splitlines() if s.strip()]
        if len(satirlar) < 3:
            continue
        z = re.search(
            r"(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})",
            satirlar[1],
        )
        if not z:
            continue
        g = [int(x) for x in z.groups()]
        bas = g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000
        bit = g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000
        parcalar.append(Parca(" ".join(satirlar[2:]), bas, bit))
    return parcalar


def cumle_bul(parcalar: list[Parca], alinti: str, kaydir: float = 0.0):
    """Alintinin gectigi parcayi bulur, baslangic saniyesini dondurur.
    Birebir eslesme aranmaz; en cok ortak kelimeye sahip parca secilir."""
    hedef = temizle(alinti).split()
    if not hedef:
        return None
    en_iyi, en_puan = None, 0.0
    for p in parcalar:
        kel = temizle(p.metin).split()
        if not kel:
            continue
        ortak = sum(1 for k in hedef if k in kel)
        puan = ortak / len(hedef)
        if puan > en_puan:
            en_puan, en_iyi = puan, p
    if en_iyi is None or en_puan < 0.45:
        return None
    return en_iyi.bas + kaydir


def plan_yaz(yol: Path, plan: dict) -> None:
    yol.parent.mkdir(parents=True, exist_ok=True)
    yol.write_text(
        json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def plan_oku(yol: Path) -> dict:
    return json.loads(yol.read_text(encoding="utf-8-sig"))
