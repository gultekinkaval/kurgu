#!/usr/bin/env bash
# 09: bir partin efekt SONRASI butun kurulum adimlari, sirasiyla. Kullanim: bash kur09.sh part03
set -e
cd "$(dirname "$0")/../../.."
export PYTHONIOENCODING=utf-8
K=video/09_jump_starter_en; B=$1; PY=.venv/Scripts/python.exe
$PY hat/montaj.py $K yazi --yalniz $B | tail -1
$PY hat/montaj.py $K senkron --yalniz $B | tail -1
$PY hat/ritim.py $K $B | tail -1
$PY hat/montaj.py $K yazi --yalniz $B | tail -1
$PY $K/promptlar/yazi09.py $B
$PY hat/montaj.py $K yazi --yalniz $B | tail -1
$PY $K/promptlar/bolum_kur09.py $B son | tail -2
$PY $K/promptlar/ekle09.py $B
$PY - "$B" <<'EOF'
import json, sys
B = sys.argv[1]; K = 'video/09_jump_starter_en/uretim/'
d = json.load(open(K + 'plan.json', encoding='utf-8'))
b = [x for x in d['bolumler'] if (x['tur'] == 'final' if B == 'final' else (x['tur'] == 'part' and f"part{x.get('no')}" == B))][0]
for p in b['planlar']:                      # yazi gorunurken yakinlasma yaziyi kadrajdan tasiriyor
    y = p.get('yazi') or {}
    if p.get('punch') is not None and y and p['punch'] > (y.get('bas') or 0) - 3.0: p.pop('punch')
json.dump(d, open(K + 'plan.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(b, open(K + f'kayit/{B}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f"  {B}: klip {sum(1 for p in b['planlar'] if p.get('klipTuru') == 'klip')}, urun sahnesi {sum(1 for p in b['planlar'] if p.get('urunSahne'))},",
      "ust sahne", sum(1 for p in b['planlar'] if any(v['tip'] in ('galeri', 'amazonkart', 'dokuman', 'ikili') for v in p['vurgu'])), "-> kayit")
EOF
