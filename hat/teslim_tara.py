r"""Teslim oncesi tarama — kullanicidan ONCE hatayi bul.

03_heated_jacket_en'de kullanicinin teslimden sonra buldugu her hata
burada bir kontrol:
  * ekranda videonun dilinde olmayan yazi (Ingilizce videoda Almanca
    bant, abone dugmesi)
  * rakam bicimi (en: 1,547 / 4.77 — de: 1.547 / 4,77); virgullu
    rakam eski kodda "0 LB" basiyordu
  * kadrajdan tasan grafik (cubuk/karsilastirma x > %60 -> rakam
    ekran disinda kaliyordu)
  * yazi cizgisinin hedefi yuz bolgesinde (yakin cekimde "gogus"
    tahmini agza dusuyordu)
  * derinlik efekti KAPALI resim plani (resim kendi icinde hareket etmez)
  * render edilmis dosyada: saniye saniye keskinlik ve her 2 sn'de
    bir kare iceren kontrol paftasi -> GOZLE bak

    teslim_tara.py <video_klasoru> <bolum>            # plan + teslim dosyasi
    teslim_tara.py <video_klasoru> <bolum> --dosya X  # baska bir mp4
"""
import argparse
import json
import re
import subprocess
import sys

import numpy as np
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

ALMANCA = re.compile(r"\b(DER|DIE|DAS|UND|NICHT|IHR|SEID|DANKE|LINKS IN DER|"
                     r"BESCHREIBUNG|ABONN\w*|LIKEN|STUNDEN|STERNE|BEWERTUNG\w*|"
                     r"JETZT|MIT|OHNE|FÜR|AUF)\b", re.I)
INGILIZCE = re.compile(r"\b(THE|AND|WITH|WITHOUT|HOURS|REVIEWS|STARS|"
                       r"DESCRIPTION|SUBSCRIBE|THANKS|FOR)\b", re.I)


def dil_bul(k: Path) -> str:
    y = k / "dil.txt"
    if y.exists() and y.read_text(encoding="utf-8-sig").strip():
        return y.read_text(encoding="utf-8-sig").strip().lower()
    return "en" if k.name.endswith("_en") else "de"


def bolum_bul(plan: dict, ad: str) -> dict | None:
    for b in plan["bolumler"]:
        bad = (f"part{b['no']}" if b.get("tur") == "part" and b.get("no")
               else b.get("tur", ""))
        if bad == ad:
            return b
    return None


def metinler(b: dict):
    for k in b.get("katmanlar", []):
        if k.get("metin"):
            yield "katman", k["metin"]
    for e in b.get("etiket", []) or []:
        yield "etiket", e
    for i, p in enumerate(b.get("planlar", []), 1):
        if (p.get("yazi") or {}).get("metin"):
            yield f"p{i:02d} yazi", p["yazi"]["metin"]
        for v in p.get("vurgu") or []:
            if v.get("metin"):
                yield f"p{i:02d} {v['tip']}", v["metin"]


def plan_tara(k: Path, ad: str) -> list[str]:
    plan = json.loads((k / "uretim" / "plan.json").read_text(encoding="utf-8-sig"))
    dil = dil_bul(k)
    sorun = []
    if plan["video"].get("dil", "de") != dil:
        sorun.append(f"plan.json video.dil={plan['video'].get('dil')} ama klasor dili {dil}")
    b = bolum_bul(plan, ad)
    if not b:
        return [f"bolum yok: {ad}"]
    for yer, m in metinler(b):
        if dil == "en" and ALMANCA.search(m):
            sorun.append(f"DIL  {yer}: Almanca kelime: {m}")
        if dil == "de" and INGILIZCE.search(m) and not ALMANCA.search(m):
            sorun.append(f"DIL  {yer}: Ingilizce gorunuyor: {m}")
        if dil == "en" and re.search(r"(?<![\d.,])\d+,\d{1,2}(?!\d)", m):
            sorun.append(f"RAKAM {yer}: ondalik virgul (en'de nokta olmali): {m}")
        if dil == "en" and re.search(r"(?<![\d.,])\d{1,3}\.\d{3}(?!\d)", m):
            sorun.append(f"RAKAM {yer}: binlik nokta (en'de virgul olmali): {m}")
        # cubuk'un son alani doluluk ORANI (0.3), ekrana yazilmaz
        mg = "|".join(m.split("|")[:-1]) if yer.endswith("cubuk") else m
        if dil == "de" and re.search(r"(?<![\d.,])\d+\.\d{1,2}(?!\d)", mg) and "|" in m:
            sorun.append(f"RAKAM {yer}: ondalik nokta (de'de virgul olmali): {m}")
    for i, p in enumerate(b.get("planlar", []), 1):
        # Derinlik efekti 2026-11-21'de yeniden acildi (leke ve kafa
        # kesilmesi efekt.py'de duzeltildi). Resim planinda efekt
        # YOKSA resim kendi icinde hareket etmez — onu bildir.
        if p.get("gorsel") and not p.get("efekt"):
            sorun.append(f"EFEKT p{i:02d}: derinlik efekti yok — resim tek parca kayar (efekt.py --bolum)")
        for v in p.get("vurgu") or []:
            n = v.get("noktalar") or []
            if v["tip"] in ("cubuk", "karsilastirma") and n and n[0][0] > 60:
                sorun.append(f"TASMA p{i:02d} {v['tip']} x=%{n[0][0]:.0f}: rakam ekrandan cikar")
        h = (p.get("yazi") or {}).get("hedef")
        if h and h.get("y", 100) < 30:
            sorun.append(f"CIZGI p{i:02d}: hedef y=%{h['y']:.0f} — yuz/kafa bolgesi olabilir, kareye bak")
    return sorun


# Grafik dikdortgenleri (1920x1080, piksel): (sol, ust) noktadan acilir.
GRAFIK_OLCU = {"cubuk": (640, 90, -50), "karsilastirma": (780, 150, 0),
               "akku": (609, 305, 0), "laufzeit": (624, 342, 0),
               "rohrspanne": (682, 348, 0), "tiefe": (696, 290, 0), "karton": (493, 342, 0),
               "spannung": (624, 305, 0), "drehzahl": (537, 363, 0),
               "spo2": (522, 479, 0), "pulswelle": (696, 363, 0), "perfusion": (682, 319, 0),
               "toleranz": (682, 334, 0), "messdauer": (435, 421, 0),
               "fehlerliste": (725, 452, 0), "helligkeit": (682, 363, 0), "drehen": (551, 464, 0),
               "rang": (754, 305, 0), "unruhe": (696, 421, 0), "garantie": (696, 354, 0), "bewertung": (682, 342, 0),
               "fieber": (638, 290, 0), "messzeit": (493, 276, 0), "speicher": (580, 420, 0),
               "datenblatt": (667, 261, 0), "abstand": (638, 305, 0), "modus": (609, 261, 0),
               "vielseitig": (682, 325, 0),
               # 08 Starthilfe
               "strichliste": (609, 363, 0), "amperesalat": (638, 450, 0), "hubraum": (682, 342, 0), "ampvhub": (928, 522, 0), "lumen": (754, 345, 0), "ladestand": (682, 363, 0), "kaelte": (653, 363, 0), "whrechnung": (928, 334, 0), "gewicht": (682, 363, 0), "kabel": (725, 305, 0), "zwoelfvolt": (682, 363, 0), "fahrzeugschein": (725, 363, 0),
               "thermo": (479, 435, 0), "zonen": (609, 479, 0), "mah": (725, 300, 0)}


def cakisma_tara(k: Path, ad: str) -> list[str]:
    """Yazi kutusu yuze, grafik adama biniyor mu? (04 part03: 'yazi adamin
    yuzune denk gelmis'). Kaynak kare uzerinde: adam = netlik haritasi,
    bas = adamin ust %35'i. Flow'da uc kare."""
    import cv2
    import yazi_yeri as yy
    plan = json.loads((k / "uretim" / "plan.json").read_text(encoding="utf-8-sig"))
    b = bolum_bul(plan, ad)
    sorun = []
    for i, p in enumerate(b.get("planlar", []), 1):
        y = p.get("yazi") or {}
        v = (p.get("vurgu") or [None])[0]
        if not y.get("metin") and not v:
            continue
        if p.get("klipTuru") == "klip":
            continue
        if p.get("gorsel"):
            img = cv2.imread(str(k / "gorsel" / ad / p["gorsel"]))
            kareler = [img] if img is not None else []
        else:
            kareler = yy.klip_kareleri(k, ad, p.get("klip") or "")
        if not kareler:
            continue
        ozne = np.zeros((yy.BOY, yy.EN), bool); bas = np.zeros((yy.BOY, yy.EN), bool)
        for fr in kareler:
            e = yy.ozne_engeli(fr)
            ozne |= e > 0
            bas |= e > 1.5          # ozne_engeli bas bolgesini 4 kat agirlikla isaretler
        def oran(x0, y0, w, h, m):
            x0, y0 = max(0, int(x0)), max(0, int(y0))
            x1, y1 = min(yy.EN, int(x0 + w)), min(yy.BOY, int(y0 + h))
            if x1 <= x0 or y1 <= y0:
                return 0.0
            return float(m[y0:y1, x0:x1].mean())
        if y.get("metin") and y.get("yer"):
            kw, kh = yy.kutu_olcusu(y["metin"], y.get("fontNo", 0))
            K_ = yy.KENAR
            yer = {"TL": (K_, K_), "TC": ((yy.EN - kw) // 2, K_), "TR": (yy.EN - kw - K_, K_),
                   "ML": (K_, (yy.BOY - kh) // 2), "MR": (yy.EN - kw - K_, (yy.BOY - kh) // 2),
                   "BL": (K_, yy.BOY - kh - K_), "BC": ((yy.EN - kw) // 2, yy.BOY - kh - K_),
                   "BR": (yy.EN - kw - K_, yy.BOY - kh - K_)}.get(y["yer"])
            if yer:
                ob = oran(yer[0] + yy.PAY, yer[1] + yy.PAY, kw - 2 * yy.PAY, kh - 2 * yy.PAY, bas)
                if ob > 0.15:
                    sorun.append(f"CAKISMA p{i:02d} yazi '{y['metin']}' ({y['yer']}): yuz/bas bolgesine %{ob*100:.0f} biniyor")
        if v and v.get("tip") in GRAFIK_OLCU and v.get("noktalar"):
            w, h, dy = GRAFIK_OLCU[v["tip"]]
            x = v["noktalar"][0][0] / 100 * yy.EN; yv = v["noktalar"][0][1] / 100 * yy.BOY + dy
            if v["tip"] not in ("cubuk", "karsilastirma"):
                x = min(max(x, 40), yy.EN - w - 40); yv = min(max(yv, 40), yy.BOY - h - 40)
            oo = oran(x, yv, w, h, ozne)
            if oo > 0.30:
                sorun.append(f"CAKISMA p{i:02d} grafik {v['tip']}: adamin ustune %{oo*100:.0f} biniyor")
    return sorun


def dosya_tara(dosya: Path, cikti: Path) -> list[str]:
    import cv2
    c = cv2.VideoCapture(str(dosya))
    fps = c.get(cv2.CAP_PROP_FPS) or 25
    i, keskin = 0, []
    while True:
        ok, f = c.read()
        if not ok:
            break
        if i % int(fps) == 0:
            g = cv2.cvtColor(cv2.resize(f, (960, 540)), cv2.COLOR_BGR2GRAY)
            keskin.append((i // int(fps), cv2.Laplacian(g, cv2.CV_64F).var()))
        i += 1
    c.release()
    sorun = []
    if keskin:
        ort = sorted(v for _, v in keskin)[len(keskin) // 2]
        dusuk = [s for s, v in keskin if v < ort * 0.35]
        if dusuk:
            sorun.append(f"KESKINLIK: ortancanin %35'inin altinda: {dusuk} sn — kareye bak "
                         f"(loş sahne de dusuk cikar)")
    # Kontrol paftasi: her 2 sn bir kare
    cikti.parent.mkdir(parents=True, exist_ok=True)
    # Butun bolum tek paftada: 6x6 ilk 72 sn'de kesiyordu (part05 ikinci
    # yarisi gozden kaciyordu). Satir sayisi sureye gore.
    satir = max(1, -(-int(i / fps / 2) // 8))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(dosya), "-vf",
                    f"fps=0.5,scale=320:-1,tile=8x{satir}", "-frames:v", "1", str(cikti)])
    sorun.append(f"PAFTA: {cikti}  (her kare 2 sn; gozle bak: yirtik, hayalet, cizgi hedefi)")
    return sorun


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("bolum")
    ap.add_argument("--dosya")
    a = ap.parse_args()
    k = Path(a.klasor)
    sorun = plan_tara(k, a.bolum)
    sorun += cakisma_tara(k, a.bolum)
    dosya = Path(a.dosya) if a.dosya else k / "teslim" / a.bolum / f"{a.bolum}_tam.mp4"
    if dosya.exists():
        sorun += dosya_tara(dosya, k / "uretim" / "tarama" / f"{a.bolum}_pafta.jpg")
    else:
        sorun.append(f"(teslim dosyasi yok: {dosya})")
    print(f"== {a.bolum}: {len(sorun)} madde")
    for s in sorun:
        print("  -", s)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
