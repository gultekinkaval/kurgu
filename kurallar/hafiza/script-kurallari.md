---
name: script-kurallari
description: "Script yazmadan önce okunacak üç kural dosyası ve sıra — önce 4 hook, kullanıcı seçmeden script yok"
metadata:
  node_type: memory
  type: project
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-25T19:04:26.523Z
---

Script yazmaya başlamadan ÖNCE şu üç dosya okunur
(C:\Users\MSİ\Desktop\kurgu\):

- `SCRIPT KURALLARI (YAZMADAN ÖNCE OKU).rtf` — 37 madde, yapı/ton/TTS
- `— METİN KONTROL LİSTESİ.docx` — 38 madde, teslimden SONRA uygulanır
- `SARTNAME.md`

**Sıra (1. kural):** önce 4 hook verilir, kullanıcı seçer, ondan sonra
script yazılır. Hook seçilmeden script yazmak yasak. Ürünler önce
Amazon.de'de doğrulanır (28. kural, ASIN kontrolü).

**İNTRO YERLEŞİMİ (kural dosyasındaki "LOGO (4 sn)" budur; ayrı bir
logo kartı YOK):**
- Auslese: HOOK → İMZA → PART 05 → 04 → 03 → 02 → 01 → **İNTRO** →
  FİNAL. İntro yalnız finalden önce girer.
- Premium Tech: HOOK → **İNTRO** → PART 05 → … → 01 → **İNTRO** →
  FİNAL. İntro İKİ kez girer: hook'tan sonra ve finalden önce.

İmza cümlesi yalnız Auslese'de, birebir sabit: "Wir loben nicht blind,
wir übertreiben nicht — fünf Produkte, wir zeigen sie sofort."
**Premium Tech'te imza cümlesi YOK.**

**Bu iki fark dışında Premium Tech'te HER ŞEY Auslese ile aynı**,
sadece dili İngilizce: part başlığı "05 | Ürün Adı — ROL" (ROL
İngilizce ALL CAPS), altbantlar İngilizce karşılıkları, abone çağrısı
PART 05 ortasında sayı vermeden, üç katmanlı merak döngüsü, part
açılışları ürün adıyla, sahte deneyim yasak, rakam yok, fiyat
ilişkiyle, kendini düzeltme 2-3 kez, espri partta en fazla 1.

**Seslendirme kullanıcının işi.** Claude TTS çalıştırmaz. Premium Tech
MiniMax ile seslendiriliyor. Akış: Claude script yazar → kullanıcı
seslendirir ve mp3'ü verir → Claude zamanla (Whisper) + plan + render
→ bölüm bölüm `_tam.mp4` teslim eder.

**İngilizce hız ÖLÇÜLDÜ (2026-11-18, MiniMax speech-2.8-hd / Calm
Woman, heated jackets scripti): 158,8 kelime/dakika.** Tahmin 175-185
idi, yanlıştı — gerçek hız ondan belirgin düşük. Bölüm bölüm 145-182
arası oynuyor (hook en yavaş, final en hızlı).
Sonuç: 3.221 kelime → 20:25 çıktı, 19:45 tavanının 40 saniye üstünde.
**19:00–19:45 bandı İngilizcede 3.000–3.115 kelime demek** (2 intro
klibi için 8 saniye düşülerek). Kullanıcının verdiği 3.200–3.400
bandı İngilizcede 20+ dakika üretiyor.

**Birleştirme artık kullanıcının işi.** Claude parçaları render edip
teslim eder (bölüm bölüm `_tam.mp4`); partları/intro'yu birleştirme,
geçişler ve son montaj kullanıcıda. Claude'un birleştirmesi çok uzun
sürüyordu.

**Uzunluk artık SÜREYLE ölçülüyor (kullanıcı 2026-11-18'de böyle
kararlaştırdı): en az 19:00, en fazla 19:45 — iki kanalda da.**
Kelime sayısı bunun türevi, sabit sayı değil.
- **GÜNCEL (2026-11-25, kullanıcı):** Rohrspirale videosu 3.150 kelime → 17,5 dk çıktı (≈180 kelime/dk, şimdiki ses). Kullanıcı 08 Starthilfe'yi bilerek 3.544 kelimeye uzattı (≈19,7 dk). 163 kelime/dk eski; uzunluk uyarısını eski hıza göre verme, gerçek süreyi ses dosyasından ölç.
- Almanca (ESKİ): ölçülen 163 kelime/dk (kurgu dahil) → 3.100–3.220 kelime.
  Mevcut part dağılımı bu bandın içinde, değişmiyor: hook+imza 50-60,
  PART 05 505, PART 04-01 595'er, FİNAL 260.
- İngilizce (Premium Tech): ÖLÇÜLDÜ, 158,8 kelime/dk → **3.000–3.115
  kelime**. Part dağılımı: hook 50, PART 05 480, PART 04-01 565'er,
  FİNAL 240 civarı.

Metinde rakam yok, hepsi yazıyla.
Sahte deneyim yasak ("ich habe getestet", "bei mir zu Hause").

**Kontrol listesinde iki çelişki var, düzeltilmedi:**
18. madde uzunluğu 2.970–3.300 derken 35. madde 3.150–3.230 diyor;
ayrıca G bölümünde madde numaraları çakışıyor (36 → 35 → 36 → 38).
Dar olan bandı (3.150–3.230) esas aldım.

Kontrol listesi "göz kararı geçersiz, bash/python ile SAYILIR" diyor —
sayılabilir her madde ölçülüp kısa tablo halinde raporlanacak.

İlgili: [[kanal-kazanan-konu]], [[donma-olcumu]]
