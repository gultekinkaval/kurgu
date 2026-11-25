r"""Vurgu koordinatlarini RESME BAKARAK duzeltir.

SORUN
Koordinatlari scriptten yazdim, resimlere bakarak degil. Kota cizgisi
karin karda duruyordu, montun yaninda degil. Elektrokamin'de bunlar
elle ayarlanmisti, o yuzden orada cizgiler gercekten bir sey
gosteriyor.

NASIL
Konu her karede ayni: montu giymis bir adam. Yuzu bulursan montu da
bulursun — gogus, yuzun bir bucuk yuz boyu altindadir. Haar yuz
tespiti (on + profil) kullaniliyor; bulunamazsa kadrajin ortasinda
en cok kenar bulunan dikey serit alinir (adam oradadir).

  GOSTEREN tipler (cagri, kota, detay, nisan, tarama):
      birinci nokta = GOGUS/SIRT, yani montun uzeri
      ikinci nokta (varsa) = oznenin UZAK tarafindaki bos kose
  PANEL tipleri (cubuk, karsilastirma, liste, sure, puan, damga,
  uyari, tik): govdesi genis, oznenin uzerine binmemeli — oznenin
      ters tarafina, guvenli bantta bir noktaya konur.

Cikti: sahne_<bolum>.txt dosyasindaki vurgu alani guncellenir.

    vurgu_hedefle.py <video_klasoru> <bolum> <sahne_dosyasi>
"""
import json
import re
import sys
from pathlib import Path

import cv2
import numpy as np

k = Path(sys.argv[1])
bolum = sys.argv[2]
sahneYolu = Path(sys.argv[3])

EN, BOY = 1920, 1080
GOSTEREN = {"cagri", "kota", "detay", "nisan", "tarama"}
# plan_kur.VURGU_BANT ile ayni mantik
PANEL_BANT = (24, 72, 20, 76)

# Haar yuz dosyalari bu opencv derlemesinde YOK (headless paket).
# Yerine NETLIK kullaniliyor: bu karelerde arka plan sig alan
# derinligiyle bulanik, adam net. Laplacian enerjisinin en yuksek
# oldugu bolge adamdir.


def kare_getir(p: dict) -> np.ndarray | None:
    if p.get("gorsel"):
        yol = k / "gorsel" / bolum / p["gorsel"]
        if yol.exists():
            return cv2.imread(str(yol))
    if p.get("klip"):
        yol = k / Path(p["klip"]).parent.name / bolum / Path(p["klip"]).name
        yol = k / "flow" / bolum / Path(p["klip"]).name
        if not yol.exists():
            yol = k / "klip" / bolum / Path(p["klip"]).name
        if yol.exists():
            # Uc karenin (%20/%50/%80) ortalamasi: adam hareket edince
            # tek kareye gore konan grafik onun ustune biniyordu.
            c = cv2.VideoCapture(str(yol)); n = int(c.get(cv2.CAP_PROP_FRAME_COUNT))
            kl = []
            for o in (0.2, 0.5, 0.8):
                c.set(cv2.CAP_PROP_POS_FRAMES, max(0, int(n * o))); ok, fr = c.read()
                if ok:
                    kl.append(fr.astype(np.float32))
            c.release()
            if kl:
                return [x.astype(np.uint8) for x in kl]
    return None


def govde_bul(img: np.ndarray) -> tuple[float, float, float]:
    """(gogus_x%, gogus_y%, ozne_x%) dondurur.

    Netlik haritasinin en yogun yuzde onluk diliminin agirlik
    merkezi = adam. Gogus, o kutlenin biraz USTU: bacaklar da
    kutleye giriyor, merkez bele dusuyor.
    """
    h, w = img.shape[:2]
    gri = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    lap = np.abs(cv2.Laplacian(gri, cv2.CV_32F, ksize=3))
    lap = cv2.blur(lap, (41, 41))
    esik = np.percentile(lap, 90)
    maske = (lap >= esik).astype(np.float32)
    # Kenarlardaki keskin cerceveyi disla
    maske[:, : int(w * 0.06)] = 0
    maske[:, int(w * 0.94):] = 0
    maske[: int(h * 0.04), :] = 0
    maske[int(h * 0.96):, :] = 0
    if maske.sum() < 50:
        return 50.0, 50.0, 50.0
    ys, xs = np.nonzero(maske)
    ox = float(xs.mean()) / w * 100
    # GOGUS = netlik kutlesinin USTUNDEN uste birlik mesafe asagisi.
    # Once ortalamadan biraz yukari aliniyordu; boydan cekimde
    # bacaklar da kutleye girdigi icin nokta bele, hatta kalcaya
    # dusuyor, yazinin cizgisi pantolonu gosteriyordu.
    ust = float(np.percentile(ys, 6))
    alt = float(np.percentile(ys, 94))
    gy = (ust + 0.32 * (alt - ust)) / h * 100
    # x de govdenin o hizasindaki netlik merkezinden okunur
    bant = np.abs(ys - (gy / 100 * h)) < h * 0.08
    if bant.sum() > 30:
        ox = float(xs[bant].mean()) / w * 100
    return ox, min(74.0, max(20.0, gy)), ox


SLOT = re.compile(r"^#\s*-+\s*(\d+)\s")

plan = json.loads((k / "uretim" / "plan.json").read_text(encoding="utf-8-sig"))
b = next(x for x in plan["bolumler"]
         if Path(x.get("ses", "")).stem == bolum)

yeni = {}
for i, p in enumerate(b["planlar"]):
    vl = p.get("vurgu") or []
    yazili = bool(p.get("yazi") and (p.get("yazi") or {}).get("metin"))
    if not vl and not yazili:
        continue
    img = kare_getir(p)
    if img is None:
        print(f"  plan {i:>3}: kare yok, atlandi")
        continue
    # Flow'da uc kare: her birinde adam ayri bulunur, konum ortalanir.
    kareler = img if isinstance(img, list) else [img]
    olcum = [govde_bul(x) for x in kareler]
    gx = float(np.mean([o[0] for o in olcum])); gy = float(np.mean([o[1] for o in olcum]))
    ox = float(np.mean([o[2] for o in olcum]))
    if not vl:
        # YAZILI PLAN: yazi kutusunun cizgisi bu noktaya gider. Cizgi
        # montu gostersin diye nokta gogus/govde uzerine konur
        # (Elektrokamin tarzi cizgili kutu). Tip 'cagri' yazilir ki
        # sahne dosyasindaki satir gecerli kalsin; grafik plan_kur'da
        # zaten siliniyor, yalniz noktasi yaziya kaliyor.
        yeni[i] = ("cagri", [[round(gx, 1), round(gy, 1)]])
        print(f"  plan {i:>3}  yazi-cizgisi  ozne x%{ox:4.0f}  -> {[round(gx,1), round(gy,1)]}")
        continue
    v = vl[0]
    tip = v["tip"]
    nokta = v.get("noktalar") or []
    if tip == "kota":
        # KOTA teknik resim olcusudur: DIKEY olmali. Iki ucu uzak
        # koselere verince cizgi diyagonal oluyor ve degeri ters
        # donuyordu. Ozne'nin bos yanina, boyunca uzanan bir olcu.
        kx = round(min(80.0, max(18.0, ox + (-13 if ox > 50 else 13))), 1)
        yeniNokta = [[kx, round(max(16.0, gy - 15), 1)],
                     [kx, round(min(82.0, gy + 17), 1)]]
    elif tip in GOSTEREN:
        birinci = [round(gx, 1), round(gy, 1)]
        if len(nokta) > 1:
            # Etiket ucu: oznenin TERS tarafinda, ust bant
            ex = 16.0 if ox > 50 else 82.0
            ikinci = [ex, 22.0]
            yeniNokta = [birinci, ikinci]
        else:
            yeniNokta = [birinci]
    else:
        ax, bx, ay, by = PANEL_BANT
        px = ax if ox > 50 else bx
        # Heiz.tsx panelleri 620-725 px genis: %24'ten baslayinca ortadaki
        # adamin ustune biniyordu (part05 ve part04'te). Sol kenara.
        if tip in ("akku", "laufzeit", "thermo", "zonen", "mah", "fieber", "messzeit", "speicher", "datenblatt", "abstand", "modus", "vielseitig", "rohrspanne", "tiefe", "karton", "spannung", "drehzahl", "spo2", "pulswelle", "perfusion", "toleranz", "messdauer", "fehlerliste", "helligkeit", "drehen", "rang", "unruhe", "garantie", "bewertung", "strichliste", "amperesalat", "hubraum", "ampvhub", "lumen", "ladestand", "kaelte", "whrechnung", "gewicht", "kabel", "zwoelfvolt", "fahrzeugschein") and px == ax:
            px = 4.0
        # Cubuk/karsilastirma soldan saga acilir: %72'den baslayinca rakam
        # ekrandan cikiyordu (04 part04, part03). Sag tarafta %52.
        if tip in ("cubuk", "karsilastirma") and px == bx:
            px = 52.0
        py = nokta[0][1] if nokta else 70.0
        yeniNokta = [[px, min(by, max(ay, py))]]
    yeni[i] = (tip, yeniNokta)
    print(f"  plan {i:>3}  {tip:<14} ozne x%{ox:4.0f}  -> {yeniNokta}")

# --- sahne dosyasina yaz ---
# plan sirasi = slot sirasi (1'den baslar)
satirlar = sahneYolu.read_text(encoding="utf-8-sig").splitlines()
cikti, degisen = [], 0
for s in satirlar:
    p = [x.strip() for x in s.split(";;")]
    if len(p) >= 4 and p[0].isdigit() and (int(p[0]) - 1) in yeni:
        tip, nk = yeni[int(p[0]) - 1]
        govde = p[2].split("|", 1)
        etiket = ("|" + govde[1]) if len(govde) > 1 else ""
        if len(nk) > 1:
            p[2] = f"{tip} {nk[0][0]},{nk[0][1]} -> {nk[1][0]},{nk[1][1]} {etiket}".replace("  ", " ")
        else:
            p[2] = f"{tip} {nk[0][0]},{nk[0][1]} {etiket}".replace("  ", " ")
        degisen += 1
        cikti.append(" ;; ".join(p))
    else:
        cikti.append(s)
sahneYolu.write_text("\n".join(cikti) + "\n", encoding="utf-8")
print(f"\n{degisen} vurgu koordinati guncellendi -> {sahneYolu.name}")
