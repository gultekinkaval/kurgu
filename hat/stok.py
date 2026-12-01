r"""Hazir cekim (Pixabay video): konuya gore arar, numarali pafta cikarir, secilenleri 25 fps 1080p mp4 yapar.

Kural: 45-60 sn'de bir kucuk surpriz -> 1-2 sn gercek cekim (YENILIKLER.md). Pexels anahtari durduruldu (2026-12-01),
yerine Pixabay. Pixabay sartlari: toplu otomatik indirme YASAK, sonuclar 24 saat saklanmali. Bu yuzden:
  - ayni arama 24 saat icinde tekrar GONDERILMEZ (kurgu/.onbellek/pixabay/), indirilen video tekrar INDIRILMEZ;
  - yalniz kullanicinin sectigi numaralar indirilir (pafta kucuk resimlerden yapilir, video indirmez).

  ara : python hat/stok.py <video_klasoru> ara "rain window" [--adet 20] [--min 1920]
        -> <video>/uretim/stok/aday.json + aday_pafta.jpg (her aday: no, sure, cozunurluk, etiketler)
  kes : python hat/stok.py <video_klasoru> kes part03 4,9 [--sure 2.5] [--bas 1.0]
        kes part03 oto3   -> numara yerine "otoN": en iyi N adayi kendisi secer (kullanici PC basinda degilken).
           Puan: arama kelimeleri etiketlerde mi + yeterli sure + populerlik; bu videoda daha once kullanilan
           cekim (uretim/stok/kullanilan.json) secilmez. Claude ayrica aday_pafta.jpg'ye bakip numara da verebilir.
        -> <video>/stok/part03/01.mp4, 02.mp4 ... (verilen sirayla; 1920x1080 kirpilmis, 25 fps, sessiz)
           --sure verilmezse en cok 8 sn alinir; --bas videonun kacinci saniyesinden baslasin (varsayilan 0,5).

Anahtar: kurgu/.env -> PIXABAY_KEY. Ham indirmeler: <video>/uretim/stok/ham/<id>.mp4
"""
from __future__ import annotations

import hashlib
import io
import json
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

KOK = Path(__file__).resolve().parent.parent
ONBELLEK = KOK / ".onbellek" / "pixabay"
API = "https://pixabay.com/api/videos/"
UA = {"User-Agent": "kurgu-hatti/1.0"}


def anahtar() -> str:
    env = KOK / ".env"
    if env.exists():
        for s in env.read_text(encoding="utf-8-sig").splitlines():
            if s.strip().startswith("PIXABAY_KEY"):
                return s.split("=", 1)[1].strip().strip('"').strip("'")
    raise SystemExit("PIXABAY_KEY yok (.env)")


def getir(url: str, zaman: int = 60) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=zaman) as r:
        return r.read()


def ara_api(sorgu: str, adet: int) -> dict:
    """24 saat onbellekli arama (Pixabay sarti)."""
    ONBELLEK.mkdir(parents=True, exist_ok=True)
    h = hashlib.sha1(f"{sorgu.lower().strip()}|{adet}".encode()).hexdigest()[:16]
    dosya = ONBELLEK / f"{h}.json"
    if dosya.exists() and time.time() - dosya.stat().st_mtime < 24 * 3600:
        print("(onbellekten, Pixabay'e istek gitmedi)")
        return json.loads(dosya.read_text(encoding="utf-8"))
    q = urllib.parse.urlencode({"key": anahtar(), "q": sorgu, "per_page": max(3, min(adet, 200)),
                                "safesearch": "true", "order": "popular", "video_type": "film"})
    d = json.loads(getir(f"{API}?{q}").decode("utf-8"))
    dosya.write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
    return d


def en_iyi(v: dict, min_w: int) -> dict | None:
    """large -> medium: genisligi min_w'yi gecen en kucuk surum (gereksiz 4K indirme yok)."""
    s = [x for x in (v["videos"].get(k) for k in ("large", "medium", "small", "tiny")) if x and x.get("url")]
    uygun = [x for x in s if x.get("width", 0) >= min_w]
    return min(uygun, key=lambda x: x["width"]) if uygun else None


def kucuk_resim(v: dict) -> Image.Image | None:
    for k in ("medium", "small", "tiny", "large"):
        u = (v["videos"].get(k) or {}).get("thumbnail")
        if u:
            try:
                return Image.open(io.BytesIO(getir(u, 30))).convert("RGB")
            except Exception:
                pass
    return None


def font(boy: int):
    for f in ("arialbd.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(f, boy)
        except OSError:
            pass
    return ImageFont.load_default()


def ara(k: Path, sorgu: str, adet: int, min_w: int) -> int:
    d = ara_api(sorgu, adet)
    adaylar = []
    for v in d.get("hits", []):
        s = en_iyi(v, min_w)
        if not s:
            continue
        adaylar.append({"no": len(adaylar) + 1, "id": v["id"], "sure": v.get("duration"), "w": s["width"], "h": s["height"],
                        "indirme": v.get("downloads", 0), "begeni": v.get("likes", 0),
                        "url": s["url"], "etiket": v.get("tags", ""), "sayfa": v.get("pageURL"), "_v": v})
        if len(adaylar) >= adet:
            break
    if not adaylar:
        print(f"'{sorgu}' icin {min_w}px ve ustu video yok (toplam {d.get('totalHits', 0)}). --min 1280 dene ya da baska kelime.")
        return 1
    cik = k / "uretim" / "stok"
    cik.mkdir(parents=True, exist_ok=True)
    # pafta: 4 sutun, kucuk resim + numara/sure/cozunurluk
    TW, TH, SUT = 400, 225, 4
    sat = (len(adaylar) + SUT - 1) // SUT
    pafta = Image.new("RGB", (SUT * TW, sat * (TH + 34) + 50), (14, 16, 20))
    dr = ImageDraw.Draw(pafta)
    dr.text((10, 12), f"Pixabay: \"{sorgu}\"  ({len(adaylar)} aday, toplam {d.get('totalHits', 0)})", fill=(255, 255, 255), font=font(22))
    for a in adaylar:
        i = a["no"] - 1
        x, y = (i % SUT) * TW, 50 + (i // SUT) * (TH + 34)
        im = kucuk_resim(a.pop("_v"))
        if im:
            im = im.resize((TW - 6, TH - 6))
            pafta.paste(im, (x + 3, y + 3))
        dr.rectangle([x + 3, y + 3, x + 56, y + 40], fill=(0, 0, 0))
        dr.text((x + 10, y + 7), f"{a['no']}", fill=(255, 210, 90), font=font(28))
        dr.text((x + 6, y + TH + 4), f"{a['sure']} sn  {a['w']}x{a['h']}  {a['etiket'][:28]}", fill=(200, 200, 200), font=font(16))
    pafta.save(cik / "aday_pafta.jpg", quality=88)
    (cik / "aday.json").write_text(json.dumps({"sorgu": sorgu, "adaylar": adaylar}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(adaylar)} aday -> {cik / 'aday_pafta.jpg'}")
    for a in adaylar:
        print(f"  {a['no']:>2}  {a['sure']:>3} sn  {a['w']}x{a['h']}  {a['etiket']}")
    return 0


def oto_sec(veri: dict, n: int, kullanilan: set) -> list[int]:
    kelimeler = [w for w in veri["sorgu"].lower().split() if len(w) > 2]
    def puan(a):
        et = a["etiket"].lower()
        eslesen = sum(w in et for w in kelimeler) / max(1, len(kelimeler))
        return eslesen * 3 + min(1.0, (a.get("sure") or 0) / 10) + min(1.0, a.get("indirme", 0) / 50000)
    sirali = sorted((a for a in veri["adaylar"] if a["id"] not in kullanilan), key=puan, reverse=True)
    return [a["no"] for a in sirali[:n]]


def kes(k: Path, bolum: str, nolar: list[int] | str, sure: float | None, bas: float) -> int:
    yol = k / "uretim" / "stok" / "aday.json"
    if not yol.exists():
        raise SystemExit("once: ara")
    veri = json.loads(yol.read_text(encoding="utf-8"))
    adaylar = {a["no"]: a for a in veri["adaylar"]}
    kul_yol = k / "uretim" / "stok" / "kullanilan.json"
    kullanilan = set(json.loads(kul_yol.read_text(encoding="utf-8"))) if kul_yol.exists() else set()
    if isinstance(nolar, str):
        nolar = oto_sec(veri, int(nolar[3:] or 1), kullanilan)
        print(f"oto secim: {nolar}")
    ham = k / "uretim" / "stok" / "ham"
    ham.mkdir(parents=True, exist_ok=True)
    hedef = k / "stok" / bolum
    hedef.mkdir(parents=True, exist_ok=True)
    mevcut = len(list(hedef.glob("[0-9][0-9].mp4")))
    for s, n in enumerate(nolar, mevcut + 1):
        a = adaylar.get(n)
        if not a:
            print(f"  {n}: boyle aday yok, atlandi")
            continue
        kaynak = ham / f"{a['id']}.mp4"
        if not kaynak.exists():
            kaynak.write_bytes(getir(a["url"], 300))
        uzun = float(a.get("sure") or 8)
        b = min(bas, max(0.0, uzun - 1.0))
        t = min(sure if sure else 8.0, uzun - b)
        cikti = hedef / f"{s:02d}.mp4"
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{b:.2f}", "-i", str(kaynak), "-t", f"{t:.2f}",
                            "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=25",
                            "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(cikti)])
        if r.returncode:
            print(f"  {n}: ffmpeg hatasi")
            continue
        kare = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries",
                               "stream=nb_read_frames", "-of", "csv=p=0", str(cikti)], capture_output=True, text=True).stdout.strip()
        kullanilan.add(a["id"])
        kul_yol.write_text(json.dumps(sorted(kullanilan)), encoding="utf-8")
        print(f"  {n} -> {cikti.relative_to(k)}  ({t:.2f} sn, {kare} kare, beklenen {round(t * 25)})")
    print("Kaynak: Pixabay (Content License). Aciklamaya 'Stock footage: Pixabay' yazmak yeterli.")
    return 0


def secenek(a: list[str], ad: str, vars_):
    return type(vars_)(a[a.index(ad) + 1]) if ad in a else vars_


def main() -> int:
    a = sys.argv[1:]
    if len(a) < 3 or a[1] not in ("ara", "kes"):
        print(__doc__)
        return 1
    k = Path(a[0])
    if not k.is_dir():
        raise SystemExit(f"video klasoru yok: {k}")
    if a[1] == "ara":
        return ara(k, a[2], secenek(a, "--adet", 20), secenek(a, "--min", 1920))
    if len(a) < 4:
        raise SystemExit("kes partNN 3,7")
    nolar = a[3] if a[3].startswith("oto") else [int(x) for x in a[3].replace(" ", "").split(",") if x]
    s = float(a[a.index("--sure") + 1]) if "--sure" in a else None
    return kes(k, a[2], nolar, s, secenek(a, "--bas", 0.5))


if __name__ == "__main__":
    raise SystemExit(main())
