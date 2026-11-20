r"""promptlar/<bolum>.txt taslagindaki <<...>> yerlerini doldurur.

Taslagi prompt_taslak.py uretiyor; kuyruk cumleleri (kiyafet, photoreal,
referans, yasaklar) orada hazir duruyor ve HER slotta ayni. Elle
yazilacak olan yalniz uc sey: ekran yazisi, vurgu satiri, sahne.

Veri dosyasi satir basina bir slot:

    no ;; EKRAN YAZISI ;; vurgu satiri ;; sahne cumlesi

FLOW SLOTLARI IKILI CALISIR. Bir Flow uretimi 8 saniye, ortadan
bolunup iki plan oluyor. Taslakta tek cift <<...>> var ve o promptta
IKI yari tarif ediliyor: birinci yari o slotun sahnesi, ikinci yari
SIRADAKI flow slotunun sahnesi. Yani veri dosyasinda her flow slotu
icin tek bir sahne yazilir, bu betik ikisini bir promptta birlestirir.
Ciftin ikinci slotunda prompt satiri "— (fNN ikinci yarisi)" olarak
kalir; yalniz yazi ve vurgu satirlari degisir.

    doldur.py <promptlar\partNN.txt> <veri.txt>
"""
import re
import sys
from pathlib import Path

taslak = Path(sys.argv[1])
veriYolu = Path(sys.argv[2])

veri = {}
for satir in veriYolu.read_text(encoding="utf-8-sig").splitlines():
    if not satir.strip() or satir.lstrip().startswith("#"):
        continue
    p = [x.strip() for x in satir.split(";;")]
    if len(p) not in (4, 5):
        raise SystemExit(f"4 ya da 5 alan bekleniyor, {len(p)} var: "
                         f"{satir[:60]}")
    # 5. alan = IKINCI vurgu. Plana iki animasyon koymak icin; Remotion
    # ikisini sirayla oynatiyor (Video.tsx, 'cok' degiskeni). Ilk vurgu
    # planin ilk yarisinda, ikincisi ikinci yarisinda girer, o yuzden
    # ikisinin ekran koordinati FARKLI olmali.
    veri[int(p[0])] = (p[1], p[2], p[3], p[4] if len(p) == 5 else None)

SLOT = re.compile(r"^#\s*-+\s*(\d+)\s")
satirlar = taslak.read_text(encoding="utf-8").splitlines()

# Flow slotlarini sirayla bul: ciftin ikincisi, birincinin ikinci yarisi
flowlar, no = [], None
for s in satirlar:
    b = SLOT.match(s)
    if b:
        no = int(b.group(1))
    elif s.strip() == "tur: flow" and no is not None:
        flowlar.append(no)
# flow slot -> esi (ciftin ikincisi)
es = {flowlar[i]: flowlar[i + 1]
      for i in range(0, len(flowlar) - 1, 2)}

cikti, no = [], None
kalan = set(veri)
for s in satirlar:
    b = SLOT.match(s)
    if b:
        no = int(b.group(1))
    if no in veri:
        yazi, vurgu, sahne, vurgu2 = veri[no]
        if s.startswith("yazi:"):
            cikti.append(f"yazi: {yazi}")
            continue
        if s.startswith("vurgu:"):
            cikti.append(f"vurgu: {vurgu}")
            if vurgu2:
                cikti.append(f"vurgu: {vurgu2}")
            continue
        if s.startswith("prompt:") and "<<" in s:
            parcalar = re.split(r"<<[^>]*>>", s)
            if len(parcalar) == 3:          # flow: iki yari
                ikinci = veri.get(es.get(no, -1), (None, None, sahne))[2]
                yeni = parcalar[0] + sahne + parcalar[1] + ikinci + parcalar[2]
            else:                            # resim: tek sahne
                yeni = re.sub(r"<<[^>]*>>", sahne, s)
            cikti.append(yeni)
            kalan.discard(no)
            continue
        if s.startswith("prompt:"):
            kalan.discard(no)
    cikti.append(s)

taslak.write_text("\n".join(cikti) + "\n", encoding="utf-8")
bos = len([s for s in cikti[12:] if "<<" in s])
print(f"{taslak.name}: {len(veri) - len(kalan)}/{len(veri)} slot islendi, "
      f"doldurulmamis <<...>>: {bos}")
if kalan:
    print(f"  prompt satiri bulunamayan slotlar: {sorted(kalan)}")
