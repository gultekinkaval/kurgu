r"""Prompt kontrol listesinin OTOMATIK maddeleri (bkz. '— PROMPT KONTROL LİSTESİ.md').

  python hat/prompt_denetle.py <video_klasoru>            # denetim; KALDI varsa cikis 1
  python hat/prompt_denetle.py <video_klasoru> --soz      # + her resim slotunda soylenen soz (anlatim kontrolu icin)
  python hat/prompt_denetle.py <video_klasoru> --soz part05

Neden (2026-12-02, 14 Blutdruck): promptlar kurallar okunarak yaziliyordu ama olculmuyordu; hook'ta cihaza 'monitor'
deyince Flow arkaya ekran koydu, sahneler soze degil tahmini saniyeye gore dagitildi. Olculebilen her sey burada.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import script_ayristir  # noqa: E402

PLAN = 5.0
hatalar: list[str] = []
uyarilar: list[str] = []


def hata(s): hatalar.append(s)
def uyari(s): uyarilar.append(s)


def slotlar(metin: str):
    """promptlar/<bolum>.txt -> [(no, tur, govde)]"""
    p = re.split(r"\n# -+ (\d+)\s+([ARCF])\n", "\n" + metin)
    return [(int(p[i]), p[i + 1], p[i + 2]) for i in range(1, len(p), 3)]


def alan(govde: str, ad: str) -> str | None:
    m = re.search(rf"^{ad}: (.*)$", govde, re.M)
    return m.group(1).strip() if m else None


def kelimeler(k: Path, bolum: str):
    f = k / "uretim" / "zaman" / f"{bolum}_kelime.json"
    if not f.exists():
        return None
    return json.loads(f.read_text(encoding="utf-8"))


def soz(kel, a, b):
    out = []
    for w in kel:
        t = w.get("bas", w.get("start", 0))
        if a <= t < b:
            out.append((w.get("k") or w.get("kelime") or w.get("word") or w.get("metin") or "").strip())
    return " ".join(out)


def marka_kelimeleri(k: Path) -> set[str]:
    s = set()
    for b in script_ayristir(k / "metin.txt"):
        for parca in re.split(r"[\s+/]+", b.urun or ""):
            parca = parca.strip(".,").lower()
            if len(parca) >= 4 and not parca.isdigit():
                s.add(parca)
    return s


RESIM_ZORUNLU = {
    "adam yuz blogu": "not a similar-looking man",
    "kiyafet": "He wears",
    "tek kare": "not a collage",
    "yazi/rakam yasagi": "no numbers",
}
FLOW_ZORUNLU = {
    "insansiz": "No people at all",
    "never morph": "morph",
    "arka plan yasagi": "no screen",
}
FLOW_YASAK = [r"\bmonitors?\b", r"\bTV\b", r"\bscreens?\b(?! TV)", r"plugs? (it )?into", r"wall socket", r"\bhands? (hold|grab|press)"]


def resim_denetle(ad: str, no: int, p: str, marka: set[str], ekranli: bool):
    for etiket, cumle in RESIM_ZORUNLU.items():
        if cumle not in p:
            hata(f"{ad} resim {no}: {etiket} cumlesi yok")
    dusuk = p.lower().replace("clean-shaven", "")  # 19 Ever Clean: adam blogundaki 'clean-shaven' marka degil
    for m in marka:
        if re.search(rf"\b{re.escape(m)}\b", dusuk):
            hata(f"{ad} resim {no}: marka/model adi '{m}'")
    if ekranli and "no readable digits" not in dusuk and "only glows" not in dusuk:
        uyari(f"{ad} resim {no}: ekranli urun ama 'no readable digits / only glows' yok")
    if re.search(r"(product|device|monitor)[^.]{0,60}out of focus", dusuk):
        hata(f"{ad} resim {no}: urun odak disi")


def flow_denetle(ad: str, no: str, p: str, hook: bool):
    for etiket, cumle in FLOW_ZORUNLU.items():
        if cumle.lower() not in p.lower():
            hata(f"{ad} video {no}: {etiket} cumlesi yok")
    temiz = re.sub(r"[Nn]o screen, TV, display panel, billboard or wall[^.]*\.", "", p)
    temiz = re.sub(r"no screen, no TV, no display panel[^.]*\.", "", temiz)
    for y in FLOW_YASAK:
        if re.search(y, temiz):
            hata(f"{ad} video {no}: yasak ifade /{y}/")
    if hook and not p.startswith("Animate the starting image"):
        hata(f"{ad} video {no}: hook videosu 'Animate the starting image' ile baslamiyor")


def uret_oku(f: Path) -> dict[str, str]:
    if not f.exists():
        return {}
    s = f.read_text(encoding="utf-8")
    return {m.group(1): m.group(2).strip() for m in re.finditer(r"^(\d{2})\)\n(.+?)(?=\n\d{2}\)\n|\Z)", s, re.M | re.S)}


def main() -> int:
    a = sys.argv[1:]
    if not a:
        print(__doc__); return 1
    k = Path(a[0])
    sozGoster = "--soz" in a
    yalniz = [x for x in a[1:] if not x.startswith("--")]
    marka = marka_kelimeleri(k)
    ekranli = True  # urunun ekrani var mi: promptta 'display' geciyorsa
    pdir, udir = k / "promptlar", k / "uret"

    if not (pdir / "ANIMASYON_PLANI.md").exists():
        hata("promptlar/ANIMASYON_PLANI.md yok")
    if not (k / "TURKCE_NOT.md").exists():
        uyari("TURKCE_NOT.md yok")
    if not (k / "referans").is_dir() or not any((k / "referans").iterdir()):
        hata("referans/ bos")
    for f in udir.glob("*_VIDEO.txt"):
        if f.stem != "hook_VIDEO" and not uret_oku(f):
            hata(f"bos video dosyasi: uret/{f.name} (sil)")

    # HOOK
    hr, hv = uret_oku(udir / "hook_RESIM.txt"), uret_oku(udir / "hook_VIDEO.txt")
    if len(hv) < 2:
        hata(f"hook: {len(hv)} video promptu (2 olmali)")
    if len(hr) < len(hv):
        hata(f"hook: {len(hr)} baslangic resmi < {len(hv)} video")
    for no, p in hv.items():
        flow_denetle("hook", no, p, hook=True)
    # Insansiz kurali yalniz Flow BASLANGIC KARELERI icin (ayni numarali video var).
    # Hook'un duz plan resminde adam olabilir (kullanici 2026-12-04, 15 Gasheizung imza resmi);
    # o zaman yuz blogu sart.
    for no, p in hr.items():
        if no in hv:
            if "No people at all" not in p:
                hata(f"hook resim {no}: insansiz cumlesi yok (Flow baslangic karesi)")
        elif "No people at all" not in p and "not a similar-looking man" not in p:
            hata(f"hook resim {no}: ne insansiz cumlesi ne adam yuz blogu var")
        if re.search(r"\bmonitors?\b|\bTV\b", re.sub(r"[Nn]othing stands behind[^.]*\.[^.]*\.", "", p)):
            hata(f"hook resim {no}: 'monitor/TV' kelimesi (Flow arkaya ekran koyuyor)")

    # PARTLAR
    for f in sorted(pdir.glob("*.txt")):
        ad = f.stem
        if ad == "hook" or (yalniz and ad not in yalniz):
            continue
        sl = slotlar(f.read_text(encoding="utf-8"))
        if not sl:
            continue
        kel = kelimeler(k, ad)
        if kel is None:
            hata(f"{ad}: kelime zamani yok (montaj.py zamanla + kelime) — sahne soze gore yazilamaz")
        yazilar: dict[str, int] = {}
        resimler = []
        for no, tur, govde in sl:
            p = alan(govde, "prompt") or ""
            if "<<" in govde:
                hata(f"{ad} slot {no}: doldurulmamis yer tutucu")
            y = alan(govde, "yazi")
            if y:
                y0 = y.split("|")[0].lstrip("!").strip()
                yazilar[y0] = yazilar.get(y0, 0) + 1
                if len(y0.split()) > 4:
                    uyari(f"{ad} slot {no}: yazi {len(y0.split())} kelime: '{y0}'")
            # Baslik harfi urun videosu (klip) slotunda da 'R'; asil tur 'tur:' satirinda (16 Galaxy Watch).
            if tur == "R" and (alan(govde, "tur") or "resim") == "resim":
                resimler.append((no, p, govde))
                resim_denetle(ad, no, p, marka, ekranli and "display" in p.lower())
            elif tur == "F" and p and not p.startswith("—"):
                flow_denetle(ad, str(no), p, hook=False)
        for y0, n in yazilar.items():
            if n > 1:
                uyari(f"{ad}: ayni yazi {n} kez: '{y0}'")
        u = uret_oku(udir / f"{ad}_RESIM.txt")
        if len(u) != len(resimler):
            hata(f"{ad}: uret/ {len(u)} resim, promptlar/ {len(resimler)} resim")
        if sozGoster and kel:
            print(f"\n##### {ad} — her resim slotunda soylenen soz")
            for i, (no, p, govde) in enumerate(resimler, 1):
                bas = (no - 1) * PLAN
                sahne = re.sub(r"^.*?volumetric light\.\s*", "", p)[:150]
                print(f" R{i:02d} slot {no:>2} {bas:>5.0f}s  SOZ: {soz(kel, bas, bas + PLAN)}")
                print(f"                      SAHNE: {sahne}")

    print("\n== PROMPT DENETIMI")
    for u_ in uyarilar:
        print("  uyari:", u_)
    for h in hatalar:
        print("  HATA :", h)
    if hatalar:
        print(f"PROMPT DENETIMI KALDI ({len(hatalar)} hata, {len(uyarilar)} uyari)")
        return 1
    print(f"PROMPT DENETIMI GECTI ({len(uyarilar)} uyari)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
