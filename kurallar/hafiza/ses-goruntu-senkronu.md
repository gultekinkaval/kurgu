---
name: ses-goruntu-senkronu
description: Kurgu hattinda plan sureleri sese gore degil aritmetikle veriliyordu; her partta senkron DENETLENMELI
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-17T15:25:27.848Z
---

Montaj hatti plan surelerini **bolum suresi ÷ slot sayisi** ile veriyor,
altyaziya hic bakmiyordu. Sonuc: ekrandaki sahne ile o an soylenen
cumle birbirinden kayiyor ve kayma bolum boyunca BIRIKIYOR.

Olculdu (Elektrokamin, 17 Kasim 2026):
* part03 — 0'dan **45 saniyeye** kadar buyuyen kayma
* part05 — 15-25 saniye
* part04 — 10-15 saniye

Kullanici bunu kendi fark etti, ben uc part teslim edene kadar hic
bakmamistim. "bunu kaydet bir daha kacirma" dedi.

**Why:** Goruntu ile soz ayri seyler anlatinca video "stok goruntu
uzerine konusma" gibi duruyor; kanalin butun iddiasi tam tersi.

**How to apply:** Her bolumu teslim etmeden ONCE senkronu olc — plan
zamanlari ile altyazi yan yana konur (`scratchpad/senkron.py` benzeri
bir dokum yeter). Kalici cozum: prompt dosyasindaki her birkac plana
`anlatim:` capa cumlesi yazilir, `plan_kur` onu `ortak.cumle_bul()`
ile altyazida bulup plani oraya oturtur; aradaki planlar iki capa
arasina yayilir. Part basina 6-8 capa yetiyor, kayma her capada
sifirlaniyor. part05/04/03 eskisi gibi birakildi (kullanici karari),
part02'den itibaren gecerli.

Ilgili: [[kanal-kazanan-konu]]
