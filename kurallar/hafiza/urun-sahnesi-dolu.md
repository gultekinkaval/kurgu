---
name: urun-sahnesi-dolu
description: "Ürün sahnesi (UrunSahne, dekupe ürün) dolu dolu olacak — sol üstte animasyon + sağ altta yazı, ya da üründen çıkan animasyon; tek başına dönen ürün yok"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-25T21:45:47.113Z
---

2026-11-25 (08 Starthilfe): Ürün videosu olmayan ürün için kullanıcı ürün sahnesini (dekupe fotoğraf, `UrunSahne.tsx`) seçti ama: "sen sahneyi çok boş bırakıyorsun; sol üstte animasyon, sağ altta yazı olabilir, ya da üründen çıkan bir animasyon olabilir; ürün sahnesi dolu dolu olacak".

**Why:** 07'de ürün sahneleri ürün + bulanık arka plandan ibaretti; kullanıcı boş buldu (bkz. [[urun-videosu-bos-kalmaz]]).

**How to apply:** Her ürün sahnesi planında en az iki katman: (a) sol üstte konuya özel animasyon VE sağ altta kısa yazı, ya da (b) üründen çıkan animasyon (lambadan ışık konisi, klemenslerden akım/kıvılcım çizgisi, ekrandan yükselen değer, kablodan cetvel). Katmanlar ürünü kapatmaz. **Tarz (kullanıcı, aynı gün): "çocukça çizgi film gibi olmayacak, gerçekçi, profesyonel, film sahnesi gibi".** Yani: gerçek ışık fiziği (hacimli ışık konisi, toz/sis içinde huzme, lens parlaması, sıcak/soğuk renk ısısı), sığ alan derinliği, ince HUD/teknik çizgi (07 "cizgi" tarzı), sinematik renk derecelendirme, ağır ve yumuşak kamera. Yasak: düz renkli dolgu şekiller, karikatür kıvılcım/yıldız, zıplayan ikon, emoji, oyuncak gibi çizim. Sahne render'dan önce tek kareyle gösterilir.

**08 part01 sonrası (kullanıcı):** "ürüne koyduğun animasyonlar çok basit; daha aksiyonlu, daha profesyonel olmalı". Tek ışık konisi / ince akım çizgisi / halka / tarama YETMEDİ. Bundan sonra: ürün dinamik girer (kayarak + itme), elektrik deşarjı (dallanan, titreşen ark + flaş + şok halkası), hacimli ışık huzmeleri + lens parlaması, sırayla açılan 2-3 çağrı (sayan rakamlar), zeminde yansıma/dalga. Yeni partta önce demo göster.
**Demo sonucu (2026-11-26):** UrunAksiyon.tsx'teki huzme, enerji, hud BEĞENİLDİ ("güzel, geliştir kendini"); desarj (dallanan şimşek arkları) BEĞENİLMEDİ → kullanma. Şimşek/ark yerine gerekirse gerçekçi akım: kablo boyunca akan ışık, sayaç.
Aynı partta hubraum paneli adamın kafasına bindi: yüz tespiti bulamayınca (x=0,50) elle "sağa" verdim, kareye bakmadan. Panel yeri her animasyon planında KAREYLE doğrulanır. İlgili: [[flow-video-iptal]], [[videoya-ozel-animasyon]].
