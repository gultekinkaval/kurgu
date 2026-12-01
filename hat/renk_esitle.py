r"""Renk esitleme: Flow resimleri her biri baska isik/renk sicakliginda gelir (biri turuncu, biri mavi).
Her resmin LAB ortalamasini ve kontrastini ORTAK bir hedefe ceker; "tek film" hissi verir.

  python hat/renk_esitle.py GIRIS CIKIS [--guc 0.7] [--sicak 6]
  python hat/renk_esitle.py --klasor <dizin> [--guc 0.7]      # dizindeki png/jpg'leri YERINDE esitler (yedek: _renk_yedek/)

Hedef: L ortalama 50, L sapma 23 (gece/ic mekan karakteri korunsun diye yumusak), a ~ +1, b ~ +sicak (hafif sicak notr).
--guc: farkin ne kadari kapatilsin (0 = dokunma, 1 = hepsi ayni). 0,7 resmin kendi havasini biraz birakir.
Seffaf (dekupe) PNG'lerin alfa kanalina dokunmaz; urun dekupesi ESITLENMEZ (urunun gercek rengi bozulmasin).
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

import cv2
import numpy as np

HEDEF_L, HEDEF_LS, HEDEF_A = 50.0, 23.0, 1.0


def esitle(img: np.ndarray, guc: float = 0.7, sicak: float = 6.0) -> np.ndarray:
    bgr = img[..., :3]
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0] * 100 / 255, lab[..., 1] - 128, lab[..., 2] - 128
    lm, ls = float(L.mean()), float(L.std()) + 1e-6
    # parlaklik: ortalama + kontrast hedefe (guc kadar); asiri karanlik/acik resim tamamen zorlanmaz
    yeni_ls = ls + (HEDEF_LS - ls) * guc * 0.6
    yeni_lm = lm + (HEDEF_L - lm) * guc * 0.7
    L2 = (L - lm) * (yeni_ls / ls) + yeni_lm
    # renk: ortalama a/b kaymasi hedefe (beyaz dengesi), renk doygunlugu korunur
    A2 = A + (HEDEF_A - float(A.mean())) * guc
    B2 = B + (sicak - float(B.mean())) * guc
    out = np.stack([np.clip(L2 * 255 / 100, 0, 255), np.clip(A2 + 128, 0, 255), np.clip(B2 + 128, 0, 255)], -1).astype(np.uint8)
    res = cv2.cvtColor(out, cv2.COLOR_LAB2BGR)
    if img.shape[2] == 4:
        res = np.dstack([res, img[..., 3]])
    return res


def oku(p: Path) -> np.ndarray:
    return cv2.imdecode(np.fromfile(str(p), np.uint8), cv2.IMREAD_UNCHANGED)


def yaz(p: Path, img: np.ndarray) -> None:
    ok, buf = cv2.imencode(p.suffix, img)
    buf.tofile(str(p))


def main() -> int:
    a = sys.argv[1:]
    guc = float(a[a.index("--guc") + 1]) if "--guc" in a else 0.7
    sicak = float(a[a.index("--sicak") + 1]) if "--sicak" in a else 6.0
    if "--klasor" in a:
        d = Path(a[a.index("--klasor") + 1])
        yedek = d / "_renk_yedek"
        yedek.mkdir(exist_ok=True)
        n = 0
        for p in sorted(d.iterdir()):
            if p.suffix.lower() not in (".png", ".jpg", ".jpeg"):
                continue
            img = oku(p)
            if img is None or (img.ndim == 3 and img.shape[2] == 4 and (img[..., 3] < 250).mean() > 0.05):
                continue   # dekupe (seffaf) urun resmi: dokunma
            if not (yedek / p.name).exists():
                shutil.copy2(p, yedek / p.name)
            yaz(p, esitle(oku(yedek / p.name), guc, sicak))
            n += 1
        print(f"{n} resim esitlendi (yedek: {yedek})")
        return 0
    if len(a) < 2:
        print(__doc__)
        return 1
    yaz(Path(a[1]), esitle(oku(Path(a[0])), guc, sicak))
    print(f"yazildi: {a[1]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
