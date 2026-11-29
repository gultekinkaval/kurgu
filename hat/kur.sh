#!/usr/bin/env bash
# Bir bolumun efekt SONRASI butun kurulumu, sabit sirayla (09'un kur09.sh'inin genel hali).
# Kullanim: bash hat/kur.sh <video_klasoru> <bolum>      ornek: bash hat/kur.sh video/10_xxx_en part01
# Sira: yazi -> senkron -> ritim -> yazi -> ISKELET (animasyon icerigi + gecisler) -> ISKELET DENETIMI
# Denetim ya da on kontrol (kare paftasi) kalirsa betik durur: o bolum render'a girmez. Paftaya GOZLE bak.
set -e
cd "$(dirname "$0")/.."
export PYTHONIOENCODING=utf-8
K=$1; B=$2; PY=.venv/Scripts/python.exe
$PY hat/montaj.py "$K" yazi --yalniz "$B" | tail -1
$PY hat/montaj.py "$K" senkron --yalniz "$B" | tail -1
$PY hat/ritim.py "$K" "$B" | tail -1
$PY hat/montaj.py "$K" yazi --yalniz "$B" | tail -1
$PY hat/iskelet.py "$K" "$B"
$PY hat/montaj.py "$K" yazi --yalniz "$B" | tail -1
$PY hat/iskelet.py "$K" "$B" --son
$PY hat/iskelet_denetle.py "$K" "$B"
$PY hat/kare_pafta.py "$K" "$B"
