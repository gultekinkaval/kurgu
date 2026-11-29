# Kurallar ve kurulum yedeği

Videolar yüklendikten sonra silinir; kalıcı olan **kurallar ve kurulumdur**. Bu depo (gizli GitHub) onları tutar.

## Depoda olanlar
- `kurallar/hafiza/` — Claude'un hafızasındaki bütün kurallar (51+ dosya, dizini `MEMORY.md`). Asıl yeri `~/.claude/projects/C--Users-MS--Desktop-kurgu/memory/`; buraya `python hat/kurallari_yedekle.py` ile kopyalanır.
- `.claude/skills/kurgu-hatti/` — kurgu hattı skill'i (sıra, tarz, teslim kontrolleri).
- `SARTNAME.md`, `ANIMASYON_TARZI.md`, `URETIM_HIZI.md`, `YENILIKLER.md`, `OKUBENI.md`, `flow_promptlari.md` — kurallar ve tarz.
- `hat/` (betikler, şablonlar), `animasyon/src/` (Remotion bileşenleri), kök betikler.
- Sabit varlıklar: `animasyon/public/fonts/`, `animasyon/public/sfx/`, `animasyon/public/*.ttf`, logo, `intro_4sn.mp4`; `kit/ortak/` (intro, referans adam resmi).
- `.env.ornek` — anahtarsız şablon. Gerçek `.env` **asla** depoya girmez.

## Depoda olmayanlar (yeniden kurulur)
- `.env` — ElevenLabs/Apify anahtarları: sitelerinden yeniden alınır.
- `kit/araclar/` (~500 MB, indirilebilir hazır programlar):
  - `realesrgan/` — Real-ESRGAN ncnn-vulkan Windows sürümü (github.com/xinntao/Real-ESRGAN → Releases → `realesrgan-ncnn-vulkan-...-windows.zip`).
  - `rife/` — RIFE ncnn-vulkan Windows sürümü (github.com/nihui/rife-ncnn-vulkan → Releases).
- `.venv/` ve `animasyon/node_modules/` — `kurallar/requirements.txt` ve `animasyon/package-lock.json` ile birebir aynı sürümler kurulur.
- Videoya özel her şey (görseller, sesler, render, teslim).

## Yeni bilgisayarda geri yükleme
1. `git clone https://github.com/gultekinkaval/kurgu.git`
2. `kurallar/hafiza/*.md` → `~/.claude/projects/<proje-klasörü>/memory/` içine kopyala.
3. `.env.ornek` → `.env`, anahtarları doldur.
4. `kit/araclar/` programlarını indir; `animasyon` içinde `npm ci`; `python -m venv .venv` + `.venv\Scripts\pip install -r kurallar/requirements.txt`.
