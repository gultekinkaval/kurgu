"""09: yazilari soylenen kelimeye baglar + buyutec/punch. yazi09.py <bolum>  (08 yazi_sablon'dan)"""
import json, sys
from pathlib import Path
K = Path("video/09_jump_starter_en"); B = sys.argv[1]
Y = {
"part03": {2: ("THE SQUAT GREY BOX", "squat"), 4: ("OLDER THAN YOUR SMARTPHONE", "smartphone"), 5: ("REPEAT STARTS LIVE HERE", "Repeat"),
  7: ("THE HEAVIEST, OLDEST-LOOKING", "heaviest"), 13: ("1,700 PEAK AMPS", "1700"), 14: ("REVERSE POLARITY ALARM", "alarm"),
  17: ("THE CLAMPS STAY LIVE", "live"), 20: ("LEAD ACID ≠ LITHIUM", "lithium"), 23: ("HEAT KILLS LITHIUM PACKS", "heat"),
  25: ("NOT ONE BOX MENTIONS IT", "mentions"), 28: ("THE SECOND CAR, IN MAY", "May"), 32: ("THIS THING WOULDN'T NOTICE", "notice"),
  34: ("NOT A DEFECT", "defect"), 38: ("SOMEBODY COMPETENT WATCHING", "competent"), 41: ("GARAGE · FLEET · BOAT · TRACTOR", "garage"),
  44: ("PARK A BLOCK AWAY? WRONG TOOL", "block"), 47: ("INHERITED? STILL WORKING?", "uncle")},
"part02": {2: ("A GIMMICK?", "gimmick"), 4: ("THIS PAGE CHANGED MY MIND", "changed"), 5: ("THE ONLY BOX WITH TWO AMP NUMBERS", "only"),
  7: ("WHY VOLUNTEER THAT?", "volunteer"), 10: ("16,000 REVIEWS", "reviews"), 13: ("PUMPS FAIL MORE OFTEN", "pump"),
  16: ("THE WHOLE REASON IT'S HERE", "reason"), 20: ("LOOK AT THE RATIO", "ratio"), 22: ("A FACTOR OF TWO", "factor"),
  23: ("ONE DATA POINT", "data"), 26: ("NOW YOU CAN THINK ABOUT IT", "think"), 29: ("RARE ENOUGH TO SAY OUT LOUD", "rare"),
  31: ("DOWN A FEW POUNDS EVERY WEEK", "pounds"), 35: ("THE ONLY ONE THAT HANDLES BOTH", "both"), 37: ("THE KEY TO THE OTHER FOUR", "key"),
  40: ("6 MONTHS IN A DRAWER = DEAD", "drawer"), 43: ("ONE OBJECT INSTEAD OF THREE", "object")},
"part01": {2: ("SMALLEST BATTERY · HIGHEST PRICE", "Smallest"), 4: ("THE TRADE IS RIGHT HERE", "trade"), 5: ("NO MONTHLY CHARGING RITUAL", "ritual"),
  13: ("2–3 COLD STARTS", "cold"), 14: ("BACK ON THE CHARGER", "plugging"), 16: ("WHAT YOU'RE BUYING", "buying"),
  17: ("SPARK-PROOF · REVERSE POLARITY", "Spark"), 19: ("NEVER DONE THIS? NOTHING HAPPENS", "never"), 22: ("ONE NUMBER, TWO BOXES", "number"),
  23: ("NO NEW INFORMATION", "information"), 26: ("ONE NUMBER TWICE", "twice"), 29: ("A SHOWER OF SPARKS", "sparks"),
  32: ("NOT PAYING FOR AMPS", "paying"), 34: ("130,000 REVIEWS", "reviews"), 37: ("THE UNITS THAT QUIT IN YEAR TWO", "quit"),
  40: ("HONESTLY, MOST OF US", "most"), 43: ("BIG ENGINE · DAILY GARAGE · TIGHT BUDGET", "engine")},
"final": {1: ("WHICH ONE FITS YOUR CAR?", "fits"), 2: ("PEAK = A FLASH IN A LAB", "flash"), 5: ("1,000 → 500 · HALF", "Stanley"),
  7: ("PEAK ONLY? HALVE IT", "halve"), 8: ("LITHIUM: READ THE BATTERY", "lithium"), 11: ("THE SPEC TABLE", "table"),
  14: ("READ THE BORING ONE", "boring"), 16: ("ALL FIVE LINKED BELOW", "linked"), 17: ("A TOOL, NOT A NUMBER", "tool")},
"part04": {2: ("4× THE BATTERY", "four"), 7: ("WHAT IS IT MEASURING?", "measuring"), 8: ("8,000 mAh · 1,500 PEAK", "8"),
  10: ("SOMEBODY TESTED IT? NO.", "No."), 11: ("11,000+ REVIEWS", "reviews"), 16: ("ONLY 1,500 TO COMPARE", "1500"),
  17: ("THE NUMBER THAT MEANS LEAST", "least"), 20: ("IT DESCRIBES THE CATEGORY", "category"), 23: ("COPIED SO MANY TIMES", "copied"),
  25: ("THE CURRENT IS PHYSICS", "physics"), 26: ("DOES THIS PACK DELIVER IT?", "delivers"), 29: ("SLOW, UNHAPPY GRIND", "grind"),
  31: ("ONE THAT WORKS ONCE", "works"), 32: ("…AND CHARGES YOUR PHONE", "charges"), 34: ("8,000 mAh IS REAL", "real"),
  37: ("NOT FOR REPEAT CRANKING", "cranking"), 40: ("MOST DEVICE PER DOLLAR", "dollar"), 41: ("BIG ENGINE? STOP SHORT", "stop"),
  43: ("I WON'T GUESS FOR YOU", "guess"), 46: ("NOT THE PRICIEST · NOT THIS ONE", "expensive")},
"part05": {4: ("THE BOX ARGUES WITH THE PAGE", "argues"), 5: ("A CAR THAT WON'T TURN OVER", "car"), 8: ("HANG ONTO THIS ONE", "hang"),
  10: ("18,000 REVIEWS", "people"), 11: ("WHO OPENS THE SPEC TABLE?", "spec"), 14: ("PEAK = ONE INSTANT", "Peak"),
  16: ("600 = NORMAL USE", "normal"), 17: ("THE SLOT FOR A WORKING FIGURE", "slot"), 19: ("BOTH READINGS ARE REAL", "readings"),
  20: ("ONLY ONE OF THEM IS YOURS", "yours"), 22: ("THE REAL NUMBER, OFF ANY BOX", "box"), 23: ("THE WHOLE JOB HERE", "whole"),
  25: ("LIKE A FIRE EXTINGUISHER", "extinguisher"), 26: ("30 MINUTES AWAY", "30"), 28: ("THE DOOR POCKET ONE GETS USED", "door"),
  32: ("COLD MORNINGS", "mornings"), 34: ("SMALL GAS ENGINE", "small"), 35: ("THE THING IN THE CAR", "thing"),
  37: ("SAME ENGINE SIZES", "engine"), 38: ("4× THE BATTERY", "four"), 29: ("600 A: ENOUGH FOR MOST", "600")},
}
# buyutec: plan -> (nx, ny, etiket, alt, taraf) ; punch: plan -> kelime
# part05 p29 buyuteci kaldirildi: mercekte urunun gri lamba yuzu bos daire gibiydi + derinlik katmani ikinci adam cizdi
BUY = {"part05": {}, "part04": {}}
PUNCH = {"part05": {12: "none", 28: "all"}, "part04": {10: "No.", 17: "least"}}
PANEL = {"part05": {}, "part04": {}}
pj = K / "uretim" / "plan.json"; d = json.loads(pj.read_text(encoding="utf-8"))
w = json.loads((K / "uretim" / "zaman" / f"{B}_kelime.json").read_text(encoding="utf-8"))
b = [x for x in d["bolumler"] if (x["tur"] == "final" if B == "final" else (x["tur"] == "part" and f"part{x.get('no')}" == B))][0]
pl = b["planlar"]
def kel_bul(kel, t0, t1):
    return next((x for x in w if t0 - 0.5 <= x["bas"] < t1 and kel.lower() in x["k"].lower()), None)
for i, p in enumerate(pl, 1):
    t0, t1 = p["bas"] - b["bas"], p["bit"] - b["bas"]
    if i in BUY.get(B, {}):
        nx, ny, et, alt, tr = BUY[B][i]; p["buyutec"] = {"nx": nx, "ny": ny, "etiket": et, "alt": alt, "taraf": tr}
        p["onKlip"] = None   # derinlik katmani buyutecin ustunde ikinci adam ciziyordu
    if i in PUNCH.get(B, {}):
        hit = kel_bul(PUNCH[B][i], t0, t1); p["punch"] = round(max(0.1, (hit["bas"] - t0) if hit else 0.3), 2)
        if not hit: print(f"  ! punch {i}: '{PUNCH[B][i]}' bulunamadi")
    if p.get("klipTuru") == "urunsahne" or p.get("buyutec"):
        p["yazi"] = None; continue
    if p.get("vurgu"):
        if i in PANEL.get(B, {}): pv = PANEL[B][i]; p["vurgu"][0]["noktalar"] = [list(pv) if isinstance(pv, tuple) else [pv, 14]]
        continue
    if i not in Y[B]: p["yazi"] = None; continue
    metin, kel = Y[B][i]
    hit = kel_bul(kel, t0, t1)
    bas = max(0.2, min((hit["bas"] - t0) if hit else 0.6, t1 - t0 - 2.2))
    eski = p.get("yazi") or {}
    p["yazi"] = {**{k: v for k, v in eski.items() if k not in ("metin", "bas")}, "metin": metin, "bas": round(bas, 2)}
    if not hit: print(f"  ! {i}: '{kel}' bulunamadi")
pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"  {B}: {len(Y[B])} yazi, {len(BUY.get(B, {}))} buyutec, {len(PUNCH.get(B, {}))} punch")
