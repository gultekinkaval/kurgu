---
name: prompt-degisikligi-sohbete
description: "Kullanici bir promptun degismesini isteyince yeni promptun TAM METNI sohbete yazilir, dosyaya gondermekle yetinilmez"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-20T21:11:46.627Z
---

Kullanici bir promptu duzelttirdiginde (orn. "part 5 22. promptu duzelt"),
yeni promptun **tam metnini sohbete, kopyalanabilir blok icinde** yaz:
hangi bolum, hangi dosya ve kacinci numara oldugu basta. Dosyayi da
guncelle ama "dosyada, yanda acik" deyip birakma.

**Why:** 2026-11-21: "ben degistir dedigimi hemen burdaki ana sayfaya yaz,
nereye ne yazdin ugrastirma beni". Kullanici Flow'a kopyalayip
yapistiriyor; dosyada aramak onu yoruyor.

**How to apply:** Her prompt duzeltmesinde: `part05 · RESIM · 22)` basligi +
tam prompt metni (```text blogu). Birden fazla degistiyse hepsi ayri blok.
Ilgili: [[almanca-video-kurallari]], [[calisma-bicimi]].
