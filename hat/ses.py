"""
Ses karisimi.

Seslendirme + muzik yatagi. Muzik konusma sirasinda kisilir
(sidechaincompress), part gecislerinde ve intro'da yukselir.

plan.json'daki 'muzik.yukselmeler' araliklari, part aralarindaki
sessiz paylardir: orada konusma yoktur, muzik one cikar.

Kullanim:
    ses.py <video_klasoru>                # butun bolumlerin sesi
    ses.py <video_klasoru> --bolum part05 # tek bolum
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent

# --- Karisim ayarlari ---
KONUSMA_DB = 3.0        # mono -> stereo donusumunde kaybedilen 3 dB geri
# 2026-11-22 kisildi (-19/-9 -> -24/-13): kullanici "muzigi cok yuksek
# yapiyorsun, biraz daha kis"; sonra "az ac" -> -21/-11.
MUZIK_SESSIZ = -21.0    # konusma varken muzigin seviyesi (dB)
MUZIK_YUKSEK = -11.0    # konusma yokken (part gecisi, intro)
DUCK_ORAN = 7           # sidechain sikistirma orani
DUCK_ATAK = 12          # ms
DUCK_BIRAKMA = 420      # ms — konusma bitince muzik yavasca geri gelir


def sure(yol: Path) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(yol)],
        capture_output=True, text=True,
    )
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def muzik_dosyasi(k: Path) -> Path | None:
    d = k / "muzik"
    if not d.is_dir():
        return None
    for u in ("*.mp3", "*.wav", "*.m4a", "*.flac"):
        for p in sorted(d.glob(u)):
            return p
    return None


def karistir(konusma: Path, muzik: Path | None, cikti: Path,
             toplamSure: float) -> bool:
    """Tek bolumun sesini karistirir."""
    cikti.parent.mkdir(parents=True, exist_ok=True)

    if muzik is None:
        # Muzik yoksa yalniz seslendirme — yine de stereo ve seviyeli
        komut = [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(konusma),
            "-af", f"volume={KONUSMA_DB}dB,aformat=channel_layouts=stereo,"
                   f"alimiter=limit=0.97:level=disabled",
            "-c:a", "aac", "-b:a", "192k", str(cikti),
        ]
        return subprocess.run(komut).returncode == 0

    # Muzik konusma boyunca donguye alinir, sonra konusmayla kisilir
    sz = (
        # 0: seslendirme — seviye duzeltmesi + stereo
        f"[0:a]volume={KONUSMA_DB}dB,aformat=channel_layouts=stereo[ses];"
        # yan zincir icin konusmanin bir kopyasi
        f"[ses]asplit=2[sesA][yan];"
        # 1: muzik — dongu, kirp, taban seviye
        f"[1:a]aloop=loop=-1:size=2e9,atrim=0:{toplamSure:.3f},"
        f"aformat=channel_layouts=stereo,volume={MUZIK_SESSIZ}dB[mz];"
        # konusma varken muzigi kis
        f"[mz][yan]sidechaincompress="
        f"threshold=0.03:ratio={DUCK_ORAN}:attack={DUCK_ATAK}:"
        f"release={DUCK_BIRAKMA}:makeup=1[mzd];"
        # birlestir
        # normalize=0 sart: amix varsayilan olarak girdi sayisina boler,
        # yani iki girdide konusma 6 dB kisilir. Seviyeleri biz ayarliyoruz.
        f"[sesA][mzd]amix=inputs=2:duration=first:dropout_transition=0:"
        f"normalize=0,"
        f"alimiter=limit=0.97:level=disabled[cikis]"
    )
    komut = [
        "ffmpeg", "-y", "-v", "error",
        "-i", str(konusma),
        "-i", str(muzik),
        "-filter_complex", sz,
        "-map", "[cikis]",
        "-c:a", "aac", "-b:a", "192k",
        str(cikti),
    ]
    return subprocess.run(komut).returncode == 0


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("klasor")
    p.add_argument("--bolum", help="yalniz bu bolum (part05, hook, final)")
    a = p.parse_args()

    k = Path(a.klasor)
    planYol = k / "uretim" / "plan.json"
    if not planYol.exists():
        print("plan.json yok — once 'plan' asamasini calistir")
        return 1
    plan = json.loads(planYol.read_text(encoding="utf-8"))

    mz = muzik_dosyasi(k)
    print(f"muzik: {mz.name if mz else 'yok'}")
    if mz:
        print(f"   {sure(mz):.1f} sn — bolum boyunca donguye alinacak")

    cikisDizin = k / "uretim" / "karisim"
    yapilan = 0
    for b in plan["bolumler"]:
        if b.get("tur") == "intro":
            continue
        ad = f"part{b['no']}" if b.get("tur") == "part" and b.get("no") else b.get("tur")
        if a.bolum and a.bolum != ad:
            continue
        konusma = k / "ses" / f"{ad}.mp3"
        if not konusma.exists():
            konusma = k / "uretim" / "ses" / f"{ad}.mp3"
        if not konusma.exists():
            print(f"  ! ses yok: {ad}")
            continue
        s = sure(konusma)
        hedef = cikisDizin / f"{ad}.m4a"
        if karistir(konusma, mz, hedef, s):
            print(f"  {ad:<8} {s:>6.1f} sn  -> {hedef.name}")
            yapilan += 1
        else:
            print(f"  ! karisim basarisiz: {ad}")

    print(f"\n{yapilan} bolum karistirildi -> {cikisDizin}")
    return 0 if yapilan else 1


if __name__ == "__main__":
    raise SystemExit(main())
