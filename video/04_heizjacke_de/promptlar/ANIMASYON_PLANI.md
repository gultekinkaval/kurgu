# Animasyon planı — 04_heizjacke_de

Videonun ana fikri: **hangisi daha uzun dayanır ve kalan şarjı hangisi gösterir?**
Bu videoya özel beş animasyon yazıldı (`animasyon/src/Heiz.tsx`). Konuyu kendileri çiziyorlar, bir yeri işaret etmiyorlar:

| Kod | Ne gösterir |
|---|---|
| `akku` | Dört çubuklu batarya ekranı dolar, sonra bir çubuk söner (kalan şarj göstergesi) |
| `laufzeit` | Düşük / orta / yüksek kademe süre çubukları, saat sayarak gelir; bilinmeyen kademe kırmızı "?" |
| `thermo` | Termometre üç kademede dolar, en yüksek dereceyi gösterir |
| `zonen` | Mont silüetinde ısıtma bölgeleri sırayla yanar; kollar yoksa çarpı ile işaretlenir |
| `mah` | "mAh × V = ? Wh" denklemi; aynı mAh, farklı volt (mAh tuzağı) |

Eski grafiklerden yalnız sayan çubuk (`cubuk`) ve karşılaştırma (`karsilastirma`) kaldı; o planlarda yazı yerine grafik çıkar.

## Nerede, hangi sözde

| Bölüm | Slot | Animasyon | Ekrandaki (DE) | Türkçe |
|---|---|---|---|---|
| part05 Mincoo | 2 | karşılaştırma | MINCOO 978 / ANDERE VIER 455 | Mincoo 978 / diğer dördü 455 değerlendirme |
| | 5 | akku | RESTANZEIGE · NUR EINE VON FÜNF | kalan şarj göstergesi · beşinden sadece biri |
| | 7 | çubuk | 950 g · DIE LEICHTESTE | 950 g · en hafifi |
| | 11 | zonen | 5 ZONEN · ARME: NEIN | 5 bölge · kollar: yok |
| | 14 | thermo | 40 / 50 / 60 °C · DREI STUFEN | üç kademe |
| | 21 | laufzeit | 8 / ? / ? · NUR „BIS ZU“ | sadece "en fazla 8 saat", kademe yok |
| part04 CHANGEOWN | 2 | çubuk | 3 STD. AUF VOLLER STUFE | tam kademede 3 saat |
| | 5 | çubuk | PLATZ 33 · HERRENJACKEN | erkek montlarında 33. sıra |
| | 7 | zonen | 15 ZONEN INKL. ARME | 15 bölge, kollar dahil |
| | 11 | thermo | 35 / 45 / 55 °C · DIE SANFTESTE | en yumuşak aralık |
| | 19 | mah | 10.000 mAh × 3,7 V / × 5 V · GLEICHE MAH? | aynı mAh mı? |
| | 30 | laufzeit | 10 / 6 / 3 · GANZ OFFEN | açıkça yazıyor |
| part03 OCQOCQ | 8 | zonen | 15 ZONEN INKL. ARME | 15 bölge, kollar dahil |
| | 11 | thermo | 45 / 55 / 65 °C · HÖCHSTWERT | en yüksek değer |
| | 16 | mah | 16.000 mAh × 7,4 V · MIT VOLTANGABE | volt bilgisi var |
| | 21 | laufzeit | 10 / 6 / 4 · LAUFZEIT | çalışma süresi |
| | 26 | çubuk | 4,4 STERNE · 90 BEWERTUNGEN | 4,4 yıldız, 90 değerlendirme |
| part02 Hecusma | 1 | çubuk | 4,8 STERNE · BESTE NOTE | en iyi puan |
| | 12 | zonen | 8 ZONEN · ARME: JA | 8 bölge, kollar var |
| | 16 | laufzeit | 9 / 6 / 4 · SAUBER AUFGESCHLÜSSELT | düzgün ayrılmış |
| | 19 | mah | 18.400 mAh × 12 V · 12 V ODER ZELLEN? | 12 V mu, hücreler mi? |
| | 27 | çubuk | 2,38 KG · MIT AKKU? | batarya dahil mi? |
| part01 Brimekey | 1 | karşılaştırma | BRIMEKEY 5 / HECUSMA 4 STD. AUF HOCH | yüksekte 5'e 4 saat |
| | 4 | akku | RESTANZEIGE · NUR BRIMEKEY | kalan şarj göstergesi · sadece Brimekey |
| | 6 | laufzeit | 10 / 8 / 5 · AM LÄNGSTEN | en uzun |
| | 13 | zonen | 6 GROSSE ZONEN · ARME: JA | 6 büyük bölge, kollar var |
| | 21 | thermo | 45 / 55 / 65 °C · BIS 65 °C | 65 °C'ye kadar |
| | 22 | karşılaştırma | BRIMEKEY 2,09 / MINCOO 0,95 KG | ağırlık |
| final | 5 | akku | RESTANZEIGE · NUMMER EINS | kalan şarj · bir numara |
| | 10 | mah | 10.000 mAh × 3,7 V / × 5 V · MAH-FALLE | mAh tuzağı |
| | 11 | laufzeit | 10 / 8 / 5 · BRIMEKEY | Brimekey'in süreleri |

Hook'ta animasyon yok: kural gereği orada 3 ayrı yazı var.

Panellerin konumu (6,20) geçici. Resimler gelince her karede adamın ters tarafına göre yeniden hesaplanacak (`vurgu_hedefle`). Paneller kadrajdan taşmayacak, sol üstteki rozete binmeyecek şekilde sınırlandı.
