r"""Bolumun teslim dosyasini birlestirir: render (goruntu + efekt sesleri) + ses karisimi (konusma + muzik).

Belgesel ses tasarimi (Belgesel2.tsx -> BolumSesleri) efekt seslerini render'in ICINE koyuyor.
Eski teslim komutu '-map 0:v -map 1:a' bu sesi atiyordu; burada iki ses birlikte karistirilir.
Render'da ses yoksa eskisi gibi yalniz karisim kullanilir.

Kullanim:
    teslim_birlestir.py <video_klasoru> <bolum>         # uretim/parca/<bolum>.mp4 + uretim/karisim/<bolum>.m4a
                                                        #   -> teslim/<bolum>/<bolum>_tam.mp4
"""
import subprocess
import sys
from pathlib import Path


def ses_var(yol: Path) -> bool:
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index",
                        "-of", "csv=p=0", str(yol)], capture_output=True, text=True)
    return bool(r.stdout.strip())


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 1
    k, b = Path(sys.argv[1]), sys.argv[2]
    vid = k / "uretim" / "parca" / f"{b}.mp4"
    kar = k / "uretim" / "karisim" / f"{b}.m4a"
    cik = k / "teslim" / b / f"{b}_tam.mp4"
    cik.parent.mkdir(parents=True, exist_ok=True)
    if not vid.exists() or not kar.exists():
        print(f"eksik: {vid if not vid.exists() else kar}")
        return 1
    if ses_var(vid):
        # efektler konusmanin altinda kalsin: efekt 0,9, karisim 1,0; normalize kapali (ses seviyesi dusmesin)
        komut = ["ffmpeg", "-v", "error", "-y", "-i", str(vid), "-i", str(kar),
                 "-filter_complex", "[0:a]volume=0.9[e];[1:a][e]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.97[a]",
                 "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(cik)]
        print("   efekt sesleri + karisim")
    else:
        komut = ["ffmpeg", "-v", "error", "-y", "-i", str(vid), "-i", str(kar), "-map", "0:v", "-map", "1:a",
                 "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(cik)]
        print("   yalniz karisim (renderda ses yok)")
    r = subprocess.run(komut)
    if r.returncode == 0:
        print(f"Yazildi: {cik}")
    return r.returncode


if __name__ == "__main__":
    raise SystemExit(main())
