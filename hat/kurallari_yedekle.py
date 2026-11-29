"""Claude hafizasindaki kurallari depoya kopyalar (kurallar/hafiza/).

Hafiza depo disinda durur (~/.claude/projects/.../memory). Depo GitHub'a
yedeklendigi icin kurallarin da orada olmasi icin her push'tan once calistir:

    python hat/kurallari_yedekle.py

Hafizada silinen dosya kopyadan da silinir; kopya her zaman hafizanin aynisidir.
Yeni bilgisayarda geri yuklemek icin kurallar/hafiza/ icerigini o klasore kopyala.
"""
import shutil
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
KAYNAK = Path.home() / ".claude" / "projects" / "C--Users-MS--Desktop-kurgu" / "memory"
HEDEF = KOK / "kurallar" / "hafiza"


def main() -> None:
    if not KAYNAK.is_dir():
        raise SystemExit(f"Hafiza klasoru yok: {KAYNAK}")
    HEDEF.mkdir(parents=True, exist_ok=True)
    kaynaklar = {f.name for f in KAYNAK.glob("*.md")}
    silinen = [f for f in HEDEF.glob("*.md") if f.name not in kaynaklar]
    for f in silinen:
        f.unlink()
    for ad in sorted(kaynaklar):
        shutil.copy2(KAYNAK / ad, HEDEF / ad)
    print(f"{len(kaynaklar)} kural dosyasi kopyalandi, {len(silinen)} eski silindi -> {HEDEF}")


if __name__ == "__main__":
    main()
