"""
Vurgu koordinati koymak icin izgarali kontrol sayfasi.

Her karenin uzerine %10'luk izgara ve kenarlara yuzde etiketleri basar.
Boylece 'motor %34, %61'de' demek goz karari olmaz.

Kullanim:
    izgara.py <video_klasoru> <bolum> <plan_no> [plan_no ...]
"""

import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

KARE_EN = 620
SERIT = 26
BOSLUK = 10


def _yt(punto: int):
    for ad in ("segoeui.ttf", "arial.ttf"):
        y = Path("C:/Windows/Fonts") / ad
        if y.exists():
            try:
                return ImageFont.truetype(str(y), punto)
            except OSError:
                pass
    return ImageFont.load_default()


def kaynak(k: Path, bolum: str, no: int) -> Path | None:
    """Plan numarasina gore resmi veya klip/flow karesini bulur."""
    for uzanti in (".png", ".jpg", ".jpeg"):
        resim = k / "gorsel" / bolum / f"p{no:02d}{uzanti}"
        if resim.exists():
            return resim
    for alt, onek in (("klip", "k"), ("flow", "f")):
        v = k / alt / bolum / f"{onek}{no:02d}.mp4"
        if v.exists():
            cikti = Path(tempfile.gettempdir()) / f"izgara_{bolum}_{no:02d}.png"
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-ss", "2.5", "-i", str(v),
                 "-frames:v", "1", "-update", "1", str(cikti)],
                check=False,
            )
            if cikti.exists():
                return cikti
    return None


def main() -> int:
    if len(sys.argv) < 4:
        print("kullanim: izgara.py <video_klasoru> <bolum> <plan_no> ...")
        return 1
    k = Path(sys.argv[1])
    bolum = sys.argv[2]
    nolar = [int(x) for x in sys.argv[3:]]

    kareler = []
    for no in nolar:
        y = kaynak(k, bolum, no)
        if y is None:
            print(f"  bulunamadi: plan {no}")
            continue
        kareler.append((no, y))
    if not kareler:
        return 1

    ilk = Image.open(kareler[0][1])
    oran = ilk.height / ilk.width
    kw, kh = KARE_EN, int(KARE_EN * oran)
    sutun = 2
    satir = (len(kareler) + sutun - 1) // sutun

    en = sutun * kw + (sutun + 1) * BOSLUK
    boy = satir * (kh + SERIT) + (satir + 1) * BOSLUK
    sayfa = Image.new("RGB", (en, boy), (16, 18, 22))
    ciz = ImageDraw.Draw(sayfa)
    yt = _yt(15)
    ytb = _yt(19)

    for i, (no, yol) in enumerate(kareler):
        sx, sy = i % sutun, i // sutun
        x = BOSLUK + sx * (kw + BOSLUK)
        y = BOSLUK + sy * (kh + SERIT + BOSLUK)
        with Image.open(yol) as im:
            sayfa.paste(im.convert("RGB").resize((kw, kh), Image.LANCZOS), (x, y))

        # %10'luk izgara
        for p in range(10, 100, 10):
            gx = x + kw * p / 100
            gy = y + kh * p / 100
            kalin = (p == 50)
            renk = (255, 230, 120) if kalin else (120, 200, 255)
            ciz.line([(gx, y), (gx, y + kh)], fill=renk, width=2 if kalin else 1)
            ciz.line([(x, gy), (x + kw, gy)], fill=renk, width=2 if kalin else 1)
            ciz.text((gx + 2, y + 2), str(p), font=yt, fill=(255, 255, 255))
            ciz.text((x + 3, gy + 1), str(p), font=yt, fill=(255, 255, 255))

        ciz.rectangle([x, y + kh - 26, x + 60, y + kh], fill=(10, 12, 16))
        ciz.text((x + 8, y + kh - 24), f"{no}", font=ytb, fill=(255, 240, 180))
        ciz.text((x + 4, y + kh + 5), yol.name, font=yt, fill=(170, 190, 205))

    cikti = k / "uretim" / "kontrol" / f"izgara_{bolum}_{nolar[0]:02d}.png"
    cikti.parent.mkdir(parents=True, exist_ok=True)
    sayfa.save(cikti)
    print(cikti.resolve())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
