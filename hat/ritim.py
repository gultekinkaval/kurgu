r"""Senkrondan SONRA yazi ritmini saglar: art arda iki BOS plan olmaz.

Bos plan = yazisi da grafigi de olmayan plan. Senkron yazilari sozun
gectigi plana tasirken arkada bos plan birakiyor; part05'te arka arkaya
6 bos gorsel cikti. Kural (kullanici, 2026-11-21): "2 goruntude bir
bosluk olsun".

Doldurma: iki bostan ikincisine KENDI SLOTUNUN yazisi (promptlar\
<bolum>.txt 'yazi:' satiri) konur; o metin bolumde zaten varsa bir
sonraki bosa gecilir. Sonra 'yazi' asamasi yeniden calistirilmali
(yer, font, hareket).

    ritim.py <video_klasoru> <bolum>
"""
import json
import re
import sys
from pathlib import Path

k = Path(sys.argv[1]); ad = sys.argv[2]
planYol = k / "uretim" / "plan.json"
plan = json.loads(planYol.read_text(encoding="utf-8-sig"))
b = next(x for x in plan["bolumler"]
         if (f"part{x['no']}" if x.get("tur") == "part" and x.get("no") else x.get("tur")) == ad)
ham = (k / "promptlar" / f"{ad}.txt").read_text(encoding="utf-8")
yazilar = [m.group(1).strip() for m in re.finditer(r"(?m)^yazi:\s*(.*)$", ham)]
pl = b["planlar"]
# Urun videosu planinda ureticinin kendi yazilari var: dolu sayilir,
# uzerine bizim yazimiz konmaz (04 part03 OCQOCQ).
# 07'den beri urun videolarinin cogu BOS (beyaz zeminde donen urun):
# klip plani bossa komsusuna bakmadan doldurulur. Yalniz
# urun_videosu_yazili.txt'de listelenen bolumde eski kural gecerli.
yd = k / "urun_videosu_yazili.txt"
klipYazili = yd.exists() and ad in yd.read_text(encoding="utf-8-sig").split()
bosMu = lambda p: not (p.get("yazi") or {}).get("metin") and not p.get("vurgu") and p.get("klipTuru") != "anim"   # anim: tam ekran animasyon, dolu sayilir (iskelet.py)
bos = lambda p: bosMu(p) and not (klipYazili and p.get("klipTuru") == "klip")
# '!' isaretli (zorla oturan) prompt yazisi planda isaretsiz durur: karsilastirma normalize edilir (12 Galaxy Buds tekrari)
nrm = lambda s: " ".join((s or "").lstrip("!").upper().split())
yazilar = [(y or "").lstrip("!").strip() for y in yazilar]
mevcut = {nrm((p.get("yazi") or {}).get("metin")) for p in pl} - {""}
dolan = 0
for i in range(len(pl)):
    # urun sahnesi (dekupe urun) de bos donmez (07 final'de iki tanesi bos kaldi)
    zorunlu = (bosMu(pl[i]) and (pl[i].get("klipTuru") == "urunsahne"
               or (not klipYazili and pl[i].get("klipTuru") == "klip")))
    if zorunlu or (i > 0 and bos(pl[i]) and bos(pl[i - 1])):
        aday = yazilar[i] if i < len(yazilar) else ""
        if not aday or nrm(aday) in mevcut:
            # komsu slotlardan kullanilmamis bir yazi
            for j in (i + 1, i - 1, i + 2, i - 2):
                if 0 <= j < len(yazilar) and yazilar[j] and nrm(yazilar[j]) not in mevcut:
                    aday = yazilar[j]; break
        if aday and nrm(aday) not in mevcut:
            pl[i]["yazi"] = {"metin": aday}
            mevcut.add(nrm(aday)); dolan += 1
kalan = sum(1 for i in range(1, len(pl)) if bos(pl[i]) and bos(pl[i - 1]))
planYol.write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"{ad}: {dolan} bos plan dolduruldu, art arda bos kalan: {kalan}")
