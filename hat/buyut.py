"""Flow resimlerini Real-ESRGAN ile 2752x1536'ya keskin buyutur.

Eskiden lanczos + unsharp ile buyutuyorduk; kucuk resim kirpinca
"bulanik" sikayeti geliyordu. Real-ESRGAN (ncnn/Vulkan, GTX 1650'de
resim basina ~24 sn) kenarlari ve gozlugu net cikariyor ama cildi biraz
"mum" gibi duzlestiriyor. Bu yuzden sonuc, lanczos'la --karisim oraninda
harmanlanir (varsayilan 0.25 lanczos): netlik kalir, cilt dokusu doner.

Kullanim:
  python hat/buyut.py GIRIS.jpg CIKIS.png [--kirp w:h:x:y] [--karisim 0.25]
  python hat/buyut.py --klasor GIRIS_KLASOR CIKIS_KLASOR
"""
import argparse
import subprocess
import tempfile
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
EXE = KOK / "kit" / "araclar" / "realesrgan" / "realesrgan-ncnn-vulkan.exe"
MODELLER = EXE.parent / "models"
HEDEF = (2752, 1536)


def buyut(giris: Path, cikis: Path, kirp: str | None = None, karisim: float = 0.25) -> None:
    w, h = HEDEF
    with tempfile.TemporaryDirectory() as td:
        td = Path(td)
        kaynak = giris
        if kirp:
            kaynak = td / "kirp.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(giris), "-vf", f"crop={kirp}", str(kaynak)], check=True)
        x4 = td / "x4.png"
        subprocess.run([str(EXE), "-i", str(kaynak), "-o", str(x4), "-n", "realesrgan-x4plus", "-m", str(MODELLER)],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        sigdir = f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h}"
        filtre = (f"[0:v]{sigdir}[e];[1:v]{sigdir},unsharp=5:5:0.4[l];"
                  f"[e][l]blend=all_expr='A*{1 - karisim:.3f}+B*{karisim:.3f}'")
        cikis.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(x4), "-i", str(kaynak),
                        "-filter_complex", filtre, str(cikis)], check=True)


def main() -> None:
    a = argparse.ArgumentParser()
    a.add_argument("giris")
    a.add_argument("cikis")
    a.add_argument("--kirp", help="ffmpeg crop: w:h:x:y (kaynak piksel)")
    a.add_argument("--karisim", type=float, default=0.25, help="lanczos payi (0 = saf ESRGAN)")
    a.add_argument("--klasor", action="store_true", help="giris/cikis klasor; tum jpg/png")
    o = a.parse_args()
    if o.klasor:
        dosyalar = sorted(p for p in Path(o.giris).iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png"))
        for p in dosyalar:
            buyut(p, Path(o.cikis) / (p.stem + ".png"), None, o.karisim)
            print("ok", p.name)
    else:
        buyut(Path(o.giris), Path(o.cikis), o.kirp, o.karisim)
        print("ok", o.cikis)


if __name__ == "__main__":
    main()
