---
name: almanca-yanina-turkce
description: Kullanıcı Almanca bilmiyor — yazdığın her Almanca metnin yanına Türkçesini koy
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-17T22:28:11.222Z
---

Kullanıcı Almanca bilmiyor. Ona gösterdiğin HER Almanca metnin yanına
Türkçesini yaz: ekran yazıları, vurgu panelleri, altbantlar, başlıklar,
script cümleleri, hook'lar, rakip kanal video başlıkları.

**Why:** Videonun ekranındaki bütün yazılar Almanca ve kullanıcı
02_elektrischer_kamin bölümünü baştan sona onaylarken o yazıların ne
dediğini bilmiyordu. "bana almanca birşey yazdınmı yanına türkçesini de
yaz bende almanca yok" dedi. Onaylayamadığı bir şeyi onaylamış sayıldı —
ses-görüntü senkronunda ve donmalarda olduğu gibi, görmediği bir şeyi
kabul etmiş oldu.

**How to apply:** İki sütun ya da "Almanca — Türkçe" biçimi kullan.
Script teslim ederken Almanca metnin yanında Türkçe karşılığı olsun.
Ekran yazılarını (plan.json içindeki `yazi` ve `vurgu` metinleri)
render'dan ÖNCE çevirip onaya sun; render'dan sonra düzeltmek pahalı.
Flow promtları İngilizce — onları da çevir, kullanıcı ne ürettiğini
bilsin.

İlgili: [[script-kurallari]], [[donma-olcumu]]
