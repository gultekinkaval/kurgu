# PROMPT KURALLARI — YAZMADAN ÖNCE OKU

Metin kurallarının (SCRIPT KURALLARI) prompt tarafındaki karşılığı. Her madde bir kez kullanıcının bulduğu bir hatadan
çıktı; yanında sebebi var. Promptlar bitince `— PROMPT KONTROL LİSTESİ.md` uygulanır, otomatik kısmı
`hat/prompt_denetle.py <klasör>` ile ölçülür. **Denetim KALDI diyorsa promptlar kullanıcıya verilmez.**

Son güncelleme: 2 Aralık 2026 (14 Blutdruck)

---

## A. Sıra — yazmadan önce

1. **Metin seslendirilmiş kabul edilir.** Metne dokunulmaz, düzeltme önerilmez. Çelişki görüntüde çözülür.
2. **Önce ses, sonra prompt.** Ses geldiyse ÖNCE kelime zamanı çıkarılır (`montaj.py <k> zamanla` + `kelime`).
   Her resim slotunun sahnesi, **o slotun 5 saniyesinde söylenen cümleye** göre yazılır. Süreyi göz kararı bölüp
   sahne dağıtmak YASAK (14'te yapıldı: sahneler kelimeyle değil tahmini saniyeyle eşleşti).
3. **Önce animasyon planı.** `promptlar/ANIMASYON_PLANI.md`: o videoya özel 4-5 animasyon/part, hangi sözde girdiği.
   Plan yoksa promptlar eksiktir.
4. **Part part.** Hook önce verilir. Bir parttan öğrenilen düzeltme sonraki partın promptuna taşınır, hepsine değil.

## B. Anlatım — görsel + yazı metni birlikte anlatır

5. **Her resim, o an söylenen cümlenin görüntüsüdür.** "Kâğıt pas" deniyorsa kâğıt, "banyoda gözlüksüz" deniyorsa
   banyo. Genel "adam cihaza bakıyor" sahnesi ancak cümle de genelse (part sonu "dein Kandidat" gibi).
6. **Yazı sahneyi tekrar etmez, tamamlar.** Resim "ne", yazı "ne kadar / neden". 2-3 kelime. Aynı yazı bir partta
   iki kez olmaz. Kilit iddiaya `!` (söze oturur).
7. **Söylenmeyen şey gösterilmez.** Metinde olmayan özellik, sahne, kişi uydurulmaz.
8. **Sağlık konusunda:** doğru kullanım gösterilir (Vital: oturur, kol destekli, cihaz kalp hizasında). Hastalık,
   kötü değer, eşik rakamı, panik sahnesi yok. Tıbbi tavsiye gibi görünen görüntü yok.

## C. Hook

9. **2 Flow videosu, 8 sn tam, bölünmez.** Süre yetmezse 1 resim. Önce başlangıç resmi, sonra "Frames to Video".
10. **Şaşalı = reklam filmi / blockbuster tanıtım:** güçlü kamera hareketi (FPV, vinç, yörünge), ağır çekim,
    lens parlaması, hacimli ışık, kıvılcım/su/ışık efekti. Sade, sakin ev sahnesi hook değildir.
11. **Ezber yok.** Hook fikri her videoda o videonun KONUSUNDAN çıkar (14: nabız çizgisi, "beşten ikisi" yükselir).
    Önceki videonun kalıbı ("karanlık sahne, siyah masa, huzmeler sırayla vurur") tekrar edilmez.
12. **Hook insansız.** Flow sesi alttan kısık kullanılır.

## D. Resim promptu

13. **Adam bloğu her resimde:** referans yüz, aynı kafa, ince dikdörtgen gözlük, kel, sakalsız, 40'ların ortası,
    "not a similar-looking man". Kısaltılırsa başka adam çıkar.
14. **Kıyafet mekâna göre, bir mekânda tek kıyafet** (ev içi: koyu gri örgü kazak + beyaz tişört; atölye; bina/kapı
    önü; ofis ayrı). Kıyafet cümlesi her promptta.
15. **Tek kare:** "one single continuous photograph … not a collage, not a split screen". Amazon kolajı referans
    olunca resim ikiye bölünüyordu.
16. **Marka/model adı prompta yazılmaz** (Flow ürünün üstüne yazıyor). Ürün şekil, renk, parça, düğmeyle tarif edilir.
17. **Yazı/rakam yok;** ürün yalnız kendi baskısını korur. Ekranlı üründe "display only glows, no readable digits".
18. **Ürün odak dışı öne konmaz** (13'te bulanık kaldı). Resim 1K indirilir.
19. **Derinlik bloğu** (geniş açı, ön-orta-arka plan, pratik ışık) iç mekân resimlerinde.

## E. Flow (video) promptu

20. **İnsansız:** "No people at all: no person, no hands, no faces". Hareket kamera, ışık ve cihazda.
21. **"rigid object, never morph"**; elde/takma/çıkarma eylemi yok; ürün hiçbir yere takılı değil.
22. **Ekran çağıran kelime yok:** cihaza "monitor", "screen", "TV" deme; "device" de. Arka plan açıkça tarif edilir ve
    "no screen, TV, display panel, billboard or wall behind" yazılır (14 hook: arkada ekran çıktı).
23. Kamera durmaz, net kalır, hareket bulanıklığı yok, lensin önünden bir şey geçmez.
24. Partta Flow varsa iki yarısı ayrı anlamlı ("First four seconds … Second four seconds …").

## F. Teslim

25. Kullanıcıya verilen dosya `uret/`: yalnız numara + prompt. `prompt_doku.py` PART PART çalışır (`--hepsi` hook'u siler).
    Boş `_VIDEO.txt` silinir.
26. Her prompt için Türkçe tek satır (`TURKCE_NOT.md` ve sohbette).
27. Düzeltilen promptun TAM metni sohbete yazılır (bölüm · tür · numara başlığıyla).
28. Referans resim: temiz tek ürün (kutu, mühür, kolaj kırpılır) → `referans/`.
