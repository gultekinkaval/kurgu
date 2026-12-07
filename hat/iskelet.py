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
def aydinlik(resim: str) -> float:
    """Urun PNG'sinin (saydam olmayan kisim) ortalama parlakligi 0..1 — beyaz urun parlatilmasin diye (2026-11-29)."""
    import cv2, numpy as np
    f = Path(__file__).resolve().parent.parent / "animasyon" / "public" / resim
    if not f.exists():
        return 0.5
    a = cv2.imdecode(np.fromfile(str(f), np.uint8), cv2.IMREAD_UNCHANGED)
    m = a[:, :, 3] > 128 if a.ndim == 3 and a.shape[2] == 4 else np.ones(a.shape[:2], bool)
    return round(float(cv2.cvtColor(a[:, :, :3], cv2.COLOR_BGR2GRAY)[m].mean()) / 255, 2)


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
            ic = dict(ic)
            panel = ic.pop("vurgu", None)   # kullanici 2026-11-29: "urun sahnesine de animasyon koy, sade gecme"
            # UrunAksiyon: hud YALNIZ cagrilar, enerji/huzme YALNIZ etiket cizer (part01: enerji'ye cagri verildi, sahne bos kaldi)
            if ef == "hud" and not ic.get("cagrilar") and ic.get("etiket"):
                ic["cagrilar"] = [{**ic.pop("etiket"), "nokta": [0.5, 0.4]}]
            if ef != "hud" and ic.get("cagrilar") and not ic.get("etiket"):
                cg = ic.pop("cagrilar")
                ic["etiket"] = {"metin": " · ".join(c["metin"] for c in cg), "alt": cg[0].get("alt", "")}
            p["urunSahne"] = {"urun": u["resim"], "arka": f"hazir/{B}/{onceki}", "yon": 1 if sayac["urunsahne"] % 2 else -1,
                              "boy": 0.5, "x": 40, "oran": u["oran"], "taraf": 1,
                              "nokta": u.get("nokta", {}).get(ef, [0.5, 0.5]), "efekt": ef, **ic}
            # 2026-11-29 kullanici: "hani baska animasyon" — iskeletteki urun sahnesi de CANLI sahne olarak cizilir (6 ek hareketten biri)
            cg = ic.get("cagrilar") or ([ic["etiket"]] if ic.get("etiket") else [])
            modlar = [0, 1, 2, 3, 4, 5] if u.get("olcu") else [1, 2, 3, 4, 5]
            p["canli"] = {"tip": "urun", "mod": modlar[sayac.setdefault("mod", 0) % len(modlar)], "olcu": u.get("olcu"),
                          "urun": u["resim"], "arka": f"hazir/{B}/{onceki}", "oran": u["oran"],
                          "cagrilar": [{"metin": c.get("metin", ""), "alt": c.get("alt")} for c in cg]}
            sayac["mod"] += 1
            if panel:
                tip, rest = panel.split(" ", 1); xy, metin = rest.split("|", 1)
                x, y = [float(v) for v in xy.strip().split(",")]
                # panelli urun sahnesi: urun saga ve biraz kucuk, etiket/cagri urunun SOLUNA-USTUNE, panel SOL ALTA (ust uste binmesin)
                p["vurgu"] = [{"tip": tip, "noktalar": [[x, 50.0]], "metin": metin.strip(), "bas": 0.4, "sure": round(L - 0.6, 2)}]
                p["urunSahne"].update({"x": 68, "boy": 0.44, "taraf": -1})
        else:
            metin = ic
            if t == "akis":
                metin = f"{ic}|{AKIS_YON[sayac['akis'] % 2]}"; sayac["akis"] += 1
            p["gorsel"] = onceki; p["klipTuru"] = "anim"; p["urunSahne"] = None
            p["vurgu"] = [{"tip": t, "noktalar": [[50.0, 50.0]], "metin": metin, "bas": 0.0, "sure": L}]
    # CANLI SAHNELER (Flow yerine, 2026-11-29): bir canli urun sahnesi, bir ikinci aci, sirayla
    canli_k = list(C.get("canli", [])); ci = 0
    for i, p in enumerate(pl):
        if p.get("klipTuru") != "canli":
            continue
        onceki_p = next((pl[j] for j in range(i - 1, -1, -1) if pl[j].get("gorsel") and pl[j].get("klipTuru") is None), None)
        onceki = onceki_p["gorsel"] if onceki_p else next((x["gorsel"] for x in pl if x.get("gorsel")), None)
        if ci % 2 == 0 and canli_k:
            ic = canli_k.pop(0); u = C["urun"]
            modlar = [0, 1, 2, 3, 4, 5] if u.get("olcu") else [1, 2, 3, 4, 5]   # olcu bilinmiyorsa olcu cizgisi modu yok
            p["canli"] = {"tip": "urun", "mod": modlar[sayac.setdefault("mod", 0) % len(modlar)], "olcu": u.get("olcu"),
                          "urun": ic.get("resim", u["resim"]), "arka": f"hazir/{B}/{onceki}", "oran": ic.get("oran", u["oran"]),
                          "cagrilar": ic.get("cagrilar", []), **({"panel": ic["panel"]} if ic.get("panel") else {})}
            p["yazi"] = None; p["vurgu"] = []; sayac["mod"] += 1   # her canli urun sahnesi FARKLI ek hareket (6'li dongu)
        else:
            ef = (onceki_p or {}).get("efekt")
            p["canli"] = {"tip": "ikinci", "klip": f"efekt/{ef}" if ef else None, "nx": 0.5, "ny": 0.62, "z": 1.7}
            if not ef:
                eksik.append(f"{i + 1}. plan ikinci aci: onceki resmin efekt klibi yok")
        p["gorsel"] = None; p["efekt"] = None; p["onKlip"] = None; p["klip"] = None
        ci += 1
    # ek hareket modlari plan SIRASIYLA dagitilir: art arda iki urun sahnesi ayni hareketi almasin
    # 11 Inhalator (2026-11-30): kadran/telefon/kablo hareketleri Watt gosteriyor (10 priz icin yazildi). Elektrik disi
    # urunlerde icerik "urun": {"modlar": [1, 5]} ile yalniz uygun hareketler secilir. Verilmezse eski davranis.
    modlar = C.get("urun", {}).get("modlar") or ([0, 1, 2, 3, 4, 5] if C.get("urun", {}).get("olcu") else [1, 2, 3, 4, 5])
    for j, p in enumerate([q for q in pl if (q.get("canli") or {}).get("tip") == "urun"]):
        p["canli"]["mod"] = modlar[j % len(modlar)]
        p["canli"]["aydinlik"] = aydinlik(p["canli"]["urun"])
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
    dolan = bos_doldur(k, b, B)
    # urun adi: partin ilk planinda, soylendigi anda
    if B != "final" and C.get("ad"):
        b["katmanlar"] = [x for x in b["katmanlar"] if x["tip"] != "urunadi"]
        # kart: TV belgeseli bolum acilis karti (Video.tsx BolumKarti, 2026-12-01 kullanici "2"); icerikte "kart": False ile eski urun adi yazisi
        b["katmanlar"].insert(0, {"tip": "urunadi", "metin": C["ad"], "bas": b["bas"] + 0.05, "sure": 3.6, "kart": C.get("kart", True)})
    # SAG KUTU (etiket katmani) tam ekran animasyon ve urun sahnesinde GIZLI: parcalara bolunur (part01: Amazon kartina ve urune bindi)
    anim_ar = sorted((p["bas"], p["bit"]) for p in pl if p.get("klipTuru") in ("anim", "urunsahne"))
    yeni = []
    for x in b["katmanlar"]:
        if x["tip"] != "etiket" or x.get("parca"):
            yeni.append(x); continue
        t, son = x["bas"], x["bas"] + x["sure"]
        for s0, e0 in anim_ar + [(son, son)]:
            if e0 <= t:
                continue
            bit_ = min(s0, son)
            if bit_ - t >= 3.0:
                yeni.append({**x, "bas": round(t, 2), "sure": round(bit_ - t, 2), "parca": True})
            t = max(t, e0)
            if t >= son:
                break
    b["katmanlar"] = yeni
    # abone / alt bant tam ekran animasyonun ustune binmez
    ust = sorted((p["bas"], p["bit"]) for p in pl if p.get("klipTuru") in ("anim", "urunsahne"))
    # 17 final: abone dugmesi egik veri panelinin alt satirlarina bindi ("60 Mon." okunmadi) -> abone egikli plandan da kacar
    ust_abone = sorted(ust + [(p["bas"], p["bit"]) for p in pl if any(v["tip"] == "egik" for v in p.get("vurgu", []))])
    for x in b["katmanlar"]:
        if x["tip"] not in ("abone", "altbant"):
            continue
        ust = ust_abone if x["tip"] == "abone" else sorted(q for q in ust_abone if q not in
              [(p["bas"], p["bit"]) for p in pl if any(v["tip"] == "egik" for v in p.get("vurgu", []))])
        for _ in range(8):
            cak = next(((s0, e0) for s0, e0 in ust if s0 < x["bas"] + x["sure"] and e0 > x["bas"]), None)
            if not cak:
                break
            x["bas"] = round(cak[1] + 0.3, 2)
    pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    (k / "uretim" / "kayit").mkdir(parents=True, exist_ok=True)
    (k / "uretim" / "kayit" / f"{B}.json").write_text(json.dumps(b, ensure_ascii=False, indent=1), encoding="utf-8")
    artan = {t: len(v) for t, v in kuyruk.items() if v}
    print(f"  {B}: {sum(1 for t in atur if t)} animasyon yerlesti, {dolan} bos plana yazi, {len(pl)} plan")
    if eksik:
        print(f"  ! icerigi eksik ({len(eksik)}): " + ", ".join(eksik))
    if artan:
        print(f"  not: kullanilmayan icerik {artan}")
    return 1 if eksik else 0


# ---------------------------------------------------------------- bos plan / etiket
HAREKET = ["sirali", "daktilo", "perde", "kelime"]


def prompt_yazilari(k: Path, B: str) -> dict:
    """promptlar/<B>.txt -> {slotNo: yazi metni}"""
    import re
    out, no = {}, None
    for s in (k / "promptlar" / f"{B}.txt").read_text(encoding="utf-8").splitlines():
        m = re.match(r"^#\s*-+\s*(\d+)", s)
        if m:
            no = int(m.group(1)); continue
        if s.startswith("yazi:") and no:
            t = s[5:].split("|")[0].strip().lstrip("!")
            if t and t != "YAZI":
                out[no] = t
    return out


def bos_doldur(k: Path, b: dict, B: str) -> int:
    """KURAL (kullanici 2026-11-29: "bir suru resmi bos gecmissin"): resim/video plani BOS KALMAZ.
    Yazisi ve animasyonu olmayan plana o slotun prompt yazisi, yoksa kullanilmamis bir prompt yazisi konur."""
    # 12 Galaxy Buds: prompttaki zorla-oturan yazi "!METIN", plandaki "METIN" -> ayni yazi farkli sanilip tekrar konuyordu.
    # Karsilastirma '!' ve bosluk/harf buyuklugu atilarak yapilir; konan yaziya '!' tasinmaz.
    nrm = lambda s: " ".join((s or "").lstrip("!").upper().split())
    pl = b["planlar"]; yz = {i: (t or "").lstrip("!").strip() for i, t in prompt_yazilari(k, B).items()}
    kullanilan = {nrm((p.get("yazi") or {}).get("metin")) for p in pl} - {""}
    yedek = [t for _, t in sorted(yz.items()) if t and nrm(t) not in kullanilan]
    n = 0
    for i, p in enumerate(pl):
        if p.get("klipTuru") in ("anim", "urunsahne") or (p.get("canli") or {}).get("tip") == "urun" or p.get("vurgu") or (p.get("yazi") or {}).get("metin"):
            continue
        t = yz.get(i + 1)
        if not t or nrm(t) in kullanilan:
            t = None
            while yedek and t is None:
                aday = yedek.pop(0)
                t = aday if nrm(aday) not in kullanilan else None
        if not t:
            continue
        kullanilan.add(nrm(t))
        p["yazi"] = {"metin": t, "hareket": HAREKET[n % len(HAREKET)], "yer": "TL"}
        n += 1
    return n


def son_duzelt(k: Path, B: str) -> int:
    """yazi yerlesiminden SONRA: sag kutu (etiket) acikken sagdaki yazi sola alinir (part01: yazi etiketin altina girdi)."""
    pj = k / "uretim" / "plan.json"; d = json.loads(pj.read_text(encoding="utf-8")); b = bolum_bul(d, B)
    et = [(x["bas"], x["bas"] + x["sure"]) for x in b["katmanlar"] if x["tip"] == "etiket"]
    n = 0
    for p in b["planlar"]:
        y = p.get("yazi") or {}
        if y.get("yer") in ("TR", "BR") and any(p["bas"] < e1 and p["bit"] > e0 for e0, e1 in et):
            y["yer"] = "TL" if y["yer"] == "TR" else "BL"; n += 1
    pj.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    (k / "uretim" / "kayit" / f"{B}.json").write_text(json.dumps(b, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"  {B}: etiket yaninda {n} yazi sola alindi")
    return 0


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
    if "--son" in sys.argv:
        return son_duzelt(k, B)
    if "--goster" in sys.argv:
        pj = k / "uretim" / "plan.json"
        sure = 225.0
        if pj.exists():
            b = bolum_bul(json.loads(pj.read_text(encoding="utf-8")), B); sure = b["bit"] - b["bas"]
        goster(sure, final=(B == "final")); return 0
    return uygula(k, B)


if __name__ == "__main__":
    sys.exit(main())
