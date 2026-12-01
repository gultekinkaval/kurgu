r"""Amazon urun verisi (Apify): fiyat, yildiz, yorum sayisi, "gecen ay X+ satin alindi", bestseller sirasi, rozet.

12 Galaxy Buds'ta Amazon kartlarina veri koyamadik (uydurmamak icin yildiz/fiyat gostermedik). Bu betik gercek
veriyi ceker; icerik.py'deki Amazon karti / urun sayfasi (dokuman) satirlari buradan doldurulur.

PARA HARCAR (Apify FREE plan: ayda ~5 $). Betik --onay verilmeden CEKIM YAPMAZ: once aktorun fiyat modelini ve
tahmini maliyeti yazar. Kullaniciya maliyet soylenir, onay alinir, sonra --onay ile tekrar calistirilir.

  urun : python hat/amazon_veri.py <video_klasoru> urun <ASIN|url> [<ASIN|url> ...] [--site de] [--onay]
  ara  : python hat/amazon_veri.py <video_klasoru> ara "elektrische inhalatoren" [--adet 50] [--site de] [--onay]

Cikti: <video_klasoru>/uretim/amazon/<ad>.json (ham) + <ad>.md (tablo). Anahtar: kurgu/.env -> APIFY_TOKEN.
Aktor degistirmek icin AKTOR sabiti (varsayilan junglee/amazon-crawler, Apify magazasinin yaygin Amazon aktoru).
"""
from __future__ import annotations

import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
AKTOR = "junglee~amazon-crawler"
API = "https://api.apify.com/v2"


def token() -> str:
    env = KOK / ".env"
    if env.exists():
        for s in env.read_text(encoding="utf-8").splitlines():
            if s.strip().startswith("APIFY_TOKEN"):
                return s.split("=", 1)[1].strip().strip('"').strip("'")
    raise SystemExit("APIFY_TOKEN yok (.env)")


def istek(yol: str, veri: dict | None = None, zaman: int = 60) -> object:
    url = f"{API}{yol}"
    req = urllib.request.Request(url, data=json.dumps(veri).encode() if veri is not None else None,
                                 headers={"Authorization": f"Bearer {token()}", "Content-Type": "application/json"},
                                 method="POST" if veri is not None else "GET")
    with urllib.request.urlopen(req, timeout=zaman) as r:
        return json.loads(r.read().decode("utf-8"))


def url_yap(x: str, site: str) -> str:
    if x.startswith("http"):
        return x
    if re.fullmatch(r"[A-Z0-9]{10}", x):
        return f"https://www.amazon.{site}/dp/{x}"
    raise SystemExit(f"ASIN ya da url degil: {x}")


def maliyet_goster(adet: int) -> None:
    """Aktorun fiyat modelini Apify'dan okur; cekim yapmaz."""
    try:
        a = istek(f"/acts/{AKTOR}")["data"]
        fiyat = a.get("pricingInfos") or []
        son = fiyat[-1] if fiyat else {}
        model = son.get("pricingModel", "?")
        print(f"aktor: {a.get('title')} ({AKTOR}) · fiyat modeli: {model}")
        if model == "PRICE_PER_DATASET_ITEM":
            birim = son.get("pricePerUnitUsd") or (son.get("pricePerDatasetItemUsd"))
            if birim:
                print(f"  sonuc basina {birim} $ · {adet} sonuc ~ {float(birim) * adet:.3f} $ (+ platform kullanimi)")
        elif model == "FLAT_PRICE_PER_MONTH":
            print(f"  aylik kiralama: {son.get('pricePerUnitUsd')} $ — FREE planda deneme suresi olabilir, dikkat")
        elif model == "PAY_PER_EVENT":
            ev = (son.get("pricingPerEvent") or {}).get("actorChargeEvents", {})
            for ad_, e in ev.items():
                fiy = ((e.get("eventTieredPricingUsd") or {}).get("FREE") or {}).get("tieredEventPriceUsd", e.get("eventPriceUsd"))
                if fiy is None:
                    continue
                not_ = f" · {adet} sonuc ~ {float(fiy) * adet:.3f} $" if e.get("isPrimaryEvent") else " (istenmedikce eklenmez)"
                print(f"  {e.get('eventTitle', ad_)}: {fiy} $ / adet (FREE plan){not_}")
            print(f"  en az odeme: {son.get('minimalMaxTotalChargeUsd', '?')} $ (+ platform kullanimi, kucuk)")
        else:
            print(f"  ayrinti: {json.dumps(son, ensure_ascii=False)[:300]}")
        k = istek("/users/me/limits")["data"]
        kalan = k.get("limits", {}).get("maxMonthlyUsageUsd", 0) - k.get("current", {}).get("monthlyUsageUsd", 0)
        print(f"  bu ay kalan kredi: ~{kalan:.2f} $")
    except Exception as e:  # bilgi alinamazsa da cekim yapilmaz
        print(f"  fiyat bilgisi okunamadi ({e}); onay icin maliyeti Apify sayfasindan kontrol et")


def tablo(liste: list[dict]) -> str:
    satir = ["| # | urun | ASIN | fiyat | yildiz | yorum | gecen ay | bestseller | rozet |", "|---|---|---|---|---|---|---|---|---|"]
    for i, u in enumerate(liste, 1):
        fiyat = u.get("price") or {}
        fiyat = f"{fiyat.get('value', '')} {fiyat.get('currency', '')}".strip() if isinstance(fiyat, dict) else str(fiyat)
        rank = u.get("bestsellerRanks") or u.get("bestSellersRank") or ""
        if isinstance(rank, list) and rank:
            r0 = rank[0]; rank = f"Nr. {r0.get('rank')} {r0.get('category', '')}" if isinstance(r0, dict) else str(r0)
        rozet = ", ".join(x for x in [u.get("badge"), "Amazon's Choice" if u.get("isAmazonChoice") else "",
                                       "SIK IADE" if u.get("returnPolicy") == "frequently returned" else ""] if x)
        satir.append(f"| {i} | {(u.get('title') or '')[:70]} | {u.get('asin', '')} | {fiyat} | {u.get('stars', '')} | "
                     f"{u.get('reviewsCount', '')} | {u.get('monthlyPurchaseVolume') or u.get('boughtInLastMonth') or ''} | {rank} | {rozet} |")
    return "\n".join(satir)


def calistir(girdi: dict, ad: str, k: Path) -> int:
    print("cekim basliyor (Apify)...")
    t0 = time.time()
    veri = istek(f"/acts/{AKTOR}/run-sync-get-dataset-items?timeout=280", girdi, zaman=300)
    if not isinstance(veri, list):
        print(f"beklenmeyen cevap: {str(veri)[:300]}")
        return 1
    cik = k / "uretim" / "amazon"
    cik.mkdir(parents=True, exist_ok=True)
    (cik / f"{ad}.json").write_text(json.dumps(veri, ensure_ascii=False, indent=1), encoding="utf-8")
    (cik / f"{ad}.md").write_text(tablo(veri), encoding="utf-8")
    print(f"{len(veri)} sonuc · {time.time() - t0:.0f} sn · {cik / (ad + '.md')}")
    print(tablo(veri[:15]))
    return 0


def main() -> int:
    a = sys.argv[1:]
    if len(a) < 3 or a[1] not in ("urun", "ara"):
        print(__doc__)
        return 1
    k = Path(a[0]); mod = a[1]
    onay = "--onay" in a
    site = a[a.index("--site") + 1] if "--site" in a else "de"
    adet = int(a[a.index("--adet") + 1]) if "--adet" in a else 50
    bayrak = {"--onay", "--site", "--adet", site, str(adet)}
    deger = [x for x in a[2:] if x not in bayrak]
    if mod == "urun":
        urller = [url_yap(x, site) for x in deger]
        girdi = {"categoryOrProductUrls": [{"url": u} for u in urller], "maxItemsPerStartUrl": 1, "scrapeProductDetails": True}
        ad, adet = "urunler", len(urller)
    else:
        sorgu = " ".join(deger)
        girdi = {"categoryOrProductUrls": [{"url": f"https://www.amazon.{site}/s?k={urllib.parse.quote_plus(sorgu)}"}],
                 "maxItemsPerStartUrl": adet, "scrapeProductDetails": False}
        ad = "ara_" + re.sub(r"[^a-z0-9]+", "_", sorgu.lower()).strip("_")[:40]
    maliyet_goster(adet)
    if not onay:
        print("\nCEKIM YAPILMADI. Maliyeti kullaniciya soyle, onay alinca ayni komutu --onay ile calistir.")
        return 0
    return calistir(girdi, ad, k)


if __name__ == "__main__":
    raise SystemExit(main())
