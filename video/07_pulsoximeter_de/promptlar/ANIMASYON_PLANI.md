# 07 Pulsoximeter — ANİMASYON PLANI

Bileşenler: `animasyon/src/Pulsox.tsx` (HUD ana tarz, sırayla cam). Demo:
`ornek/animasyonlar.mp4` (ilk 5), `ornek/animasyonlar2.mp4` (metne özel 7).

**Videonun omurgası:** *Fehlerliste* (hata listesi). Her ürün sayfasındaki
bir veri hatası listeye eklenir; finalde dört kaydın hepsi gelir.

## Bu videoya özel animasyonlar

| Tip | Ne çiziyor | Türkçesi |
|---|---|---|
| `fehlerliste` | 4 satırlık liste; yeni kayıt yazılır, üstü kırmızı çizilir | 1 METER = 1 metre · 0,15 g · 20 SEK. = 20 saniye pil ömrü · 4 × AAA = 4 pil |
| `helligkeit` | 10 kademe yanar, ekrandaki "98" kademeye göre parlar | parlaklık kademeleri |
| `drehen` | Cihaz döner, rakamlar hep dik kalır | ekran 6 yöne / 90° döner |
| `rang` | Amazon sırası; "bei uns" (bizde) karşılaştırması ya da sıra titrer + yıldız sabit | Momentaufnahme = anlık görüntü |
| `unruhe` | Düzgün nabız dalgası titrer, değer "--" olur, ⚠ yanıp söner | Bitte nochmal messen = lütfen tekrar ölçün |
| `garantie` | Yıl çubukları; 0 = KEINE (yok) | Gewährleistung = yasal garanti |
| `bewertung` | Sayaç yuvarlak sayıya gelir, sonra "EXAKT" (tam) değere tıklar; yıldızlar dolar | yorum sayısı |
| `spo2` | 80-100 halka gösterge, renk bölgeleri | oksijen doygunluğu |
| `pulswelle` | Akan nabız dalgası + atan kalp | nabız |
| `perfusion` | PI çubuğu, "SCHWACH" (zayıf) bölgesi | perfüzyon indeksi |
| `toleranz` | Gerçek değer + ± bant; ikinci kesikli bant "ANDERE ±2" | hata payı |
| `messdauer` | Halka geri sayım → ✓ | ölçüm süresi / otomatik kapanma |

## Hangi partta, hangi sözde

`K` = ürün videosu planı, `S` = ürün sahnesi (dekupe ürün), `R` = resim.

### Hook
| Slot | Söz | Animasyon |
|---|---|---|
| 2 R | „ausgerechnet die Nummer eins" (tam da bir numara) | `rang` #1 AMAZON-BESTSELLER |

### part05 — Braun
| Slot | Söz | Animasyon |
|---|---|---|
| 3 K | „trotzdem auf Platz drei" (yine de 3. sırada) | `rang` #3 |
| 5 R | „dreht sich in sechs Richtungen" (6 yöne döner) | `drehen` 6 |
| 6 K | „acht Sekunden lang nichts" (8 sn bir şey olmazsa) | `messdauer` 8 → AUTOMATISCH AUS (kendi kapanır) |
| 9 K | „Hier gibt's nur einen" (burada tek düğme var) | `spo2` 97 |
| 12 K | „ein Meter" (bir metre) | `fehlerliste` 1. kayıt |
| 13 R | „Knapp neunzehntausend … achtzehntausendsiebenhundert" | `bewertung` 19.000 → EXAKT 18.729, 4,4 ★ |
| 18 K | „dein Kandidat" (senin adayın) | `pulswelle` 72 |

### part04 — Medisana
| Slot | Söz | Animasyon |
|---|---|---|
| 2 R | „Zehn" (on) | `helligkeit` 10 kademe |
| 4 R | „plus minus null Komma fünf" (±0,5) | `toleranz` ±0,5 + kesikli ±2 (DİĞERLERİ) |
| 9 K | „als Balken oder als Welle" (çubuk ya da dalga) | `pulswelle` |
| 10 R | „acht Sekunden kein Messwert" (8 sn değer yoksa) | `messdauer` 8 |
| 15 K | „null Komma eins fünf Gramm" (0,15 gram) | `fehlerliste` 2. kayıt |
| 18 K | „üblichen plus minus zwei" (bilinen ±2) | `toleranz` ±2: gerçek 94 → ekranda 92-96 |
| 19 R | „Garantie steht schlicht keine" (garanti: yok) | `garantie` KEINE / yasal 2 yıl |
| 21 K | „zehntausenddreihundert Bewertungen" (10.300 yorum) | `bewertung` 10.300, 4,6 ★ |

### part03 — Pulox
| Slot | Söz | Animasyon |
|---|---|---|
| 2 R | „exakt achtundzwanzigtausendvierhundertelf" (tam 28.411) | `bewertung` 28.400 → EXAKT 28.411 |
| 4 R | „Perfusionsindex, kurz P I" | `spo2` 98 |
| 5 R | „wie gut der Finger durchblutet ist" (parmak ne kadar kanlanıyor) | `perfusion` PI 1,5 |
| 7 R | „neunzig Grad" (90 derece) | `drehen` 90° |
| 9 K | „zwei Jahre Garantie" (2 yıl garanti) | `garantie` 2 J. |
| 16 R | „Platz vier" (4. sıra) | `rang` #4 |

### part02 — Beurer PO 45
| Slot | Söz | Animasyon |
|---|---|---|
| 2 R | „Bei uns auf Platz zwei" (bizde 2. sırada) | `rang` AMAZON #1 → BEI UNS #2 |
| 9 K | „dem man besser nicht traut" (güvenilmeyecek değer) | `unruhe` ⚠ |
| 10 R | „P I wie beim Pulox" (Pulox'taki gibi PI) | `perfusion` 2,4 |
| 12 S | „grafische Pulsanzeige" (grafik nabız göstergesi) | `pulswelle` 70 |
| 15 K | „Zehntausenddreihundertvierzig Bewertungen" | `bewertung` 10.340, 4,6 ★ |
| 18 K | „Eintrag Nummer drei" (3. kayıt) | `fehlerliste` 3. kayıt: 20 SEK. |

### part01 — Beurer PO 30
| Slot | Söz | Animasyon |
|---|---|---|
| 3 K | „Es misst Sättigung und Puls" (doygunluk ve nabız ölçer) | `spo2` 97 |
| 6 K | „vier mal A A A" (4 × AAA) | `fehlerliste` 4. kayıt |
| 10 R | „Laut Seite fünf Jahre" (sayfaya göre 5 yıl) | `garantie` PO 30: 5 J. / PO 45: 2 J. |
| 14 R | „Momentaufnahme" (anlık görüntü) | `rang` titrer #1… / 4,7 ★ sabit |
| 17 R | „Vierundzwanzigtausendfünfhundert Bewertungen" | `bewertung` 24.500, 4,7 ★ |

### final
| Slot | Söz | Animasyon |
|---|---|---|
| 6 S | „Fehlerliste hat am Ende vier Einträge" (4 kayıt) | `fehlerliste` hepsi sırayla |

## Ürün videosu planları boş kalmaz

Braun, Beurer PO 30 ve PO 45 videolarında beyaz zeminde yalnız ürün dönüyor.
Hiçbir `K` planı boş değil: animasyonu olmayan K planına yazı konur
(ör. part05/15 „NICHTS ZU ERKLÄREN" = açıklamaya gerek yok). Hat buna göre
değişti (`plan_kur`, `ritim`): K planı yazı/animasyonunu korur, boşsa
doldurulur.

Her slotun sahnesi ve ekran yazısı `promptlar/<bölüm>.txt` dosyalarında,
yazıların Türkçesi `YAZILAR_TR.md` dosyasında.
