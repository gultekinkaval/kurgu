---
name: uc-boyut-kurulu
description: "Gerçek 3B kuruldu (2026-11-29): @remotion/three 4.0.543 + three 0.178 + @react-three/fiber 9.3; demo animasyon/src/Steckdose3D.tsx, render --gl=angle"
metadata:
  node_type: memory
  type: project
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-29T00:47:26.639Z
---

Kullanıcı 2026-11-29 gece "3b'yi kur, 10 sn deneme yap" dedi. Kuruldu: `@remotion/three@4.0.543`, `three@0.178.0`, `@react-three/fiber@9.3.0` (React 19 → fiber v9). Demo: `animasyon/src/Steckdose3D.tsx` (kodla modellenmiş priz, dönen kamera, gölge, enerji halkaları), çıktı `demo/3b_deneme.mp4`. Render: `npx remotion render src/index.ts Steckdose3D out.mp4 --gl=angle --concurrency=1` (GTX 1650'de 10 sn ≈ 3 dk).

**Why:** Kullanıcı sahte 3B (perspektif panel) yerine gerçek 3B animasyon istiyor; önerilen yol buydu (ücretsiz, hatta entegre).
**How to apply:** Kullanıcı demoyu onaylamadan hatta (plan tiplerine) ekleme; onaylarsa 3B bileşeni vurgu tipi olarak UST_TUR'a ve iskelet animasyon döngüsüne ekle, render.py'ye --gl=angle gerekip gerekmediğini test et. İlgili: [[belgesel-tarzi-hedef]], [[video-ici-iskelet]].
