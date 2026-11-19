"""promptlar/<bolum>.txt icindeki 'vurgu:' satirlarini toptan degistirir.

KURAL: AYNI HAREKET HER KAREDE OLMAZ. Bir planda halka varsa digerinde
tarama, otekinde damga olur. Yuvarlak (kontur/odak/halka/nabiz) butun
karelere konunca video tekduze goruntuye donuyor.

Bu yuzden plan basina TEK vurgu ve her tip bir kez (olcuT iki kez:
iki ayri olcum sahnesi var).

NOT: Bu dosyayi PowerShell'in Set-Content'iyle duzenleme; Turkce ve
Almanca harfleri bozuyor.

Kullanim: vurgu_degistir.py <prompt_dosyasi>
"""

import re
import sys
from pathlib import Path

YENI = {
    1:  ["tarama @maschine | -"],              # tarayan cizgi
    2:  ["olcuT @sira | -"],                   # teknik olcu
    3:  ["damga @kraft | KEINE KRAFT"],        # muhur
    4:  ["akis @cubuk | -"],                   # akan ok
    5:  ["tik @versand | -"],                  # onay
    6:  ["unlem @zuviel | -"],                 # uyari
    7:  ["gosterge @amper | 70"],              # kadran
    8:  ["odak @stamm | -"],                   # odak lekesi
    9:  ["kontur @schwer | -"],                # kesik kontur
    10: ["halka @gewinner | -"],               # halka
    11: ["kor @korb | -"],                     # sicak kor
    12: ["nabiz @messen | -"],                 # yayilan nabiz
    13: ["olcuT @messen | -"],                 # teknik olcu (2. olcum)
    14: ["soru @frage | -"],                   # soru isareti
    15: ["sis @ende | -"],                     # kapanis isik huzmesi
}

BASLIK = re.compile(r"^#\s*-+\s*(\d+)\s+[RF]\s*$")


def main() -> int:
    yol = Path(sys.argv[1])
    satirlar = yol.read_text(encoding="utf-8").splitlines()
    temiz = [s for s in satirlar if not s.startswith("vurgu:")]
    cikti, simdiki, degisen = [], None, 0
    for s in temiz:
        m = BASLIK.match(s.strip())
        if m:
            simdiki = int(m.group(1))
        cikti.append(s)
        if s.startswith("yazi:") and simdiki in YENI:
            for v in YENI[simdiki]:
                cikti.append(f"vurgu: {v}")
                degisen += 1
    yol.write_text("\n".join(cikti) + "\n", encoding="utf-8")
    print(f"{degisen} vurgu satiri yazildi")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
