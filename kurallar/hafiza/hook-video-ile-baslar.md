---
name: hook-video-ile-baslar
description: "Hook resimle değil VİDEOYLA (Flow) açılır; şaşalı, yüksek prodüksiyonlu, ilk saniyede ilgi çeken giriş"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-28T18:59:43.451Z
---

2026-11-28 kullanıcı: "hook giriş video olacak, resimle başlamayacak; şaşalı yüksek prodüksiyonlu giriş olacağı için insanların ilgisini çekmeli".

**Why:** İlk saniyeler izleyicinin kalıp kalmayacağını belirliyor; resimle açılış durgun.
Aynı gün ek: "hook 2 video olacak, yetmezse bir resim" → hook = 2 Flow videosu (bölünmez, tam) + süre yetmezse 1 resim (Auslese'de imza resmi).

Aynı gün 3. ek (kullanıcı çok kızdı): sakin ev sahnesi (adam ısıtıcıyı takıyor) hook için "çok kötü". İstenen: reklam filmi gibi görsel efekt — ürünler karanlıkta masada, elektrik/enerji görünür, adam karanlıktan gelir, ürünler havaya kalkar, döner, ışıkla iner; lens parlaması, hacimli ışık, kıvılcım, ağır çekim.

**How to apply:** Hook'un 1. planı her zaman Flow videosu (hook'ta bölünmeden, tam 8 sn). Hook promptlarını yazarken ilk videoyu en aksiyonlu/sinematik sahne olarak tasarla (güçlü kamera hareketi, ışık, merak uyandıran an); resimler ondan sonra gelir. Hook'ta en az 2-3 yazı kuralı sürer ([[almanca-video-kurallari]]). İlgili: [[flow-video-iptal]], [[flow-sadece-urun]].

4. ek (aynı gün): metinle yazınca Flow'da adam BAŞKA çıktı ve kullanıcı "dediğimi aynen yazma, mantaliteyi verdim" dedi; 40 dk'da 2 video çıkmadı. Çözüm: önce resim üret (adam doğru), Flow'da "Frames to Video" ile o resmi BAŞLANGIÇ KARESİ yap; video promptu "Animate the starting image..." + kısa; adam orta planda kalır, yüzü aydınlık, kadrajdan çıkmaz, karanlıktan yürüyerek GELMEZ. Kullanıcının fikrini birebir kopyalama, aynı ruhta kendi sahneni kur.

5. ek (onaylandı, 10 hook): Flow'un KENDİ sesi (elektrik çıtırtısı) seslendirmenin altına kısık (~-12 dB, volume 0.26) karıştırıldı, video geçişlerinde yumuşak fade; kullanıcı "adamın dibisin süper". Hook'ta Flow sesini her zaman alttan kullan.
