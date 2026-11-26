"""08: partin yazilarini o an soylenen kelimeye baglar. yazi08.py <bolum>"""
import json, sys, re
from pathlib import Path
K = Path("video/08_starthilfe_de"); B = sys.argv[1]
Y = {
"part01": {2: ("MEISTVERKAUFT BEI AMAZON", "meistverkauften"), 5: ("PLATZ 1 · KATEGORIE", "Platz"),
  8: ("7× MEHR ALS ALLE ANDEREN", "7"), 14: ("KLEINSTES VERSPRECHEN", "kleinste"), 16: ("FREMDE UM HILFE BITTEN?", "fragt"),
  17: ("KEIN ZWEITES AUTO NÖTIG", "zweites"), 19: ("20 STARTS PRO LADUNG", "20"), 23: ("EHER EIN ZIEGELSTEIN", "Ziegelstein"),
  25: ("NUR 2.150 mAh?", "2150"), 27: ("KEINE Wh-ANGABE", "Gegenrechnen"), 28: ("128.000 BEWERTUNGEN", "128"),
  31: ("ERSATZTEILE: 2 JAHRE", "Ersatzteile"), 34: ("AUFPREIS FÜR DEN NAMEN", "Namen"), 35: ("SCHREIB UNS DEINEN MOTOR", "Schreib"),
  38: ("ZAHLEN PASSEN ZUSAMMEN", "zusammenpassen"), 41: ("GROSSER DIESEL?", "Diesel"), 44: ("GANZ GEWÖHNLICHES AUTO", "gewöhnliches"),
  46: ("DIE ZAHL IM DOKUMENT", "Dokument")},
"part02": {2: ("WENIGER ALS ALLE ANDEREN", "Weniger"), 13: ("DIESEL BIS 7,5 L", "7"), 16: ("18.000 mAh · 66,6 Wh", "18000"), 8: ("NUR EIN AMPERE-WERT", "Wert"), 23: ("WOCHENENDE AM SEE", "Wochenende"),
  26: ("UNTER 10 AMPERE BLEIBEN", "unter"), 28: ("WARNT, BEVOR ES LEER IST", "warnt"), 29: ("23 CM LANG", "23"),
  32: ("TESTSIEGER? LAUT SEITE", "ADAC"), 35: ("DAS TEUERSTE GERÄT", "teuerste"), 38: ("AMAZONS TIPP", "Tipp"),
  40: ("2,8 CM BAUHÖHE", "2"), 43: ("ANLEITUNG PRÜFEN", "Bedienungsanleitung"), 46: ("ETWAS MEHR BEZAHLEN", "mehr")},
"part03": {7: ("PARKHAUS AM FLUGHAFEN", "Parkhaus"), 8: ("KEIN NACHBAR, KEIN 2. AUTO", "Nachbar"), 11: ("16,5 CM · WIE EIN HANDY", "16"),
  14: ("PASST INS HANDSCHUHFACH", "Handschuhfach"), 16: ("MAGNETISCHE FRONT", "magnetisch"), 19: ("FLAMMHEMMEND · V0", "flammhemmendem"),
  20: ("DARF INS HANDGEPÄCK", "Handgepäck"), 23: ("SCHUTZ GEGEN VERPOLUNG", "Verpolung"), 29: ("NUR 2× HUBRAUM", "doppelt"),
  32: ("HALBER NOCO-PREIS", "Hälfte"), 33: ("NUR PLATZ 38", "38"), 38: ("WIR TESTEN NICHT SELBST", "Nachprüfen"),
  39: ("NUR WENN GELADEN", "geladen"), 43: ("FÜR PENDLER", "Pendler")},
"part04": {2: ("10 MINUTEN KRATZEN", "kratzt"), 11: ("IP67 · STAUB & REGEN", "IP67"), 13: ("SCHNEEREGEN? KEIN THEMA", "Schneeregen"),
  14: ("UNÜBERSICHTLICH", "unübersichtlich"), 20: ("MAN KANN NACHRECHNEN", "kann"), 23: ("DIE FARBE ENTSCHEIDET", "Farbe"),
  26: ("2× SCHNELLLADE-USB", "Schnelllade"), 29: ("GARANTIE: VAGE", "Garantie"), 37: ("LITHIUM MAG KEINE KÄLTE", "Lithium"),
  38: ("ABENDS MIT REINNEHMEN", "Wohnung"), 41: ("GARAGE ODER STRASSE?", "Garage"), 43: ("FÜR TRANSPORTER", "Transporter"),
  46: ("PLATZ 3 HAT EINEN MAGNETEN", "Magneten")},
"part05": {4: ("WER LANDET OBEN?", "oben"), 8: ("DEZEMBER, KURZ NACH 5", "Dezember"), 10: ("HANDY-AKKU GIBT AUF", "Akku"),
  14: ("KLEMMEN RICHTIG RUM", "Klemmen"), 17: ("FUNKENSCHUTZ", "Funkenschutz"), 20: ("GILT FÜR ALLE FÜNF", "alle"),
  23: ("EINE GEBRAUCHSANWEISUNG", "Gebrauchsanweisung"), 29: ("HANDYLADEGERÄT REICHT", "Handyladegerät"),
  35: ("FÜR NORMALE AUTOS", "normales"), 37: ("AMPERE IGNORIEREN", "ignorieren")},
"final": {1: ("NICHT AMPERE – HUBRAUM", "Hubraum"), 2: ("KEINE MESSMETHODE GENANNT", "keine"), 7: ("AMPERE SPRINGEN WILD", "springen"),
  8: ("PLATZ 1 & 2: DINO · NOCO", "Dino"), 14: ("KURZ SORTIERT", "sortiert"), 16: ("NORMALES AUTO → NOCO", "normale")},
}
PANEL = {"part01": {13: 61}, "part02": {10: 61, 14: (3, 6), 17: (49, 28), 19: 3}, "part03": {2: (64, 14), 4: (62, 6), 5: 3, 26: (3, 6), 31: 61, 35: 3, 41: 61}, "part04": {4: (3, 6), 8: 3, 10: (3, 6), 16: (3, 6), 17: (3, 6), 19: (3, 6), 31: (3, 6)}, "part05": {2: (3, 6), 5: (3, 6), 11: (3, 6), 22: (3, 6), 26: (3, 6), 31: (61, 6), 32: (3, 6), 38: (3, 6)}, "final": {4: (3, 6), 10: (3, 6), 13: (64, 6), 17: (3, 6)}}
pj = K / "uretim" / "plan.json"; d = json.loads(pj.read_text(encoding="utf-8"))
w = json.loads((K / "uretim" / "zaman" / f"{B}_kelime.json").read_text(encoding="utf-8"))
b = [x for x in d["bolumler"] if (x["tur"] == "final" if B == "final" else (x["tur"] == "part" and f"part{x.get('no')}" == B))][0]
# Kelime planin disina kaymissa (capa yuzunden zamanlar degisti) yaziyi kelimenin dustugu UYGUN plana tasi
pl = b["planlar"]
def uygun(j):
    p = pl[j - 1]; return not p.get("vurgu") and p.get("klipTuru") in (None, "klip") and (p.get("klipTuru") is None or j not in YK)
YK = set()
try:
    import importlib.util
    sp = importlib.util.spec_from_file_location("bk", str(Path(__file__).with_name("bolum_kur08.py")))
except Exception: pass
yeniY = {}
for i, (metin, kel) in Y[B].items():
    t0 = pl[i - 1]["bas"] - b["bas"]
    adaylar = [x["bas"] for x in w if kel.lower() in x["k"].lower()]
    if not adaylar: yeniY[i] = (metin, kel); continue
    tk = min(adaylar, key=lambda a: abs(a - t0))
    j = next((k for k, p in enumerate(pl, 1) if p["bas"] - b["bas"] <= tk < p["bit"] - b["bas"]), i)
    if j != i and uygun(j) and j not in Y[B] and j not in yeniY: yeniY[j] = (metin, kel)
    else: yeniY[i] = (metin, kel)
Y[B] = yeniY
for i, p in enumerate(b["planlar"], 1):
    if p.get("klipTuru") == "urunsahne":
        p["yazi"] = None; continue          # urun sahnesinin kendi etiketi var; ritim'in yazisi silinir
    if p.get("vurgu"):
        if i in PANEL.get(B, {}) and p.get("vurgu"): pv = PANEL[B][i]; p["vurgu"][0]["noktalar"] = [list(pv) if isinstance(pv, tuple) else [pv, 14]]
        continue
    if i not in Y[B]: p["yazi"] = None; continue
    metin, kel = Y[B][i]
    t0, t1 = p["bas"] - b["bas"], p["bit"] - b["bas"]
    hit = next((x for x in w if t0 - 0.5 <= x["bas"] < t1 and kel.lower() in x["k"].lower()), None)
    bas = max(0.2, min((hit["bas"] - t0) if hit else 0.6, t1 - t0 - 2.2))
    eski = p.get("yazi") or {}
    p["yazi"] = {**{k: v for k, v in eski.items() if k not in ("metin", "bas")}, "metin": metin, "bas": round(bas, 2)}
    if not hit: print(f"  ! {i}: '{kel}' bulunamadi")
pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"  {B}: {len(Y[B])} yazi baglandi")
