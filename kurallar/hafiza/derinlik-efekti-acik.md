---
name: derinlik-efekti-acik
description: "Resim kendi içinde hareket" = derinlik efekti (adam/arka plan ayrı kayar); kapatılmamalı, uzak çekimle gösterilir
metadata:
  type: feedback
---

Kullanıcının "resimler kendi içinde hareket ediyordu" dediği şey derinlik efekti (efekt.py): adam bir hızda, arka plan başka hızda kayar. 2026-11-20'de lekeler yüzünden kapatıldı, kullanıcı fark edip ısrar etti, 2026-11-21'de düzeltilip yeniden açıldı (kullanıcı "Evet, kullan" dedi).

**Why:** Yakın çekim örnekle gösterince fark görünmedi, kullanıcı iki tur boyunca "hareket etmiyor" dedi; fark ancak uzak ayakta çekimde görüldü.

**How to apply:** Hareket örneği gösterirken uzak/ayakta çekim seç. Efekti kapatma; sorun çıkarsa efekti düzelt. Kullanıcı "render istemiyorum" derse video çıkarma, efektin başlangıç/son karesini hesaplayıp göster. Bkz. [[calisma-bicimi]], [[videoya-ozel-animasyon]].
