"""09: demodan onaylanan parcalari partlara ekler: Amazon galerisi 3B, Amazon karti + buyutec, gercek urun sayfasi, ani yakinlasma.
Kullanici (2026-11-27): "part 5 amazon resimleri gecisi nerde, dosya gosterimi nerde, ani kuculup buyuyen gecis nerde".
son'dan SONRA calisir. ekle09.py <bolum>"""
import json, sys
from pathlib import Path
K = Path("video/09_jump_starter_en"); B = sys.argv[1]
DOK05 = ("DBPOWER 600A Peak 18000mAh Portable Car Jump Starter, 12V Battery Booster Pack with LED Light|Brand: DBPOWER;Battery Capacity: 18000 Milliamp Hours;"
         "Item Weight: 1.1 Pounds;Amperage: 600 Amps;Voltage: 12 Volts|3|600 Amps|600 A|NO CRANKING FIGURE ANYWHERE|Product information|urunsahne/part05.png|www.amazon.com|18,000+ ratings")
DOK05W = DOK05.replace("|3|600 Amps|600 A|NO CRANKING FIGURE ANYWHERE|", "|2|1.1 Pounds|1.1 lb|LIVES IN THE DOOR POCKET|")
GIRIS = ["zoom", "kucul", "yan", None]   # 3B panel (takas) artik yalniz Amazon resimlerinde (ikili); ayni giris arka arkaya gelmez
EK = {
"part03": {
  "ikili": {22: "urunsahne/amz_part03_0.png|urunsahne/amz_part04_1.png|NO ELECTRONICS VS. 10 PROTECTIONS|A DIFFERENT TOOL FOR A DIFFERENT HAND"},
  "amazonkart": {8:  "urunsahne/amz_part03_0.png|871|562|0.71|0.56|1,700 PEAK A|OFF LEAD ACID",
                 10: "urunsahne/amz_part03_0.png|871|562|0.62|0.78|#2 GAUGE|THICK COPPER CABLES",
                 16: "urunsahne/amz_part03_1.png|861|547|0.93|0.55|CLAMPS STAY LIVE|NO SPARK PROTECTION",
                 36: "urunsahne/amz_part03_0.png|871|562|0.8|0.25|NO COMPUTER|A GAUGE AND A SWITCH"},
  "galeri": {45: "NEXT · STANLEY J5C09|urunsahne/amz_part02_0.png;urunsahne/amz_part02_2.png;urunsahne/amz_part02_1.png"},
  "punch": {},
},
"part02": {
  "akis": {21: "572|555|0.65|0.58|1,000 PEAK|THE PAGE ALSO SAYS 500 INSTANT|0|urunsahne/amz_part02_2.png;urunsahne/amz_part02_0.png;urunsahne/amz_part02_1.png;urunsahne/amz_part05_2.png;urunsahne/amz_part04_0.png"},   # akis durur, biri one gelir, buyutec (partta BIR tane)
  "ikili": {24: "urunsahne/amz_part02_2.png|urunsahne/amz_part05_2.png|500 INSTANT VS. 3,000 PEAK|ONE PAGE PRINTS BOTH ENDS"},
  "galeri": {6: "STANLEY J5C09 · WHAT THE LISTING SAYS|urunsahne/amz_part02_2.png;urunsahne/amz_part02_0.png;urunsahne/amz_part02_1.png",
             45: "NEXT · NOCO GB40|urunsahne/amz_part01_0.png;urunsahne/amz_part01_2.png;urunsahne/amz_part01_1.png"},
  "amazonkart": {9:  "urunsahne/amz_part02_2.png|572|555|0.75|0.12|120 PSI|COMPRESSOR + ITS OWN HOSE",
                 30: "urunsahne/amz_part02_2.png|572|555|0.13|0.65|SOFT TYRE|THE PUMP IS ALREADY IN THE TRUNK",
                 42: "urunsahne/amz_part02_0.png|572|558|0.47|0.85|120 PSI · 12V · USB|ONE OBJECT INSTEAD OF THREE"},
  "punch": {},
},
"part01": {
  "akis": {24: "593|571|0.86|0.93|6.0 L / 3.0 L|BESTSELLER · STILL NO CRANKING FIGURE|1|urunsahne/amz_part01_0.png;urunsahne/amz_part01_2.png;urunsahne/amz_part01_1.png;urunsahne/amz_part04_0.png;urunsahne/amz_part02_2.png"},   # akis durur, biri one gelir, buyutec (partta BIR tane)
  "ikili": {13: "urunsahne/amz_part01_2.png|urunsahne/amz_part04_0.png|2,150 mAh VS. 8,000 mAh|SMALLEST BATTERY · HIGHEST PRICE"},
  "galeri": {6: "NOCO GB40 · WHAT THE LISTING SAYS|urunsahne/amz_part01_2.png;urunsahne/amz_part01_0.png;urunsahne/amz_part01_1.png",
             45: "ALL FIVE · ONE QUESTION|urunsahne/amz_part05_2.png;urunsahne/amz_part04_0.png;urunsahne/amz_part03_0.png;urunsahne/amz_part02_2.png;urunsahne/amz_part01_2.png"},
  "amazonkart": {18: "urunsahne/amz_part01_0.png|582|568|0.5|0.12|SPARK-PROOF|CLAMPS TOUCH · NOTHING HAPPENS",
                 30: "urunsahne/amz_part01_0.png|582|568|0.83|0.38|ULTRASAFE|THE CLAMPS JUST TOUCH",
                 36: "urunsahne/amz_part01_1.png|601|573|0.6|0.55|23 IN CABLES|EVERY PART ALREADY REVIEWED",
                 42: "urunsahne/amz_part01_2.png|593|571|0.25|0.93|20 STARTS|PER THE LISTING · ONE CHARGE"},
  "punch": {},
},
"final": {
  "akis": {6: "572|555|0.65|0.58|1,000 → 500|THE ONLY PUBLISHED RATIO · HALVE IT|2|urunsahne/amz_part05_2.png;urunsahne/amz_part04_0.png;urunsahne/amz_part02_2.png;urunsahne/amz_part03_0.png;urunsahne/amz_part01_2.png"},   # akis durur, biri one gelir, buyutec (partta BIR tane)
  "ikili": {9: "urunsahne/amz_part04_0.png|urunsahne/amz_part05_2.png|LITHIUM: READ THE mAh|8,000 · 18,000 · PRINTED ON THE CELL"},
  "galeri": {3: "THE FIVE · WHAT THE LISTINGS SAY|urunsahne/amz_part05_2.png;urunsahne/amz_part04_0.png;urunsahne/amz_part03_0.png;urunsahne/amz_part02_2.png;urunsahne/amz_part01_2.png"},
  "amazonkart": {6:  "urunsahne/amz_part02_2.png|572|555|0.65|0.58|1,000 → 500|THE ONLY PUBLISHED RATIO · HALVE IT",
                 12: "urunsahne/amz_part05_2.png|432|552|0.42|0.9|THE FRONT: 3,000 A|THE TABLE: 600 A · READ THE BORING ONE"},
  "punch": {},
},
"part04": {
  "ikili": {20: "urunsahne/amz_part04_2.png|urunsahne/amz_part01_2.png|THE SAME ENGINE LINE|ASTROAI 6 L · NOCO 6.0 L · 4× THE BATTERY"},
  "galeri": {9: "ASTROAI S8 · WHAT THE LISTING SAYS|urunsahne/amz_part04_0.png;urunsahne/amz_part04_1.png;urunsahne/amz_part04_2.png;urunsahne/amz_part04_3.png;urunsahne/amz_part04_4.png",
},
  "amazonkart": {7:  "urunsahne/amz_part04_2.png|440|551|0.82|0.60|6 L|THE ENGINE CHART · WHAT DOES IT MEASURE?",
                 13: "urunsahne/amz_part04_3.png|447|552|0.40|0.33|USB OUT · USB-C IN|NOTHING ELSE PRETENDING",
                 15: "urunsahne/amz_part04_0.png|441|557|0.27|0.885|1,500 A|PEAK · THE ONLY AMP NUMBER",
                 24: "urunsahne/amz_part04_0.png|441|557|0.73|0.885|6 L GAS|SAME LINE AS THE PRICIEST UNIT",
                 37: "urunsahne/amz_part04_0.png|441|557|0.52|0.885|LITHIUM|1–2 STARTS · NOT REPEAT CRANKING",
                 41: "urunsahne/amz_part04_1.png|430|543|0.5|0.12|10 PROTECTIONS|STILL NO CRANKING FIGURE",
                 45: "urunsahne/amz_part03_0.png|871|562|0.795|0.25|NEXT: 1,700 A|CLORE JNC660 · LEAD ACID"},
  "punch": {},
},
"part05": {
  "galeri": {3: "DBPOWER DJS90 · WHAT THE LISTING SAYS|urunsahne/amz_part05_2.png;urunsahne/amz_part05_0.png;urunsahne/amz_part05_1.png;urunsahne/amz_part05_3.png",
             39: "NEXT · ASTROAI S8|urunsahne/amz_part04_0.png;urunsahne/amz_part04_1.png;urunsahne/amz_part04_2.png;urunsahne/amz_part04_3.png;urunsahne/amz_part04_4.png"},
  "amazonkart": {6:  "urunsahne/amz_part05_2.png|432|552|0.42|0.9|3,000 A|DBPOWER · BOX FRONT · PEAK",
                 12: "urunsahne/amz_part05_1.png|431|547|0.56|0.45|3 LIGHT MODES|LIGHT · SOS · STROBE",
                 30: "urunsahne/amz_part05_2.png|432|552|0.68|0.9|8.0 L GAS|THE BOX CLAIM · ON 600 A",
                 36: "urunsahne/amz_part05_0.png|433|545|0.37|0.185|30 STARTS|ON A FULL CHARGE · PER THE LISTING"},
  "dokuman": {18: DOK05, 24: DOK05W},
  "punch": {},   # 5, 19, 28, 32 kaldirildi: yakinlasma ekrandaki yaziyi kadrajdan tasiriyordu
},
}
pj = K / "uretim" / "plan.json"; d = json.loads(pj.read_text(encoding="utf-8"))
w = json.loads((K / "uretim" / "zaman" / f"{B}_kelime.json").read_text(encoding="utf-8"))
b = [x for x in d["bolumler"] if (x["tur"] == "final" if B == "final" else (x["tur"] == "part" and f"part{x.get('no')}" == B))][0]
E = EK.get(B, {}); n = 0
for tip in ("galeri", "amazonkart", "dokuman", "ikili", "akis"):
    for i, metin in E.get(tip, {}).items():
        p = b["planlar"][i - 1]; L = p["bit"] - p["bas"]
        p["vurgu"] = [{"tip": tip, "noktalar": [[50.0, 50.0]], "metin": metin, "bas": 0.0, "sure": round(L, 2)}]
        p["yazi"] = None; n += 1
        if p.get("klipTuru") == "urunsahne":   # alttaki urun sahnesi gecis aninda gorunuyordu: kaldirilir
            p["urunSahne"] = None; p["klipTuru"] = None
for i, k in E.get("klip", {}).items():
    p = b["planlar"][i - 1]
    p.update({"klip": f"{B}/{k}.mp4", "klipTuru": "klip", "urunSahne": None, "efekt": None, "onKlip": None, "yazi": None, "vurgu": []})
sayac = 0
for i, p in enumerate(b["planlar"], 1):        # ust sahne (galeri/kart/sayfa) olan planda punch olmaz
    if any(v["tip"] in ("galeri", "amazonkart", "dokuman", "ikili", "akis") for v in p.get("vurgu", [])): p.pop("punch", None)
    # yan akis (yapisik itme) her 4 planda bir kalir: (i-1) % 4 == 2 -> giris yok (kullanici: "yan akis nerde")
    p.pop("giris", None)
    if i >= 2 and (i - 1) % 4 != 2:            # yan akis olmayan planlarda girisler sirayla (sayac yalniz bunlari sayar)
        p["giris"] = GIRIS[sayac % len(GIRIS)]; sayac += 1
    if p.get("giris") is None: p.pop("giris", None)
for p in b["planlar"]:                          # yazi gorunurken yakinlasma yaziyi kadrajdan tasiriyor: o punch silinir
    y = p.get("yazi") or {}
    if p.get("punch") is not None and y and p["punch"] > (y.get("bas") or 0) - 3.0: p.pop("punch", None)   # punch ~2,5 sn surer
for i, kel in E.get("punch", {}).items():
    p = b["planlar"][i - 1]; t0, t1 = p["bas"] - b["bas"], p["bit"] - b["bas"]
    hit = next((x for x in w if t0 - 0.3 <= x["bas"] < t1 and kel.lower() in x["k"].lower()), None)
    p["punch"] = round(max(0.1, (hit["bas"] - t0) if hit else 0.4), 2); n += 1
    if not hit: print(f"  ! punch {i}: '{kel}' bulunamadi")
# abone / alt bant ust sahnelerin (galeri/kart/sayfa) ustune binmesin (part04: abone dugmesi urun sayfasina bindi)
ust = sorted((p["bas"], p["bit"]) for p in b["planlar"] if any(v["tip"] in ("galeri", "amazonkart", "dokuman", "ikili", "akis") for v in p.get("vurgu", [])))
for k in b["katmanlar"]:
    if k["tip"] not in ("abone", "altbant"): continue
    for _ in range(6):
        cak = next(((s0, e0) for s0, e0 in ust if s0 < k["bas"] + k["sure"] and e0 > k["bas"]), None)
        if not cak: break
        k["bas"] = round(cak[1] + 0.3, 2)
pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"  {B}: {n} ekleme (galeri/kart/sayfa/yakinlasma)")
