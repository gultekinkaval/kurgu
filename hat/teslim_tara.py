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
  * derinlik efekti acik plan (burun/kol yirtigi)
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
        if p.get("efekt"):
            sorun.append(f"EFEKT p{i:02d}: derinlik efekti acik ({p['efekt']}) — yirtik riski")
        for v in p.get("vurgu") or []:
            n = v.get("noktalar") or []
            if v["tip"] in ("cubuk", "karsilastirma") and n and n[0][0] > 60:
                sorun.append(f"TASMA p{i:02d} {v['tip']} x=%{n[0][0]:.0f}: rakam ekrandan cikar")
        h = (p.get("yazi") or {}).get("hedef")
        if h and h.get("y", 100) < 30:
            sorun.append(f"CIZGI p{i:02d}: hedef y=%{h['y']:.0f} — yuz/kafa bolgesi olabilir, kareye bak")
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
