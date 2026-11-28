"""09: urun sahnelerini cesitlendirir (ayni aci/yer/boy tekrari sikiciydi). sonra'dan SONRA calisir. sahne09.py <bolum>
Her sahneye: urun (aci), x, boy, taraf, arka (istege bagli) yazilir; efekt/etiket bolum_kur09 CFG'den gelir."""
import json, shutil, sys
from pathlib import Path
import cv2, numpy as np
K = Path("video/09_jump_starter_en"); B = sys.argv[1]
ORAN = {"part05": 536/466, "part05_dik": 550/1202, "part04": 612/547}
# arka: Amazon resimleri urunsahne/ klasorune kopyalanir (render public'e tasir)
ARKA = {"p05_kamyon": "amazon/part05/amazon resmi1.png", "p05_led": "amazon/part05/amazon resmi 4.png", "p05_daire": "amazon/part05/amazon resmi 2.png",
        "p04_a": "amazon/part04/amazon resmi.png", "p04_b": "amazon/part04/amazon resmi2.png", "p04_c": "amazon/part04/amazon resmi 4.png"}
S = {"part04": {
  9:  ("part04", 40, 0.52, 1, "p04_a"),
  15: ("part04", 62, 0.46, -1, None),
  24: ("part04", 38, 0.58, 1, "p04_b"),
  30: ("part04", 60, 0.50, -1, "p04_c"),
  39: ("part04", 42, 0.44, 1, None),
  45: ("part04", 58, 0.56, -1, "p04_a"),
},
"part05": {
  3:  ("part05", 40, 0.50, 1, None),
  6:  ("part05_dik", 64, 0.64, -1, "p05_kamyon"),
  9:  ("part05", 60, 0.42, -1, None),
  12: ("part05", 40, 0.55, 1, "p05_led"),
  15: ("part05_dik", 36, 0.66, 1, None),
  18: ("part05", 62, 0.46, -1, "p05_daire"),
  21: ("part05_dik", 62, 0.62, -1, None),
  24: ("part05", 40, 0.50, 1, "p05_kamyon"),
  27: ("part05", 44, 0.48, 1, None),
  30: ("part05_dik", 64, 0.62, -1, "p05_led"),
  33: ("part05", 38, 0.50, 1, None),
  36: ("part05", 46, 0.44, 1, "p05_daire"),
  39: ("part05_dik", 38, 0.64, 1, "p05_kamyon"),
}}
for ad, kay in ARKA.items():
    a = cv2.imdecode(np.fromfile(str(K / kay), np.uint8), cv2.IMREAD_COLOR)
    cv2.imwrite(str(K / "urunsahne" / f"arka_{ad}.png"), a)
pj = K / "uretim" / "plan.json"; d = json.loads(pj.read_text(encoding="utf-8"))
b = [x for x in d["bolumler"] if (x["tur"] == "final" if B == "final" else (x["tur"] == "part" and f"part{x.get('no')}" == B))][0]
for i, (u, x, boy, tr, arka) in S.get(B, {}).items():
    us = b["planlar"][i - 1].get("urunSahne")
    if not us: print(f"  ! {i} urun sahnesi degil"); continue
    us.update({"urun": f"urunsahne/{u}.png", "oran": ORAN[u], "x": x, "boy": boy, "taraf": tr})
    if u.endswith("_dik") and us.get("efekt") == "huzme": us["efekt"] = "enerji"
    if u.endswith("_dik"): us["nokta"] = [0.5, 0.1]
    if arka: us["arka"] = f"urunsahne/arka_{arka}.png"
pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"  {B}: {len(S.get(B, {}))} urun sahnesi cesitlendirildi")
