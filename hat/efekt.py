"""
Resim efekti — her resim planini hareketli bir klibe cevirir.

Kilitli gorunum (premium_edit_kit/fx/parallax2.py'den alindi, 25 fps'e
ve bu hattin klasor duzenine uyarlandi):

  * 2.5D derinlik: ozne arka plandan ayrilir, farkli hizda kayar
  * arka plan BULANIKLASTIRILMAZ, cv2.inpaint ile YENIDEN CIZILIR
  * ozne kendi AYAK noktasindan olceklenir -> kayma oznenin uzerinde
    sifirdir, uzaklastikca artar; bu yuzden cevresinde halka olusmaz
  * capraz sicak isik huzmesi kare boyunca suzulur
  * hafif vinyet

Hareketler: iceri | disari | soldan | sagdan | yukari

Kullanim:
    efekt.py <video_klasoru> [--bolum part05] [--yeniden] [--paralel 4]

HIZ NOTU
    Klip basina ~84 saniye surer ve is tamamen CPU'da (kare basina uc
    warpAffine + float aritmetik). 29 kliplik bir part sirayla 39
    dakika aliyordu. Klipler birbirinden bagimsiz oldugu icin ayri
    sureclere dagitiliyor; dort surecle ayni is ~10 dakikaya iniyor.
    Maskeler once TEK sefer, ana surecte uretilir: rembg modelini her
    surecte yeniden yuklemek kazanci yiyordu.
"""

import argparse
import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import plan_oku  # noqa: E402

FPS = 25
# 2026-11-29: EFEKT_OLCEK=1.3333 -> 2560x1440 (1440p render denemesi). Piksel cinsinden kaymalar da ayni oranda olceklenir.
import os as _os
OLCEK = float(_os.environ.get("EFEKT_OLCEK", "1"))
EN, BOY = int(round(1920 * OLCEK)) // 2 * 2, int(round(1080 * OLCEK)) // 2 * 2
# Tuval cikistan genis: kamera kayarken kenar bosa dusmesin
TUVAL_EN, TUVAL_BOY = int(round(2304 * OLCEK)) // 2 * 2, int(round(1296 * OLCEK)) // 2 * 2

# plan.json'daki kamera adlari -> kitteki hareket adlari
HAREKET = {
    "iceri": "in", "disari": "out",
    "yanlamasina": "lr", "yukari": "up",
    "soldan": "lr", "sagdan": "rl",
}


def _tekIplik():
    """Her surec TEK iplik kullansin — OLCULDU, ISE YARAMADI.

    Beklenti: OpenCV/numpy kendi iclerinde cok iplikli oldugu icin
    surecler iplik yarisina giriyordur. Olctum: 4 klip, 4 surec,
    serbest iplik 60 sn; tek iplik 67 sn. Yani darbogaz iplik yarisi
    degil, bellek bant genisligi ve x264 kodlayicilari. Bu yuzden
    initializer olarak BAGLANMIYOR; kayit olsun diye duruyor.
    """
    try:
        cv2.setNumThreads(1)
    except Exception:                                  # noqa: BLE001
        pass
    for d in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS",
              "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
        os.environ.setdefault(d, "1")


def yumusat(t):
    """smoothstep. KameraKilit.tsx ayni egriyi kullanir."""
    return t * t * (3 - 2 * t)


def _hareket(hareket: str, t: float):
    """Kamera parametreleri. KameraKilit.tsx bunun arka plan
    kismini (sb, dxb, dyb) birebir tekrarliyor; burasi degisirse
    orasi da degismeli.

    YANAL HAREKET BUYUTULDU. Eskiden lr/rl'de olcek 1.04'tu ve tuvalde
    yalnizca ~38 piksel oynama payi kaliyordu; dxb +-40 o payi tam
    doldurdugu halde ekranda %2 kayma demekti ve goz bunu fark
    etmiyordu — butun planlar "yakinlasiyor/uzaklasiyor" gibi
    duruyordu. Yanal planlarda taban olcek 1.12'ye cikarildi, boylece
    2304 genisligindeki tuval 2150 piksele iniyor ve +-115 piksel pay
    aciliyor; dxb +-100 guvenli. Ekranda ~%10 kayma, acikca yanal.
    Dikeyde de ayni: 1296 -> 1210, +-65 pay, dyb +-55."""
    # IKINCI BUYUTME. Yanal hareket 80'den 200 piksele cikarilmisti ama
    # kullanici hala "resim nerdeyse duruyor" dedi — ozellikle
    # yakinlas/uzaklas %4'te kaliyordu, goz bunu hareket saymiyor.
    # Simdi: zoom %4 -> %10, yanal 200 -> 360 piksel, dikey 110 -> 200.
    # Tuval payi: sb=1.20'de yatayda +-192, dikeyde +-108 piksel yer
    # var; degerler bunun icinde kaliyor, kenar bosa dusmuyor.
    # Yakinlasma/uzaklasmada da ozne YANA kayar (arka plan kaymaz):
    # yalniz olcek farki varken kafa korumasi fk'yi kisinca paralaks
    # sifira iniyordu (05 Vital ornegi: "adam yine hareket etmiyor").
    # 2026-12-04 (15 Gasheizung, kullanici): "ice kayan resimler yavas, az hizlandir" -> iceri %10 -> %14 (on plan %18 -> %25).
    # Tuval payi 1.20; 1.14/1.25 icinde kalir (on plan maskeli, kenar acmaz). Onayli partlarin klipleri yeniden uretilmez.
    if hareket == "in":
        return 1 + .14 * t, 1 + .25 * t, 0, -80 + 160 * t, 0, 0
    if hareket == "out":
        return 1.10 - .10 * t, 1.18 - .18 * t, 0, 70 - 140 * t, 0, 0
    if hareket == "lr":
        return 1.20, 1.26, -180 + 360 * t, -260 + 520 * t, 0, 0
    if hareket == "rl":
        return 1.20, 1.26, 180 - 360 * t, 260 - 520 * t, 0, 0
    return 1.20, 1.26, 0, 0, 100 - 200 * t, 150 - 300 * t   # "up"


def _ham_matrisler(hareket, t, taban, eksenX, eksenY, fk, oy):
    sb, sf, dxb, dxf, dyb, dyf = _hareket(hareket, t)
    dxb, dxf, dyb, dyf = dxb * OLCEK, dxf * OLCEK, dyb * OLCEK, dyf * OLCEK
    sf = sb + (sf - sb) * fk
    # Yana paralaks fk'den BAGIMSIZ: kafayi yukari itmez, kirpmaz.
    # fk yalniz olcek ve dikey farki kisar (kafa korumasi).
    dxf = dxb + (dxf - dxb) * FK_UST
    dyf = dyb + (dyf - dyb) * fk
    dyb += oy
    dyf += oy
    kb = taban * sb
    Mb = np.float32([[kb, 0, EN / 2 - kb * TUVAL_EN / 2 + dxb],
                     [0, kb, BOY / 2 - kb * TUVAL_BOY / 2 + dyb]])
    kf = taban * sf
    ex = Mb[0, 0] * eksenX + Mb[0, 2]
    ey = Mb[1, 1] * eksenY + Mb[1, 2]
    Mf = np.float32([[kf, 0, ex - kf * eksenX + (dxf - dxb)],
                     [0, kf, ey - kf * eksenY + (dyf - dyb)]])
    return Mb, Mf


def _kafa_itmesi(hareket, t, taban, eksenX, eksenY, fk, ust):
    """t anindaki asagi itme: kafayi KAFA_PAYI'na indirmek icin gereken
    kadar, ama arka plan tuvalinin ust payini asmadan. Bas ve son
    degerin arasi DOGRUSAL — hareket sabit hizda kalsin."""
    def uc(tt):
        Mb, Mf = _ham_matrisler(hareket, tt, taban, eksenX, eksenY, fk, 0.0)
        gerek = KAFA_PAYI - (Mf[1, 1] * ust + Mf[1, 2])
        pay = -float(Mb[1, 2])                 # tuvalin kadraj ustundeki payi
        return min(max(gerek, 0.0), max(pay, 0.0))
    d0, d1 = uc(0.0), uc(1.0)
    return d0 + (d1 - d0) * t


def _matrisler(hareket: str, t: float, taban: float,
               eksenX: float, eksenY: float, ayar=(1.0, None, False)):
    """O andaki arka plan (Mb) ve on katman (Mf) donusumleri.

    ayar = (fk, ust): fk oznenin arka plandan FARKLI hareketini (ek
    olcek, ek kayma) kisar; ust (oznenin tuvaldeki tepesi) verilirse
    iki katman birlikte, kafa kadrajda kalacak kadar asagi itilir.
    Ikisi kadraj_ayari()'ndan gelir: 04 uzak cekimde ozne buyuyunce /
    yukari kayinca kafasi kadrajin ustunden cikiyordu."""
    fk, ust = ayar[0], ayar[1]
    if len(ayar) > 2 and ayar[2]:          # yedek hareket (bkz. kadraj_ayari)
        hareket = ayar[2]
    oy = (_kafa_itmesi(hareket, t, taban, eksenX, eksenY, fk, ust)
          if ust is not None else 0.0)
    return _ham_matrisler(hareket, t, taban, eksenX, eksenY, fk, oy)


FK_UST = 0.6
KAFA_ITME_SINIRI = 40   # px; ustu alttan fazla kirpar
KAFA_PAYI = 24     # oznenin tepesi kadraj ustunden en az bu kadar asagida


def kadraj_ayari(hareket: str, taban: float, eksenX: float, eksenY: float,
                 sert) -> tuple:
    """Ozne butun klip boyunca kadrajin icinde kalsin (kafa kesilmesin).

    Iki katman, arka planin tuval payi yettigi kadar asagi itilir
    (_kafa_itmesi); yetmezse oznenin farkli hareketi (fk) kisilir. Hic
    biri yetmezse kafanin en az kesildigi secilir. Kaynak resimde kafa
    zaten kenara degiyorsa yapilacak bir sey yok.

    FK_UST: oznenin farkli hareketi tam degerin %60'i. Tam degerde
    ozne kayinca acilan doldurulmus serit 80 px'e cikiyor ve leke gibi
    okunuyordu (04 kulube, garaj)."""
    ys, xs = np.nonzero(sert)
    if not len(ys):
        return FK_UST, None, None
    if ys.min() <= 2:
        # Kafa kaynak resimde zaten ust kenara degiyor (yakin cekim).
        # Ozne ayak ekseninden ek buyurse yuz kesiliyordu (04 part02
        # p10/p22/p25: kas hizasindan). Ozne arka planla birlikte
        # hareket eder (fk=0); yakin cekimde paralaks zaten okunmuyor.
        # Kadraj, arka planin payi yettigi kadar asagi itilir (ust=0:
        # kafa tepeye degiyor say); "up" kafayi disari tasir -> "in".
        return 0.0, 0.0, ("in" if hareket == "up" else None)
    ust = float(ys.min())
    zamanlar = np.linspace(0, 1, 11)

    def tepe(fk, yedek):
        return min(float(M[1][1, 1] * ust + M[1][1, 2]) for M in
                   (_matrisler(hareket, t, taban, eksenX, eksenY, (fk, ust, yedek))
                    for t in zamanlar))

    # "up" (resim yukari kayar) kafasi ustte olan resimde kafayi
    # kadrajdan cikarir; asagi itme onu telafi edince resim yerinde
    # sayiyordu (test: 4 px hareket). O resimde "up" yerine yakinlasma.
    # Yana/yukari kaymada (taban olcek 1,20) kafayi korumak icin kadraj
    # cok asagi itilirse alttan da o kadar gidiyor: 05 Vital ornegi,
    # masadaki tablet kadrajdan cikti. Itme KAFA_ITME_SINIRI'ni gecerse
    # bastan tam kareyle baslayan yakinlasma ("in") kullanilir.
    yedek = None
    itme = max(_kafa_itmesi(hareket, tt, taban, eksenX, eksenY, FK_UST, ust)
               for tt in (0.0, 1.0))
    if (hareket == "up" and itme > 1.0) or             (hareket in ("lr", "rl") and itme > KAFA_ITME_SINIRI):
        yedek = "in"
    en_iyi = None
    for fk in (FK_UST, 0.45, 0.3, 0.15, 0.0):
        tp = tepe(fk, yedek)
        if tp >= KAFA_PAYI - 0.5:
            return fk, ust, yedek
        if en_iyi is None or tp > en_iyi[0] + 1:
            en_iyi = (tp, fk)
    return en_iyi[1], ust, yedek


def yakin_doldur(img, delik):
    """Deligi, her pikselin EN YAKIN delik-disi pikselinin rengiyle
    doldurur, sonra yumusatir.

    Neden inpaint degil: ozne kayinca acilan serit oznenin hemen
    kenarinda ve en fazla ~50 px. Orada gorunmesi gereken, kenarin
    hemen disindaki arka planin devami. Telea/NS uzaktaki renkleri de
    karistirip capraz cizgiler cekiyordu (04 kulube: kapi direginin
    acik rengi karanlik ice akti, leke gibi durdu)."""
    dis = (delik == 0).astype(np.uint8)
    _, lab = cv2.distanceTransformWithLabels(1 - dis, cv2.DIST_L2, 5,
                                             labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(dis)
    tablo = np.zeros((int(lab.max()) + 1, 3), np.uint8)
    tablo[lab[ys, xs]] = img[ys, xs]
    dolu = np.where(delik[..., None] > 0, tablo[lab], img)
    yumusak = cv2.GaussianBlur(dolu, (0, 0), 5)
    return np.where(delik[..., None] > 0, yumusak, img)


def kapla(a, interp):
    """Goruntuyu tuvali tam dolduracak sekilde olcekle ve ortadan kirp."""
    h, w = a.shape[:2]
    s = max(TUVAL_EN / w, TUVAL_BOY / h)
    a = cv2.resize(a, (round(w * s), round(h * s)), interpolation=interp)
    y = (a.shape[0] - TUVAL_BOY) // 2
    x = (a.shape[1] - TUVAL_EN) // 2
    return a[y:y + TUVAL_BOY, x:x + TUVAL_EN]


def klip_yap(resimYol: Path, maskeYol: Path, hareket: str,
             sure: float, cikti: Path, onCikti: Path | None = None) -> None:
    """Resmi hareketli klibe cevirir.

    onCikti verilirse AYRICA yalniz ozneyi iceren, alfa kanalli bir
    WEBP DIZISI yazilir (klasor). Remotion onu vurgularin USTUNE koyar;
    boylece etiket ve cizgi oznenin ARKASINA girer (referans
    videolardaki gibi: etiket borunun arkasina gecer). Ustteki katmanin
    rengi tabandakiyle ayni olmali, yoksa oznenin kenarinda ton farki
    gorunur — bu yuzden isik huzmesi ve vinyet ona da AYNEN uygulanir.

    NEDEN VIDEO DEGIL DE RESIM DIZISI:
    Saydam video icin tek yol alfali webm'di. OLCULDU: bu ffmpeg
    surumu libvpx-vp9/vp8'e yuva420p verildiginde konteynere
    alpha_mode=1 yaziyor ama alfa duzlemini KODLAMIYOR. Chrome'da
    denendi (Remotion still, kirmizi zemin uzerine): webm tamamen opak
    geldi, vurgularin hepsini ortuyordu. Yani saydamlik yok.

    Garantili tasiyici resim. Olculen rakamlar (dokulu ozne, 125 kare):
        PNG  (tam kadraj)   4232 KB/kare   ->  77 GB / video
        PNG  (kirpik)        436 KB/kare   -> 7,9 GB / video
        WEBP q90 (kirpik)     39 KB/kare   -> 0,7 GB / video
    WebP hem 11 kat kucuk hem yazmasi iki kat hizli; alfayi tasiyor.

    Kirpma kutusu klip boyunca SABIT: hareket tek yonlu oldugu icin
    basi ve sonu kapsayan birlesim butun araligi kapsar. Sabit kutu
    Remotion tarafini basitlestiriyor — tek konum, tek olcu.
    """
    img = kapla(cv2.imread(str(resimYol)), cv2.INTER_LANCZOS4)
    m = kapla(cv2.imread(str(maskeYol), 0), cv2.INTER_LINEAR)
    mf = m.astype(np.float32) / 255.0

    # --- Arka plan: oznenin oldugu yeri inpaint ile yeniden ciz ---
    # ESIK 40 DEGIL 90. Alfa asagida (mf - 0.35) ile basliyor, yani
    # 89/255. Esik 40 oldugunda maskedeki SOLUK hayaletler (rembg
    # sominenin cevresine 20-60 arasi degerler birakiyor) "ozne" sayilip
    # inpaint ediliyor, ama alfa onlari geri getirmiyor; arada kirli bir
    # bant kaliyordu. Iki esik ayni yerde olmali.
    sert = (m > 90).astype(np.uint8) * 255
    # 04: yarim cozunurlukte 25 px genisletmeyle inpaint kulube
    # sahnesinde adamin yaninda leke biraktiriyordu. Dar genisletme +
    # en yakin renkle doldurma (yakin_doldur).
    genis = cv2.dilate(sert, np.ones((13, 13), np.uint8))
    arka = yakin_doldur(img, genis)
    # Oznenin disinda orijinal keskin goruntu kalsin
    arka = np.where(genis[..., None] > 0, arka, img)

    # --- On katman alfasi: dar, hafif tuylu; asindirilmaz ---
    a0 = np.clip((mf - 0.35) / 0.3, 0, 1)
    alfa = cv2.GaussianBlur(a0, (0, 0), 1.2)[..., None]

    # Oznenin ayak noktasi: olcekleme ekseni
    ys, xs = np.nonzero(sert)
    if len(xs):
        eksenX, eksenY = float(xs.mean()), float(ys.max())
    else:
        eksenX, eksenY = TUVAL_EN / 2, TUVAL_BOY

    taban = EN / TUVAL_EN
    ayar = kadraj_ayari(hareket, taban, eksenX, eksenY, sert)

    kare = int(round(sure * FPS))
    on = img.astype(np.float32)
    arkaF = arka.astype(np.float32)

    # Isik huzmesi ve vinyet icin sabit koordinatlar.
    # Huzme kare basina 2 milyon pikselde exp() demekti; dortte bir
    # olcekte hesaplanip buyutuluyor. Band yumusak oldugu icin fark
    # gorunmuyor, kare basina belirgin zaman kazaniliyor.
    KUCUK_EN, KUCUK_BOY = EN // 4, BOY // 4
    yyk, xxk = np.mgrid[0:KUCUK_BOY, 0:KUCUK_EN].astype(np.float32)
    caprazK = (xxk * 4) * 0.8 + (yyk * 4) * 0.6
    yy, xx = np.mgrid[0:BOY, 0:EN].astype(np.float32)
    vinyet = 1 - 0.22 * (((xx - EN / 2) / (EN / 2)) ** 2
                         + ((yy - BOY / 2) / (BOY / 2)) ** 2)
    vinyet = np.clip(vinyet, 0.7, 1)[..., None]

    cikti.parent.mkdir(parents=True, exist_ok=True)
    p = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24",
         "-s", f"{EN}x{BOY}", "-r", str(FPS), "-i", "-",
         # 2026-11-29: ara klip render'da IKINCI kez kodlaniyor; crf 18 ilk kodlamada kumas/cilt dokusunu ve greni siliyordu -> crf 13
         "-c:v", "libx264", "-preset", "fast", "-crf", "13",
         "-pix_fmt", "yuv420p", str(cikti)],
        stdin=subprocess.PIPE,
    )

    # --- Ozne katmaninin SABIT kirpma kutusu ---------------------------
    # Hareket tek yonlu; basi ve sonu kapsayan birlesim butun arayi da
    # kapsar. Sabit kutu Remotion tarafini basitlestiriyor: tek konum,
    # tek olcu, kare basina yalniz dosya adi degisiyor.
    kutu = None
    if onCikti is not None:
        ys0, xs0 = np.nonzero(a0 > 0.02)
        if len(xs0):
            kose = np.float32([[xs0.min(), ys0.min()], [xs0.max(), ys0.min()],
                               [xs0.min(), ys0.max()], [xs0.max(), ys0.max()]])
            hep = []
            for tt in (0.0, 1.0):
                _, Mf_ = _matrisler(hareket, tt, taban, eksenX, eksenY, ayar)
                hep.append(kose @ Mf_[:, :2].T + Mf_[:, 2])
            hep = np.concatenate(hep)
            pay = 12
            x0 = max(0, int(hep[:, 0].min()) - pay)
            y0 = max(0, int(hep[:, 1].min()) - pay)
            x1 = min(EN, int(hep[:, 0].max()) + pay)
            y1 = min(BOY, int(hep[:, 1].max()) + pay)
            if x1 - x0 > 8 and y1 - y0 > 8:
                kutu = (x0, y0, x1, y1)
        if kutu is None:                      # ozne bulunamadi
            onCikti = None
    if onCikti is not None:
        for eski in onCikti.glob("*.webp"):
            eski.unlink()
        onCikti.mkdir(parents=True, exist_ok=True)

    for i in range(kare):
        # SABIT HIZ (04): yumusat() hareketin cogunu ilk yarida
        # bitiriyordu, resim ikinci yarida duruyor gibiydi. Eski
        # videodaki olcum de dogrusal (her 0,25 sn'de ayni adim).
        t = i / max(kare - 1, 1)

        # On katman kendi ayak noktasindan olceklenir
        Mb, Mf = _matrisler(hareket, t, taban, eksenX, eksenY, ayar)

        # Arka plan zaten inpaint'ten yumusak geliyor; CUBIC yerine
        # LINEAR gorunurde fark yaratmiyor ama kare basina olcülebilir
        # zaman kazandiriyor. On katman (ozne) keskin kalmali, orada
        # CUBIC duruyor.
        B = cv2.warpAffine(arkaF, Mb, (EN, BOY), flags=cv2.INTER_LINEAR,
                           borderMode=cv2.BORDER_REFLECT)
        F = cv2.warpAffine(on, Mf, (EN, BOY), flags=cv2.INTER_CUBIC,
                           borderMode=cv2.BORDER_REFLECT)
        A = cv2.warpAffine(alfa, Mf, (EN, BOY), flags=cv2.INTER_LINEAR,
                           borderValue=0)[..., None]
        fr = B * (1 - A) + F * A

        # Capraz sicak isik huzmesi
        yer = -600 * OLCEK + (EN * 0.8 + BOY * 0.6 + 1200 * OLCEK) * (i / max(kare - 1, 1))
        # Huzme yari genislikte (kullanici: "isilti cok buyuk, yarisi
        # olmali"); Video.tsx'teki 18 birimlik bantla ayni olcude.
        bantK = np.exp(-((caprazK - yer) / (90.0 * OLCEK)) ** 2)
        bant = cv2.resize(bantK, (EN, BOY), interpolation=cv2.INTER_LINEAR)[..., None]
        # 2026-11-21 bir kez daha kisildi (genislik 130 -> 90, guc %55):
        # kullanici "isik huzmesi hala cok fazla" dedi.
        isik = bant * np.array([11, 15, 20], np.float32)
        fr = (fr + isik) * vinyet
        p.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())

        if onCikti is not None:
            # A=1 olan yerde taban klip (F + isik) * vinyet gosteriyor;
            # ozne katmani birebir ayni olsun ki kenarda ton farki
            # olmasin.
            x0, y0, x1, y1 = kutu
            renk = np.clip((F[y0:y1, x0:x1] + isik[y0:y1, x0:x1])
                           * vinyet[y0:y1, x0:x1], 0, 255).astype(np.uint8)
            saydam = np.clip(A[y0:y1, x0:x1, 0] * 255.0, 0,
                             255).astype(np.uint8)
            cv2.imwrite(str(onCikti / f"{i:04d}.webp"),
                        np.dstack([renk, saydam]),
                        [cv2.IMWRITE_WEBP_QUALITY, 90])

    p.stdin.close()
    p.wait()

    if onCikti is not None:
        x0, y0, x1, y1 = kutu
        (onCikti / "kutu.json").write_text(json.dumps({
            "x": x0, "y": y0, "en": x1 - x0, "boy": y1 - y0,
            "kadrajEn": EN, "kadrajBoy": BOY, "kare": kare,
        }), encoding="utf-8")


_YUZ = None


def _yuz_bulucu():
    """Haar yuz bulucu; kurulum yolunda 'İ' oldugu icin OpenCV dosyayi acamiyor -> ASCII temp'e kopya."""
    global _YUZ
    if _YUZ is None:
        import shutil
        import tempfile
        hedef = Path(tempfile.gettempdir()) / "haar_yuz.xml"
        if not hedef.exists():
            shutil.copy(Path(cv2.data.haarcascades) / "haarcascade_frontalface_default.xml", hedef)
        _YUZ = cv2.CascadeClassifier(str(hedef))
    return _YUZ


def adam_parcasi(resim: np.ndarray, m: np.ndarray) -> np.ndarray:
    """Maskede yalniz adamin bagli parcasini birakir (yuzun icinde oldugu bilesen; yuz yoksa en buyugu).
    2026-12-06 (17 part01): kaput/araba/masa ayri parca olarak maskeye giriyordu, adamla birlikte kayiyordu."""
    H, W = m.shape
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 128).astype(np.uint8), 8)
    if n <= 2:
        return m
    g = cv2.cvtColor(cv2.resize(resim, (W // 4, H // 4)), cv2.COLOR_BGR2GRAY)
    sec = None
    for (x, y, w, h) in sorted(_yuz_bulucu().detectMultiScale(g, 1.1, 5, minSize=(30, 30)),
                               key=lambda r: -r[2] * r[3]):
        cy, cx = min(H - 1, (y + h // 2) * 4), min(W - 1, (x + w // 2) * 4)
        if lab[cy, cx] > 0:
            sec = lab[cy, cx]
            break
    if sec is None:
        sec = 1 + int(np.argmax(st[1:, 4]))
    return np.where(lab == sec, m, 0).astype(np.uint8)


def maske_uret(resimYol: Path, maskeYol: Path, oturum) -> None:
    """2026-12-06 (17 part01): isnet eli kesiyor, kaputu/arabayi adama katiyordu (el kopuyor, adam yarıdan kayiyor).
    BiRefNet (yerelde kurulu birefnet-general-lite) + yalniz adamin parcasi."""
    from PIL import Image
    from rembg import remove
    src = Image.open(resimYol).convert("RGB")
    m = np.array(remove(src, session=oturum, only_mask=True).convert("L"))
    m = adam_parcasi(cv2.cvtColor(np.array(src), cv2.COLOR_RGB2BGR), m)
    Image.fromarray(m).save(maskeYol)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("--bolum")
    ap.add_argument("--yeniden", action="store_true")
    ap.add_argument("--paralel", type=int, default=4,
                    help="ayni anda kac klip (varsayilan 4)")
    ap.add_argument("--onsuz", action="store_true",
                    help="ozne katmanini (alfali webm) uretme. Klip basina "
                         "~10 sn kazandirir ama vurgular oznenin ONUNDE "
                         "kalir; etiket makinenin arkasina giremez.")
    a = ap.parse_args()

    k = Path(a.klasor)
    plan = plan_oku(k / "uretim" / "plan.json")

    isler = []
    for b in plan["bolumler"]:
        ad = (f"part{b['no']}" if b.get("tur") == "part" and b.get("no")
              else b.get("tur", ""))
        if a.bolum and a.bolum != ad:
            continue
        for p in b.get("planlar", []):
            # 2026-12-02 (13 part05): animasyon/urun sahnesi/klip planlari da onceki resmi "gorsel" olarak tasiyor;
            # onlar da listeye girince AYNI klip paralel suereclerde iki kez uretilip dosya BOZULDU, render coktu.
            if not p.get("gorsel") or p.get("klipTuru"):
                continue
            if any(x[0] == ad and x[1] == p["gorsel"] for x in isler):
                continue
            isler.append((ad, p["gorsel"], p.get("kamera", "iceri"),
                          round(p["bit"] - p["bas"], 3)))

    if not isler:
        print("efekt uygulanacak resim plani yok")
        return 1

    from rembg import new_session
    oturum = new_session("birefnet-general-lite")
    maskeDizin = k / "uretim" / "maske"
    maskeDizin.mkdir(parents=True, exist_ok=True)

    print(f"{len(isler)} resim plani")

    # 1) Yapilacaklar listesi + eksik maskeler (ana surecte, tek model)
    kuyruk = []
    atlanan = 0
    for bolum, dosya, kamera, sure in isler:
        kaynak = k / "gorsel" / bolum / dosya
        if not kaynak.exists():
            print(f"  ! yok: {bolum}/{dosya}")
            continue
        cikti = k / "uretim" / "efekt" / bolum / f"{Path(dosya).stem}.mp4"
        if cikti.exists() and not a.yeniden:
            atlanan += 1
            continue
        maske = maskeDizin / f"{bolum}_{Path(dosya).stem}.png"
        if not maske.exists():
            maske_uret(kaynak, maske, oturum)
        onCikti = cikti.with_name(f"{Path(dosya).stem}_on")
        kuyruk.append((str(kaynak), str(maske), HAREKET.get(kamera, "in"),
                       sure, str(cikti), dosya,
                       None if a.onsuz else str(onCikti)))

    if not kuyruk:
        print(f"\nuretilen: 0   atlanan: {atlanan}")
        plan_efekt_ac(k, a.bolum)
        plan_onklip_esitle(k)
        return 0

    # 2) Klipleri paralel uret
    isci = max(1, min(a.paralel, len(kuyruk), (os.cpu_count() or 4)))
    print(f"  {isci} surecle uretiliyor")
    yapilan = 0
    with ProcessPoolExecutor(max_workers=isci) as havuz:
        gelecek = {
            havuz.submit(klip_yap, Path(ka), Path(ma), ha, su, Path(ci),
                         Path(oc) if oc else None): (do, ha, su)
            for ka, ma, ha, su, ci, do, oc in kuyruk
        }
        for f in as_completed(gelecek):
            do, ha, su = gelecek[f]
            try:
                f.result()
                yapilan += 1
                print(f"  {do:<10} {ha:<3} {su:>4.1f} sn")
            except Exception as e:                      # noqa: BLE001
                print(f"  ! {do}: {e}")

    print(f"\nuretilen: {yapilan}   atlanan: {atlanan}")
    plan_efekt_ac(k, a.bolum)
    plan_onklip_esitle(k)
    return 0


def plan_efekt_ac(k: Path, yalniz: str | None) -> None:
    """Klibi diskte olan resim planlarina efekt/onKlip yolunu yazar.

    04'te plan.json efekt KAPALIYKEN kuruldu (efekt: None); planlar
    elle duzeltildigi icin yeniden kurulmuyor. Bu yuzden efekt.py
    URETTIGI bolumun planini kendisi acar. YALNIZ --bolum ile verilen
    bolume dokunur: onayli partlarin plani degismesin."""
    if not yalniz:
        return
    yol = k / "uretim" / "plan.json"
    plan = plan_oku(yol)
    kok = k / "uretim" / "efekt"
    acilan = 0
    for b in plan.get("bolumler", []):
        ad = (f"part{b['no']}" if b.get("tur") == "part" and b.get("no")
              else b.get("tur", ""))
        if ad != yalniz:
            continue
        for p in b.get("planlar", []):
            if not p.get("gorsel") or p.get("klipTuru"):   # animasyon planinin arka plan resmine efekt ACILMAZ
                continue
            kokAd = Path(p["gorsel"]).stem
            if (kok / ad / f"{kokAd}.mp4").exists():
                p["efekt"] = f"{ad}/{kokAd}.mp4"
                if not isinstance(p.get("onKlip"), dict):
                    p["onKlip"] = f"{ad}/{kokAd}_on"
                acilan += 1
    yol.write_text(json.dumps(plan, ensure_ascii=False, indent=2),
                   encoding="utf-8")
    print(f"plan.json: {yalniz} — {acilan} resim planinda efekt acik")


def plan_onklip_esitle(k: Path) -> None:
    """plan.json'daki onKlip alanlarini DISKTEKI gercekle esitler.

    plan.json efekt'ten ONCE kuruluyor, yani onKlip yazildiginda dosya
    daha yok. '--onsuz' calistirilmissa ya da bir klip patlamissa
    Remotion var olmayan bir resmi acmaya calisip render'i
    dusuruyordu. Burada olmayanlar null'a cekilir; Video.tsx o planda
    ozne katmanini cizmez, vurgu eskisi gibi onde kalir.

    Var olanlar icin kutu.json'daki konum ve olcu plana yazilir ki
    Remotion resmi dogru yere koysun.
    """
    yol = k / "uretim" / "plan.json"
    plan = plan_oku(yol)
    kok = k / "uretim" / "efekt"
    degisen = 0
    for b in plan.get("bolumler", []):
        for p in b.get("planlar", []):
            ad = p.get("onKlip")
            if not ad:
                continue
            if isinstance(ad, dict):
                ad = ad.get("dizin")
            kutuYol = kok / str(ad) / "kutu.json"
            if not kutuYol.exists():
                p["onKlip"] = None
                degisen += 1
                continue
            kutu = json.loads(kutuYol.read_text(encoding="utf-8"))
            kutu["dizin"] = str(ad).replace("\\", "/")
            p["onKlip"] = kutu
    yol.write_text(json.dumps(plan, ensure_ascii=False, indent=2),
                   encoding="utf-8")
    if degisen:
        print(f"plan.json: {degisen} planda ozne katmani yok, kapatildi")


if __name__ == "__main__":
    raise SystemExit(main())
