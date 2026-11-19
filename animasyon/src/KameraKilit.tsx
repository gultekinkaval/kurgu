/**
 * KAMERA KILIDI — vurgular resimle birlikte kaysin.
 *
 * SORUN
 * efekt.py her resmi hareketli klibe cevirirken kamera hareketini
 * goruntunun ICINE pisiriyor. Remotion o klibi oldugu gibi gosteriyor
 * ve vurgulari (halka, etiket, cizgi) SABIT ekran koordinatina
 * koyuyordu. Sonuc: makine kayiyor, halka yerinde duruyor. Goz bunu
 * "sahnenin icindeki isaret" olarak degil "cama yapistirilmis
 * cikartma" olarak okuyor. Animasyon cesidi ne kadar artsa da amator
 * duruyordu; sebep cesit azligi degil, bu kilitsizlikti.
 *
 * COZUM
 * efekt.py'nin arka plan donusumu kapali bicimde burada yeniden
 * kuruluyor. Vurgunun noktasi her karede ayni donusumden geciriliyor,
 * boylece isaret ettigi seye YAPISIK kaliyor.
 *
 * TUREV (efekt.py klip_yap icindeki Mb matrisi)
 *   taban = EN/TUVAL_EN = 1920/2304
 *   kb    = taban * sb
 *   sx    = kb*cx + EN/2 - kb*TUVAL_EN/2 + dxb
 * Yuzdeye cevrilince taban sadelesiyor ve tuval olculeri dusuyor:
 *   sx% = sb*px + 50*(1-sb) + dxb/19.2
 *   sy% = sb*py + 50*(1-sb) + dyb/10.8
 * (19.2 = 1920/100, 10.8 = 1080/100)
 *
 * SINIR
 * Bu ARKA PLAN donusumu. efekt.py onde kalan ozneyi biraz daha hizli
 * olcekliyor (sf 1.08'e karsi sb 1.04) ve kendi ayak noktasindan
 * cevirIyor. Vurgu noktalari hedef_taslak.py tarafindan bilerek
 * oznenin DISINDAN seciliyor, yani dogru donusum bu. Ozne uzerine
 * dusen bir nokta klip boyunca en fazla %4 kayar; gozle fark edilmiyor.
 * Tam kilit istenirse efekt.py'nin ayak noktasini (eksenX/eksenY)
 * plan.json'a yazmasi gerekir.
 *
 * Flow videolarinda (p.klip) kamera hareketi Flow'un kendi uretiminden
 * geliyor; parametresi BILINMIYOR, dolayisiyla kilit uygulanamaz.
 * Oralarda nokta sabit kalir — kilit() cagrilmaz.
 */

/** efekt.py'deki yumusat(): smoothstep. */
export const yumusat = (t: number) => t * t * (3 - 2 * t);

type Donusum = { sb: number; dxb: number; dyb: number };

/**
 * plan.json'daki kamera adi -> efekt.py'nin HAREKET adi.
 * efekt.py ile AYNI kalmali; orada degisirse burasi da degisir.
 */
const HAREKET: Record<string, string> = {
  iceri: "in",
  disari: "out",
  yanlamasina: "lr",
  soldan: "lr",
  sagdan: "rl",
  yukari: "up",
};

/** efekt.py klip_yap'taki per-kare parametreler, t yumusatilmis. */
const donusum = (kamera: string, t: number): Donusum => {
  switch (HAREKET[kamera] ?? "in") {
    case "out":
      return { sb: 1.10 - 0.10 * t, dxb: 0, dyb: 0 };
    // Hareket efekt.py'de IKINCI kez buyutuldu (bkz. oradaki not):
    // zoom %10, yanal +-180 px, dikey +-100 px, taban olcek 1.20.
    // Bu degerler ORAYLA BIREBIR AYNI kalmali, yoksa grafikler
    // resimden kopar.
    case "lr":
      return { sb: 1.20, dxb: -180 + 360 * t, dyb: 0 };
    case "rl":
      return { sb: 1.20, dxb: 180 - 360 * t, dyb: 0 };
    case "up":
      return { sb: 1.20, dxb: 0, dyb: 100 - 200 * t };
    default: // "in"
      return { sb: 1 + 0.10 * t, dxb: 0, dyb: 0 };
  }
};

export type Nokta = { x: number; y: number };

/**
 * Bir yuzde noktasini, klibin o karedeki kamera durumuna tasir.
 *
 * @param n      plan.json'daki nokta (yuzde, t=0 anindaki yeri)
 * @param kamera plan.kamera
 * @param frame  klip icindeki kare
 * @param toplam klibin toplam karesi (durationInFrames)
 */
export const kilit = (
  n: Nokta,
  kamera: string,
  frame: number,
  toplam: number,
): Nokta => {
  const t = yumusat(Math.min(1, Math.max(0, frame / Math.max(1, toplam - 1))));
  const { sb, dxb, dyb } = donusum(kamera, t);
  return {
    x: sb * n.x + 50 * (1 - sb) + dxb / 19.2,
    y: sb * n.y + 50 * (1 - sb) + dyb / 10.8,
  };
};

/** Nokta dizisi icin kilit(); [x,y] ciftleri olarak girer ve cikar. */
export const kilitHepsi = (
  noktalar: [number, number][],
  kamera: string,
  frame: number,
  toplam: number,
): [number, number][] =>
  noktalar.map(([x, y]) => {
    const p = kilit({ x, y }, kamera, frame, toplam);
    return [p.x, p.y] as [number, number];
  });
