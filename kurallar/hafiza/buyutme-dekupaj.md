---
name: buyutme-dekupaj
description: "Resimler Real-ESRGAN ile büyütülür (hat/buyut.py), ürün fotoğrafı rembg+BiRefNet ile dekupe edilir (hat/dekupe.py); ikisi de bedava, yerel"
metadata:
  type: project
---

2026-11-23'te kuruldu, kullanıcı "yeni yöntem" diyerek onayladı.

- **Büyütme:** `hat/buyut.py` → Real-ESRGAN ncnn/Vulkan (`kit/araclar/realesrgan/`,
  git dışı, GitHub v0.2.5.0). GTX 1650'de ~24 sn/resim. Cildi hafif
  pürüzsüzleştirdiği için %25 lanczos harmanlanır. `yerlestir_toplu.py`
  küçük resimleri artık bununla büyütüyor; elle yerleştirmede de bu
  kullanılır, kırpma `--kirp w:h:x:y` ile önce yapılır.
- **Dekupaj:** `hat/dekupe.py` → rembg 2.0.87 + birefnet-general-lite
  (model `~/.rembg`, 224 MB), ~9 sn/resim, işlemcide.

**Why:** "Resim bulanık" şikâyetleri (kırpılan yakın çekimler) ve Flow'un
ürünü bozması (kuyruk, ters dönme, boşa kredi).

**How to apply:** Görsel yerleştirirken lanczos yazma, buyut.py kullan.
Flow ürünü bozarsa gerçek ürün fotoğrafını dekupe edip kendi
animasyonumuzda kullanmayı öner. Yeni bilgisayarda bu iki araç da kurulmalı.
İlgili: [[flow-sadece-urun]], [[derinlik-efekti-acik]]
