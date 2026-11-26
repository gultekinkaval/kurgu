"""08 Starthilfe: bir partin animasyon/urun sahnesi/urun adi kurulumu.
Kullanim: bolum_kur08.py <bolum> hazirla   (promptlara vurgu+anlatim yazar)
          bolum_kur08.py <bolum> sonra     (plan_kur sonrasi: urun sahnesi, urun adi, hook zamani)
"""
import json, re, sys
from pathlib import Path
import numpy as np, cv2
K = Path("video/08_starthilfe_de")
B, ADIM = sys.argv[1], sys.argv[2]

# vurgu: slot -> (tip, parca, anlatim, (genislik%, yukseklik%))
CFG = {
"part01": {
  "urun": "part01", "oran": 908/570, "ad": "Noco Boost GB40",
  "nokta": {"lamba": [0.42, 0.20], "akim": [0.064, 0.92], "sarj": [0.07, 0.17]},
  "vurgu": {
    7:  ("bewertung", "128000|128172|4,5|MEHR ALS ALLE ANDEREN ZUSAMMEN", "Vier Komma fünf Sterne"),
    10: ("strichliste", "9|1|STRICHLISTE|NOCO: NUR EIN WERT", "Auf unserer Strichliste"),
    13: ("hubraum", "6|3|DAS KLEINSTE VERSPRECHEN", "Und dann die ehrliche Grenze"),
    22: ("gewicht", "1100||0|DAS SCHWERSTE GERÄT HIER", "Er wiegt rund"),
    29: ("garantie", "1|2|HERSTELLER|GESETZLICH|GEWÄHRLEISTUNG BLEIBT", "Bei der Garantie lohnt sich"),
  },
  "sahne": {
    6:  ("tara", "NR. 1", "STARTHILFEGERÄTE BEI AMAZON"),
    9:  ("akim", "1.000 A", "ÜBERALL DIESELBE ZAHL"),
    12: ("tara", "6 L / 3 L", "BENZIN / DIESEL LAUT SEITE"),
    15: ("akim", "KEIN ZWEITES AUTO", "ANKLEMMEN · SCHLÜSSEL DREHEN"),
    18: ("lamba", "100 LUMEN", "7 MODI · SOS"),
    21: ("tara", "IP65", "WASSER- UND STAUBGESCHÜTZT"),
    24: ("kalkan", "ULTRASAFE", "KEIN FUNKE BEIM ANKLEMMEN"),
    30: ("tara", "1 JAHR", "GARANTIE + 2 J. GEWÄHRLEISTUNG"),
    36: ("sarj", "USB-C", "LADEN CA. 3 STD. · POWERBANK"),
    39: ("tara", "1–2 L", "TYPISCHER KOMPAKTWAGEN"),
    42: ("akim", "3 L DIESEL", "DIE GRENZE, DIE ER SELBST ANGIBT"),
    45: ("kalkan", "BESTSELLER", "TAUSENDFACH BEWÄHRT"),
  },
  "yazisiz_klip": [3, 33],
},
"part02": {
  "urun": "part02", "oran": 571/553, "ad": "Dino Kraftpaket",
  "nokta": {"huzme": [0.6, 0.92]},
  "vurgu": {
    4:  ("bewertung", "4799|4799|4,7|BESTER SCHNITT DER LISTE", "Die Bewertung sagt"),
    7:  ("kabel", "39|GERÄT MUSS NAH AN DIE BATTERIE", "Das Starthilfekabel ist nur"),
    10: ("hubraum", "8|7,5|BENZIN 8 L · DIESEL 7,5 L", "Benziner bis acht"),
    14: ("ampvhub", "*DINO:600:7,5;TREKURE:7000:6,5|1/10 DER AMPERE · MEHR HUBRAUM", "Die Trekure hatte"),
    17: ("whrechnung", "18000|66,6|DINO KRAFTPAKET|BEIDE ANGABEN PASSEN", "Bei Lithium-Akkus rechnet man"),
    19: ("whrechnung", "23800|74|POVASEE A30|EINE ANGABE STIMMT NICHT", "Bei der Povasee"),
    22: ("zwoelfvolt", "12|10|KÜHLBOX STATT AUTOBATTERIE", "Was die Dino Kraftpaket von allen"),
  },
  "sahne": {
    6:  {"efekt": "hud", "cagrilar": [{"metin": "600 A", "alt": "NUR EIN WERT AUF DER SEITE", "nokta": [0.55, 0.5]}, {"metin": "4,7 ★", "alt": "4.799 BEWERTUNGEN", "nokta": [0.3, 0.7]}]},
    9:  {"efekt": "enerji", "etiket": {"metin": "8,0 L", "alt": "NICHT 8,0 CCM – TIPPFEHLER"}},
    21: {"efekt": "huzme", "etiket": {"metin": "12 V", "alt": "DAUERAUSGANG BIS 10 A"}},
    33: {"efekt": "hud", "cagrilar": [{"metin": "TESTSIEGER", "alt": "ADAC · ÖAMTC – LAUT SEITE", "nokta": [0.5, 0.45]}, {"metin": "615 g", "alt": "2,8 CM FLACH", "nokta": [0.3, 0.75]}]},
    42: {"efekt": "enerji", "etiket": {"metin": "39 cm", "alt": "NAH AN DIE BATTERIE"}},
  },
  "yazisiz_klip": [3, 12, 15, 18, 24, 27, 30, 36, 39, 45, 48],
},
"part03": {
  "urun": "part03", "oran": 445/545, "ad": "Trekure TK60",
  "nokta": {"huzme": [0.55, 0.04]},
  "vurgu": {
    2:  ("strichliste", "6|2|STRICHLISTE|TITEL 7.000 · TABELLE 8.000", "Oder achttausend"),
    4:  ("gewicht", "423|HALBLITERFLASCHE|500|LEICHTER ALS EIN HALBER LITER", "Kann ein Gerät"),
    5:  ("hubraum", "9|6,5|DIESEL 6,5 L – MIT 423 GRAMM?", ""),
    26: ("ampvhub", "TREKURE:7000:6,5;*NOCO:1000:3|7× AMPERE · NUR 2× HUBRAUM", "Jetzt ein Vergleich"),
    31: ("garantie", "2|2|HERSTELLER|GESETZLICH|KLARSTE GARANTIE DER LISTE", "Bei der Garantie ist die Trekure"),
    35: ("bewertung", "6458|6458|4,6|PLATZ 38 · ÜBER 400 KÄUFE", "Bewertet ist sie"),
    41: ("ladestand", "75|ALLE PAAR MONATE AN DIE STECKDOSE", "Der Satz von Platz fünf"),
  },
  "sahne": {
    9:  {"efekt": "hud", "cagrilar": [{"metin": "423 g", "alt": "KAUM GRÖSSER ALS EIN HANDY", "nokta": [0.5, 0.45]}, {"metin": "16,5 cm", "alt": "PASST INS HANDSCHUHFACH", "nokta": [0.5, 0.9]}]},
    18: {"efekt": "huzme", "etiket": {"metin": "4 MODI", "alt": "WEISS · ROT · BLINKEN · SOS"}},
    24: {"efekt": "enerji", "etiket": {"metin": "BOOST", "alt": "AUCH BEI TIEFENTLADUNG – LAUT SEITE"}},
    27: {"efekt": "hud", "cagrilar": [{"metin": "7.000 A", "alt": "ODER 8.000 – JE NACH SEITE", "nokta": [0.5, 0.4]}, {"metin": "6,5 L", "alt": "DIESEL LAUT SEITE", "nokta": [0.5, 0.75]}]},
    36: {"efekt": "enerji", "etiket": {"metin": "6,5 L", "alt": "DIESEL – NUR WENN GELADEN"}},
    42: {"efekt": "enerji", "etiket": {"metin": "2 JAHRE", "alt": "KLARE GARANTIE"}},
    45: {"efekt": "huzme", "etiket": {"metin": "IMMER DABEI", "alt": "HANDSCHUHFACH · MIETWAGEN"}},
  },
  "yazisiz_klip": [3, 6, 12, 15, 21, 30],
},
"part04": {
  "urun": "part04", "oran": 808/553, "ad": "Povasee A30",
  "nokta": {"huzme": [0.78, 0.35]},
  "vurgu": {
    4:  ("kaelte", "-30|WIE VIELE STARTS BLEIBEN?", "Betrieb ab minus"),
    8:  ("bewertung", "3457|3457|4,6|PLATZ 3 · AMAZONS TIPP", "Platz drei in der Kategorie"),
    10: ("hubraum", "10|8|EINE DER GRÖSSTEN ANGABEN", "Dazu kommt eine der größten"),
    16: ("strichliste", "4|2|STRICHLISTE|TITEL 5.000 · TABELLE 7.000", "Zwei neue Striche"),
    17: ("gewicht", "840|TEXT: 0,99 KG|990|ZWEI GEWICHTSANGABEN", "Moment, laut Tabelle"),
    19: ("whrechnung", "23800|74|POVASEE A30|PASST DAS ZUSAMMEN?", "Und die dritte Stelle"),
    31: ("ampvhub", "SHARMEAL:10000:10;POVASEE:7000:8|GLEICHER BENZIN-HUBRAUM · ANDERE AMPERE", "Und die zehn Liter"),
  },
  "sahne": {
    9:  {"efekt": "hud", "cagrilar": [{"metin": "IP67", "alt": "STAUB- UND REGENSCHUTZ", "nokta": [0.4, 0.3]}, {"metin": "60 STARTS", "alt": "MIT EINER LADUNG – LAUT SEITE", "nokta": [0.6, 0.6]}]},
    15: {"efekt": "enerji", "etiket": {"metin": "5.000 A", "alt": "ODER 7.000 – JE NACH SEITE"}},
    24: {"efekt": "huzme", "etiket": {"metin": "ROT", "alt": "FAST HALBER PREIS – LAUT SEITE"}},
    30: {"efekt": "hud", "cagrilar": [{"metin": "24 MON.", "alt": "SUPPORT – IM TEXT", "nokta": [0.4, 0.35]}, {"metin": "„1“", "alt": "GARANTIE IN DER TABELLE", "nokta": [0.6, 0.6]}]},
    36: {"efekt": "hud", "cagrilar": [{"metin": "60 STARTS", "alt": "MIT EINER LADUNG – LAUT SEITE", "nokta": [0.4, 0.35]}, {"metin": "BEI FROST?", "alt": "STEHT NICHT AUF DER SEITE", "nokta": [0.6, 0.65]}]},
    39: {"efekt": "enerji", "etiket": {"metin": "−30 °C", "alt": "BETRIEB LAUT SEITE"}},
    45: {"efekt": "hud", "cagrilar": [{"metin": "IP67", "alt": "REGEN? KEIN PROBLEM", "nokta": [0.4, 0.3]}, {"metin": "8 L", "alt": "DIESEL – GROSSE MOTOREN", "nokta": [0.6, 0.6]}]},
  },
  "yazisiz_klip": [3, 6, 12, 18, 21, 27, 33, 42],
},
"part05": {
  "urun": "part05", "oran": 352/608, "ad": "Sharmeal",
  "nokta": {"huzme": [0.5, 0.02]},
  "vurgu": {
    2:  ("amperesalat", "10.000 A:TITEL|8.000 A:TEXT|6.000 A:TABELLE|8000A:TEILENUMMER|VIER WERTE · EIN GERÄT", ""),
    5:  ("strichliste", "0|4|STRICHLISTE|EIN STRICH PRO AMPERE-ANGABE", "Wir haben übrigens angefangen"),
    11: ("lumen", "400:SHARMEAL|100:NOCO|HELLSTE LAMPE DER LISTE", "Und da hat die Sharmeal"),
    22: ("ladestand", "75|ALLE 2–3 MONATE NACHLADEN", "Starten am besten"),
    26: ("hubraum", "10|10|ALLE BENZINER UND DIESEL", "Deshalb schauen wir auf"),
    31: ("garantie", "2|2|HERSTELLER|GESETZLICH|24 MONATE + GEWÄHRLEISTUNG", "Die Seite nennt"),
    32: ("bewertung", "3000|3000|4,4|PLATZ 19 · GÜNSTIGSTES GERÄT", "Bewertet ist sie"),
    38: ("amperesalat", "5.000 A:TITEL|7.000 A:TABELLE|PLATZ 4 · DIESELBEN 10 LITER", "Platz vier verspricht"),
  },
  "sahne": {
    3:  {"efekt": "hud", "cagrilar": [{"metin": "10.000 A", "alt": "IM TITEL", "nokta": [0.5, 0.3]}, {"metin": "6.000 A", "alt": "IN DER TABELLE", "nokta": [0.5, 0.65]}]},
    6:  {"efekt": "enerji", "etiket": {"metin": "4 STRICHE", "alt": "BEIM ERSTEN GERÄT"}},
    9:  {"efekt": "huzme", "etiket": {"metin": "400 LUMEN", "alt": "HELLSTE LAMPE DER LISTE"}},
    12: {"efekt": "hud", "cagrilar": [{"metin": "4×", "alt": "SO HELL WIE BEIM NOCO", "nokta": [0.5, 0.15]}, {"metin": "48 STD.", "alt": "LEUCHTDAUER LAUT SEITE", "nokta": [0.4, 0.55]}]},
    15: {"efekt": "hud", "cagrilar": [{"metin": "10.000 mAh", "alt": "750 g · 2,8 CM FLACH", "nokta": [0.4, 0.45]}, {"metin": "2× USB", "alt": "HANDY GLEICH MITLADEN", "nokta": [0.3, 0.2]}]},
    18: {"efekt": "enerji", "etiket": {"metin": "10 SCHUTZFUNKTIONEN", "alt": "FUNKEN- & VERPOLUNGSSCHUTZ"}},
    21: {"efekt": "enerji", "etiket": {"metin": "VOLL LADEN", "alt": "VOR DEM ERSTEN EINSATZ"}},
    24: {"efekt": "hud", "cagrilar": [{"metin": "MESSMETHODE?", "alt": "STEHT AUF KEINER DER 5 SEITEN", "nokta": [0.5, 0.4]}]},
    27: {"efekt": "enerji", "etiket": {"metin": "10 L", "alt": "DIE MERKEN WIR UNS"}},
    30: {"efekt": "hud", "cagrilar": [{"metin": "KEIN NETZTEIL", "alt": "USB-C-KABEL · TASCHE", "nokta": [0.5, 0.35]}, {"metin": "24 MON.", "alt": "GARANTIE LAUT SEITE", "nokta": [0.4, 0.7]}]},
    33: {"efekt": "huzme", "etiket": {"metin": "GÜNSTIGSTES", "alt": "GERÄT IN DIESER LISTE"}},
    36: {"efekt": "hud", "cagrilar": [{"metin": "NORMALES AUTO", "alt": "WENIG AUSGEBEN", "nokta": [0.5, 0.35]}, {"metin": "400 LUMEN", "alt": "IM KOFFERRAUM", "nokta": [0.5, 0.05]}]},
  },
  "yazisiz_klip": [],
},
"final": {
  "urun": "part01", "oran": 908/570, "ad": "",
  "nokta": {"huzme": [0.42, 0.2]},
  "vurgu": {
    4:  ("ampvhub", "*DINO:600:7,5;*NOCO:1000:3;POVASEE:7000:8;TREKURE:8000:6,5;SHARMEAL:10000:10|AMPERE SPRINGEN · HUBRAUM BLEIBT", "Legen wir die Zahlen"),
    10: ("fahrzeugschein", "1598|1.000 cm³ = 1 LITER", "Nimm deinen Fahrzeugschein"),
    13: ("strichliste", "8|2|STRICHLISTE|DIE ERSTEN ZWEI: ZUSAMMEN 2 STRICHE", "Unsere Strichliste steht"),
    17: ("ladestand", "75|ALLE 2–3 MONATE NACHLADEN", "Und egal, welches du nimmst"),
  },
  "sahne": {
    3:  {"efekt": "hud", "urun_kod": "part02", "cagrilar": [{"metin": "600 A", "alt": "DINO KRAFTPAKET", "nokta": [0.5, 0.45]}, {"metin": "7,5 L", "alt": "DIESEL LAUT SEITE", "nokta": [0.5, 0.8]}]},
    6:  {"efekt": "enerji", "urun_kod": "part05", "etiket": {"metin": "10.000 A", "alt": "SHARMEAL – BIS 10 L"}},
    9:  {"efekt": "huzme", "urun_kod": "part01", "etiket": {"metin": "1.000 A · 3 L", "alt": "NOCO – ZAHLEN PASSEN ZUSAMMEN"}},
    12: {"efekt": "hud", "urun_kod": "part04", "cagrilar": [{"metin": "5.000 / 7.000 A", "alt": "POVASEE A30", "nokta": [0.4, 0.35]}, {"metin": "8 L", "alt": "DIESEL LAUT SEITE", "nokta": [0.6, 0.65]}]},
    15: {"efekt": "enerji", "urun_kod": "part03", "etiket": {"metin": "TREKURE", "alt": "IMMER IM HANDSCHUHFACH"}},
    18: {"efekt": "hud", "urun_kod": "part01", "cagrilar": [{"metin": "ALLE 2–3 MONATE", "alt": "NACHLADEN – EGAL WELCHES", "nokta": [0.5, 0.4]}]},
  },
  "yazisiz_klip": [],
},
}
ORAN = {"part01": 908/570, "part02": 571/553, "part03": 445/545, "part04": 808/553, "part05": 352/608}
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
        if b["tur"] == "hook":       # onayli hook zamanlari
            Z = [(0, 4.0), (4.0, 11.92), (11.92, 14.56), (14.56, 19.88)]
            for x, (a, e) in zip(b["planlar"], Z): x["bas"], x["bit"] = a, e
            b["bit"] = 19.88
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
