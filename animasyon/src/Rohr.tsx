/**
 * ROHRREINIGUNGSSPIRALE ANIMASYONLARI — 06_rohrspirale_de icin; videonun
 * omurgasi boru capi (finalde cozulen "Angabe"). Vital.tsx ile ayni panel
 * ailesi, renk temadan (Auslese = sari).
 *
 *   rohrspanne  0–90 mm cetvel; urunun cap araligi bant olarak dolar.
 *               "15|" = alt sinir var, ust sinir yok (saga acik ok)
 *               "18-65|19-50" = baslik/metin celiskisi (iki bant, fark kirmizi)
 *               "final" = bes urun alt alta
 *   tiefe       boyuna kesit boru, spiral ilerler, 0–7,5 m isaretleri, tikanma
 *   karton      kutudan cikanlar: "+SPIRALE|-EIMER" -> ✓ / ✗ sirayla
 *   spannung    18 V NENN = 20 V SPITZE iki pil rozeti
 *   drehzahl    takometre ibresi 0 -> U/min ("?" = deger yok, ibre titrer)
 */
import React from "react";
import { yaziRengi } from "./tema";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sayiOku, sayiYaz } from "./dil";
import {
  ALT, Alt, BEYAZ, FONT, golge, isilti, kademe, KIRMIZI, konum, ORTA, Ozellik,
  Sar, SIKI, SOLUK, vurgu,
} from "./Vital";

/* KABUK — "daha profesyonel" (kullanici, 2026-11-24): ana tarz B teknik HUD,
   sirayla A cam panel. Tarz animasyonun girdigi 5 sn'lik slotun tek/cift
   olmasina gore secilir (rohrAnimasyon -> StilCtx). */
export type Stil = "hud" | "cam" | "vital" | "ince" | "cizgi";
export const StilCtx = React.createContext<{ stil: Stil; bas: number }>({ stil: "hud", bas: 0 });
const MONO = "'JetBrains Mono', Consolas, 'Courier New', monospace";
const OLCEK = 1.45;

export const Panel: React.FC<{ en: number; boy: number; op: number; left: number; top: number; children: React.ReactNode }> =
  ({ en, boy, op, left, top, children }) => {
  const { stil, bas } = React.useContext(StilCtx);
  const f = useCurrentFrame() - bas;
  const ortak: React.CSSProperties = { position: "absolute", left, top, width: en, height: boy, transform: `scale(${OLCEK})`,
    transformOrigin: "top left", opacity: op, padding: "18px 22px", boxSizing: "border-box" };
  if (stil === "vital") {   // 05 Vital: koyu zemin, solda ince tema cizgisi
    return (
      <div style={{ ...ortak, background: "linear-gradient(135deg, rgba(8,12,12,0.88), rgba(8,12,12,0.70))",
        borderLeft: `3px solid ${vurgu()}`, boxShadow: "0 0 26px rgba(0,0,0,0.25)" }}>
        <div style={{ position: "relative" }}>{children}</div>
      </div>);
  }
  if (stil === "cizgi") {   // 05 VITAL "BESTSELLER NR. 1" TARZI: zemin YOK, icerik maskeden yukari kayar,
                            // altta ince taban cizgisi + centikler kendini cizer (kullanici: "arkasi bos, yukari asagi giden cizgiler")
    const ray = interpolate(f, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const kay = interpolate(f, [4, 20], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    // SUREKLI HAREKET (kullanici: "animasyon hareket etmez mi"): panel yavasca suzulur,
    // taban cizgisinde bir isik gezer
    const suz = Math.sin(f / 24) * 5;
    const gez = ((f % 70) / 70);
    return (
      <div style={{ ...ortak, transform: `${ortak.transform} translateY(${suz.toFixed(2)}px)`, padding: "10px 4px",
        // ARKASI BOS (kullanici, 08: "arkasina bir sey koyma, karalti koyma"). Belirginlik zeminden degil,
        // her harf ve cizginin kenarina siki oturan koyu konturdan gelir (alan kaplayan hale YOK).
        filter: "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 1px 3px rgba(0,0,0,0.85))" }}>
        <div style={{ overflow: "hidden", position: "relative" }}>
          <div style={{ transform: `translateY(${kay}%)` }}>{children}</div>
        </div>
        <svg width={en} height={18} style={{ position: "absolute", left: 4, bottom: -6, overflow: "visible" }}>
          <line x1={0} y1={2} x2={(en - 8) * ray} y2={2} stroke={vurgu()} strokeWidth={2} style={{ filter: `drop-shadow(0 0 4px ${vurgu()})` }} />
          {ray >= 1 && <circle cx={(en - 8) * gez} cy={2} r={4} fill="#fff" style={{ filter: `drop-shadow(0 0 6px ${vurgu()}) drop-shadow(0 0 12px ${vurgu()})` }} />}
          {[0, 0.25, 0.5, 0.75, 1].map((o, i) => (
            <line key={i} x1={(en - 8) * o} y1={2} x2={(en - 8) * o} y2={o === 0 || o === 1 ? 12 : 7}
              stroke="rgba(255,255,255,0.95)" strokeWidth={1.5}
              opacity={interpolate(f, [2 + i * 1.5, 7 + i * 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />))}
        </svg>
      </div>);
  }
  if (stil === "ince") {    // INCE CIZGI: neredeyse saydam, 1 px parlak hatlar, cizgi kendini cizer
    const ciz = interpolate(f, [0, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const hat = `rgba(255,255,255,0.85)`;
    return (
      <div style={{ ...ortak, background: "linear-gradient(90deg, rgba(4,10,10,0.55), rgba(4,10,10,0.18))" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 1, width: `${ciz * 100}%`, background: hat,
          boxShadow: `0 0 6px ${vurgu()}` }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, height: 1, width: `${ciz * 100}%`, background: `linear-gradient(90deg, ${hat}, transparent)` }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: `${ciz * 100}%`, background: vurgu(), boxShadow: `0 0 6px ${vurgu()}` }} />
        <div style={{ position: "absolute", left: -3, top: -3, width: 7, height: 7, borderRadius: 4, background: vurgu(), boxShadow: `0 0 8px ${vurgu()}` }} />
        <div style={{ position: "relative" }}>{children}</div>
      </div>);
  }
  if (stil === "cam") {
    const sw = interpolate(f, [24, 54], [-0.3, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div style={{ ...ortak, borderRadius: 16, overflow: "hidden",
        // 07: beyaz zeminde cam gorunmuyordu; altina koyu ton
        background: "linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04)), rgba(12,18,24,0.55)",
        backdropFilter: "blur(16px) saturate(1.3)", WebkitBackdropFilter: "blur(16px) saturate(1.3)",
        border: "1px solid rgba(255,255,255,0.30)",
        boxShadow: "0 22px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.35)" }}>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
          background: `linear-gradient(110deg, transparent ${sw * 100 - 14}%, rgba(255,255,255,0.20) ${sw * 100}%, transparent ${sw * 100 + 14}%)` }} />
        <div style={{ position: "relative" }}>{children}</div>
      </div>);
  }
  const tara = interpolate(f, [6, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kose = (x: "l" | "r", y: "t" | "b") => (
    <div style={{ position: "absolute", width: 18, height: 18, [x === "l" ? "left" : "right"]: -1, [y === "t" ? "top" : "bottom"]: -1,
      [x === "l" ? "borderLeft" : "borderRight"]: `2px solid ${vurgu()}`, [y === "t" ? "borderTop" : "borderBottom"]: `2px solid ${vurgu()}` }} />);
  return (
    <div style={{ ...ortak, background: "rgba(4,8,12,0.86)", boxShadow: "0 18px 40px rgba(0,0,0,0.35)" }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
        backgroundSize: "20px 20px" }} />
      {tara < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${tara * 100}%`, height: 2,
        background: `linear-gradient(90deg, transparent, ${vurgu()}, transparent)`, opacity: 0.85 }} />}
      {kose("l", "t")}{kose("r", "t")}{kose("l", "b")}{kose("r", "b")}
      <div style={{ position: "relative" }}>{children}</div>
    </div>);
};

export const Baslik: React.FC<{ t: string }> = ({ t }) => {
  const { stil } = React.useContext(StilCtx);
  if (stil === "cizgi") return <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 700, 'wdth' 75", fontSize: 18, letterSpacing: "0.2em", color: yaziRengi(), textShadow: isilti(), marginBottom: 10 }}>{t}</div>;
  if (stil === "ince") return <div style={{ fontFamily: FONT, fontWeight: 400, fontSize: 13, letterSpacing: "0.32em", color: yaziRengi(), textShadow: isilti(), marginBottom: 12 }}>{t}</div>;
  if (stil === "vital") return <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 600, 'wdth' 72", fontSize: 15, letterSpacing: "0.22em", color: yaziRengi(), textShadow: isilti(), marginBottom: 10 }}>{t}</div>;
  return stil === "cam"
    ? <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, letterSpacing: "0.28em", color: "#ffffff", textShadow: isilti(), marginBottom: 10 }}>{t}</div>
    : <div style={{ fontFamily: MONO, fontSize: 13, letterSpacing: "0.22em", color: vurgu(), textShadow: isilti(), marginBottom: 10 }}>{"// " + t}</div>;
};

type N = { yer: { x: number; y: number } };

const MAXMM = 90;

export const Buyuk: React.FC<{ t: string; renk?: string; boy?: number }> = ({ t, renk, boy = 48 }) => {
  const { stil } = React.useContext(StilCtx);
  if (stil === "cizgi") return <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 800, 'wdth' 68", fontSize: boy * 1.15, color: renk ?? "#fff",
      textShadow: renk ? `0 0 1px rgba(0,0,0,0.95), 0 2px 8px rgba(0,0,0,0.8), 0 0 6px ${renk}` : `0 0 1px rgba(0,0,0,0.95), 0 2px 10px rgba(0,0,0,0.9)`, lineHeight: 1, whiteSpace: "nowrap" }}>{t}</div>;
  if (stil === "ince") return <div style={{ fontFamily: FONT, fontWeight: 300, fontVariationSettings: "'wght' 300, 'wdth' 80", fontSize: boy * 1.05, color: renk ?? "#fff",
      textShadow: renk ? `0 0 1px rgba(0,0,0,0.95), 0 0 8px ${renk}` : isilti(), lineHeight: 1, whiteSpace: "nowrap" }}>{t}</div>;
  if (stil === "vital") return <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 800, 'wdth' 68", fontSize: boy * 1.05, color: renk ?? "#fff",
      textShadow: renk ? `0 0 1px rgba(0,0,0,0.95), 0 0 6px ${renk}` : isilti(), lineHeight: 1, whiteSpace: "nowrap" }}>{t}</div>;
  return stil === "cam"
    ? <div style={{ fontFamily: FONT, fontWeight: 800, fontVariationSettings: "'wdth' 75", fontSize: boy * 1.08, color: renk ?? "#fff",
        textShadow: renk ? `0 0 1px rgba(0,0,0,0.95), 0 1px 2px rgba(0,0,0,0.9), 0 0 6px ${renk}` : isilti(), lineHeight: 1, whiteSpace: "nowrap" }}>{t}</div>
    : <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: boy * 0.92, letterSpacing: "-0.02em", color: renk ?? "#eef4fa",
        textShadow: renk ? `0 0 1px rgba(0,0,0,0.95), 0 1px 2px rgba(0,0,0,0.9), 0 0 6px ${renk}` : isilti(), lineHeight: 1, whiteSpace: "nowrap" }}>{t}</div>;
};

const Cetvel: React.FC<{ G: number }> = ({ G }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: G, height: 14, background: "rgba(255,255,255,0.10)",
      border: "1px solid rgba(255,255,255,0.25)", boxSizing: "border-box" }} />
    {[0, 15, 30, 45, 60, 75, 90].map(t => (
      <React.Fragment key={t}>
        <div style={{ position: "absolute", left: (t / MAXMM) * G - 1, top: 14, width: 2, height: 6, background: SOLUK }} />
        <div style={{ position: "absolute", left: (t / MAXMM) * G - 14, top: 22, width: 28, textAlign: "center",
          fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 12, color: SOLUK }}>{t}</div>
      </React.Fragment>))}
  </>
);

const bant = (G: number, a: number, b: number, dol: number, renk: string, top = 0, h = 14, cizgili = false) => {
  const x = (a / MAXMM) * G, w = ((b - a) / MAXMM) * G * dol;
  return <div style={{ position: "absolute", left: x, top, width: Math.max(0, w), height: h,
    background: cizgili ? `repeating-linear-gradient(45deg, ${renk} 0 6px, transparent 6px 11px)` : renk,
    boxShadow: cizgili ? "none" : `0 0 12px ${renk}` }} />;
};

const aralik = (s: string): [number, number] | null => {
  const m = s.split(/[-–]/).map(x => sayiOku(x.trim()).deger);
  return m.length === 2 && !isNaN(m[0]) && !isNaN(m[1]) ? [m[0], m[1]] : null;
};

/* 1. ROHRSPANNE — "<min>|<max>|<baslik>"  ornek: "40|70|NUR FÜR DIESE ROHRE" */
export const RohrSpanne: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  if ((parca[0] ?? "").toLowerCase() === "final") return <RohrFinal yer={yer} parca={parca} bas={bas} sure={sure} />;
  const G = 420;
  const r1 = aralik(parca[0] ?? ""), r2 = aralik(parca[1] ?? "");
  const celiski = !!(r1 && r2);
  const EN = 470, BOY = celiski ? 262 : 200, p = konum(yer, w, h, EN, BOY);
  const dol = A(10, 34, 0, 1);
  let ust: React.ReactNode, govde: React.ReactNode;
  if (celiski) {
    const [a1, b1] = r1!, [a2, b2] = r2!;
    const dol2 = A(26, 46, 0, 1), fark = A(44, 56, 0, 1);
    ust = <Buyuk t={`${a1}–${b1} ≠ ${a2}–${b2} MM`} boy={40} />;
    govde = (
      <div style={{ position: "relative", width: G, height: 92, marginTop: 20 }}>
        <div style={{ position: "absolute", left: -2, top: -16, fontFamily: FONT, fontVariationSettings: ALT,
          fontSize: 12, letterSpacing: "0.16em", color: SOLUK }}>TITEL</div>
        <Cetvel G={G} />
        {bant(G, a1, b1, dol, vurgu())}
        <div style={{ position: "absolute", left: -2, top: 46, fontFamily: FONT, fontVariationSettings: ALT,
          fontSize: 12, letterSpacing: "0.16em", color: SOLUK }}>TEXT</div>
        <div style={{ position: "absolute", left: 0, top: 62, width: G, height: 14, background: "rgba(255,255,255,0.10)" }} />
        {bant(G, a2, b2, dol2, vurgu(), 62)}
        {fark > 0 && bant(G, Math.min(b1, b2), Math.max(b1, b2), fark, KIRMIZI, 58, 22, true)}
      </div>);
  } else {
    const a = sayiOku(parca[0] ?? "0").deger || 0;
    const bS = (parca[1] ?? "").trim();
    const acik = !bS;
    const b = acik ? MAXMM : (sayiOku(bS).deger || MAXMM);
    const say = Math.round(A(6, 30, 0, 1) * a);
    ust = <Buyuk t={acik ? `MIND. ${say} MM` : `${say}–${Math.round(A(6, 30, 0, 1) * b)} MM`} />;
    govde = (
      <div style={{ position: "relative", width: G, height: 40, marginTop: 14 }}>
        <Cetvel G={G} />
        {acik
          ? <>{bant(G, a, MAXMM, dol, vurgu(), 0, 14, true)}
              <div style={{ position: "absolute", left: G * dol - 4, top: -9, fontFamily: FONT, fontVariationSettings: SIKI,
                fontSize: 26, color: vurgu(), opacity: dol, textShadow: golge }}>›?</div></>
          : bant(G, a, b, dol, vurgu())}
        <div style={{ position: "absolute", left: (a / MAXMM) * G - 1, top: -6, width: 3, height: 26, background: BEYAZ,
          opacity: A(4, 10, 0, 1) }} />
      </div>);
  }
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t="ROHRDURCHMESSER" />
      {ust}{govde}
      <Alt t={parca[2]} op={A(34, 44, 0, 1)} />
    </Panel></Sar>
  );
};

const FINAL_SATIR: [string, number, number | null, boolean][] = [
  ["CLEVERWERK", 15, null, false], ["MEISTERFAKTUR", 40, 70, false], ["XIIW", 19, 85, false],
  ["DOMINOX", 19, 50, true], ["POPULO", 18, 65, false],
];

const RohrFinal: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { A, cik } = kademe(frame, bas, sure);
  const G = 270, SAT = 44, EN = 540, BOY = 110 + FINAL_SATIR.length * SAT, p = konum(yer, w, h, EN, BOY);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "ROHRDURCHMESSER"} />
      {FINAL_SATIR.map(([ad, a, b, uyari], i) => {
        const dol = A(8 + i * 10, 22 + i * 10, 0, 1);
        return (
          <div key={ad} style={{ display: "flex", alignItems: "center", height: SAT, opacity: 0.25 + 0.75 * A(6 + i * 10, 12 + i * 10, 0, 1) }}>
            <div style={{ width: 140, flexShrink: 0, fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 21, letterSpacing: "0.04em",
              color: BEYAZ, textShadow: golge }}>{ad}</div>
            <div style={{ position: "relative", width: G, height: 14, flexShrink: 0 }}>
              <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.08)" }} />
              {b === null ? bant(G, a, MAXMM, dol, vurgu(), 0, 14, true) : bant(G, a, b, dol, uyari ? "rgba(255,170,60,0.95)" : vurgu())}
            </div>
            <div style={{ width: 70, marginLeft: 14, flexShrink: 0, fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 16,
              color: "rgba(255,255,255,0.85)", textShadow: golge }}>{b === null ? `${a}+` : `${a}–${b}`}</div>
          </div>);
      })}
      <Alt t={parca[2]} op={A(60, 70, 0, 1)} />
    </Panel></Sar>
  );
};

/* 2. TIEFE — "<metre>|<tikanma metre>|<baslik>"  ornek: "4|5|WIE TIEF IM ROHR?" */
export const Tiefe: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 480, BOY = 200, p = konum(yer, w, h, EN, BOY), G = 430, MAXM = 7.5;
  const hedef = sayiOku(parca[0] ?? "4").deger || 4;
  const tik = sayiOku(parca[1] ?? "5").deger || 5;
  const m = A(10, 44, 0, hedef);
  const x = (m / MAXM) * G, tx = (tik / MAXM) * G;
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[2] || "TIEFE IM ROHR"} />
      <Buyuk t={`${sayiYaz(Math.round(m * 10) / 10, 1)} M`} />
      <div style={{ position: "relative", width: G, height: 50, marginTop: 14 }}>
        <div style={{ position: "absolute", left: 0, top: 4, width: G, height: 22, borderRadius: 11,
          border: "2px solid rgba(255,255,255,0.35)", boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: tx - 9, top: 6, width: 18, height: 18, borderRadius: 9,
          background: "rgba(150,120,90,0.95)", boxShadow: "0 0 8px rgba(0,0,0,0.8)" }} />
        <div style={{ position: "absolute", left: 4, top: 13, width: Math.max(0, x - 4), height: 4,
          background: `repeating-linear-gradient(90deg, ${vurgu()} 0 5px, rgba(255,255,255,0.5) 5px 8px)` }} />
        <div style={{ position: "absolute", left: x - 5, top: 9, width: 10, height: 12, borderRadius: 3, background: BEYAZ }} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(t => (
          <div key={t} style={{ position: "absolute", left: (t / MAXM) * G - 8, top: 30, width: 16, textAlign: "center",
            fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 12, color: t === Math.round(tik) ? vurgu() : SOLUK }}>{t}</div>))}
      </div>
    </Panel></Sar>
  );
};

/* 3. KARTON — "+SPIRALE|+BEUTEL|-HANDSCHUHE|-EIMER" */
export const Karton: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const sat = parca.filter(Boolean).slice(0, 5);
  const EN = 340, BOY = 76 + sat.length * 40, p = konum(yer, w, h, EN, BOY);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t="IM KARTON" />
      {sat.map((s, i) => {
        const var_ = !s.startsWith("-");
        const ad = s.replace(/^[+-]/, "");
        const g = A(10 + i * 9, 18 + i * 9, 0, 1);
        const renk = var_ ? vurgu() : KIRMIZI;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, height: 40, opacity: g,
            transform: `translateX(${(1 - g) * 18}px)` }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, border: `2px solid ${renk}`, display: "flex",
              alignItems: "center", justifyContent: "center", fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 22,
              color: renk, boxShadow: `0 0 10px ${renk}` }}>{var_ ? "✓" : "✕"}</div>
            <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 25, letterSpacing: "0.05em",
              color: var_ ? BEYAZ : "rgba(255,255,255,0.55)", textShadow: golge,
              textDecoration: var_ ? "none" : "line-through", textDecorationColor: KIRMIZI }}>{ad}</div>
          </div>);
      })}
    </Panel></Sar>
  );
};

/* 4. SPANNUNG — "<nenn>|<spitze>|<baslik>"  ornek: "18|20|DASSELBE GERÄT" */
export const Spannung: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 430, BOY = 210, p = konum(yer, w, h, EN, BOY);
  const pil = (v: string, alt: string, g: number) => (
    <div style={{ width: 150, opacity: g, transform: `translateY(${(1 - g) * 14}px)` }}>
      <div style={{ position: "relative", height: 80, border: `3px solid ${vurgu()}`, borderRadius: 10,
        display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 14px rgba(0,0,0,0.6)` }}>
        <div style={{ position: "absolute", right: -11, top: 26, width: 8, height: 24, borderRadius: 2, background: vurgu() }} />
        <Buyuk t={`${v} V`} boy={42} />
      </div>
      <div style={{ textAlign: "center", marginTop: 8, fontFamily: FONT, fontVariationSettings: ALT, fontSize: 15,
        letterSpacing: "0.2em", color: "rgba(255,255,255,0.85)" }}>{alt}</div>
    </div>);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t="SPANNUNG" />
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {pil(parca[0] || "18", "NENN", A(8, 18, 0, 1))}
        <Buyuk t="=" boy={44} renk={BEYAZ} />
        {pil(parca[1] || "20", "SPITZE", A(18, 28, 0, 1))}
      </div>
      <Alt t={parca[2]} op={A(32, 42, 0, 1)} />
    </Panel></Sar>
  );
};

/* 5. DREHZAHL — "<U/min veya ?>|<baslik>|<alt>"  ornek: "650|U/MIN|VOLLKUPFERMOTOR" */
export const Drehzahl: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 370, BOY = 250, p = konum(yer, w, h, EN, BOY), MAX = 800, R = 110;
  const yok = (parca[0] ?? "").trim() === "?";
  const hedef = yok ? MAX * 0.45 : (sayiOku(parca[0] ?? "0").deger || 0);
  const v = A(8, 40, 0, hedef) + (yok ? Math.sin(f / 3) * 60 * A(30, 40, 0, 1) : 0);
  const aci = -180 + (Math.max(0, Math.min(MAX, v)) / MAX) * 180;
  const cx = 160, cy = 130;
  const yay = (a0: number, a1: number) => {
    const p0 = [cx + R * Math.cos(a0 * Math.PI / 180), cy + R * Math.sin(a0 * Math.PI / 180)];
    const p1 = [cx + R * Math.cos(a1 * Math.PI / 180), cy + R * Math.sin(a1 * Math.PI / 180)];
    return `M ${p0[0]} ${p0[1]} A ${R} ${R} 0 0 1 ${p1[0]} ${p1[1]}`;
  };
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "U/MIN"} />
      <svg width={320} height={150} style={{ display: "block" }}>
        <path d={yay(-180, 0)} stroke="rgba(255,255,255,0.18)" strokeWidth={14} fill="none" />
        <path d={yay(-180, Math.max(-179.9, aci))} stroke={yok ? "rgba(255,255,255,0.45)" : vurgu()} strokeWidth={14} fill="none" />
        <line x1={cx} y1={cy} x2={cx + (R - 22) * Math.cos(aci * Math.PI / 180)} y2={cy + (R - 22) * Math.sin(aci * Math.PI / 180)}
          stroke={BEYAZ} strokeWidth={4} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={8} fill={BEYAZ} />
        <text x={cx} y={cy - 26} textAnchor="middle" fontFamily="Archivo, Arial" fontWeight={800} fontSize={40}
          fill={yok ? KIRMIZI : vurgu()} style={{ fontVariationSettings: SIKI }}>{yok ? "?" : Math.round(v)}</text>
      </svg>
      <Alt t={parca[2]} op={A(30, 40, 0, 1)} />
    </Panel></Sar>
  );
};

export const ROHR_TURLER = ["rohrspanne", "tiefe", "karton", "spannung", "drehzahl"];

export const rohrAnimasyon = (tip: string, key: string, yer: N["yer"], parca: string[],
  bas: number, sure: number): React.ReactElement | null => {
  const o = { yer, parca, bas, sure };
  // Tarz icerikten: ayni animasyon hep ayni tarzda, farkli animasyonlar
  // yaklasik yari yariya HUD / cam (plan ici "bas" her planda 0'dan baslar).
  const h = (tip + parca.join("|")).split("").reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
  const stil: Stil = h % 3 === 0 ? "cam" : "hud";
  const sar = (el: React.ReactElement) => <StilCtx.Provider key={key} value={{ stil, bas }}>{el}</StilCtx.Provider>;
  const el = rohrIc(tip, key, o);
  return el ? sar(el) : null;
};

const rohrIc = (tip: string, key: string, o: Ozellik): React.ReactElement | null => {
  if (tip === "rohrspanne") return <RohrSpanne key={key} {...o} />;
  if (tip === "tiefe") return <Tiefe key={key} {...o} />;
  if (tip === "karton") return <Karton key={key} {...o} />;
  if (tip === "spannung") return <Spannung key={key} {...o} />;
  if (tip === "drehzahl") return <Drehzahl key={key} {...o} />;
  return null;
};
