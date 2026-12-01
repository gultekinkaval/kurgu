---
name: apify-hatirlat
description: HATIRLAT — 10 Steckdose videosu bitince kullanıcıya Apify (Amazon ürün/yorum + YouTube rakip analizi) kurulumunu hatırlat
metadata:
  node_type: memory
  type: project
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-29T09:54:22.643Z
---

2026-11-29 kullanıcı: "bu video bitince hatırlat yapalım" (Apify ile analiz). 10_steckdose_de teslim edilince (final dahil) ilk iş olarak hatırlat.

Plan: kullanıcı apify.com hesabı açar, API anahtarı `.env`'e girer. Sonraki videonun ürün araştırmasında dene: (1) Amazon kategori ilk ~50 ürün — fiyat, puan, yorum sayısı, "geçen ay X+ satın alındı", bestseller sırası, teknik tablo → beş ürünün tablosunu yan yana koyup tutarsızlık bul (10'daki "7,5 A / 16 A" gibi); (2) yorum analizi — en çok şikâyet/övgü; (3) YouTube arama ifadesinde en çok izlenen videolar → kapak/başlık. Özeti metni yazan Claude'a ver ([[script-baska-claude]]).

**Why:** Ürün seçimi, metin açısı ve kapak/başlık araştırması elle yapılıyor; vidIQ kredi yiyor.
**How to apply:** Ücretsiz kota ~5 $/ay; her çekimden önce maliyeti söyle, onay al ([[kapak-baslik-veriyle]], [[urun-secim-filtresi]]). Amazon'da küçük çaplı çekim.

Ek (2026-11-29): Kullanıcı "beni en çok uğraştıran şeylerden biri ürün bulmaydı" dedi — öncelik ÜRÜN SEÇİMİ. Akış: ürün türü kararı → amazon.de arama/kategori → ilk 50–100 ürün tablosu (link, ASIN, fiyat, yıldız, yorum sayısı, "geçen ay X+", bestseller sırası, rozet) → "sık iade edilen" ve linki alınamayanlar ayıklanır → en çok satan / en yüksek puan / birleşik puan sıralı kısa liste + ortaklık etiketli linkler. Ücretsiz yedek: tarayıcıda Amazon Bestseller ilk 100.

KURULDU (2026-11-29): APIFY_TOKEN kurgu/.env içinde (git dışı, doğrulandı), FREE plan, aylık 5 $ kredi. Sıradaki: ürün bulma betiği — ilk Auslese konusunda dene, çekimden önce maliyet söyle.

BETİK HAZIR (2026-12-01): `hat/amazon_veri.py` (aktör junglee~amazon-crawler, PAY_PER_EVENT, FREE'de sonuç başı 0,005 $; 50 ürünlük arama ~0,25 $). `--onay` olmadan yalnız maliyet yazar. Gerçek çekim henüz denenmedi — ilk ürün araştırmasında kullanıcı onayıyla dene.
