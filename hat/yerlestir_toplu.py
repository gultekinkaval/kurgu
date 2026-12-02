r"""Indirilen resim ve videolari SIRAYLA slot dosyalarina yerlestirir.

yerlestir.ps1 tek dosya icindi ve eski videonun yolu icine gomuluydu.
Kullanici artik hepsini kendi indirdigi icin toplu calisan bu gerekli.

MANTIK
uret\<bolum>_RESIM.txt'teki 1. prompttan cikan resim, prompt
dosyasindaki 1. 'resim' slotuna gider. Yani INDIRME SIRASI =
LISTE SIRASI. Dosya adlari onemli degil, DEGISTIRME ZAMANI onemli:
dosyalar eskiden yeniye siralanir.

Flow videolari once ikiye bolunur (klip_bol.py), sonra slotlara
girer — bu yuzden buradan gecmezler. Bu betik Flow videolarini
flow_ham\<bolum>\ icine, dogru sirada adlandirarak kopyalar.

1K / 720p indirildiyse tuval olcusune buyutulur ve hafifce
keskinlestirilir (lanczos + unsharp) — bkz. URETIM_HIZI.md 3.

Kullanim:
    yerlestir_toplu.py <video_klasoru> <bolum> --kaynak <indirme_klasoru>
    yerlestir_toplu.py <video_klasoru> part05 --kuru      # denemeden gor
"""

import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from prompt_doku import doldurulmus, slotlari_oku  # noqa: E402

EN, BOY = 2752, 1536          # resim tuvali
RESIM_UZANTI = (".png", ".jpg", ".jpeg", ".webp")
VIDEO_UZANTI = (".mp4", ".mov", ".webm", ".m4v", ".mkv")


SAYI = re.compile(r"(\d+)")


def sirala(dizin: Path, uzantilar) -> list[Path]:
    """Dosyalari dogru sirada verir.

    Adlarda numara VARSA numaraya gore ("1.jpg", "v 3.mp4"), yoksa
    degistirme zamanina gore. Once hep zamana bakiyordu; kullanici
    dosyalari 1..23 diye adlandirinca zamanlar karisik cikti
    (22.jpg, 1.jpg'den once kaydedilmisti) ve eslestirme kayiyordu.
    Numara varsa o kesin bilgidir, zaman degil.
    """
    if not dizin.is_dir():
        return []
    dosyalar = [p for p in dizin.iterdir()
                if p.suffix.lower() in uzantilar]
    if dosyalar and all(SAYI.search(p.stem) for p in dosyalar):
        # AYNI NUMARALI IKI DOSYA = SESSIZ KAYMA.
        # "v 3.mp4" ve "yeni 3.mp4" bir arada durunca ikisi de 3
        # sayiliyor, siralama kayiyor ve DORDUNCUDEN SONRAKI her dosya
        # yanlis slota gidiyordu. Tespit edilince durulur.
        numaralar = [int(SAYI.search(p.stem).group(1)) for p in dosyalar]
        tekrar = {n for n in numaralar if numaralar.count(n) > 1}
        if tekrar:
            esler = ", ".join(sorted(p.name for p in dosyalar
                                     if int(SAYI.search(p.stem).group(1))
                                     in tekrar))
            raise SystemExit(
                f"AYNI NUMARALI DOSYALAR: {esler}\n"
                f"Siralama kayar ve yanlis eslesir. Fazlasini klasorden "
                f"cikar, sonra tekrar calistir.")
        return sorted(dosyalar,
                      key=lambda p: int(SAYI.search(p.stem).group(1)))
    return sorted(dosyalar, key=lambda p: p.stat().st_mtime)


def resim_yaz(kaynak: Path, hedef: Path) -> str:
    """Gerekiyorsa buyut ve keskinlestir, yoksa oldugu gibi kopyala.

    Kucuk resim (Flow 1376 px) artik Real-ESRGAN ile buyutulur
    (hat/buyut.py; kullanici 2026-11-23 "yeni yontem" dedi). Arac
    yoksa ya da hata verirse eski lanczos+unsharp yoluna dusulur.
    """
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width", "-of", "csv=p=0", str(kaynak)],
        capture_output=True, text=True)
    try:
        en = int(r.stdout.strip().split("\n")[0])
    except (ValueError, IndexError):
        en = 0
    hedef.parent.mkdir(parents=True, exist_ok=True)
    # 2026-12-01 (13 part05): Flow'dan 2K (2752) indirilen resim Flow'un KENDI buyutmesi, yumusak; "oldugu gibi"
    # kopyalaninca efekt klibinde bulanik cikti, kullanici buldu. Buyuk gelen resim once 1376'ya indirilir,
    # sonra Real-ESRGAN'dan gecer (eski 1K yoluyla ayni keskinlik).
    if en and en >= EN - 100:
        try:
            from buyut import EXE, buyut
            if EXE.exists():
                ara = hedef.with_name(hedef.stem + "_1376.png")
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(kaynak),
                                "-vf", "scale=1376:768:flags=area", str(ara)], check=True)
                buyut(ara, hedef)
                ara.unlink(missing_ok=True)
                # ESRGAN tek basina az fark etti (13 part05 karsilastirmasi); olculu keskinlestirme (sigma 1,4, guc 0,7)
                # yuz/gozluk/kumasta gozle gorulur netlik verdi, kullanici bulaniklik sikayetinden sonra.
                import cv2, numpy as np
                r = cv2.imread(str(hedef)).astype(np.float32)
                cv2.imwrite(str(hedef), np.clip(r + 0.7 * (r - cv2.GaussianBlur(r, (0, 0), 1.4)), 0, 255).astype(np.uint8))
                return f"{en} -> 1376 -> {EN} (Real-ESRGAN + keskin, 2K yumusakligi)"
        except Exception as e:  # noqa: BLE001
            print(f"  ! Real-ESRGAN olmadi ({e}), oldugu gibi")
    if en and en < EN - 100:
        try:
            from buyut import EXE, buyut
            if EXE.exists():
                buyut(kaynak, hedef)
                return f"{en} -> {EN} (Real-ESRGAN)"
        except Exception as e:  # noqa: BLE001
            print(f"  ! Real-ESRGAN olmadi ({e}), lanczos ile devam")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(kaynak),
             "-vf", f"scale={EN}:{BOY}:flags=lanczos,"
                    f"unsharp=5:5:0.9:5:5:0.0",
             str(hedef)], check=False)
        return f"{en} -> {EN} (buyutuldu)"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(kaynak),
                    "-vf", f"scale={EN}:{BOY}:flags=lanczos", str(hedef)],
                   check=False)
    return f"{en} (oldugu gibi)"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("bolum")
    ap.add_argument("--kaynak", default=None,
                    help="indirme klasoru (varsayilan: Downloads)")
    ap.add_argument("--kuru", action="store_true",
                    help="hicbir sey yazma, ne olacagini goster")
    a = ap.parse_args()

    k = Path(a.klasor)
    kaynak = Path(a.kaynak) if a.kaynak else Path.home() / "Downloads"

    kayitlar = slotlari_oku(k / "promptlar" / f"{a.bolum}.txt")
    if not kayitlar:
        print(f"prompt dosyasi yok: promptlar/{a.bolum}.txt")
        return 1

    resimSlot = [x for x in kayitlar
                 if x["tur"] == "resim" and doldurulmus(x["prompt"])]
    videoSlot = [x for x in kayitlar
                 if x["tur"] == "flow" and doldurulmus(x["prompt"])]

    inenResim = sirala(kaynak, RESIM_UZANTI)
    inenVideo = sirala(kaynak, VIDEO_UZANTI)

    print(f"kaynak: {kaynak}")
    print(f"resim : {len(inenResim)} inen / {len(resimSlot)} slot")
    print(f"video : {len(inenVideo)} inen / {len(videoSlot)} uretim\n")

    if len(inenResim) != len(resimSlot):
        print("! resim sayisi tutmuyor. Fazla/eksik dosya varsa once")
        print("  indirme klasorunu temizle, yoksa eslestirme KAYAR.\n")

    for slot, dosya in zip(resimSlot, inenResim):
        hedef = k / "gorsel" / a.bolum / f"p{slot['no']:02d}.png"
        if a.kuru:
            print(f"  {dosya.name:<40} -> {hedef.name}")
            continue
        bilgi = resim_yaz(dosya, hedef)
        # RENK ESITLEME (2026-12-01, kullanici "2" secti): her resim ayni isik/sicakliga cekilir (hat/renk_esitle.py, guc 0,7).
        # Ham hali gorsel/<bolum>/_ham/ altinda kalir; geri donmek icin oradan kopyala.
        try:
            from renk_esitle import esitle, oku, yaz
            ham = hedef.parent / "_ham" / hedef.name
            ham.parent.mkdir(exist_ok=True)
            shutil.copy2(hedef, ham)
            yaz(hedef, esitle(oku(ham)))
            bilgi += " + renk"
        except Exception as e:  # noqa: BLE001
            bilgi += f" (renk esitlenemedi: {e})"
        print(f"  {dosya.name:<40} -> {hedef.name}   {bilgi}")

    # Flow videolari: ham klasore sirayla, klip_bol.py sonra boler
    hamDizin = k / "flow_ham" / a.bolum
    for i, dosya in enumerate(inenVideo, 1):
        hedef = hamDizin / f"{i:02d}{dosya.suffix.lower()}"
        if a.kuru:
            print(f"  {dosya.name:<40} -> flow_ham/{hedef.name}")
            continue
        hedef.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(dosya, hedef)
        print(f"  {dosya.name:<40} -> flow_ham/{hedef.name}")

    if not a.kuru and inenVideo:
        print(f"\nSimdi: python hat\\klip_bol.py {a.klasor} {a.bolum} "
              f"--tur flow")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
