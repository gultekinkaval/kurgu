---
name: sil-deyince-hepsi
description: "Sil" denince eski videonun her şeyi gider — video, metin, prompt, resim, müzik, ses; küçük dosya bile bırakma
metadata:
  type: feedback
---

Kullanıcı eski video için "sil" dediğinde o videoya ait HER ŞEY silinir: video klasörü (`video/<eski>`), promptlar, sahne, metin, ses, müzik, resimler, Flow/ürün videoları, ara dosyalar, render kopyaları (`animasyon/public` içindeki bölüm/efekt/hazir), kurgu içindeki indirme klasörleri (`Yeni klasör`, `alman  ceket` gibi). "Sonraki videoda işe yarar" diye küçük dosya bırakma; parça parça sorma ("sil dediğimde eski videodan ne varsa sil, boşuna yer kaplamasın", 2026-11-22).

**Why:** Kullanıcı yanlış şeyi silmekten korktuğu için silmeyi Claude'a bırakıyor; geride kalan her dosya ona tekrar iş çıkarıyor.

**How to apply:** Kalacaklar yalnız kalıcı altyapı: `hat/`, `animasyon/` kodu, `kit/`, kurallar/şartname, `video/_test`, `kanal/` logoları, `animasyon/public/sfx` (efekt sesleri, git dışı) ve `animasyon/public/fonts`. Eski videonun izi kalmasın. İstisna: henüz yayınlanmamış CapCut çıktısı ve kurgu dışı klasörler ([[sorumluluk-kurgu-klasoru]]) — onlara dokunma.
