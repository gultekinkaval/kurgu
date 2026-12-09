"""
plan.json ureticisi.

Script + part basina zaman damgalari + promptlar.txt'yi birlestirip
videonun tam planini cikarir. Her plan ve her katman olayinin
kacinci saniyede basladigi burada hesaplanir.
"""

import re
import subprocess
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import (  # noqa: E402
    Bolum, cumle_bul, plan_yaz, script_ayristir, srt_oku,
)

# --- Koreografi sabitleri (SARTNAME.md bolum 4.8) ---
ETIKET_GECIKME = 15.0      # part basindan kac sn sonra teknik etiket girer
ETIKET_SURE = 20.0
ALTBANT_SURE = 6.0
ABONE_SURE = 5.5
ARA = 0.5                  # ogeler arasi nefes
PART_GECIS = 4.0           # partlar arasi sessiz pay (muzik yukselir)
INTRO_SURE = 4.0

# Alt bant yazilari VIDEONUN DILINE gore secilir. Once Almanca sabit
# yaziliydi; Ingilizce 03_heated_jacket_en'de hook, 04, 02 ve finale
# Almanca bant girdi, kullanici teslimden sonra gordu.
ALTBANT_METIN = {
    "de": ("👇 AMAZON-LINKS IN DER BESCHREIBUNG 👇",
           "VERGISS NICHT, DAS VIDEO ZU LIKEN",
           "DANKE, DASS IHR HIER SEID!"),
    "en": ("👇 AMAZON LINKS IN THE DESCRIPTION 👇",
           "DON'T FORGET TO LIKE THE VIDEO",
           "THANKS FOR BEING HERE!"),
}
AMAZON, LIKE, DANKE = ALTBANT_METIN["de"]


def video_dili(k: Path) -> str:
    """montaj.bolum_dili ile ayni kural (dongusel import olmasin diye
    burada da var): dil.txt, yoksa _en eki -> en, degilse de."""
    yol = k / "dil.txt"
    if yol.exists():
        d = yol.read_text(encoding="utf-8-sig").strip().lower()
        if d:
            return d
    return "en" if k.name.endswith("_en") else "de"

# Amazon linkleri ve abone animasyonu hangi partlarda gorunur.
# Birer part atlanir: hook -> 04 -> 02 -> final.
# (Once 05 ve 03 yazilmisti; kullanici araligi duzeltti.)
UZUN_SIRA = {"04", "02"}


PLAN_SURE = 5.0            # resim planinin suresi
# Flow videosu 8 saniye URETILIYOR ama klip_bol.py ortadan bolup iki
# ayri 5 saniyelik plan yapiyor. Kurguya gelen plan 5 saniyedir.
AI_SURE = 5.0
EN_KISA_SLOT = 2.5         # bundan kisa kalan slot oncekine eklenir

# Kurgu dongusu. Siralama asil olarak PROMPT dosyasindan geliyor
# (slotlari_promptan); bunlar prompt dosyasi yoksa kullanilan yedek.
#   urun videosu VARSA : resim · flow · resim · urun   (20 sn)
#   urun videosu YOKSA : resim · flow · resim · resim  (20 sn)
DONGU_KLIPLI = [("resim", PLAN_SURE), ("flow", AI_SURE),
                ("resim", PLAN_SURE), ("klip", PLAN_SURE)]
DONGU_KLIPSIZ = [("resim", PLAN_SURE), ("flow", AI_SURE),
                 ("resim", PLAN_SURE), ("resim", PLAN_SURE)]

SLOT_BASLIK = re.compile(r"^#\s*-+\s*(\d+)")

# tur -> nominal slot boyu (saniye)
NOMINAL = {"resim": PLAN_SURE, "klip": PLAN_SURE, "flow": AI_SURE, "anim": PLAN_SURE, "canli": PLAN_SURE}   # anim: tam ekran animasyon (hat/iskelet.py)


def slotlari_promptan(kayitlar: list[dict], sure: float
                      ) -> list[tuple[str, float]]:
    """Slot dizisini PROMPT dosyasindan alir, boylari sureye yayar.

    Donguye gore bolmek, prompt sayisi slot sayisindan azsa bolumun
    sonunda BOS kare birakiyordu: finalde 15 prompt vardi ama dongu
    19 slot istiyordu, son 4,64 saniye kapkara kaldi, ses devam etti.
    Dogrusu: sirayi prompt belirler, sure ona gore olceklenir.
    """
    if not kayitlar:
        return []
    turler = [k.get("tur", "resim") for k in kayitlar]
    toplam = sum(NOMINAL.get(t, PLAN_SURE) for t in turler)
    if toplam <= 0:
        return []
    olcek = sure / toplam
    slotlar = [(t, NOMINAL.get(t, PLAN_SURE) * olcek) for t in turler]
    # yuvarlama artigini son slota ver ki bolum tam dolsun
    fark = sure - sum(b for _, b in slotlar)
    tur, boy = slotlar[-1]
    slotlar[-1] = (tur, boy + fark)
    return slotlar


def slotlari_kur(sure: float, klipVar: bool) -> list[tuple[str, float]]:
    """Bolum suresini donguye gore slotlara boler.

    Son slot EN_KISA_SLOT'tan kisa kalirsa oncekine eklenir; boylece
    yarim kalmis bir kare olusmaz.
    """
    dongu = DONGU_KLIPLI if klipVar else DONGU_KLIPSIZ
    slotlar: list[tuple[str, float]] = []
    t = 0.0
    i = 0
    while t < sure - 0.01:
        tur, boy = dongu[i % len(dongu)]
        boy = min(boy, sure - t)
        slotlar.append((tur, boy))
        t += boy
        i += 1
    if len(slotlar) > 1 and slotlar[-1][1] < EN_KISA_SLOT:
        tur, boy = slotlar[-2]
        slotlar[-2] = (tur, boy + slotlar[-1][1])
        slotlar.pop()
    return slotlar

# tur -> (klasor, dosya oneki, uzanti)
TUR_DOSYA = {
    "resim": ("gorsel", "p", ".png"),
    "klip":  ("klip",   "k", ".mp4"),
    "flow":  ("flow",   "f", ".mp4"),
    "anim":  ("gorsel", "a", ".png"),
    "canli": ("gorsel", "c", ".png"),   # Flow yerine canli urun sahnesi / ikinci aci (iskelet.py)   # dosyasi yok; iskelet.py arka resmi ve icerigi atar
}


def promptlari_oku(yol: Path) -> list[dict]:
    """promptlar/<bolum>.txt -> sirali plan kayitlari.

    Her kayit '# ---- N  R' basligiyla baslar; N plan sirasidir.
    Dosya adi slot numarasindan uretilir: resim p04.png, klip k03.mp4,
    flow f08.mp4. Boylece prompt dosyasinda dosya adi tekrarlanmaz.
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
            simdiki = {"no": int(m.group(1)), "vurgu": [], "tur": "resim"}
            kayitlar.append(simdiki)
            continue
        if s.startswith("#") or simdiki is None or ":" not in s:
            continue
        anahtar, deger = s.split(":", 1)
        anahtar, deger = anahtar.strip().lower(), deger.strip()
        if anahtar == "tur":
            simdiki["tur"] = deger.lower()
        elif anahtar == "kamera":
            simdiki["kamera"] = deger
        elif anahtar == "kes":
            simdiki["kes"] = deger
        elif anahtar == "yazi":
            p = [x.strip() for x in deger.split("|")]
            simdiki["yazi"] = {
                "metin": p[0],
                "hareket": p[1] if len(p) > 1 else "sirali",
                "yer": p[2] if len(p) > 2 else "solUst",
            }
        elif anahtar == "anlatim":
            # CAPA: bu planin denk gelmesi gereken cumle. plan_kur
            # altyazida bulup plani tam oraya oturtur.
            simdiki["anlatim"] = deger
        elif anahtar == "vurgu":
            simdiki["vurgu"].append(vurgu_ayristir(deger))

    for k in kayitlar:
        _, onek, uzanti = TUR_DOSYA.get(k["tur"], TUR_DOSYA["resim"])
        k["dosya"] = f"{onek}{k['no']:02d}{uzanti}"
    kayitlar.sort(key=lambda k: k["no"])
    return kayitlar


# Vurgunun KENDI govdesi noktadan saga/sola aciliyor. Koordinati
# kenara cok yakin verince govde kadrajin disinda kaliyor: part05'te
# 'karsilastirma 8,60' cubuklari solda kesildi, "RANK" etiketi hic
# gorunmedi. Tipe gore en kucuk/en buyuk x,y:
#   panel acanlar (cubuk, karsilastirma, liste, sure, puan) soluna
#   genis bir kutu ciziyor, x en az 22 olmali.
VURGU_BANT = {
    "cubuk": (22, 86, 18, 80), "karsilastirma": (22, 86, 18, 78),
    "liste": (22, 86, 16, 74), "sure": (22, 86, 18, 80),
    "puan": (22, 86, 16, 80), "damga": (16, 84, 16, 80),
    "uyari": (20, 84, 16, 80),
    # 04: videoya ozel animasyonlar (Heiz.tsx). Paneller 330-500 px
    # genis; sol ust kosesi bu bantta kalinca sag kenardan tasmaz.
    "akku": (4, 62, 8, 62), "laufzeit": (4, 58, 8, 62),
    "thermo": (4, 70, 6, 58), "zonen": (4, 62, 6, 58), "mah": (4, 58, 8, 64),
    # 05 Premium Vital (Vital.tsx), panel 340-680 px genis (olcekli)
    "fieber": (4, 60, 6, 64), "messzeit": (4, 70, 6, 66), "speicher": (4, 58, 6, 56),
    "datenblatt": (4, 58, 6, 66), "abstand": (4, 60, 6, 62), "modus": (4, 62, 6, 66),
    "vielseitig": (4, 58, 6, 60),
    # 06 Rohrreinigung (Rohr.tsx), panel 490-780 px genis (olcekli)
    "rohrspanne": (4, 58, 6, 62), "tiefe": (4, 58, 6, 66), "karton": (4, 70, 6, 56),
    "spannung": (4, 64, 6, 62), "drehzahl": (4, 68, 6, 60),
    # 07 Pulsoximeter (Pulsox.tsx)
    "spo2": (4, 66, 6, 50), "pulswelle": (4, 58, 6, 62), "perfusion": (4, 60, 6, 64),
    "toleranz": (4, 60, 6, 64), "messdauer": (4, 72, 6, 56),
    "fehlerliste": (4, 55, 6, 52), "helligkeit": (4, 57, 6, 60), "drehen": (4, 64, 6, 51),
    "rang": (4, 54, 6, 66), "unruhe": (4, 57, 6, 55), "garantie": (4, 57, 6, 61), "bewertung": (4, 57, 6, 62),
    # 08 Starthilfe (Starthilfe.tsx)
    "strichliste": (4, 66, 6, 62), "amperesalat": (4, 64, 6, 54), "hubraum": (4, 62, 6, 64), "ampvhub": (4, 49, 6, 47), "lumen": (4, 58, 6, 64), "ladestand": (4, 62, 6, 62), "kaelte": (4, 63, 6, 62), "whrechnung": (4, 49, 6, 65), "gewicht": (4, 62, 6, 62), "kabel": (4, 60, 6, 67), "zwoelfvolt": (4, 62, 6, 62), "fahrzeugschein": (4, 60, 6, 62),
    # 10 Steckdose (Steckdose.tsx)
    "wattgrenze": (4, 62, 6, 62), "standbyluecke": (4, 62, 6, 60), "appzaehler": (4, 64, 6, 60),
    "doppeldose": (4, 60, 6, 60), "ampererechnung": (4, 58, 6, 66), "typenschild": (4, 60, 6, 62),
    # 11 Inhalator (Inhalator.tsx)
    "maskenzaehler": (4, 60, 6, 62), "rangleiter": (4, 58, 6, 62), "schlauch": (4, 58, 6, 64),
    "ausatemstopp": (4, 58, 6, 62), "nebelrate": (4, 62, 6, 56), "widerspruch": (4, 58, 6, 62),
    # 12 Galaxy Buds (Buds.tsx) — paneller kadrajin ~yarisi genislikte
    "zincir": (4, 50, 6, 60), "paket": (4, 50, 6, 62), "servis": (4, 51, 6, 60), "bescodec": (4, 48, 6, 64), "odatavani": (4, 52, 6, 58),
    "gridugme": (4, 50, 6, 60), "menutasindi": (4, 50, 6, 60), "adimlar": (4, 50, 6, 60), "varsayilan": (4, 50, 6, 60), "rozet": (4, 50, 6, 60), "budsliste": (4, 50, 6, 60), "kapilar": (4, 50, 6, 60), "dipnot": (4, 50, 6, 60), "ikicihaz": (4, 50, 6, 60), "surumcizgisi": (4, 50, 6, 60), "taban": (4, 50, 6, 60), "ikisatir": (4, 50, 6, 60), "denklem": (4, 50, 6, 60), "uyarlamali": (4, 50, 6, 60), "merdiven": (4, 50, 6, 60), "hepacik": (4, 50, 6, 60), "ikiyollu": (4, 50, 6, 60), "donusum": (4, 50, 6, 60),
    # 13 Badheizkoerper (Bad.tsx), paneller 520-640 px
    "wattflaeche": (4, 62, 6, 60), "bohrliste": (4, 64, 6, 58), "stromuhr": (4, 64, 6, 62),
    "wandlast": (4, 64, 6, 60), "badzonen": (4, 62, 6, 60), "massrechnung": (4, 62, 6, 58),
    # 14 Blutdruck (Blutdruck.tsx), paneller 560-640 px
    "manschette": (4, 62, 6, 60), "zeitstempel": (4, 62, 6, 60), "mittelwert3": (4, 64, 6, 60), "gruppenliste": (4, 64, 6, 52),
    "displayvergleich": (4, 62, 6, 58), "papierzaehler": (4, 64, 6, 58),
    "ampelskala": (4, 64, 6, 60), "speicherfrage": (4, 62, 6, 58), "appgeneration": (4, 64, 6, 58),
    "testurteil": (4, 64, 6, 58), "garantiejahre": (4, 64, 6, 58), "preisfaktor": (4, 64, 6, 58), "zettelapp": (4, 62, 6, 58),
    "scanskala": (4, 62, 6, 58), "kaufzaehler": (4, 64, 6, 58), "messtipps": (4, 62, 6, 52),
    # 15 Gasheizung (Gas.tsx), paneller 520-620 px
    "gaskippen": (4, 64, 6, 58), "gasschutzschild": (4, 62, 6, 58), "gasueberhitzung": (4, 64, 6, 58), "gasflaeche": (4, 62, 6, 58),
    "gasbestseller": (4, 64, 6, 58), "gasflaschenuhr": (4, 62, 6, 58), "gaslueften": (4, 62, 6, 58), "gaskeller": (4, 62, 6, 58), "gassauerstoff": (4, 62, 6, 58), "gasraumcheck": (4, 62, 6, 50), "gasraumwuerfel": (4, 62, 6, 58),
    # 17 Batterieladegeraet (Lade.tsx), paneller 600-640 px
    "ladekalender": (4, 60, 6, 58), "ladetypen": (4, 62, 6, 58), "ladeleiter": (4, 61, 6, 56),
    "ladeforce": (4, 61, 6, 52), "ladetemperatur": (4, 62, 6, 55), "ladezeit": (4, 59, 6, 56), "ladeschild": (4, 62, 6, 55),
    "laderuhe": (4, 61, 6, 54), "ladeeingang": (4, 59, 6, 55), "ladecheck": (4, 61, 6, 60),
    # 20 Luftbefeuchter (Feucht.tsx), paneller 600-640 px
    "feuchtsensor": (4, 60, 6, 56), "feuchtmlh": (4, 60, 6, 56), "feuchttitel": (4, 60, 6, 56), "feuchttasten": (4, 60, 6, 56), "feuchtmass": (4, 60, 6, 56), "feuchtknopf": (4, 60, 6, 56), "feuchtflaeche": (4, 60, 6, 56), "feuchttechnik": (4, 60, 6, 56), "feuchtwasserhahn": (4, 60, 6, 56), "feuchtsiegel": (4, 60, 6, 56), "feuchtwaage": (4, 60, 6, 56), "feuchthygro": (4, 60, 6, 56), "feuchtwatt": (4, 60, 6, 56),
    # 19 Klumpstreu (Streu.tsx), paneller 560-620 px
    "streuuhr": (4, 60, 6, 56), "streuklumpen": (4, 60, 6, 56), "streustaub": (4, 60, 6, 56), "streugeruch": (4, 60, 6, 56), "streusack": (4, 60, 6, 56), "streuschicht": (4, 60, 6, 56), "streukatzen": (4, 60, 6, 56), "streupfoten": (4, 60, 6, 56), "streukipp": (4, 60, 6, 56), "streuwahl": (4, 60, 6, 56), "streurang": (4, 60, 6, 56), "streuwohnung": (4, 60, 6, 56),
    # 18 Koerperwaage (Waage.tsx), paneller 600-640 px
    "waagekalender": (4, 60, 6, 56), "waagebia": (4, 60, 6, 56), "waagelast": (4, 60, 6, 56), "waageapps": (4, 60, 6, 56), "waagevarianten": (4, 60, 6, 56), "waagenote": (4, 60, 6, 56), "waageboden": (4, 60, 6, 56), "waagekurve": (4, 60, 6, 56), "waagekaeufe": (4, 60, 6, 56), "waagepunkte": (4, 60, 6, 56),
    # 16 Galaxy Watch (Watch.tsx) — wsekme tam genislik, nokta kullanilmaz
    "wsekme": (0, 100, 0, 100),
    "wsira": (4, 64, 6, 58), "wrollout": (4, 66, 6, 58), "wdepo": (4, 65, 6, 58), "wsurum": (4, 64, 6, 60), "wboy": (4, 66, 6, 58), "wliste": (4, 68, 6, 50), "wpil40": (4, 64, 6, 60), "wpil44": (4, 64, 6, 60), "wtuketim": (4, 64, 6, 60), "wyuzde": (4, 64, 6, 58), "wyuk": (4, 66, 6, 58), "wcip": (4, 68, 6, 58), "wfiyat": (4, 66, 6, 58), "wtuzak": (4, 66, 6, 58), "wcerceve": (4, 66, 6, 58), "wbiryil": (4, 66, 6, 60),
    # 3B oda isinma haritasi (Oda3D.tsx) tam ekran — nokta kullanilmaz
    "oda3d": (0, 100, 0, 100),
}
VURGU_BANT_VARSAYILAN = (12, 88, 14, 84)


def vurgu_bantla(planlar: list[dict]) -> list[dict]:
    """Vurgu koordinatlarini kadrajin icinde kalacak sekilde kirpar."""
    for p in planlar:
        for v in (p.get("vurgu") or []):
            ax, bx, ay, by = VURGU_BANT.get(v.get("tip"),
                                            VURGU_BANT_VARSAYILAN)
            v["noktalar"] = [[min(bx, max(ax, n[0])),
                              min(by, max(ay, n[1]))]
                             for n in (v.get("noktalar") or [])]
    return planlar


def yazi_vurgu_ayir(planlar: list[dict], hepsiYazili: bool = False,
                    klipYazili: bool = False) -> list[dict]:
    """Bir planda YA yazi YA animasyon olur, ikisi birden olmaz.

    03'un part05'i boyle cikti: 41 planin hepsinde hem ekran yazisi
    hem vurgu grafigi vardi, sekizinde iki vurgu. Kullanici izleyip
    "ortalik cumbus alanina donmus" dedi. Karar: **bir resim yazi,
    sonraki resim animasyon.**

    Siralama plan sirasina gore: cift sirali planda yazi, tek sirali
    planda vurgu. Birinde o alan zaten bossa (yazisi olmayan plan
    gibi) digeri kalir — bos kare uretmenin anlami yok.

    Vurgu birden fazlaysa yalniz BIRINCISI kalir: "bazilarina iki
    animasyon" denemesi de ayni cumbuse katkida bulunuyordu.
    """
    # OK/KOTA/ZOOM KUTUSU KALDIRILDI (19 Kasim).
    #
    # Bu grafikler bir seyi GOSTERMEK icin var. Elektrokamin'de
    # kadrajda gosterilecek bir sey vardi: kumanda, dugme, cam kenari,
    # duvar braketi. 03'un resimleri "adam karli yolda duruyor" —
    # kadrajda parca yok. Ok bosluga bakiyor, zoom kutusu bos bir yeri
    # buyutuyor, kota adamin kolunu olcuyor. Kullanici: "gosterilecek
    # bir sey yok, ok yok".
    #
    # Yerine hareket PLANIN KENDISINDEN geliyor: her plan bir onceki
    # uzerine kayarak girip ters yone kayarak cikiyor (Video.tsx
    # PLAN_YON). Yazi da kendi hareketiyle giriyor.
    #
    # Veri paneli olan tipler (cubuk, karsilastirma) bir seyi
    # GOSTERMIYOR, veriyi KENDI icinde tasiyor — onlar kaliyor.
    GOSTEREN = {"cagri", "kota", "detay", "nisan", "tarama", "tik",
                "damga", "uyari", "puan", "sure", "liste"}
    # CIZGININ UCU, grafik silinmeden ONCE alinir. Yazi kutusu bu
    # noktaya ince sari cizgi ceker (Elektrokamin tarzi: "yazi
    # cizgiyle geliyor, cizgiyle hareket ediyor"). Eskiden once
    # grafikler siliniyor, sonra nokta araniyordu — nokta hic
    # bulunmuyor, yazilarin cogu cizgisiz kaliyordu.
    for p in planlar:
        y = p.get("yazi")
        if y and y.get("metin") and not y.get("hedef"):
            for v in (p.get("vurgu") or []):
                n = (v.get("noktalar") or [None])[0]
                if n:
                    y["hedef"] = {"x": n[0], "y": n[1]}
                    break
    for p in planlar:
        p["vurgu"] = [v for v in (p.get("vurgu") or [])
                      if v.get("tip") not in GOSTEREN]

    # Ok kalkinca bos kalan planlara yazi dolmasin: ritim BIR PLAN
    # YAZI, BIR PLAN SADECE GORUNTU olarak kaliyor. Kullanici "her
    # resimde tek yazi ya da tek animasyon" demisti; ok gidince
    # "animasyon" yerine planin kendi kayma hareketi geciyor.
    # HOOK MUAF (04): kullanici "17-18 sn tek cumle olmaz, en 2-3 yerde
    # yazi" dedi; hook'ta her plan yazisini korur.
    # URUN VIDEOSU PLANI YAZISIZ (04): ureticinin videosunda kendi yazilari
    # basili ("15 Heizzonen", "Step 1 ..."); ustune bizimki binmesin.
    # 07 (2026-11-24) TERSINE DONDU: elimizdeki urun videolarinin cogu bos
    # beyaz zeminde yalniz donen urun. Kullanici: "sadece urun bos bos
    # donmesin" -> klip planlari yazi/animasyonunu KORUR ve hic bos
    # birakilmaz. Yalniz uretici yazisi basili videoda (04 tipi) silinir:
    # video klasorundeki urun_videosu_yazili.txt o bolumleri listeler.
    if klipYazili:
        for p in planlar:
            if p.get("klipTuru") == "klip":
                p["yazi"] = None
                p["vurgu"] = []

    # RITIM 2 DOLU 1 BOS (04): eskiden ikide bir bostu, senkron da
    # tasiyinca arka arkaya 6 bos gorsel cikti. Kullanici: "2 goruntude
    # bir bosluk olsun". Senkrondan sonra hat/ritim.py ayni kurali
    # yeniden saglar.
    # Urun videosu planlari (kendi yazili) sayilmaz: bosluk resim/Flow
    # planlari arasinda her ucuncude bir. Saymak, bosu hep urun planina
    # dusuruyordu ve butun resimler yazili kaliyordu (04 part03).
    j = 0
    for p in planlar:
        if p.get("klipTuru") == "klip":
            continue
        if j % 3 == 2 and not p.get("vurgu") and not hepsiYazili:
            p["yazi"] = None
        j += 1

    # ICERIK ANIMASYONU YAZIYI YENER (04): videoya ozel animasyonlar
    # (batarya, sure, termometre, bolge, mAh) ve sayan grafikler planin
    # anlattigini kendisi gosteriyor. Eskiden cift planlarda yazi
    # kaliyor, grafik siliniyordu; part05'te 6 grafigin 4'u dusmustu.
    ICERIK = {"cubuk", "karsilastirma", "akku", "laufzeit", "thermo",
              "zonen", "mah",
              # 05 Premium Vital (Vital.tsx)
              "fieber", "messzeit", "speicher", "datenblatt", "abstand", "modus", "vielseitig",
              # 06 Rohrreinigung (Rohr.tsx)
              "rohrspanne", "tiefe", "karton", "spannung", "drehzahl",
              # 07 Pulsoximeter (Pulsox.tsx)
              "spo2", "pulswelle", "perfusion", "toleranz", "messdauer",
              "fehlerliste", "helligkeit", "drehen", "rang", "unruhe", "garantie", "bewertung",
              # belgesel (Belgesel2.tsx)
              "egik", "dokuman", "karar",
              # 08 Starthilfe
              "strichliste", "amperesalat", "hubraum", "ampvhub", "lumen", "ladestand", "kaelte", "whrechnung", "gewicht", "kabel", "zwoelfvolt", "fahrzeugschein",
              # 14 Blutdruck (Blutdruck.tsx)
              "manschette", "zeitstempel", "mittelwert3", "gruppenliste", "displayvergleich", "papierzaehler", "ampelskala", "speicherfrage", "appgeneration", "testurteil", "garantiejahre", "preisfaktor", "zettelapp", "scanskala", "kaufzaehler", "messtipps",
              # 15 Gasheizung (Gas.tsx)
              "gaskippen", "gasschutzschild", "gasueberhitzung", "gasflaeche", "gasbestseller", "gasflaschenuhr", "gaslueften", "gaskeller", "gassauerstoff", "gasraumcheck", "gasraumwuerfel",
              # 16 Galaxy Watch (Watch.tsx)
              "wsekme", "wsira", "wrollout", "wdepo", "wsurum", "wboy", "wliste", "wpil40", "wpil44", "wtuketim", "wyuzde", "wyuk", "wcip", "wfiyat", "wtuzak", "wcerceve", "wbiryil",
              # 17 Batterieladegeraet (Lade.tsx)
              "ladekalender", "ladetypen", "ladeleiter", "ladeforce", "ladetemperatur", "ladezeit", "ladeschild", "laderuhe", "ladeeingang", "ladecheck",
              # 18 Koerperwaage (Waage.tsx)
              "waagekalender", "waagebia", "waagelast", "waageapps", "waagevarianten", "waagenote", "waageboden", "waagekurve", "waagekaeufe", "waagepunkte",
              # 19 Klumpstreu (Streu.tsx)
              "streuuhr", "streuklumpen", "streustaub", "streugeruch", "streusack", "streuschicht", "streukatzen", "streupfoten", "streukipp", "streuwahl", "streurang", "streuwohnung",
              # 20 Luftbefeuchter (Feucht.tsx)
              "feuchtsensor", "feuchtmlh", "feuchttitel", "feuchttasten", "feuchtmass", "feuchtknopf", "feuchtflaeche", "feuchttechnik", "feuchtwasserhahn", "feuchtsiegel", "feuchtwaage", "feuchthygro", "feuchtwatt"}
    for i, p in enumerate(planlar):
        yazisi = bool(p.get("yazi") and p["yazi"].get("metin"))
        vurgusu = bool(p.get("vurgu"))
        if not (yazisi and vurgusu):
            if vurgusu:
                p["vurgu"] = p["vurgu"][:1]
            continue
        if p["vurgu"][0].get("tip") in ICERIK:
            p["yazi"] = None
            p["vurgu"] = p["vurgu"][:1]
            continue
        if i % 2 == 0:
            # Vurgu grafigi gidiyor ama NOKTASI kaliyor: yazi kutusu
            # o noktaya kendi ince cizgisini ceker ("kucuk kutu,
            # cizgiyle geliyor"). Tasima sirasinda bu kopmustu ve
            # yazilar cizgisiz, havada duruyordu.
            nokta = (p["vurgu"][0].get("noktalar") or [None])[0]
            if nokta:
                p["yazi"]["hedef"] = {"x": nokta[0], "y": nokta[1]}
            p["vurgu"] = []
        else:
            p["yazi"] = None
            p["vurgu"] = p["vurgu"][:1]
    return planlar


def vurgu_ayristir(s: str) -> dict:
    """Iki bicim de kabul edilir:
       'halka @motor | fünfzehnhundert Watt'   -> hedef adi, koordinat sonra
       'halka 30,70 -> 16,48 | ... Watt'       -> dogrudan koordinat
       Etiket '-' ise yazisiz vurgu demektir.
    """
    # ILK '|' govdeyi metinden ayirir; KALAN '|' karakterleri metnin
    # KENDISINE aittir. Yeni grafikler alanlarini boyle aliyor:
    #   cagri @hedef | 1800|WATT|HEIZLEISTUNG
    # Eskiden split("|")[1] aliniyordu ve "WATT|HEIZLEISTUNG" dusuyor,
    # panelde yalniz rakam kaliyordu.
    govde, _, kalanMetin = s.partition("|")
    govde = govde.strip()
    metin = kalanMetin.strip()
    if metin == "-":
        metin = ""
    sozcukler = govde.split()
    tip = sozcukler[0].lower()
    kalan = govde[len(sozcukler[0]):].strip()

    if kalan.startswith("@"):
        return {"tip": tip, "hedef": kalan.split()[0][1:],
                "noktalar": [], "metin": metin}

    noktalar = []
    for p in kalan.replace("->", " ").split():
        if "," in p:
            x, y = p.split(",")[:2]
            try:
                noktalar.append([float(x), float(y)])
            except ValueError:
                pass
    return {"tip": tip, "noktalar": noktalar, "metin": metin}


def hedefleri_oku(yol: Path) -> dict[int, list[list[float]]]:
    """hedefler/<bolum>.txt -> {4: [[34,61]], 2: [[30,70],[60,32]]}

    Anahtar PLAN NUMARASIDIR, parca adi degil: ayni 'motor' her
    resimde baska yerde durur, bu yuzden koordinat plana baglidir.

    Bicim:
        04 = 34,61                 # @motor
        02 = 30,70 -> 60,32        # @kablo, ikinci nokta etiket yeri

    Koordinatlar resme BAKILARAK yazilir; uydurulmaz.
    """
    if not yol.exists():
        return {}
    h = {}
    for satir in yol.read_text(encoding="utf-8-sig").splitlines():
        s = satir.split("#", 1)[0].strip()
        if not s or "=" not in s:
            continue
        ad, deger = s.split("=", 1)
        try:
            no = int(ad.strip())
        except ValueError:
            continue
        noktalar = []
        for p in deger.replace("->", " ").split():
            if "," in p:
                x, y = p.split(",")[:2]
                try:
                    noktalar.append([float(x), float(y)])
                except ValueError:
                    pass
        if noktalar:
            h[no] = noktalar
    return h


def katmanlari_kur(b: Bolum, bas: float, sure: float) -> list[dict]:
    """Bir partin katman koreografisini zaman cizelgesine oturtur."""
    k = []
    uzun = b.no in UZUN_SIRA
    t = bas

    etiketBas = bas + ETIKET_GECIKME
    # 1) Baslik: part basindan etiketten hemen oncesine kadar
    k.append({"tip": "baslik", "bas": t, "sure": max(2.0, etiketBas - ARA - t)})

    # 2) Teknik etiket
    t = etiketBas
    k.append({"tip": "etiket", "bas": t, "sure": ETIKET_SURE})
    t += ETIKET_SURE + ARA

    # 3) Uzun sirada amazon + abone
    if uzun:
        k.append({"tip": "altbant", "metin": AMAZON, "bas": t, "sure": ALTBANT_SURE})
        t += ALTBANT_SURE + ARA
        k.append({"tip": "abone", "bas": t, "sure": ABONE_SURE})
        t += ABONE_SURE + ARA

    # 4) Baslik geri gelir, part sonuna kadar
    kalan = (bas + sure) - t
    if kalan > 2.0:
        k.append({"tip": "baslik", "bas": t, "sure": kalan, "ikinci": True})
    return k


def capalari_coz(kayitlar, slotlar, parcalar, bas, bit):
    """'anlatim:' capalarini kullanarak her plana baslangic zamani verir.

    SORUN: plan sureleri bolum suresi / slot sayisi ile veriliyordu;
    altyaziya hic bakilmiyordu. Sahneler metnin sirasina gore yazildigi
    halde metin her fikre esit sure ayirmadigi icin goruntu sozun onune
    geciyor ve kayma BIRIKIYOR (part03'te 45 saniyeye ciktı).

    COZUM: prompt dosyasinda bir plana
        anlatim: Ein Wintermorgen, sagen wir mal
    yazilirsa, o cumle altyazida aranir ve plan TAM oraya oturur.
    Iki capa arasindaki planlar, nominal boylarina ORANLA yayilir.
    Capa bulunamazsa o plan serbest kalir, uyari basilir.

    Doner: her plan icin (baslangic, bitis) listesi.
    """
    n = len(slotlar)
    nominal = [b for _, b in slotlar]

    # (indeks, zaman) — 0. plan her zaman bolum basina capali
    capalar = [(0, bas)]
    for i, k in enumerate(kayitlar[:n]):
        alinti = k.get("anlatim")
        if not alinti:
            continue
        t = cumle_bul(parcalar, alinti)
        if t is None:
            print(f"    ! {k['no']:>3}. plan: capa bulunamadi — "
                  f"\"{alinti[:40]}\"")
            continue
        t = bas + t
        if i > 0 and capalar[-1][0] < i and capalar[-1][1] < t < bit:
            capalar.append((i, t))
    capalar.append((n, bit))

    # HAZIR KLIPLER UZAMAZ.
    # Flow ve urun videolari SABIT 5 saniye; resim planlari ise efekt
    # asamasinda plan ne kadarsa o kadar uretiliyor. Capalar arasi
    # mesafe buyudugunde oran oraniyla dagitinca 5 saniyelik bir Flow
    # klibi 10,9 saniyelik slota dusuyordu: klip bitiyor, geriye
    # 5,9 saniye DONUK KARE kaliyordu (part02'nin 25. saniyesi).
    # Simdi hazir klipler kendi boyunu alir, artan sureyi yalnizca
    # resim planlari yutar.
    SABIT = {"flow", "klip"}
    turler = [t for t, _ in slotlar]
    araliklar = [None] * n
    for (i0, t0), (i1, t1) in zip(capalar, capalar[1:]):
        if i1 <= i0:
            continue
        aralik = t1 - t0
        sabitler = [j for j in range(i0, i1) if turler[j] in SABIT]
        esnek = [j for j in range(i0, i1) if turler[j] not in SABIT]
        sabitToplam = sum(nominal[j] for j in sabitler)
        kalan = aralik - sabitToplam

        if esnek and kalan >= 1.6 * len(esnek):
            boylar = {}
            for j in sabitler:
                boylar[j] = nominal[j]
            pay = sum(nominal[j] for j in esnek) or 1.0
            for j in esnek:
                boylar[j] = kalan * nominal[j] / pay
        else:
            # Yer yetmiyor: hepsi orantili kisilir. Kisalma sorun degil,
            # klip erken kesilir; UZAMA sorun, donuk kare birakir.
            pay = sum(nominal[i0:i1]) or 1.0
            olcek = aralik / pay
            boylar = {j: nominal[j] * olcek for j in range(i0, i1)}

        t = t0
        for j in range(i0, i1):
            araliklar[j] = (t, min(t + boylar[j], bit))
            t += boylar[j]

    uzun = [j + 1 for j in range(n)
            if araliklar[j] and araliklar[j][1] - araliklar[j][0] > 9.0]
    if uzun:
        print(f"    ! cok uzun plan (>9 sn): {uzun} — capalar arasi "
              f"mesafe fazla, araya capa ekle")
    return araliklar


def planlari_kur(kayitlar, hedefler, bas, bit, bolumAdi,
                 klipVar: bool, parcalar=None, klasor: Path | None = None) -> list[dict]:
    """Planlari donguye gore zaman cizelgesine oturtur.

    Slot turu ve suresi DONGU'den gelir (resim 5 sn, AI videosu 8 sn).
    Prompt kaydindaki 'tur' yalniz dogrulama icindir; uyusmazsa uyarir.
    Hedef koordinati olmayan vurgu sessizce gecmez, bildirilir.
    """
    planlar = []
    eksik = []
    uyusmaz = []
    slotlar = (slotlari_promptan(kayitlar, bit - bas)
               or slotlari_kur(bit - bas, klipVar))
    # 'anlatim:' capalari varsa planlar altyaziya oturtulur.
    araliklar = (capalari_coz(kayitlar, slotlar, parcalar, bas, bit)
                 if parcalar else [None] * len(slotlar))
    t0 = bas
    for i, k in enumerate(kayitlar):
        if i >= len(slotlar):
            break
        slotTur, slotBoy = slotlar[i]
        if araliklar[i]:
            t0, t1 = araliklar[i]
        else:
            t1 = min(t0 + slotBoy, bit)
        if k.get("tur", "resim") != slotTur:
            uyusmaz.append(f"{k['no']:>3}. slot: dongu '{slotTur}' "
                           f"bekliyor, promptta '{k.get('tur')}'")

        vurgular = []
        for v in k["vurgu"]:
            v = dict(v)
            ad = v.pop("hedef", None)
            if ad:
                n = hedefler.get(k["no"])
                if n:
                    v["noktalar"] = n
                else:
                    eksik.append(f"{k['no']:>3}. plan  {v['tip']} @{ad}")
                    continue
            if v["noktalar"]:
                vurgular.append(v)

        tur = slotTur
        # Resim planlari efekt asamasinda hareketli klibe cevrilir.
        # Klip varsa kurgu onu kullanir; yoksa duz resme geri doner.
        efekt = (f"{bolumAdi}/{Path(k['dosya']).stem}.mp4"
                 if tur == "resim" else None)
        if tur == "anim":   # tam ekran animasyon slotu: resim/klip yok, vurgu/yazi iskelet.py'de
            vurgular = []
        # Ozne katmani: alfali WEBP DIZISI tutan klasor. Remotion bunu
        # vurgularin USTUNE koyar, boylece etiket ve cizgi oznenin
        # ARKASINA girer. efekt.py bitince burayi kutu bilgisiyle
        # NESNEYE cevirir; dizi uretilmemisse null'a ceker.
        #
        # Burada ".webm" yaziyordu — saydam video denenmis, olmamis ve
        # webp dizisine gecilmisti ama bu satir eski kalmisti. Yol
        # tutmadigi icin efekt.py butun ozne katmanlarini "yok" sayip
        # kapatiyordu, hicbiri videoya girmiyordu.
        onKlip = (f"{bolumAdi}/{Path(k['dosya']).stem}_on"
                  if tur == "resim" else None)
        # DERINLIK EFEKTI YENIDEN ACIK (2026-11-21). 20'sinde lekeler
        # yuzunden kapatilmisti; kullanici "resimler kendi icinde
        # hareket etmiyor" dedi — hareket buydu (adam ve arka plan ayri
        # kayar). efekt.py'de leke (yakin_doldur), kafa kesilmesi
        # (kadraj_ayari) ve yavaslayan egri duzeltildi. efekt.py klip
        # uretemezse Video.tsx duz resme (KAMERA) geri doner.
        planlar.append({
            "gorsel": k["dosya"] if tur == "resim" else None,
            "dizin": bolumAdi,
            "efekt": efekt,
            "onKlip": onKlip,
            "klip": None if tur in ("resim", "anim", "canli") else f"{bolumAdi}/{k['dosya']}",
            "klipTuru": tur if tur != "resim" else None,
            "bas": round(t0, 2),
            "bit": round(t1, 2),
            "kamera": k.get("kamera", "iceri"),
            "derinlik": 1.0,
            "yazi": None if tur == "anim" else k.get("yazi"),
            "vurgu": vurgular,
        })
        t0 = t1

    yaziliDosya = (klasor or Path(".")) / "urun_videosu_yazili.txt"
    klipYazili = klasor is not None and yaziliDosya.exists() and bolumAdi in yaziliDosya.read_text(encoding="utf-8-sig").split()
    planlar = yazi_vurgu_ayir(vurgu_bantla(planlar), hepsiYazili=(bolumAdi == "hook"),
                              klipYazili=klipYazili)

    if uyusmaz:
        print(f"    ! dongu ile prompt uyusmuyor ({len(uyusmaz)}):")
        for u in uyusmaz[:8]:
            print(f"        {u}")
    if eksik:
        print(f"    ! koordinati olmayan {len(eksik)} vurgu "
              f"(hedefler/{bolumAdi}.txt'ye ekle):")
        for e in eksik[:12]:
            print(f"        {e}")
    return planlar


def kur(klasor: Path) -> dict:
    metin = klasor / "metin.txt"
    if not metin.exists():
        raise SystemExit(f"Bulunamadi: {metin}")

    bolumler = script_ayristir(metin)
    zamanDizin = klasor / "uretim" / "zaman"
    print(f"{len(bolumler)} bolum")

    global AMAZON, LIKE, DANKE
    dil = video_dili(klasor)
    AMAZON, LIKE, DANKE = ALTBANT_METIN.get(dil, ALTBANT_METIN["de"])

    plan = {
        "video": {"ad": klasor.name, "fps": 25, "en": 1920, "boy": 1080,
                  "dil": dil,
                  # Kanal temasi: video klasorundeki tema.txt ("vital" = yesil neon)
                  "tema": ((klasor / "tema.txt").read_text(encoding="utf-8-sig").strip().lower()
                           if (klasor / "tema.txt").exists() else "sari")},
        "bolumler": [],
    }
    imlec = 0.0

    for b in bolumler:
        if b.tur == "intro":
            continue  # intro ayri dosyadan gelir, sona eklenir

        srt = zamanDizin / f"{dosya_adi(b)}.srt"
        if not srt.exists():
            print(f"  ! zaman dosyasi yok: {srt.name} — once 'zamanla' calistir")
            continue
        parcalar = srt_oku(srt)
        sure = parcalar[-1].bit if parcalar else 0.0
        ad = dosya_adi(b)

        # SRT'nin sonunu SESIN GERCEK SURESIYLE SINIRLA.
        # Whisper dosyanin sonunda uydurma satir uretebiliyor:
        # Elektrokamin part04'te ses 204,7 sn bitiyordu ama son altyazi
        # 234,5'e kadar gidiyordu ("Und dann geht es um die
        # Abenteuerung" — metinde boyle bir cumle yok). Bolum 30 saniye
        # uzun kuruluyor, o sure boyunca goruntu akiyor ama ses yok.
        sesYolu = klasor / "ses" / f"{ad}.mp3"
        if not sesYolu.exists():
            sesYolu = klasor / "uretim" / "ses" / f"{ad}.mp3"
        if sesYolu.exists():
            r = subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration",
                 "-of", "csv=p=0", str(sesYolu)], capture_output=True, text=True)
            try:
                sesSure = float(r.stdout.strip())
            except ValueError:
                sesSure = 0.0
            if sesSure > 0 and sure > sesSure + 0.5:
                print(f"  ! {ad}: altyazi {sure:.1f} sn ama ses "
                      f"{sesSure:.1f} sn — ses suresine kirpildi")
                sure = sesSure

        kayitlar = promptlari_oku(klasor / "promptlar" / f"{ad}.txt")
        hedefler = hedefleri_oku(klasor / "hedefler" / f"{ad}.txt")
        if kayitlar:
            print(f"  {ad}: {len(kayitlar)} plan kaydi, "
                  f"{len(hedefler)} hedef koordinati")

        bas, bit = imlec, imlec + sure
        kayit = {
            "tur": b.tur,
            "ad": b.ad,
            "bas": round(bas, 2),
            "bit": round(bit, 2),
            "ses": f"ses/{ad}.mp3",
            "planlar": planlari_kur(kayitlar, hedefler, bas, bit, ad,
                                    (klasor / "klip" / ad).is_dir()
                                    and any((klasor / "klip" / ad).glob("*.mp4")),
                                    parcalar, klasor),
        }
        if b.tur == "part":
            kayit |= {"no": b.no, "urun": b.urun, "rol": b.rol, "etiket": b.etiket}
            kayit["katmanlar"] = katmanlari_kur(b, bas, sure)
        elif b.tur == "hook":
            kayit["katmanlar"] = [
                {"tip": "altbant", "metin": AMAZON, "bas": bas + 2.0,
                 "sure": max(4.0, sure - 4.0 - ABONE_SURE - ARA)},
                {"tip": "abone", "bas": bit - ABONE_SURE, "sure": ABONE_SURE},
            ]
        elif b.tur == "final":
            u = sure / 3.0
            kayit["katmanlar"] = [
                {"tip": "altbant", "metin": AMAZON, "bas": bas + 1.0, "sure": ALTBANT_SURE},
                {"tip": "abone", "bas": bas + u, "sure": ABONE_SURE},
                {"tip": "altbant", "metin": LIKE, "bas": bas + u * 2, "sure": ALTBANT_SURE},
                {"tip": "altbant", "metin": DANKE, "bas": bit - 5.0, "sure": 4.5},
            ]

        plan["bolumler"].append(kayit)
        imlec = bit + (PART_GECIS if b.tur in ("part", "hook") else 0.0)

        # Son parttan sonra intro girer
        if b.tur == "part" and b.no == "01":
            plan["bolumler"].append({
                "tur": "intro", "ad": "INTRO",
                "bas": round(imlec, 2), "bit": round(imlec + INTRO_SURE, 2),
                "dosya": "../../intro/INTRO.mp4",
                "planlar": [], "katmanlar": [],
            })
            imlec += INTRO_SURE

    plan["video"]["sure"] = round(imlec, 2)
    plan["muzik"] = {
        "dosya": None,
        "yukselmeler": [
            [round(b["bit"], 2), round(b["bit"] + PART_GECIS, 2)]
            for b in plan["bolumler"] if b["tur"] in ("part", "hook")
        ],
    }
    return plan


def dosya_adi(b: Bolum) -> str:
    if b.tur == "part":
        return f"part{b.no}"
    return b.tur


def main() -> int:
    if len(sys.argv) < 2:
        print("kullanim: plan_kur.py <video_klasoru>")
        return 1
    klasor = Path(sys.argv[1])
    # --bolum partNN: yalniz o bolum yeniden kurulur, digerleri (kur.sh ile kurulmus iskelet/yazi/senkron,
    # hook ayari) ESKI plan.json'dan aynen kalir. 12 Galaxy Buds'ta --yalniz yok sayiliyordu, her part
    # kurulumu oncekileri siliyordu (2026-12-01).
    yalniz = sys.argv[sys.argv.index("--bolum") + 1] if "--bolum" in sys.argv else None
    plan = kur(klasor)
    yol = klasor / "uretim" / "plan.json"
    if yalniz and yol.exists():
        eski = json.loads(yol.read_text(encoding="utf-8"))
        ad = lambda b: f"part{b.get('no')}" if b.get("tur") == "part" and b.get("no") else b.get("tur")
        yeni = {ad(b): b for b in plan["bolumler"]}
        if yalniz not in yeni:
            print(f"bolum yok: {yalniz}")
            return 1
        if [ad(b) for b in eski.get("bolumler", [])] == [ad(b) for b in plan["bolumler"]]:
            eski["bolumler"] = [yeni[yalniz] if ad(b) == yalniz else b for b in eski["bolumler"]]
            eski["video"] = plan["video"]
            plan = eski
            print(f"yalniz {yalniz} yeniden kuruldu; diger bolumler korundu")
        else:
            print("bolum listesi degismis (metin/ses degisti?) -> butun plan yeniden kuruldu")
    plan_yaz(yol, plan)

    print(f"\nYazildi: {yol}")
    print(f"Toplam sure: {plan['video']['sure']:.1f} sn "
          f"({plan['video']['sure']/60:.1f} dk)")
    for b in plan["bolumler"]:
        print(f"  {b['tur']:<6} {b['bas']:>7.1f} - {b['bit']:>7.1f}  "
              f"plan:{len(b.get('planlar', []))}  katman:{len(b.get('katmanlar', []))}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
