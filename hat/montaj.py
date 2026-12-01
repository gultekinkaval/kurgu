"""
MONTAJ HATTI â€” ana betik

Kullanim:
    .venv\\Scripts\\python.exe hat\\montaj.py video\\02_konu durum
    .venv\\Scripts\\python.exe hat\\montaj.py video\\02_konu seslendir
    .venv\\Scripts\\python.exe hat\\montaj.py video\\02_konu zamanla
    .venv\\Scripts\\python.exe hat\\montaj.py video\\02_konu plan
    .venv\\Scripts\\python.exe hat\\montaj.py video\\02_konu gorsel
    .venv\\Scripts\\python.exe hat\\montaj.py video\\02_konu kontrol
    .venv\\Scripts\\python.exe hat\\montaj.py video\\02_konu tumu

Calisma duzeni: her part ayri kurulur, 'kontrol' ile goz gezdirilir,
duzeltilir, sonra render edilir. Birlestirme en sonda yapilir.

Her asama ayri calisir. Bozulan asama tek basina tekrarlanir.
"""

import argparse
import subprocess
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KOK / "hat"))

from ortak import Bolum, script_ayristir  # noqa: E402

PY = KOK / ".venv" / "Scripts" / "python.exe"


def dosya_adi(b: Bolum) -> str:
    return f"part{b.no}" if b.tur == "part" else b.tur


def calistir(arglar: list, aciklama: str) -> bool:
    print(f"\n-- {aciklama}")
    r = subprocess.run([str(x) for x in arglar], cwd=KOK)
    if r.returncode != 0:
        print(f"   HATA: {aciklama} basarisiz (kod {r.returncode})")
        return False
    return True


# --------------------------------------------------------------------
def durum(k: Path) -> int:
    metin = k / "metin.txt"
    if not metin.exists():
        print(f"metin.txt yok: {metin}")
        return 1
    bolumler = script_ayristir(metin)
    ses = ses_dizini(k)
    zaman = k / "uretim" / "zaman"
    hazir = k / "uretim" / "hazir"

    def say(alt: Path, *desen: str) -> int:
        if not alt.is_dir():
            return 0
        return sum(len(list(alt.glob(d))) for d in desen)

    print(f"\n{k.name}\n{'='*70}")
    print(f"ses kaynagi: {ses}")
    print(f"\n{'BOLUM':<9}{'KELIME':>7}{'SES':>5}{'ZAMAN':>6}"
          f"{'RESIM':>7}{'KLIP':>6}{'FLOW':>6}{'RITIM':>8}")
    toplam = 0
    for b in bolumler:
        if b.tur == "intro":
            continue
        ad = dosya_adi(b)
        kel = len(b.metin.split())
        toplam += kel
        v = "+" if (ses / f"{ad}.mp3").exists() else "-"
        z = "+" if (zaman / f"{ad}.srt").exists() else "-"
        r = say(k / "gorsel" / ad, "*.png", "*.jpg", "*.jpeg")
        kl = say(k / "klip" / ad, "*.mp4", "*.mov")
        fl = say(k / "flow" / ad, "*.mp4", "*.mov")
        # 8 planlik dongu. Urun klibi varsa 5 resim + 2 klip + 1 flow,
        # yoksa 7 resim + 1 flow.
        ritim = "5R+2K+F" if kl else "7R+F"
        print(f"{ad:<9}{kel:>7}{v:>5}{z:>6}{r:>7}{kl:>6}{fl:>6}{ritim:>8}")
    print(f"{'TOPLAM':<9}{toplam:>7}   ~{toplam/163:.1f} dk okuma")

    h = len(list(hazir.glob("arka_*.png")))
    mz = say(k / "muzik", "*")
    pl = (k / "uretim" / "plan.json")
    print(f"\nhazirlanmis: {h}   muzik: {mz}   "
          f"plan: {'var' if pl.exists() else 'yok'}")
    return 0


# --------------------------------------------------------------------
def seslendir(k: Path, yalniz: str | None) -> int:
    bolumler = script_ayristir(k / "metin.txt")
    cikti = k / "uretim" / "ses"
    cikti.mkdir(parents=True, exist_ok=True)
    for b in bolumler:
        if b.tur == "intro" or not b.metin.strip():
            continue
        ad = dosya_adi(b)
        if yalniz and yalniz != ad:
            continue
        hedef = cikti / f"{ad}.mp3"
        if hedef.exists():
            print(f"   atlandi (var): {hedef.name}")
            continue
        ok = calistir(
            [PY, KOK / "seslendirme.py", k / "metin.txt",
             "--bolum", b.ad, "-o", hedef],
            f"seslendirme: {ad} ({len(b.metin.split())} kelime)",
        )
        if not ok:
            return 1
    return 0


# --------------------------------------------------------------------
def ses_dizini(k: Path) -> Path:
    """Kullanici kendi seslendirmesini verdiyse onu kullan.

    <klasor>/ses  -> disaridan gelen seslendirme (oncelikli)
    uretim/ses    -> hattin ElevenLabs ile urettigi
    """
    disaridan = k / "ses"
    if disaridan.is_dir() and any(disaridan.glob("*.mp3")):
        return disaridan
    return k / "uretim" / "ses"


def bolum_dili(k: Path) -> str:
    """Videonun dili. Varsayilan Almanca (Auslese); Premium Tech
    klasorleri Ingilizce. Whisper'a yanlis dil verilince kelime
    zamanlari kayiyor — 03'te 'de' ile calistirildiginda metni
    dogru yazdi ama dili de sanmisti."""
    yol = k / "dil.txt"
    if yol.exists():
        d = yol.read_text(encoding="utf-8-sig").strip().lower()
        if d:
            return d
    return "en" if k.name.endswith("_en") else "de"


def zamanla(k: Path, yalniz: str | None) -> int:
    ses = ses_dizini(k)
    dil = bolum_dili(k)
    print(f"   dil: {dil}")
    cikti = k / "uretim" / "zaman"
    cikti.mkdir(parents=True, exist_ok=True)
    dosyalar = sorted(ses.glob("*.mp3"))
    if not dosyalar:
        print("   ses dosyasi yok â€” ya <klasor>/ses icine koy "
              "ya da 'seslendir' asamasini calistir")
        return 1
    print(f"   kaynak: {ses}")
    for d in dosyalar:
        if yalniz and yalniz != d.stem:
            continue
        hedef = cikti / f"{d.stem}.srt"
        if hedef.exists():
            print(f"   atlandi (var): {hedef.name}")
            continue
        ok = calistir(
            [PY, KOK / "altyazi.py", d, "--dil", dil, "-o", hedef],
            f"zamanlama: {d.stem}",
        )
        if not ok:
            return 1
    return 0


# --------------------------------------------------------------------
def plan(k: Path, yalniz: str | None = None) -> int:
    # --yalniz verilirse yalniz o bolum yeniden kurulur, digerleri korunur (plan_kur --bolum)
    return 0 if calistir([PY, KOK / "hat" / "plan_kur.py", k] + (["--bolum", yalniz] if yalniz else []),
                         "plan kuruluyor") else 1


# --------------------------------------------------------------------
def gorsel(k: Path) -> int:
    return 0 if calistir(
        [PY, KOK / "hat" / "gorsel_hazirla.py", k], "gorseller hazirlaniyor"
    ) else 1


# --------------------------------------------------------------------
def kontrol(k: Path, yalniz: str | None) -> int:
    """Her plandan bir kare al, tek sayfada goster.

    Render'dan ONCE calistirilir: vurgu bosluga mi konmus, urunu mu
    kapatiyor, yazilar ust uste mi binmis â€” hepsi tek bakista gorulur.
    """
    arglar = [PY, KOK / "hat" / "kontrol.py", k]
    if yalniz:
        arglar += ["--bolum", yalniz]
    return 0 if calistir(arglar, "kontrol sayfasi") else 1


# --------------------------------------------------------------------
def yazi(k: Path, yalniz: str | None) -> int:
    """Her sahne yazisina yer, font, renk ve hareket atar.

    Yer, oznenin maskesi ve YUZ tespitiyle secilir; yazi yuze binmez
    ve ayni kose pes pese tekrarlanmaz.
    """
    arglar = [PY, KOK / "hat" / "yazi_yeri.py", k]
    if yalniz:
        arglar += ["--bolum", yalniz]
    return 0 if calistir(arglar, "yazi yerlesimi") else 1


def efekt(k: Path, yalniz: str | None) -> int:
    """Her resim planini hareketli klibe cevirir (derinlik, isik, vinyet)."""
    arglar = [PY, KOK / "hat" / "efekt.py", k, "--paralel", "4"]
    if yalniz:
        arglar += ["--bolum", yalniz]
    return 0 if calistir(arglar, "resim efekti") else 1


def ses(k: Path, yalniz: str | None) -> int:
    """Seslendirme + muzik yatagi; muzik konusma sirasinda kisilir."""
    arglar = [PY, KOK / "hat" / "ses.py", k]
    if yalniz:
        arglar += ["--bolum", yalniz]
    return 0 if calistir(arglar, "ses karisimi") else 1


# --------------------------------------------------------------------
def kelime(k: Path, yalniz: str | None) -> int:
    """Seslendirmeden kelime kelime zaman damgasi (senkronun girdisi)."""
    arglar = [PY, KOK / "hat" / "kelime_zaman.py", k,
              "--dil", bolum_dili(k)]
    arglar += [yalniz] if yalniz else ["--hepsi"]
    return 0 if calistir(arglar, "kelime zamanlari") else 1


def senkron(k: Path, yalniz: str | None) -> int:
    """Ekran yazisini planlardan sokup, sozun soylendigi saniyeye oturtur.

    'yazi'dan SONRA calismali: kose/font/renk secimini yazi_yeri.py
    planin resmine bakarak yapiyor, onu aynen tasiyoruz; burada
    yalniz ZAMAN degisiyor ve yazi bolum katmanina geciyor.
    """
    arglar = [PY, KOK / "hat" / "yazi_senkron.py", k]
    if yalniz:
        arglar += ["--bolum", yalniz]
    return 0 if calistir(arglar, "yazi senkronu") else 1


ASAMALAR = {
    "durum": lambda k, y: durum(k),
    "seslendir": seslendir,
    "zamanla": zamanla,
    "kelime": kelime,
    "plan": lambda k, y: plan(k, y),
    "senkron": senkron,
    "gorsel": lambda k, y: gorsel(k),
    "efekt": efekt,
    "yazi": yazi,
    "kontrol": kontrol,
    "ses": ses,
}

# 'gorsel' asamasi SIRA'da yok: kurgu artik resmi TEK PARCA kullaniyor,
# ozneyi kesip ayri katman yapmiyor. Asama duruyor ama otomatik
# calismiyor â€” ileride arka plan ayrimi gerekirse elle cagrilir.
# 'kontrol' bilerek sonda: render'dan once insan gozu bakar.
# 'kelime' ve 'senkron' 03'te eklendi: ekran yazisi artik plan
# sirasina gore degil, sozun SOYLENDIGI saniyeye gore giriyor.
# 'senkron' YAZI'dan SONRA durur: yazi_yeri.py koseyi planin
# resmine bakarak seciyor, senkron o secimi aynen tasiyip yalniz
# zamani degistiriyor ve yaziyi bolum katmanina aliyor.
# 'efekt' 2026-11-20'de cikarilmisti (leke), 21'inde duzeltilip geri
# kondu: resimler kendi icinde hareket etmeli (adam/arka plan ayri).
SIRA = ["seslendir", "zamanla", "kelime", "plan",
        "efekt", "yazi", "senkron", "kontrol"]


def main() -> int:
    p = argparse.ArgumentParser(description="Montaj hatti")
    p.add_argument("klasor")
    p.add_argument("asama", choices=list(ASAMALAR) + ["tumu"])
    p.add_argument("--yalniz", help="Yalniz bu bolum (part05, hook, final...)")
    a = p.parse_args()

    k = Path(a.klasor)
    if not k.exists():
        print(f"Klasor yok: {k}")
        return 1

    if a.asama == "tumu":
        for ad in SIRA:
            print(f"\n{'='*62}\n  {ad.upper()}\n{'='*62}")
            if ASAMALAR[ad](k, a.yalniz) != 0:
                print(f"\n'{ad}' asamasinda durdu.")
                return 1
        print("\nTum asamalar bitti.")
        return durum(k)

    return ASAMALAR[a.asama](k, a.yalniz)


if __name__ == "__main__":
    raise SystemExit(main())

