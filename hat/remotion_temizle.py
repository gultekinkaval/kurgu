"""
Remotion'in Temp'e biraktigi paket klasorlerini siler.

Remotion her render/still'de projeyi (public/ dahil, 2-5 GB) Temp altinda
remotion-webpack-bundle-* klasorune kopyalar ve Windows'ta silmiyor.
2026-12-08: 15 Kasim'dan beri 5.275 klasor, 268 GB birikmisti; Defender
ve Windows Arama bunlari taradigi icin bilgisayar yavaslamis, acilis
uzamisti.

    yeni_bitenler(once)  -> bu islemin olusturdugu klasorleri siler
    eskileri(saat=6)     -> 6 saatten eski artiklari siler (elle still,
                            yarida kalan render)

Dikkat: render tek basina calisir kurali var; ayni anda iki render varsa
biri bitince digerinin paketini silebilir.
"""

import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

DESEN = "remotion-*"


def _klasorler() -> set[Path]:
    return {p for p in Path(tempfile.gettempdir()).glob(DESEN) if p.is_dir()}


def anlik() -> set[Path]:
    return _klasorler()


def _sil(liste) -> tuple[int, float]:
    n, boyut = 0, 0
    for p in liste:
        try:
            boyut += sum(f.stat().st_size for f in p.rglob("*") if f.is_file())
        except OSError:
            pass
        shutil.rmtree(p, ignore_errors=True)
        if not p.exists():
            n += 1
    return n, boyut / 1e9


def yeni_bitenler(once: set[Path]) -> None:
    n, gb = _sil(_klasorler() - once)
    if n:
        print(f"   temp temizlendi: {n} remotion klasoru, {gb:.1f} GB")


def eskileri(saat: float = 6) -> None:
    sinir = time.time() - saat * 3600
    n, gb = _sil([p for p in _klasorler() if p.stat().st_mtime < sinir])
    if n:
        print(f"   eski temp temizlendi: {n} remotion klasoru, {gb:.1f} GB")


if __name__ == "__main__":
    eskileri(float(sys.argv[1]) if len(sys.argv) > 1 else 6)
