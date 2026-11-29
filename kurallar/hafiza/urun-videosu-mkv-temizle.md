---
name: urun-videosu-mkv-temizle
description: "Ürün videosu (.mkv) önce temiz 25 fps mp4'e çevrilmeli; yoksa klip_bol --mci parçaları kısa çıkıyor ve plan sonunda kare donuyor"
metadata:
  node_type: memory
  type: project
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-24T22:00:53.812Z
---

07 pulsoksimetre (2026-11-25): kullanıcının getirdiği ürün videoları `.mkv`, içlerinde h264 çözme hatası var ("co located POCs unavailable"). `klip_bol.py --tur urun` (minterpolate mci) bu yüzden parçaları yarıda kesti: 5 sn olması gereken klipler 1,5-4,4 sn (ör. 125 yerine 38 kare). part05 ve part04 böyle teslim edilmişti; fark edilince yeniden üretildi.

**Why:** Plan 5 sn, klip kısa → son kare donar; kimse uyarmaz, teslim_tara bunu görmüyordu.

**How to apply:** Ürün videosunu klip_bol'dan ÖNCE `ffmpeg -i x.mkv -vf fps=25 -an -c:v libx264 -crf 14 -pix_fmt yuv420p x.mp4` ile çevir, mkv'yi urun_ham dışına al. Parçalardan sonra her klibin kare sayısını say (`ffprobe -count_frames`, 5 sn = ~125). İlgili: [[donma-olcumu]], [[urun-videosu-bos-kalmaz]].
