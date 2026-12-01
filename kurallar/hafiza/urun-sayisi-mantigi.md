---
name: urun-sayisi-mantigi
description: Resim promptunda ürün parçaları mantıklı sayıda olmalı; kulaklık kulaktaysa kutu boş yazılır
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2589cbda-94d0-4420-9f65-9b128882a4e7
  modified: 2026-11-30T21:44:48.835Z
---

2026-12-01 (12 Galaxy Buds part01) kullanıcı: "adamın kulağında kulaklık ama kutuda da kulaklık var; kulağındaysa kutu boş olmalı".

**Why:** Model kutuyu her zaman dolu çiziyor; prompt kutunun boş olduğunu söylemezse aynı kulaklık iki yerde görünüyor, izleyici fark ediyor.
**How to apply:** Parçası yer değiştiren ürünlerde (kulaklık+kutu, kumanda+cihaz, pil+şarj aleti) her sahnede parçanın NEREDE olduğunu ve diğer yerin BOŞ olduğunu yaz. 12'de `promptlar/sahne12.py` bunu otomatik ekliyor ({I}+{C} → "case open and completely empty"; tek kulaklık elde → "case holds just the other single earbud"). Hatayı tüm partlarda ara: [[hata-her-yerde-ara]].
