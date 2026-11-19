# MONTAJ HATTI

Metin ve görselden bitmiş videoyu üreten zincir.

## Klasör düzeni

```
kurgu/
  hat/                       ← montaj hattı betikleri
  video/
    02_konu_adi/             ← bir video = bir klasör
      metin.txt              ← tam script (hook + 5 part + final)
      promptlar.txt          ← görsel promptları, cümleye bağlı
      ses/                   ← DIŞARIDAN gelen seslendirme (varsa öncelikli)
        hook.mp3  part05.mp3 ... part01.mp3  final.mp3
      gorsel/<bolum>/        ← o partın görselleri
      klip/<bolum>/          ← o partın ÜRÜN videoları (ham, hat 5 sn'ye keser)
      flow/<bolum>/          ← o partın Flow videoları
      muzik/                 ← 2-3 dk'lık enstrümantal parçalar
      uretim/                ← ara çıktılar (hat üretir, elleme)
        ses/                 ← part başına seslendirme
        zaman/               ← part başına zaman damgaları
        hazir/               ← kesilmiş ve doldurulmuş görseller
        plan.json            ← videonun tam planı
        parca/               ← render edilmiş partlar
      SONUC.mp4
```

## Kurgu ritmi

Her plan 5 saniye. Sekiz planlık döngü, part boyunca tekrarlar.
Hangi döngünün kullanılacağını `klip/<bolum>/` klasörü belirler:

| Partta ürün videosu | Döngü (8 plan = 40 sn) | ~195 sn'lik partta |
|---|---|---|
| **var** | 5 resim · **2 ürün videosu** · **1 Flow** | 24 resim · 10 klip · 5 Flow |
| **yok** | 7 resim · **1 Flow** | 34 resim · 5 Flow |

Flow videosu pahalı (8 sn = 12 kredi), resim bedava. Hareket yükünü
kamera hareketi ve animasyon taşır, Flow videosu ritim kırıcıdır.

Ürün videoları ham gelir; hat her birinden 5 sn'lik parça keser.

## Aşamalar

Her aşama ayrı çalıştırılabilir. Bir aşama bozulursa yalnızca o
tekrarlanır, baştan başlamaya gerek yoktur.

| Aşama | Komut | Ne yapar |
|---|---|---|
| 0 | `durum` | Hangi partta ne eksik — tek tabloda gösterir |
| 1 | `seslendir` | Metni ElevenLabs'e gönderir, part başına ses üretir. **`ses/` doluysa atlanır.** |
| 2 | `zamanla` | Sesi Whisper'dan geçirir, her cümlenin saniyesini çıkarır |
| 3 | `plan` | Metin + zaman + promptları birleştirip `plan.json` üretir |
| 4 | `gorsel` | Görselleri keser, arka planı doldurur |
| 5 | `kontrol` | **Her plandan bir kare, tek sayfada.** Render'dan önce göz gezdirme |
| 6 | `render` | Remotion planı okuyup partları render eder |
| 7 | `ses` | Seslendirme + müzik + efektleri karıştırır |
| 8 | `birlestir` | Partları, intro'yu ve sesi birleştirir |

Hepsini sırayla çalıştırmak için `tumu`.

## plan.json

Videonun tamamını tarif eder. Elle açılıp düzeltilebilir.

```json
{
  "video": { "ad": "...", "sure": 1170.0, "fps": 25, "en": 1920, "boy": 1080 },
  "bolumler": [
    {
      "tur": "hook",
      "bas": 0.0, "bit": 17.2,
      "ses": "uretim/ses/hook.mp3",
      "planlar": [ ... ],
      "katmanlar": [ ... ]
    },
    {
      "tur": "part",
      "no": "05",
      "urun": "Scheppach HL460",
      "rol": "BUDGET",
      "bas": 17.2, "bit": 206.4,
      "etiket": ["* 4 t Spaltkraft · liegend", "..."],
      "planlar": [
        {
          "gorsel": "p02.png",
          "bas": 21.0, "bit": 26.0,
          "kamera": "iceri",
          "derinlik": 1.0,
          "yazi": { "metin": "Weniger bücken", "hareket": "sirali", "yer": "solUst" },
          "vurgu": [
            { "tip": "halka", "merkez": [30,70], "etiket": [16,48],
              "metin": "fünfzehnhundert Watt", "bas": 0.6, "sure": 3.4 }
          ]
        }
      ],
      "katmanlar": [
        { "tip": "baslik", "bas": 17.2, "sure": 13.0 },
        { "tip": "etiket", "bas": 32.2, "sure": 20.0 },
        { "tip": "altbant", "metin": "👇 PRODUKTLINKS...", "bas": 53.0, "sure": 6.0 },
        { "tip": "abone", "bas": 60.0, "sure": 5.5 },
        { "tip": "baslik", "bas": 66.5, "sure": 139.9, "ikinci": true }
      ]
    }
  ],
  "muzik": { "dosya": "muzik/bed.wav", "yukselmeler": [[206.4,210.4], [...]] }
}
```

## promptlar.txt biçimi

Her prompt hangi cümleye ait olduğunu söyler. Saniye yazılmaz —
seslendirme üretilince hat kendisi hesaplar.

```
> Den Hub stellst du stufenlos ein
gorsel: p06.png
kamera: disari
yazi: Stufenlos einstellbar | dalga | solAlt
vurgu: halka 30,70 -> 16,48 | fünfzehnhundert Watt

> Mehr als fünfzig Bestellungen
gorsel: p18.png
kamera: yanlamasina
yazi: Über fünfzig im Monat | nefes | sagAlt
```

Alıntı birebir olmak zorunda değil, birkaç kelime yeter.
Hat onu altyazıda arar ve saniyesini bulur.
