---
name: flow-takma-hareketi-yok
description: "Flow'da elde tutulan küçük ürün şekil değiştiriyor ve boş duvara takılıyor — takma/çıkarma yok, priz/yuva açıkça tarif, \"rigid object, never morph\""
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-28T18:49:13.581Z
---

2026-11-28 (10 Steckdose hook) kullanıcı: "flow videoları sorunlu; prizi boş duvara takıyor, ikinci videoda elindeki priz şekil değiştirip öyle prize takıyor".

**Why:** Flow el–nesne etkileşimini (takma, sokma, çıkarma) beceremiyor; yuva tarif edilmezse duvarı düz uyduruyor, eldeki küçük ürün hareket ettikçe şekli kayıyor.
**How to apply:** Flow promptunda takma/çıkarma eylemi YAZMA: ürün zaten takılı başlar, adam yanında tepki verir; cihaz kablosu "already plugged into". Yuvayı açıkça tarif et (Almanya: "round white Schuko socket on a square white faceplate mounted on the wall", "never against a bare wall"). Her Flow'a "rigid object, shape/size/colour never change, never morph" cümlesi. Eldeki ürün "held still/firmly". Resimde takma sahnesi olursa da priz/uzatmayı yaz. 10'da `promptlar/sahne10.py` FLOW_KURAL. İlgili: [[flow-sadece-urun]], [[flow-prompt-adam]].

Ek (2026-11-29): "zaten takılı + prizi tarif et" de TUTMADI — Flow fişi TERS taktı (pimler dışarı, priz yüzü duvara), yan yapıştırdı. Sebep: referans resim pimleri öne çıkarıyor. KESİN KURAL: Flow'da ürün HİÇBİR YERE TAKILI DEĞİL (duvar prizi/uzatma yok); masada/rafta/tezgâhta durur; priz yüzü kameraya ya da yukarı, pimler geriye/aşağı. Promptta "wall socket" cümlesi bile geçmesin, duvar sahnesi çağırıyor. Referans: beyaz zeminde tek ürün (video/<klasör>/referans/).

Ek (2026-11-30, 11 Inhalator hook): Flow sisi YANLIŞ YERDEN çıkardı, ağızlıkları bozdu. Sisi KALDIRMAK çözüm değil (kullanıcı: ürünün ucundan hava çıkmıyor + giriş şaşalı olmalı). Çözüm: sisin yeri BAŞLANGIÇ KARESİNDE sabitlenir (resimde sis yalnız ağızlığın açık ucundan, ağızlık şekliyle tarif), video "exactly the spot it comes from in the starting image, and nowhere else" der. Kare yanlışsa video da yanlış; önce kareyi doğrula.
