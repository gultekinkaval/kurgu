"""Yeni cagri ailesini GERCEK kurgu yolundan (plan.json) dener."""
import json
import shutil
from pathlib import Path

PUB = Path(r"C:\Users\MSİ\Desktop\kurgu\animasyon\public")
ef = PUB / "efekt" / "cesit"
ef.mkdir(parents=True, exist_ok=True)
shutil.copy2(PUB / "deneme" / "arka_taban.mp4", ef / "p01.mp4")

SURE = 4.0
# (tip, noktalar, metin, renk)
ISLER = [
    ("cagri", [[26, 42], [12, 20]], "2000|WATT|HEIZLEISTUNG", "amber"),
    ("kota", [[42.5, 20], [61.6, 20]], "53|CM|-70", "cam"),
    ("cubuk", [[9, 76]], "2000|WATT|HEIZLEISTUNG|0.78", "amber"),
    ("detay", [[52, 39], [6, 14]], "BEDIENFELD|2.8", "amber"),
    ("karsilastirma", [[8, 62]],
     "GLOW FIRE|2000|KLARSTEIN|1200|WATT", "amber"),
    ("liste", [[8, 26]],
     "ECHTER WASSERDAMPF|APP STEUERUNG|MASSIVHOLZ", "cam"),
    ("sure", [[22, 48]], "10|MIN|AUFHEIZZEIT|0.8", "cam"),
    ("uyari", [[8, 78]], "NICHT FUER BADEZIMMER", "kirmizi"),
    ("puan", [[9, 30]], "4.6|5|KUNDENBEWERTUNG", "amber"),
    ("nisan", [[26, 44]], "THERMOSTAT", "cam"),
]

planlar = []
for i, (tip, n, metin, renk) in enumerate(ISLER):
    planlar.append({
        "gorsel": "p01.png", "efekt": "cesit/p01.mp4",
        "onKlip": None, "klip": None, "klipTuru": None,
        "bas": round(i * SURE, 2), "bit": round((i + 1) * SURE, 2),
        "kamera": "yanlamasina", "derinlik": 1.0,
        "yazi": None,
        "vurgu": [{"tip": tip, "noktalar": n, "metin": metin,
                   "renk": renk, "bas": 0.2, "sure": SURE - 0.4}],
    })

plan = {
    "video": {"ad": "yeni", "fps": 25, "en": 1920, "boy": 1080,
              "sure": len(ISLER) * SURE},
    "bolumler": [{
        "tur": "part", "no": "01", "urun": "Deneme", "rol": "YENI",
        "etiket": [], "katmanlar": [],
        "bas": 0.0, "bit": len(ISLER) * SURE, "planlar": planlar,
    }],
}
(PUB / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2),
                               encoding="utf-8")
for i, (tip, *_) in enumerate(ISLER):
    print(f"  {tip:<7} kare {int((i * SURE + SURE * 0.72) * 25)}")
