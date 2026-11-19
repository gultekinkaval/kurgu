# Kurgu araçları

Kurulum tarihi: 14 Kasım 2026

| Araç | Sürüm | Nerede |
|---|---|---|
| FFmpeg | 9.0.2 | Sistem geneli (`ffmpeg`, `ffprobe`) |
| Python | 3.12.10 | Sistem geneli (`py -3.12`) |
| faster-whisper | 1.2.1 | `.venv` içinde |
| Node.js | 26.13.1 | Sistem geneli (`node`, `npm`) |
| Remotion | 4.0.543 | `animasyon/` içinde |
| NVIDIA sürücü | 621.24 (Studio) | Sistem geneli |

GPU hızlandırma açık: GTX 1650 hem FFmpeg'in NVENC kodlayıcısında hem de
Whisper'da kullanılabiliyor.

## Scheppach HL460 kurgusu

Sonuç: `Scheppach_HL460_kurgu.mp4` (1920x1080, 25 fps, 3 dk 15 sn)

Yapı:

- **Ses:** `1 Scheppach HL460.mp3` + 7 geçiş, 6 vurgu efekti
- **Dolgu görüntü:** `Scheppach.mp4` 2,6 kat yavaşlatılmış (ara kare üretimiyle),
  5'er sn parçalanıp aralarına 0,5 sn çapraz geçiş konmuş
- **Fotoğraf:** `scheppach.jpg` üzerine iki yavaş hareket, ölçülerin ve
  "100 Scheite" iddiasının konuşulduğu anlara denk getirilmiş
- **B-roll:** 7 klip, üzerlerindeki Almanca yazıların karşılığı olan cümlelere
  oturtulmuş (sert kesme — çapraz geçiş zamanlamayı kaydırırdı)

B-roll yerleşimi:

| Klip | Saniye | Seslendirmede |
|---|---|---|
| b 3 | 24,54 | Welche Zahlen... |
| b 6 | 50,88 | Den Hub stellst du stufenlos ein |
| b 9 | 72,46 | abonnier gern den Kanal |
| b 12 | 102,08 | aus derselben Familie |
| b 15 | 134,88 | Es ist eine Herstellerangabe |
| b 18 | 154,10 | 50 Bestellungen, 4 Sterne |
| b 21 | 188,10 | Der nächste... steht aufrecht |

Yardımcı dosyalar: `sessiz/` (tüm kliplerin ses izi çıkarılmış kopyaları),
`1 Scheppach HL460.srt` (Whisper'ın ürettiği Almanca altyazı),
`gecisli_birlestir.ps1` (parçalama ve geçiş betiği).

## Kesme — FFmpeg

Yeniden kodlamadan kes (hızlı, kesme noktası en yakın anahtar kareye oturur):

```
ffmpeg -ss 00:01:20 -to 00:02:35 -i girdi.mp4 -c copy kesit.mp4
```

Tam kare hassasiyetiyle kes (yeniden kodlar, yavaş):

```
ffmpeg -ss 00:01:20 -to 00:02:35 -i girdi.mp4 -c:v libx264 -preset slow -crf 18 -c:a aac kesit.mp4
```

Birleştir (önce dosya listesi hazırla):

```
ffmpeg -f concat -safe 0 -i liste.txt -c copy birlesik.mp4
```

`liste.txt` içeriği: her satırda `file 'C:\yol\parca1.mp4'`

## Altyazı — Whisper

```
.venv\Scripts\python.exe altyazi.py video.mp4
```

`.srt` dosyasını videonun yanına yazar. Seçenekler:

- `--dil en` — dili elle ver (`auto` ile otomatik algılat), varsayılan `tr`
- `--model small` — daha hızlı ama daha az isabetli, varsayılan `large-v3-turbo`
- `-o cikti.srt` — çıktı yolu

Altyazıyı videoya gömmek:

```
ffmpeg -i video.mp4 -vf subtitles=video.srt -c:a copy altyazili.mp4
```

## Animasyon — Remotion

```
cd animasyon
npx remotion studio          # tarayıcıda canlı önizleme
npx remotion render Animasyon out/video.mp4
```

Kompozisyonlar `animasyon/src/Root.tsx` içinde tanımlı, animasyonun kendisi
`animasyon/src/Animasyon.tsx` içinde.

Remotion lisansı: bireyler ve en fazla 3 kişilik şirketler için ücretsiz.

## GPU hızlandırma

### FFmpeg

Yeniden kodlama gerektiren işlerde GPU'yu kullan — `libx264` yerine
`h264_nvenc`, çok daha hızlı:

```
ffmpeg -i girdi.mp4 -c:v h264_nvenc -preset p4 -cq 23 -c:a copy cikti.mp4
```

Daha küçük dosya için HEVC: `-c:v hevc_nvenc`. Kalite ayarı `-cq`, düşük
değer daha iyi kalite (18–28 arası mantıklı).

Not: kesme işlemi `-c copy` ile zaten kodlama yapmadığı için GPU'ya gerek
duymaz, orası hep hızlıdır.

### Whisper

`altyazi.py` GPU'yu kendiliğinden algılar, bir şey yapman gerekmez.
Zorlamak için `--cihaz cuda`, işlemciye düşürmek için `--cihaz cpu`.

82 saniyelik bir ses dosyasında ölçtüğüm fark (model yükleme süresi dahil):

| Cihaz | Süre |
|---|---|
| GPU (cuda) | 35,5 sn |
| İşlemci (cpu) | 60,4 sn |

GPU belleği 4 GB. `large-v3-turbo` rahat sığıyor, ama aynı anda oyun veya
ağır bir uygulama açıksa bellek yetmeyebilir — o durumda `--cihaz cpu` veya
`--model small` işe yarar.

### Bağımlılık notu

CUDA'nın çalışması için `nvidia-cublas-cu12` ve `nvidia-cudnn-cu12` paketleri
`.venv` içine kuruldu. Windows bu DLL'leri kendiliğinden bulmadığı için
`altyazi.py` açılışta kendi arama yoluna ekliyor. Kendi betiğini yazarsan
aynı şeyi yapman gerekir, yoksa `cublas64_12.dll bulunamadı` hatası alırsın.
