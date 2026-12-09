"""
Render asamasi.

plan.json ve hazirlanmis gorselleri Remotion'in public klasorune tasir,
sonra istenen zaman araligini render eder.

Kullanim:
    render.py <video_klasoru>                 # tamami
    render.py <video_klasoru> --bas 0 --bit 30   # yalniz 0-30 sn
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import remotion_temizle  # noqa: E402

KOK = Path(__file__).resolve().parent.parent
PUBLIC = KOK / "animasyon" / "public"


def tasi(k: Path) -> dict:
    plan = json.loads((k / "uretim" / "plan.json").read_text(encoding="utf-8"))

    hedef = PUBLIC / "hazir"
    if hedef.exists():
        shutil.rmtree(hedef)
    hedef.mkdir(parents=True)

    # Orijinal gorseller: tam_<ad>.png. Kurgu bunlari TEK PARCA kullanir —
    # kesim ve katman ayrimi yok, dolayisiyla oznenin cevresinde dolgu
    # sizmasi da yok. Derinlik fotografin kendisinden gelir.
    n = 0
    for bolumDizin in sorted((k / "gorsel").glob("*")):
        if not bolumDizin.is_dir():
            continue
        # Bolum adiyla da kopyalanir: hazir/<bolum>/pNN.png. tam_pNN
        # adi bolumler arasinda CAKISIYOR (her partta p01 var, son
        # kopyalanan kazaniyor). Plan gorseli "final/p01.png" gibi
        # bolumlu yazilirsa Video bunu kullanir.
        (hedef / bolumDizin.name).mkdir(exist_ok=True)
        for d in bolumDizin.glob("p*.png"):
            shutil.copy2(d, hedef / f"tam_{d.stem}.png")
            shutil.copy2(d, hedef / bolumDizin.name / d.name)
            n += 1
    print(f"   {n} gorsel tasindi")

    # KOSE ROZETI VIDEOYA OZEL. public/logo_kose.png tek dosyaydi ve
    # Auslese'nin rozetiydi; Premium Tech videosunda da o cikiyordu.
    # Video klasorunde logo_kose.png varsa render'dan once onun
    # uzerine yazilir, yoksa public'teki kalir.
    rozet = k / "logo_kose.png"
    if rozet.exists():
        shutil.copy2(rozet, PUBLIC / "logo_kose.png")
        print(f"   kose rozeti: {rozet}")

    # Resim efekti klipleri: public/efekt/<bolum>/pNN.mp4
    e = 0
    efektKok = k / "uretim" / "efekt"
    if efektKok.is_dir():
        for bolumDizin in efektKok.iterdir():
            if not bolumDizin.is_dir():
                continue
            cikis = PUBLIC / "efekt" / bolumDizin.name
            cikis.mkdir(parents=True, exist_ok=True)
            for d in bolumDizin.glob("*.mp4"):
                shutil.copy2(d, cikis / d.name)
                e += 1
    if e:
        print(f"   {e} resim efekti tasindi")

    # Ozne katmanlari: <bolum>/pNN_on/ icindeki webp dizisi + kutu.json.
    # Bunlar KLASOR, yukaridaki dongu yalniz *.mp4 tasiyordu ve katman
    # hic public'e gitmiyordu — Remotion dosyayi bulamayip render'i
    # dusuruyordu.
    o = 0
    if efektKok.is_dir():
        for bolumDizin in efektKok.iterdir():
            if not bolumDizin.is_dir():
                continue
            for onDizin in bolumDizin.glob("*_on"):
                if not onDizin.is_dir():
                    continue
                cikis = PUBLIC / "efekt" / bolumDizin.name / onDizin.name
                cikis.mkdir(parents=True, exist_ok=True)
                for d in onDizin.iterdir():
                    if not d.is_file():
                        continue
                    h = cikis / d.name
                    if (h.exists() and h.stat().st_size == d.stat().st_size
                            and h.stat().st_mtime >= d.stat().st_mtime):
                        continue
                    shutil.copy2(d, h)
                o += 1
    if o:
        print(f"   {o} ozne katmani tasindi")

    # Flow videolari ve urun klipleri: public/<bolum>/<dosya>.mp4
    v = 0
    for alt in ("flow", "klip"):
        kok = k / alt
        if not kok.is_dir():
            continue
        for bolumDizin in kok.iterdir():
            if not bolumDizin.is_dir():
                continue
            cikis = PUBLIC / bolumDizin.name
            cikis.mkdir(parents=True, exist_ok=True)
            for d in bolumDizin.glob("*.mp4"):
                shutil.copy2(d, cikis / d.name)
                v += 1
    if v:
        print(f"   {v} video tasindi")

    # Urun sahnesi (Flow yerine, 06): dekupe urun PNG'leri public/urunsahne/
    us = k / "urunsahne"
    if us.is_dir():
        cikis = PUBLIC / "urunsahne"
        cikis.mkdir(parents=True, exist_ok=True)
        for d in us.glob("*.png"):
            shutil.copy2(d, cikis / d.name)

    (PUBLIC / "plan.json").write_text(
        json.dumps(plan, ensure_ascii=False), encoding="utf-8"
    )
    return plan


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("klasor")
    p.add_argument("--bas", type=float, default=0.0)
    p.add_argument("--bit", type=float, default=None)
    p.add_argument("--bolum",
                   help="bolum adi (part03, final...). Sinirlar "
                        "plan.json'dan AYNEN alinir; --bas/--bit "
                        "ile elle yazinca ses kayabiliyor.")
    p.add_argument("--cikti")
    a = p.parse_args()

    k = Path(a.klasor)
    planYol = k / "uretim" / "plan.json"
    if not planYol.exists():
        print("plan.json yok — once 'plan' asamasini calistir")
        return 1

    print("-- dosyalar tasiniyor")
    plan = tasi(k)

    bas = a.bas
    bit = a.bit if a.bit is not None else plan["video"]["sure"]

    # --bolum: sinirlari plandan AYNEN al.
    # Elle "--bas 394" yazinca bolum 393,6'da basladigi icin ses 0,4
    # saniye kayiyordu (part04'te 0,2). Goze batmiyor ama yanlis ve
    # her partta tekrarlaniyor. Bolum adi verilince kayma sifir.
    if a.bolum:
        bulundu = False
        for b in plan["bolumler"]:
            ad = (f"part{b['no']}" if b.get("tur") == "part" and b.get("no")
                  else b.get("tur", ""))
            if ad == a.bolum:
                bas, bit, bulundu = b["bas"], b["bit"], True
                break
        if not bulundu:
            print(f"bolum yok: {a.bolum}")
            return 1
        print(f"   bolum {a.bolum}: {bas:.2f} - {bit:.2f} sn")

    sure = max(0.5, bit - bas)
    fps = plan["video"]["fps"]
    kare = int(round(sure * fps))

    # Remotion 'animasyon' icinde calistigi icin yol mutlak olmali
    cikti = (Path(a.cikti) if a.cikti
             else k / "uretim" / "parca"
                  / (f"{a.bolum}.mp4" if a.bolum
                     else f"{int(bas)}_{int(bit)}.mp4")).resolve()
    cikti.parent.mkdir(parents=True, exist_ok=True)

    props = json.dumps({"kaydir": bas}, ensure_ascii=False)
    print(f"-- render: {bas:.2f}-{bit:.2f} sn ({kare} kare @ {fps} fps)")

    remotion_temizle.eskileri()
    temp_once = remotion_temizle.anlik()
    r = subprocess.run(
        ["npx", "remotion", "render", "Video", str(cikti),
         "--props", props,
         "--frames", f"0-{kare - 1}",
         "--image-format=jpeg", "--jpeg-quality=94",
         # 2026-12-01: --gl=angle (Chrome ekran kartiyla cizer) olculdu — test klibi 52 -> 31 sn (%40 hizli),
         # 3B galeri/ikili dahil SSIM 0,987-0,995, fark yalniz rastgele film greni. Eski cizim icin RENDER_GL=swangle.
         f"--gl={os.environ.get('RENDER_GL', 'angle')}",
         # 2026-11-27: varsayilan crf 18'de film grenine bit gidiyor, ilk kareden sonra
         # (I-kare -> P-kareler) goruntu belirgin yumusuyordu (09 hook, kullanici "girişte bulanıklık")
         # 2026-11-29: NVENC (GTX 1650) olculdu — 20 sn'de 155 -> 129 sn (%17 hizli), SSIM 0,993 (gozle ayni). crf NVENC'te gecmez -> bitrate.
         *(os.environ.get("RENDER_EK", "--hardware-acceleration=if-possible --video-bitrate="
                          + ("45M" if os.environ.get("RENDER_OLCEK") else "30M")).split()),
         # RENDER_OLCEK=1.3333 -> 2560x1440 (kompozisyon 1920x1080 kalir, Remotion daha yuksek cozunurlukte cizer)
         *([f"--scale={os.environ['RENDER_OLCEK']}"] if os.environ.get("RENDER_OLCEK") else [])],
        cwd=KOK / "animasyon", shell=True,
    )
    # Remotion Temp'e 2-5 GB paket birakiyor, silmiyor (2026-12-08: 268 GB birikmisti)
    remotion_temizle.yeni_bitenler(temp_once)
    if r.returncode != 0:
        print("   render basarisiz")
        return 1

    print(f"\nYazildi: {cikti}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
