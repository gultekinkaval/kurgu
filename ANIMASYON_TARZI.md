# Anlatan animasyon — referans videolardan cikarilan tarz

Kullanicinin verdigi uc video tek tek izlendi ve kare kare bakildi:

- `tBJFF7NLey4` — How Air Conditioner Works in 2 Minutes
- `DecpVNBrdYs` — AC Working Principle Explained with Animation
- `nVo0GuNm3Ek` — Klima Nasil Calisir

Ucunde de animasyon **suslemek icin degil, anlatmak icin** var. Ortak
dil su bes parcadan olusuyor:

## 1. Isaret eden etiket (leader label)
Parcadan cikan kisa bir cizgi, ucunda yazi karti. Yazi BUYUK HARF,
iki kademeli: ustte sari/beyaz kalin baslik, altinda daha soluk ince
alt satir. Ornek: "MEDIUM-TEMPERATURE, HIGH-PRESSURE" + "LIQUID".

Bizdeki `halka` bunun zayif hali: etiket kucuk ve italik, kart yok.

## 2. Parcanin kendisi etiketin rengine boyanir
Sari etiket -> o boru sari parliyor. Yani etiket ile nesne ayni renk
kodunda; goz hangi parcadan bahsedildigini aninda buluyor.

## 3. Renk anlam tasiyor
  mavi   = soguk / dusuk / az
  turuncu= sicak / yuksek / cok
  sari   = su anda konusulan parca
Rastgele camgobegi degil.

## 4. Akis oklari nesnenin GERCEK geometrisini takip eder
Borunun kivrimindan geciyor, kalin, ucu sivri, birden fazla. Tek bir
yay degil; bir kurdele gibi parcanin uzerinden akiyor.

## 5. Numarali cagri etiketleri
Birden fazla parca ayni anda adlandirilirken "1. COMPRESSOR",
"2. CONDENSOR" diye numaralanip sirayla giriyor.

---

## Bizim icin sonuc

Bu animasyonlar AI videosunun ICINDE uretilemez: Flow yazi yazamiyor
(Almanca kelimeleri bozuyor, font tutmuyor, kare kare titriyor) ve
etiketi parcanin tam ustune koyamiyor.

Dogru bolusme:
  Flow   -> arka plandaki gercek goruntu (urun, mekan, isik)
  Remotion -> anlatan katman (etiket karti, renk kodu, akis oku, sayac)

---

## ASIL SORUN CESIT DEGILMIS — KAMERA KILIDI

Kodda 21 vurgu tipi var (halka, olcu, akis, sis, ses, elektrik, etiket,
parca, sayac, olcuT, tarama, kontur, gosterge, nabiz, damga, odak, tik,
carpi, unlem, soru, kor). Buna ragmen cikis amator duruyordu. Sebep
cesit azligi DEGILDI:

`efekt.py` kamera hareketini klibin icine pisiriyor, Remotion klibi
oldugu gibi gosterip vurguyu SABIT ekran koordinatina koyuyordu. Yani
**makine kayiyor, halka yerinde duruyor.** Goz bunu "sahnenin icindeki
isaret" degil "cama yapistirilmis cikartma" diye okuyor. Ne kadar yeni
sekil eklenirse eklensin bu duygu degismiyor.

`KameraKilit.tsx` efekt.py'nin arka plan donusumunu kapali bicimde
yeniden kuruyor ve her vurgu noktasini her karede oradan geciriyor.

**Olculdu** (`scratchpad/kilit_dogrula.py`): bes kamera hareketinin
hepsinde formul ile gercek klip arasindaki fark en fazla **0,4 piksel**.

Kayma ne kadardi:

| hareket | noktanin klip boyunca gittigi yol |
|---|---|
| yanlamasina (lr/rl) | ~80 piksel |
| yukari (up) | ~60 piksel |
| iceri / disari | ~15 piksel |

Yani yan kaydirmali planlarda halka hedefi 80 piksel kaciriyordu.

Sinir: bu ARKA PLAN donusumu. Ozne biraz daha hizli olcekleniyor
(1,08'e karsi 1,04), ama `hedef_taslak.py` noktayi zaten oznenin
disindan seciyor. Flow videolarinda (p.klip) kilit uygulanmaz; Flow'un
kendi kamera hareketinin parametresi bizde yok.

Gosterim: `npx remotion still KilitDeneme ...` (Root.tsx'te kayitli).

## IKINCI SORUN — VURGU OZNENIN ONUNDE DURUYORDU

Referans videolarda etiket cizgisi borunun ARKASINA giriyor. Bizde
butun vurgular oznenin onunde duruyordu; bu da cikartma hissini
besliyordu.

`efekt.py` artik her resim plani icin yalniz ozneyi iceren, alfali bir
WEBP DIZISI de yaziyor (`<ad>_on/0000.webp` + `kutu.json`). Video.tsx
onu vurgularin USTUNE koyuyor. Katman dizilimi:

    taban klip  ->  vurgular  ->  OZNE KATMANI  ->  sahne yazisi

Yazi en ustte kaliyor: yazi bir alt yazi, sahnenin icinde bir nesne
degil.

Rengi taban klip ile birebir ayni hesaplaniyor (ayni isik huzmesi,
ayni vinyet), yoksa oznenin kenarinda ton farki goruluyor.

DIKKAT: hedef nokta oznenin UZERINDE kalirsa halka tamamen gizlenir.
`hedef_taslak.py` noktayi zaten oznenin DISINDAN seciyor; elle
duzeltirken de disinda birakilmali. Cizginin arkaya girmesi yeter,
halkanin kaybolmasi degil.

Maliyet olculdu: efekt x1,40, render +%5, disk +0,7 GB —
bkz. URETIM_HIZI.md 6b. Kapatmak icin `efekt.py --onsuz`.

Gosterim: `npx remotion still ArkaDeneme ...`

## UCUNCU SORUN — GRAFIKLERIN ISCILIGI

22 vurgu tipi tek sayfada render edilip bakildi. Sonuc: **22 isim, 7
fikir.** tik/carpi/unlem/soru ayni rozet; halka/nabiz/ses ayni ic ice
daire; sis/parca/kor/isi ayni parilti; kontur/odak ayni elips;
olcu/olcuT ayni kota. `etiket` neredeyse gorunmuyordu, `akis`
okunmuyordu.

Asil kusur sayi degil ISCILIKTI:
* rakamlar ITALIK SERIF (Playfair) ile ciziliyordu — teknik bir deger
  italik serifle yazilmaz
* her sey tek piksel kalinliginda; agirlik sirasi yok, goz nereye
  bakacagini bulamiyor
* kartlar rastgele acilarda, izgaraya oturmuyor
* okunurluk parlama ile cozulmeye calisilmis; acik zeminde kayboluyor
* her sey camgobegi; vurgu rengi her yere dagilinca vurgu olmaktan
  cikiyor
* butun giris hareketi tek bir solma

### Yeni cekirdek — `Cagri.tsx` + `Cagri2.tsx`

| tip | ne |
|---|---|
| `cagri` | panel + sac cizgi + hedef halkasi |
| `kota` | teknik resim kotasi: uzatma cizgileri, ok ucu, ortada deger |
| `cubuk` | skalali veri cubugu, deger sayarak gelir |
| `detay` | kadrajdan bir bolge buyutulup koseye oturur |

Uydugu kurallar:
1. **Tipografi.** Roboto DEGISKEN font; wght VE wdth eksenleri var
   (kimse kullanmamis). Deger wght 800 / wdth 75, tablo rakami. Birim
   wght 500. Alt satir wght 600, harf arasi acik. Serif yok.
2. **Izgara.** Panelden sabit 64 px yatay sap, sonra hedefe duz.
   Rastgele aci yok. Panel dik acili ve kadraj kenarindan 56 px iceride
   kilitli (eskiden "2000" sol kenardan tasip yarim goruluyordu).
3. **Agirlik sirasi.** Dolu panel > kalin rakam > sac cizgi.
4. **Kontrast.** Her cizginin altinda koyu bir hat var; parlama degil.
5. **Tek vurgu rengi**, yalniz panelin ust cizgisinde ve halka icinde.
6. **Kademeli giris:** nokta → cizgi → panel → rakam → alt satir.
   Girdikten sonra YAZI HAREKET ETMEZ.

Deger plandaki `metin` alanindan `|` ile gelir:
`"2000|WATT|HEIZLEISTUNG"`, cubukta dorduncu alan doluluk orani,
kotada ucuncu alan ofset, detayda `"BASLIK|olcek"`.

`prompt_taslak.py`'deki VURGU dongusu bu dorde gore yeniden yazildi;
tekrar eden eski tipler cikarildi, gercekten ayri duranlar (damga,
tarama, tik, carpi) kaldi.

Gosterim: `python hat\cagri_deneme.py` plan.json yazar, sonra
`npx remotion still Video ... --frame=72/172/272/372`.

### Sahne yazisi da ayni dile cevrildi

Ilk gercek render'da (Elektrokamin part05) en goze batan kusur suydu:
teknik cagri kartlari sikistirilmis grotesk, YANLARINDAKI sahne yazisi
ITALIK SERIF. Ayni karede iki ayri tipografi carpisiyordu ve
"2000 WATT" gibi bir deger italik serifle yaziliyordu.

`SAHNE_FONTLARI` artik bes ayri display serif degil, Roboto'nun bes
farkli AGIRLIK/GENISLIK bilesimi. Cesitlilik yazi tipinden degil,
eksenlerden geliyor. `egik` hicbirinde yok.

### Maske esigi: 40 degil 90

Ayni render'da sominenin ust kenarinda kirli bir bant goruldu.
Sebep: rembg soluk hayaletler birakiyor (20-60 arasi degerler).
`efekt.py` inpaint maskesini `m > 40` ile kuruyordu, alfa ise
`(mf - 0.35)` yani 89/255 ile basliyordu. Arada kalan bolge
inpaint ediliyor ama ozne katmani geri getirmiyordu. Iki esik
ayni yere cekildi: `m > 90`.

---

Yani vurgu sistemi `Vurgular.tsx` icinde buyutulecek:
  EtiketKart   : leader cizgi + iki kademeli yazi karti
  ParcaVurgu   : hedef bolgeyi etiketin renginde parlatma
  AkisKurdele  : verilen egri boyunca kalin, uclu, akan oklar
  Sayac        : 0'dan hedefe sayan rakam (759 Bewertungen, 2.200 Watt)
  NumaraliListe: sirayla giren numarali cagri etiketleri
