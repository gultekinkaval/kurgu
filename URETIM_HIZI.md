# Uretim hizi — olculen rakamlar ve ne ise yarıyor

Tahmin yok; hepsi bu makinede olculdu.

## 1. Efekt (resim -> hareketli klip)

| | 4 klip | klip basina |
|---|---|---|
| sirayla | 110 sn | 27,4 sn |
| 4 surecle | 60 sn | 15,0 sn |

**1,84 kat.** 29 kliplik part: 14,5 dk -> 7,3 dk. Bes partlik video:
72 dk -> 36 dk. `efekt.py --paralel 4` (montaj.py bunu zaten veriyor).

Denendi, ISE YARAMADI:
* surec basina tek iplik (cv2.setNumThreads(1)): 60 sn -> 67 sn.
  Darbogaz iplik yarisi degil, bellek bant genisligi.
* arka planda INTER_LINEAR + isik huzmesini 1/4 olcekte hesaplama:
  31,4 sn -> 29,8 sn, yalnizca %5. Kaldi ama buyuk kazanc degil.

## 2. Indirme — ASIL KAZANC BURADA

Flow'da "2K" ve "1080p" sunucuda bir BUYUTME isi baslatir; ilkinde
~20 sn surer. Ama **sonuc onbellege alinir**: ayni dosya ikinci kez
istendiginde aninda iniyor.

Olcum: daha once 2K indirilmis 4 resim, aralik vermeden tetiklenince
**9,1 saniyede** indi (onceki yontemde ~80 sn).

**Dogru akis:** resim uretilir uretilmez 2K indirmesi TETIKLENIR,
beklenmez, siradaki prompta gecilir. 29 resmin uretimi ~45 dakika
surdugu icin buyutmeler o sirada biter; sonunda hepsi birkac saniyede
toplanir. 41 dakikalik indirme suresi uretimin icinde kaybolur.

## 3. 1K / 720p indirmek — OLCULDU, KALITE KAYBI GERCEK

"Ham boyutta indirip burada buyutelim" denendi:

* 2752x1536 kaynak -> 1376'ya indirilip geri buyutulunce
  **PSNR 31,0 dB**. Eger 2K dosya sadece bir interpolasyon olsaydi
  45-50 dB cikardi. Yani Flow'un 2K'si gercek detay tasiyor.
* Goz karsilastirmasinda da eldivenin derisi ve pasli civata basi
  1K kaynakta belirgin sekilde yumusuyor.

**Ama 1K yolu da kuruldu** (kullanicinin karari):

* 1K indirme olculdu: 4 dosya **8,1 saniyede**. Taze 2K buyutmede ayni
  is ~80 saniye suruyordu. On kat.
* Inen dosya 1376x768. `hat\yerlestir.ps1` genisligi olcup 2700'un
  altindaysa lanczos + unsharp ile 2752x1536'ya cikariyor.
* Keskinlestirme PSNR'i dusuruyor (31,0 -> 30,6) ama GOZE daha yakin
  duruyor: PSNR keskinligi olcen bir sayi degil.

**KARAR (kullanici): 1K + keskinlestirme kullanilacak.**
Bundan sonra resimler "1K", videolar "720p" indirilir; `yerlestir.ps1`
genisligi olcup tuval olcusune buyutur. 2K yolu kodda duruyor, gerekirse
tek satirla donulur.

## 4. Taslak ureticiler (yapildi)

**`hat\prompt_taslak.py <klasor> <bolum> --urun "..."`**
metin.txt'ten promptlar/<bolum>.txt taslagi uretir: slot sayisi ve
turleri, kamera sirasi, vurgu sirasi (ayni tip pes pese gelmez), her
promptun degismeyen govdesi ve metindeki teknik maddelerden cikarilmis
sahne yazisi onerileri. part02 denemesinde 38 slot ve 18 yazi onerisi
cikti: "8 T SPALTKRAFT", "HOLZ BIS 53 CM", "PUMPE 280 BAR"...
Geriye sadece `<<SAHNE: ...>>` kisimlarini doldurmak kaliyor; onu
makine uyduramaz (uydurursa 2. slotta traktor romorku cikiyor).

**`hat\hedef_taslak.py <klasor> <bolum>`**
hedefler/<bolum>.txt taslagi: 1. nokta oznenin disindaki en kenarli
bolgenin merkezi (urun genelde orasi), 2. nokta en bos kose. Her satira
"guven" yazilir; resmi olmayan flow planlari "zayif" isaretlenir ve
kadraj ortasina dusurulur. Gozle okumak yerine DUZELTMEK icin.

Ilk surumde 15 planin 11'inde hedef %86-88'e, yani yere dusuyordu:
zemin dokusu cok kenarli. Ust %10 ve alt %20 kapatilinca duzeldi.

## 5. Flow uretimi PARALEL — olculdu

Eskiden her resimde gonder + 38 saniye bekle vardi. Flow aslinda
birden fazla uretimi AYNI ANDA isliyor.

Olcum: uc prompt beklemeden arka arkaya gonderildi.
* uc tetigin tamami: **25 saniye** (benim yazma/tiklama hizim)
* uc resmin de hazir olmasi: ilk tusa basmadan **69 saniye** sonra

Yani resim basina 23 saniye; eski yontemde ~45 saniye. 29 resim icin
**25-30 dakika -> ~11 dakika**. Referans eklemenin tiklamalari da
sayilinca gercekci rakam ~12 dakika.

Dogru akis: butun promptlari once pes pese gonder, sonra geri donup
hepsini indir. Uretim sen baska is yaparken biter.

ONEMLI: JS ile `button.click()` calismiyor — Angular yutuyor, kutu
dolu kaliyor ve hicbir sey uretilmiyor. GERCEK fare tiklamasi sart,
o da TARAYICI PANELI ACIKKEN calisiyor. Panel kapaliyken uc gonderi
de sessizce bosa gitti.

## 6. Render concurrency — OLCULDU, LEVYE DEGIL

Remotion'un `--concurrency` degeri denendi (99 karelik Intro, 12
cekirdekli makine):

| concurrency | sure |
|---|---|
| 4 | 27,9 sn |
| 8 | 17,7 sn |
| 10 | 18,6 sn |
| 12 | 17,3 sn |
| varsayilan | 18,7 sn |

Varsayilan zaten iyi yerde; ayar yapmanin kazanci %7 ve bu kisa klipte
gurultu seviyesinde. Render'i hizlandirmak icin burayi kurcalamayin.

Geriye kalan gercek levye: sayfadaki PAHALI CSS efektleri.
`backdropFilter: blur(3px)` (yazi kutulari) ve `drop-shadow` filtreleri
(vurgular) kare basina is cikariyor. Bir sonraki videoda olculmeli.

## 6b. Ozne katmani (vurgu oznenin ARKASINA girsin) — maliyeti

Olculen ek yuk:

| nerede | once | sonra |
|---|---|---|
| efekt, klip basina | 24,1 sn | 33,6 sn (x1,40) |
| efekt, bes part (paralel 4) | ~36 dk | ~44 dk |
| render, 100 kare | 17,4 sn | 18,2 sn (+%5) |
| render, bes part | ~90 dk | ~95 dk |
| disk, bes part | — | +0,7 GB |

Toplam ~13 dakika. Kapatmak icin `efekt.py --onsuz`.

Saydam VIDEO denendi ve OLMADI: bu ffmpeg surumu libvpx-vp9/vp8'e
yuva420p verilince konteynere alpha_mode=1 yaziyor ama alfa duzlemini
kodlamiyor. Chrome'da denendi (kirmizi zemin uzerine webm): tamamen
opak geldi. Yani bu makinede alfali webm YOK, aramayin.

Tasiyici secimi olculdu (dokulu ozne, 125 kare, kirpik):

| bicim | kare | bes partlik video |
|---|---|---|
| PNG tam kadraj | 4232 KB | 77 GB |
| PNG kirpik | 436 KB | 7,9 GB |
| **WebP q90 kirpik** | **39 KB** | **0,7 GB** |

WebP hem 11 kat kucuk hem yazmasi iki kat hizli, alfayi tasiyor.

## 6c. Flow videosunu IKIYE BOLMEK — kredi yarilaniyor

Flow'da 8 saniyelik video 12 kredi. O video ortadan bolunup iki ayri
plan olarak kullaniliyor (`hat\klip_bol.py`).

Ayni sey URUN VIDEOSU icin de yapiliyor: Amazon sayfasindaki tanitim
videosu 5'er saniyelik parcalara ayriliyor ve hic kredi tutmuyor.

Dongu: **resim · Flow · resim · urun videosu**

| | eski | yeni |
|---|---|---|
| dongu | 3 resim + 1 Flow (8 sn) | resim · Flow · resim · urun (hepsi 5 sn) |
| toplam slot | 215 | 245 |
| resim | 162 | 123 |
| video plani | 53 | **122** (63 Flow + 59 urun) |
| Flow uretimi | 53 | **32** |
| kredi | 636 | **384** |

Yani **video plani iki kattan fazla arttı, kredi %40 DUSTU.**

Sart: part basina en az 45 saniye urun videosu gerekiyor
(11 plan x 4 sn). Yetmezse klip_bol.py kac slotun bos kalacagini
soyluyor.

Yavaslatma yontemi olculdu (4 sn -> 5 sn):

| yontem | islem | donmus kare |
|---|---|---|
| setpts (basit) | 1,5 sn | **%20,2** |
| minterpolate blend | 1,8 sn | %0 |
| minterpolate mci | 66 sn | %0 |

mci en temizi ama klip basina 66 saniye, bes partta ~55 dakika —
6 saat hedefini yer. **blend secildi.** Gercek goruntude hayalet
gorulurse `--mci`.

`--sure 4` ise hic yeniden zamanlama yapmaz, kayipsizdir ve plan
suresini cesitlendirir. Kullanici 5 saniye istedi, varsayilan oyle
birakilmadi: varsayilan 4, 5 icin `--sure 5` verilir.

ONEMLI: promptun iki yarisi AYRI AYRI anlamli olmali. prompt_taslak.py
Flow promptlarini "ilk dort saniye su, sonraki dort saniye su" diye
yaziyor; yoksa iki plan ayni cekimin devami gibi duruyor.

## 6d. Iki sinsi hata — ikisi de "bakip onayladim" tuzagi

**1. Kontrol sayfasi ESKI kodu gosteriyordu.**
`kontrol.py` Remotion paketini onbellekten kullaniyordu. `public/`
klasorunu esitliyor ama DERLENMIS KODU yenilemiyordu. Font, gecis,
renk — kaynaktaki hicbir degisiklik kontrol sayfasina girmiyordu.
Elektrokamin part04'te sayfada hala italik serif goruluyordu, oysa
gercek render'da yeni font vardi. Tehlikesi: sayfaya bakip onay
vermek, cikacak olani gormeden onay vermek demekti.
Duzeltildi: `kaynak_yeni_mi()` — src paketten yeniyse paket yeniden
kurulur. (`render.py` zaten her seferinde kaynaktan paketliyordu,
onun ciktisi dogruydu.)

**2. Whisper sesin sonunda UYDURMA satir uretiyor.**
part04'un sesi 204,7 sn bitiyordu ama altyazinin son satiri 234,5'e
kadar gidiyordu — metinde hic gecmeyen bir cumle ("Und dann geht es
um die Abenteuerung"). plan_kur bolum suresini altyazinin sonundan
aldigi icin bolum 30 SANIYE UZUN kuruldu: goruntu akiyor, ses yok.
Duzeltildi: plan_kur bolum suresini mp3'un gercek suresiyle
siniriyor ve kirptigini bildiriyor.

## 6e. SES–GORUNTU SENKRONU — hattin en buyuk acigi

Plan sureleri **bolum suresi ÷ slot sayisi** ile veriliyordu. Altyaziya
HIC bakilmiyor. Sahneler metnin sirasina gore yazildigi halde, metin
her fikre esit sure ayirmadigi icin goruntu sozun onune geciyor ve
kayma bolum boyunca BIRIKIYOR.

Olculdu (Elektrokamin):

| bolum | kayma |
|---|---|
| part03 | 0 -> **45 sn** (buyuyerek) |
| part05 | 15-25 sn |
| part04 | 10-15 sn |

Ornek (part03): 94. saniyede ekranda elektrik faturasi var, ses
"pencere-acik algilamasi"ni anlatiyor; fatura 138. saniyede soyleniyor.

COZUM — `anlatim:` capasi.
`ortak.py` icinde `cumle_bul()` zaten var: bir alinti verilince
altyazida arayip kacinci saniyede soylendigini donduruyor,
KULLANILMIYORDU. Prompt dosyasinda her birkac plana

    anlatim: Ein Wintermorgen, sagen wir mal

yazilir; plan_kur o plani tam oraya oturtur, aradaki planlar iki capa
arasina yayilir. Part basina 6-8 capa yetiyor; kayma her capada
sifirlanir, birikmeye vakit bulamaz.

part05/04/03 eski haliyle birakildi (kullanici karari: "olan oldu").
**part02'den itibaren zorunlu.**

TESLIMDEN ONCE: her bolumde senkron dokumu alinir ve goz gezdirilir.

## 7. 6 SAAT HEDEFI — nereden gelecek

Bugunku 8,5 saatin dagilimi:

| blok | sure | kimin |
|---|---|---|
| Flow uretimi (resim + video, bes part) | 2,5 sa | makine bekler |
| prompt yazma | 1,0 sa | ben |
| efekt (paralel) | 0,6 sa | makine |
| render | 1,5 sa | makine |
| kontrol + duzeltme | 2,5 sa | ben + onay |
| ses, birlestirme | 0,4 sa | makine |

Render ve efekt bloklari sikistirildi; ikisinden daha fazlasi cikmaz
(bkz. 1. ve 6. basliklar). Prompt yazma taslak ureticiyle yarilandi.

**Geriye kalan tek buyuk levye KADEMELI HAT** — kullanicinin kendi
onerisi: kullanici part N'in gorsellerini Flow'da uretirken ben part
N-1'i kurguluyorum. O zaman 2,5 saatlik Flow blogu kritik yoldan
tamamen cikiyor, cunku kurgu zamaninin icinde donuyor:

    8,5 − 2,5 = 6,0 saat

Yani 6 saat ulasilabilir ve yolu kademeli hat. Sart: part N'in
promptlari, part N−1'in kurgusu baslamadan ONCE kullanicinin elinde
olmali. Onun icin butun promptlar en basta pes pese yazilir, part part
degil.

Kalan risk: kontrol + duzeltme 2,5 saat. Bu rakam 01'de UC tur
duzeltmeden geldi (yazi boyu, animasyon cesitliligi, hedef
koordinatlari). Kurallar artik OKU.md'de yazili; tek turda biterse
burada 1 saat daha kazanc var, ama bunu soz olarak verme — olcup gor.

## 8. Sikistirilamayan

Flow'un kendi uretim hizi: 20 dakikalik video icin 29 resim + 9 video,
bes part, yaklasik 2,5 saat. Gunde iki video icin bu uretimin GECE
donmesi, kurgunun gunduz yapilmasi gerekiyor.
