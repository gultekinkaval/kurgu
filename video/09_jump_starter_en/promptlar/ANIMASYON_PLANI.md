# 09 Jump Starter (Premium Tech, EN) — animasyon planı

Tez: **Kutunun önündeki tepe (peak) Ampere pazarlama; işe yarayan sayı sayfanın altındaki tabloda.**
Kurşun asitte peak'i yarıya böl (Stanley 1000 → 500). Lityumda Ampere'yi unut, mAh'ye bak.

Dil İNGİLİZCE: Starthilfe.tsx bileşenlerindeki Almanca etiketler (HUBRAUM, AMPERE LAUT SEITE, GEWICHT, BENZIN…)
`dil()` ile İngilizceye çevrilecek; ağırlık lb, rakam biçimi 1,500 · 1.1.

## Kullanılacak animasyonlar

| Tip | Ne | Nerede |
|---|---|---|
| `amperesalat` | Aynı cihazın farklı Ampere değerleri | P5: 3,000 A BOX FRONT / 600 A SPEC TABLE / 600 A LISTING TITLE |
| `dokuman` (3B) | Sayfa alıntısı, fosforlu kalem, ifade havaya kalkar | P5 "spec table says 600", P2 "500 instant amps", P1 "same 1,000 in peak and cranking slot" |
| `egik` (3B) | Eğik düzlemde veri çubukları | P4 mAh: AstroAI 8,000 vs NOCO 2,150; P2 1,000 peak → 500 instant; FINAL mAh sıralaması (5 cihaz) |
| `hubraum` | Benzin / dizel litre | P4 ve P1 "6 L gas / 3 L diesel" (aynı kalıp cümle) |
| `gewicht` | Terazi | P5 1.1 lb, P3 18 lb, P1 2.4 lb |
| `kaelte` | Soğukta lityum kapasite kaybı | P5 "condition is cold" |
| `bewertung` | Yorum sayısı | P1 130,000+, P2 4.3 ★ (en düşük, saklamıyoruz) |
| `zwoelfvolt` benzeri / yeni `oran` | 1,000 → 500 "HALF" | P2 ana an + FINAL |
| `karar` (3B harita) | Final: "Lead acid? → halve the peak" / "Lithium? → read mAh" / "Mistake-proof? → NOCO" … | FINAL |
| `buyutec` | Gerçek ürün detayı (port, ibre, kompresör hortumu, klemens) | Her partta 1 |
| `punch` | Ani yakınlaşma | vurucu cümlelerde ("Here, you are.", "Read the boring one.") |
| `bant` | İnce sinematik bant | HOOK ve PART 01 başı |

## Ürün videosu / ürün sahnesi
- Videosu OLMAYAN: **DBPOWER (part05)** → bütün hareketli planlar aksiyonlu ürün sahnesi (huzme / enerji / hud), farklı açılar için Amazon resimlerinden dekupe.
- Clore videosu 480p → büyütülerek kullanılır, yumuşak görünürse ürün sahnesiyle değiştirilir.
- Stanley videosu yalnız 12 sn → parçaların çoğu ürün sahnesi.
- Üretici yazısı olan parçaların üstüne yazı konmaz; alt bant/abone/teknik kutu/başlık bu parçalardan kaçar (bolum_kur_sablon "son").

## Part başı
- Ürün adı girişi (DBPOWER DJS90 · BUDGET PICK …), tok vuruşla.
- HOOK'ta ve FINAL'de ince sinematik bant.
