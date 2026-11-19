# 03 — Heated Jackets (PREMIUM TECH, Ingilizce)

## DURUM (18 Kasim 2026, aksam)

Seslendirmeler geldi, slot sayilari GERCEK SURELERDEN hesaplandi.

| bolum | sure | slot | resim | Flow planı | urun videosu | promptlar |
|---|---|---|---|---|---|---|
| hook | 22,3 sn | 2 | 0 | 2 (bolunmez) | — | hazir |
| part05 Leykeura | 205,1 sn | 41 | 28 | 13 | — | hazir |
| part04 Wulcea | 230,5 sn | 46 | 31 | 15 | — | hazir |
| part03 DEWALT | 213,3 sn | 43 | 29 | 0 | 14 | hazir |
| part02 Milwaukee | 231,5 sn | 46 | 31 | 15 | — | hazir |
| part01 Venustas | 228,6 sn | 46 | 31 | 15 | — | hazir |
| final | 85,4 sn | 17 | 12 | 5 | — | hazir |

**Toplam video 20:25** (2 intro klibi dahil). Kullanici 19:45 tavanini
bilerek asti, 18 Kasim'da "20:25 kalsin" dedi.

**Uretim: 162 resim + 36 Flow videosu = 432 kredi.**
Listeler: `uret\<bolum>_RESIM.txt` ve `uret\<bolum>_VIDEO.txt`.

part03'te hareketli planlarin 6'si DEWALT'in kendi videosundan, 8'i
Flow'dan (4 uretim x 2 yari). Once 14'u de urun videosundan gelmisti
— 80 saniyelik video partin tamamini doldurdu ve part bastan sona
ureticinin goruntusu oldu. Kullanici araya Flow istedi:

    prompt_taslak.py ... part03 --urun-plan part03=6

Flow olan slotlar: 6, 12, 18, 21, 27, 33, 39, 42.
Urun videosu olanlar: 3, 9, 15, 24, 30, 36.

## OLCULEN HIZ

MiniMax (speech-2.8-hd, Calm Woman) Ingilizceyi **158,8 kelime/dakika**
okuyor. Tahmin 175-185 idi, yanlisti. 3.221 kelime 20:17 anlatim
veriyor. 19:00-19:45 bandi Ingilizcede **3.000-3.115 kelime** demek.
Bir sonraki Tech scripti o bantla yazilacak.

Bolum bazinda: hook 145, part05 151, part04 159, part03 168,
part02 149, part01 160, final 182 kelime/dk. Final belirgin hizli.

## 02'DEN FARKLAR (kullanicinin bu videoda verdigi kurallar)

* **Dongu: resim · resim · VIDEO.** Iki resimde bir hareketli plan.
* **Bes urunun yalniz ikisinin tanitim videosu vardi; biri bos geldi.**
  `Wulcea.mp4` sifir bayt indi, kullanilamadi — part04 bastan sona
  Flow. Videosu olmayan partta video slotu RESME DEGIL FLOW'a doner
  (`prompt_taslak.py` `klip_seyrelt`), ritim bozulmaz.
* **Flow videosu ikiye bolunuyor** (8 sn uretilir, iki yari 5 sn'ye
  yavaslatilir, plan basina 6 kredi). **Bolunmeyen tek yer hook:**
  iki video 11,15 sn'ye yayilip hook'un tamamini dolduruyor
  (`--tur flow --tek --sure 11.15`, 1,39 kat).
* **Flow promptlari degisti.** 02'de "nobody in frame" yaziyordu ve
  Flow planlari bos zeminde donen urun oluyordu; video hic hareket
  katmiyordu. Artik: kamera tek kare durmuyor, ortam kalabalik ve
  derinlikli, yuz GORUNMUYOR (Flow yuzu bozuyor, referans adamla
  tutmuyor — siluet, govde, el, omuz).
* **Logo/amblem yasagi promptun kuyruguna girdi**, elle eklenmiyor.
* **BIR PLANDA YA YAZI YA ANIMASYON — ikisi birden DEGIL.**
  Once her planda ikisi birden vardi, sekizinde de iki animasyon.
  Kullanici part05'i izleyip "ortalik cumbus alanina donmus" dedi.
  Kural: bir resim yazi, sonraki resim animasyon, sirayla.
  `plan_kur.py` `yazi_vurgu_ayir()` bunu otomatik yapiyor — cift
  sirali planda yazi kalir, tek sirali planda vurgu. Vurgu birden
  fazlaysa yalniz birincisi kalir. part05: 41 plan = 21 yazi +
  20 animasyon.
* **EKRAN YAZISI 2-3 KELIME.** Uzun yazida `SahneYazi.tsx` puntoyu
  56'dan 40'a, adamin kafasini kapatiyorsa 29'a kadar kuculuyor —
  "bazi yazilar kuculmus" sikayetinin sebebi buydu. 26 karakterin
  altinda kal.
* **Soze oturan yazi sayisi SINIRLI.** `yazi_senkron.py
  --capa-sayisi` varsayilani 3. Hepsini oturtmak ekrani adamin
  soyledigini tekrar eden bir altyaziya ceviriyordu. Secim parta
  YAYILIR: bolum esit dilimlere bolunur, her dilimden en iyi eslesen
  bir yazi alinir (yalniz puana bakinca ucu de ilk on saniyeye
  toplaniyordu). Geri kalan yazilar kendi planinin basinda kalir.
* **Imza cumlesi yok** (Tech kanalinda yok).
* Yapi: HOOK → INTRO (4 sn) → 05 → 04 → 03 → 02 → 01 → INTRO → FINAL.
  Ayri bir "logo karti" YOK; INTRO klibin kendisi.
* Metinde yalniz `(chuckle)` gibi normal parantezli ses etiketleri ve
  `<#0.5#>` duraklamalari calisir. ElevenLabs'in kose parantezleri
  BURADA CALISMAZ.

## BU VIDEONUN KENDINE OZGU RISKI

Urun KIYAFETIN KENDISI. Kiyafet cumlesi "the heated jacket from the
reference image" diyor, ama birkac sahnede mont kutudan cikiyor ya da
askida duruyor (part03 slot 1, part02 slot 1, final slot 2). Flow o
karelerde montu IKI KEZ koyabilir: biri uzerinde, biri elinde. Ilk
turda bak; olursa o uc promptta kiyafet cumlesini "over a grey
crew-neck base layer and dark jeans, no jacket on" diye degistir.

## YAZI–KONUSMA SENKRONU (calisiyor)

Istenen: ekran yazisi, o kelime agizdan cikarken girsin.

02'de yazilar plan SIRASINA gore dagitiliyordu: 1. yazi 1. plana,
2. yazi 2. plana. Planlar esit 5 saniye, konusma degil — partin
ortasina gelince kayma 10-15 saniyeye cikiyor, yazi anlattigi sey
soylenmeden cok once ya da cok sonra giriyordu.

Artik iki asama var, hatta SIRA'ya da eklendi:

    montaj.py <klasor> kelime     # kelime kelime zaman damgasi
    montaj.py <klasor> senkron    # yaziyi dogru PLANA tasir

Sira: zamanla → **kelime** → plan → **senkron** → efekt → yazi.
`senkron`, `yazi`dan ONCE olmali; yazi yerlesimi koseyi yazinin
DUSTUGU karenin resmine gore seciyor.

**YAZI ARTIK PLANIN ICINDE DEGIL.** Uc deneme gerekti:

1. Yazi kendi planinin penceresinde arandi → %27. Soz cogu zaman
   baska bir planda soyleniyor.
2. Yazi, capanin dustugu plana TASINDI → raporda %95 ciktı ama
   ekranda hicbir sey duzelmedi. Sebep: partta 41 plan, 41 yazi.
   Her plan bir yazi tasimak zorunda; hedef plan dolu oldugu icin
   yazi bir sonrakine kayiyor, o da bir sonrakini itiyor. Sonuc:
   bastan sona bir plan geri kalmis yazi. **Rapor "capali" diyordu,
   video tutmuyordu — rakama degil, videoya bakilacak.**
3. Plan izgarasi birakildi. Yazi artik `bolum.yazilar` katmaninda,
   kendi MUTLAK saniyesiyle. Hangi plan ekrandaysa onun ustune
   biniyor, plan sinirini asabiliyor. `Video.tsx` bu katmani ayri
   bir Sequence olarak ciziyor.

Capasiz kalan yazi, komsu iki capanin arasina esit aralikla
dagitiliyor. Iki yazi arasi en az 1,6 sn, yazi ekranda en az 2 en
cok 6,5 saniye kaliyor.

Dogrulama goz karariyla degil, `senkron_denetle.py` ile: her yazinin
girdigi anda soylenen sozu yan yana basar.

Eslesme BIREBIR degil: ekranda "FIFTEEN ZONES. OR THREE.", seste
"one of these jackets has fifteen heating zones, another has three".
Icerik sozcukleri uzerinden kayan pencere puani kullaniliyor, dolgu
sozcukler sayilmiyor, rakamla yazilan sayilar ("3") yaziyla
yazilanla ("three") eslestiriliyor. Puan %34'un altindaysa capa
YAZILMAZ ve yazi eskisi gibi plan basinda girer — yanlis saniyede
girmektense.

Sonuc: 241 yazinin 228'i (%95) kelime zamanina oturdu. Capasiz kalan
13'u bos planlara sirayla konuyor, hicbiri dusmuyor. Hook'ta
"FIFTEEN ZONES. OR THREE." planin 1,9. saniyesinde, "fifteen"
sozcugunun uzerinde giriyor.

**Seslendirme degisirse ikisi de yeniden calistirilmali.**

## ELDE OLANLAR / EKSIKLER

Geldi: 7 mp3 (`ses\`), bes urun gorseli (`gorsel\part05\urun.png` …),
DEWALT tanitim videosu (`urun_ham\part03\dewalt.mp4`, 80 sn).
final.mp3 = kullanicinin final.mp3 + OUTRO.mp3 dosyalarinin
birlestirilmis hali (85,4 sn).

Muzik geldi: `muzik\muzik.mp3`, 179,3 sn. Partlar 205-231 sn oldugu
icin bolum boyunca donguye alinacak.

Referans kisi geldi: `gorsel\part05\a 2.jpg` (her partin klasorune
kopyalandi, ayrica `kit\ortak\referans_adam.jpg`).

**REFERANS GORSEL ZAYIF.** 452x485 piksel, asiri pozlanmis, yuzun
kontrasti dusuk, arka planda magaza rafi var. 162 resimde ayni yuzu
tutturmak icin ince bir kaynak. 02'nin part03'unde referans
uygulanmayinca dort farkli yuz cikmisti; burada referans var ama zayif.
Bu yuzden kiyafet cumlesine FIZIKSEL CAPA eklendi, her promptta duruyor:

    The man is bald with thin-rimmed glasses.

Ilk partin resimleri cikinca yuze bak. Tutmuyorsa cozum yeni prompt
degil, **daha iyi bir referans fotografi**: net, duz isik, sade arka
plan, en az 1024 piksel.

**Wulcea'nin tanitim videosu YOK** (sifir bayt indi, kullanici
vazgecti). part04 bastan sona Flow — 8 uretim, 96 kredi.

## Amazon linkleri (aciklamaya)

DEWALT `B00M9ZSMZY` · Milwaukee `B00LJOTILS` · Wulcea `B0DBLNC8LT` ·
Venustas 12V `B0DD77L931` · LEYKEURA `B0H5155GNC`

## UYARI

`video\` klasoru benim calisma alanim. 18 Kasim'da kullanici onu
silince 03'un metni ve butun promptlari gitti; sahne verileri
scratchpad'de durdugu icin geri kuruldu. Silmeden once sor.
