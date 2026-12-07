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
    if p.get("klipTuru") in ("flow", "klip", "canli"):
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
    # cizilebilir mi (Video.tsx UST_TUR) — 10 part01'de yeni animasyonlar listede yoktu, hic cizilmedi
    vt = (Path(__file__).parent.parent / "animasyon" / "src" / "Video.tsx").read_text(encoding="utf-8")
    ust = set(re.findall(r'"([a-z0-9]+)"', vt[vt.index("const UST_TUR"):vt.index("];", vt.index("const UST_TUR"))]))
    for i, p in enumerate(pl):
        for v in p.get("vurgu", []):
            if v["tip"] not in ust and v["tip"] not in ("cagri",):
                H.append(f"{i + 1}. plan: '{v['tip']}' Video.tsx UST_TUR listesinde yok — EKRANA CIZILMEZ")
    # PROMPTTAKI VURGU PLANDA VAR MI (12 Galaxy Buds part04: yeni "liste" animasyonu hattin eski "liste" tipiyle
    # cakisti, plan_kur onu sessizce dusurdu, yerine yazi geldi). Prompt slotunda yazilan vurgu tipi, o slot
    # animasyon plani degilse planda da olmali; yoksa ya tip adi cakisiyor ya plan_kur onu atiyor.
    pyol = k / "promptlar" / f"{B}.txt"
    if pyol.exists():
        no = None
        for s in pyol.read_text(encoding="utf-8").splitlines():
            m = re.match(r"^#\s*-+\s*(\d+)", s)
            if m:
                no = int(m.group(1)); continue
            m = re.match(r"^vurgu:\s*([a-z0-9]+)\s", s)
            if m and no and no <= len(pl):
                p = pl[no - 1]
                if p.get("klipTuru") in ("anim", "urunsahne"):
                    continue
                if m.group(1) not in [v["tip"] for v in p.get("vurgu", [])]:
                    H.append(f"{no}. plan: promptta '{m.group(1)}' var, planda YOK — tip adi baska bir tiple cakisiyor "
                             f"ya da plan_kur dusuruyor (12'de 'liste' boyle kayboldu)")
    # urun sahnesi yazisiz kalmasin (hud -> cagrilar, digerleri -> etiket)
    for i, p in enumerate(pl):
        us = p.get("urunSahne") if p.get("klipTuru") == "urunsahne" else None
        if us and not ((us.get("efekt") == "hud" and us.get("cagrilar")) or (us.get("efekt") != "hud" and us.get("etiket"))):
            H.append(f"{i + 1}. plan: urun sahnesi yazisiz (efekt {us.get('efekt')} bu icerigi cizmez)")
    # TASAN YAZI (statik): 10'da "ALUMINIUM" (urun sayfasi buyuk yazi) ve "AUCH UNTER 3 W" kadrajdan tasti
    for i, p in enumerate(pl):
        for v in p.get("vurgu", []):
            if v["tip"] == "dokuman":
                buyuk = (v["metin"].split("|") + [""] * 5)[4]
                if len(buyuk) > 7:
                    H.append(f"{i + 1}. plan: urun sayfasi buyuk yazisi '{buyuk}' {len(buyuk)} harf (en cok 7) — kadrajdan tasar")
        us = p.get("urunSahne") if p.get("klipTuru") == "urunsahne" else None
        if us:
            et = (us.get("etiket") or {}).get("metin", "")
            sinir = 16 if us.get("x", 40) >= 54 else 24   # urun saga kaymissa (panelli) etikete yer az
            if len(et) > sinir:
                H.append(f"{i + 1}. plan: urun sahnesi etiketi '{et}' {len(et)} harf (en cok {sinir})")
            for c in us.get("cagrilar") or []:
                if len(c.get("metin", "")) > 16:
                    H.append(f"{i + 1}. plan: urun sahnesi cagrisi '{c['metin']}' cok uzun (en cok 16)")
    # ayni yazi tekrar etmesin (10 final: "DEIN ZAHLER SAGT DIR WEITER NUR" uc kez geldi)
    gor = {}
    for i, p in enumerate(pl):
        t = " ".join(((p.get("yazi") or {}).get("metin") or "").lstrip("!").upper().split())
        if t:
            if t in gor:
                H.append(f"{i + 1}. plan: yazi '{t}' {gor[t]}. planda da var — tekrar")
            else:
                gor[t] = i + 1
    # bos plan
    for i, p in enumerate(pl):
        if T[i] in ("resim", "video") and not p.get("vurgu") and not (p.get("yazi") or {}).get("metin") and (p.get("canli") or {}).get("tip") != "urun":
            H.append(f"{i + 1}. plan bos (yazi da animasyon da yok)")
    # sag kutu acikken sagdaki yazi
    et = [(x["bas"], x["bas"] + x["sure"]) for x in b["katmanlar"] if x["tip"] == "etiket"]
    for i, p in enumerate(pl):
        if (p.get("yazi") or {}).get("yer") in ("TR", "BR") and any(p["bas"] < e1 and p["bit"] > e0 for e0, e1 in et):
            H.append(f"{i + 1}. plan: yazi sagda, sag kutuyla cakisiyor")
    # sag kutu (sag alt, x>~62 %, y>~64 %) acikken animasyon paneli sag-alta uzaniyor (17 part02: ladeforce 60,40 kutunun altina girdi)
    for i, p in enumerate(pl):
        if not any(p["bas"] < e1 and p["bit"] > e0 for e0, e1 in et):
            continue
        for v in p.get("vurgu", []):
            for nx, ny in (v.get("noktalar") or [])[:1]:
                if nx + 30 > 62 and ny + 33 > 64:
                    H.append(f"{i + 1}. plan: '{v['tip']}' paneli ({nx:.0f},{ny:.0f}) sag kutuyla cakisiyor — yukari/sola al")
    # abone dugmesi egik panelin ustune binmesin (17 final: "60 Mon." satiri dugmenin altinda kaldi)
    ab = [(x["bas"], x["bas"] + x["sure"]) for x in b["katmanlar"] if x["tip"] == "abone"]
    for i, p in enumerate(pl):
        if any(v["tip"] == "egik" for v in p.get("vurgu", [])) and any(p["bas"] < e1 and p["bit"] > e0 for e0, e1 in ab):
            H.append(f"{i + 1}. plan: abone dugmesi egik veri panelinin ustune biniyor")
    for i, p in enumerate(pl):
        cv = p.get("canli")
        if p.get("klipTuru") == "canli" and not cv:
            H.append(f"{i + 1}. plan canli sahne ama icerik atanmadi")
        if p.get("klipTuru") == "urunsahne" and not (cv and cv.get("tip") == "urun"):
            H.append(f"{i + 1}. plan: urun sahnesi CANLI degil (ek hareket yok) — kullanici 'tek urun, hani baska animasyon' dedi")
        if cv and cv.get("tip") == "urun" and cv.get("mod") is None:
            H.append(f"{i + 1}. plan: canli urun sahnesinde ek hareket modu yok")
        if cv and cv.get("tip") == "urun" and not cv.get("cagrilar"):
            H.append(f"{i + 1}. plan canli urun sahnesinde cagri yok")
        if cv and cv.get("tip") == "ikinci" and not cv.get("klip"):
            H.append(f"{i + 1}. plan ikinci acinin klibi yok")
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
