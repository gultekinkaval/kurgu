# Sablonlar (08 Starthilfe'den)

- `bolum_kur_sablon.py` — partin animasyon/urun sahnesi/urun adi kurulumu (hazirla / sonra / son adimlari)
- `yazi_sablon.py` — yazilari soylenen kelimeye baglar, panel yerlerini (x,y) duzeltir
- `sahneler_ornek.py` — resim sahnesi yazim ornegi

## Belgesel parcalari (2026-11-26, kullanici onayladi)

Plan alanlari (uretim/plan.json):
- `punch`: saniye — ani yakinlasma (ritim kirici), otomatik darbe sesi
- `buyutec`: {nx, ny, etiket, alt, taraf} — resmin uzerinde detaya yuvarlak buyutec (nx/ny resmin 0..1 koordinati)

Vurgu tipleri (plan.vurgu[].tip, metin "|" ile; noktalar [[50,50]] verilir):
- `egik`    "BASLIK|AD:deger:birim[:*];...|L?"      3B egik duzlemde veri cubuklari (kullanicinin en begendigi)
- `dokuman` "BASLIK|satir1;satir2;...|vurguSatirNo|vurgu metni|BUYUK YAZI"   kagit masada, fosforlu kalem, ifade havaya kalkar
- `karar`   "BASLIK|soru:cevap:ikon;..."           3B karar haritasi (final); ikon: lavabo boru simsek lamba kar cadir araba kutu

Bolum katmani:
- `{"tip": "bant", "bas": .., "sure": ..}` — ince sinematik bant; planlar bant kadar asagi kayar (kafa kesilmez). Hook ve Platz 1 icin.

Otomatik ses (Video.tsx -> BolumSesleri): urun adi = tok vurus, punch = darbe, karar = yukselen ses + tok + tiklar,
dokuman = tik + tok, egik = tiklar, panel = hafif tik. Gecis sesi YOK (kullanici begenmedi). Dosyalar animasyon/public/sfx/.
Teslim: `hat/teslim_birlestir.py <klasor> <bolum>` — efekt seslerini karisimla birlikte karistirir.
Her bolume cok hafif film dokusu (gren + isik sizmasi) otomatik biner.

## ornek09/ (09 Jump Starter, Tech EN, 2026-11-28)
09'un calisan kurulum betikleri: Amazon sahnesi (AmazonSahne.tsx), urunSahne efektleri (hud/enerji/huzme),
hook ayari, yazi baglama. Yeni videoda kopyalanip klasor adi/urunler degistirilir.
