---
name: github-yedek
description: "GitHub yalnız SİSTEM yedeği (kod, kurallar, kurulum); video, onay etiketi, prompt yedeklenmez"
metadata:
  node_type: memory
  type: project
  originSessionId: 2589cbda-94d0-4420-9f65-9b128882a4e7
  modified: 2026-12-01T14:03:43.830Z
---

2026-11-29: kurgu deposu gizli GitHub deposuna bağlandı (`origin`, dal `ana`). Giriş Windows Git Credential Manager'da kayıtlı; `gh` kurulu değil.

2026-12-01 kullanıcı kararı: "onayladığım partları etiketleyip GitHub'a yedeklemeye gerek yok, videolar işimiz bitiyor; GitHub sadece PC çökerse sistemi kurmak için gerekli bilgiler olsun."

**Why:** Videolar bitince işe yaramıyor; kaybolursa tekrar kurulacak olan hattın kendisi.
**How to apply:** GitHub'a yalnız altyapı gider: `hat/`, `animasyon/src` (videoya özel bileşenler dahil, çünkü Video.tsx onları içe aktarıyor), `.claude/skills`, `kurallar/` (önce `python hat/kurallari_yedekle.py` ile hafıza kopyası), kurulum listesi, sabit varlıklar. `video/<klasör>/` içerikleri, `onayli-*` etiketleri, teslimler commit/push edilmez. Altyapı değişince commit + `git push origin ana`. `.env` asla commit edilmez. İlgili: [[calisma-bicimi]].
