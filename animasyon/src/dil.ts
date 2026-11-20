/**
 * Videonun dili. plan.json -> video.dil ("de" | "en"); yoksa Almanca.
 *
 * Neden var: abone dugmesi ve rakamlar Almanca sabit yaziliydi
 * ("ABONNIERT", 1.547, 4,1). Ingilizce videoda ekrana boyle cikti.
 * Video bileseni her karede once dilAyarla() cagirir, alt bilesenler
 * dil() ve sayiYaz() ile okur.
 */
export type Dil = "de" | "en";

let aktif: Dil = "de";

export const dilAyarla = (d?: string) => {
  aktif = d === "en" ? "en" : "de";
};

export const dil = (): Dil => aktif;

/** Rakami videonun dilinde yazar: en 1,547 / 4.77 — de 1.547 / 4,77 */
export const sayiYaz = (n: number, ondalik = 0) =>
  n.toLocaleString(aktif === "en" ? "en-US" : "de-DE", {
    minimumFractionDigits: ondalik,
    maximumFractionDigits: ondalik,
  });

/**
 * Sahne dosyasindaki rakami okur, kac ondalik oldugunu da dondurur.
 * "4,77" ve "4.77" -> 4.77 (2 ondalik); "18.400" / "18,400" -> 18400.
 * Ayiractan sonra tam uc hane varsa binlik sayilir.
 * Once Number("4,77") NaN veriyordu, ekranda "0 LB" cikiyordu.
 */
export const sayiOku = (s?: string): { deger: number; ondalik: number } => {
  const t = (s ?? "").trim();
  const m = t.match(/^-?\d+(?:[.,]\d+)*/);
  if (!m) return { deger: 0, ondalik: 0 };
  const parca = m[0].split(/[.,]/);
  if (parca.length === 1) return { deger: Number(parca[0]), ondalik: 0 };
  const son = parca[parca.length - 1];
  if (son.length === 3) return { deger: Number(parca.join("")), ondalik: 0 };
  const tam = parca.slice(0, -1).join("");
  return { deger: Number(`${tam}.${son}`), ondalik: son.length };
};

/** Sayarken ara degeri ondalik hanesine yuvarlar. */
export const yuvarla = (n: number, ondalik = 0) => {
  const k = Math.pow(10, ondalik);
  return Math.round(n * k) / k;
};
