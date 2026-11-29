---
name: uretici-yazisi-katmanlar
description: "Üreticinin altyazılı/yazılı ürün videosu planlarında bizim alt bant, abone, sağ teknik kutu ve sol alt başlık üstüne binmesin; ürün videosunda başka model/yanlış değer varsa parça çıkarılır"
metadata:
  node_type: memory
  type: project
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-26T02:25:22.897Z
---

08 Starthilfe (2026-11-26) gece boyu render'ında bulunanlar:
- Ürün videoları çoğu zaman üreticinin Almanca altyazısı/yazısı ile geliyor (Dino, Trekure, Povasee). Bizim AMAZON alt bandı, abone düğmesi, sağ teknik kutu (etiket) ve sol alt başlığın ikinci gelişi bu yazıların üstüne biniyordu.
- Çözüm (08'de `hat/sablon/bolum_kur_sablon.py` (08 sonrası taşındı; yazi_sablon.py, sahneler_ornek.py yanında) "son" adımı): teknik kutu yazılı klip olmayan ilk ≥20 sn aralığa; alt bant+abone teknik kutudan sonra klipsiz aralığa; sol alt başlık yazılı kliplerde bölünüp gizlenir. Yazılı kliplerin üstüne kendi yazımız konmaz ("yazisiz_klip").
- Ürün videosunu parçalamadan önce her parçaya bak: Noco videosu seri reklamıydı (GB50, Boost PRO, "7,0 L" → metnin 6 L tezini yalanlıyordu) → o parçalar çıkarıldı. Birbirinin kopyası parçalar ve siyah logo kartı da çıkarılıp ürün sahnesiyle değiştirildi.
- Kısa (<4,2 sn) plan itme geçişi almaz (Video.tsx `kisaPlan`).

**Why:** Kullanıcı uyurken onaysız render istedi; bu çakışmalar her partta tekrar render'a mal oldu.
**How to apply:** Yeni videoda hat/sablon/ betiklerini şablon al; panel yerini resme çizip kontrol et ([[urun-sahnesi-dolu]]), klip parçalarını kareyle gözden geçir. İlgili: [[hata-her-yerde-ara]].
