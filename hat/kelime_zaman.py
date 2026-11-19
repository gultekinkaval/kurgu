r"""Seslendirmeden KELIME KELIME zaman damgasi cikarir.

Niye: ekran yazisinin, o kelime adamin agzindan cikarken girmesi
isteniyor. Simdiye kadar yazilar CUMLE'ye oturuyordu (ortak.py
cumle_bul, .srt uzerinden) — bir cumle 4-6 saniye surdugu icin yazi
en fazla cumlenin basina denk geliyordu, kelimeye degil.

faster-whisper kelime bazinda zaman verebiliyor; .srt bunu tasimadigi
icin ayri bir JSON yaziyoruz:

    uretim\zaman\<bolum>_kelime.json
    [{"k": "fifteen", "bas": 12.84, "bit": 13.21}, ...]

Kullanim:
    python hat\kelime_zaman.py video\03_heated_jacket_en part05
    python hat\kelime_zaman.py video\03_heated_jacket_en --hepsi
    python hat\kelime_zaman.py ... --dil en --model medium

Ses dosyasi: <klasor>\ses\<bolum>.mp3

Bu betik SES GELMEDEN calismaz; cikti dosyasi da ancak o zaman olusur.
Yaziyi kelimeye oturtan yerlestirme bu JSON'u okur.
"""

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import altyazi  # noqa: E402  — CUDA DLL yollarini da o ekliyor

from faster_whisper import WhisperModel  # noqa: E402

BOLUMLER = ["hook", "part05", "part04", "part03", "part02", "part01",
            "final"]


def bolum_isle(model: WhisperModel, k: Path, ad: str, dil: str) -> int:
    ses = k / "ses" / f"{ad}.mp3"
    if not ses.exists():
        print(f"  {ad:<8} ses yok: {ses}")
        return 0

    parcalar, _ = model.transcribe(
        str(ses), language=dil, word_timestamps=True,
        vad_filter=False, beam_size=5)

    kelimeler = []
    for p in parcalar:
        for w in (p.words or []):
            kelimeler.append({"k": w.word.strip(), "bas": round(w.start, 3),
                              "bit": round(w.end, 3)})

    cikti = k / "uretim" / "zaman" / f"{ad}_kelime.json"
    cikti.parent.mkdir(parents=True, exist_ok=True)
    cikti.write_text(json.dumps(kelimeler, ensure_ascii=False, indent=1),
                     encoding="utf-8")
    son = kelimeler[-1]["bit"] if kelimeler else 0.0
    print(f"  {ad:<8} {len(kelimeler):>5} kelime · {son:>7.2f} sn "
          f"-> {cikti.relative_to(k)}")
    return len(kelimeler)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("bolum", nargs="?")
    ap.add_argument("--hepsi", action="store_true")
    ap.add_argument("--dil", default="en")
    ap.add_argument("--model", default="medium")
    a = ap.parse_args()

    if not a.hepsi and not a.bolum:
        print("ya bir bolum adi ver ya --hepsi")
        return 1

    k = Path(a.klasor)
    if not k.is_dir():
        print(f"klasor yok: {k}")
        return 1

    print(f"model yukleniyor: {a.model}")
    model = WhisperModel(a.model, device="auto", compute_type="auto")

    isler = BOLUMLER if a.hepsi else [a.bolum]
    toplam = sum(bolum_isle(model, k, ad, a.dil) for ad in isler)
    print(f"\ntoplam {toplam} kelime")
    print("Not: bu dosya YAZI YERLESTIRMENIN girdisi. Seslendirme "
          "degisirse yeniden uretilmeli.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
