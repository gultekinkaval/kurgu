"""
KONTROL SAYFASI — her plandan bir kare, tek sayfada.

Videoyu render etmeden once yerlesim hatalarini yakalar:
  - vurgu bosluga konmus mu
  - sis/kor urunu kapatiyor mu
  - ok yanlis yeri mi gosteriyor
  - yazilar ust uste binmis mi

Remotion'i BIR KEZ paketler, sonra her plan icin tek kare alir.
Boylece 35 planlik bir bolum ~1 dakikada kontrol edilir.

Kullanim:
    kontrol.py <video_klasoru>                  # tum bolumler
    kontrol.py <video_klasoru> --bolum part05   # yalniz bir bolum
    kontrol.py <video_klasoru> --sutun 5
"""

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render import tasi  # noqa: E402

KOK = Path(__file__).resolve().parent.parent
ANIMASYON = KOK / "animasyon"
PAKET = ANIMASYON / ".kontrol-paket"

KARE_EN = 480            # kontrol sayfasindaki tek karenin genisligi
SERIT = 34               # altina yazilan bilgi seridinin yuksekligi
BOSLUK = 8


def _yazitipi(punto: int) -> ImageFont.ImageFont:
    for ad in ("segoeui.ttf", "arial.ttf", "tahoma.ttf"):
        yol = Path("C:/Windows/Fonts") / ad
        if yol.exists():
            try:
                return ImageFont.truetype(str(yol), punto)
            except OSError:
                pass
    return ImageFont.load_default()


def public_esitle() -> None:
    """Paketin kendi public kopyasini guncel public ile esitler.

    Remotion 'bundle' sirasinda public/ klasorunu pakete KOPYALAR.
    Sonradan public'te bir dosya duzeltilirse paket eski kopyayi
    sunmaya devam eder; disaridaki dosyayi ne kadar duzeltsen de
    render eski bozuk kopyayi okur. (Bir kez p21.mp4 yarim yazildi,
    uc ayri duzeltme denemesi bu yuzden hicbir sey degistirmedi.)
    """
    kaynak = ANIMASYON / "public"
    hedef = PAKET / "public"
    if not kaynak.is_dir() or not hedef.is_dir():
        return
    sayi = 0
    for d in kaynak.rglob("*"):
        if not d.is_file():
            continue
        h = hedef / d.relative_to(kaynak)
        # Yalniz boyuta bakmak yetmiyor: plan.json duzenlenince boyutu
        # ayni kalabiliyor, paket eski plani sunmaya devam ediyordu
        # (yazi yeri degistigi halde sayfa degismedi). Tarihe de bak.
        if (h.exists()
                and h.stat().st_size == d.stat().st_size
                and h.stat().st_mtime >= d.stat().st_mtime):
            continue
        h.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(d, h)
        sayi += 1
    if sayi:
        print(f"   paket public esitlendi: {sayi} dosya")


def kaynak_yeni_mi() -> bool:
    """animasyon/src pakettan SONRA degistiyse True.

    public_esitle yalniz public/ klasorunu esitliyor; DERLENMIS KOD
    pakette duruyor. Kaynak degisip paket yenilenmeyince kontrol
    sayfasi ESKI koda gore cikiyordu — Elektrokamin part04'te font
    degisikligi render'a girdigi halde kontrol sayfasinda hala eski
    italik serif goruluyordu. Sayfaya bakip onay vermek, cikacak
    olanı gormeden onay vermek demekti.
    """
    src = ANIMASYON / "src"
    if not src.is_dir() or not PAKET.exists():
        return True
    enYeniKaynak = max((p.stat().st_mtime for p in src.rglob("*")
                        if p.is_file()), default=0)
    paketJs = [p for p in PAKET.rglob("*.js") if p.is_file()]
    enYeniPaket = max((p.stat().st_mtime for p in paketJs), default=0)
    return enYeniKaynak > enYeniPaket


def paketle(yeniden: bool) -> bool:
    """Remotion'i bir kez paketle; sonraki kareler bunu kullanir."""
    if PAKET.exists() and not yeniden and kaynak_yeni_mi():
        print("   kaynak degismis — paket yenileniyor")
        yeniden = True
    if PAKET.exists() and not yeniden:
        print(f"   mevcut paket kullaniliyor: {PAKET.name}")
        public_esitle()
        return True
    if PAKET.exists():
        shutil.rmtree(PAKET)
    print("   paketleniyor (bir kez)")
    r = subprocess.run(
        ["npx", "remotion", "bundle", "--out-dir", str(PAKET), "--quiet"],
        cwd=ANIMASYON, shell=True,
    )
    return r.returncode == 0


def kare_al(kare: int, hedef: Path) -> bool:
    r = subprocess.run(
        ["npx", "remotion", "still", str(PAKET), "Video", str(hedef.resolve()),
         "--frame", str(kare), "--quiet"],
        cwd=ANIMASYON, shell=True,
    )
    return r.returncode == 0 and hedef.exists()


def sayfa_kur(kareler: list[tuple[Path, str]], cikti: Path, sutun: int) -> None:
    """Kareleri izgaraya diz, her birinin altina sira no ve bilgi yaz."""
    if not kareler:
        return
    ilk = Image.open(kareler[0][0])
    oran = ilk.height / ilk.width
    kw, kh = KARE_EN, int(KARE_EN * oran)
    satir = (len(kareler) + sutun - 1) // sutun

    en = sutun * kw + (sutun + 1) * BOSLUK
    boy = satir * (kh + SERIT) + (satir + 1) * BOSLUK
    sayfa = Image.new("RGB", (en, boy), (18, 20, 24))
    ciz = ImageDraw.Draw(sayfa)
    yt = _yazitipi(19)
    ytk = _yazitipi(15)

    for i, (yol, bilgi) in enumerate(kareler):
        sx = i % sutun
        sy = i // sutun
        x = BOSLUK + sx * (kw + BOSLUK)
        y = BOSLUK + sy * (kh + SERIT + BOSLUK)
        with Image.open(yol) as im:
            sayfa.paste(im.convert("RGB").resize((kw, kh), Image.LANCZOS), (x, y))
        # Sira numarasi SAG ust kosede — sol ustte logo var, onu kapatmasin
        ciz.rectangle([x + kw - 52, y, x + kw, y + 30], fill=(10, 12, 16))
        ciz.text((x + kw - 42, y + 5), f"{i + 1}", font=yt, fill=(240, 246, 255))
        ciz.text((x + 4, y + kh + 7), bilgi, font=ytk, fill=(176, 192, 208))

    cikti.parent.mkdir(parents=True, exist_ok=True)
    sayfa.save(cikti)
    print(f"\nKontrol sayfasi: {cikti.resolve()}")
    print(f"   {len(kareler)} kare, {sutun} sutun")


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("klasor")
    p.add_argument("--bolum", help="part05, hook, final... (bos = hepsi)")
    p.add_argument("--sutun", type=int, default=5)
    p.add_argument("--yeniden-paketle", action="store_true")
    a = p.parse_args()

    k = Path(a.klasor)
    planYol = k / "uretim" / "plan.json"
    if not planYol.exists():
        print("plan.json yok — once 'plan' asamasini calistir")
        return 1

    print("-- dosyalar tasiniyor")
    plan = tasi(k)
    fps = plan["video"]["fps"]

    print("-- paket")
    if not paketle(a.yeniden_paketle):
        print("   paketleme basarisiz")
        return 1

    gecici = k / "uretim" / "kontrol" / "_kare"
    if gecici.exists():
        shutil.rmtree(gecici)
    gecici.mkdir(parents=True)

    secilen = []
    for b in plan["bolumler"]:
        ad = f"part{b['no']}" if b.get("tur") == "part" and b.get("no") else b.get("ad", "?")
        if a.bolum and a.bolum.lower() not in (ad.lower(), str(b.get("ad", "")).lower()):
            continue
        secilen.append((ad, b))

    if not secilen:
        print(f"Bolum bulunamadi: {a.bolum}")
        return 1

    kareler: list[tuple[Path, str]] = []
    for ad, b in secilen:
        planlar = b.get("planlar", [])
        print(f"\n-- {ad}: {len(planlar)} plan")
        for i, pl in enumerate(planlar):
            orta = (pl["bas"] + pl["bit"]) / 2
            kare = int(round(orta * fps))
            hedef = gecici / f"{ad}_{i:03d}.png"
            if not kare_al(kare, hedef):
                print(f"   kare alinamadi: {ad} #{i + 1}")
                continue
            vurgular = ",".join(v["tip"] for v in pl.get("vurgu", []))
            bilgi = (f"{pl['bas']:.0f}-{pl['bit']:.0f}s  {pl.get('gorsel') or 'klip'}"
                     f"  {pl.get('kamera', '')}  [{vurgular}]")
            kareler.append((hedef, bilgi[:72]))
            print(f"   {i + 1:>3}. {bilgi}")

    etiket = a.bolum or "tumu"
    sayfa_kur(kareler, k / "uretim" / "kontrol" / f"{etiket}.png", a.sutun)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
