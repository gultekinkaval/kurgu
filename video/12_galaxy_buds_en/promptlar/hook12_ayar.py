"""12 hook: plan_kur sonrasi elle oturtma (plan.json yeniden kurulursa tekrar calistir).
f01 0-8,7 sn ('it's grayed out' 8,14'te biter, 'Or it isn't' 8,46'da baslar); f02 8,3-hook sonu.
Iki Flow 7,93 -> 8,73 sn'ye yavaslatildi (klip_bol --tek --sure 8.73), kullanici: 1,5 sn icin resim yok."""
import json
from pathlib import Path

K = Path(__file__).resolve().parent.parent
p = K / "uretim" / "plan.json"
d = json.loads(p.read_text(encoding="utf-8"))
h = [b for b in d["bolumler"] if b["tur"] == "hook"][0]
KES = 8.7
p1, p2 = h["planlar"]
p1["bas"], p1["bit"] = 0.0, KES
p2["bas"], p2["bit"] = KES, h["bit"]
p.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"hook: f01 0-{KES}, f02 {KES}-{h['bit']}")

# Yazi zamanlari (montaj yazi/senkron SONRASI): "greyed" 7,76'da -> GRAYED OUT? 7,3'te girer (plan 8,7'de biter, 1,4 sn okunur);
# "fakes" 12,36'da -> NOT FAKES 12,36'da.
import sys
if "--yazi" in sys.argv:
    d = json.loads(p.read_text(encoding="utf-8"))
    h = [b for b in d["bolumler"] if b["tur"] == "hook"][0]
    h["planlar"][0]["yazi"]["bas"] = 7.3
    h["planlar"][1]["yazi"]["bas"] = round(12.36 - KES, 2)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print("hook yazi: GRAYED OUT? 7.3, NOT FAKES 12.36")
