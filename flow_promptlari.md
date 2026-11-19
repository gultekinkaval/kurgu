# FLOW PROMPT ARŞİVİ

Eski Flow hesabındaki projelerden çıkarıldı (14 Kasım 2026).
Hesap değişmeden önce kaydedildi.

---

## ŞABLONUN İKİ SÜRÜMÜ

Promptlar zaman içinde gelişmiş. İki ayrı sürüm var.

### Sürüm 1 — yazısız görsel (eski)

```
PROMPT <n> · IMAGE · <baş>–<bit> sec
(Audio: "<ait olduğu Almanca cümle>")
Ultrarealistic: 16:9, 8K, photorealistic, real photo quality.
Camera: <odak> mm, <yükseklik>, <açı>.
Location/Setting: <mekân, nesneler, arka plan>
Person: Reference male, full body, <duruş>; mouth closed, not speaking.
    <ifade>. <elinde ne var, ne yapıyor>
Product-Action: The <ürün> from the reference image (<renk ve parça tarifi>;
    no text on it). Realistic size, not exaggerated; <konum>
Text: No text, letters, or numbers in the image.
Lighting: <ışık>
Movement (editor): Slow zoom in / Slow zoom out / Slow pan left-right /
    Slow pan right-left / Slow pan bottom-top
Keywords: <Almanca anahtar kelimeler>
```

### Sürüm 2 — yazı görselin içinde (ARTIK KULLANILMIYOR)

> **Karar:** Bu yöntem bırakıldı. Yazılar görsele gömülmeyecek,
> kurguda hareketli olarak eklenecek. Aşağıdaki kayıt yalnızca
> fikir arşivi — özellikle "ışık bağı" düşüncesi animasyonlu
> olarak sürdürülecek.

Aynı şablon, ama `Text: No text...` yerine:

```
Surreal (TOP RIGHT): «<ALMANCA YAZI>»
    <Üründen yükselen ışık betimlemesi>, turning into pastel blue at the top
    to form the text. Pastel light blue, with sparkling white edges,
    approximately a quarter of the frame width.
    There is an uninterrupted light connection between <ürün parçası> and the text.
```

**Bu en önemli fark.** Sahne yazıları kurguda eklenmiyor, görselin içinde
üretiliyor. Yazıyla ürün arasında kesintisiz bir ışık bağı kuruluyor —
yazı havada duran bir katman değil, sahneden doğan bir şey gibi görünüyor.

Örnekler:

| Yazı | Işık bağı |
|---|---|
| «IDEAL FÜR OFENHOLZ» | Masadaki odundan yükselen turuncu ışık yukarıda maviye dönüyor |
| «50+ IM MONAT» | Tel kafesin üstünden sırayla yükselen küçük yıldızlar yazıyı diziyor |
| "AKKU GESTRICHEN" | Motor kapağında ışıktan pil simgesi, içinden geçen çizgi uzayıp yazıya dönüşüyor |

Bazı promptlarda ayrıca kadraj boşluğu isteniyor:

```
The upper right part of the frame is kept plain and empty (sky).
```

Bu, yazının oturacağı yeri baştan boş bırakmak için. Sağ etiket kutusu
kullanılacak sahnelerde de aynı yöntem işe yarar.

---

## SAHNE FİKİRLERİ ENVANTERİ

Eski projelerden toplanan mekânlar, aksesuarlar ve ifadeler.
Yeni videolarda tekrar kullanılabilir.

### Mekânlar

Atölye · garaj · alet kulübesi · ahşap odunluk · çiftlikte üstü kapalı
odun deposu · orman kenarında odun istifi · çakıllı bahçe yolu · bahçe
kulübesi önü · beton avlu, eski ahır · karlı kış avlusu · evin arka kapısı
(camın ardında yanan soba) · cam kış bahçesi · camlı veranda · oturma odası
(akşam, lamba) · mutfak masası (akşam) · piknik masası, bahçe · evin dış
duvarı (dış priz, duvar lambası) · eğimli çayır · kitaplıklı oda

### Aksesuarlar ve eylemler

Elinde iş eldiveni · kahve fincanı · tablet (ekranda yalnız yıldız
simgeleri) · boş kâğıt ve kalem · açık cüzdan · iki fiyat etiketi kartı
(biri belirgin büyük) · hava dolu tekerlek ve dolgu lastik (karşılaştırma)
· turuncu uzatma kablosu makarası · yarım metrelik kalın odun · kısa
odunla dolu sepet · kalın kalemle kâğıda çizili pil simgesini çizip
karalama · makinenin fişini prize takmadan önce eline alıp bakma

### İfadeler

Kararlı · meraklı, nasıl çalıştığını anlamaya çalışan · memnun, sıcak
gülümseme · ikna olmuş, hafif baş sallayan · kararsız, dudak büzülmüş ·
şaşkın ve eğlenmiş, bir kaş kalkık · temkinli, kaygılı, kaşlar çatık ·
kaşlar kalkık, hafif yüzünü buruşturmuş · huzurlu, uzun vadeli düşünen ·
kollarını göğsünde kavuşturmuş, hafif gülümseyen

### Kamera

`35 mm` ve `50 mm` kullanılmış. Açılar: eye-level, low angle, front view,
side view, three-quarter, semi-profile, frontal.

Hareket: slow zoom in · slow zoom out · slow pan left-to-right ·
slow pan right-to-left · slow pan bottom-to-top

### Ürün tarifi kalıbı

Her promptta ürün aynı ayrıntıyla tarif ediliyor — renk, her parçanın
rengi, boyut kıyası. Örnek:

> blue body, black vertical column, black wedge on top, blue wire log
> holding arms, black sheet metal holding wings, black table on the left,
> silver-black motor, yellow-red switch, blue base frame, wheels with grey
> rims; no text on it. Realistic size, not exaggerated; the top of the
> column is close to the man's shoulder height.

Farklı ürünlerde renk değişiyor (mavi, sarı) ama kalıp aynı kalıyor.
Yeni üründe bu tarifi bir kez yazıp her promptta tekrarlamak gerekiyor —
tutarlılık buradan geliyor.

---

## NOT

Eski hesapta 21 proje vardı. Her proje bir çalışma oturumu; içinde o
oturumda üretilen 3–6 görsel ve promptları duruyor. Promptlar sıra
numarasıyla ve saniye aralığıyla etiketli (örn. `PROMPT 17 · IMAGE ·
150–155 sec`), yani hangi görselin videoda nereye oturduğu baştan belli.

Tamamını tek tek çekmek yerine şablonun iki sürümü, sahne fikirleri ve
yöntem buraya özetlendi. Asıl değer burada — tek tek promptlar yeni
ürünlerde zaten yeniden yazılacak.
