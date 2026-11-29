---
name: flow-video-iptal
description: "Flow videosu iptali KALICI DEĞİL: 06/07'de ürün planları için kullanılmadı; HOOK'a her zaman Flow videosu konur"
metadata:
  type: feedback
---

2026-11-23, video 06'da kullanıcı: "flow videoları ürünü doğru çıkartmıyor,
flow videoları iptal". Flow'da artık yalnız RESİM üretilir, video promptu
verilmez.

Hareketli (eski "flow") slotlar şöyle dolar:
- Ürünün kendi tanıtım videosu varsa onun yazısız, başka model içermeyen
  temiz aralıkları (`klip_bol.dilim_yaz`).
- Yoksa **ürün sahnesi**: `animasyon/src/UrunSahne.tsx`. Gerçek ürün
  fotoğrafı `hat/dekupe.py` ile dekupe + Real-ESRGAN ile 4x; video
  klasöründe `urunsahne/partNN.png` (render.py public'e kopyalar). Planda
  `urunSahne: {urun, arka, yon, boy, x}`; arka plan partın kendi resmi,
  bulanık. Ürün yaklaşır, hafif yatar, ışık süzmesi + parçacık.
- Hook: Flow yerine resim (06'da `uret/hook_RESIM.txt`, 4 resim).

3B döndürme denendi (TRELLIS/Hunyuan3D, HF Spaces): hesapsız ZeroGPU
kotası doldu, Hunyuan doku servisi bozuk. Kullanıcı 2B ile devam dedi.
Tekrar denenirse: TRELLIS önce `/start_session`, sonra `/preprocess_image`,
sonra `/generate_and_extract_glb`.

**Düzeltme (2026-11-24, 07):** Kullanıcı: "bir kereliğine iptal ettik, bu üründe hem video kısa hem ürün videoları var o yüzden flowa ihtiyaç duymadım ama girişe her zaman video koyacağız". Yani iptal genel kural değil; ürün videosu yetiyorsa Flow ürün planına gerekmez, yetmiyorsa sorulur. **Hook'a her videoda Flow videosu yazılır** (07: beş ürün birlikte, iki adet, aksiyonlu, bölünmeden).

**How to apply:** Hook için `_VIDEO.txt` HER ZAMAN yazılır; part'larda ürün videosu yetiyorsa Flow promptu üretme, prompt_taslak'tan çıkan
flow slotlarını yukarıdaki iki yolla doldur. İlgili: [[flow-sadece-urun]],
[[buyutme-dekupaj]]
