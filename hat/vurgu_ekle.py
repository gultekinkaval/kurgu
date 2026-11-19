"""promptlar/<bolum>.txt dosyasina 'vurgu:' satirlarini ekler.

Vurgunun TIPI ve ETIKETI promptta durur, KOORDINATI hedefler/ dosyasinda:
ikisi ayri cunku tip metinle birlikte yazilirken karar verilir, koordinat
ise resim uretildikten sonra izgaraya bakilarak olculur.

Kullanim:
    vurgu_ekle.py <prompt_dosyasi>
Liste asagida; ayni plan icin satir zaten varsa dokunmaz.
"""

import re
import sys
from pathlib import Path

# plan no -> "tip @hedef | etiket"   ('-' etiketsiz demek
VURGULAR = {
    1:  "halka @govde | der Bestseller",
    2:  "olcu @boy | nicht der groesste",
    3:  "halka @tablet | 759 Bewertungen",
    6:  "halka @govde | Platz elf",
    7:  "sis @belge | -",
    9:  "olcu @kiris | 7 Tonnen",
    10: "kor @motor | 2.200 Watt",
    11: "olcu @odun | bis 52 cm",
    13: "akis @piston | -",
    14: "halka @hubayar | stufenlos",
    15: "tik @kollar | Zwei-Hand",
    17: "unlem @govde | 63 kg",
    18: "olcu @karsilastirma | liegend / stehend",
    19: "tik @kama | Vorlauf",
    21: "halka @saat | 11,7 s",
    22: "unlem @govde | kein Rekord",
    23: "akis @kablo | -",
    25: "halka @kablo | genug Reserve",
    26: "tik @yigin | jeden Tag",
    27: "olcu @metre | 1,15 m",
    29: "olcu @govde | 1,15 m",
    30: "unlem @kutuk | ueber 25 cm",
    31: "unlem @budak | Knoten",
    33: "halka @sehpa | stabile Unterlage",
    34: "olcu @karsilastirma | AL-KO",
    35: "kor @sepet | -",
    37: "unlem @koli | nur ein Buchstabe",
    38: "halka @govde | erst messen",
}

BASLIK = re.compile(r"^#\s*-+\s*(\d+)\s+[RF]\s*$")


def main() -> int:
    yol = Path(sys.argv[1])
    satirlar = yol.read_text(encoding="utf-8").splitlines()
    cikti: list[str] = []
    simdiki = None
    eklendi = 0
    for s in satirlar:
        m = BASLIK.match(s.strip())
        if m:
            simdiki = int(m.group(1))
        cikti.append(s)
        # 'yazi:' satirindan hemen sonra vurgu satirini koy
        if simdiki and s.startswith("yazi:") and simdiki in VURGULAR:
            if not any(x.startswith("vurgu:") for x in satirlar[satirlar.index(s):][:3]):
                cikti.append(f"vurgu: {VURGULAR[simdiki]}")
                eklendi += 1
    yol.write_text("\n".join(cikti) + "\n", encoding="utf-8")
    print(f"{eklendi} vurgu satiri eklendi: {yol.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
