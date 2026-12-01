---
name: vital-11-inhalator
description: "Vital 11 Inhalator — metin geldi, karışık tip liste (2 Kompressor + 3 Akku) kullanıcı onaylı; liste video/11_inhalator_de/urunler.md"
metadata:
  node_type: memory
  type: project
  originSessionId: fed43ce5-49f1-4556-8857-8ba0000e44f7
  modified: 2026-11-29T20:11:04.927Z
---

2026-11-29: Premium Vital 11. video Inhalator. İlk Kompressor listesini (Omron X101, Medisana IN 500, Beurer IH 26, Omron C28P, PARI BOY Pro) ben seçtim ama diğer Claude metni farklı ürünlerle yazdı: 05 Omron X101, 04 Beurer IH 57, 03 Medisana IN 500, 02 Beurer IH 49, 01 JOSSIS JM802. Tip karışık. Kullanıcıya [[tip-karistirma]] ihlali söylendi, "bu metinle devam" dedi. Tek hook geldi, 4 hook kuralı da atlandı ve kullanıcı bunu kabul etti.

**Why:** JOSSIS ve IH 49 Amazon bestseller 1-2; hikâyenin merakı "bilinmeyen marka önde". Kullanıcı kuralı bu video için bilerek esnetti; kural genel olarak geçerli kalıyor.
**How to apply:** Bu videoda tip kuralını tekrar gündeme getirme. Rakamlar 2026-11-29'da Amazon'da doğrulandı (urunler.md). Kurgu kurgu-hatti skill'iyle, Vital 8-12 dk ([[kanal-premium-vital]]).

Durum 2026-11-30 sabah: HEPSİ render edildi, teslim/ altında hook + part05..01 + final (_tam.mp4). Kullanıcı gece "sormadan render et, bitince PC'yi kapat" dedi; onay (etiket) henüz YOK — kullanıcı izleyip söyleyecek. Intro + Hinweis görseli (hook'tan sonra, Vital düzeni) ayrı dosya, kullanıcı birleştirirken koyar.

Bu videoda öğrenilenler (sonraki videolar için):
- UrunCanli ek hareketleri 2/3/4 (kadran, telefon, kablo) WATT gösteriyor → elektrik dışı üründe icerik "urun": {"modlar": [1, 5]} (iskelet.py desteği eklendi).
- Ürün dekupajı kutulu/aksesuarlı Amazon ana resminden yapılırsa kutu + "Testsieger" mührü ekrana çıkar → tek cihazlı temiz Amazon resmini kırpıp dekupe et.
- Eğik panel 5 satır kadrajdan taşıyor → en çok 3 satır.
- Ürün sayfası büyük yazısı ≤7 harf (iskelet denetimi).
- Üretici videosu: logo köşesini klip_bol --kirp ile at; alt yazılı çekimi sağ kutu / part başlığıyla aynı ana koyma (paftada bak, çekim sırasını değiştir).
- Ürün videosu parçaları urun_tam/'dan dilim_yaz ile söz sırasına göre kesildi (klip_bol sıralı dağıtıyor).
- tema.txt "vital" unutulmasın (yoksa sarı tema).
