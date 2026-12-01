---
name: prompt-hat-tuzaklari
description: prompt_doku --hepsi hook dosyalarını siler; Sol Alt ters tırnağı partı bozar; eski tip adını yeni animasyona verme
metadata:
  node_type: memory
  type: project
  originSessionId: 2589cbda-94d0-4420-9f65-9b128882a4e7
  modified: 2026-11-30T20:46:32.359Z
---

12 Galaxy Buds'ta (2026-11-30) iki kez yaşandı:
- `prompt_doku.py <klasör> --hepsi` hook'u da işler ve `uret/hook_RESIM.txt` / `hook_VIDEO.txt` dosyalarının üstüne boş yer tutucu yazar (hook promptları elle yazılıyor). Partları tek tek çalıştır (`prompt_doku.py <klasör> partNN`), hook'u elleme. Partsız `_VIDEO.txt` dosyaları da boş çıkar, sil.
- Senaryodaki `Sol Alt: \`05 | ... — ...\`` satırında ters tırnak varsa `ortak.BASLIK` eşleşmez, bölüm adı "part" olur, bütün partlar tek `part.txt`'ye yazılır. metin.txt'den ters tırnakları sil.

**Why:** Hook promptları bir kez kayboldu, yeniden yazıldı.
**How to apply:** metin.txt'yi kaydettikten sonra ters tırnak temizle; prompt_doku'yu part part çalıştır. İlgili: [[script-baska-claude]], [[hook-video-ile-baslar]].

- (DÜZELTİLDİ 2026-12-01: plan_kur --bolum; artık --yalniz yalnız o bölümü kurar, diğerlerini korur; bölüm listesi değişmişse yine hepsini kurar.) Eskiden `montaj.py <klasör> plan --yalniz partNN` **bütün plan.json'u baştan kuruyordu**: önceki partların kur.sh sonuçları (iskelet, yazı, senkron) ve hook ayarı silinir. Plan bir kez kurulur, sonra her part `bash hat/kur.sh` ile sırayla kurulur (12'de `promptlar/kur12_hepsi.sh`). Render plan.json'dan okur: bir partı render etmeden önce planı yeniden kurma.

- Yeni animasyon tipine hattaki eski bir tipin adını verme (12'de `liste` plan_kur'un GOSTEREN kümesindeydi, sessizce düştü). `iskelet_denetle.py` artık promptta olup planda olmayan vurguyu yakalar. Boş plan doldurma `!`'li yazıyı ayrı sanıp tekrar ediyordu, düzeltildi (2026-12-01).
