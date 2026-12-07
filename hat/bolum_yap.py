r"""Bir bolumu BASTAN SONA, SABIT SIRAYLA ve KENDI KENDINI KONTROL EDEREK kurar, render eder, teslim eder.

Neden (2026-12-02, 13 part05): 15-20 adim elle siraliydi; yanlis sirada efekt, ayni dosyaya iki is, coken render'in fark
edilmemesi, eski dosyanin teslimi, hayalet (cift adam) — hepsi el isinden cikti, 3 dk'lik part 5 saat surdu.
Herhangi bir kontrol KALIRSA betik DURUR ve nedenini yazar; teslim dosyasi ancak her sey gecince yazilir.

  python hat/bolum_yap.py <video_klasoru> <bolum>            # kur + kontrol + render + teslim
  python hat/bolum_yap.py <video_klasoru> <bolum> --kur      # yalniz kur + kontrol (render yok)

Videoya ozel kancalar (varsa, promptlar/ icinde): klip*.py <bolum> (video slotlari), yazi*.py <bolum> [--yer] (yazi duzeltme).
Sira: plan -> efekt -> KLIP DOGRULA -> HAYALET -> klip kancasi -> yazi/senkron/ritim/yazi/iskelet -> yazi kancasi -> yazi ->
      yazi --yer -> iskelet --son -> DENETIM -> on pafta -> RENDER (gunluk + saat) -> ses -> birlestir -> tarama -> donma -> plan basi paftasi
"""
from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
PY = str(KOK / ".venv" / "Scripts" / "python.exe")
ENV = {"PYTHONIOENCODING": "utf-8"}


def calis(ad: str, komut: list[str], gunluk: Path | None = None, zorunlu: bool = True) -> str:
    print(f"\n== {ad}", flush=True)
    import os
    env = dict(os.environ, **ENV)
    r = subprocess.run(komut, cwd=KOK, capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    cikti = (r.stdout or "") + (r.stderr or "")
    if gunluk:
        gunluk.write_text(cikti, encoding="utf-8")
    son = [s for s in cikti.strip().splitlines() if s.strip()][-4:]
    for s in son:
        print("   " + s[:220])
    if zorunlu and r.returncode != 0:
        dur(f"{ad} basarisiz (cikis {r.returncode})" + (f" — gunluk: {gunluk}" if gunluk else ""))
    return cikti


def dur(neden: str) -> None:
    print(f"\n!!! DURDU: {neden}", flush=True)
    sys.exit(1)


def plan_bolum(k: Path, B: str) -> dict:
    d = json.loads((k / "uretim" / "plan.json").read_text(encoding="utf-8"))
    return [x for x in d["bolumler"] if (x["tur"] == "final" if B == "final" else (x["tur"] == "part" and f"part{x.get('no')}" == B))][0]


def cozuluyor_mu(p: Path) -> bool:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "null", "-"], capture_output=True, text=True)
    return not (r.stderr or "").strip()


def klip_dogrula(k: Path, B: str) -> list[Path]:
    """Efekt klipleri + ozne katmani (kare sayisi) + video slot klipleri cozuluyor mu."""
    bozuk = []
    ed = k / "uretim" / "efekt" / B
    for mp4 in sorted(ed.glob("*.mp4")):
        on = ed / f"{mp4.stem}_on"
        kutu = on / "kutu.json"
        if not cozuluyor_mu(mp4):
            bozuk.append(mp4); continue
        if on.is_dir():
            try:
                kare = json.loads(kutu.read_text(encoding="utf-8"))["kare"]
            except Exception:  # noqa: BLE001
                bozuk.append(mp4); continue
            if len(list(on.glob("*.webp"))) < kare:
                bozuk.append(mp4)
    for mp4 in sorted((k / "klip" / B).glob("*.mp4")) if (k / "klip" / B).is_dir() else []:
        if not cozuluyor_mu(mp4):
            bozuk.append(mp4)
    return bozuk


def hayalet(k: Path, B: str) -> list[str]:
    """Ozne katmani (adam) alttaki efekt klibine oturuyor mu: bas/orta/son karede adamin pikselleri karsilastirilir.
    Oturmuyorsa ekranda IKI ADAM gorunur (13 part05 0:50 ve 2:49)."""
    import cv2
    import numpy as np
    b = plan_bolum(k, B)
    kotu = []
    for i, p in enumerate(b["planlar"], 1):
        o = p.get("onKlip")
        if not p.get("efekt") or not isinstance(o, dict) or not o.get("dizin"):
            continue
        vid = k / "uretim" / "efekt" / p["efekt"]
        ond = k / "uretim" / "efekt" / o["dizin"]
        cap = cv2.VideoCapture(str(vid))
        n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or o["kare"]
        farklar = []
        for f in (0, n // 2, max(0, min(n, o["kare"]) - 1)):
            cap.set(cv2.CAP_PROP_POS_FRAMES, f)
            ok, kare = cap.read()
            on = cv2.imread(str(ond / f"{f:04d}.webp"), cv2.IMREAD_UNCHANGED)
            if not ok or on is None or on.shape[2] < 4:
                farklar.append(999); continue
            W, H = kare.shape[1], kare.shape[0]
            sx, sy = W / o.get("kadrajEn", 1920), H / o.get("kadrajBoy", 1080)
            x, y, en, boy = int(o["x"] * sx), int(o["y"] * sy), int(o["en"] * sx), int(o["boy"] * sy)
            on = cv2.resize(on, (en, boy))
            x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + en), min(H, y + boy)
            if x1 <= x0 or y1 <= y0:
                continue
            ov = on[y0 - y:y1 - y, x0 - x:x1 - x]
            a = ov[..., 3] > 200
            if a.sum() < 500:
                continue
            fark = np.abs(kare[y0:y1, x0:x1].astype(int) - ov[..., :3].astype(int)).mean(-1)[a].mean()
            farklar.append(round(float(fark), 1))
        cap.release()
        if farklar and max(farklar) > 22:
            kotu.append(f"{i}. plan ({p['gorsel']}): ozne katmani klibe oturmuyor, fark {farklar}")
    return kotu


def efekt_onar(k: Path, B: str, dosyalar: list[Path]) -> None:
    for mp4 in dosyalar:
        if mp4.parent.name == B and mp4.parent.parent.name == "efekt":
            mp4.unlink(missing_ok=True)
            on = mp4.with_name(f"{mp4.stem}_on")
            if on.is_dir():
                for f in on.iterdir():
                    f.unlink()
                on.rmdir()
    calis("efekt (onarim)", [PY, "hat/efekt.py", str(k), "--bolum", B])


def kanca(k: Path, desen: str) -> Path | None:
    c = sorted((k / "promptlar").glob(desen))
    return c[0] if c else None


def plan_basi_paftasi(k: Path, B: str, video: Path) -> Path:
    """Her planin BASINDAN (0,6 sn) ve ORTASINDAN kare: hayalet, gecis, bos ekran, kirik urun burada gorunur."""
    from PIL import Image
    b = plan_bolum(k, B)
    tmp = k / "uretim" / "tarama" / f"{B}_planbas"
    tmp.mkdir(parents=True, exist_ok=True)
    kareler = []
    for i, p in enumerate(b["planlar"], 1):
        for etk, t in (("b", p["bas"] - b["bas"] + 0.6), ("o", (p["bas"] + p["bit"]) / 2 - b["bas"])):
            out = tmp / f"{i:02d}{etk}.jpg"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1",
                            "-vf", "scale=480:-1", str(out)], capture_output=True)
            if out.exists():
                kareler.append(out)
    W, H, K = 480, 270, 8
    sat = (len(kareler) + K - 1) // K
    can = Image.new("RGB", (W * K, H * sat))
    for j, f in enumerate(kareler):
        can.paste(Image.open(f).resize((W, H)), ((j % K) * W, (j // K) * H))
    yol = k / "uretim" / "tarama" / f"{B}_planbas.jpg"
    can.save(yol, quality=85)
    return yol


def main() -> int:
    k, B = Path(sys.argv[1]), sys.argv[2]
    render = "--kur" not in sys.argv
    t0 = time.time()
    kp, yz = kanca(k, "klip*.py"), kanca(k, "yazi*.py")

    calis("plan", [PY, "hat/montaj.py", str(k), "plan", "--yalniz", B])
    calis("efekt", [PY, "hat/efekt.py", str(k), "--bolum", B])
    for tur in (1, 2):
        bozuk = klip_dogrula(k, B)
        if not bozuk:
            break
        print(f"   bozuk klip: {[x.name for x in bozuk]}")
        if tur == 2:
            dur(f"klipler onarilamadi: {[str(x) for x in bozuk]}")
        efekt_onar(k, B, bozuk)
    print("\n== klip dogrulama: GECTI")
    for tur in (1, 2):
        kotu = hayalet(k, B)
        if not kotu:
            break
        for s in kotu:
            print("   " + s)
        if tur == 2:
            dur("hayalet (cift adam) giderilemedi")
        b = plan_bolum(k, B)
        efekt_onar(k, B, [k / "uretim" / "efekt" / p["efekt"] for p in b["planlar"]
                          if p.get("efekt") and any(f"({p['gorsel']})" in s for s in kotu)])
    print("\n== hayalet kontrolu: GECTI")
    # 2026-12-06 (17 part01): bozuk maske (eksik el, kaput/araba adamla kayiyor) on paftada gorunmedi
    r = subprocess.run([PY, "hat/maske_denetle.py", str(k), B], cwd=KOK, capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    print(r.stdout.rstrip())
    if r.returncode:
        dur("maske denetimi: uretim/tarama/" + B + "_maske.jpg paftasina bak, maskeyi duzelt "
            "(uretim/maske + efekt klibini sil, efekt yeniden)")

    if kp:
        calis(f"video slotlari ({kp.name})", [PY, str(kp), B])
    for ad, kom in (("yazi", ["montaj.py", "yazi"]), ("senkron", ["montaj.py", "senkron"])):
        calis(ad, [PY, f"hat/{kom[0]}", str(k), kom[1], "--yalniz", B])
    calis("ritim", [PY, "hat/ritim.py", str(k), B])
    calis("yazi", [PY, "hat/montaj.py", str(k), "yazi", "--yalniz", B])
    calis("iskelet", [PY, "hat/iskelet.py", str(k), B])
    if yz:
        calis(f"yazi duzeltme ({yz.name})", [PY, str(yz), B])
    calis("yazi", [PY, "hat/montaj.py", str(k), "yazi", "--yalniz", B])
    if yz:
        calis("yazi koseleri", [PY, str(yz), B, "--yer"])
    calis("iskelet --son", [PY, "hat/iskelet.py", str(k), B, "--son"])
    calis("iskelet denetimi", [PY, "hat/iskelet_denetle.py", str(k), B])
    b = plan_bolum(k, B)
    anim_ef = [i for i, p in enumerate(b["planlar"], 1) if p.get("efekt") and p.get("klipTuru")]
    if anim_ef:
        dur(f"animasyon planinda efekt acik (render coker): {anim_ef}")
    calis("on kontrol paftasi", [PY, "hat/kare_pafta.py", str(k), B])
    print(f"\n   ON PAFTA: {k / 'uretim' / 'tarama' / (B + '_onpafta.jpg')}")
    if not render:
        print(f"\nKURULUM GECTI — {B} ({(time.time() - t0) / 60:.0f} dk). Render icin --kur olmadan calistir.")
        return 0

    parca = k / "uretim" / "parca" / f"{B}.mp4"
    rbas = time.time()
    gl = k / "uretim" / "tarama" / f"{B}_render.log"
    cikti = calis("RENDER", [PY, "hat/render.py", str(k), "--bolum", B], gunluk=gl)
    if "basarisiz" in cikti or not parca.exists() or parca.stat().st_mtime < rbas:
        dur(f"render yeni dosya yazmadi — gunluk: {gl}")
    calis("ses", [PY, "hat/montaj.py", str(k), "ses", "--yalniz", B])
    teslim = k / "teslim" / B / f"{B}_tam.mp4"
    tbas = time.time()
    calis("birlestir", [PY, "hat/teslim_birlestir.py", str(k), B])
    if not teslim.exists() or teslim.stat().st_mtime < tbas:
        dur("teslim dosyasi yazilmadi")
    calis("teslim taramasi", [PY, "hat/teslim_tara.py", str(k), B], zorunlu=False)
    r = subprocess.run(["ffmpeg", "-i", str(teslim), "-vf", "freezedetect=n=0.0008:d=0.8", "-an", "-f", "null", "-"],
                       capture_output=True, text=True)
    don = [float(s.split("freeze_start:")[1]) for s in r.stderr.splitlines() if "freeze_start:" in s]
    don = [t for t in don if t > 2.5]          # 1,3-2,1 sn bolum acilis karti bilerek sabit
    print(f"\n== donma: {'YOK' if not don else don}")
    pb = plan_basi_paftasi(k, B, teslim)
    print(f"\nTESLIM HAZIR — {teslim}  ({(time.time() - t0) / 60:.0f} dk)\n   PLAN BASI PAFTASI (gonder­meden once BAK): {pb}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
