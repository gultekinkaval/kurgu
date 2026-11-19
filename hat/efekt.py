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
EN, BOY = 1920, 1080
# Tuval cikistan genis: kamera kayarken kenar bosa dusmesin
TUVAL_EN, TUVAL_BOY = 2304, 1296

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
    if hareket == "in":
        return 1 + .10 * t, 1 + .18 * t, 0, 0, 0, 0
    if hareket == "out":
        return 1.10 - .10 * t, 1.18 - .18 * t, 0, 0, 0, 0
    if hareket == "lr":
        return 1.20, 1.26, -180 + 360 * t, -260 + 520 * t, 0, 0
    if hareket == "rl":
        return 1.20, 1.26, 180 - 360 * t, 260 - 520 * t, 0, 0
    return 1.20, 1.26, 0, 0, 100 - 200 * t, 150 - 300 * t   # "up"


def _matrisler(hareket: str, t: float, taban: float,
               eksenX: float, eksenY: float):
    """O andaki arka plan (Mb) ve on katman (Mf) donusumleri."""
    sb, sf, dxb, dxf, dyb, dyf = _hareket(hareket, t)
    kb = taban * sb
    Mb = np.float32([[kb, 0, EN / 2 - kb * TUVAL_EN / 2 + dxb],
                     [0, kb, BOY / 2 - kb * TUVAL_BOY / 2 + dyb]])
    kf = taban * sf
    ex = Mb[0, 0] * eksenX + Mb[0, 2]
    ey = Mb[1, 1] * eksenY + Mb[1, 2]
    Mf = np.float32([[kf, 0, ex - kf * eksenX + (dxf - dxb)],
                     [0, kf, ey - kf * eksenY + (dyf - dyb)]])
    return Mb, Mf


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
    genis = cv2.dilate(sert, np.ones((25, 25), np.uint8))
    kucuk = cv2.resize(img, (TUVAL_EN // 2, TUVAL_BOY // 2))
    kucukMaske = cv2.resize(genis, (TUVAL_EN // 2, TUVAL_BOY // 2))
    arkaKucuk = cv2.inpaint(kucuk, kucukMaske, 9, cv2.INPAINT_TELEA)
    arka = cv2.resize(arkaKucuk, (TUVAL_EN, TUVAL_BOY),
                      interpolation=cv2.INTER_CUBIC)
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
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
         "-pix_fmt", "yuv420p", str(cikti)],
        stdin=subprocess.PIPE,
    )

    taban = EN / TUVAL_EN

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
                _, Mf_ = _matrisler(hareket, tt, taban, eksenX, eksenY)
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
        t = yumusat(i / max(kare - 1, 1))
        sb, sf, dxb, dxf, dyb, dyf = _hareket(hareket, t)

        # On katman kendi ayak noktasindan olceklenir
        Mb, Mf = _matrisler(hareket, t, taban, eksenX, eksenY)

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
        yer = -600 + (EN * 0.8 + BOY * 0.6 + 1200) * (i / max(kare - 1, 1))
        bantK = np.exp(-((caprazK - yer) / 260.0) ** 2)
        bant = cv2.resize(bantK, (EN, BOY), interpolation=cv2.INTER_LINEAR)[..., None]
        isik = bant * np.array([20, 28, 36], np.float32)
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


def maske_uret(resimYol: Path, maskeYol: Path, oturum) -> None:
    from PIL import Image
    from rembg import remove
    src = Image.open(resimYol).convert("RGB")
    remove(src, session=oturum, only_mask=True).save(maskeYol)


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
            if not p.get("gorsel"):
                continue
            isler.append((ad, p["gorsel"], p.get("kamera", "iceri"),
                          round(p["bit"] - p["bas"], 3)))

    if not isler:
        print("efekt uygulanacak resim plani yok")
        return 1

    from rembg import new_session
    oturum = new_session("isnet-general-use")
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
    plan_onklip_esitle(k)
    return 0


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
