"""09 Jump Starter (EN), 08 sablonundan: bir partin animasyon/urun sahnesi/urun adi kurulumu.
Kullanim: bolum_kur08.py <bolum> hazirla   (promptlara vurgu+anlatim yazar)
          bolum_kur08.py <bolum> sonra     (plan_kur sonrasi: urun sahnesi, urun adi, hook zamani)
"""
import json, re, sys
from pathlib import Path
import numpy as np, cv2
K = Path("video/09_jump_starter_en")
B, ADIM = sys.argv[1], sys.argv[2]

# vurgu: slot -> (tip, parca, anlatim, (genislik%, yukseklik%))
CFG = {
"final": {
  "urun": "part01", "oran": 908/570, "ad": "",
  "nokta": {"huzme": [0.42, 0.20]},
  "vurgu": {
    4:  ("egik", "LEAD ACID · THE ONLY PUBLISHED RATIO|STANLEY PEAK:1000:A;STANLEY INSTANT:500:A:*", "On lead acid"),
    10: ("egik", "LITHIUM · RANK BY CAPACITY|DBPOWER DJS90:18000:mAh;ASTROAI S8:8000:mAh;NOCO GB40:2150:mAh", "Rank these five"),
    13: ("karar", "How to read any box|Lead acid box?:Halve the peak:kutu;Lithium pack?:Read the mAh:simsek;Never done it?:Spark-proof:araba", "The front is marketing"),
  },
  "sahne": {
    3:  {"efekt": "hud", "urun_kod": "part02", "cagrilar": [{"metin": "500 INSTANT", "alt": "THE ONLY WORKING NUMBER PRINTED", "nokta": [0.5, 0.4]}]},
    6:  {"efekt": "enerji", "urun_kod": "part03", "etiket": {"metin": "LEAD ACID: ÷ 2", "alt": "PEAK ONLY? HALVE IT"}},
    9:  {"efekt": "enerji", "urun_kod": "part04", "etiket": {"metin": "mAh", "alt": "PRINTED ON THE CELL · NOBODY INFLATES IT"}},
    12: {"efekt": "hud", "urun_kod": "part05", "cagrilar": [{"metin": "3,000 A", "alt": "THE FRONT: MARKETING", "nokta": [0.5, 0.3]}, {"metin": "600 A", "alt": "THE TABLE: ENGINEERING", "nokta": [0.45, 0.72]}]},
    15: {"efekt": "enerji", "urun_kod": "part01", "etiket": {"metin": "ALL 5 LINKED BELOW", "alt": "CHECK CURRENT PRICES THERE"}},
    18: {"efekt": "enerji", "urun_kod": "part05_dik", "etiket": {"metin": "GO START YOUR CAR", "alt": "READ THE BORING ONE"}},
  },
  "yazisiz_klip": [],
},
"part01": {
  "urun": "part01", "oran": 908/570, "ad": "NOCO Boost Plus GB40",
  "nokta": {"huzme": [0.42, 0.20]},
  "vurgu": {
    7:  ("gewicht", "1089||0|SMALL · LIGHT · PRICIEST", "The specs"),
    10: ("bewertung", "130000|130000|0|NEAR THE TOP OF THE CATEGORY", "And over"),
    11: ("egik", "THE SMALLEST BATTERY HERE|DBPOWER:18000:mAh;ASTROAI:8000:mAh;NOCO GB40:2150:mAh:*", "A quarter of the"),
    20: ("dokuman", "NOCO Boost Plus GB40 1000A UltraSafe Car Battery Jump Starter, 12V Jump Starter Battery Pack|Brand: NOCO;Battery Capacity: 2150 Milliamp Hours;Peak Current: 1000 Amps;Cranking Amps: 1000 Amps;Item Weight: 2.4 Pounds|3|1000 Amps|1,000 = 1,000|ONE NUMBER IN TWO BOXES|Product information|urunsahne/part01.png|www.amazon.com|130,000+ ratings", "Check the spec fields"),
  },
  "sahne": {
    6:  {"efekt": "hud", "cagrilar": [{"metin": "2,150 mAh", "alt": "SMALLEST BATTERY HERE", "nokta": [0.5, 0.3]}, {"metin": "2.4 lb", "alt": "IN A BAG, IN THE TRUNK", "nokta": [0.45, 0.72]}]},
    12: {"efekt": "enerji", "etiket": {"metin": "2–3 COLD STARTS", "alt": "THEN BACK ON THE CHARGER"}},
    18: {"efekt": "enerji", "etiket": {"metin": "SPARK-PROOF", "alt": "CLAMPS TOUCH · NOTHING HAPPENS"}},
    21: {"efekt": "hud", "cagrilar": [{"metin": "1,000 / 1,000", "alt": "PEAK SLOT = CRANKING SLOT", "nokta": [0.5, 0.4]}]},
    24: {"efekt": "enerji", "etiket": {"metin": "BESTSELLER", "alt": "STILL NOTHING ABOUT CRANKING"}},
    27: {"efekt": "huzme", "etiket": {"metin": "DARK · RAIN · GRAVEL", "alt": "THE MOMENT IT'S BUILT FOR"}},
    30: {"efekt": "hud", "cagrilar": [{"metin": "NO SPARKS", "alt": "THE CLAMPS JUST TOUCH", "nokta": [0.5, 0.4]}]},
    33: {"efekt": "enerji", "etiket": {"metin": "MISTAKES MADE BORING", "alt": "THAT'S WHAT YOU PAY FOR"}},
    36: {"efekt": "hud", "cagrilar": [{"metin": "130,000+", "alt": "EVERY FAILURE ALREADY WRITTEN DOWN", "nokta": [0.5, 0.4]}]},
    39: {"efekt": "enerji", "etiket": {"metin": "MOST OF US", "alt": "ONCE A YEAR · IN THE DARK · IN A HURRY"}},
    42: {"efekt": "hud", "cagrilar": [{"metin": "WRONG FOR", "alt": "BIG ENGINE · DAILY GARAGE · TIGHT BUDGET", "nokta": [0.5, 0.4]}]},
    45: {"efekt": "hud", "cagrilar": [{"metin": "STILL IN THE BOX?", "alt": "TELL US IN THE COMMENTS", "nokta": [0.5, 0.4]}]},
  },
  "yazisiz_klip": [3, 9, 15],
},
"part02": {
  "urun": "part02", "oran": 521/555, "ad": "Stanley J5C09",
  "nokta": {},
  "vurgu": {
    11: ("bewertung", "16000|16000|4.3|LOWEST RATING HERE · NOT BURYING IT", "Sitting at"),
    14: ("dokuman", "STANLEY J5C09 Portable Power Station Jump Starter: 1000 Peak/500 Instant Amps, 120 PSI Air Compressor|Brand: STANLEY;Peak Amps: 1000 Amps;Instant Amps: 500 Amps;Air Compressor: 120 PSI;Item Weight: 17.2 Pounds|2|500 Amps|500 A|THE ONLY PAGE THAT PRINTS IT|Product information|urunsahne/part02.png|www.amazon.com|16,000+ ratings", "Now, 500 instant"),
    19: ("egik", "PEAK VS. INSTANT · HALF|PEAK:1000:A;INSTANT:500:A:*", "And look at the ratio"),
    38: ("ladestand", "75|TOP UP EVERY 30 DAYS", "Condition"),
  },
  "sahne": {
    6:  {"efekt": "hud", "cagrilar": [{"metin": "2 AMP NUMBERS", "alt": "THE ONLY BOX OF THE FIVE", "nokta": [0.5, 0.4]}]},
    9:  {"efekt": "hud", "cagrilar": [{"metin": "120 PSI", "alt": "COMPRESSOR + ITS OWN HOSE", "nokta": [0.5, 0.3]}, {"metin": "500 A", "alt": "INSTANT AMPS", "nokta": [0.45, 0.72]}]},
    12: {"efekt": "enerji", "etiket": {"metin": "4.3 ★", "alt": "LOWEST RATING HERE"}},
    15: {"efekt": "enerji", "etiket": {"metin": "500 INSTANT AMPS", "alt": "WHEN YOU ACTUALLY TURN THE KEY"}},
    21: {"efekt": "enerji", "etiket": {"metin": "÷ 2", "alt": "ONE DATA POINT · ONE MAKER"}},
    24: {"efekt": "hud", "cagrilar": [{"metin": "1 > 0", "alt": "THE ONLY DATA POINT WE GOT", "nokta": [0.5, 0.4]}]},
    27: {"efekt": "enerji", "etiket": {"metin": "THE HONEST NUMBER", "alt": "SOMEBODY ARGUED FOR IT AND WON"}},
    30: {"efekt": "enerji", "etiket": {"metin": "SOFT TYRE", "alt": "THE PUMP IS ALREADY IN YOUR TRUNK"}},
    36: {"efekt": "hud", "cagrilar": [{"metin": "500 INSTANT", "alt": "THE KEY TO THE OTHER 4 PAGES", "nokta": [0.5, 0.4]}]},
    39: {"efekt": "enerji", "etiket": {"metin": "EVERY 30 DAYS", "alt": "TOP IT UP OR FIND IT DEAD"}},
    42: {"efekt": "hud", "cagrilar": [{"metin": "1 INSTEAD OF 3", "alt": "JUMP · PUMP · LIGHT", "nokta": [0.5, 0.4]}]},
    45: {"efekt": "enerji", "etiket": {"metin": "17.2 lb", "alt": "KEEP IT NEAR AN OUTLET"}},
  },
  "yazisiz_klip": [],
},
"part03": {
  "urun": "part03", "oran": 519/554, "ad": "Clore JNC660",
  "nokta": {},
  "vurgu": {
    11: ("gewicht", "8165||0|THE HEAVIEST DEVICE HERE", "Thick enough that"),
    19: ("egik", "SAME KIND OF NUMBER · DIFFERENT CHEMISTRY|CLORE · LEAD ACID:1700:A:*;ASTROAI · LITHIUM:1500:A", "off lead acid behaves"),
    29: ("strichliste", "5|0|5 JUMPS · ONE MONTH|LITHIUM: FLAT BY THE 2ND", "That's not one jump"),
  },
  "sahne": {
    36: {"efekt": "enerji", "etiket": {"metin": "NO BABYSITTING", "alt": "THE POINT, NOT AN OVERSIGHT"}},
    39: {"efekt": "hud", "cagrilar": [{"metin": "CLAMPS STAY LIVE", "alt": "SOMEBODY COMPETENT WATCHING", "nokta": [0.5, 0.4]}]},
    42: {"efekt": "enerji", "etiket": {"metin": "18 lb", "alt": "LIVES IN ONE PLACE"}},
    45: {"efekt": "hud", "cagrilar": [{"metin": "STILL WORKING?", "alt": "TELL US IN THE COMMENTS", "nokta": [0.5, 0.4]}]},
  },
  "yazisiz_klip": [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33],
},
"part04": {
  "urun": "part04", "oran": 612/547, "ad": "AstroAI S8",
  "nokta": {"huzme": [0.08, 0.86]},
  "vurgu": {
    4:  ("hubraum", "6|3|WORD FOR WORD · SAME AS THE PRICIEST", "word for word"),
    14: ("dokuman", "AstroAI S8 1500A Peak 8000mAh Car Jump Starter, 12V Portable Battery Booster|Brand: AstroAI;Battery Capacity: 8000 Milliamp Hours;Peak Current: 1500 Amps;Engine Size: 6.0L Gas / 3.0L Diesel;Cranking Amps: —|2|1500 Amps|1,500 A|NO CRANKING FIGURE ON THE PAGE|Product information|urunsahne/part04.png|www.amazon.com|11,000+ ratings", "Second thing"),
    19: ("egik", "SAME ENGINE CLAIM · 6 L GAS|ASTROAI S8:8000:mAh:*;NOCO GB40:2150:mAh", "When a pack with"),
    28: ("ladestand", "4|PHONE AT 4 PERCENT", "Cold morning"),
  },
  "sahne": {
    9: {"efekt": "hud", "cagrilar": [{"metin": "AMAZON'S CHOICE", "alt": "≠ SOMEBODY TESTED IT", "nokta": [0.5, 0.3]}, {"metin": "1,500 A", "alt": "PEAK AMPS", "nokta": [0.45, 0.72]}]},
    15: {"efekt": "enerji", "etiket": {"metin": "PEAK ONLY", "alt": "NO INSTANT · NO SUSTAINED AMPS"}},
    24: {"efekt": "enerji", "etiket": {"metin": "6 L = PHYSICS", "alt": "DOES THIS PACK DELIVER IT?"}},
    30: {"efekt": "enerji", "etiket": {"metin": "WORKS ONCE", "alt": "RIGHT NOW · WHEN IT MATTERS"}},
    39: {"efekt": "enerji", "etiket": {"metin": "GLOVEBOX", "alt": "SMALL CAR · MILD WINTERS"}},
    45: {"efekt": "enerji", "etiket": {"metin": "ONE BOX PRINTS IT", "alt": "THE NUMBER THAT MAKES THE REST READABLE"}},
  },
  "yazisiz_klip": [3, 6, 12, 18, 21, 27, 33, 36, 42],
},
"part05": {
  "urun": "part05", "oran": 536/466, "ad": "DBPOWER DJS90",
  "nokta": {"huzme": [0.27, 0.48]},
  "vurgu": {
    2:  ("amperesalat", "3,000 A:BOX FRONT|600 A:SPEC TABLE|600 A:LISTING TITLE|THREE NUMBERS · ONE DEVICE", "That's the one from the hook"),
    7:  ("gewicht", "499||0|HANG ONTO THIS ONE", "Hardware first"),
    13: ("egik", "PEAK VS. THE LISTED NUMBER|PEAK · BOX FRONT:3000:A;LISTED · SPEC TABLE:600:A:*", "Now the second number"),
    31: ("kaelte", "-20|COLD COSTS LITHIUM CAPACITY", "the condition is cold"),
  },
  "sahne": {
    3:  {"efekt": "hud", "cagrilar": [{"metin": "3,000 A", "alt": "ON THE BOX FRONT", "nokta": [0.5, 0.3]}, {"metin": "600 A", "alt": "IN THE LISTING TITLE", "nokta": [0.5, 0.7]}]},
    6: {"efekt": "enerji", "etiket": {"metin": "3,000 OR 600?", "alt": "WHAT ARE YOU GIVING UP"}},
    9: {"efekt": "enerji", "etiket": {"metin": "2-YEAR WARRANTY", "alt": "ON A PACK THIS CHEAP"}},
    12: {"efekt": "huzme", "etiket": {"metin": "2× USB · LIGHT", "alt": "LED ON THE END"}},
    15: {"efekt": "enerji", "etiket": {"metin": "3,000 A PEAK", "alt": "FOR AN INSTANT · IN A LAB"}},
    18: {"efekt": "hud", "cagrilar": [{"metin": "CRANKING AMPS?", "alt": "NOWHERE ON THE PAGE", "nokta": [0.5, 0.4]}]},
    21: {"efekt": "enerji", "etiket": {"metin": "THE REAL NUMBER", "alt": "WORK IT OUT YOURSELF"}},
    24: {"efekt": "hud", "cagrilar": [{"metin": "1.1 lb", "alt": "BIGGER DEAL THAN IT SOUNDS", "nokta": [0.5, 0.35]}, {"metin": "DOOR POCKET", "alt": "WHERE IT BELONGS", "nokta": [0.45, 0.72]}]},
    27: {"efekt": "huzme", "etiket": {"metin": "KEEP IT IN THE CAR", "alt": "NOT 30 MINUTES AWAY"}},
    30: {"efekt": "enerji", "etiket": {"metin": "COMFORTABLY ENOUGH", "alt": "NOT BARELY ENOUGH"}},
    33: {"efekt": "hud", "cagrilar": [{"metin": "COLD", "alt": "LITHIUM LOSES CAPACITY", "nokta": [0.5, 0.3]}, {"metin": "18,000 mAh", "alt": "MARGIN TO LOSE", "nokta": [0.45, 0.7]}]},
    36: {"efekt": "huzme", "etiket": {"metin": "THE RIGHT CALL", "alt": "9 MORNINGS OUT OF 10"}},
    39: {"efekt": "enerji", "etiket": {"metin": "4 TO GO", "alt": "NEXT: SAME ENGINE CLAIMS · 4× THE BATTERY"}},
  },
  "yazisiz_klip": [],
},
}
ORAN = {"part01": 908/570, "part02": 521/555, "part03": 519/554, "part04": 612/547, "part05": 536/466, "part05_dik": 550/1202}
OLCU = {"strichliste":(609,363),"amperesalat":(638,450),"hubraum":(682,342),"ampvhub":(928,522),"lumen":(754,345),
        "ladestand":(682,363),"kaelte":(653,363),"whrechnung":(928,334),"gewicht":(682,363),"kabel":(725,305),
        "zwoelfvolt":(682,363),"fahrzeugschein":(725,363),"bewertung":(682,342),"garantie":(696,354),"rang":(754,305)}
C = CFG[B]
SLOT = re.compile(r"^#\s*-+\s*(\d+)")

def yuz_tarafi(img):
    a = cv2.imdecode(np.fromfile(str(img), np.uint8), cv2.IMREAD_GRAYSCALE)
    if a is None: return 0.5
    h, w = a.shape; s = 1000 / w; a = cv2.resize(a, (1000, int(h * s)))
    c = cv2.CascadeClassifier("C:/kaskad/haarcascade_frontalface_default.xml")
    f = c.detectMultiScale(a, 1.1, 5, minSize=(40, 40))
    if len(f) == 0: return 0.5
    x, y, fw, fh = max(f, key=lambda r: r[2] * r[3]); return (x + fw / 2) / 1000

if ADIM == "hazirla":
    p = K / "promptlar" / f"{B}.txt"; sat = p.read_text(encoding="utf-8").split("\n"); out = []; no = 0
    for s in sat:
        m = SLOT.match(s.strip())
        if m: no = int(m.group(1))
        if s.startswith("vurgu:") or s.startswith("anlatim:"): continue
        out.append(s)
        if s.startswith("tur:") and no in C["vurgu"]:
            tip, parca, anl = C["vurgu"][no]
            img = K / "gorsel" / B / f"p{no:02d}.png"
            fx = yuz_tarafi(img); w, h = OLCU.get(tip, (680, 360))
            x = 3 if fx >= 0.5 else round(100 - w / 19.2 - 3)
            out.append(f"vurgu: {tip} {x},14 | {parca}")
            if anl: out.append(f"anlatim: {anl}")
            print(f"  slot {no:2d} {tip:<12} yuz x={fx:.2f} -> panel x={x}")
    p.write_text("\n".join(out), encoding="utf-8")

if ADIM == "sonra":
    pj = K / "uretim" / "plan.json"; d = json.loads(pj.read_text(encoding="utf-8"))
    for b in d["bolumler"]:
        if b["tur"] == "hook":       # onayli hook (09) aynen geri yuklenir
            hk = json.loads((K / "uretim" / "hook_onayli.json").read_text(encoding="utf-8"))
            b.clear(); b.update(hk)
        # plan_kur butun plan.json'u sifirdan kurar: bitmis partlarin kaydi (uretim/kayit/<bolum>.json) geri yuklenir
        ad = "final" if b["tur"] == "final" else (f"part{b.get('no')}" if b["tur"] == "part" else None)
        kf = K / "uretim" / "kayit" / f"{ad}.json"
        if ad and ad != B and kf.exists():
            kb = json.loads(kf.read_text(encoding="utf-8"))
            if abs(kb["bas"] - b["bas"]) > 0.01: print(f"  ! {ad} baslangici degismis ({kb['bas']} -> {b['bas']}), kayit yine yuklendi")
            b.clear(); b.update(kb); print(f"  {ad}: kayittan geri yuklendi")
    b = [x for x in d["bolumler"] if (x["tur"] == "final" if B == "final" else (x["tur"] == "part" and f"part{x.get('no')}" == B))][0]
    pl = b["planlar"]; n = 0
    for i, x in enumerate(pl, 1):
        if x.get("klipTuru") in ("flow", "klip") and i in C["sahne"]:
            cs = C["sahne"][i]
            onceki = next((pl[j]["gorsel"] for j in range(i - 2, -1, -1) if pl[j].get("gorsel")), None)
            x["klip"] = None; x["klipTuru"] = "urunsahne"; x["vurgu"] = []; x["yazi"] = None
            if isinstance(cs, dict):   # aksiyon efektleri (UrunAksiyon): urun solda, cagrilar sagda
                uk = cs.get("urun_kod", C["urun"]); cs = {k2: v2 for k2, v2 in cs.items() if k2 != "urun_kod"}
                x["urunSahne"] = {"urun": f"urunsahne/{uk}.png", "arka": f"hazir/{B}/{onceki}", "yon": 1 if n % 2 == 0 else -1,
                                  "boy": 0.5, "x": 40, "oran": ORAN.get(uk, C["oran"]), "taraf": 1, "nokta": C["nokta"].get(cs["efekt"], [0.5, 0.5]) if uk == C["urun"] else [0.5, 0.1], **cs}
            else:
                ef, metin, alt = cs
                taraf = -1 if ef in ("lamba", "akim", "sarj") else 1
                x["urunSahne"] = {"urun": f"urunsahne/{C['urun']}.png", "arka": f"hazir/{B}/{onceki}", "yon": 1 if n % 2 == 0 else -1,
                                  "boy": 0.44, "x": 62 if taraf < 0 else 40, "oran": C["oran"], "efekt": ef,
                                  "nokta": C["nokta"].get(ef, [0.5, 0.5]), "etiket": {"metin": metin, "alt": alt}, "taraf": taraf}
            n += 1
    if B != "final":
      for k in b["katmanlar"]:
        if k["tip"] == "baslik" and not k.get("ikinci"):
            k["bas"] += 3.4; k["sure"] = max(4.0, k["sure"] - 3.4)
      b["katmanlar"] = [k for k in b["katmanlar"] if k["tip"] != "urunadi"]
      b["katmanlar"].insert(0, {"tip": "urunadi", "metin": C["ad"], "bas": b["bas"] + 0.05, "sure": 3.6})
    pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"  {B}: {n} urun sahnesi, urun adi katmani eklendi")

if ADIM == "son":   # ritim sonrasi: ureticinin yazisi olan kliplerin ustu bos kalir
    pj = K / "uretim" / "plan.json"; d = json.loads(pj.read_text(encoding="utf-8"))
    b = [x for x in d["bolumler"] if (x["tur"] == "final" if B == "final" else (x["tur"] == "part" and f"part{x.get('no')}" == B))][0]
    kl = sorted((p["bas"], p["bit"]) for p in b["planlar"] if p.get("klipTuru") == "klip")
    # SAG TEKNIK KUTU da ureticinin yazili klibine binmesin (08 part03: "SCHRITT 2" yazisinin ustune geldi)
    yzk = sorted((b["planlar"][i - 1]["bas"], b["planlar"][i - 1]["bit"]) for i in C.get("yazisiz_klip", [])
                 if b["planlar"][i - 1].get("klipTuru") == "klip")
    etiket_son = b["bas"] + 35.0
    for k in b["katmanlar"]:
        if k["tip"] == "etiket" and any(s0 < k["bas"] + k["sure"] and e0 > k["bas"] for s0, e0 in yzk):
            for t0 in [b["bas"] + 12] + [e for _, e in yzk if e > b["bas"] + 12]:
                sonraki = min([s0 for s0, _ in yzk if s0 >= t0 - 0.01] + [b["bit"]])
                if sonraki - t0 >= k["sure"] + 0.4:
                    k["bas"] = round(t0 + 0.3, 2); print(f"  teknik kutu -> {k['bas'] - b['bas']:.1f} sn"); break
        if k["tip"] == "etiket": etiket_son = k["bas"] + k["sure"]
    # ALT BANT + ABONE urun videosunun (ureticinin altyazisi) ustune binmesin: klipsiz ilk uygun aralik
    ab = [k for k in b["katmanlar"] if k["tip"] in ("altbant", "abone")] if B != "final" else []
    if ab:
        gerek = sum(k["sure"] for k in ab) + 0.4
        sinir = [etiket_son + 0.5] + [e for _, e in kl if e > etiket_son + 0.5]   # sag teknik kutu kapandiktan sonra
        for t0 in sinir:
            sonraki = min([s0 for s0, _ in kl if s0 >= t0 - 0.01] + [b["bit"]])
            if sonraki - t0 >= gerek + 0.2:
                t = t0 + 0.2
                for k in sorted(ab, key=lambda k: k["tip"] != "altbant"):
                    k["bas"] = round(t, 2); t += k["sure"] + 0.2
                print(f"  alt bant/abone -> {t0 - b['bas']:.1f} sn"); break
        # sol alt basligin ikinci gelisi alt bantla ayni satira binmesin
        son_ab = max(k["bas"] + k["sure"] for k in ab)
        for k in b["katmanlar"]:
            if k["tip"] == "baslik" and k.get("ikinci") and k["bas"] < son_ab:
                fark = son_ab + 0.5 - k["bas"]; k["bas"] += fark; k["sure"] = max(4.0, k["sure"] - fark)
                print(f"  baslik ikinci gelis -> {k['bas'] - b['bas']:.1f} sn")
    # sol alt baslik, ureticinin altyazili kliplerinde (yazisiz_klip) gizlenir: altyaziyla ayni satira biniyordu
    yk = sorted((b["planlar"][i - 1]["bas"], b["planlar"][i - 1]["bit"]) for i in C.get("yazisiz_klip", [])
                if b["planlar"][i - 1].get("klipTuru") == "klip")
    yeni = []
    for k in b["katmanlar"]:
        if k["tip"] == "baslik" and k.get("ikinci") and yk:
            t, son_t = k["bas"], k["bas"] + k["sure"]
            for s0, e0 in yk + [(son_t, son_t)]:
                if e0 <= t: continue
                bit_ = min(s0 - 0.2, son_t)
                if bit_ - t >= 4.0: yeni.append({**k, "bas": round(t, 2), "sure": round(bit_ - t, 2)})
                t = max(t, e0 + 0.3)
                if t >= son_t: break
        else:
            yeni.append(k)
    b["katmanlar"] = yeni
    for i in C.get("yazisiz_klip", []):
        b["planlar"][i - 1]["yazi"] = None; b["planlar"][i - 1]["vurgu"] = []
    pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print("  yazisiz klipler:", C.get("yazisiz_klip"))
