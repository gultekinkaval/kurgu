r"""plan_kur butun plan.json'u sifirdan kurar; bitmis/onayli bolumler uretim/kayit/<bolum>.json'dan GERI YUKLENIR.
Kullanim: kayit_geri.py <video_klasoru> [--haric partNN]   (montaj plan'dan hemen sonra)
"""
import json
import sys
from pathlib import Path

k = Path(sys.argv[1]); haric = sys.argv[sys.argv.index("--haric") + 1] if "--haric" in sys.argv else None
pj = k / "uretim" / "plan.json"; d = json.loads(pj.read_text(encoding="utf-8"))
for b in d["bolumler"]:
    ad = "final" if b["tur"] == "final" else ("hook" if b["tur"] == "hook" else (f"part{b.get('no')}" if b["tur"] == "part" else None))
    kf = k / "uretim" / "kayit" / f"{ad}.json"
    if ad and ad != haric and kf.exists():
        kb = json.loads(kf.read_text(encoding="utf-8"))
        if abs(kb["bas"] - b["bas"]) > 0.01:
            print(f"  ! {ad} baslangici degismis ({kb['bas']} -> {b['bas']})")
        b.clear(); b.update(kb); print(f"  {ad}: kayittan geri yuklendi")
pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
