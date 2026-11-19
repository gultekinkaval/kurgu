r"""promptlar\<bolum>.txt'ten KULLANICI icin iki temiz liste cikarir.

promptlar\<bolum>.txt makinenin dosyasi: slot turu, kamera, ekran
yazisi, vurgu koordinati, hepsi bir arada. Uretirken bunlara bakmak
gerekmiyor ve araya karisiyorlar.

Bu betik iki dosya yazar:
    uret\<bolum>_RESIM.txt   numarali, yalniz resim promptlari
    uret\<bolum>_VIDEO.txt   numarali, yalniz uretilecek Flow videolari

Yazilmayanlar:
  * urun videosu slotlari — elimizdeki tanitim videosundan kesiliyor
  * Flow videolarinin IKINCI yarisi — ayni uretimden bolunuyor,
    yeniden uretilmiyor

SIRA ONEMLI: indirilen dosyalar SIRAYLA eslestirilecek. 1 numarali
prompttan cikan resim 1 numarali resim slotuna gider. Sirayi bozma,
atlama; bir prompt uretilmeyecekse soyle ki listeyi yeniden
numaralandirayim.

UYARI (bu dosyayi duzenlerken): PowerShell'de
'Set-Content -Encoding utf8' bu dosyayi BOZUYOR — uzun tire "â€”"
oluyor ve filtre calismiyor. Duzenlemeyi dogru arac ile yap.

Kullanim:
    prompt_doku.py <video_klasoru> <bolum>
    prompt_doku.py <video_klasoru> --hepsi
"""

import argparse
import re
from pathlib import Path

SLOT_BASLIK = re.compile(r"^#\s*-+\s*(\d+)")

# Uretim gerektirmeyen prompt satirlarinin basi: "— (urun videosu)" gibi.
# DIKKAT: bu demete BOS DIZE KOYMA — her dize bos dizeyle "baslar",
# startswith hepsini eler ve liste bombos cikar. (Bir kez oldu.)
BOS_BASLANGIC = ("—", "–", "-")


def slotlari_oku(yol: Path) -> list[dict]:
    """promptlar/<bolum>.txt -> [{no, tur, prompt}]

    plan_kur.promptlari_oku KULLANILMIYOR: o 'prompt:' satirini hic
    okumuyor (pipeline'in isine yaramiyor, sadece insan icin duruyor).
    Burada gereken tek sey o satir.
    """
    if not yol.exists():
        return []
    kayitlar, simdiki = [], None
    for satir in yol.read_text(encoding="utf-8-sig").splitlines():
        s = satir.strip()
        if not s:
            continue
        m = SLOT_BASLIK.match(s)
        if m:
            simdiki = {"no": int(m.group(1)), "tur": "resim", "prompt": ""}
            kayitlar.append(simdiki)
            continue
        if s.startswith("#") or simdiki is None:
            continue
        if s.lower().startswith("tur:"):
            simdiki["tur"] = s.split(":", 1)[1].strip().lower()
        elif s.lower().startswith("prompt:"):
            simdiki["prompt"] = s.split(":", 1)[1].strip()
    kayitlar.sort(key=lambda k: k["no"])
    return kayitlar


def doldurulmus(metin: str) -> bool:
    """Taslak kalmis ya da uretim gerektirmeyen satirlari eler."""
    m = (metin or "").strip()
    if not m or m.startswith(BOS_BASLANGIC):
        return False
    return "<<" not in m


def yaz(yol: Path, satirlar: list[str]) -> None:
    """Dosyayi yazar; ACIK ise cokmek yerine uyarir.

    Kullanici listeyi Not Defteri'nde acik tutunca Windows dosyayi
    kilitliyor ve butun calisma PermissionError ile duruyordu.
    """
    try:
        yol.write_text("\n".join(satirlar), encoding="utf-8")
    except PermissionError:
        print(f"  ! {yol.name} acik, yazilamadi — kapatip tekrar calistir")


def bolum_doku(k: Path, bolum: str) -> tuple[int, int]:
    kayitlar = slotlari_oku(k / "promptlar" / f"{bolum}.txt")
    if not kayitlar:
        print(f"  {bolum}: prompt dosyasi yok ya da bos")
        return 0, 0

    resim = [x for x in kayitlar
             if x["tur"] == "resim" and doldurulmus(x["prompt"])]
    video = [x for x in kayitlar
             if x["tur"] == "flow" and doldurulmus(x["prompt"])]

    cikti = k / "uret"
    cikti.mkdir(parents=True, exist_ok=True)

    rs = [f"{bolum.upper()} — RESIMLER ({len(resim)} adet)",
          "Sirayla uret, sirayla indir. Eslestirmeyi ben yapiyorum.",
          "=" * 72, ""]
    for i, x in enumerate(resim, 1):
        rs.append(f"{i:02d})")
        rs.append(x["prompt"].strip())
        rs.append("")
    yaz(cikti / f"{bolum}_RESIM.txt", rs)

    vs = [f"{bolum.upper()} — FLOW VIDEOLARI ({len(video)} adet x 8 sn, "
          f"{len(video) * 12} kredi)",
          "Her video ORTADAN BOLUNUP iki ayri plan olacak; prompt da iki",
          "asamali yazildi. Sirayla uret, sirayla indir.",
          "=" * 72, ""]
    for i, x in enumerate(video, 1):
        vs.append(f"{i:02d})")
        vs.append(x["prompt"].strip())
        vs.append("")
    yaz(cikti / f"{bolum}_VIDEO.txt", vs)

    print(f"  {bolum}: {len(resim)} resim, {len(video)} video "
          f"({len(video) * 12} kredi)")
    return len(resim), len(video)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("bolum", nargs="?")
    ap.add_argument("--hepsi", action="store_true")
    a = ap.parse_args()

    k = Path(a.klasor)
    if a.hepsi:
        bolumler = sorted(p.stem for p in (k / "promptlar").glob("*.txt"))
    elif a.bolum:
        bolumler = [a.bolum]
    else:
        print("ya bir bolum adi ver ya --hepsi")
        return 1

    tr = tv = 0
    for b in bolumler:
        r, v = bolum_doku(k, b)
        tr += r
        tv += v
    print(f"\nTOPLAM {tr} resim + {tv} video = {tv * 12} kredi")
    print(f"klasor: {k / 'uret'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
