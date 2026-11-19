# Premium Auslese — Kurgu Kiti (KİLİTLİ TARZ)

Bu kit, Premium Auslese videolarının part kurgusunu otomatik yapar. Tarz kullanıcı tarafından **kilitlendi**: aşağıdaki görünümü değiştirme, yeni efekt ekleme, "iyileştirme" yapma. Kullanıcı ne isterse onu yap.

## Çalışma kuralları (kullanıcının kuralları)
- Kullanıcı **"BAŞLA" demeden render başlatma.** Dosyalar gelirken bekle; eksik varsa söyle, onay bekle.
- Resim efektlerini bozma. `fx/parallax2.py` kabul edilmiş görünümdür; parametrelerine dokunma.
- Ekran yazıları ASLA adamın yüzünü kapatmaz (kit bunu yüz tespitiyle yapıyor, yine de çıktıyı kontrol et).
- Kısa ve net konuş, uzun açıklama yazma. Seçenekli işlerde seçimi kullanıcıya bırak.

## Kilitli görünüm
- **Resimler:** 2.5D derinlik (adam/makine arka plandan ayrılır, farklı hızda kayar, titreme yok) + çapraz sıcak ışık süzülmesi + vinyet. Hareketler: `in` (yakınlaş), `out` (uzaklaş), `lr` (soldan sağa), `rl` (sağdan sola), `up` (yukarı).
- **Uçuşan toz:** SADECE güneşli dış mekân resimlerinde (bahçe, orman, güneşli avlu). İç mekân, akşam, kar, kapalı hava → toz yok. Hangi resimlere konacağını resimlere bakıp sen seç (`--toz`).
- **Geçiş:** her segment arasında 0.5 sn yumuşak ışık parlamalı geçiş.
- **Yazılar:** serif fontlar (Playfair, Playfair Italic, Cormorant, Cinzel, DM Serif), büyük, beyaz + pastel/buz mavisi tonları, ışıltılı. Hepsi sürekli hareketli: yüzen, dalgalanan, kayan, daktilo, çapraz daktilo (sırayla döner). Yüzü kapatmayacak köşeye otomatik yerleşir.
- **REDDEDİLENLER (asla kullanma):** titreme/shake, zoompan, ağaç-yaprak sallanması (bulanıklık yaptı), odak kayması, düşen yaprak, kıvılcım, resim/video içine model tarafından yazı yazdırmak, sabit duran yazı, düz/ince sans fontlar.

## Kurulum (bir kere)
- ffmpeg + ffprobe PATH'te olmalı.
- Python 3.10+:
  `pip install rembg onnxruntime "opencv-python>=4.8" numpy pillow`
- İlk çalıştırmada rembg `isnet-general-use` modelini indirir (~170 MB, internet gerekir).

## Kurgu düzeni (döngü)
- Ürünün kendi videosu VARSA: Resim 5 sn → Ürün videosu 5 sn → Resim 5 sn → Ürün videosu 5 sn → AI video 8 sn (28 sn tekrar). Ürün videosu gereken uzunluğa otomatik yavaşlatılır.
- Ürün videosu YOKSA: Resim 5 → Resim 5 → Resim 5 → AI video 8 (23 sn tekrar).
- Son slot 2.5 sn'den kısaysa bir öncekine eklenir. Süre sesin süresidir.
- Prompt numaralandırması bu döngüye göredir (ör. ürün videosuz partta 4, 8, 12… videodur, diğerleri resim).

## Bir part nasıl yapılır
1. Part klasörü oluştur, içine koy: part sesi (1 adet mp3), resimler, AI videoları, varsa ürün videosu, `yazilar.txt`.
   Dosya adındaki SON sayı prompt numarasıdır: `T_13.jpg` → 13, `e_4.mp4` → 4.
2. cfg üret:
   `python make_cfg.py <klasor> --cikti GUDE_part02.mp4 [--urun urun.mp4] --toz 1,2,7`
   Eksik görsel uyarısı çıkarsa kullanıcıya söyle ve bekle.
3. Kullanıcı BAŞLA deyince:
   `python render.py <klasor>/cfg.json` → `base.mp4` (görüntü + geçişler, yazısız)
   `python textpass.py <klasor>/cfg.json` → final mp4 (yazılar + ses)
4. Kontrol: her yazının başlangıcından +3 sn sonraki kareyi al, kontak sayfası yap, hiçbir yazının yüze binmediğini ve okunduğunu gör. Sonra teslim et.

Yeniden render: `seg/` içindeki ilgili segmenti silip render.py'yi tekrar çalıştır (diğerleri yeniden yapılmaz). Yazıları yeniden yapmak için sadece textpass.py.

## cfg.json alanları
`dur` ses süresi · `cycle` döngü · `assets` medya klasörü (cfg'ye göre, varsayılan `.`) · `imgs` resim numaraları sırayla · `imgfiles` numara→dosya · `move` numara→hareket (istersen elle değiştir, sahneye uygun olsun) · `vids`/`vidfiles` AI videoları · `prod` ürün videosu (varsa) · `dust` toz konacak resim numaraları · `audio` · `texts` · `out`.

## yazilar.txt formatı
```
# yorum satırı
ANAHTAR|başlangıç_sn|YAZI|-
P1|0|GÜDE · 8 TONNEN|-
P2|5|FÜR DICKE EICHE|-
P4V|15|PASST DIE STECKDOSE?|-
```
- Her slota (resim/video) bir yazı. Başlangıç saniyesi o slotun başlangıcı olmalı (ürün videosuz: 0, 5, 10, 15, 23, 28, 33, 38, 46…; ürün videolu: 0, 5, 10, 15, 20, 28…). Yazı slot başından 0.4 sn sonra girer, slot bitmeden 0.25 sn önce çıkar.
- Yazılar Almanca, BÜYÜK HARF, 2–4 kelime, o anda seslendirmede söylenen şeyin özeti. Son sütun `-` (konum otomatik).
- `≈` gibi özel karakterler fontlarda var; LibreBaskerville kullanma (≈ yok).

## Dosyalar
- `make_cfg.py` — klasörden cfg.json üretir
- `render.py` — segmentler + ışıklı geçiş → base.mp4
- `textpass.py` — hareketli yazılar + ses → final
- `fx/parallax2.py` — kilitli resim efekti
- `fx/parallax4.py` — aynı efekt + uçuşan toz (sadece `dust` listesi için çağrılır)
- `fonts/` — kullanılan 5 serif font · `models/yunet.onnx` — yüz tespiti
- `ornek/yazilar_ornek.txt` — Güde partından gerçek örnek
