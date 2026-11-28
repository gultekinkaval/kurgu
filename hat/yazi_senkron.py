r"""Ekran yazisini PLANDAN SOKUP, sozun soylendigi saniyeye oturtur.

NIYE BOYLE
Ilk iki deneme plan izgarasina takildi:
  1) Yazi kendi planinin penceresinde arandi — %27 tutturdu, cunku
     soz cogu zaman baska bir planda soyleniyor.
  2) Yazi, capanin dustugu plana TASINDI — %95 "capali" gorundu ama
     ekranda hicbir sey duzelmedi. Sebep: partta 41 plan ve 41 yazi
     var, yani her plan bir yazi tasimak zorunda. Hedef plan dolu
     oldugu icin yazi bir sonrakine kayiyor, kayan yazi da bir
     sonrakini itiyordu; sonuc bastan sona bir plan geri kalmis
     yaziydi.

Dogru cozum plan izgarasini birakmak. Yazi artik planin icinde
degil, BOLUM KATMANINDA duruyor (`bolum.yazilar`), kendi mutlak
saniyesiyle. Hangi plan ekrandaysa onun ustune biner; plan sinirini
asabilir. Video.tsx bu katmani ayri bir Sequence olarak ciziyor.

SIRA: plan -> efekt -> yazi (yazi_yeri.py kose/font secer) -> SENKRON
Burasi yazi_yeri'den SONRA calisir: kose secimi planin resmine
bakarak yapiliyor, onu bozmuyoruz, yalniz ZAMANI degistiriyoruz.

Kullanim:
    yazi_senkron.py <video_klasoru>
    yazi_senkron.py <video_klasoru> --bolum part05 --ayrinti
"""

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import plan_oku, plan_yaz  # noqa: E402

DOLGU = {
    "the", "a", "an", "and", "or", "but", "of", "to", "in", "on", "at",
    "for", "with", "is", "are", "was", "were", "be", "it", "its", "this",
    "that", "these", "those", "you", "your", "i", "we", "they", "he",
    "there", "here", "s", "t", "as", "so", "if", "then", "than", "from",
    "by", "not", "no", "do", "does", "did", "has", "have", "had",
}

SAYI = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
    "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine",
    "10": "ten", "11": "eleven", "12": "twelve", "15": "fifteen",
    "16": "sixteen", "18": "eighteen", "20": "twenty", "24": "twenty four",
    "29": "twenty nine", "35": "thirty five", "54": "fifty four",
    "59": "fifty nine", "80": "eighty", "220": "two hundred and twenty",
    "221": "two hundred and twenty", "236": "two hundred and thirty six",
    "544": "five hundred and forty four",
    "1354": "thirteen hundred and fifty four",
    "1547": "fifteen hundred and forty seven",
}

ILERI = 160          # bir yazi icin ileri dogru taranacak sozcuk
EN_AZ_ARA = 1.6      # iki yazi arasinda en az bu kadar saniye olsun
EN_AZ_SURE = 2.0     # yazi ekranda en az bu kadar kalsin
EN_COK_SURE = 6.5    # ve en cok bu kadar


def sozcukler(s: str) -> list[str]:
    s = s.lower().replace("’", "'").replace("—", " ").replace("-", " ")
    out = []
    for w in re.findall(r"[a-z']+|\d+", s):
        out.extend(SAYI.get(w, w).split())
    return out


def icerik(s: str) -> list[str]:
    return [w for w in sozcukler(s) if w not in DOLGU and len(w) > 1]


def capa_ara(sade, kelimeler, hedef, imlec, esik):
    """imlec'ten ileri dogru en iyi pencere; (saniye, puan, yeniImlec)."""
    if not hedef:
        return None, 0.0, imlec
    boy = max(3, min(len(hedef) + 5, 16))
    son = min(len(sade), imlec + ILERI)
    enPuan, enYer = 0.0, None
    for j in range(imlec, son):
        dilim = set(sade[j:j + boy])
        if not dilim:
            continue
        puan = sum(1 for h in hedef if h in dilim) / len(hedef)
        if puan > enPuan:
            enPuan = puan
            ilk = j
            for d in range(j, min(j + boy, son)):
                if sade[d] in hedef:
                    ilk = d
                    break
            enYer = ilk
            if puan >= 0.999:
                break
    if enYer is None or enPuan < esik:
        return None, enPuan, imlec
    return kelimeler[enYer]["bas"], enPuan, enYer + 1


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("klasor")
    ap.add_argument("--bolum", default=None)
    ap.add_argument("--esik", type=float, default=0.34)
    ap.add_argument("--capa-sayisi", dest="capa_sayisi", type=int, default=5,
                    help="bolum basina kac yazi soze oturtulacak. "
                         "Kullanici once 2-3 dedi, sonra (2026-11-21) "
                         "'her partta 4-5 olmali, ozellikle onemli bir "
                         "sey soylendiginde' dedi. Hepsini oturtmak "
                         "metni tekrar eden altyaziya ceviriyordu. 0 = hic.")
    ap.add_argument("--ayrinti", action="store_true")
    a = ap.parse_args()

    k = Path(a.klasor)
    planYolu = k / "uretim" / "plan.json"
    if not planYolu.exists():
        print("plan.json yok — once 'montaj.py ... plan' calistir")
        return 1
    plan = plan_oku(planYolu)

    toplam = capali = serbest = 0
    for b in plan["bolumler"]:
        ad = Path(b.get("ses", "")).stem or b.get("tur", "")
        if a.bolum and a.bolum != ad:
            continue
        yol = k / "uretim" / "zaman" / f"{ad}_kelime.json"
        if not yol.exists():
            if b["planlar"]:
                print(f"  {ad:<8} kelime zamani yok — once: "
                      f".venv\\Scripts\\python.exe hat\\kelime_zaman.py "
                      f"{k} {ad} --dil en")
            continue
        kelimeler = json.loads(yol.read_text(encoding="utf-8-sig"))
        sade = []
        for w in kelimeler:
            p = sozcukler(w["k"])
            sade.append(p[0] if p else "")

        bolumBas, bolumBit = b["bas"], b["bit"]

        # 1) Yazilari planlardan SOK. Kose/font/renk yazi_yeri.py'den
        #    geliyor, oldugu gibi tasinir; yalniz zamani degisecek.
        #    Her yazinin KENDI planinin basi da saklanir: soze
        #    oturtulmayanlar orada kalacak.
        ham, planBas, planlarYazili = [], [], []
        for p in b["planlar"]:
            y = p.get("yazi")
            if y and y.get("metin"):
                ham.append(y)
                planBas.append(p["bas"] - bolumBas + 0.4)
                planlarYazili.append(p)

        if not ham:
            b["yazilar"] = []
            continue

        # 2) Her yaziya capa: soz hangi saniyede soyleniyor
        imlec, capalar = 0, []
        for y in ham:
            t, puan, imlec = capa_ara(sade, kelimeler, icerik(y["metin"]),
                                      imlec, a.esik)
            capalar.append((y, t, puan))

        # 3) HEPSINI soze oturtmak metni ekranda tekrar eden bir
        #    altyaziya ceviriyordu. Yalniz EN IYI eslesen birkac tanesi
        #    soze oturur; geri kalani kendi planinin basinda kalir.
        #    Secim PARTA YAYILIR: bolum esit dilimlere bolunur, her
        #    dilimden en iyi eslesen BIR yazi alinir. Yalniz puana
        #    bakinca ucu de partin ilk on saniyesine toplaniyordu.
        #    ONEMLI SOZ ONCELIKLI. Kullanici: "ozellikle onemli bir sey
        #    soylendiginde olmali". Onem iki yerden gelir:
        #     - Yazi "!" ile baslarsa (promt yazilirken isaretlenir)
        #       ZORUNLU secilir, "!" ekrandan silinir.
        #     - Sayi tasiyan yazi (rakam ya da sayi sozcugu) onemli
        #       sayilir: bu videolarin iddialari sayiyla kuruluyor
        #       (59 watt-saat, 15 bolge, 4 saat).
        n = len(capalar)
        SAYI_SOZ = {"one","two","three","four","five","six","seven",
                    "eight","nine","ten","eleven","twelve","fifteen",
                    "sixteen","twenty","thirty","forty","fifty","hundred",
                    "thousand","eins","zwei","drei","vier","fünf","sechs",
                    "sieben","acht","neun","zehn","elf","zwölf","fünfzehn",
                    "zwanzig","dreißig","vierzig","fünfzig","hundert",
                    "tausend"}
        def onem(i):
            y, t, puan = capalar[i]
            m = y["metin"].lower()
            sayili = bool(re.search(r"\d", m)) or bool(
                set(re.findall(r"[a-zäöüß]+", m)) & SAYI_SOZ)
            return puan + (0.6 if sayili else 0.0)
        zorunlu = set()
        for i, (y, t, puan) in enumerate(capalar):
            if y["metin"].lstrip().startswith("!"):
                y["metin"] = y["metin"].lstrip()[1:].strip()
                if t is not None:
                    zorunlu.add(i)
        # Yalniz KENDI PLANINA oturabilen yazi aday olur: soz, yazinin
        # planinin icinde (son 1,5 sn haric) soylenmeli. Bunu secimden
        # sonra kontrol edince bes secilenden ancak ikisi uygulanabiliyordu.
        planlar = b["planlar"]
        def hedef_plan(i):
            """Sozun soylendigi an: kendi plani mi, bos bir plan mi?
            (planIndeksi, yerelSaniye) ya da None."""
            t = capalar[i][1]
            if t is None:
                return None
            mutlak = bolumBas + t
            for k, pl in enumerate(planlar):
                if pl["bas"] <= mutlak < pl["bit"]:
                    yerel = mutlak - pl["bas"]
                    if yerel > (pl["bit"] - pl["bas"]) - 1.5:
                        return None
                    kendi = pl is planlarYazili[i]
                    bos = (not pl.get("yazi")) and (not pl.get("vurgu")) and pl.get("klipTuru") not in ("klip", "anim")   # anim plana yazi tasinmaz
                    return (k, yerel) if (kendi or bos) else None
            return None
        def oturur(i):
            return hedef_plan(i) is not None
        gecerli = [i for i in range(n) if oturur(i)]
        secilen = {i for i in zorunlu if i in gecerli}
        kac = max(0, a.capa_sayisi)
        if kac and gecerli and len(secilen) < kac:
            # Kontenjan parta yayilir: her dilimden en onemli olan...
            kalan = kac - len(secilen)
            boy = (bolumBit - bolumBas) / kalan
            for d in range(kalan):
                alt, ust = d * boy, (d + 1) * boy
                aday = [i for i in gecerli if i not in secilen
                        and alt <= capalar[i][1] < ust]
                if aday:
                    secilen.add(max(aday, key=onem))
            # ...bos kalan dilim olursa kalan kontenjan en onemlilerle dolar.
            for i in sorted((i for i in gecerli if i not in secilen),
                            key=onem, reverse=True):
                if len(secilen) >= kac:
                    break
                secilen.add(i)
        zaman = [capalar[i][1] if i in secilen else planBas[i]
                 for i in range(n)]

        # 4) Artan sirada tut ve aralarini ac
        for i in range(1, n):
            if zaman[i] < zaman[i - 1] + EN_AZ_ARA:
                zaman[i] = zaman[i - 1] + EN_AZ_ARA

        # 5) PLANIN ICINE geri yaz.
        #
        # Bolum katmanina (mutlak saniye) almak YANLISTI: yazi plandan
        # bagimsiz olunca "bu planda animasyon var, yazi yok" kurali
        # anlamini yitirdi ve yazi animasyonun uzerine bindi —
        # part05'te kota cizgisi yazi kutusunun arkasinda kaldi,
        # etiketi okunmuyordu. Elektrokamin'de yazi planin icindeydi,
        # oraya donuldu. Senkron artik PLAN ICI KAYMA olarak duruyor:
        # capa o planin suresine dusuyorsa yazi o saniyede girer,
        # dusmuyorsa planin basinda girer. Yazi plan degistirmez.
        # Soz BASKA bir planda soyleniyorsa ve o plan BOSSA (yazi da
        # grafik de yok) yazi oraya tasinir. Yalniz bos plana: dolu
        # plana tasimak zincirleme kaydirma yapiyordu (bir keresinde
        # butun yazilar bir plan geri kalmisti). Ayni bos plana iki
        # yazi gitmez.
        b["yazilar"] = []
        dolanBos = set()
        for i, (y, t, puan) in enumerate(capalar):
            p = planlarYazili[i]
            y.pop("bas", None)
            hp = hedef_plan(i) if i in secilen else None
            if hp is not None:
                k, yerel = hp
                hedef = planlar[k]
                if hedef is p:
                    y["bas"] = round(yerel, 2)
                    p["yazi"] = y
                    capali += 1
                elif k not in dolanBos and not hedef.get("yazi"):
                    dolanBos.add(k)
                    y["bas"] = round(yerel, 2)
                    hedef["yazi"] = y
                    p["yazi"] = None
                    capali += 1
                else:
                    p["yazi"] = y
                    serbest += 1
            else:
                p["yazi"] = y
                serbest += 1
            if a.ayrinti:
                im = "SOZE" if y.get("bas") is not None else "plan"
                print(f"      {im} +{y.get('bas', 0.0):4.1f} sn  "
                      f"%{puan*100:3.0f}  {y['metin'][:40]}")
        print(f"  {ad:<8} {len(capalar):>3} yazi planinda")
        continue

        # --- eski yol (kullanilmiyor) ---
        yazilar = []
        for i, (y, t, puan) in enumerate(capalar):
            bas = bolumBas + zaman[i]
            if bas >= bolumBit - 0.8:
                break
            bitis = (bolumBas + zaman[i + 1]) if i + 1 < n else bolumBit
            sure = max(EN_AZ_SURE, min(EN_COK_SURE, bitis - bas - 0.15))
            sure = min(sure, bolumBit - bas)
            yazilar.append({
                "metin": y["metin"], "bas": round(bas, 2),
                "sure": round(sure, 2), "yer": y.get("yer", "TL"),
                "fontNo": y.get("fontNo", 0), "renkNo": y.get("renkNo", 0),
                "hareket": y.get("hareket", "float_in"),
                "sira": y.get("sira", 0),
                # Kutudan vurgunun noktasina cekilen ince cizgi.
                # plan_kur.yazi_vurgu_ayir koyuyor; burada tasinmazsa
                # yazi cizgisiz kaliyor.
                "hedef": y.get("hedef"),
            })
            if i in secilen:
                capali += 1
            else:
                serbest += 1
            if a.ayrinti:
                im = "SOZE" if i in secilen else "plan"
                print(f"      {im} {zaman[i]:6.1f} sn  %{puan*100:3.0f}  "
                      f"{y['metin'][:44]}")
        b["yazilar"] = yazilar
        toplam += len(ham)
        dusen = len(ham) - len(yazilar)
        print(f"  {ad:<8} {len(yazilar):>3} yazi yerlesti"
              + (f", {dusen} yazi bolume sigmadi" if dusen else ""))

    plan_yaz(planYolu, plan)
    if toplam:
        print(f"\n{capali} yazi SOZE oturtuldu, {serbest} tanesi kendi "
              f"planinin basinda kaldi (toplam {toplam})")
    print(f"Yazildi: {planYolu}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
