"""
PREMIUM AUSLESE — ELEVENLABS SESLENDIRME

Script dosyasindaki SADECE seslendirilecek metni alir, ElevenLabs'e gonderir,
tek bir ses dosyasi uretir.

Metin istek sinirindan uzunsa paragraf sinirlarindan boler ve her parcaya
onceki/sonraki metni baglam olarak verir (previous_text / next_text), boylece
parcalar arasinda ton kaymaz.

Kullanim:
    .venv\\Scripts\\python.exe seslendirme.py --sesler
    .venv\\Scripts\\python.exe seslendirme.py scriptler\\01_holzspalter.txt
    .venv\\Scripts\\python.exe seslendirme.py script.txt --bolum "PRODUCT 5" -o p5.mp3
    .venv\\Scripts\\python.exe seslendirme.py script.txt --etiket sil

Anahtar ".env" dosyasindan okunur, ekrana yazilmaz.
"""

import argparse
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import requests

API = "https://api.elevenlabs.io"

# Istek basina karakter sinirlari (dogrulandi 14 Kas 2026, elevenlabs.io/docs/models)
MODEL_SINIR = {
    "eleven_v4": 10_000,
    "eleven_multilingual_v2": 10_000,
    "eleven_v3": 5_000,
    "eleven_flash_v2_5": 40_000,
}
VARSAYILAN_MODEL = "eleven_v4"

ZAMAN_SATIRI = re.compile(r"^\s*\[\d{2}:\d{2}")
KUTU_SATIRI = re.compile(r"^\s*(Sol Alt|Sağ Kutu)\b")
MADDE_SATIRI = re.compile(r"^\s*\*\s")
ETIKET = re.compile(r"\[[^\]]{1,40}\]")


def env_oku(yol: Path) -> dict:
    d = {}
    if yol.exists():
        for satir in yol.read_text(encoding="utf-8").splitlines():
            satir = satir.strip()
            if not satir or satir.startswith("#") or "=" not in satir:
                continue
            k, v = satir.split("=", 1)
            d[k.strip()] = v.strip().strip('"').strip("'")
    for k in ("ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID"):
        if os.environ.get(k):
            d[k] = os.environ[k]
    return d


def bolumle(ham: str):
    """Script'i bolumlere ayirir; her bolumun yalniz seslendirilecek metnini dondurur."""
    bolumler, simdiki = [], None
    for satir in ham.splitlines():
        if ZAMAN_SATIRI.match(satir):
            ad = satir.split("]", 1)[1].strip() or "BASLIK"
            simdiki = {"ad": ad, "satirlar": []}
            bolumler.append(simdiki)
            continue
        if simdiki is None or KUTU_SATIRI.match(satir) or MADDE_SATIRI.match(satir):
            continue
        if satir.strip():
            simdiki["satirlar"].append(satir.strip())
    for b in bolumler:
        b["metin"] = "\n".join(b["satirlar"]).strip()
    return [b for b in bolumler if b["metin"]]


def parcala(metin: str, sinir: int):
    """Paragraf sinirindan boler; paragraf tek basina uzunsa cumleden boler."""
    parcalar, tampon = [], ""
    for pg in metin.split("\n"):
        pg = pg.strip()
        if not pg:
            continue
        if len(pg) > sinir:
            for c in re.split(r"(?<=[.!?])\s+", pg):
                if len(tampon) + len(c) + 1 > sinir and tampon:
                    parcalar.append(tampon.strip())
                    tampon = ""
                tampon += c + " "
            continue
        if len(tampon) + len(pg) + 1 > sinir and tampon:
            parcalar.append(tampon.strip())
            tampon = ""
        tampon += pg + "\n"
    if tampon.strip():
        parcalar.append(tampon.strip())
    return parcalar


def sesleri_listele(anahtar: str):
    r = requests.get(f"{API}/v2/voices", headers={"xi-api-key": anahtar},
                     params={"page_size": 100}, timeout=60)
    r.raise_for_status()
    d = r.json()
    print(f"\n{len(d.get('voices', []))} ses bulundu:\n")
    for v in d.get("voices", []):
        tur = v.get("category", "?")
        isaret = " <-- klon" if tur in ("cloned", "professional") else ""
        print(f"  {v['voice_id']}  {v.get('name','?'):<28} [{tur}]{isaret}")
    print()


def seslendir(anahtar, ses_id, metin, model, bicim, ayarlar, onceki, sonraki):
    govde = {"text": metin, "model_id": model, "voice_settings": ayarlar}
    if onceki:
        govde["previous_text"] = onceki[-600:]
    if sonraki:
        govde["next_text"] = sonraki[:600]
    r = requests.post(
        f"{API}/v1/text-to-speech/{ses_id}",
        headers={"xi-api-key": anahtar, "Content-Type": "application/json"},
        params={"output_format": bicim},
        json=govde,
        timeout=600,
    )
    if r.status_code != 200:
        raise RuntimeError(f"HTTP {r.status_code}: {r.text[:400]}")
    return r.content, r.headers.get("character-cost")


def birlestir(parca_yollari, cikti: Path):
    """Parcalari once cozup sonra tek seferde kodlar; mp3 ekleme bosluklari olmasin."""
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False,
                                     encoding="utf-8") as f:
        for p in parca_yollari:
            f.write(f"file '{p.as_posix()}'\n")
        liste = f.name
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
             "-i", liste, "-c:a", "libmp3lame", "-b:a", "192k", str(cikti)],
            check=True,
        )
    finally:
        os.unlink(liste)


def main() -> int:
    p = argparse.ArgumentParser(description="ElevenLabs ile seslendirme")
    p.add_argument("dosya", nargs="?", help="Script dosyasi")
    p.add_argument("-o", "--cikti", help="Cikti mp3 (varsayilan: script adi)")
    p.add_argument("--sesler", action="store_true", help="Hesaptaki sesleri listele")
    p.add_argument("--bolum", help="Yalniz adinda bu gecen bolumu seslendir")
    p.add_argument("--model", default=VARSAYILAN_MODEL)
    p.add_argument("--ses-id", help=".env'deki yerine bu ses kimligini kullan")
    p.add_argument("--bicim", default="mp3_44100_128",
                   help="mp3_44100_192 Creator uyelik ister")
    p.add_argument("--etiket", choices=["koru", "sil"], default="koru",
                   help="[chuckles] gibi etiketler korunsun mu silinsin mi")
    p.add_argument("--stability", type=float, default=0.45)
    p.add_argument("--similarity", type=float, default=0.8)
    p.add_argument("--style", type=float, default=0.0)
    p.add_argument("--hiz", type=float, default=1.0, help="0.7 - 1.2")
    p.add_argument("--kuru-prova", action="store_true",
                   help="Istek gondermeden ne yapilacagini goster")
    a = p.parse_args()

    env = env_oku(Path(__file__).resolve().parent / ".env")
    anahtar = env.get("ELEVENLABS_API_KEY")
    if not anahtar:
        print("ELEVENLABS_API_KEY bulunamadi. '.env.ornek' dosyasini '.env' adiyla\n"
              "kopyalayip anahtari oraya yaz.", file=sys.stderr)
        return 1

    if a.sesler:
        sesleri_listele(anahtar)
        return 0

    if not a.dosya:
        p.error("script dosyasi gerekli (ya da --sesler)")

    ses_id = a.ses_id or env.get("ELEVENLABS_VOICE_ID")
    if not ses_id:
        print("Ses kimligi yok. Once '--sesler' ile listele, sonra .env'e yaz.",
              file=sys.stderr)
        return 1

    yol = Path(a.dosya)
    bolumler = bolumle(yol.read_text(encoding="utf-8"))
    if a.bolum:
        bolumler = [b for b in bolumler if a.bolum.lower() in b["ad"].lower()]
        if not bolumler:
            print(f"'{a.bolum}' adli bolum bulunamadi.", file=sys.stderr)
            return 1

    metin = "\n".join(b["metin"] for b in bolumler)
    if a.etiket == "sil":
        metin = re.sub(r"\s*" + ETIKET.pattern, "", metin)
    metin = re.sub(r"[ \t]+", " ", metin).strip()

    sinir = MODEL_SINIR.get(a.model, 5_000)
    parcalar = parcala(metin, int(sinir * 0.9))

    print(f"Bolum      : {len(bolumler)} ({', '.join(b['ad'][:28] for b in bolumler)})")
    print(f"Karakter   : {len(metin):,}")
    print(f"Model      : {a.model} (istek siniri {sinir:,})")
    print(f"Parca      : {len(parcalar)}")
    for i, pc in enumerate(parcalar, 1):
        print(f"  {i:>2}. {len(pc):>6,} karakter   {pc[:58]}...")

    if a.kuru_prova:
        print("\nKuru prova: istek gonderilmedi.")
        return 0

    cikti = Path(a.cikti) if a.cikti else yol.with_suffix(".mp3")
    ayarlar = {
        "stability": a.stability,
        "similarity_boost": a.similarity,
        "style": a.style,
        "use_speaker_boost": True,
        "speed": a.hiz,
    }

    gecici = Path(tempfile.mkdtemp(prefix="seslendirme_"))
    yollar, toplam_maliyet = [], 0
    try:
        for i, pc in enumerate(parcalar):
            onceki = parcalar[i - 1] if i > 0 else None
            sonraki = parcalar[i + 1] if i + 1 < len(parcalar) else None
            print(f"\n[{i+1}/{len(parcalar)}] gonderiliyor ({len(pc):,} karakter)...")
            ses, maliyet = seslendir(anahtar, ses_id, pc, a.model, a.bicim,
                                     ayarlar, onceki, sonraki)
            yol_p = gecici / f"p{i:03d}.mp3"
            yol_p.write_bytes(ses)
            yollar.append(yol_p)
            if maliyet and maliyet.isdigit():
                toplam_maliyet += int(maliyet)
            print(f"      alindi: {len(ses)/1024:,.0f} KB"
                  + (f", {maliyet} karakter" if maliyet else ""))

        if len(yollar) == 1:
            cikti.write_bytes(yollar[0].read_bytes())
        else:
            birlestir(yollar, cikti)

        print(f"\nYazildi: {cikti}")
        if toplam_maliyet:
            print(f"Harcanan: {toplam_maliyet:,} karakter")
    finally:
        for y in yollar:
            y.unlink(missing_ok=True)
        gecici.rmdir()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
