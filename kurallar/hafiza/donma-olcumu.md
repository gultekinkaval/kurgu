---
name: donma-olcumu
description: "Her partı teslimden önce donma ölçümünden geçir; ölçmeden \"hazır\" deme"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-17T21:26:52.783Z
---

Her bölümü (hook, part'lar, final) kullanıcıya göndermeden ÖNCE donma
ölçümünden geçir. Ölçmeden teslim edilen bir part, kusuru videonun
sonuna kadar taşıyor.

**Why:** 02_elektrischer_kamin'de part05, part04 ve part03 ölçülmeden
teslim edildi. Kusur ancak part02'de patladı ("olmamış donmalar var",
"senin hatan sikicem videoyu bitiremiyoruz"). Düzeltme part02'den sonra
yapıldı ama önceki üç parta geri dönülmedi; tam video birleşince
ortaya çıktı: part05 30 donma/12,6 sn, part04 37/16,2 sn, part03
23/13,2 sn — buna karşılık part02 8/2,3, part01 2/0,4, final ve hook 0.
Kullanıcı o bölüm için "böyle kalsın" dedi, ama sebebi düzeltme değil
affetmesiydi.

**How to apply:** Sebep neredeyse her zaman aynı: sabit uzunluktaki
klip, kendisinden UZUN bir slota konuyor ve artan süre donuyor. İki
adımla kapanıyor —
1. `capa_yerlestir.py <bolum>` ile çapaları cümlenin saatine denk gelen
   plana taşı, sonra planı yeniden kur; `>9 sn` uyarısı kalmamalı.
2. Klip süresi slot süresinden kısaysa minterpolate blend ile slota
   yay (ölçüldü: blend 1,8 sn işlem, %0 donma; mci 66 sn, aynı sonuç).
Render'dan sonra `donma_yer.py <dosya>` ile ölç. 1 saniye ve üzeri
donma kalmışsa teslim etme. 0,2–0,8 sn aralığındakiler karanlık
sahnelerde fark edilmiyor, onlar kabul edilebilir.

İlgili: [[ses-goruntu-senkronu]]
