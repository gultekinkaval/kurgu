---
name: minimax-sozdizimi
description: "Premium Tech MiniMax ile seslendiriliyor — scripte sadece ( ) ses etiketi ve <#sn#> duraklama yazılır"
metadata:
  node_type: memory
  type: project
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-18T17:35:37.562Z
---

Premium Tech'in İngilizce scriptleri MiniMax Speech Synthesis ile
seslendiriliyor (model: speech-2.8-hd, ses: Calm Woman). Kullanıcı
metne elle hiçbir şey eklemiyor — Claude ne yazarsa o gidiyor.

**Scripte YAZILABİLENLER:**
- Ses etiketi, normal parantez: `(chuckle)` `(laughs)` `(coughs)`
  `(clear-throat)` `(groans)` `(breath)` `(pant)` `(inhale)`
  Test edildi: `(chuckle)` gerçekten gülüyor.
- Duraklama: `<#0.5#>` — hazır değerler 0,25 / 0,5 / 1,0 / 1,5 sn,
  özel değer de girilebilir.

**YAZILAMAYAN:** Duygu (Happy, Sad, Angry, Fearful, Disgusted,
Surprised, Neutral, Fluent). Metin seçilip arayüzden uygulanıyor,
metne karakter olarak girmiyor (539 karakter → 539 kaldı). Kullanıcı
elle uygulamadığı için bu özelliği hiç kullanma.

**ElevenLabs'in köşeli parantezleri MiniMax'te çalışmaz**
(`[chuckles]`, `[thoughtful]`, `[matter-of-fact]`). Almanca
scriptlerde ElevenLabs kullanıldığı için orada köşeli parantez
geçerli; İngilizcede değil. İkisini karıştırma.

Karakter sınırı tek üretimde 5.000 ("Long Text" anahtarı var).
Part başına ~630 kelime ≈ 3.800 karakter, sınırın altında — partlar
tek tek üretilebilir.

İlgili: [[script-kurallari]]
