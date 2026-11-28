# 10 Steckdose — Animasyon planı

Sıra hat/iskelet.py'den gelir (resim → Flow → tam ekran animasyon; resim içi: yazı → özel → eğik → yazı → boş).
Bu dosya yalnız VİDEOYA ÖZEL animasyonları ve eğik panel içeriklerini planlar. Bileşen: `animasyon/src/Steckdose.tsx` (yazılacak).

## Videoya özel animasyonlar (konuyu çizen)

| Bileşen | Ne çizer | Nerede (söz) |
|---|---|---|
| `wattgrenze` | Steckdose sınırı çubuğu, üstüne cihazın Watt'ı biner; sığarsa yeşil, aşarsa kırmızı ve "AUS" | p05 "Reichen zweitausendfünfhundert Watt" · p05 "Bei einem Gerät mit dreitausend Watt" · final "Shelly: zweitausendfünfhundert" |
| `standbyluecke` | 0–3 W aralığı karanlık "görünmez bölge", içinde yanan küçük standby lambaları; sayaç 26 → 130 kWh/Jahr | p04 "erst angezeigt, wenn er über drei Wattstunden" · p01 "kommt im Jahr auf etwa sechsundzwanzig" |
| `appzaehler` | Telefonda uygulama karoları tek tek eklenir, sayaç 1 → 4 | p05 "App Nummer eins" · p04 "App Nummer zwei" · p03 "wieder Smart Life" · p01 "App Nummer vier" · final "vier Apps für fünf Steckdosen" |
| `doppeldose` | Çift prizin önden çizimi, iki fiş yan yana; 4,4 cm sığar / 5,1 cm çakışır | p03 "zwei verschiedene Maße" · p03 "Moment, in der Tabelle steht fünf Komma eins" |
| `ampererechnung` | A × 230 V = W sayan hesap: 16 × 230 = 3.680 (≠ 4.000) · 7,5 × 230 ≈ 1.725 | p02 "sechzehn Ampere mal zweihundertdreißig Volt" · p01 "Sieben Komma fünf Ampere bei zweihundertdreißig" |
| `typenschild` | Cihazın alt yüzündeki etiket, büyüteçle "2000 W" satırı, yanına priz sınırı | final "Die Antwort steht auf dem Typenschild" |

## Eğik veri paneli içerikleri

- p05: `BELASTBARKEIT|SHELLY:2500:W:*;ANTELA:3680:W;EIGHTREE:3680:W`
- p04: `KÄUFE IM LETZTEN MONAT|ANTELA:4000:+:*;SONOFF:2000:+;EIGHTREE:500:+`
- p03: `BEWERTUNGEN|ANTELA:17232:;TAPO:16855:;EIGHTREE:9581::*`
- p02: `TABELLE VS. RECHNUNG|TABELLE:4000:W;16 A × 230 V:3680:W:*`
- p01: `STROMBELASTBARKEIT|TEXT:16:A:*;TABELLE:7,5:A`
- final: `GRENZE PRO STECKDOSE|SHELLY:2500:W;ANTELA:3680:W;EIGHTREE:3680:W;SONOFF:3680:W;TAPO:3680:W:*`

## Tam ekran animasyonlar (iskelet sırası, içerik promptlar/icerik.py)

Amazon kartı + büyüteç → ürün sahnesi → ikili panel → Amazon akışı (yan/çapraz) → ürün sayfası. Amazon resimleri: `urunsahne/amz_partNN_k.png`. Ürün sayfası alıntıları:
- p05 "Eigenverbrauch < 1 W" · p04 "erst ab 3 Wh" ve "nicht zertifiziert" · p03 "4,4 × 4,4 cm / 5,1 × 5,2 cm" · p02 "4000 W" · p01 "7,5 A".

İçerik (`icerik.py`) Whisper kelime zamanları gelince yazılır; koordinatlar resme bakılarak verilir.
