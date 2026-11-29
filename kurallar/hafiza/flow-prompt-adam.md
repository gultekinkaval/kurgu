---
name: flow-prompt-adam
description: "Flow video promptunda adam tarif edilir ve yüzü net istenir; \"yüzü görünmesin\" deme — kullanıcı onayladı"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-22T14:10:04.278Z
---

Flow video promptlarında adam açıkça tarif edilir: "exactly the man in the first reference image: same face, completely bald, thin-rimmed rectangular glasses, clean-shaven, mid-forties, stocky build. His face is clearly visible in every medium shot and must match the reference face. Only person in focus, no other coat or blazer. He moves very little; the camera does the moving." Mont da renk ve kesimiyle yazılır (ör. "a plain black hooded shell, no fur trim, never grey").

**Why:** Eski şablon "yüzü hiç görünmesin, arkadan/profilden" diyordu; Flow kendi adamını uydurdu (04 part02 v5 beyaz ceketli adam, final). Kullanıcı yeni yazımla "adam direkt görseldeki çıktı, kaydet" dedi (2026-11-21).

**Duygu (2026-11-22):** Kullanıcı "resimlerde adamda duygu var, videolarda yok" dedi. "moves very little and calmly" donuk yüz üretiyordu. Şimdi: gövde az hareket eder, YÜZ CANLI ve sahneye uygun ifade değiştirir; her Flow sahnesine o anın duygusu yazılır (worried → relieved, warm smile...).

**How to apply:** Her Flow promptunda bu blok olur; şablon `hat/prompt_taslak.py` FLOW_ADAM/FLOW_KUYRUK. Otobüs gibi araç-binme sahnesi yazma. Bkz. [[almanca-video-kurallari]], [[prompt-degisikligi-sohbete]].

**Resim promptları da (2026-11-23, video 06):** Resim kuyruğunda yalnız "The man matches the first reference image" yazıyordu ve kıyafet yeni seçilmişti (lacivert henley); kullanıcı "farklı biri çıktı" dedi. Şimdi resim kuyruğu da yüzü açıkça tarif eder (`prompt_taslak.KUYRUK`: same face, same head shape, same glasses, mid-forties, bald, clean-shaven, face sharp, "not a similar-looking man"). Kıyafet MEKÂNA GÖRE değişir (kullanıcı, 2026-11-23: "mekan değiştikçe kıyafet değişsin, duruma göre giysin"), ama bir mekânda tek kıyafet: ev içi (banyo, mutfak, salon, ev koridoru) = dark grey knit sweater over a white T-shirt; atölye/garaj/bodrum/tezgâh = dark navy work shirt, sleeves rolled up, dark grey work trousers, brown leather work boots; merdiven boşluğu/bina/kapı önü = olive-green casual jacket over a grey T-shirt; pazar akşamı ev içi = charcoal hooded sweatshirt. Yüz cümlesi her promptta güçlü kalır, yoksa kıyafetle birlikte yüz de kayar.
