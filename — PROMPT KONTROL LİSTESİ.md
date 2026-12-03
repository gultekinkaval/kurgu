# PROMPT KONTROL LİSTESİ — teslimden ÖNCE

Promptlar kullanıcıya verilmeden önce her madde işaretlenir. **[O]** = `hat/prompt_denetle.py <klasör>` ölçer,
**[G]** = gözle/okuyarak bakılır. Göz kararı "tamam" geçersiz: [O] maddeleri betikten geçmeden teslim yok.
Kurallar: `PROMPT KURALLARI (YAZMADAN ÖNCE OKU).md`.

## 1. Hazırlık
- [ ] [O] Kelime zamanı var (`uretim/zaman/<bölüm>_kelime.json`), her bölüm için.
- [ ] [O] `promptlar/ANIMASYON_PLANI.md` var.
- [ ] [O] `referans/` içinde her part için temiz ürün resmi var.

## 2. Anlatım (en önemli)
- [ ] [O] Her resim slotunun yanında o 5 saniyede söylenen söz basıldı (`prompt_denetle.py --soz`).
- [ ] [G] Her resim sahnesi o sözü gösteriyor; göstermeyen sahne yeniden yazıldı. Sayı: ___ / ___ tutuyor.
- [ ] [G] Metnin her somut anı (yer, nesne, durum: banyo, kâğıt, ofis, mezura…) en az bir görselde ya da animasyonda var.
- [ ] [O] Yazılar 2-3 kelime (en çok 4), bir partta aynı yazı iki kez yok, yer tutucu (`<<`) yok.
- [ ] [G] Yazı resmin söylediğini tekrar etmiyor, tamamlıyor.
- [ ] [G] Sağlık: yanlış duruş, kötü değer, eşik rakamı yok.

## 3. Hook
- [ ] [O] 2 resim + 2 video, video promptu "Animate the starting image" ile başlıyor.
- [ ] [G] Fikir bu videonun konusundan çıkıyor, önceki hook'un kalıbı değil.
- [ ] [G] Şaşalı: güçlü kamera hareketi + efekt (ışık/kıvılcım/su/ağır çekim) var.
- [ ] [O] İnsansız cümlesi var.

## 4. Resim promptları
- [ ] [O] Her resimde adam yüz bloğu ("not a similar-looking man").
- [ ] [O] Her resimde kıyafet cümlesi ("He wears").
- [ ] [O] Her resimde tek kare cümlesi ("not a collage").
- [ ] [O] Marka/model adı geçmiyor (metin.txt'deki ürün adlarından taranır).
- [ ] [O] "no text … no numbers" var; ekranlı üründe "no readable digits".
- [ ] [O] "out of focus" ürün için kullanılmamış (ürün odak dışı öne konmaz).

## 5. Flow promptları
- [ ] [O] İnsansız cümlesi, "never morph" cümlesi var.
- [ ] [O] "monitor", "screen", "TV" kelimesi cihaz için geçmiyor; arka plan yasağı ("no screen … behind") var.
- [ ] [O] "plug into", "wall socket", "hand" eylemi yok.

## 6. Teslim
- [ ] [O] `uret/` sayıları promptlar/ ile aynı; boş `_VIDEO.txt` yok.
- [ ] [O] `TURKCE_NOT.md` var.
- [ ] [G] Sohbete özet + değişen promptların tam metni yazıldı.
