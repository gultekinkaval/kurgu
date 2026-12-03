---
name: kurgu-hatti
description: Premium Auslese ve Premium Tech kanallarının 20 dakikalık beş ürün karşılaştırma videolarını kurar. Bu projede bir part render edilecekse, görseller yerleştirilecekse, promt yazılacaksa, metin kontrol edilecekse ya da "part04'e başla", "render et", "görseller geldi", "teslim et" gibi bir şey denirse MUTLAKA bu skill'i aç. Kurgu hattının sırası, tarz kuralları, teslim öncesi kontroller ve bu projede daha önce yapılmış hatalar burada yazılı — ezberden çalışma, önce burayı oku.
---

# Kurgu hattı

Kullanıcı üç YouTube kanalı işletiyor. Her video ~20 dakika, beş ürün
karşılaştırması. Anlaşma şu: **o malzemeyi verir, Claude dokunulmadan
teslim eder.** Günde iki video hedefi var.

Bu dosya, aynı hataların tekrarlanmaması için var. Buradaki kuralların
çoğu kullanıcının bir videoyu izleyip itiraz etmesiyle oluştu;
yanlarında sebebi yazıyor, çünkü sebebini bilmeden uygulanan kural
yanlış yerde esnetilir.

---

## 1. Çalışma kuralları — bunlar teknikten önce gelir

**Onaylanan parta bir daha dokunma.** Kullanıcı "tamam, bitti, elleme"
dediği an o part kapanır. Denemelerini `scratchpad`'e **tek kare**
olarak çıkar, `teslim\` klasörüne elini sürme. Onaylanan hali
`git tag -a onayli-<part>` ile işaretle; beğenilmeyen bir denemeden
sonra tartışmadan oraya dönülür.

**Söylenmeyeni yapma.** "Alttaki sarı yazıyı büyüt" dendiğinde yalnız
onu büyüt. Gözüne başka bir hata çarparsa yapmadan önce söyle:
"şunu da gördüm, düzelteyim mi". Bir seferde üç şey değiştirince
hangisinin işe yaradığı belli olmuyor ve kullanıcı kendi istemediği
değişiklikleri geri aldırmak zorunda kalıyor.

**Tarif etme, göster.** Kullanıcı kafasındakini kelimeye çeviremiyor,
sen de yanlış anlıyorsun; bir tur 20 dakika render yiyor. Aynı 15
saniyeyi birkaç ayrı kurguyla çıkar, numarala, bir sayı söylesin.

**Rakama değil videoya bak.** Bir keresinde "yazıların %95'i söze
oturdu" raporu verdim, videoda hiçbiri tutmuyordu — çapayı buluyordum
ama yazının nereye düştüğüne bakmıyordum. Teslimden önce kareyi aç,
gözünle bak.

**Render'a girmeden sor.** Kullanıcı açıkça "render et" demediyse
render başlatma. Uzun sürecek bir işe başlamadan önce ne yaptığını ve
ne kadar süreceğini söyle — uzun sessizlikte render'a girdin sanıyor.

**Render hızı (2026-12-01):** render.py varsayılan `--gl=angle` (Chrome ekran kartıyla çizer): test klibi
52 → 31 sn, 3B sahneler dahil görüntü aynı. `--concurrency` 9/12 fark etmedi. Eski çizim gerekirse `RENDER_GL=swangle`.

**Hazır çekim — `hat\stok.py` (2026-12-01, Pexels anahtarı durduruldu → Pixabay, anahtar .env PIXABAY_KEY):**
`ara "<ingilizce kelimeler>"` → `uretim\stokday_pafta.jpg`; `kes partNN 3,7 --sure 2.5` ya da `kes partNN oto3`
→ `stok\partNN.mp4…` (1920x1080, 25 fps, sessiz, kare sayısı yazılır). **Seçimi Claude yapar** (kullanıcı çoğu
zaman PC başında değil): paftaya bakıp numara verir ya da otoN. Sayı serbest: 45–60 sn'de bir şartı alt sınır,
konuşma gerçek bir şey anlattığında (yağmur, şehir, araba, mutfak…) daha sık konabilir. Aynı çekim bir videoda iki kez
kullanılmaz (`kullanilan.json`). Pixabay şartı: arama 24 saat önbellekte (`.onbellek\pixabay`), toplu indirme yok.

**Uzun işi arka plana al.** Efekt ve render 10-20 dakika sürer,
`run_in_background` ile çalıştır. Kısa kontrol için `render.py --bas
--bit` ile 3-15 saniyelik örnek çıkar, tam render bekleme.

---

## 2. Hat sırası

```
montaj.py <klasör> <aşama> [--yalniz partNN]
```

Sıra **bu**, değiştirme:

| # | aşama | ne yapar |
|---|---|---|
| 1 | `zamanla` | seslendirmeden .srt (Whisper) |
| 2 | `kelime` | kelime kelime zaman damgası — senkronun girdisi |
| 3 | `plan` | prompt dosyalarından `uretim\plan.json` |
| 4 | `efekt` | resimlere kamera hareketi (uzun, arka plana al) |
| 5 | `yazi` | yazının köşesi, fontu, rengi — karenin resmine bakarak |
| 6 | `senkron` | yazıyı sözün söylendiği saniyeye oturtur |
| 7 | `render` | `hat\render.py <klasör> --bolum partNN` |
| 8 | `ses` | seslendirme + müzik karışımı |

**`senkron`, `yazi`'dan SONRA olmalı.** Köşe seçimi yazının düştüğü
karenin resmine bakılarak yapılıyor; önce taşıyıp sonra yerleştirmek
yanlış karenin resmine bakmak demek.

Teslim, `ses` aşamasından sonra elle:

```
ffmpeg -v error -y -i uretim\parca\partNN.mp4 -i uretim\karisim\partNN.m4a ^
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest ^
  teslim\partNN\partNN_tam.mp4
```

### Görsel yerleştirme

```
hat\yerlestir_toplu.py <klasör> partNN --kaynak <indirme klasörü>
hat\klip_bol.py <klasör> partNN --tur flow --mci  # 8 sn → iki 5 sn plan (mci: hayalet yok)
hat\klip_bol.py <klasör> partNN --tur urun      # ürün videosu → 5 sn parçalar
```

Kullanıcı dosyaları `1.jpg … 31.jpg` ve `1.mp4 … 8.mp4` diye indirir
ama bazen `v 1.mp4` diye de adlandırır — ikisini de tanı, numaraya
göre sırala. Eşleştirme **numaraya** göre yapılır, bir numara eksikse
(bir kez 10.jpg eksik geldi) betik durur ve haklı olarak durur: eksikle
devam edilirse bütün eşleştirme kayar.

**Büyütme Real-ESRGAN ile (KURAL, 2026-11-23, kullanıcı "yeni yöntem").**
Flow resimleri 1376 px gelir; `yerlestir_toplu.py` onları `hat\buyut.py`
ile (Real-ESRGAN x4plus, GTX 1650'de ~24 sn/resim, %25 lanczos harmanı)
2752'ye çıkarır. Elle yerleştirirken de lanczos değil bu kullanılır;
bulanık resmi kırpmak gerekirse `hat\buyut.py GİRİŞ ÇIKIŞ --kirp w:h:x:y`
(kaynak pikseliyle) — önce kırpar, sonra büyütür. Araç
`kit\araclar\realesrgan\` içinde (git dışı); yoksa betik lanczos'a düşer.

**Ürün videosu parça seçimi (2026-12-01):** `hat\urun_parca_sec.py <klasör> tara` urun_ham\ içindeki
videolarda sahne kesimini, yazılı kareyi (üretici başlığı, etiket) ve siyah kareyi bulur, temiz 4 sn adayları
numaralı paftaya basar (`uretim\parca_secim\aday_pafta.jpg`). Paftaya bakıp yanlış modeli/başka ürünü ayır,
sonra `... kes partNN 3,7,12` seçilenleri o sırayla urun_ham\partNN\01.mp4… olarak keser, ardından klip_bol.

**Amazon verisi (Apify, 2026-12-01):** `hat\amazon_veri.py <klasör> urun <ASIN…>` ya da `ara "sorgu" --adet 50`.
`--onay` verilmeden çekim YAPMAZ, maliyeti yazar (FREE: sonuç başı 0,005 $). Maliyeti söyle, onay al, sonra
`--onay`. Çıktı `uretim\amazon\*.md`: fiyat, yıldız, yorum, "geçen ay", bestseller — Amazon kartı/ürün sayfası buradan.

**Plan tek bölüm (2026-12-01):** `montaj.py <klasör> plan --yalniz partNN` artık yalnız o bölümü yeniden kurar,
diğer bölümlerin kur.sh sonuçlarını korur (eskiden bütün planı baştan kurup öncekileri siliyordu).

**Ürün dekupajı:** `hat\dekupe.py` (rembg + BiRefNet, ~9 sn/resim) ürün
fotoğrafının arka planını siler. Flow ürünü bozduğunda gerçek ürün
fotoğrafı dekupe edilip kendi animasyonumuzda kullanılabilir.

### Vurgu koordinatları

Koordinatları scriptten uydurma, **resme bakarak** hesapla.
`hat\vurgu_hedefle.py` netlik haritasıyla adamı bulur
(arka plan sığ alan derinliğiyle bulanık, adam net), göğsü kütlenin
biraz üstüne alır, göstereni montun üstüne, paneli adamın ters
tarafına koyar.

---

## 3. Tarz kuralları

### PROFESYONEL GÖRÜNÜM (KURAL, 2026-12-01 — kullanıcı 3 örnekten "2"yi seçti)

Üç katman, her videoda varsayılan açık (`plan.video.gorunum`: "hafif" varsayılan, "guclu", "yok"):
- **Renk eşitleme:** `yerlestir_toplu.py` her resmi `hat\renk_esitle.py` ile aynı ışığa/sıcaklığa çeker
  (güç 0,7). Ham hali `gorsel\<bölüm>\_ham\`. Ürün dekupesi (şeffaf PNG) eşitlenmez.
- **Ortak film tonu + doku** (`animasyon\src\Gorunum.tsx`, Video.tsx'e bağlı): sahnelerin üstü, yazıların altı;
  gölgeler hafif soğuk, ışıklar sıcak, gren + vinyet, plan kesimlerinde geçen sıcak ışık sızması.
- **Bölüm açılış kartı:** partın başındaki ürün adı yerine TV belgeseli kartı ("05", çizgi, ad, alt satır),
  2,6 sn sonra sahneye açılır. İçerikte `"kart": False` verilirse eski ürün adı yazısı.
Örnekler: `demo\gorunum_1/2/3.mp4`.

### SABİT İSKELET — ÖNCE BU (KURAL, 2026-11-28)

Her partın sırası `hat/iskelet.py`'de, tek kaynak; elle dizme yok.
`iskelet.py <klasör> <bölüm> --goster` sırayı yazar.

- 1. plan galeri + ürün adı · ortada **resim → video → animasyon** · son plan galeri.
- Video = Flow (iki yarısı ayrı yerde) ya da ürün videosu.
- Animasyon (5'li döngü): Amazon kartı → ürün sahnesi → ikili → Amazon akışı (yan/çapraz sırayla) → ürün sayfası.
- Resim içi: yazı → özel animasyon → eğik panel → yazı → boş.
- Geçiş: 4 planda bir itme (yan/çapraz sırayla), arası büyüyerek → yumuşak → ani.

Akış: `prompt_taslak.py` iskeletle yazar (anim slotunun promptu yok) → içerik
`promptlar/icerik.py` (şablon `hat/sablon/icerik_sablon.py`) → efekt sonrası
`bash hat/kur.sh <klasör> <bölüm>` → **"ISKELET KALDI" ise render yok.**
kur.sh sonunda `hat/kare_pafta.py` her plandan 1 kare çıkarır (~3 dk, render'dan ÖNCE):
`uretim/tarama/<bölüm>_onpafta.jpg` — GÖZLE bak; "ONKONTROL KALDI" ise render yok.
Denetim ayrıca: çizilmeyen animasyon tipi, boş plan, sağ kutu çakışması, yazısız ürün sahnesi,
taşan yazı (ürün sayfası büyük yazı ≤7 harf, ürün sahnesi etiketi ≤16/24), panel–ürün çakışması, donuk Flow (uyarı).
Yeni bir hata türü bulunursa önce KONTROLE çevrilir, sonra düzeltilir.
Aşağıdaki eski geçiş/ritim notları tarihçedir; çelişirse iskelet geçerli.

Bunların hepsi kullanıcının izleyip itiraz etmesiyle oluştu.

### Geçişler

İki çeşit var, dört geçişten biri **yavaş itme**, gerisi yumuşak.

- **Yavaş itme (yapışık)** — 2,6 sn, **gözle takip edilecek kadar
  yavaş.** Bir resim diğerini iterek getirir: giden tamamen çıkar,
  gelen tam arkasından girer, ikisi aynı vektörde birlikte kayar.
  **Yazı gelen resmin üstünde onunla birlikte gelir, ama durmaz:**
  **resim durduktan SONRA** yavaşça aşağı kayar (itme sırasında kayarsa resim yukarı giderken yazı aşağı gider, hareketler çarpışır — kullanıcı bunu düzeltti), resim durunca üstünden
  bir kez **sağdan sola parıltı** geçer (kullanıcının tarifi,
  birebir). Düz gelen yazı "gözüme kötü geldi" dedirtti. Parıltı harf
  harf renk karıştırarak veriliyor — `background-clip: text` denendi,
  harfler ayrı katman olduğu için yazı parlayacağına karardı. Yön dört şekilde döner
  (yukarı, aşağı, sola, sağa) ama bir geçişin içinde değişmez; giden
  bir yöne gelen başka yöne giderse "karman çorman" görünüyor.
- **Yumuşak** — 0,8 sn. Kaydırma yok; önceki solarken yeni hafifçe
  ölçekten oturur. Bu planlarda yazı kendi animasyonunu oynatır
  (daktilo, perde, kelime...).

Kullanıcının sözleri: "hepsi yavaş", "bir resim diğerini getirmeli,
yazı da beraberinde gelmeli", ama "hep aynısı değil, çeşitlerden
biri". Yapışık plan `sira % 4 == 2`; yazılı planlar çift sırada,
yani yapışık her zaman yazılı plana denk gelir.

Eğri yumuşak gir-çık (`bezier(0.6, 0, 0.3, 1)`): hızlı başlayıp
yavaşlayan eğri itmeyi "fırlatma" gibi gösteriyordu.

### Her videoya özel animasyon (KURAL, 2026-11-21)

**KULLANICIYA VERİLEN DOSYA `uret\` KLASÖRÜDÜR.** Promptlar bitince
`hat\prompt_doku.py <klasör> --hepsi` çalıştır: `uret\<bölüm>_RESIM.txt`
ve `_VIDEO.txt` yalnız numara + prompt içerir, kullanıcı komple
kopyalayıp yapıştırıyor. `promptlar\` makinenin dosyası (tür, kamera,
yazı, vurgu karışık); kullanıcıya onu gösterme (04'te gösterildi,
"önceki gibi sadece sayı ve prompt yaz" dedi).

**PROMPT AŞAMASININ BİTİŞ ŞARTI.** Promptlar teslim edilmeden önce
`video/<klasör>/promptlar/ANIMASYON_PLANI.md` yazılmış olmalı: bu
videoya özel 4-5 animasyon, hangi partta hangi sözde girdiği, bileşen
adı. Plan yoksa promptlar EKSİK, "hazır" denmez. 04_heizjacke_de'de
kural okunduğu halde atlandı; kullanıcı sorunca ortaya çıktı ("ben
sormasam yapmayacaktın").

Kullanıcının kuralı: **"her videoya uygun animasyon üretilecek."**
Hazır, genel grafiklerle (ok, kota, zoom kutusu) yetinilmez; her
videonun kendi konusunu ÇİZEN animasyonlar o video için tasarlanır.

Nasıl:
- Promt yazılırken, metin okunarak kurulur — üretimden ÖNCE.
  Hazır çekim (Pexels/Pixabay) seçimiyle aynı anda planlanır.
- Animasyon bir şeyi işaret etmez, anlatılanı kendisi gösterir.
  Örnek (heated jacket): batarya dolumu + sayan Wh, "59 Wh 15
  bölgeye bölünür" çubuğu, süre sayacı, termometre, bölgelerin
  yanması. Başka konuda başka şey: elektrikli şömine için alev
  seviyesi, ısıtıcı için oda ısınma haritası, vb.
- Part başına 4-5 tane, yalnız o söz söylenirken.
- Genel işaretçi (ok/kota/zoom) YALNIZ kadrajda gerçekten
  gösterilecek bir parça varsa (kumanda, düğme, batarya yuvası).
- Yeni animasyon `animasyon/src/` altına bileşen olarak yazılır,
  bir sonraki videoda uygunsa tekrar kullanılır ama körü körüne
  kopyalanmaz.

### Yazı–ses senkronu (KURAL, 2026-11-21)

**Her partta 4-5 yazı, o söz söylenirken ekrana gelir — özellikle
önemli bir şey söylendiğinde.** Yazıyla da olabilir, içerik
animasyonuyla da (batarya dolumu vb. aynı kelime zamanına bağlanır).

- `yazi_senkron.py --capa-sayisi 5` (varsayılan). Hepsini söze
  oturtmak ekranı tekrar eden altyazıya çeviriyordu; 2-3 de azdı.
- **Önemli söz öncelikli:** sayı taşıyan yazı öne geçer. Promt
  yazarken bir yazının başına **`!`** koy → o yazı zorla söze oturur,
  `!` ekranda görünmez. Her partın 1-2 kilit iddiasını böyle işaretle.
- Söz yazının kendi planı dışında söyleniyorsa ve o plan **boşsa**
  (yazı da grafik de yok) yazı oraya taşınır. Dolu plana taşımak
  zincirleme kayma yapıyordu.
- Kontrol: `scratchpad\senkron_denetle.py`.

### Ekran yazısı — iki kutu tarzı (Elektrokamin tarzı)

Kullanıcı bir Elektrokamin karesi gösterip "yazı tarzım bu,
çeşitlendir" dedi. Serif ve el yazısı fontlar bu videoda denendi,
beğenilmedi. Şimdi iki tarz sırayla döner (`SahneYazi.tsx`, `TARZ`):

- **Çizgili** — sarı, Archivo dar kalın yazı, koyu kutu, solunda sarı
  çubuk. Kutudan **ince sarı çizgi + uçta halka** bir noktaya gider;
  çizgi kutuyla birlikte hareket eder. Nokta **montun göğsü/önü**:
  `vurgu_hedefle.py` yazılı planlar için de netlik haritasından
  hesaplar (gövdenin üstünden 1/3 aşağı — ortalama alınca boydan
  çekimde pantolonu gösteriyordu). Nokta kutuya çok yakınsa çizgi
  aynı yönde uzatılır.
- **Uyarı** — koyu kutu, solunda sarı-siyah şerit, beyaz kalın yazı,
  çizgisiz.

- **2-3 kelime.** Punto 80 (`HEDEF_PUNTO` = `yazi_yeri.PUNTO`).
- Giriş animasyonları (daktilo, perde, kelime...) kutunun içindeki
  yazıya uygulanır; yapışık planda yazı resimle gelir, resim durunca
  aşağı kayar ve sağdan sola parlar.
- Parıltı yazının **kendi rengini** baz alır; beyaz yazıyı sarıya
  boyuyordu.

### Ritim: 2 dolu, 1 boş (KURAL, 2026-11-21)

Kullanıcı: "ardarda 6 görsele hiçbir şey yok, böyle olmaz; 2 görüntüde
bir boşluk olsun, çeşitlendir". `plan_kur` her 3. planı boş bırakır
(grafik yoksa); senkrondan sonra `hat
itim.py <klasör> <bölüm>` art
arda iki boşu doldurur, sonra `yazi` aşaması yeniden çalışır. Sıra:
plan → yazi → senkron → ritim → yazi. İçerik grafikleri (cubuk,
karsilastirma, akku, laufzeit, thermo, zonen, mah) yazıya karşı
öncelikli. Yazı kutusu 4 tarz sırayla: çizgili, uyarı, dolu sarı,
köşeli. Yazı/kutu yeri Flow ve maskesiz resimde netlik haritasıyla
adamdan uzak seçilir (`yazi_yeri.ozne_engeli`).

### Bir planda ya yazı ya grafik

İkisi birden olursa ekran doluyor — kullanıcının sözü: "ortalık cümbüş
alanına dönmüş". `plan_kur.yazi_vurgu_ayir()` bunu otomatik yapar.

### Ok, kota, zoom kutusu YOK

Bu grafikler bir şeyi göstermek için var. Elektrokamin videosunda
kadrajda gösterilecek bir şey vardı (kumanda, düğme, cam kenarı).
Bu projenin resimleri "adam karlı yolda duruyor" — kadrajda parça yok.
Ok boşluğa bakıyor. Hareket planın kendi kaymasından gelir.

**Geriye yalnız veri taşıyan grafikler kalır:** `cubuk`,
`karsilastirma`. Onlar bir şeyi göstermiyor, sayıyı kendi içinde
yazıyor.

### Ürün ışıltısı

Her dördüncü planda, gövde hizasında, 1,5 saniyede açılıp sönen sıcak
bir ışıltı. Kısa flaş denendi, görünmüyordu. İç içe elips ("ısı
dalgası") da denendi, tel kafes gibi duruyordu, kaldırıldı.

### Rozet

`video\<klasör>\logo_kose.png` varsa render onu alır. Auslese ile
Tech'in rozeti ayrı; tek dosya kullanılırsa Tech videosunda Auslese
rozeti çıkıyor.

---

## 4. Teslim öncesi kontrol

**ÇAKIŞMA KONTROLÜ (teslim_tara içinde):** her yazı kutusu baş
bölgesine (adamın üst %35'i) %15'ten, her grafik adama %30'dan fazla
binerse "CAKISMA" der. Flow'da üç kare (%20/%50/%80) birden bakılır;
yazi_yeri baş bölgesini 4 kat ağır engel sayar. Sebep: 04 part03'te
"4,4 STERNE" adamın tam yüzüne düştü, kullanıcı buldu.

**SABİT TEST KLİBİ — KODA HER DOKUNUŞTAN SONRA, İSTİSNASIZ:**
`hat	est_klip.py` (~2 dk). Dondurulmuş 10 sn (video\_test): iki resim,
yazı + termometre. Ölçer: hareket plan boyunca sürüyor mu, kenar
açılıyor mu, ışıltı genişliği, yazı/grafik görünür mü, kadrajdan
taşma. "TEST KALDI" ise kullanıcıya HİÇBİR ŞEY gösterilmez, önce
düzeltilir. Sebep: her değişiklikte başka bir yer bozuluyordu ve
kullanıcı hatayı izleyerek buluyordu ("kuralları neden sabit
kullanamıyorsun"). Test eski yavaşlayan hareketi yakaladığı doğrulandı.
Yeni bir hata türü çıkarsa ona da bir ölçüm eklenir.

Bunların hepsi bir kez kullanıcının bulduğu hatalar. Teslimden önce
sen bul.

**İLK ADIM, HER BÖLÜMDE:** `hat	eslim_tara.py <klasör> <bölüm>` — dil,
rakam biçimi, taşan grafik, yüze giden çizgi, açık derinlik efekti,
saniye saniye keskinlik; sonunda `uretim	arama\<bölüm>_pafta.jpg`
(her 2 sn bir kare). Paftaya GÖZLE bak, sonra teslim et. 03'te bu
yapılmadığı için kullanıcı hataları teslimden sonra buldu, 3 saat
düzeltmeye gitti.

**Derinlik efekti AÇIK** (2026-11-21). 20'sinde lekeler yüzünden
kapatılmıştı; kullanıcı "resimler kendi içinde hareket etmiyor" dedi —
istenen hareket buydu: adam bir hızda, arka plan başka hızda kayar.
Kapatınca resim tek parça kaydı ve fark yakın çekimde değil, UZAK
ayakta çekimde görüldü. Örnek gösterirken uzak çekim seç.
Düzeltilenler (`hat/efekt.py`): boşluk en yakın renkle dolar
(`yakin_doldur`, inpaint değil — leke yok), kafa kadrajda kalır
(`kadraj_ayari`; gerekirse "up" yerine yakınlaşma), hız sabit,
özne farkı %60 (`FK_UST`), ışık huzmesi yarı genişlik.
Bölüm için: `efekt.py <klasör> --bolum partNN` — klipleri üretir ve
YALNIZ o bölümün planında efekt/onKlip'i açar (onaylı partlara dokunmaz).
Koda dokununca: `test_klip.py --efekt` (render yok) — kafa, paralaks,
hareket, sabit hız, kenar. Leke ölçülemez: başlangıç/son karesine GÖZLE bak.

1. **Donma** — `scratchpad\donma.py <klasör> partNN`. Eşiği aşan
   klipte gerçekten donma mı var yoksa yavaş hareket mi, `%birebir`
   oranına bak: 125 karede 1 ise sorun yok.
2. **Kadraj taşması** — panel tipleri noktadan sağa doğru geniş bir
   kutu açar; x çok küçükse soldan taşar. `plan_kur.vurgu_bantla()`
   kırpar ama örnek kareyle doğrula.
3. **Yazı–grafik çakışması** — aynı planda ikisi varsa yazı grafiğin
   etiketini örtüyor.
4. **Sağ kutu satırları** — 58 karakteri aşan madde kadrajdan taşıyor.
5. **Rozet doğru kanal mı.**
6. **Senkron** — `scratchpad\senkron_denetle.py <klasör> partNN`
   yazının girdiği anda söylenen sözü yan yana basar.
7. **Dil** — ekrandaki HER yazı videonun dilinde mi: alt bant
   (Amazon linkleri, like, teşekkür), abone düğmesi, sağ kutu,
   rakamlar. İngilizce: 1,547 · 4.77 lb · 4.1 stars. Almanca:
   1.547 · 4,77. Dil `plan.json → video.dil` (klasör `_en` ise en).
   03_heated_jacket_en'de hook, 04, 02 ve finale Almanca bant girdi,
   kullanıcı teslimden sonra buldu. Virgüllü rakam eski kodda
   `Number("4,77")` = NaN → ekranda **"0 LB"** çıkıyordu.
8. **Hayalet (çift görüntü)** — Flow parçaları 4 sn → 5 sn uzatılırken
   `blend` iki kareyi üst üste bindiriyor, yürüyen insanın etrafında
   ikinci silüet çıkıyor. Flow'u HER ZAMAN `--mci` ile kes (klip başı
   ~1,5 dk). Finalde kullanıcı "çok bulanık yerler" diye buldu.

---

## 5. Bilinen tuzaklar

**Bir özelliği kapatınca verdiğini geri koy.** 04'te derinlik efekti
kapatıldı; efektle gelen kamera hareketi (güçlü), ışık hüzmesi ve
vinyet de gitti, kullanıcıya söylenmedi. Kullanıcı "resimler kaymıyor,
ışık hüzmesi nerde" dedi. Şimdi düz resimde: güçlü KAMERA hareketi
(Video.tsx, kenar açılmaz kuralıyla), çapraz sıcak hüzme + vinyet.

**Resim hareketi SABİT HIZDA.** Yavaşlayan eğri (yum) hareketin %85'ini
planın ilk yarısında bitiriyordu; kullanıcı "resimler sabit" dedi.
Işık hüzmesi bandı karenin ~%26'sı (kullanıcı: "yarısı olmalı").

**Hareketi ölçerken üst katmanları dışla.** Faz korelasyonu tüm karede
yapılınca sabit yazılar/etiket 0 kayma gösterdi; ortadan kırpınca
gerçek değer çıktı. Ölçüm: kare ortası, ORB + estimateAffinePartial2D.

**`public\plan.json`'u kopyalamayı unutma.** `remotion still` ile kare
çekerken `render.py` çalışmadığı için plan dosyası güncellenmez; eski
planla render edip "düzelmemiş" diye yanlış sonuca varılıyor.

```
Copy-Item video\<klasör>\uretim\plan.json animasyon\public\plan.json -Force
```

**Whisper'ın dili.** `montaj.bolum_dili()` klasör adı `_en` ile
bitiyorsa İngilizce alır. Yanlış dil kelime zamanlarını kaydırıyor.

**Whisper son saniyede uydurur.** Bölümün sonunda "what do you think"
gibi olmayan cümleler yazabilir; zaman damgası dosya boyunu aşıyorsa
uydurmadır, ses temizdir.

**Flow promtuna ürün adı yazma.** "Wulcea RTAX-018A in use." diye
başlayınca Flow marka adını kumaşın üzerine yazıyor. "The heated
jacket from the reference image, in use." de.

**Flow promptunda adam TARİF EDİLİR, yüzü net istenir** (2026-11-21,
kullanıcı onayladı: "adam direkt görseldeki çıktı"). Eski şablon "yüzü
görünmesin" diyordu, Flow başka adam uydurdu. Şablon:
`prompt_taslak.FLOW_ADAM`. Montu da rengi ve kesimiyle yaz ("plain black
hooded shell, no fur trim") — yalnız "reference image" demek yetmedi.
Araca binme (otobüs) sahnesi yazma, defalarca bozuldu.

**Resim ikiye bölünmesin** (05, 2026-11-22): ürün referansı Amazon'un
beyaz zeminli/kolaj resmi olunca model adamın yanına ayrı ürün paneli
koydu. KUYRUK'ta "one single continuous photograph … not a collage, not a
split screen" kuralı var; ürün yalnız sahnenin içinde, elde. Resim
promptuna marka adı yazma (Braun).

**Flow promtunda referans cümlesi olmalı.** Resim promtlarında vardı,
Flow'da yoktu; başka adam ve başka ürün çıktı.

**`.env` depoya girmesin.** İçinde ElevenLabs API anahtarı var.

**Seslendirme Claude'un işi değil.** Kullanıcı MiniMax'te (İngilizce)
ya da ElevenLabs'te (Almanca) kendisi yapar. Para harcayan hiçbir şeyi
sormadan çalıştırma.

**Birleştirme de Claude'un işi değil.** Bölüm bölüm `_tam.mp4` teslim
edilir, partları birleştirmeyi kullanıcı yapar.

---

## 5b. Prompt kuralları (2026-12-02)

Prompt yazmadan önce proje kökündeki `PROMPT KURALLARI (YAZMADAN ÖNCE OKU).md` okunur; bitince
`— PROMPT KONTROL LİSTESİ.md` uygulanır ve `hat/prompt_denetle.py <klasör> --soz` çalıştırılır.
"PROMPT DENETIMI KALDI" ise promptlar kullanıcıya verilmez. Ses geldiyse sahneler ÖNCE kelime zamanıyla
(`montaj.py zamanla` + `kelime`) o slotta söylenen söze göre yazılır; 14'te tahmini saniyeyle dağıtılınca
49 resmin 15'i sözle tutmadı, yazılar bir partta 3-4 kez tekrar etti.

## 6. Metin kuralları

Script yazmadan önce proje kökündeki üç dosya okunur:
`SCRIPT KURALLARI (YAZMADAN ÖNCE OKU).rtf`,
`— METİN KONTROL LİSTESİ.docx`, `SARTNAME.md`.

- Önce **4 hook** verilir, kullanıcı seçer, ondan sonra script yazılır.
- Uzunluk süreyle ölçülür: **19:00 – 19:45**.
  Almanca 163 kelime/dk → 3.100–3.220 kelime.
  İngilizce **158,8 kelime/dk** (ölçüldü) → **3.000–3.115 kelime**.
- Metinde rakam yok, hepsi yazıyla (TTS).
- Sahte deneyim yasak ("I tested", "at my home").
- Premium Tech'te imza cümlesi yok; Auslese'de var ve birebir sabit.
- İntro: Auslese'de yalnız finalden önce, Tech'te hook'tan sonra ve
  finalden önce. Ayrı bir "logo kartı" diye bir şey yok.

Teslimden önce `scratchpad\metin_denetle.py` ve `metin_say.py`
çalıştırılır; "göz kararı geçersiz, sayılır" kuralı kontrol
listesinin kendi maddesi.

**Seslendirme metinden farklı olabilir.** Kullanıcı eski bir kopyadan
okumuş olabilir; `scratchpad\ses_metin_fark.py` ikisini karşılaştırır.
Fark varsa **metni sese uydur**, tersi değil — yazı yerleşimi metne
çapa atıyor.
