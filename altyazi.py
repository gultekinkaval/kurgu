"""
Videodan / sesten altyazi (.srt) uretir.

Kullanim:
    .venv\\Scripts\\python.exe altyazi.py video.mp4
    .venv\\Scripts\\python.exe altyazi.py video.mp4 --dil en --model small
"""

import argparse
import os
import sys
from pathlib import Path


def _cuda_dll_yollarini_ekle() -> None:
    """pip ile kurulan cuBLAS / cuDNN DLL'lerini Windows'un DLL arama yoluna ekler."""
    if os.name != "nt":
        return
    kok = Path(__file__).resolve().parent / ".venv" / "Lib" / "site-packages" / "nvidia"
    if not kok.is_dir():
        kok = Path(sys.prefix) / "Lib" / "site-packages" / "nvidia"
    dizinler = [str(p) for p in sorted(kok.glob("*/bin")) if p.is_dir()]
    for bin_dizini in dizinler:
        try:
            os.add_dll_directory(bin_dizini)
        except OSError:
            pass
    # ctranslate2 DLL'leri klasik LoadLibrary ile yukluyor; o da PATH'e bakar.
    if dizinler:
        os.environ["PATH"] = os.pathsep.join(dizinler) + os.pathsep + os.environ.get("PATH", "")


_cuda_dll_yollarini_ekle()

from faster_whisper import WhisperModel  # noqa: E402


def zaman(saniye: float) -> str:
    ms = int(round(saniye * 1000))
    sa, ms = divmod(ms, 3_600_000)
    dk, ms = divmod(ms, 60_000)
    sn, ms = divmod(ms, 1000)
    return f"{sa:02d}:{dk:02d}:{sn:02d},{ms:03d}"


def cihaz_sec(istenen: str):
    if istenen != "auto":
        return istenen, ("float16" if istenen == "cuda" else "int8")
    try:
        import ctranslate2

        if ctranslate2.get_cuda_device_count() > 0:
            return "cuda", "float16"
    except Exception:
        pass
    return "cpu", "int8"


def main() -> int:
    p = argparse.ArgumentParser(description="Whisper ile altyazi uretir")
    p.add_argument("girdi", help="Video veya ses dosyasi")
    p.add_argument("-o", "--cikti", help="Cikti .srt yolu (varsayilan: girdi ile ayni ad)")
    p.add_argument("--model", default="large-v3-turbo", help="Whisper modeli")
    p.add_argument("--dil", default="tr", help="Dil kodu, 'auto' ile otomatik algila")
    p.add_argument("--cihaz", default="auto", choices=["auto", "cuda", "cpu"])
    a = p.parse_args()

    girdi = Path(a.girdi)
    if not girdi.exists():
        print(f"Dosya bulunamadi: {girdi}", file=sys.stderr)
        return 1

    cikti = Path(a.cikti) if a.cikti else girdi.with_suffix(".srt")
    cihaz, tip = cihaz_sec(a.cihaz)
    print(f"Cihaz: {cihaz} ({tip}) | Model: {a.model}", file=sys.stderr)

    model = WhisperModel(a.model, device=cihaz, compute_type=tip)
    bolumler, bilgi = model.transcribe(
        str(girdi),
        language=None if a.dil == "auto" else a.dil,
        vad_filter=True,
        beam_size=5,
    )
    print(f"Dil: {bilgi.language} | Sure: {bilgi.duration:.1f} sn", file=sys.stderr)

    satirlar = []
    for i, b in enumerate(bolumler, 1):
        metin = b.text.strip()
        print(f"[{zaman(b.start)} -> {zaman(b.end)}] {metin}", file=sys.stderr)
        satirlar.append(f"{i}\n{zaman(b.start)} --> {zaman(b.end)}\n{metin}\n")

    cikti.write_text("\n".join(satirlar), encoding="utf-8")
    print(f"\nYazildi: {cikti} ({len(satirlar)} satir)", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
