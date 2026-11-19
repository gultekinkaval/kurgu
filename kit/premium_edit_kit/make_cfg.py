"""Bir part klasöründen cfg.json üretir.

Kullanım:
  python make_cfg.py <part_klasoru> --cikti PART_ADI.mp4 [--urun urun_videosu.mp4] [--toz 1,2,7] [--yazilar yazilar.txt]

Klasörde olması gerekenler:
  - 1 adet ses dosyası (.mp3 / .wav / .m4a)
  - Resimler (.jpg/.jpeg/.png/.webp). Dosya adındaki SON sayı prompt numarasıdır: T_13.jpg, h_13.jpg, 13.jpg -> 13
  - AI videoları (.mp4/.mov). Yine dosya adındaki son sayı prompt numarasıdır: e_4.mp4 -> 4
  - (varsa) ürünün kendi videosu: --urun ile adı verilir, AI videosu sayılmaz
  - yazilar.txt (ekran yazıları, formatı README'de)
"""
import argparse, json, os, re, subprocess, sys

IMG = ('.jpg', '.jpeg', '.png', '.webp')
VID = ('.mp4', '.mov', '.webm')
AUD = ('.mp3', '.wav', '.m4a', '.aac')
MOVES = ['in', 'lr', 'out', 'rl', 'in', 'up', 'lr', 'in', 'rl', 'out']


def num(name):
    m = re.findall(r'\d+', os.path.splitext(name)[0])
    return int(m[-1]) if m else None


def dur(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                   '-of', 'csv=p=0', path])
    return float(out)


ap = argparse.ArgumentParser()
ap.add_argument('klasor')
ap.add_argument('--cikti', required=True)
ap.add_argument('--urun', default=None, help='ürünün kendi videosu (dosya adı)')
ap.add_argument('--toz', default='', help='uçuşan toz eklenecek resim numaraları, örn 1,2,7')
ap.add_argument('--yazilar', default='yazilar.txt')
a = ap.parse_args()

d = os.path.abspath(a.klasor)
files = sorted(os.listdir(d))
auds = [f for f in files if f.lower().endswith(AUD)]
if len(auds) != 1:
    sys.exit(f'Klasörde tam 1 ses dosyası olmalı, bulunan: {auds}')
imgs, vids = {}, {}
for f in files:
    low = f.lower()
    if a.urun and f == a.urun:
        continue
    n = num(f)
    if n is None:
        continue
    if low.endswith(IMG):
        imgs[n] = f
    elif low.endswith(VID):
        vids[n] = f

if a.urun:
    cycle = [['img', 5], ['prod', 5], ['img', 5], ['prod', 5], ['vid', 8]]
else:
    cycle = [['img', 5], ['img', 5], ['img', 5], ['vid', 8]]

D = dur(os.path.join(d, auds[0]))
# kaç resim / video gerektiğini hesapla
need_i = need_v = need_p = 0
t = 0.0
while t < D - 0.01:
    for k, l in cycle:
        if t >= D - 0.01:
            break
        l = min(l, D - t)
        if k == 'img': need_i += 1
        elif k == 'vid': need_v += 1
        else: need_p += 1
        t += l

il = sorted(imgs)
vl = sorted(vids)
C = {
    'dur': round(D, 4), 'cycle': cycle, 'assets': '.',
    'imgs': il, 'imgfiles': {str(n): imgs[n] for n in il},
    'move': {str(n): MOVES[i % len(MOVES)] for i, n in enumerate(il)},
    'vids': vl, 'vidfiles': {str(n): vids[n] for n in vl},
    'dust': [int(x) for x in a.toz.split(',') if x.strip()],
    'audio': auds[0], 'texts': a.yazilar, 'out': a.cikti,
}
if a.urun:
    C['prod'] = a.urun
json.dump(C, open(os.path.join(d, 'cfg.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'Süre {D:.2f} sn | gereken: {need_i} resim, {need_v} video' + (f', {need_p} ürün parçası' if a.urun else ''))
print(f'Bulunan: {len(il)} resim, {len(vl)} video')
if len(il) < need_i or len(vl) < need_v:
    print('UYARI: eksik görsel var — eksik slotlara son resim/video tekrar konur.')
print('Yazdı:', os.path.join(d, 'cfg.json'))
