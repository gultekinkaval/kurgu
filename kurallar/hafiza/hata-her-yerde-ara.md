---
name: hata-her-yerde-ara
description: "Kullanıcı bir hata gösterince yalnız o kareyi değil, aynı hatanın olabileceği BÜTÜN partları/planları kontrol et"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-25T00:36:40.820Z
---

07 (2026-11-25): finalde animasyon panelinin ürünü kapattığını gösterdi; yalnız ürün sahnesini düzelttim, ürün videosu planlarına bakmadım. part02/part01'i aynı hatayla gönderdim, kullanıcı iki kez daha buldu: "bunu az önce konuştuk, çözeceğim dedin, aynısını yapmışsın, kontrol etmiyor musun", "vakit kaybediyoruz".

**Why:** Her tekrar bulunan hata bir render turu (~15-30 dk) ve güven kaybı.

**How to apply:** Bir hata bildirilince aynı durumun geçtiği her yeri bul (aynı plan tipi, aynı animasyon, diğer partlar) ve hepsini birlikte düzelt. Teslimden önce o hata tipini her partta tek tek kareyle kontrol et, paftaya bakmakla yetinme. Kalıcı çözüm olarak kural/kod düzeltmesini tercih et (07: animasyonlu ürün videosu küçülüp sağa kayar, panel solda). İlgili: [[calisma-bicimi]].
