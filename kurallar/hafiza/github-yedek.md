---
name: github-yedek
description: "Depo 2026-11-29'dan beri gizli GitHub deposuna yedekli (origin, dal ana); onaylı etiketten sonra push et"
metadata:
  node_type: memory
  type: project
  originSessionId: fed43ce5-49f1-4556-8857-8ba0000e44f7
  modified: 2026-11-29T18:29:14.409Z
---

2026-11-29: kurgu deposu gizli GitHub deposuna bağlandı (`origin`, dal `ana`, `--tags` ile bütün `onayli-*` etiketleri gönderildi). Giriş Windows Git Credential Manager'da kayıtlı; `gh` kurulu değil, gerekmedi.

**Why:** Önceden tüm iş yalnız bu diskteydi. Video/ses/teslim .gitignore'da, GitHub'a yalnız kod, metin, prompt ve notlar gidiyor.
**How to apply:** Bir part onaylanıp etiketlendiğinde ([[calisma-bicimi]]) commit + `git push origin ana --tags`. Push dışa gönderimdir: kullanıcı bu yedeği kurdurdu, ama ilk seferde yine bir kez sor. `.env` asla commit edilmez.
