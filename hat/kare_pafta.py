r"""RENDER'DAN ONCE KARE PAFTASI + OTOMATIK KONTROLLER (kullanici 2026-11-29: "hatalari render'dan once yakala").

Her plandan 1 sabit kare (yazi/animasyon acildiktan sonra, planin %70'i) cikarir, tek sayfa pafta yapar ve olcer:
  * TASAN YAZI  : kenar seridinde (sag/sol %1,5) parlak, keskin yazi pikseli var mi (ALUMINIUM, AUCH UNTER 3 W tasti)
  * PANEL-URUN  : urun sahnesinde animasyon paneli ile urun kutusu kesisiyor mu (plan geometrisinden)
  * DONUK FLOW  : Flow klibinde kamera/icerik hareketi esigin altinda mi (part01'de 3 klip donuktu)
Kullanim: kare_pafta.py <video_klasoru> <bolum>      -> uretim/tarama/<bolum>_onpafta.jpg
Bir kontrol KALIRSA cikis kodu 1 (render'a girme).
"""
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

KOK = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
import render  # noqa: E402  (dosya tasima: render.tasi)
import iskelet as I  # noqa: E402


def donuk_mu(klip: Path) -> float:
    c = cv2.VideoCapture(str(klip)); fr = []
    while True:
        ok, x = c.read()
        if not ok:
            break
        fr.append(cv2.cvtColor(cv2.resize(x, (320, 180)), cv2.COLOR_BGR2GRAY))
    if len(fr) < 10:
        return 99.0
    return float(np.mean([np.mean(cv2.absdiff(a, b)) for a, b in zip(fr[::5], fr[5::5])]))


def main() -> int:
    k, B = Path(sys.argv[1]), sys.argv[2]
    plan = render.tasi(k)
    b = I.bolum_bul(plan, B); fps = plan["video"]["fps"]
    pl = b["planlar"]
    kareler = [int(round(((p["bas"] - b["bas"]) + 0.7 * (p["bit"] - p["bas"])) * fps)) for p in pl]
    # resim planlari: efektin basi ve sonu da (el/kol kenarda kayiyorsa iki karede gorunur) — 2026-11-29 "el kaymis"
    ekler = [(i, int(round(((p["bas"] - b["bas"]) + 0.12 * (p["bit"] - p["bas"])) * fps))) for i, p in enumerate(pl) if p.get("efekt")]
    kareler += [k for _, k in ekler]
    dz = k / "uretim" / "tarama" / f"{B}_onkare"
    if dz.exists():
        for f in dz.glob("*.jpg"):
            f.unlink()
    r = subprocess.run(["node", "pafta.mjs", str(b["bas"]), str(dz.resolve()), ",".join(map(str, kareler))],
                       cwd=KOK / "animasyon", shell=True)
    if r.returncode:
        print("  ! pafta karesi cikarilamadi"); return 1
    H = []
    resimler = sorted(dz.glob("k*.jpg"))
    for i, f in enumerate(resimler):
        a = cv2.imdecode(np.fromfile(str(f), np.uint8), cv2.IMREAD_COLOR)
        g = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY); h, w = g.shape
        kenar = int(w * 0.015)
        for ad, s in (("sag", g[:, w - kenar:]), ("sol", g[:, :kenar])):
            # yazi: cok parlak + yuksek kenar yogunlugu (duz parlak duvar degil)
            parlak = (s > 235).astype(np.uint8)
            kn = cv2.Canny(s, 120, 240) > 0
            if parlak.mean() > 0.04 and (kn & (parlak > 0)).mean() > 0.012 and i < len(pl) and pl[i].get("klipTuru") in ("anim", "urunsahne"):
                H.append(f"{i + 1}. plan: {ad} kenarda yazi tasiyor olabilir")
        cv2.putText(a, str(i + 1), (12, 40), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 255, 255), 3)
        cv2.imencode(".jpg", a)[1].tofile(str(f))
    # panel - urun cakismasi (geometri: panel sol ust ~%4..%38 genislik; urun merkez x%, genislik boy*oran*H)
    for i, p in enumerate(pl):
        us = p.get("urunSahne") if p.get("klipTuru") == "urunsahne" else None
        if us and p.get("vurgu"):
            uw = us.get("boy", 0.5) * us.get("oran", 1) * 1080 / 1920 * 100
            sol = us.get("x", 40) - uw / 2
            if sol < 38:
                H.append(f"{i + 1}. plan: urun (sol kenar %{sol:.0f}) animasyon paneline biniyor")
    # donuk flow
    for i, p in enumerate(pl):
        if p.get("klipTuru") == "flow" and p.get("klip"):
            kf = k / "flow" / p["klip"]
            if kf.exists():
                d = donuk_mu(kf)
                if d < 2.5:
                    H.append(f"{i + 1}. plan: Flow klibi donuk (hareket {d:.1f}) — dijital kamera hareketi yetmeyebilir, gozle bak")
    # pafta sayfasi (ana kareler) + ikinci sayfa: resim planlarinin BAS/SON karesi yan yana
    if len(resimler) > len(pl):
        cift = []
        for j, (i, _) in enumerate(ekler):
            bas_k = cv2.imdecode(np.fromfile(str(resimler[len(pl) + j]), np.uint8), cv2.IMREAD_COLOR)
            son_k = cv2.imdecode(np.fromfile(str(resimler[i]), np.uint8), cv2.IMREAD_COLOR)
            cift.append(np.hstack([cv2.resize(bas_k, (480, 270)), cv2.resize(son_k, (480, 270))]))
        while len(cift) % 3:
            cift.append(np.zeros_like(cift[0]))
        sayfa2 = np.vstack([np.hstack(cift[j:j + 3]) for j in range(0, len(cift), 3)])
        cv2.imencode(".jpg", sayfa2, [cv2.IMWRITE_JPEG_QUALITY, 82])[1].tofile(str(k / "uretim" / "tarama" / f"{B}_onpafta_efekt.jpg"))
        print(f"  EFEKT PAFTASI (bas|son): {k / 'uretim' / 'tarama' / (B + '_onpafta_efekt.jpg')}")
        resimler = resimler[:len(pl)]
    if resimler:
        ims = [cv2.imdecode(np.fromfile(str(f), np.uint8), cv2.IMREAD_COLOR) for f in resimler]
        ims = [cv2.resize(x, (480, 270)) for x in ims]
        while len(ims) % 6:
            ims.append(np.zeros_like(ims[0]))
        sayfa = np.vstack([np.hstack(ims[j:j + 6]) for j in range(0, len(ims), 6)])
        cik = k / "uretim" / "tarama" / f"{B}_onpafta.jpg"
        cv2.imencode(".jpg", sayfa, [cv2.IMWRITE_JPEG_QUALITY, 82])[1].tofile(str(cik))
        print(f"  PAFTA: {cik}")
    donuk = [h for h in H if "donuk" in h]
    kalan = [h for h in H if "donuk" not in h]
    for h in donuk:
        print("  uyari: " + h)
    if kalan:
        print(f"ONKONTROL KALDI — {B} ({len(kalan)}):")
        for h in kalan:
            print("  ! " + h)
        return 1
    print(f"ONKONTROL GECTI — {B}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
