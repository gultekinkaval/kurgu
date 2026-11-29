---
name: video-ici-iskelet
description: "KURAL — her partın sırası sabit: galeri | resim→video→animasyon döngüsü | galeri; animasyon, resim içi ve geçiş sıraları hat/iskelet.py'de"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-28T17:08:40.208Z
---

Kullanıcı 2026-11-28: "bir sistem kurmamız gerekiyor, bir sıralama; bunu yapmazsak her seferinde aynı şeyi konuşacağız". Onayladığı iskelet `hat/iskelet.py`'de, tek kaynak:

- Part: 1. plan GALERİ + ürün adı, ortada RESİM → VİDEO → ANİMASYON tekrar, son plan GALERİ ("sıradaki ürün"). Her plan 5 sn.
- Video = Flow (8 sn ikiye bölünür, iki yarısı yan yana gelmez); ürün videosu varsa o.
- Animasyon sırası (5'li, başa döner): Amazon kartı+büyüteç → ürün sahnesi (hud/enerji/huzme sırayla) → ikili panel → Amazon akışı (yan/çapraz sırayla) → ürün sayfası. Karar haritası yalnız finalde. İki animasyon arka arkaya gelmez.
- Resim içi (kullanıcı "karışmıyorum, sen ayarla"): yazı → özel animasyon → eğik panel → yazı → boş. Video planına yalnız kısa yazı.
- Geçiş: her 4 planda bir itme (bir yan bir çapraz), diğerleri büyüyerek → yumuşak → ani.
- Amazon akışı: YAN = durur, resim öne gelir, büyüteç. ÇAPRAZ = galerinin eğik düzlemi (rotateY -28, galeriden fazla derinlik VERME), ağır çekim, hiç durmaz, sonraki plana akarak geçer. Kullanıcı "uzay filmi gibi" deyince derinliği abartmıştım, kızdı; "yan akışı yavaşlat demedim" — söylenmeyen akışa dokunma.

**Why:** Her videoda kurallar elle kuruluyor, bir tür hep eksik kalıyordu (09'da 2 saat gitti).
**How to apply:** prompt_taslak iskeletle slot yazar; içerik `promptlar/icerik.py` (şablon `hat/sablon/icerik_sablon.py`); efekt sonrası `bash hat/kur.sh <klasör> <bölüm>` (iskelet + `iskelet_denetle.py`). "ISKELET KALDI" ise render yok. Sıra değişecekse yalnız iskelet.py değişir. İlgili: [[her-partta-hepsi]], [[urun-sahnesi-dolu]], [[videoya-ozel-animasyon]].
