---
name: belgesel-tarzi-hedef
description: Kullanıcının hedef görsel dili TV belgeseli (Netflix/BBC tarzı) animasyon ve efekt; yenilik demosunda geçiş sesi beğenilmedi
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-27T00:48:20.547Z
---

2026-11-26 yenilik demosu (6 resim, sentetik sesler): "geçiş sesi kötü, diğerleri fena değil; ama benim aradığım TV'lerdeki belgesellerdeki animasyonlar; daha profesyonel efektler ve animasyonlar gerekiyor".
Beğenilen/kabul: açılış "bum", çarpma sesiyle ani yakınlaşma, ekranı kaplayan rakam, karar ağacı, tık sesleri. Beğenilmeyen: sentetik "fşşt" geçiş sesi.

**Belgesel demosu sonucu (2026-11-26):** EN ÇOK eğik düzlem (3B perspektifte veri paneli) beğenildi → yaygın kullan. Büyüteç güzel, ani yakınlaşma iyi. Sinematik siyah bant adamın kafasını yarıya kesiyordu → bant inceltilir ve resim bant kadar aşağı kaydırılır (kafa kesilmez). Doküman kartı "çok basit"; karar ağacı "güzel ama basit" → ikisi de 3B/derinlikli, daha zengin yapılacak.

**Hatta eklendi (2026-11-26, kullanıcı "uygun, hatta ekle; şimdilik ekleyelim ileride yine bakarız"):** plan alanları `punch`, `buyutec`; vurgu tipleri `egik`, `dokuman`, `karar`; katman `bant`; her bölüme hafif film dokusu; otomatik efekt sesleri (geçiş sesi yok; ağaç girişi "tok" vuruş — kullanıcı "daha tok" istedi). Kullanım: `hat/sablon/OKUBENI.md`. Teslim artık `hat/teslim_birlestir.py` ile (efekt sesi + karışım). Sesler hâlâ sentetik; profesyonel paket için onay bekleniyor.

**Demo09 v2 (2026-11-27):** kâğıt belge "uydurma olduğu belli" dendi → `Dokuman3B.tsx` gerçek ürün sayfası (tarayıcı penceresi, ürün resmi, gri sütunlu bilgi tablosu, imleç mavi seçim, kamera satıra yaklaşır, büyük rakam beyaz zeminde koyu). Kullanıcı: "bunlar olur ama daha iyisi de olacak" — kabul, gelişmeye açık. Amazon resimleri 3B galeri + Amazon kartında büyüteç beğenildi. Son sahnede kafa kesilmesi şikâyeti → kafası üste yakın resimlerde resim üstten hizalanır (origin 0 0 + bant kadar aşağı), başlık kafaya binmez.

**Why:** Kanalı otomatik içerikten ayıracak kaliteyi belgesel diliyle görüyor.
**How to apply:** Yeni efektleri belgesel diliyle tasarla: fotoğrafta detaya büyüteçle yakınlaşma + çizgiyle etiket, perspektifte (3B eğik) kayan veri panelleri, "laut Seite" alıntılarını kâğıt/doküman kartında fosforlu kalemle vurgulama (gerçek Amazon arayüzünü taklit etmeden), film dokusu (grain, ışık sızması, sinematik siyah bant), kinetik tipografi. Sentetik ses yerine profesyonel telifsiz efekt kütüphanesi (indirme için kullanıcıdan izin). Önce demo göster. İlgili: [[urun-sahnesi-dolu]], [[animasyon-arkasi-bos]].


2026-12-01: Kullanıcı 3 örnekten **2 (hafif)** seçti: renk eşitleme (hat/renk_esitle.py, yerleştirmede), ortak film tonu (gölge soğuk/ışık sıcak), belirgin gren+vinyet+kesimde ışık sızması, part başında bölüm açılış kartı. Varsayılan açık (plan.video.gorunum = hafif). 3 (güçlü: sinematik bant + koyu ton) seçilmedi; yok/güçlü yalnız istenirse.
