"""
Gorsel hazirlama asamasi.

plan.json'daki her gorsel icin:
  - ozneyi arka plandan ayirir   -> on_<ad>.png
  - arka plandaki ozneyi siler   -> arka_<ad>.png

Boylece kurguda ikisi farkli hizda hareket edebilir ve grafikler
ozne ile arka plan arasina girebilir.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import plan_oku  # noqa: E402

from PIL import Image, ImageFilter  # noqa: E402
from rembg import new_session, remove  # noqa: E402

# KURAL: on katman, arka planda SILINEN alandan her zaman GENIS olmali.
# Aksi halde iki katman kaydiginda silinmis bolgenin bulanik dolgusu
# oznenin cevresinde halka gibi gorunur.
#
#   on katman   : siluet + ON_GENIS piksel disari
#   silinen alan: siluet + ARKA_GENIS piksel disari
#   ON_GENIS > ARKA_GENIS olmali.
ON_GENIS = 9           # on katman alfasi bu kadar genisletilir
ON_YUMUSAK = 2         # kenar tuyu
ARKA_GENIS = 3         # arka planda silinen alanin genislemesi
ARKA_YUMUSAK = 2
DOLGU_BULANIK = 24


def hazirla(kaynak: Path, onYol: Path, arkaYol: Path, oturum) -> str:
    img = Image.open(kaynak).convert("RGBA")

    # erode_size=0: kesimi icine dogru yemiyoruz, aksine genisletecegiz
    on = remove(
        img, session=oturum, alpha_matting=True,
        alpha_matting_foreground_threshold=250,
        alpha_matting_background_threshold=15,
        alpha_matting_erode_size=0,
    )
    alfa = on.split()[3]

    # On katmani genislet: silinen alani her kenardan tasisin
    genisAlfa = (
        alfa.filter(ImageFilter.MaxFilter(ON_GENIS))
        .filter(ImageFilter.GaussianBlur(ON_YUMUSAK))
    )
    on.putalpha(genisAlfa)
    on.save(onYol)

    arka = img.convert("RGB")
    maske = (
        alfa.filter(ImageFilter.MaxFilter(ARKA_GENIS))
        .filter(ImageFilter.GaussianBlur(ARKA_YUMUSAK))
    )
    Image.composite(
        arka.filter(ImageFilter.GaussianBlur(DOLGU_BULANIK)), arka, maske
    ).save(arkaYol)

    kutu = on.getbbox()
    return f"{kutu}" if kutu else "bos"


def main() -> int:
    if len(sys.argv) < 2:
        print("kullanim: gorsel_hazirla.py <video_klasoru>")
        return 1

    k = Path(sys.argv[1])
    planYol = k / "uretim" / "plan.json"
    if not planYol.exists():
        print("plan.json yok — once 'plan' asamasini calistir")
        return 1

    plan = plan_oku(planYol)
    # (bolum_adi, dosya_adi) — gorseller artik bolum klasorlerinde durur
    gerekli = []
    for b in plan["bolumler"]:
        ad = f"part{b['no']}" if b.get("tur") == "part" and b.get("no") else b.get("tur", "")
        for p in b.get("planlar", []):
            if p.get("gorsel"):
                gerekli.append((ad, p["gorsel"]))
    gerekli = sorted(set(gerekli))

    if not gerekli:
        print("planda gorsel yok")
        return 0

    kaynakDizin = k / "gorsel"
    hedefDizin = k / "uretim" / "hazir"
    hedefDizin.mkdir(parents=True, exist_ok=True)

    print(f"{len(gerekli)} gorsel hazirlanacak\n")
    oturum = new_session("u2net")
    eksik, yapilan, atlanan = [], 0, 0

    for bolum, ad in gerekli:
        kaynak = kaynakDizin / bolum / ad
        if not kaynak.exists():
            eksik.append(f"{bolum}/{ad}")
            continue
        kok = Path(ad).stem
        onYol = hedefDizin / f"on_{kok}.png"
        arkaYol = hedefDizin / f"arka_{kok}.png"
        if onYol.exists() and arkaYol.exists():
            atlanan += 1
            continue
        kutu = hazirla(kaynak, onYol, arkaYol, oturum)
        yapilan += 1
        print(f"  {ad:<14} kesim: {kutu}")

    print(f"\nhazirlanan: {yapilan}   atlanan: {atlanan}")
    if eksik:
        print(f"\nEKSIK GORSEL ({len(eksik)}) — '{kaynakDizin}' icine konmali:")
        for e in eksik:
            print(f"  {e}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
