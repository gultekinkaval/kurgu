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

let simdiki: Tema = SARI;

export const temaAyarla = (ad?: string) => {
  simdiki = ad === "vital" ? VITAL : SARI;
};

export const tema = (): Tema => simdiki;
