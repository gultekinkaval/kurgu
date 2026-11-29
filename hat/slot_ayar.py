r"""Prompt dosyasinda resim slotlarinin yazi/vurgu satirlarini toplu ayarlar (iskelet sonrasi, plan'dan ONCE).
Kullanim: slot_ayar.py <video_klasoru> <bolum> <ayar.py>
ayar.py icinde: AYAR = {slotNo: {"yazi": "METIN" | None, "vurgu": "tip x,y | metin" | None}}
  yazi None -> yazi satiri silinir; vurgu None -> vurgu satiri silinir. Verilmeyen anahtar dokunulmaz.
"""
import re
import runpy
import sys
from pathlib import Path

k, B, ayar = Path(sys.argv[1]), sys.argv[2], runpy.run_path(sys.argv[3])["AYAR"].get(sys.argv[2], {})
p = k / "promptlar" / f"{B}.txt"
satirlar = p.read_text(encoding="utf-8").split("\n")
out, no = [], None
for s in satirlar:
    m = re.match(r"^#\s*-+\s*(\d+)", s)
    if m:
        no = int(m.group(1)); out.append(s); continue
    A = ayar.get(no)
    if A is not None:
        if s.startswith("yazi:") and "yazi" in A:
            continue
        if s.startswith("vurgu:") and "vurgu" in A:
            continue
        if s.startswith("prompt:"):
            if A.get("yazi"):
                out.append(f"yazi: {A['yazi']}")
            if A.get("vurgu"):
                out.append(f"vurgu: {A['vurgu']}")
    out.append(s)
p.write_text("\n".join(out), encoding="utf-8")
print(f"  {B}: {len(ayar)} slot ayarlandi")
