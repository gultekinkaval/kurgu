r"""Uzun videolari 5 saniyelik PLANLARA boler ve dogru adla yazar.

IKI KAYNAK
  flow_ham\<bolum>\  Flow'da uretilen 8 saniyelik videolar.
                     8 sn = 12 kredi. Ortadan bolununce bir uretimden
                     IKI plan cikiyor, kredi yariya iniyor.
  urun_ham\<bolum>\  Urunun kendi tanitim videosu (Amazon sayfasindan).
                     Uzunlugu ne olursa olsun 5 saniyelik parcalara
                     bolunur. Kredi tutmaz.

Ikisi de ayni islemden gecer: kaynak PARCA_SURE'lik dilimlere ayrilir,
her dilim --sure uzunluguna yayilir.

DOSYA ADI
Plan dosya adlarini SLOT NUMARASINDAN uretiyor (resim p04.png, klip
k03.mp4, flow f08.mp4 — bkz. plan_kur.py TUR_DOSYA). Bu yuzden burada
kaynak dosya adi kullanilamaz: promptlar\<bolum>.txt okunur, o turun
slot numaralari sirayla alinir ve parcalar o numaralarla yazilir.
Kaynaklar ADA GORE siralanir; sirayi sen belirlersin.

YAVASLATMA — OLCULDU (4 sn -> 5 sn):
    setpts (basit)      1,5 sn islem   kareleri %20,2 DONUYOR
    minterpolate blend  1,8 sn islem   donma yok, sapma 0,30
    minterpolate mci     66 sn islem   donma yok, sapma 0,21
mci en temizi ama klip basina 66 saniye; bes partta ~55 dakika eder ve
6 saat hedefini yer. Varsayilan blend. Gercek goruntude hayalet
gorulurse --mci.

Kullanim:
    klip_bol.py <video_klasoru> <bolum>              # ikisini de boler
    klip_bol.py <video_klasoru> part01 --tur flow
    klip_bol.py <video_klasoru> part01 --sure 4      # yeniden zamanlama yok
"""

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

FPS = 25
RIFE = Path(__file__).resolve().parent.parent / "kit" / "araclar" / "rife" / "rife-ncnn-vulkan.exe"
PARCA_SURE = 4.0           # kaynaktan alinan dilim
UZANTILAR = (".mp4", ".mov", ".webm", ".m4v", ".mkv")   # 05: urun videolari mkv geldi

# tur -> (ham klasor, hedef klasor, dosya onegi)
TUR = {
    "flow": ("flow_ham", "flow", "f"),
    "urun": ("urun_ham", "klip", "k"),
}
# prompt dosyasindaki 'tur:' degeri
PROMPT_TURU = {"flow": "flow", "urun": "klip"}

SLOT_BASLIK = re.compile(r"^#\s*-+\s*(\d+)")
TUR_SATIRI = re.compile(r"^\s*tur:\s*(\w+)")


def slot_numaralari(promptYolu: Path, promptTuru: str) -> list[int]:
    """promptlar/<bolum>.txt icindeki o turun slot numaralari, sirayla."""
    if not promptYolu.exists():
        return []
    numaralar, simdiki = [], None
    for satir in promptYolu.read_text(encoding="utf-8-sig").splitlines():
        b = SLOT_BASLIK.match(satir)
        if b:
            simdiki = int(b.group(1))
            continue
        t = TUR_SATIRI.match(satir)
        if t and simdiki is not None and t.group(1) == promptTuru:
            numaralar.append(simdiki)
            simdiki = None
    return numaralar


def sure_oku(yol: Path) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(yol)], capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def dilim_yaz(kaynak: Path, cikti: Path, bas: float, uzunluk: float,
              hedefSure: float, mci: bool, kirp: float = 0.0,
              kose: str = "solust", hareket: str = "") -> None:
    """kaynak[bas : bas+uzunluk] dilimini hedefSure uzunlugunda yazar.

    kirp > 0 ise kadrajin SOL UST kosesinden o oranda kesilir ve
    goruntu yeniden 1920x1080'e buyutulur. Amac uretici logosunu
    kadrajdan atmak: HOMCOM'un tanitim videosunda logo HER KAREDE
    sol ustte duruyor. Bizim grafiklerimizin altinda onlarin
    grafikleri olmaz.
    """
    if abs(hedefSure / uzunluk - 1.0) < 0.01:
        suzgec = f"fps={FPS}"
    else:
        # minterpolate son parcali kareyi dusuruyor: tam 5,00 istenince
        # 4,92 cikiyor ve planin sonunda siyah kaliyordu. Hedefi biraz
        # ASIRIP cikista TAM hedefSure'de kesiyoruz.
        oran = (hedefSure + 0.2) / uzunluk
        kip = ("mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
               if mci else "mi_mode=blend")
        suzgec = f"setpts={oran}*PTS,minterpolate=fps={FPS}:{kip}"

    # Once 1920x1080'e otur, sonra gerekiyorsa logo kosesinden kirp ve
    # tekrar buyut. Sirasi onemli: kirpma sabit olcu uzerinden hesaplanir.
    #
    # KOSE SECILEBILIR: HOMCOM logosu SOL ustte, KAMINIO'nunki SAG
    # ustte duruyordu. Tek koseye gomulu kirpma ikincisini kesmiyordu.
    olcek = ("scale=1920:1080:force_original_aspect_ratio=increase,"
             "crop=1920:1080")
    if kirp > 0:
        k = min(0.35, max(0.0, kirp))
        yeniBoy = int(1080 * (1 - k)) // 2 * 2
        yeniEn = int(yeniBoy * 16 / 9) // 2 * 2
        # Logo SOL ustteyse saga kayarak kirp, SAG ustteyse sola.
        x = (1920 - yeniEn) if kose.startswith("sol") else 0
        y = (1080 - yeniBoy) if kose.endswith("ust") else 0
        olcek += (f",crop={yeniEn}:{yeniBoy}:{x}:{y}"
                  f",scale=1920:1080:flags=lanczos")

    # KAMERA HAREKETI — urun videosundaki DONMALARI kapatir.
    #
    # Ureticinin tanitim videosunda kamera sabit duran bolumler var;
    # olculdu, KAMINIO'nun bir parcasinda karelerin %40'i donuk cikti
    # (scratchpad/donma.py). Yavaslatma bunu daha da belirginlestiriyor.
    # Goruntuyu %12 buyutup kadraji klip boyunca kaydiriyoruz: kaynak
    # sabit olsa bile kamera duruyormus gibi gorunmuyor. Yon klipten
    # klibe degisiyor, hep ayni tarafa kaymasin.
    if hareket:
        B = 1.12
        gw, gh = int(1920 * B) // 2 * 2, int(1080 * B) // 2 * 2
        px, py = gw - 1920, gh - 1080
        ilerle = f"(t/{max(hedefSure, 0.1):.3f})"
        yonler = {
            "lr": (f"{px}*{ilerle}", f"{py}/2"),
            "rl": (f"{px}*(1-{ilerle})", f"{py}/2"),
            "ud": (f"{px}/2", f"{py}*{ilerle}"),
            "du": (f"{px}/2", f"{py}*(1-{ilerle})"),
        }
        hx, hy = yonler.get(hareket, yonler["lr"])
        olcek += (f",scale={gw}:{gh}:flags=lanczos"
                  f",crop=1920:1080:'{hx}':'{hy}'")

    cikti.parent.mkdir(parents=True, exist_ok=True)
    # 2026-11-29: RIFE (yapay zeka ara kare, GTX 1650 Vulkan) — mci kadar temiz, cok daha hizli. Varsa onu kullan.
    if RIFE.exists() and abs(hedefSure / uzunluk - 1.0) >= 0.01 and os.environ.get("RIFE", "1") == "1":
        import shutil, tempfile
        tmp = Path(tempfile.mkdtemp(prefix="rife_"))
        try:
            (tmp / "g").mkdir(); (tmp / "c").mkdir()
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{bas}", "-t", f"{uzunluk}", "-i", str(kaynak),
                            "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080", str(tmp / "g" / "%06d.png")],
                           check=True, capture_output=True)
            n = int(round(hedefSure * FPS)) + 2
            subprocess.run([str(RIFE), "-i", str(tmp / "g"), "-o", str(tmp / "c"), "-n", str(n), "-m", str(RIFE.parent / "rife-v4.6")],
                           check=True, capture_output=True, cwd=str(RIFE.parent))
            r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(tmp / "c" / "%08d.png"),
                                "-vf", olcek, "-t", f"{hedefSure}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
                                "-pix_fmt", "yuv420p", str(cikti)], capture_output=True, text=True)
            if r.returncode == 0:
                return
        except subprocess.CalledProcessError:
            pass
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-y",
         "-ss", f"{bas}", "-t", f"{uzunluk}", "-i", str(kaynak),
         "-vf", f"{suzgec},{olcek}",
         "-an", "-t", f"{hedefSure}",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
         "-pix_fmt", "yuv420p", str(cikti)],
        capture_output=True, text=True)
    if r.returncode != 0:
        satirlar = r.stderr.strip().splitlines()
        raise RuntimeError(satirlar[-1][:160] if satirlar else "ffmpeg hatasi")


def tur_isle(k: Path, bolum: str, tur: str, hedefSure: float,
             mci: bool, yeniden: bool, kirp: float = 0.0,
             atlaSon: float = 0.0, tek: bool = False,
             kose: str = "solust") -> tuple[int, int]:
    hamAd, hedefAd, onek = TUR[tur]
    hamDizin = k / hamAd / bolum
    if not hamDizin.is_dir():
        return 0, 0

    kaynaklar = sorted(p for p in hamDizin.iterdir()
                       if p.suffix.lower() in UZANTILAR)
    if not kaynaklar:
        return 0, 0

    numaralar = slot_numaralari(k / "promptlar" / f"{bolum}.txt",
                                PROMPT_TURU[tur])
    if not numaralar:
        print(f"  ! promptlar/{bolum}.txt icinde '{PROMPT_TURU[tur]}' "
              f"slotu yok — once prompt_taslak.py calistir")
        return 0, 0

    # Butun kaynaklardan cikacak dilimleri sirayla uret
    dilimler: list[tuple[Path, float, float]] = []
    for kay in kaynaklar:
        toplam = sure_oku(kay)
        # Sonda buyuk filigran olabiliyor; o kisim hic alinmaz.
        toplam = max(0.0, toplam - atlaSon)
        if toplam < PARCA_SURE * 0.9:
            print(f"  ! {kay.name} {toplam:.1f} sn — bolmeye kisa, atlandi")
            continue
        # TABAN DEGIL YUVARLAMA. Flow'un "8 saniye"si 7,9 sn olarak
        # iniyor; taban bolme 7.9//4 = 1 veriyordu ve her video ikiye
        # bolunmek yerine tek parca kaliyordu — kredi kazancinin
        # tamami ucup gidiyordu. Yuvarlama 2 veriyor, dilimler 3,95 sn.
        #
        # tek=True: HIC BOLME. Hook'ta iki Flow videosu tam 8 saniye
        # kalip 8,8'e yayiliyor; orada bolmek giris temposunu kiriyor.
        adet = 1 if tek else max(1, round(toplam / PARCA_SURE))
        pay = toplam / adet                  # dilimler esit bolunsun
        for i in range(adet):
            dilimler.append((kay, i * pay, pay))

    if len(dilimler) < len(numaralar):
        print(f"  ! {len(numaralar)} {tur} slotu var ama kaynaklardan "
              f"{len(dilimler)} parca cikiyor — {len(numaralar) - len(dilimler)}"
              f" slot bos kalacak")
    if len(dilimler) > len(numaralar):
        print(f"  not: {len(dilimler)} parca var, {len(numaralar)} slot "
              f"kullanilacak")

    yapilan = 0
    for no, (kay, bas, uz) in zip(numaralar, dilimler):
        cikti = k / hedefAd / bolum / f"{onek}{no:02d}.mp4"
        if cikti.exists() and not yeniden:
            continue
        try:
            # Yon klipten klibe donuyor: hep ayni tarafa kaymasin
            yon = ("lr", "rl", "ud", "du")[yapilan % 4]
            dilim_yaz(kay, cikti, bas, uz, hedefSure, mci, kirp,
                      kose, yon if tur == "urun" else "")
            yapilan += 1
            print(f"  {cikti.name:<10} <- {kay.name} "
                  f"[{bas:4.1f}-{bas + uz:4.1f}] -> {hedefSure:.1f} sn")
        except RuntimeError as e:
            print(f"  ! {cikti.name}: {e}")
    return yapilan, len(kaynaklar)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("bolum")
    ap.add_argument("--tur", choices=list(TUR), default=None,
                    help="yalniz bu tur (varsayilan: ikisi de)")
    ap.add_argument("--sure", type=float, default=5.0,
                    help="her planin suresi (4 verilirse yeniden "
                         "zamanlama yapilmaz, kayipsiz olur)")
    # MCI VARSAYILAN (2026-11-20). blend iki kareyi ust uste bindirip
    # hayalet yapiyordu (03 final: yuruyen adamin etrafinda ikinci
    # siluet). Hizli ama hayaletli eski yol icin --blend.
    ap.add_argument("--mci", action="store_true", default=True,
                    help="hareket kestirimli yavaslatma (varsayilan)")
    ap.add_argument("--blend", dest="mci", action="store_false",
                    help="hizli kare karistirma; hayalet yapar")
    ap.add_argument("--kirp", type=float, default=0.0,
                    help="urun videosunun sol ust kosesinden bu "
                         "oranda kes; uretici logosunu kadrajdan "
                         "atmak icin (ornek 0.15)")
    ap.add_argument("--atla-son", dest="atla_son", type=float,
                    default=0.0,
                    help="urun videosunun son N saniyesini kullanma")
    ap.add_argument("--kose", default="solust",
                    choices=["solust", "sagust", "solalt", "sagalt"],
                    help="uretici logosu hangi kosede; --kirp o "
                         "koseyi atar (HOMCOM solust, KAMINIO sagust)")
    ap.add_argument("--tek", action="store_true",
                    help="her kaynagi BOLMEDEN tek plan yap; hook'ta "
                         "iki Flow videosu boyle kullaniliyor")
    ap.add_argument("--yeniden", action="store_true")
    a = ap.parse_args()

    k = Path(a.klasor)
    if not k.is_dir():
        print(f"klasor yok: {k}")
        return 1

    turler = [a.tur] if a.tur else list(TUR)
    toplam = kaynakSayisi = 0
    for t in turler:
        print(f"\n{t}:")
        y, ks = tur_isle(k, a.bolum, t, a.sure, a.mci, a.yeniden,
                         a.kirp if t == 'urun' else 0.0,
                         a.atla_son if t == 'urun' else 0.0,
                         a.tek, a.kose)
        toplam += y
        kaynakSayisi += ks if t == "flow" else 0

    print(f"\n{toplam} plan uretildi")
    if kaynakSayisi:
        print(f"Flow: {kaynakSayisi} uretim = {kaynakSayisi * 12} kredi "
              f"({kaynakSayisi * 2} plan)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
