r"""VIDEO ICI SABIT SIRALAMA (kullanici 2026-11-28: "bunu yapmazsak her seferinde ayni seyi konusacagiz").

Bu dosya kurgunun TEK sira kaynagidir. Siralar burada degisir, baska yerde degil.

PART ISKELETI (5 sn'lik planlar):
    1. plan        : GALERI (urunun Amazon resimleri) + urun adi girisi
    orta           : RESIM -> VIDEO -> ANIMASYON -> RESIM -> VIDEO -> ANIMASYON ...
    son plan       : GALERI ("siradaki urun")
  * VIDEO = Flow videosu (8 sn, ikiye bolunur). Iki yarisi ARKA ARKAYA GELMEZ, araya resim+animasyon girer.
    Urunun kendi videosu varsa VIDEO o olur.
  * Animasyondan sonra hep resim gelir: iki animasyon arka arkaya GELMEZ.

ANIMASYON SIRASI (tam ekran, bitince basa doner):
    Amazon karti+buyutec -> Urun sahnesi -> Ikili panel -> Amazon akisi -> Urun sayfasi -> basa
  * Amazon akisi her gelisinde yon degistirir: yan (durur, resim one gelir, buyutec) / capraz (ice dogru agir cekim, durmaz).
  * Urun sahnesi her gelisinde efekt degistirir: hud -> enerji -> huzme.
  * Karar haritasi yalniz finalde (finalin sondan ikinci animasyonu).

RESIM ICI SIRA (adam resminin ustu, bitince basa doner):
    soze bagli yazi -> videoya ozel animasyon -> egik veri paneli -> soze bagli yazi -> bos (nefes)
  * Video planlarina yalniz kisa yazi; animasyon konmaz.

GECIS SIRASI (Video.tsx ile ayni): her 4 plandan biri ITME (sira%4==2), yonu bir yan bir capraz;
    digerleri sirayla: buyuyerek gelme (kucul) -> yumusak -> ani giris (zoom).

Kullanim:
    iskelet.py <video_klasoru> <bolum>          # plan_kur + yazi/senkron/ritim SONRASI: animasyon icerigini ve gecisleri atar
    iskelet.py <video_klasoru> <bolum> --goster # yalniz sirayi yazar, dosyaya dokunmaz
Icerik: video/<klasor>/promptlar/icerik.py  (sablon: hat/sablon/icerik_sablon.py)
Denetim: hat/iskelet_denetle.py
"""
from __future__ import annotations

import json
import runpy
import sys
from pathlib import Path

PLAN = 5.0
ANIM_DONGU = ["amazonkart", "urunsahne", "ikili", "akis", "dokuman"]
AKIS_YON = ["yan", "capraz"]
SAHNE_EFEKT = ["hud", "enerji", "huzme"]
RESIM_DONGU = ["yazi", "ozel", "egik", "yazi", "bos"]
GIRIS_DONGU = ["kucul", None, "zoom"]          # itme olmayan planlarda sirayla (None = yumusak)
UST_SAHNE = ("galeri", "amazonkart", "dokuman", "ikili", "akis", "karar")
TR = {"amazonkart": "Amazon karti", "urunsahne": "Urun sahnesi", "ikili": "Ikili panel", "akis": "Amazon akisi",
      "dokuman": "Urun sayfasi", "galeri": "Galeri", "karar": "Karar haritasi"}


# ---------------------------------------------------------------- sira
def slot_dizisi(sure: float, video: str = "flow") -> list[str]:
    """Bolum suresinden slot turleri: anim / resim / flow(klip)."""
    n = max(7, round(sure / PLAN))
    orta = [("resim", video, "anim")[i % 3] for i in range(n - 2)]
    if orta[-1] == "anim":          # son galeriyle iki animasyon yan yana gelmesin
        orta[-1] = "resim"
    return ["anim"] + orta + ["anim"]


def anim_turleri(slotlar: list[str], final: bool = False) -> list[str]:
    """Her anim slotuna animasyon turu: ilk/son galeri, arasi 5'li dongu."""
    idx = [i for i, t in enumerate(slotlar) if t == "anim"]
    out = {}
    for j, i in enumerate(idx):
        if j == 0 or j == len(idx) - 1:
            out[i] = "galeri"
        else:
            out[i] = ANIM_DONGU[(j - 1) % len(ANIM_DONGU)]
    if final and len(idx) >= 4:
        out[idx[-2]] = "karar"
    return [out.get(i) for i in range(len(slotlar))]


def resim_turleri(slotlar: list[str]) -> list[str | None]:
    out, j = [], 0
    for t in slotlar:
        if t == "resim":
            out.append(RESIM_DONGU[j % len(RESIM_DONGU)]); j += 1
        else:
            out.append(None)
    return out


def itme_mi(sira: int) -> bool:          # Video.tsx planYapisikMi ile ayni
    return sira % 4 == 2


def giris_listesi(n: int) -> list[str | None]:
    out, j = [], 0
    for s in range(n):
        if s == 0 or itme_mi(s):
            out.append(None)
        else:
            out.append(GIRIS_DONGU[j % len(GIRIS_DONGU)]); j += 1
    return out


def gecis_adi(sira: int, giris: str | None) -> str:
    if sira == 0:
        return "-"
    if itme_mi(sira):
        return "itme-yan" if (sira // 4) % 2 == 0 else "itme-capraz"   # Video.tsx YON: yan, capraz sirayla
    return {"kucul": "buyuyerek", "zoom": "ani", None: "yumusak"}[giris]


# ---------------------------------------------------------------- plan.json
def bolum_bul(d: dict, B: str) -> dict:
    return [x for x in d["bolumler"] if (x["tur"] == "final" if B == "final"
            else (x["tur"] == "part" and f"part{x.get('no')}" == B))][0]


def icerik_oku(k: Path, B: str) -> dict:
    f = k / "promptlar" / "icerik.py"
    if not f.exists():
        raise SystemExit(f"! {f} yok — hat/sablon/icerik_sablon.py'den kopyala, bolumu doldur")
    I = runpy.run_path(str(f)).get("ICERIK", {})
    if B not in I:
        raise SystemExit(f"! icerik.py icinde '{B}' yok")
    return I[B]


def uygula(k: Path, B: str) -> int:
    pj = k / "uretim" / "plan.json"
    d = json.loads(pj.read_text(encoding="utf-8"))
    b = bolum_bul(d, B)
    C = icerik_oku(k, B)
    pl = b["planlar"]
    slot = ["anim" if p.get("klipTuru") in ("anim", "urunsahne") or any(v["tip"] in UST_SAHNE for v in p.get("vurgu", []))
            else ("resim" if p.get("gorsel") else "flow") for p in pl]
    atur = anim_turleri(slot, final=(B == "final"))
    kuyruk = {t: list(C.get(t, [])) for t in ANIM_DONGU + ["galeri", "karar"]}
    sayac = {"akis": 0, "urunsahne": 0}
    eksik = []
    for i, p in enumerate(pl):
        t = atur[i]
        if not t:
            continue
        L = round(p["bit"] - p["bas"], 2)
        onceki = next((pl[j]["gorsel"] for j in range(i - 1, -1, -1) if pl[j].get("gorsel")), None) \
            or next((x["gorsel"] for x in pl if x.get("gorsel")), None)
        if not kuyruk[t]:
            eksik.append(f"{i + 1}. plan {TR[t]}")
            continue
        ic = kuyruk[t].pop(0)
        p.update({"yazi": None, "vurgu": [], "efekt": None, "onKlip": None, "klip": None})
        p.pop("punch", None)
        if t == "urunsahne":
            ef = SAHNE_EFEKT[sayac["urunsahne"] % len(SAHNE_EFEKT)]; sayac["urunsahne"] += 1
            u = C["urun"]
            p["gorsel"] = None; p["klipTuru"] = "urunsahne"
            p["urunSahne"] = {"urun": u["resim"], "arka": f"hazir/{B}/{onceki}", "yon": 1 if sayac["urunsahne"] % 2 else -1,
                              "boy": 0.5, "x": 40, "oran": u["oran"], "taraf": 1,
                              "nokta": u.get("nokta", {}).get(ef, [0.5, 0.5]), "efekt": ef, **ic}
        else:
            metin = ic
            if t == "akis":
                metin = f"{ic}|{AKIS_YON[sayac['akis'] % 2]}"; sayac["akis"] += 1
            p["gorsel"] = onceki; p["klipTuru"] = "anim"; p["urunSahne"] = None
            p["vurgu"] = [{"tip": t, "noktalar": [[50.0, 50.0]], "metin": metin, "bas": 0.0, "sure": L}]
    # gecisler
    for s, g in enumerate(giris_listesi(len(pl))):
        pl[s].pop("giris", None)
        if g:
            pl[s]["giris"] = g
    # yazi gorunurken ani yakinlasma yaziyi kadrajdan tasirir
    for p in pl:
        y = p.get("yazi") or {}
        if p.get("punch") is not None and y and p["punch"] > (y.get("bas") or 0) - 3.0:
            p.pop("punch", None)
    # urun adi: partin ilk planinda, soylendigi anda
    if B != "final" and C.get("ad"):
        b["katmanlar"] = [x for x in b["katmanlar"] if x["tip"] != "urunadi"]
        b["katmanlar"].insert(0, {"tip": "urunadi", "metin": C["ad"], "bas": b["bas"] + 0.05, "sure": 3.6})
    # abone / alt bant tam ekran animasyonun ustune binmez
    ust = sorted((p["bas"], p["bit"]) for p in pl if p.get("klipTuru") in ("anim", "urunsahne"))
    for x in b["katmanlar"]:
        if x["tip"] not in ("abone", "altbant"):
            continue
        for _ in range(8):
            cak = next(((s0, e0) for s0, e0 in ust if s0 < x["bas"] + x["sure"] and e0 > x["bas"]), None)
            if not cak:
                break
            x["bas"] = round(cak[1] + 0.3, 2)
    pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    (k / "uretim" / "kayit").mkdir(parents=True, exist_ok=True)
    (k / "uretim" / "kayit" / f"{B}.json").write_text(json.dumps(b, ensure_ascii=False, indent=1), encoding="utf-8")
    artan = {t: len(v) for t, v in kuyruk.items() if v}
    print(f"  {B}: {sum(1 for t in atur if t)} animasyon yerlesti, {len(pl)} plan")
    if eksik:
        print(f"  ! icerigi eksik ({len(eksik)}): " + ", ".join(eksik))
    if artan:
        print(f"  not: kullanilmayan icerik {artan}")
    return 1 if eksik else 0


def goster(sure: float, final: bool = False, video: str = "flow") -> None:
    sl = slot_dizisi(sure, video); at = anim_turleri(sl, final); rt = resim_turleri(sl); gr = giris_listesi(len(sl))
    vno = 0
    for i, t in enumerate(sl):
        if t == "anim":
            ne = TR[at[i]]
        elif t == "resim":
            ne = f"Resim ({ {'yazi': 'soze bagli yazi', 'ozel': 'videoya ozel animasyon', 'egik': 'egik veri paneli', 'bos': 'bos'}[rt[i]] })"
        else:
            vno += 1; ne = f"Video {(vno + 1) // 2}{'a' if vno % 2 else 'b'} (kisa yazi)"
        print(f"  {i + 1:>2}  {gecis_adi(i, gr[i]):<12} {ne}")


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__); return 1
    k, B = Path(sys.argv[1]), sys.argv[2]
    if "--goster" in sys.argv:
        pj = k / "uretim" / "plan.json"
        sure = 225.0
        if pj.exists():
            b = bolum_bul(json.loads(pj.read_text(encoding="utf-8")), B); sure = b["bit"] - b["bas"]
        goster(sure, final=(B == "final")); return 0
    return uygula(k, B)


if __name__ == "__main__":
    sys.exit(main())
