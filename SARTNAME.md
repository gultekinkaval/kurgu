# PREMIUM AUSLESE — KURGU ŞARTNAMESİ

Bu dosya konuştuğumuz her şeyin kaydı. Yanlış anladığım yeri düzelt,
ben her videoda buna bakarak çalışacağım.

Son güncelleme: 14 Kasım 2026

---

## 1. KANAL

- **Premium Auslese** — youtube.com/@PremiumAuslese
- Format: "DIE 5 BESTEN — DEIN PRODUKTVERGLEICH"
- Dil: Almanca, hitap **daima "du"**
- Konular: ısıtma, enerji, ev aletleri (Amazon.de ürünleri)
- Süre: 18–20 dakika, **20 dakika asla geçilmez**

---

## 2. VİDEO YAPISI

```
HOOK (imza sona birleşik) → PART 05 → 04 → 03 → 02 → 01 → INTRO (4 sn) → FİNAL
```

**Logo ile intro ayrı şeylerdir.**
- **Logo** = sol üst köşedeki küçük rozet, baştan sona sabit
- **Intro** = 4 saniyelik markalı geçiş, videoda **tek bir kez**:
  son parttan sonra, finalden hemen önce. Müzik orada yükselir.

İmza cümlesi sabit, değişmez, **hook'un sonuna birleşik okunur**:

> Wir loben nicht blind, wir übertreiben nicht — fünf Produkte,
> wir zeigen sie sofort.

**Logo tam ekran hiç görünmez.** Sadece sol üstte küçük rozet olarak
baştan sona durur.

**İmzanın kendi görseli yok.** Hook'un kliplerinin üstünde devam eder.

**Intro** yalnızca son parttan sonra girer, müzik orada yükselir,
sonra final başlar. Videonun başında intro yoktur — hook doğrudan
PART 05'e bağlanır.

### Kelime dağılımı (19:30 hedef)

| Bölüm | Kelime |
|---|---|
| Hook (imza dahil) | 50–60 |
| PART 05 | 505 (diğerlerinden ~%15 kısa) |
| PART 04 / 03 / 02 / 01 | 595'er |
| FİNAL | 260 |
| **Toplam** | **3.190** |

---

## 3. METİN

Kurallar: `SCRIPT KURALLARI (YAZMADAN ÖNCE OKU).rtf`
Kontrol: `— METİN KONTROL LİSTESİ.docx`
Araç: `metin_kontrol.py`
Referans: `scriptler/01_holzspalter.txt`

### İşleyiş

1. Konu seçilir
2. Kullanıcı Amazon.de'den ürünleri ve verileri toplar
3. **Dört hook önerilir, kullanıcı seçer** — seçmeden script yazılmaz
4. İskelet tipi söylenir (tez / soru / zaman / kim-için / karşı-taraf),
   önceki videoyla aynı olmaz
5. Script yazılır
6. `metin_kontrol.py` çalıştırılır, tablo verilir
7. Metin sesli okunuyormuş gibi baştan sona okunur — "bir arkadaş bunu
   sohbette söyler mi" testi cümle cümle uygulanır

### En önemli iki şey

**Tekrar eden kalıp olmayacak.** Önceki scriptlerle 6-gram çakışması sıfır.

**İnsansılık.** Metrikler taban, hedef değil. Espri gerçek veriden doğar,
kendini düzeltme bilgi taşır, kuru yan cümleler olur, bedenle anlatılır
("abends im Rücken"), bilinmeyen açıkça söylenir ("wir raten nicht"),
hesap sesli yapılır. Uzman ama arkadaşına anlatır gibi.

### Referans ölçümler (01_holzspalter)

Hepsi geçti. Payı olmayan iki metrik:

- Konuşma dili işaretleri **1,54/100** (band 1,5–3) → yeni metinde 2–2,5 hedef
- Kısa biten paragraf **%24** (tavan %25)

---

## 4. GÖRSEL SİSTEM

### 4.1 Logo — sol üst

Dosya: `logo.png` (2048×2048, RGBA, gerçek şeffaflık)
Köşe sürümü: `logo_kose.png` (220×220)

Krom çerçeve, mavi zemin, altın "5", çevresinde PREMIUM / AUSLESE.

Baştan sona sabit, hiç hareket etmez. **Tam ekran logo bölümü yoktur** —
logo yalnızca bu köşe rozetidir. Intro ayrı bir şeydir (bkz. 4.8).

### 4.2 Part başlığı — sol alt

Dosya: `animasyon/src/Katmanlar.tsx` → `PartBasligi`

Biçim: `05 | Sannover Anita — BUDGET`
Beyaz kalın sans, **arkasında mavi yatay ışık şeridi**.
Genişliği ekranın ~%44'ü, sol alt köşede.

**Giriş (0,85 sn):**
1. Işık şeridi soldan açılır, ucunda parlak bir uç ışık saçar,
   hafifçe aşıp yerine oturur
2. Yazı, şeridin açılan ucunu takip eden bir silmeyle ortaya çıkar
3. Yerleştikten sonra harflerin üstünden bir kez eğik parlama geçer

**İkinci geliş (0,5 sn):** aynı hareket, daha hızlı ve sakin.

Uzun adlarda iki satıra kayar.

### 4.3 Teknik etiket — sağ alt

Dosya: `animasyon/src/Katmanlar.tsx` → `TeknikEtiket`

Partın 15. saniyesinde girer, **20 saniye** durur.
**Sağ alta** yaslı, sağa hizalı madde listesi. Çerçeve ve kutu yok.

**Giriş: daktilo.** Satırlar hepsi birden belirmez — sırayla, harf harf
yazılır. Yazılmakta olan satırın ucunda yanıp sönen imleç çizgisi vardır.
Her satır yazılırken hafifçe sağdan süzülerek gelir.

Satır arası gecikme 0,28 sn, harf başına 0,016 sn.

**Önemli:** Bu 20 saniyeye denk gelen görsellerde adam ve ürün **solda**
olmalı. Flow promptuna yazılır: "Person and product in the left third,
right side open."

### 4.4 Alt bant yazıları — altta ortada

Kalın düz sans, ALL CAPS, beyaz, mavi ışıma, koyu şerit üstünde.
Sahne yazılarından **farklı** bir aile.

```
👇 PRODUKTLINKS IN DER BESCHREIBUNG 👇
VERGISS NICHT, DAS VIDEO ZU LIKEN
DANKE, DASS IHR HIER SEID!
```

> Not: Eski videoda `VERGESSEN SIE NICHT, DAS VIDEO LIKEN` yazıyordu.
> İki hata: `zu liken` eksik, ve "Sie" hitabı kanalın "du" tonuna aykırı.
> Yukarıdaki düzeltilmiş hali önerildi, onay bekliyor.

Nerede görünür:

| Yer | Süre |
|---|---|
| Hook içinde | hook başı +2 sn → hook sonu −2 sn |
| PART 05, sağ etiket çıktıktan sonra | 5–7 sn |
| PART 03, sağ etiket çıktıktan sonra | 5–7 sn |
| FİNAL başı | 5–7 sn |
| FİNAL ortası (liken) | 5–7 sn |
| FİNAL sonu (danke) | veda cümlesiyle aynı anda |

### 4.5 Sahne yazıları

**Tümü kurguda, Remotion'la eklenir ve hareketlidir.**
Görseller yazısız üretilir — prompta `Text: No text, letters, or numbers
in the image.` satırı konur. Eski yöntemdeki `Surreal (TOP RIGHT):`
bölümü **kullanılmaz**; o yazıyı görsele gömüyordu ve sabit kalıyordu.

Sebebi: gömülü yazı hareket edemez, düzeltilemez, yanlış çıkarsa görseli
yeniden üretmek gerekir. Kurguda eklenen yazı istenildiği gibi
canlandırılır ve saniyeler içinde değiştirilir.

Stil: italik serif, ALL CAPS, geniş harf aralığı, beyaz veya açık
camgöbeği, yumuşak dış ışıma, **perspektifli** — sahneye yatırılmış gibi.

Hareket çeşitlenir, tek tip olmaz:
- Harf harf, bulanıktan nete
- Dalgalanma (yerleştikten sonra da hafif iner çıkar)
- Nefes alma (ışıma gücü artıp azalır)

**Işık bağı animasyonlu yapılır.** Eski promptlardaki en iyi fikir buydu:
yazıyla ürün arasında kesintisiz bir ışık bağı — "masadaki odundan yükselen
turuncu ışık yukarıda maviye dönüp yazıyı oluşturuyor" gibi. Bu, Remotion'da
gerçekten **hareketli** olarak yapılabilir: ışık üründen çıkar, yukarı akar,
yazıya dönüşür. Sabit görselde bu an donuktu; animasyonda gerçekten olur.

**Prompt tarafındaki karşılığı:** yazının oturacağı köşe boş bırakılır.
`The upper right part of the frame is kept plain and empty (sky).`

Hareket çeşitlenir, tek tip olmaz:
- Harf harf, bulanıktan nete
- Dalgalanma (yerleştikten sonra da hafif iner çıkar)
- Nefes alma (ışıma gücü artıp azalır)

Okunabilirlik için arkasında fark edilmeyen bir karartma.

### 4.6 Anlatım animasyonları

Gerçek görselin üstüne binen, o anda anlatılan şeyi gösteren hareketler.
Sabit görseli durağanlıktan kurtaran asıl şey bu. Tümü Remotion'da,
kredi harcamaz. Dosya: `animasyon/src/Vurgular.tsx`

| Parça | Ne yapar |
|---|---|
| **Vurgu halkası** | Parçanın üstünde atan elips, çizgi, ucunda etiket |
| **Akış oku** | Yol boyunca akan, ok uçlu, uzağa doğru incelen akış |
| **Ölçü çizgisi** | İki uç arasında braket, ortasında değer |
| **Isı akışı** | Bir bölgeden yükselen/inen türbülanslı parçacıklar |

Hepsi parametreli: konum, zaman, süre, renk, yoğunluk, eğim.

**Gerçekçilik kuralları** — bunlar çizgi filme kaçmayı önlüyor:

1. **Perspektif.** Halka daire değil elips, yüzeyin açısına yatar.
   Oklar uzağa doğru incelir.
2. **Önüne geçme.** Bazı grafikler arka planla ön plan arasına konur,
   ürün ve kişi onları kapatır. Kesim maskesi sayesinde mümkün.
3. **Alan derinliği.** Uzaktaki kısım hafif bulanık.
4. **Renk.** Saf turuncu/camgöbeği değil; kehribar ve çelik mavisi.
   Saydamlık yüksek, görüntü arkadan sızar.
5. **Düzensizlik.** Türbülans iki ayrı frekansın toplamı, parçacık
   boyutları ve hızları değişken. Kusursuzluk sentetik durur.
6. **Azlık.** Bir sahnede bir, en fazla iki vurgu. Dört tanesi birden
   kalabalık yapar.

**Ama güçlü kalacak.** Gerçekçilik sönüklük demek değil. Ok uçları
belirgin, halka kalın, renkler canlı. İkisi ayrı eksen.

**Etiket taşması:** Yazı kutusunun sınırları kadraja sabitlenir,
genişlik tahmin edilmez. Sığmazsa satır atlar, asla dışarı taşmaz.

**Metinle bağı:** Seslendirme rakam dolu — "vier Tonnen",
"fünfzehnhundert Watt", "siebenunddreißig Zentimeter". Bu rakamlar
söylendiği anda ürünün üstünde gösterilir. Metnin çelişki yakaladığı
yerlerde iki ölçü yan yana konabilir.

### 4.7 Abone animasyonu — altta ortada

Dosya: `animasyon/src/AboneOl.tsx` — **hazır**

Üçlü sıra: **beğeni · abone düğmesi · zil**. El imleci sağdan gelir,
sırayla üçüne basar.

| Saniye | Olay |
|---|---|
| 0,0 | Sıra aşağıdan yayla yükselir |
| 1,7 | Beğeniye basar → gri başparmak kırmızı olur |
| 3,0 | Abone düğmesine basar → ABONNIEREN, ABONNIERT olur |
| 4,3 | Zile basar → zil kırmızı olur, sallanır, ses çizgileri çıkar |
| 5,1 | El sağa çıkar |
| 5,5 | Sıra aşağı süzülür |

Her basışta düğme içeri çöker, el aşağı iner. Duraklar arasında
yumuşak ivme — sabit hızda kaymaz.

Metin Almanca: `ABONNIEREN` → `ABONNIERT`.
(Eski videolarda İngilizce SUBSCRIBE kullanılmıştı.)

Videoda 3–4 yerde. Sağ etiket kutusunun durduğu 20 saniyelere
denk getirilmez. Süre, abone çağrısının söylendiği cümleye uyarlanır.

### 4.8 TAM KOREOGRAFİ

Hiçbir öğe bir diğeriyle aynı anda durmaz. Hepsi sırayla girip çıkar.

#### HOOK

```
Amazon linkleri (hook+2 sn → hook sonu−2 sn)
   ↓ çıkar
Abone ol animasyonu (~5,5 sn)
   ↓ çıkar
PART 05 başlar
```

#### PART 04 ve PART 02 — uzun sıra

Amazon ve abone birer part atlanarak gelir: hook → 04 → 02 → final.
Böylece çağrılar videoya eşit aralıkla dağılır.


Bu iki partta dört öğe arka arkaya geçer:

```
Sol alt başlık          (part başında girer)
   ↓ çıkar
Sağ teknik etiket       (15. saniyede, 20 sn durur)
   ↓ çıkar
Amazon linkleri         (5–7 sn)
   ↓ çıkar
Abone ol animasyonu     (~5,5 sn)
   ↓ çıkar
Sol alt başlık geri gelir → part sonuna kadar kalır
```

#### PART 05, PART 03, PART 01 — kısa sıra

```
Sol alt başlık
   ↓ çıkar
Sağ teknik etiket (20 sn)
   ↓ çıkar
Sol alt başlık geri gelir → part sonuna kadar kalır
```

#### FİNAL

```
Amazon linkleri
   ↓ çıkar
Abone ol animasyonu
   ↓ çıkar
DANKE, DASS IHR HIER SEID!   (veda cümlesiyle aynı anda)
```

#### Özet: hangi öğe nerede

| Öğe | Hook | 05 | 04 | 03 | 02 | 01 | Final |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| Sol alt başlık | — | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Sağ teknik etiket | — | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Amazon linkleri | ✓ | — | ✓ | — | ✓ | — | ✓ |
| Abone ol | ✓ | — | ✓ | — | ✓ | — | ✓ |
| Teşekkür | — | — | — | — | — | — | ✓ |

Abone ol toplam **dört kez**: hook, PART 05, PART 03, final.
Amazon linkleri toplam **dört kez**: hook, PART 05, PART 03, final.

Aralarda ~0,5 sn boşluk bırakılır — biri çıkarken öteki girmez.
Sol alt başlık ikinci kez gelirken daha sakin ve hızlı belirir,
ilk girişindeki animasyonu tekrarlamaz.

### 4.9 Çakışma kuralı

Sol başlık ile sağ etiket **aynı anda durmaz**:

```
başlık → çıkar → (boşluk) → sağ etiket (20 sn) → çıkar → (boşluk) → başlık döner
```

Aralarında ~0,5 sn boş an. Başlık ikinci gelişinde aynı animasyonla
girmez — daha hızlı ve sakin belirir.

---

## 5. HAREKET SİSTEMİ

İlke: **ekranda hiçbir an donuk durmaz, ama hareketi ürün yapmaz —
kamera ve animasyon yapar.** Yapay zekâ videosunda hareket arttıkça ürün
bozuluyor.

Dört katman, en güvenliden en riskliye:

1. **Kamera hareketi** (Remotion) — yakınlaşma, uzaklaşma, kaydırma.
   İşin büyük kısmı burada.
2. **Grafik animasyon** (Remotion) — yazılar, rakamlar, vurgu halkaları.
3. **Derinlik ayrımı** — özne arka plandan kesilir, ikisi farklı hızda
   hareket eder. `rembg` ile kesim, arka plandaki özne maskeyle silinir
   (yoksa ikileşme olur).
4. **Yapay zekâ videosu** — sadece gerçek fiziksel hareket gerekirse.

Kamera yönü her planda değişir; üst üste aynı yöne gidilmez.

Hareket bulanıklığı: 100 fps render edilip her 4 kare ortalanarak 25 fps'e
indirilir. Gerçek kameranın yaptığı iş.

### Giriş klipleri (hook + imza)

- **İki video klibi**, her biri **8 sn** (Flow veya Grok bu uzunlukta üretir)
- İkisi 16 sn eder; hook + imza ~17 sn olduğu için aradaki 1–2 sn
  fark hafif yavaşlatmayla kapatılır
- İmza cümlesi de aynı klipler üstünde geçer, kendi görseli yok
- Yüksek prodüksiyon, sinematik, sürreal serbest
- **Adam burada var** (diğer kliplerde yok)
- Düşük hareket promptu: eller kadraja az girsin

---

## 6. GÖRSEL ÜRETİMİ

Flow, model **Nano Banana 2.1**, 16:9.
Referans kişi + referans ürün verilerek tutarlılık sağlanır.

### Prompt şablonu

```
PROMPT <n> · IMAGE · <başlangıç>–<bitiş> sec
(Audio: "<ait olduğu Almanca cümle>")
Ultrarealistic: 16:9, 8K, photorealistic, real photo quality.
Camera: 35 mm, eye-level, <açı>.
Location: <mekân>
Person: Reference male, full body, <duruş>; mouth closed, not speaking. <ifade>. <eylem>
Product-Action: The <ürün> from the reference image (<ayrıntılı tarif>; no text on it).
    Realistic size, not exaggerated. <durum>
Text: No text, letters, or numbers in the image.
Lighting: <ışık>
Movement (editor): Slow zoom in / Slow zoom out / Slow pan from right to left.
Keywords: <Almanca anahtar kelimeler>
```

Plan süresi ~5 saniye. 19:30 video ≈ 230 görsel.

**Hesap:** `premiumanalysee@gmail.com` (PRO)

**Maliyet:** Flow'da görsel üretimi **0 kredi** — yani 230 görsel ücretsiz.
Kredi yalnızca videoda harcanıyor.

**Video ayarı:** `Omni 1.1 Flash` · 8 sn · 720p · tek sonuç = **12 kredi**
(Omni 1.2 Flash aynı ayarda 24 kredi yiyor, 1.1 kullanılacak.)

Video başına üç klip gerekiyor — iki hook klibi + gerekirse ek —
yani ~24-36 kredi.

---

## 7. SES

### Seslendirme

ElevenLabs, model `eleven_v4`, ses `q8tZEqg0vq1IqkHefZZF` (professional klon).
Araç: `seslendirme.py`. Anahtar `.env` içinde.

Metin ~21.000 karakter → 3 parçaya bölünür, `previous_text`/`next_text`
ile süreklilik korunur, tek dosyada birleştirilir.

Etiketler (`[chuckles]`, `[thoughtful]`, `[short pause]`) korunur —
model bunları sesli okumuyor, doğru yorumluyor.

Tek bölüm yeniden üretilebilir: `--bolum "PRODUCT 3"`.

### Müzik

Gemini'de ücretsiz üretiliyor, ~2 dakika. Dikişsiz döngüye alınır.
İki–üç farklı parça üretilirse partlara dağıtılır, monotonluk kırılır.
Konuşma altında otomatik kısılır.

**Intro'da ayrı müzik yoktur.** Videoda zaten çalan müzik yatağı intro
boyunca yükselir, sonra final için geri iner. Böylece ses kesintisiz akar.

#### Müziğin yükseldiği yerler

Kural 18 zaten her part geçişine **4 saniye** ayırıyor (logo 4 sn +
altı geçiş × 4 sn = ~28 sn). Müzik o boşluklarda yükselir:

| Yer | Süre |
|---|---|
| Part geçişleri (6 adet) | 4 sn |
| Intro (finalden önce) | 4 sn |
| Vurucu cümleden sonraki askı | ~1 sn |

**Konuşmanın ortasında ses kısılmaz.** Kelime kaybolur, izleyici bir şey
kaçırdığını hisseder. Müziğin yükseleceği boşluğu **metin bırakır** —
bu bir kurgu kararı değil, yazım kararıdır. Script yazarken duraklamalar
işaretlenir, seslendirmede noktalamayla verilir, kurguda müzik oraya açılır.

- Konuşma altında: kısık seviye (ducking)
- Intro'nun 4 saniyesi: konuşma olmadığı için tam seviyeye çıkar
- Yükseliş ve iniş yumuşak rampa, ani değil
- Müziğin tepe anı, intro'nun doruk karesine denk getirilir

Flow'un ürettiği klibin kendi sesi kullanılmaz, atılır.

> Ticari kullanım hakkı kontrol edilmedi.

### Efektler

FFmpeg ile sentezlenir, lisans sorunu olmaz.
Seslendirmenin 17–20 dB altında tutulur.

---

## 8. KURULU ARAÇLAR

| Araç | Ne yapar |
|---|---|
| `altyazi.py` | Whisper ile seslendirmeden zaman damgalı altyazı |
| `metin_kontrol.py` | Script'i kontrol listesine göre ölçer |
| `seslendirme.py` | ElevenLabs seslendirme |
| `gecisli_birlestir.ps1` | Videoyu parçalayıp geçişle birleştirir |
| `animasyon/` | Remotion — derinlik, kamera, yazı animasyonları |
| FFmpeg 9.0.2 | Kesme, birleştirme, renk, ses, hareket bulanıklığı |
| `rembg` | Özne/arka plan ayırma |
| `yt-dlp` | Referans video indirme |

GPU hızlandırma açık (NVIDIA 621.24, GTX 1650).

---

## 9. DURUM

### Hazır olanlar

| Parça | Dosya |
|---|---|
| Seslendirme | `seslendirme.py` |
| Metin kontrolü | `metin_kontrol.py` |
| Altyazı / zamanlama | `altyazi.py` |
| Derinlik + kamera + yazı | `animasyon/src/Sahne.tsx` |
| Anlatım animasyonları | `animasyon/src/Vurgular.tsx` |
| Abone animasyonu | `animasyon/src/AboneOl.tsx` |
| Işık şeridi (özel anlar) | `animasyon/src/IsikSerit.tsx` |
| Geçişli birleştirme | `gecisli_birlestir.ps1` |
| Logo | `logo.png`, `logo_kose.png` |

| Part başlığı, teknik etiket, alt bant | `animasyon/src/Katmanlar.tsx` |

### Bende yapılacaklar

- Intro'nun gösterişli sürümü
- Animasyon kütüphanesinin ürüne göre genişletilmesi
- **Montaj hattı** — metin, ses, görsel ve animasyonları alıp tam
  videoyu çıkaran zincir. Parçalar hazır, birleştirme kaldı.

## 10. AÇIK KONULAR

- [ ] Abone animasyonu: hazır dosya mı, üretilecek mi
- [x] ~~Logo dosyası~~ — geldi, `logo.png`
- [ ] Intro üretimi (4 sn, Flow'da, finalden önce) — konsept seçimi bekliyor
- [ ] Köşe rozetinin kesin boyutu ve saydamlığı (ilk videoda ayarlanacak)
- [ ] `VERGISS NICHT, DAS VIDEO ZU LIKEN` düzeltmesi onayı
- [ ] Flow'da görsel başına kredi maliyeti
- [ ] Grok video API bağlantısı (giriş klipleri için)
- [ ] Müziğin ticari kullanım hakkı
- [ ] ElevenLabs anahtarının değiştirilmesi (sohbete yazıldı)
- [ ] Bir sonraki videonun konusu
