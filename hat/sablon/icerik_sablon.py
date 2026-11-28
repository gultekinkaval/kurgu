"""promptlar/icerik.py SABLONU — her videoda kopyalanir, bolum bolum doldurulur.
hat/iskelet.py animasyon yerlerini SIRAYLA bu listelerden doldurur (Amazon karti -> urun sahnesi -> ikili -> akis -> urun sayfasi).
Bir partta her turden kac tane gerektigini gormek icin:  iskelet.py <klasor> <bolum> --goster
Eksik kalirsa iskelet.py soyler, denetim teslimi durdurur. Resim koordinatlari (nx, ny) RESME BAKILARAK verilir.

Metin bicimleri (Belgesel2.tsx ile ayni):
  galeri     "BASLIK|resim1;resim2;..."                       [0] partin basi, [1] "siradaki urun"
  amazonkart "resim|iw|ih|nx|ny|ETIKET|ALT"                   mercek nx,ny'ye iner (0..1)
  ikili      "resimA|resimB|ETIKET|ALT"
  akis       "iw|ih|nx|ny|ETIKET|ALT|secilen|resim1;resim2;..."   (yan/capraz iskelet ekler)
  dokuman    "URUN BASLIGI|satir;satir;...|vurguSatirNo|vurgu|BUYUK YAZI|ALT|Product information|urunsahne/partNN.png|www.amazon.com|N ratings"
  urunsahne  {"etiket": {"metin": .., "alt": ..}}  ya da  {"cagrilar": [{"metin": .., "alt": .., "nokta": [x, y]}]}
             (efekt hud/enerji/huzme sirayla iskeletten gelir)
  karar      yalniz final: "BASLIK|soru:cevap:ikon;..."
"""
ICERIK = {
"part01": {
  "ad": "URUN ADI",
  "urun": {"resim": "urunsahne/part01.png", "oran": 1.0, "nokta": {"huzme": [0.5, 0.2]}},
  "galeri": ["URUN · WHAT THE LISTING SAYS|urunsahne/amz_part01_0.png;urunsahne/amz_part01_1.png;urunsahne/amz_part01_2.png",
             "NEXT · SIRADAKI URUN|urunsahne/amz_part02_0.png;urunsahne/amz_part02_1.png;urunsahne/amz_part02_2.png"],
  "amazonkart": [],
  "urunsahne": [],
  "ikili": [],
  "akis": [],
  "dokuman": [],
},
}
