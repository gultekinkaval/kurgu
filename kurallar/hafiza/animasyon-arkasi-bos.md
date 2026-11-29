---
name: animasyon-arkasi-bos
description: "Animasyon panellerinin arkasına zemin/karaltı/hale konmaz; belirginlik harf ve çizgiye sıkı oturan koyu konturdan, kalın çizgi ve parlak renkten gelir"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-25T19:58:07.319Z
---

2026-11-25 (08 Starthilfe): Kullanıcı animasyonları beğendi ama "biraz daha belirgin olmalı, kayboluyorlar" dedi. Koyu radyal hale + arka plan bulanıklığı ekledim; kullanıcı hemen: "arkasına bir şey koyma, arkası boş olsun, karaltı koyma".

**Why:** İstenen tarz "arkası boş, ince çizgili" (07'den beri). Alan kaplayan her koyu leke kutu gibi görünüyor.

**How to apply:** Rohr.tsx "cizgi" paneli zeminsiz; yalnız `filter: drop-shadow(0 0 1px #000) drop-shadow(0 0 2px …) drop-shadow(0 1px 3px …)` — her şekle sıkı kontur. Belirginlik için çizgi/çubuk kalınlaştır (6 px), etiketleri soluk gri yerine ~%88 beyaz yap. Açık zeminde (kar, beyaz ürün videosu) tek kareyle doğrula. Animasyonlar plan bitene kadar hareketli kalır (kullanıcı bunu beğendi). İlgili: [[urun-sahnesi-dolu]], [[part-basi-urun-adi]].
