/* KANAL TEMASI — yazi ve grafiklerin vurgu rengi.
 *
 * Auslese/Tech: sari-amber. Premium Vital: yesil neon (logo: zumrut /
 * nane yesili + altin). Kullanici ornek kareyi gosterdi: "yazi rengimiz
 * degisecek" (2026-11-22).
 *
 * dil.ts ile ayni desen: Video bileseni her karede once temaAyarla()
 * cagirir, alt bilesenler tema() ile okur. Modul sabiti OLMAZ — import
 * aninda hesaplanan sabit temayi hic gormuyordu.
 */
export type Tema = {
  ad: string;
  vurgu: string;      // yazi kutusu, cizgi, cubuk dolgusu (eski sari)
  amber: string;      // grafik panelleri (eski amber)
  parilti: string;    // yazi parlarken "r,g,b"
  bantA: string;      // alt bant seridi, koyu uc
  bantB: string;      // alt bant seridi, acik uc
  bantIsilti: string; // alt bant yazi halesi "r,g,b"
  yazi?: string;      // panel/kart icindeki vurgulu YAZI rengi (yoksa vurgu)
  koyu?: string;      // Samsung koyu mavisi: dolu kutu zemini, beyaz kutuda yazi
};

const SARI: Tema = {
  ad: "sari",
  vurgu: "rgba(255,206,84,0.98)",
  amber: "rgba(255,186,64,0.98)",
  parilti: "255,236,190",
  bantA: "rgba(58,170,245,0.85)",
  bantB: "rgba(120,215,255,1)",
  bantIsilti: "90,190,255",
};

const VITAL: Tema = {
  ad: "vital",
  vurgu: "rgba(72,255,168,0.98)",
  amber: "rgba(60,240,160,0.98)",
  parilti: "190,255,222",
  bantA: "rgba(28,190,130,0.85)",
  bantB: "rgba(110,255,190,1)",
  bantIsilti: "60,230,150",
};

/* Samsung urun videolari (12 Galaxy Buds, 2026-11-30): kullanici Samsung
   videolarinda yazilari Samsung mavisi tonlari + isiltili beyazla yapiyordu. */
const SAMSUNG: Tema = {
  ad: "samsung",
  vurgu: "rgba(33,137,255,0.98)",
  amber: "rgba(110,185,255,0.98)",
  parilti: "228,242,255",
  bantA: "rgba(20,40,160,0.88)",
  bantB: "rgba(90,170,255,1)",
  bantIsilti: "70,150,255",
  yazi: "rgba(245,250,255,0.98)",
  koyu: "rgb(20,40,160)",
};

/* Premium Pfote (2026-12-08): kullanici "yazilar kanal logosu renkleri olacak".
   Logo: antrasit #2A2A2E + turuncu #F28C28, harfler gumus. */
const PFOTE: Tema = {
  ad: "pfote",
  vurgu: "rgba(242,140,40,0.98)",
  amber: "rgba(255,168,76,0.98)",
  parilti: "255,222,184",
  bantA: "rgba(42,42,46,0.88)",
  bantB: "rgba(242,140,40,1)",
  bantIsilti: "242,140,40",
  koyu: "rgb(42,42,46)",
};

let simdiki: Tema = SARI;

export const temaAyarla = (ad?: string) => {
  simdiki = ad === "vital" ? VITAL : ad === "samsung" ? SAMSUNG : ad === "pfote" ? PFOTE : SARI;
};

export const tema = (): Tema => simdiki;

/* Panel ve kart icindeki vurgulu yazinin rengi: Samsung'da beyaz, digerlerinde vurgu. */
export const yaziRengi = (): string => simdiki.yazi ?? simdiki.vurgu;
