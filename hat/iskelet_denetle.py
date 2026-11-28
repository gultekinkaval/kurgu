r"""Iskelet denetimi: bir bolum hat/iskelet.py'deki sabit siraya uyuyor mu. Uymuyorsa O BOLUM TESLIM EDILMEZ.

Bakilanlar:
  * ilk ve son plan galeri (final: ilk galeri, sondan ikinci animasyon karar haritasi)
  * iki tam ekran animasyon arka arkaya yok
  * animasyonlar 5'li dongu sirasinda (Amazon karti -> urun sahnesi -> ikili -> akis -> urun sayfasi)
  * Amazon akisi yan/capraz sirayla, urun sahnesi efekti hud/enerji/huzme sirayla
  * ayni gecis arka arkaya yok, itme her 4 planda bir
  * ayni Flow videosunun iki yarisi yan yana yok
  * animasyon planinda yazi/punch yok; doldurulmamis yer tutucu (<< >>, 'ozel') yok
  * her animasyon turu partta en az bir kez var

Kullanim: iskelet_denetle.py <video_klasoru> <bolum>
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import iskelet as I  # noqa: E402


def tur(p: dict) -> str:
    if p.get("klipTuru") == "urunsahne":
        return "urunsahne"
    for v in p.get("vurgu", []):
        if v["tip"] in I.UST_SAHNE:
            return v["tip"]
    if p.get("klipTuru") in ("flow", "klip"):
        return "video"
    return "resim"


def denetle(k: Path, B: str) -> list[str]:
    d = json.loads((k / "uretim" / "plan.json").read_text(encoding="utf-8"))
    b = I.bolum_bul(d, B)
    pl = b["planlar"]
    T = [tur(p) for p in pl]
    H: list[str] = []
    anim = [i for i, t in enumerate(T) if t not in ("resim", "video")]
    if T[0] != "galeri":
        H.append(f"1. plan galeri degil ({T[0]})")
    if B != "final" and T[-1] != "galeri":
        H.append(f"son plan galeri degil ({T[-1]})")
    for i in range(1, len(T)):
        if T[i] not in ("resim", "video") and T[i - 1] not in ("resim", "video"):
            H.append(f"{i}.-{i + 1}. plan: iki animasyon arka arkaya ({T[i - 1]}, {T[i]})")
    # dongu sirasi
    orta = [T[i] for i in anim[1:-1] if T[i] != "karar"]
    for j, t in enumerate(orta):
        bek = I.ANIM_DONGU[j % len(I.ANIM_DONGU)]
        if t != bek:
            H.append(f"{j + 2}. animasyon '{I.TR.get(t, t)}', sira '{I.TR[bek]}' istiyor"); break
    for t in I.ANIM_DONGU:
        if len(orta) >= len(I.ANIM_DONGU) and t not in orta:
            H.append(f"partta hic {I.TR[t]} yok")
    # akis yonu, urun sahnesi efekti
    yonler = [v["metin"].split("|")[-1] for p in pl for v in p.get("vurgu", []) if v["tip"] == "akis"]
    for j, y in enumerate(yonler):
        if y != I.AKIS_YON[j % 2]:
            H.append(f"{j + 1}. Amazon akisi '{y}', sira '{I.AKIS_YON[j % 2]}' istiyor"); break
    ef = [p["urunSahne"].get("efekt") for p in pl if p.get("klipTuru") == "urunsahne" and p.get("urunSahne")]
    for j, e in enumerate(ef):
        if e != I.SAHNE_EFEKT[j % len(I.SAHNE_EFEKT)]:
            H.append(f"{j + 1}. urun sahnesi efekti '{e}', sira '{I.SAHNE_EFEKT[j % 3]}' istiyor"); break
    # gecisler
    G = [I.gecis_adi(s, p.get("giris")) for s, p in enumerate(pl)]
    for s in range(1, len(G)):
        if I.itme_mi(s) != G[s].startswith("itme"):
            H.append(f"{s + 1}. plan gecisi '{G[s]}' — itme her 4 planda bir olmali")
        if s > 1 and G[s] == G[s - 1]:
            H.append(f"{s}.-{s + 1}. plan: ayni gecis arka arkaya ({G[s]})")
    # flow yarilari
    for i in range(1, len(pl)):
        a, c = pl[i - 1].get("klip") or "", pl[i].get("klip") or ""
        if a and c and pl[i].get("klipTuru") == "flow" and pl[i - 1].get("klipTuru") == "flow":
            H.append(f"{i}.-{i + 1}. plan: iki video arka arkaya")
    # animasyon planinda yazi / punch; yer tutucu
    for i, p in enumerate(pl):
        if T[i] not in ("resim", "video") and (p.get("yazi") or p.get("punch") is not None):
            H.append(f"{i + 1}. plan animasyon ama ustunde yazi/yakinlasma var")
        s = json.dumps({"y": p.get("yazi"), "v": p.get("vurgu"), "u": p.get("urunSahne")}, ensure_ascii=False)
        if "<<" in s or re.search(r'"tip": "ozel"', s):
            H.append(f"{i + 1}. plan: doldurulmamis yer tutucu")
    return H


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__); return 1
    k, B = Path(sys.argv[1]), sys.argv[2]
    H = denetle(k, B)
    if H:
        print(f"ISKELET KALDI — {B} ({len(H)}):")
        for h in H[:30]:
            print("  ! " + h)
        return 1
    print(f"ISKELET GECTI — {B}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
