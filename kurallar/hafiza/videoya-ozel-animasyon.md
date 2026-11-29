---
name: videoya-ozel-animasyon
description: "KURAL: her videoya kendi konusunu çizen animasyonlar üretilir — genel ok/kota değil; promt aşamasında planlanır"
metadata:
  type: feedback
---

Kullanıcının kuralı (2026-11-21): **"Her videoya uygun animasyon
üretilecek bundan sonra."**

**Why:** Heated jacket videosunda hazır genel grafikler (ok, kota,
zoom kutusu) kadrajda gösterecek bir şey olmadığı için boşluğu
gösterdi; kullanıcı kaldırttı. Videonun konusunu çizen animasyonlar
(batarya dolumu, Wh bölünmesi, süre sayacı) o videoya oturuyor.

**How to apply:** Her yeni videoda promt yazılırken metni okuyup o
videoya özel 4-5 animasyon/part tasarla, hazır çekim seçimiyle
birlikte, üretimden önce. Genel işaretçi yalnız kadrajda gerçek bir
parça varsa. Ayrıntı skill'de: `.claude/skills/kurgu-hatti`.

**Atlandı (2026-11-20, 04_heizjacke_de):** promptlar "hazır" denip teslim edildi, animasyon yoktu; kullanıcı sordu. Artık prompt aşamasının bitiş şartı: `promptlar/ANIMASYON_PLANI.md` yoksa promptlar eksik sayılır.

İlgili: [[sonraki-video-almanca]], [[calisma-bicimi]]
