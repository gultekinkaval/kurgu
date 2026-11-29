---
name: flowsuz-canli-sahne
description: 10 Steckdose part03'ten itibaren Flow YOK; video yerleri canlı ürün sahnesi (6 ek hareket, her seferinde farklı) + resimden ikinci açı; kullanıcı onayladı
metadata:
  type: project
---

2026-11-29: Flow ürünü tutturamadığı için (ters takma, şekil bozma) kullanıcı "öyle yapalım, yapacak bir şey yok" dedi → kalan partlarda Flow üretilmez. Promptlar `FLOWSUZ=1 prompt_taslak.py` ile (video slotu `tur: canli`, üretim yok). İskelet canli slotlara sırayla: (a) **canlı ürün sahnesi** `UrunCanli.tsx` — gerçek dekupe ürün, kamera itme, kayan bulanık arka plan, bokeh, salınım, yörünge halkası, enerji hatları, parçacık, sırayla çağrılar (rakam sayar), köşe "VERBRAUCH LIVE" paneli; (b) **ikinci açı** — önceki resmin derinlik klibinden yakın plan, yaklaşarak kayar. Kullanıcı ilk hali "burada hâlâ eksik" dedi → **6 ek hareket** eklendi, her canlı sahne farklısını alır: ölçü çizgileri, lazer tarama, ibreli gösterge, telefona enerji, kabloyla ısıtıcı, şok halkası/kıvılcım ("uygun", 2026-11-29). İçerik `promptlar/icerik.py` → "canli" listesi (cagrilar, panel). Ayrıca vurgu tipi `carpma` (rakam çarpması, flaş+halka) kilit anlara.

**Why:** Saatler Flow düzeltmesine gitti; gerçek ürün fotoğrafı her zaman doğru.
**How to apply:** Part03 olduğu gibi onaylandı ("part 3 kalsın"); yeni hareketler part04'ten. Sonraki videolarda da varsayılan bu (hook hariç: hook insansız Flow). İlgili: [[flow-sadece-urun]], [[video-ici-iskelet]], [[part-part-calis]].
