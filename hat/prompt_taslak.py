"""metin.txt'ten promptlar/<bolum>.txt TASLAGI uretir.

Elle yazilan 38 slotun MEKANIK kismi burada hazirlanir:
  * slot sayisi ve turleri (resim / flow) donguden
  * kamera hareketleri sirayla
  * vurgu tipleri sirayla — ayni tip arka arkaya gelmez
  * her promptun degismeyen govdesi (kiyafet, photoreal, referans,
    "yazi yok" cumlesi)
  * sahne yazisi ONERISI: metindeki teknik maddelerden ve sayilardan

Geriye SADECE sahnenin ne gosterdigini yazmak kalir. Onu makine
uyduramaz; uydurursa 2. slotta traktor romorku cikiyor.

Kullanim:
    prompt_taslak.py <video_klasoru> <bolum>      # part01, final...
    prompt_taslak.py <video_klasoru> part01 --urun "Scheppach HL760L"
    prompt_taslak.py <video_klasoru> --hepsi      # butun bolumler birden

KADEMELI HAT icin --hepsi sart. Kullanici part N'i Flow'da uretirken ben
part N-1'i kurguluyorum; bunun calismasi icin BUTUN promptlar en basta
hazir olmali, yoksa kullanici her partta beni bekler ve kazanc gider
(bkz. URETIM_HIZI.md 7. baslik). --hepsi'de urun adi her bolumun kendi
"PRODUCT n: ..." satirindan okunur, --urun'e gerek kalmaz.
"""

import argparse
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import script_ayristir  # noqa: E402

PLAN_SURE = 5.0
# Butun video planlari 5 saniye: Flow videosu 8 sn uretilip ORTADAN
# bolunuyor, her yari 4 sn'den 5 sn'ye yavaslatiliyor
# (hat\klip_bol.py). Bir Flow uretimi = IKI plan, yani plan basina
# 6 kredi. BOLUNMEYEN tek yer hook'tur (bkz. promptlar\hook.txt).
AI_SURE = PLAN_SURE

# Kurgu dongusu: resim · resim · VIDEO.  Iki resimde bir hareketli plan.
# Videosu olan iki urunde o slot urunun kendi videosu, digerlerinde Flow.
DONGU = [("resim", PLAN_SURE), ("resim", PLAN_SURE), ("klip", PLAN_SURE)]

# Bes urunun yalniz IKISININ tanitim videosu var. Videosu olmayan partta
# ayni ritim korunur, hareketli plan Flow'dan gelir.
DONGU_URUNSUZ = [("resim", PLAN_SURE), ("resim", PLAN_SURE),
                 ("flow", AI_SURE)]

VIDEO_UZANTI = (".mp4", ".mov", ".webm", ".m4v", ".mkv")
PARCA_SURE = 4.0           # klip_bol.py ile ayni dilim boyu


def urun_plan_sayisi(k: Path, ad: str) -> int:
    """urun_ham\\<bolum>\\ icindeki videolardan kac plan cikar.

    Var/yok diye bakmak yetmiyor: elimizdeki uc videonun suresi 17, 37
    ve 54 saniye. Part basina ~11 klip slotu var; 17 saniyelik video
    ancak 4'unu doldurur, kalan 7 slot BOS KARE olurdu. Bu yuzden slot
    sayisi eldeki saniyeye gore belirleniyor.
    """
    d = k / "urun_ham" / ad
    if not d.is_dir():
        return 0
    toplam = 0.0
    for p in sorted(d.iterdir()):
        if p.suffix.lower() not in VIDEO_UZANTI:
            continue
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", str(p)], capture_output=True, text=True)
        try:
            toplam += float(r.stdout.strip())
        except ValueError:
            pass
    return int(toplam // PARCA_SURE)


def klip_seyrelt(sl: list[tuple[str, float]], kac: int, yedek: str = "flow"
                 ) -> list[tuple[str, float]]:
    """Fazla 'klip' slotlarini FLOW'a cevirir; kalanlar ESIT araliklarla.

    Elde yetecek kadar urun videosu yoksa klip slotlari bastan sona
    degil, parta YAYILARAK birakilir; yoksa urun videolari partin ilk
    yarisinda toplanip sonra hic gorunmuyor.

    Fazlasi eskiden RESME cevriliyordu; o zaman ritim bozulup part
    hareketsiz kaliyordu. Artik Flow'a cevriliyor: iki resimde bir
    hareketli plan kurali her partta aynen duruyor.
    """
    yerler = [i for i, (t, _) in enumerate(sl) if t == "klip"]
    if kac >= len(yerler):
        return sl
    if kac <= 0:
        tutulan = set()
    else:
        adim = len(yerler) / kac
        tutulan = {yerler[min(len(yerler) - 1, int(i * adim))]
                   for i in range(kac)}
    return [(yedek, b) if (t == "klip" and i not in tutulan) else (t, b)
            for i, (t, b) in enumerate(sl)]

KAMERA = ["iceri", "soldan", "disari", "yukari", "sagdan", "yanlamasina"]

# Vurgu tipleri: ayni tip pes pese gelmesin diye sirayla donuyor.
#
# ESKI LISTE 15 ISIMDI AMA 5-6 FIKIRDI: tik/carpi/unlem/soru ayni rozet,
# halka/nabiz/ses ayni ic ice daire, sis/parca/kor/isi ayni parilti,
# kontur/odak ayni elips. Hepsi tek piksel, parlayan, italik serifli
# cizimlerdi. Tek sayfada render edilip bakildi; amator duruyordu.
#
# Yeni cekirdek dort tip (Cagri.tsx / Cagri2.tsx):
#   cagri — panel + sac cizgi + halka, sikistirilmis grotesk deger
#   kota  — teknik resim kotasi: uzatma cizgileri, ok ucu, ortada deger
#   cubuk — skalali veri cubugu, deger sayarak gelir
#   detay — kadrajdan bir bolge buyutulup koseye oturur
# Yanlarinda eskilerin GERCEKTEN ayri duranlari: damga, tarama, tik,
# carpi. Tekrar edenler listeden cikarildi.
VURGU = ["cagri", "kota", "detay", "cubuk", "liste",
         "nisan", "sure", "karsilastirma", "damga", "cagri",
         "puan", "detay", "uyari", "tarama", "kota",
         "cubuk", "nisan", "tik", "cagri", "sure"]

# Kiyafet cumlesi VIDEO BASINA degisir: 01 bahcede odun yaranlar icindi,
# salonda elektrikli sominenin yaninda is montu sacma duruyor. Varsayilan
# duruyor ama her yeni videoda --kiyafet ile verilmeli.
KIYAFET = ("The man wears a dark green and black work jacket, grey work "
           "trousers and worn leather gloves.")
# "machine" degil "product": konu her videoda makine olmuyor.
# 05 (2026-11-22): urun referansi Amazon kolaji olunca resim IKIYE
# BOLUNUYORDU (adam + yaninda urun fotografi). Tek kare kurali.
KUYRUK = ("One single continuous photograph filling the whole 16:9 frame: not a collage, not a split screen, no side-by-side panels, no inset or separate product photo; the product appears only inside the scene, in the man's hand or on a surface. "
          "Photoreal, cinematic, 16:9. "
          # 06'da yalniz "matches the first reference image" deyince baska
          # adam cikti (kullanici, 2026-11-23): yuz acikca tarif edilir.
          "The man is exactly the person in the first reference image: the same face, the same head shape, "
          "the same thin-rimmed rectangular glasses, mid-forties, completely bald, clean-shaven, average build; "
          "his face is clearly visible and sharp and must match the reference face exactly, not a similar-looking man. "
          "The product matches the second reference image. "
          "Absolutely no text, no labels, no letters, no numbers anywhere, "
          "and no logos, badges, seals, emblems or stickers anywhere, "
          "on the product or in the frame.")
# 03'TE DEGISTI. Eski kuyruk "nobody in frame" diyordu ve Flow planlari
# bos bir masada donen urun oluyordu; resimlerin yanina koyunca video
# hic hareket katmiyordu. Kullanicinin karari: ortam DOLU olacak, kamera
# HIC DURMAYACAK. Insan kadrajda olabilir ama YUZ YOK — Flow yuzu
# bozuyor ve resimlerdeki referans adamla tutmuyor; arkada silueti,
# odak disinda gecen govdeler, eller serbest.
# REFERANS CUMLESI FLOW'DA DA OLMALI. Resim promptlarinda vardi,
# Flow'da yoktu; sonuc: part04'un videolarinda bambaska bir mont ve
# bambaska bir adam cikti. Flow'da YUZ istemiyoruz (bozuyor), ama
# URUN referanstan gelmeli, kiyafeti giyen kisi de referans kisiyle
# ayni govde/giyim olmali — arkadan, profilden, yuzu secilmeden.
# 2026-11-21 DEGISTI (kullanici: "bu yazma seklini kaydet, adam direkt
# gorseldeki cikti"). "Yuzu hic gorunmesin" deyince Flow yuzu referansa
# benzetmek zorunda kalmiyor, kendi adamini uyduruyordu (04 final, part02
# v5: beyaz ceketli baska adam). Simdi adam TARIF EDILIR ve yuzu net,
# referansla ayni istenir; az hareket eder, hareketi kamera yapar.
# URUN de sahne cumlesinde RENK ve KESIMIYLE yazilir ("a plain black
# hooded shell, no fur trim"); "reference image" demek yetmiyor —
# part02'de gri mont ve kurklu parka cikti.
FLOW_ADAM = ("The man is exactly the man in the first reference image: "
             "same face, completely bald head with no hair at all, "
             "thin-rimmed rectangular glasses, clean-shaven, mid-forties, "
             "average build. His face is clearly visible in every medium "
             "shot and must match the reference face. He is the only "
             "person in focus and wears no other coat or blazer. "
             "His body moves little and the camera does the moving, but "
             "his face is alive: clear, natural expressions that fit the "
             "moment and change during the shot, as in a real film scene. "
             "The emotion is understated and believable, never exaggerated, "
             "theatrical or cartoonish. ")
# 2026-11-28: kullanici "insanlar duygusuz olmayacak, konuya gore duygu, ABARTISIZ; cok hareket verme".
# 2026-11-22: kullanici "resimlerde adamda duygu var, videolarda yok".
# "moves very little and calmly" Flow'da donuk yuz uretiyordu. Govde az
# hareket eder ama YUZ CANLI; her Flow sahnesine o anin duygusu yazilir
# (endise, rahatlama, gulumseme...).
FLOW_KUYRUK = ("The jacket is exactly the product in the second reference "
               "image: same colour, same shape, same buttons, display and details. "
               + FLOW_ADAM +
               "The camera moves slowly and smoothly on a gimbal, "
               "never stopping and never fast. The whole frame stays "
               "in crisp, sharp focus with no motion blur; nothing "
               "passes close to the lens and nothing crosses in front "
               "of the jacket. "
               "Other people stay in the background, small and calm. "
               "Lived-in location with depth, strong directional "
               "light, atmosphere in the air. "
               "Photoreal, cinematic, high production value, "
               "16:9, 8 seconds. The man matches the first reference "
               "image, the product matches the second reference image. "
               "No text, no letters, no numbers anywhere, and no logos, "
               "badges, seals, emblems or stickers anywhere, on the "
               "product or in the frame.")

# 04'TE DEGISTI: "kamera hizli kossun, onunden insanlar/otlar gecsin"
# Flow'da hareket bulanikligi yapiyordu; 03 finalinde mağaza ve tarla
# cekimlerinin ilk saniyeleri atildi. Kullanici: "bana bir daha bulanik
# video gonderme". Kamera yavas ve akici, kadraj net, lensin onunden
# hicbir sey gecmiyor.

# Flow videosu ortadan bolunup IKI plan olacak. Iki yari ayri ayri
# anlamli olmali, yoksa ikisi ayni cekimin devami gibi duruyor ve goz
# yakaliyor. Prompt bu yuzden "once su, sonra su" diye yaziliyor.
# Ikisinde de kamera durmuyor: bolunme ani bir kesme gibi gorunsun.
FLOW_IKI_ASAMA = ("The shot has two distinct halves, both of them moving. "
                  "First four seconds: <<BIRINCI ASAMA>>. "
                  "Second four seconds: <<IKINCI ASAMA>>. ")

SAYI = re.compile(
    r"\b\d[\d.,]*\s?(?:t|kg|W|V|A|cm|mm|m|Tonnen|Watt|Volt|Ampere|"
    r"Zentimeter|Kilo|Sekunden|Minuten|Prozent|%)\b")


def buyuk(s: str) -> str:
    """Almanca buyuk harf; 'ß' -> 'SS' yerine 'ß' kalir, Almanca boyle."""
    return s.upper().replace("SS", "SS")


def yazi_onerileri(bolum) -> list[str]:
    """Bolumun metninden kisa, BUYUK HARF yazi adaylari cikarir.

    Once teknik maddeler (Sag Kutu'daki '* ...' satirlari), sonra
    metindeki sayili ifadeler, sonra kisa cumle parcalari.
    """
    oneri: list[str] = []
    gorulen = set()

    def ekle(s: str):
        s = re.sub(r"^\s*\*\s*", "", s)          # madde yildizini at
        s = re.sub(r"\s+", " ", s).strip(" .,:;—–-")
        if 6 <= len(s) <= 34:
            b = buyuk(s)
            if b not in gorulen:
                gorulen.add(b)
                oneri.append(b)

    # 'Sag Kutu' maddeleri ortak.py'de 'etiket' alaninda duruyor
    for m in getattr(bolum, "etiket", []) or []:
        for parca in re.split(r"\s·\s", str(m)):
            ekle(parca)
    metin = getattr(bolum, "metin", "") or ""
    for m in SAYI.finditer(metin):
        ekle(m.group(0))
    for c in re.split(r"[.!?]\s+", metin):
        c = c.strip()
        if c.startswith("[") or len(c) > 60:
            continue
        ekle(c.split(",")[0])
    return oneri


def slotlar(sure: float, dongu=None) -> list[tuple[str, float]]:
    dongu = dongu or DONGU
    out, t, i = [], 0.0, 0
    while t < sure - 0.01:
        tur, boy = dongu[i % len(dongu)]
        boy = min(boy, sure - t)
        out.append((tur, boy))
        t += boy
        i += 1
    if len(out) > 1 and out[-1][1] < 2.5:
        tur, boy = out[-2]
        out[-2] = (tur, boy + out[-1][1])
        out.pop()
    return out


def bolum_adi(b) -> str:
    return f"part{b.no}" if b.tur == "part" and b.no else b.tur


def bolum_suresi(k: Path, ad: str, b) -> float:
    """Once kullanicinin seslendirmesi, yoksa metinden cikan zamanlama."""
    for sesYol in (k / "ses" / f"{ad}.mp3",
                   k / "uretim" / "ses" / f"{ad}.mp3"):
        if not sesYol.exists():
            continue
        import subprocess
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", str(sesYol)],
            capture_output=True, text=True)
        try:
            s = float(r.stdout.strip())
        except ValueError:
            s = 0.0
        if s > 0:
            return s
    return float(getattr(b, "bit", 0) - getattr(b, "bas", 0))


def bolum_yaz(k: Path, ad: str, b, urun: str,
              kiyafet: str = KIYAFET,
              urunSiniri: int | None = None,
              urunTur: str = "heated jacket") -> tuple[int, int, int, int]:
    """promptlar/<ad>.txt yazar; (slot, resim, flow, urun) dondurur."""
    sure = bolum_suresi(k, ad, b)
    if sure <= 0:
        raise ValueError(f"{ad}: sure okunamadi, ses/{ad}.mp3 gerekli")

    urunAdet = urun_plan_sayisi(k, ad)
    # Elde yetecek kadar urun videosu OLSA BILE hepsini kullanmak
    # sart degil. 03'te DEWALT'in 80 saniyelik videosu partin 14
    # hareketli planinin tamamini doldurdu ve part bastan sona
    # ureticinin kendi goruntusu oldu; kullanici araya Flow istedi.
    # --urun-plan part03=6 ile ust sinir verilir, kalani Flow'a doner.
    if urunSiniri is not None:
        urunAdet = min(urunAdet, max(0, urunSiniri))
    # SABIT ISKELET (2026-11-28, hat/iskelet.py): galeri | resim -> video -> animasyon ... | galeri
    from iskelet import slot_dizisi, anim_turleri, resim_turleri, TR as ANIM_TR
    import os
    # FLOWSUZ (kullanici 2026-11-29): video yerleri uretilmez; canli urun sahnesi / resimden ikinci aci (iskelet doldurur)
    # FLOWSUZ + urun videosu (16 Galaxy Watch, kullanici "urun videolarini bol bol koy"): video yerleri once
    # urun videosu, artakalan canli sahne (Flow degil).
    flowsuz = os.environ.get("FLOWSUZ") == "1"
    iskTur = slot_dizisi(sure, "klip" if urunAdet else ("canli" if flowsuz else "flow"))
    sl = [(t, PLAN_SURE) for t in iskTur]
    if urunAdet:
        sl = klip_seyrelt(sl, urunAdet, "canli" if flowsuz else "flow")
    atur = anim_turleri(iskTur, final=(ad == "final"))
    rtur = resim_turleri(iskTur)
    oneriler = yazi_onerileri(b)
    resimNo = flowNo = klipNo = 0

    satir = [
        f"# {ad.upper()} — {urun}",
        f"# sure: {sure:.1f} sn · {len(sl)} slot = "
        f"{sum(1 for t, _ in sl if t == 'resim')} resim + "
        f"{sum(1 for t, _ in sl if t == 'flow')} Flow plani + "
        f"{sum(1 for t, _ in sl if t == 'klip')} urun videosu plani + "
        f"{sum(1 for t, _ in sl if t == 'anim')} tam ekran animasyon",
        f"# Flow uretimi: {(sum(1 for t, _ in sl if t == 'flow') + 1) // 2} "
        f"adet (8 sn, ikiye bolunur) = "
        f"{((sum(1 for t, _ in sl if t == 'flow') + 1) // 2) * 12} kredi",
        "# iskelet: GALERI | resim -> "
        + ("URUN VIDEOSU" if urunAdet else "FLOW (iki yarisi ayri yerde)")
        + " -> ANIMASYON ... | GALERI   (hat/iskelet.py)",
        "#",
        "# BU BIR TASLAKTIR. 'prompt:' satirlarindaki <<...>> kismini",
        "# sahneyi anlatacak sekilde sen doldur. Gerisi hazir.",
        "#",
        "# KIYAFET her resim promptunda AYNEN durur; cikarilirsa model",
        "# her karede baska kiyafet uyduruyor.",
        "",
    ]
    for i, (tur, boy) in enumerate(sl, 1):
        yazi = oneriler[(i - 1) % len(oneriler)] if oneriler else "YAZI"
        vurgu = VURGU[(i - 1) % len(VURGU)]
        kamera = KAMERA[(i - 1) % len(KAMERA)]
        satir.append(f"# {'-' * 64} {i}  {'F' if tur == 'flow' else ('A' if tur == 'anim' else ('C' if tur == 'canli' else 'R'))}")
        satir.append(f"tur: {tur}")
        if tur == "canli":
            satir.append("# >>> URETIM YOK — canli urun sahnesi ya da resimden ikinci aci (Flow yerine)")
            satir.append(f"yazi: {yazi}")
            satir.append("prompt: — (canli sahne)")
            satir.append("")
            continue
        if tur == "anim":
            satir.append(f"# >>> URETIM YOK — tam ekran animasyon: {ANIM_TR[atur[i - 1]]} "
                         f"(icerigi promptlar/icerik.py)")
            satir.append("prompt: — (animasyon)")
            satir.append("")
            continue
        satir.append(f"kamera: {kamera}")
        rt = rtur[i - 1]
        if tur != "resim" or rt == "yazi":
            satir.append(f"yazi: {yazi}")
        elif rt == "ozel":
            satir.append("vurgu: ozel @hedef | <<videoya ozel animasyon: tip ve metin>>")
        elif rt == "egik":
            satir.append("vurgu: egik 60,14 | <<BASLIK|AD:deger:birim;AD:deger:birim:*>>")
        if tur == "klip":
            klipNo += 1
            satir.append(f"# >>> URETIM YOK — urunun kendi videosu. "
                         f"urun_ham\\{ad}\\ icine koy, klip_bol.py "
                         f"5 sn'lik parcalara ayirir.")
            satir.append("prompt: — (urun videosu)")
        elif tur == "flow":
            flowNo += 1
            # Iki slotta bir yeni uretim: tek video iki plana bolunuyor
            if flowNo % 2:
                satir.append(f"# >>> YENI FLOW URETIMI (8 sn, 12 kredi). "
                             f"Ortadan bolunup bu slot ve bir sonraki flow "
                             f"slotu olacak. Dosya: f{(flowNo + 1) // 2:02d}")
                # URUN ADI PROMPTA YAZILMIYOR. "Wulcea RTAX-018A in
                # use." diye baslayinca Flow marka adini KUMASIN
                # UZERINE yaziyor — part04'un videolarinda montun
                # sirtinda "Wulcea RTAX-018A" okunuyor. Kuyruktaki
                # "no text, no logos" yasagi bunu durdurmuyor, cunku
                # model adi bir talimat degil bir nesne sanıyor.
                # Urun referans gorselden geliyor, adi gerekmiyor.
                # Urun turu videodan videoya degisir (05: alin
                # termometresi). Sablon montla yazilmisti; --urun-tur.
                kisa = urunTur.split()[-1]
                satir.append(f"prompt: The {urunTur} from the "
                             f"reference image, in use. {FLOW_IKI_ASAMA}"
                             + FLOW_KUYRUK.replace("The jacket", f"The {kisa}")
                             .replace("the jacket", f"the {kisa}"))
            else:
                satir.append(f"# >>> URETIM YOK — f{flowNo // 2:02d} "
                             f"videosunun IKINCI yarisi buraya gelir "
                             f"(klip_bol.py uretir)")
                satir.append(f"prompt: — (f{flowNo // 2:02d} ikinci yarisi)")
        else:
            resimNo += 1
            satir.append(f"prompt: <<SAHNE: adam ne yapiyor, nerede>>. "
                         f"{kiyafet} {KUYRUK}")
        satir.append("")

    cikti = k / "promptlar" / f"{ad}.txt"
    cikti.parent.mkdir(parents=True, exist_ok=True)
    cikti.write_text("\n".join(satir), encoding="utf-8")
    return len(sl), resimNo, flowNo, klipNo


# Hook kullanicinin kendisinde kaliyor, intro'nun metni yok: --hepsi
# ikisini de atlar.
ATLA = {"intro", "hook"}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("bolum", nargs="?",
                    help="part01, final... (--hepsi ile gerekmez)")
    ap.add_argument("--hepsi", action="store_true",
                    help="butun bolumler; urun adi metin.txt'ten okunur")
    ap.add_argument("--urun", default=None,
                    help="tek bolumde urun adi (metinde yoksa)")
    ap.add_argument("--urun-plan", dest="urun_plan", action="append",
                    default=[], metavar="BOLUM=N",
                    help="o bolumde EN COK N plan urun videosundan "
                         "gelsin, kalani Flow olsun (ornek: part03=6)")
    ap.add_argument("--urun-tur", dest="urun_tur", default="heated jacket",
                    help="Flow promptundaki urun adi, Ingilizce (ornek: "
                         "'forehead thermometer'). Marka adi DEGIL.")
    ap.add_argument("--kiyafet", default=None,
                    help="adamin kiyafeti, Ingilizce tek cumle. HER VIDEODA "
                         "verilmeli: varsayilan 01'in bahce is montu.")
    a = ap.parse_args()

    if not a.hepsi and not a.bolum:
        print("ya bir bolum adi ver ya --hepsi")
        return 1

    k = Path(a.klasor)
    bolumler = script_ayristir(k / "metin.txt")

    if a.hepsi:
        isler = [(bolum_adi(b), b) for b in bolumler
                 if bolum_adi(b) not in ATLA]
    else:
        isler = [(bolum_adi(b), b) for b in bolumler
                 if bolum_adi(b) == a.bolum]
        if not isler:
            print(f"bolum yok: {a.bolum}")
            return 1

    # Final butun urunlerden bahsediyor; kendi "Sol Alt" satiri yok.
    # Metindeki butun urun adlari toplanip ona veriliyor, yoksa flow
    # promptlarina "the product" yaziliyordu.
    hepsiUrun = [u for u in (getattr(b, "urun", None) for b in bolumler) if u]
    kiyafet = a.kiyafet or KIYAFET

    sinirlar: dict[str, int] = {}
    for es in a.urun_plan:
        if "=" not in es:
            print(f"--urun-plan bicimi: bolum=N  (verilen: {es})")
            return 1
        ad_, n_ = es.split("=", 1)
        sinirlar[ad_.strip()] = int(n_)

    toplam = [0, 0, 0, 0]
    eksik = []
    for ad, b in isler:
        urun = a.urun or getattr(b, "urun", None)
        if not urun:
            urun = (" / ".join(hepsiUrun) if ad == "final" and hepsiUrun
                    else "the product")
        try:
            s, r, f, u = bolum_yaz(k, ad, b, urun, kiyafet,
                                   sinirlar.get(ad), a.urun_tur)
        except ValueError as e:
            print(f"  ATLANDI  {e}")
            eksik.append(ad)
            continue
        toplam = [toplam[0] + s, toplam[1] + r, toplam[2] + f, toplam[3] + u]
        print(f"  {ad:<8} {s:>3} slot = {r} resim + {f} flow + "
              f"{u} urun   {urun}")

    if toplam[0] == 0:
        print("hicbir bolum yazilamadi")
        return 1
    uretim = (toplam[2] + 1) // 2
    print(f"\nTOPLAM  {toplam[0]} slot = {toplam[1]} resim + "
          f"{toplam[2]} Flow plani + {toplam[3]} urun videosu plani")
    print(f"Flow uretimi: {uretim} adet x 12 = {uretim * 12} kredi")
    print(f"klasor: {k / 'promptlar'}")
    if eksik:
        print(f"ses dosyasi bekleyen: {', '.join(eksik)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
