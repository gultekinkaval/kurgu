---
name: her-partta-hepsi
description: KURAL — her partta bütün animasyon/geçiş çeşitleri karışık kullanılır; biri eklenince diğeri unutulmaz
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-27T22:22:37.737Z
---

KURAL (2026-11-28, 09 Jump Starter, kullanıcı defalarca söyledi, çok sinirlendi): HER PARTTA HEPSİ, KARIŞIK, her birinden biraz.
"Birini koyuyorsun birini unutuyorsun... hepsini kullanırsan aynı şeyleri daha az kullanmış olursun, çeşitlilik artar."

Her partta olması gerekenler:
1. **Ürün videosu** — olabildiğince çok (kullanıcı boşuna vermiyor); parçalar tekrar da kullanılabilir (komşu planda aynı parça olmasın). Seri reklam/başka model kısmı atılır.
2. **Yazılı ürün sahnesi** (dekupe ürün + üründen çıkan efekt + etiket) — 2-3 tane, fazlası değil.
3. **Büyüteçli Amazon kartı** (amazonkart) — 4-6 tane; mercek ürünün Amazon resmindeki iddiaya iner (hedefi resme çizip doğrula).
4. **Amazon galerisi 3B** (galeri) — 1-2 (part başı + "sıradaki ürün"); ≥3 resim.
5. **İki Amazon resmi 3B panel takası** (ikili) — 1 tane.
6. **Gerçek ürün sayfası** (dokuman) — 1-2.
7. Mevcut veri animasyonları (eğik panel, terazi, termometre vb.) + söze bağlı yazılar.
8. **Geçişler karışık**: yan akış (yapışık itme, her 4 planda bir) + 3B panel takası (Clore videosundaki gibi, 1,8 sn YAVAŞ, yansımalı) + büyüyerek giriş + küçülüp büyüme + yandan kayma + yumuşak.

Ek kurallar (2026-11-28, part03 "olmamış"):
- AYNI TÜR İKİ ŞEY ARKA ARKAYA GELMEZ (iki büyüteç, iki galeri, iki aynı geçiş); hepsi sırayla döner. Üç animasyonlu plan art arda da olmaz.
- 3B panel takası (büyüyüp küçülen) planlar arasında DEĞİL, Amazon resimlerinde (ikili) kullanılır.
- Yan akış (itme) 1,5 sn, eşit hızda — sonda yavaşlamaz.
- Ürün videosu parçaları 4→5 sn yavaşlatıldığı için uzun çekimler (ör. kontak çevirme) birkaç planda AYNI SAHNE gibi tekrar ediyor: aynı çekimi gösteren parçaları ele, yalnız farklı sahneleri kullan; tekrar kullanmak yerine yazılı ürün sahnesi koy.
- Belge (ürün sayfası) her partta en az 1.

Kurallar: üst sahne (galeri/kart/sayfa/ikili) planın SONUNA kadar kalır, altındaki ürün sahnesi kaldırılır (yoksa geçişte bir an görünür). Ani yakınlaşma (punch) yazı görünürken olmaz (yazıyı kadrajdan taşırıyor). Abone/alt bant üst sahnelere binmez.

Uygulama: `video/09_jump_starter_en/promptlar/ekle09.py` (EK sözlüğü, GIRIS döngüsü), `kur09.sh <bolum>`; bileşenler `animasyon/src/AmazonSahne.tsx`, `Dokuman3B.tsx`, Video.tsx `giris`.

**Why:** Kullanıcının amacı (kendi sözü): "hepsini kullanırsa tekrar az olur, resimle video yaptığımız belli olmaz, aksiyon olur, seyirci sıkılmaz." Kullanıcı demo09b'de bunları onayladı, sonra partlarda hep biri eksik kaldı; 2 saat boşa gitti.
**How to apply:** Part kurulumuna başlarken bu listeyi madde madde işaretle; render'dan önce karelerde her türün en az bir örneğini gör. İlgili: [[belgesel-tarzi-hedef]], [[urun-sahnesi-dolu]], [[videoya-ozel-animasyon]].
