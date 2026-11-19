"""
Kisa deneme plani ureticisi.

KURAL: Bir planda en fazla IKI yazi bulunur.
  1) Sahne yazisi — plan boyunca durur, okunacak kadar zaman tanir
  2) Tek bir etiketli vurgu — ortada girer, cikar

Geri kalan hareket YAZISIZ olur (ok, isi). Boylece ekranda surekli
hareket vardir ama goz tek seferde en fazla iki yazi okur.

Yerlesim catismasi: sol alt baslik, sag alt teknik etiket kullanir.
Bu yuzden sahne yazisi sol uste, vurgu etiketi sag uste konur.

Kullanim:
    deneme_plani.py <video_klasoru> [sure_sn]
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import plan_yaz  # noqa: E402

PLAN_SURE = 5.0
VURGU_BAS = 1.7          # etiketli vurgu kacinci saniyede girer
VURGU_SURE = 3.0         # ne kadar durur (okunacak kadar)

# (gorsel, kamera, sahne yazisi, hareket, yazisiz hareket, etiketli vurgu)
#
# OLCEK: yazisiz hareket kadrajda buyuk yer kaplar (kalin ok, isik sisi,
# kor kutlesi). Ince cizgi yok. Yazi yalniz etiketli vurguda bulunur.
SAHNELER = [
    # Kalin camgobegi ok: kadrajin sol altindan urune dogru kivrilir
    ("p02.png", "iceri", "Vier Tonnen Spaltkraft", "sirali",
     {"tip": "akis", "noktalar": [[2, 95], [14, 84], [27, 73], [40, 66]],
      "metin": "", "bas": 0.3, "sure": 4.4},
     {"tip": "halka", "noktalar": [[30, 70], [60, 32]], "metin": "fünfzehnhundert Watt"}),

    # Kalin kehribar ok: makinenin kirisi boyunca yukari, yarma kamasina
    ("p06.png", "disari", "Stufenlos einstellbar", "dalga",
     {"tip": "akis", "noktalar": [[42, 96], [36, 74], [29, 48]],
      "metin": "", "bas": 0.3, "sure": 4.4, "renk": "rgba(255,178,96,0.98)"},
     {"tip": "olcu", "noktalar": [[4, 40], [26, 40]], "metin": "siebenunddreißig Zentimeter"}),

    # Kor kutlesi: MOTORUN arkasinda yanan guc merkezi (gri silindir)
    ("p12.png", "yanlamasina", "Keine Lithium-Batterie", "nefes",
     {"tip": "kor", "noktalar": [[34, 61]], "metin": "", "bas": 0.3, "sure": 4.4},
     {"tip": "carpi", "noktalar": [[80, 24]], "metin": ""}),

    # Isik sisi: urunun SAGINDAKI bos alanda akar, urunu kapatmaz
    ("p18.png", "yukari", "Zwei-Hand-Bedienung", "sirali",
     {"tip": "sis", "noktalar": [[76, 82], [88, 75], [100, 68]],
      "metin": "", "bas": 0.3, "sure": 4.4},
     {"tip": "halka", "noktalar": [[49, 46], [22, 26]], "metin": "Schutzkäfig"}),

    # Elektrik: kadraj disindaki prizden motorun salter kutusuna
    ("p02.png", "disari", "Läuft an jeder Steckdose", "dalga",
     {"tip": "elektrik", "noktalar": [[1, 90], [42, 65]], "metin": "",
      "bas": 0.3, "sure": 4.4},
     {"tip": "tik", "noktalar": [[80, 24]], "metin": ""}),

    # Ses dalgasi: makine govdesinden yayilir
    ("p06.png", "iceri", "Hundert Scheite?", "nefes",
     {"tip": "ses", "noktalar": [[20, 78]], "metin": "", "bas": 0.3, "sure": 4.4},
     {"tip": "unlem", "noktalar": [[80, 24]], "metin": ""}),
]


def main() -> int:
    if len(sys.argv) < 2:
        print("kullanim: deneme_plani.py <video_klasoru> [sure_sn]")
        return 1
    k = Path(sys.argv[1])
    hedefSure = float(sys.argv[2]) if len(sys.argv) > 2 else 30.0
    adet = int(round(hedefSure / PLAN_SURE))

    planlar = []
    for i in range(adet):
        g, kam, yazi, hrk, sessiz, etiketli = SAHNELER[i % len(SAHNELER)]
        vur = [dict(sessiz)]
        e = dict(etiketli)
        e["bas"], e["sure"] = VURGU_BAS, VURGU_SURE
        vur.append(e)
        bas = i * PLAN_SURE
        planlar.append({
            "gorsel": g, "klip": None,
            "bas": round(bas, 2), "bit": round(bas + PLAN_SURE, 2),
            "kamera": kam, "derinlik": 1.0,
            "yazi": {"metin": yazi, "hareket": hrk, "yer": "solUst"},
            "vurgu": vur,
        })

    sure = adet * PLAN_SURE
    plan = {
        "video": {"ad": k.name, "fps": 25, "en": 1920, "boy": 1080, "sure": sure},
        "bolumler": [{
            "tur": "part", "ad": "DENEME", "no": "05",
            "urun": "Scheppach HL460", "rol": "BUDGET",
            "bas": 0.0, "bit": sure,
            "ses": "uretim/ses/part05.mp3",
            "etiket": [
                "* 4 t Spaltkraft · liegend",
                "* 1.500 W · 230 V",
                "* Holz bis 37 cm · Ø 5–25 cm",
                "* Hub stufenlos einstellbar",
                "* Zwei-Hand-Bedienung + Schutzkäfig",
                "* 49 kg · Transporträder",
            ],
            "planlar": planlar,
            "katmanlar": [
                {"tip": "baslik", "bas": 0.0, "sure": 10.5},
                {"tip": "etiket", "bas": 11.5, "sure": max(6.0, sure - 12.5)},
            ],
        }],
        "muzik": {"dosya": None, "yukselmeler": []},
    }

    plan_yaz(k / "uretim" / "plan.json", plan)
    print(f"{adet} plan x {PLAN_SURE} sn = {sure:.0f} sn")
    print("plan basina: 1 sahne yazisi (sol ust) + 1 etiketli vurgu (sag ust) "
          "+ 1 yazisiz hareket")
    for p in planlar:
        et = [v["metin"] for v in p["vurgu"] if v["metin"]]
        print(f"  {p['bas']:>5.1f}  {p['gorsel']:<9} {p['kamera']:<13} "
              f"\"{p['yazi']['metin'][:26]}\" + \"{et[0][:24] if et else '-'}\"")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
