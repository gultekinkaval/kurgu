---
name: calisma-bicimi
description: "Üstüne koya koya gidiyoruz — kullanıcı bir parta 'tamam' deyince o hali git etiketiyle işaretle, beğenilmeyen denemeden oraya dön"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-19T21:14:30.718Z
---

Kullanıcının 2026-11-20'de koyduğu çalışma mantığı: **"üstüne koya
koya gideceğiz, doğru bir yeri yakalayacağız, o kalacak, en son
profesyonel videoyu yakalayacağız."**

Uygulaması:
- Kullanıcı bir parta "tamam, bitti, elleme" dediği anda o hali
  `git tag -a onayli-<part>` ile işaretle. İlk işaret:
  `onayli-part03`.
- Beğenilmeyen bir denemeden sonra tartışma yok, o etikete dönülür.
- Onaylanan parta BİR DAHA DOKUNMA. 19 Kasım'da part05'i onayladıktan
  sonra test için yeniden render ettim, haklı olarak kızdı. Denemeler
  scratchpad'e **tek kare** olarak çıkar, `teslim\` klasörüne elini
  sürme.

**Kullanıcının söylemediğini yapma.** Aynı gün üç kez bunu yaptım:
"alttaki sarı yazıyı büyüt" dedi, ben yazıyı büyütüp başlığın ve sağ
etiketlerin rengini de değiştirdim. Gözüne bir hata çarparsa yapmadan
önce söyle, "şunu da gördüm, düzelteyim mi" diye sor.

**Tarif etmeyi bırak, göster.** Kullanıcı kafasındakini kelimeye
çeviremiyor, ben de yanlış anlıyorum; bir tur 20 dakika render yiyor.
Aynı 15 saniyeyi birkaç ayrı kurguyla çıkarıp numaralayarak göster,
o bir sayı söylesin.

**Render'a girmeden sor** (2026-11-21). Kullanıcı açıkça "render et"
demediyse render başlatma, önce sor. **Uzun sürecek bir iş başlatmadan
önce söyle** ne yaptığını ve ne kadar süreceğini — uzun sessizlikte
kullanıcı render'a girdin sanıyor.

**Koda her dokunuştan sonra `hat	est_klip.py`** (2026-11-21). Sabit
10 sn test klibi render edilip ölçülür; "TEST KALDI" ise kullanıcıya
hiçbir şey gösterilmez. Sebep: her değişiklikte başka bir yer
bozuluyordu, kullanıcı "kuralları neden sabit kullanamıyorsun, nasıl
günde iki video çıkaracağız" dedi.

İlgili: [[script-kurallari]], [[donma-olcumu]]

**Koda her dokunuştan sonra `hat\test_klip.py`** (2026-11-21). Sabit
10 sn test klibi render edilip ölçülür; "TEST KALDI" ise kullanıcıya
hiçbir şey gösterilmez. Sebep: her değişiklikte başka bir yer
bozuluyordu; kullanıcı "kuralları neden sabit kullanamıyorsun, nasıl
günde iki video çıkaracağız" dedi.
