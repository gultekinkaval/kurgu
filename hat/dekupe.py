"""Urun fotografinin arka planini siler (rembg + BiRefNet, bilgisayarda, bedava).

Amac: Flow urunu bastan cizip bozuyordu (kuyruk, ters donme, bosa kredi).
Amazon'daki gercek urun fotografi dekupe edilir, urun kendi
animasyonumuzda dondurulur/isiklandirilir; urun hic bozulmaz.

Ilk calistirmada model iner (~224 MB, C:\\Users\\<kullanici>\\.rembg).
Resim basina ~9 sn (islemci).

Kullanim:
  python hat/dekupe.py URUN.jpg URUN_DEKUPE.png [--model birefnet-general]
  python hat/dekupe.py --klasor GIRIS_KLASOR CIKIS_KLASOR
"""
import argparse
from pathlib import Path

from PIL import Image
from rembg import new_session, remove


def main() -> None:
    a = argparse.ArgumentParser()
    a.add_argument("giris")
    a.add_argument("cikis")
    a.add_argument("--model", default="birefnet-general-lite",
                   help="birefnet-general-lite (224 MB, hizli) ya da birefnet-general (daha iyi, ~1 GB)")
    a.add_argument("--klasor", action="store_true")
    o = a.parse_args()
    ses = new_session(o.model)
    if o.klasor:
        cikis = Path(o.cikis)
        cikis.mkdir(parents=True, exist_ok=True)
        for p in sorted(Path(o.giris).iterdir()):
            if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
                remove(Image.open(p), session=ses).save(cikis / (p.stem + ".png"))
                print("ok", p.name)
    else:
        Path(o.cikis).parent.mkdir(parents=True, exist_ok=True)
        remove(Image.open(o.giris), session=ses).save(o.cikis)
        print("ok", o.cikis)


if __name__ == "__main__":
    main()
