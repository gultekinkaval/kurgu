# Videolara ne katabiliriz? — fikir listesi (3 Aralık 2026)

Kullanıcı işteyken düşünüldü, dönünce birlikte seçilecek. **Hiçbiri yapılmadı.**
Ölçüt kanalın kendi verisi: trafiğin %87'si öneri akışından geliyor, yani belirleyici olan
**tıklanma (kapak+başlık)** ve **izlenme süresi**. Kazandıran şey ürün değil, çerçeve
(bağımsızlık, tasarruf, "yanlış alma"). Reddedilmiş şeyler (3B araba, tek fotoğraftan odaya girme,
insanlı Flow, kapak görseli önerisi) listede yok.

Sıralama: kazanç / emek oranına göre. Emek = benim tarafımda kaç saatlik iş.

---

## 1. Her videodan 2-3 Shorts (dikey kısa video) — EN BÜYÜK KAZANÇ
- **Ne:** Hook + videonun en şaşırtıcı bilgisi ("Test birincisi neden sadece 2. sırada?") 9:16 dikey,
  30-50 sn. Elimizde zaten her şey var: ses, kelime zamanları, animasyonlar, resimler.
- **Neden:** Shorts öneri akışından ayrı bir kapı; uzun videoya izleyici taşır. Kanal öneriyle
  büyüyor, Shorts en ucuz öneri yüzeyi. Ek seslendirme gerekmez (mevcut sesten kesilir).
- **Emek:** Bir kez hat kurulur (`hat/shorts.py`: kırp, dikey yerleşim, büyük altyazı), sonra
  video başına ~15 dk. **Kurulum: 1 oturum.**

## 2. YouTube bölümleri (chapters) + açıklama metni otomatik
- **Ne:** `plan.json`'daki part başlangıçlarından açıklamaya hazır zaman damgaları:
  `0:00 Intro · 0:24 Platz 5: Sanitas SBC 22 · 2:21 Platz 4: …` + Amazon link sırası + kısa özet.
- **Neden:** Bölümler aramada ve öneride "ana anlar" olarak çıkıyor; izleyici sıralamaya atlayabildiği
  için erken çıkmıyor. Senin elle yazdığın iş de kalkar.
- **Emek:** Küçük. `hat/aciklama.py`, ~1 saat. Her videoda 10 saniye.

## 3. Almanca altyazı dosyası (.srt) yükleme
- **Ne:** Whisper zaten her bölüm için `uretim/zaman/*.srt` çıkarıyor. Bunları video sırasına göre
  tek bir dosyada birleştirip (hook + intro boşluğu + partlar + final) YouTube'a yüklenecek
  hâle getirmek.
- **Neden:** YouTube metni anlıyor (arama/öneri eşleşmesi), sessiz izleyen telefon kullanıcısı da
  takip ediyor. Otomatik altyazıdan daha doğru (ürün adları, rakamlar).
- **Emek:** Çok küçük, ~30 dk. Seslendirilmiş metne dokunmuyoruz, yalnız zaman kaydırma.

## 4. "Kimin için / kimin için DEĞİL" kartı (her part sonunda)
- **Ne:** Partın son resim planında iki satırlık kart: ✓ "Für schmale Handgelenke" /
  ✗ "Nicht für: App-Nutzer". Metinde zaten var ("Wenn du … liegst du hier richtig").
- **Neden:** Kanalın tek tutan eski videosu "Fehlkauf vermeiden!" (yanlış alma) açısıydı. Dürüst
  "alma" demek güven ve yorum getiriyor; Vital (sağlık) kanalında güven her şey.
- **Emek:** Yeni bir animasyon bileşeni, ~1 saat; sonra her videoda icerik.py'ye iki satır.

## 5. Final'de 5 ürünlük karşılaştırma tablosu (animasyonlu)
- **Ne:** Final'in "Kurz eingeordnet" anında 5 ürün yan yana, 4-5 satır (manşet aralığı, hafıza,
  app, öne çıkan yön), sırayla dolan hücreler. Şu an finalde yalnız galeri + 1-2 animasyon var.
- **Neden:** İzleyicinin ekran görüntüsü aldığı an bu; "kaydet / sonra bakarım" davranışı izlenme
  süresi ve kaydetme sinyali. Yorumlara "hangisi" sorusunu da besler.
- **Emek:** Orta. Bileşen genel yazılır (her videoda başka satırlar), ~2 saat.

## 6. Son ekran (end screen) için temiz alan
- **Ne:** Final'in son 20 saniyesinde ekranın sağ yarısını sakin bırakmak (galeri sola, yazı yok)
  ki YouTube'un "sonraki video + abone" kutuları animasyonun üstüne binmesin.
- **Neden:** Bir sonraki videoya geçiş = kanal içi oturum süresi, öneri algoritmasının en sevdiği
  sinyal. Şu an final dolu, kutular üst üste biniyor olabilir (bakmak lazım).
- **Emek:** Küçük, iskelet.py'de final için bir kural.

## 7. İzleyici nerede düşüyor? — veriyle kural
- **Ne:** YouTube Studio'dan izlenme süresi grafiği (sen ekran görüntüsü atarsın ya da vidIQ'nun
  kanal analizi) → düşüşün olduğu saniyeleri plana eşleyip hangi plan türünde (galeri? ürün sayfası?
  uzun yazı?) kaçtıklarını bulmak. Bulunanı iskelete kural olarak yazmak.
- **Neden:** Şimdiye kadar kuralların hepsi senin gözünden çıktı; izleyicinin gözünden çıkan ilk kural
  olur. En çok kazandıracak tek şey bu olabilir.
- **Emek:** Analiz ~1 saat/video. Veriyi senin getirmen lazım (Studio'ya ben giremem).

## 8. Fiyat sınıfı göstergesi (€ / €€ / €€€)
- **Ne:** Rakam yerine fiyat sınıfı rozeti (fiyat değişiyor, rakam yazamıyoruz). Part başı kartında
  ya da karşılaştırma tablosunda.
- **Neden:** Tasarruf teması kanalın kazanan teması; izleyici "pahalı mı" sorusunun cevabını
  arıyor, şu an hiç görmüyor.
- **Emek:** Küçük, ama sınıfı her videoda Amazon verisinden senin onayınla koymak gerekir.

---

## Benim önerim (başlangıç için 3 tane)
1. **Bölümler + açıklama** (2) ve **altyazı** (3): küçük iş, her videoda hemen kazanç, risk yok.
2. **Shorts hattı** (1): en büyük büyüme kapısı.
3. Veri gelirse **izleyici nerede düşüyor** (7): sonraki bütün kurallara yön verir.

Dönünce hangilerini seçersen, her biri için önce bir örnek çıkarıp gösteririm, sonra hatta kalıcı yaparım.
