---
name: bitince-bildir
description: "Bir bölüm/iş bitince ana ekrana ver: videoyu SendUserFile ile gönder + PushNotification at"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-24T20:53:22.255Z
---

Kullanıcı (2026-11-24, 07 part05): "bitirdiğinde ana ekrana ver ben de bittiğini anlayayım".

**Why:** Uzun render'lar arka planda bitiyor, kullanıcı başka işle uğraşırken bittiğini fark etmiyor.

**How to apply:** Bir bölüm teslim edilince (veya uzun bir iş bitince) teslim videosunu `SendUserFile` (status proactive, display render) ile ana ekrana gönder ve kısa bir `PushNotification` at ("part05 hazır: teslim\part05\part05_tam.mp4"). Ara adımlar için bildirim atma. İlgili: [[calisma-bicimi]].

**Zincir render'da her part AYRI gönderilir** (2026-11-28, 09): part02→part01→final tek arka plan komutunda zincirlendi, bildirim yalnız zincir bitince geldi. Part02 02:25'te hazırdı ama 03:15'e kadar gönderilmedi; kullanıcı bir saat bekledi ("ALOOO DEMEMİ BEKLİYORDUN"). Ya her partı ayrı arka plan işi olarak sırayla başlat, ya da Monitor ile `teslim/<part>/<part>_tam.mp4` dosyasının çıkışını izle; çıkan partı hemen gönder.
