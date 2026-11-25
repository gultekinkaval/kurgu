# 08 Starthilfe — videoya özel animasyonlar

Videonun tezi: **Ampere değil Hubraum (motor hacmi).** Sayfalar Ampere'yi
tutarsız veriyor (Strichliste = çentik listesi), Hubraum ise sabit bir
söz. Animasyonlar bu tezi çizer. Bileşen dosyası: `animasyon/src/Starthilfe.tsx`
(07'nin ince çizgi "cizgi" tarzı, sürekli hareketli, ürünü kapatmaz).

## Bileşenler

| Ad | Ne çizer | Parça biçimi |
|---|---|---|
| `strichliste` | Defter kâğıdında çentik listesi; yeni çentikler tek tek çizilir, toplam sayar (4 → 6 → 8 → 9 → 10) | `onceki|yeni|baslik` |
| `amperesalat` | Tek cihazın Ampere değerleri farklı kaynaklardan sırayla düşer (Titel / Text / Tabelle / Teilenummer), sonunda "?" | `deger1:kaynak1|deger2:kaynak2|…` |
| `hubraum` | Motor bloğu silüeti + litre çubuğu dolar; Benzin ve Diesel iki çizgi | `benzinL|dieselL|alt` |
| `ampvhub` | İki sütun: Ampere çubukları vahşi zıplar, Hubraum çubukları dar bantta kalır (final) | `ad:A:L;ad:A:L…` |
| `lumen` | Işık konisi; iki cihazın lümeni yan yana, "4×" | `lm1:ad1|lm2:ad2` |
| `ladestand` | Pil ikonu dolar, %75 çizgisi işaretli; altında takvim "alle 2–3 Monate" | `esik|alt` |
| `kaelte` | Termometre −30 °C'ye iner, pil ikonu kırağı tutar, kapasite "?" ile soluklaşır | `minC|alt` |
| `whrechnung` | mAh × 3,7 V = Wh hesap şeridi; tutarsa ✓ yeşil, tutmazsa ✗ kırmızı | `mAh|Wh|ad` |
| `gewicht` | Terazi: cihaz vs yarım litre şişe | `gram|kiyas|alt` |
| `kabel` | Cetvel üstünde kablo uzanır, 39 cm işareti; motor bölmesi silüeti | `cm|alt` |
| `zwoelfvolt` | 12 V soket → soğutucu kutu, akım ibresi 10 A sınırına kadar | `V|A|alt` |
| `fahrzeugschein` | Ruhsat kartı, P.1 alanı parlar, ccm → Liter dönüşümü | `ccm|alt` |
| (hazır) `bewertung`, `rang`, `garantie` | 07'den (Pulsox.tsx) yıldız, sıra, garanti | — |

## Part başına yerleşim (sözün geçtiği an)

**HOOK** (Flow + yazı)
- "Kabel suchen, zweites Auto" → yazı: KABEL? NACHBAR?
- "passt ins Handschuhfach" → yazı: IM HANDSCHUHFACH
- "größte Zahl … fast nie die wichtigste" → `amperesalat` kısa (10.000 A ? )

**PART 05 Sharmeal**
1. "Zehntausend … Achttausend … Sechstausend … Teilenummer" → `amperesalat` 10.000:Titel|8.000:Text|6.000:Tabelle|8000A:Teilenummer
2. "Strichliste … vier Striche" → `strichliste` 0|4
3. "vierhundert Lumen … viermal so hell wie Noco" → `lumen` 400:Sharmeal|100:Noco
4. "ab fünfundsiebzig Prozent … alle zwei bis drei Monate" → `ladestand` 75
5. "Benziner und Diesel bis zehn Liter" → `hubraum` 10|10
6. "vier Komma vier Sternen … Platz neunzehn" → `bewertung` / `rang`

**PART 04 Povasee**
1. "Betrieb ab minus dreißig Grad" → `kaelte` −30
2. "Benziner bis zehn Liter, Diesel bis acht" → `hubraum` 10|8
3. "fünftausend … siebentausend … wir sind bei sechs" → `amperesalat` 5.000:Titel|7.000:Tabelle → `strichliste` 4|2
4. "Vierundsiebzig Wattstunden … dreiundzwanzigtausendachthundert" → `whrechnung` 23800|74 (henüz "?" — çözüm part02'de)
5. "vier Komma sechs … Platz drei" → `rang` 3

**PART 03 Trekure**
1. "weniger als eine volle Halbliterflasche" → `gewicht` 423|500 ml
2. "Diesel mit sechseinhalb Litern" → `hubraum` 9|6,5
3. "Trekure siebentausend … Noco tausend … nur gut doppelt" → `ampvhub` iki satır (Trekure/Noco)
4. "zwei Jahre, ohne Wenn und Aber" → `garantie` 2
5. "Magnet … Motorhaube" → yazı (ürün videosunda mıknatıs görünürse)

**PART 02 Dino Kraftpaket**
1. "Sechshundert Ampere … vier Komma sieben" → `bewertung` 4,7
2. "nur etwa neununddreißig Zentimeter" → `kabel` 39
3. "Diesel bis sieben Komma fünf … Trekure sechseinhalb" → `hubraum` 8|7,5
4. "Achtzehntausend mal drei Komma sieben … sechsundsechzig Komma sechs" → `whrechnung` 18000|66,6 ✓, ardından Povasee ✗
5. "zwölf Volt Dauerausgang mit bis zu zehn Ampere" → `zwoelfvolt` 12|10

**PART 01 Noco**
1. "einhundertachtundzwanzigtausend … siebenmal so viele" → `bewertung` / sayaç
2. "nur einen einzigen Strich … bei zehn" → `strichliste` 9|1
3. "Benziner bis sechs Liter, Diesel bis drei" → `hubraum` 6|3
4. "rund ein Komma eins Kilo … das schwerste" → `gewicht` 1100
5. "ein Jahr begrenzte Garantie … Gewährleistung zwei Jahre" → `garantie` 1|2

**FINAL**
1. "Legen wir die Zahlen nebeneinander" → `ampvhub` beş cihaz (asıl animasyon, uzun)
2. "Fahrzeugschein, im Feld P eins" → `fahrzeugschein` ccm → L
3. "Strichliste … zehn … die beiden oben … zwei" → `strichliste` 10 (ilk ikisi vurgulu)
4. "alle zwei bis drei Monate nach" → `ladestand`

## Ürün videosu planları (boş kalmaz)

Beş ürünün de kendi tanıtım videosu var → part'larda Flow yok, hareketli
slotlar ürün videosundan. Beyaz/boş zeminde dönen ürün planlarının HER
birine yukarıdaki animasyonlardan biri ya da yazı konur; ürün videosu
küçülüp sağa kayar, panel solda (07 kuralı). Üreticinin kendi yazısı basılı
aralıklar kullanılmaz ya da üstüne bir şey konmaz.

## Hook

Hook'a Flow videosu (her zaman): beş cihaz birlikte, gece/kış otoparkı,
aksiyonlu, bölünmeden — `uret/hook_VIDEO.txt`.

## Part başı ürün adı (kullanıcı isteği)
Her partın ilk saniyelerinde, ürün adı söylendiği anda büyük sinematik ürün adı yazısı (Sharmeal / Povasee A30 / Trekure TK60 / Dino Kraftpaket / Noco Boost GB40), ~3 sn sonra sol alt başlığa devreder.
