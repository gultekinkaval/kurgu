# 09 hook: plan_kur sonrasi elle oturtma. Resim ikiye: 0-4,7 yazi "3,000 A ON THE BOX", 4,7-10,0 ayni resim + gercek urun sayfasi.
import copy, json
p = 'video/09_jump_starter_en/uretim/plan.json'; d = json.load(open(p, encoding='utf-8'))
h = [b for b in d['bolumler'] if b['tur'] == 'hook'][0]
SON = 22.1
pl = h['planlar']
if len(pl) == 3:
    r2 = copy.deepcopy(pl[0]); pl.insert(1, r2)
r1, r2 = pl[0], pl[1]
r1['vurgu'] = []; r1['yazi'] = {"metin": "!3,000 A ON THE BOX", "hareket": "sirali", "yer": "solUst"}
r2['yazi'] = None; r2['efekt'] = None; r2['onKlip'] = None; r2['kamera'] = 'soldan'
for v in r2['vurgu']:
    if v['tip'] == 'dokuman':
        q = v['metin'].split('|'); q[8] = 'www.amazon.com'; v['metin'] = '|'.join(q)
Z = [(0, 4.7), (4.7, 10.0), (10.0, 14.52), (14.52, SON)]
for x, (a, b) in zip(pl, Z): x['bas'], x['bit'] = a, b
h['bit'] = SON
if not any(k['tip'] == 'bant' for k in h['katmanlar']):
    h['katmanlar'].append({"tip": "bant", "bas": 0, "sure": SON})
for k in h['katmanlar']:
    if k['tip'] == 'abone': k['bas'] = SON - k['sure']
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for x in pl: print(x['bas'], x['bit'], x.get('klip') or x.get('gorsel'), (x.get('yazi') or {}).get('metin'), [v['tip'] for v in x['vurgu']])
print([(k['tip'], round(k['bas'], 2), round(k['sure'], 2)) for k in h['katmanlar']])
