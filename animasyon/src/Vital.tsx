/**
 * PREMIUM VITAL ANIMASYONLARI — 05_stirnthermometer_vital icin, videonun
 * konusunu KENDISI ciziyor (kural: her videoya uygun animasyon).
 *
 *   fieber      34–43 °C olcek; yesil/turuncu/kirmizi bolge, isaretci degere kayar
 *   messzeit    kronometre halkasi 0'dan N saniyeye dolar, sayi sayar
 *   speicher    hafiza kutucuklari dolar; dolunca en eski kutu duser
 *   datenblatt  urun sayfasi satiri: deger yazilir, ustu kirmizi cizilir, yorum
 *   abstand     termometre -> alin, "3–5 CM" araligi, alin ortasinda nisan
 *   modus       STIRN / OHR; kapak kalkar, vurgu ikinciye gecer
 *   vielseitig  dort alan sirayla yanar (Körper · Oberfläche · ...)
 *
 * Heiz.tsx ile ayni aile: koyu yari saydam zemin, solda tema cubugu,
 * Archivo sikistirilmis, OLCEK 1.45, rozet kosesine girmez.
 * plan.json vurgu satiri: "<tip> x,y | <alan|alan|...>"
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sayiOku, sayiYaz } from "./dil";
import { tema } from "./tema";

export const SIKI = "'wght' 800, 'wdth' 68";
export const ORTA = "'wght' 500, 'wdth' 88";
export const ALT = "'wght' 600, 'wdth' 72";
export const FONT = "Archivo, Arial, sans-serif";
const E = Easing.bezier(0.16, 1, 0.3, 1);
export const vurgu = () => tema().amber;
const TURUNCU = "rgba(255,170,60,0.98)";
export const KIRMIZI = "rgba(255,92,92,0.98)";
export const BEYAZ = "rgba(255,255,255,0.97)";
export const SOLUK = "rgba(255,255,255,0.62)";
/* PARLAK YAZI (kullanici, 2026-11-24): kendi CapCut alt yazisi saf beyaz ve
   haleli, bizimkiler soluk gri kaliyordu. Her ekran yazisi bu haleyi alir. */
// Hale rengi LOGODAN (kullanici: "logoyla da uyumlu oluyor renk"): Auslese mavi,
// Vital zumrut yesili -> tema().bantIsilti. Yazi beyaz kalir.
export const isilti = (rgb?: string) => {
  const c = rgb ?? tema().bantIsilti;
  return `0 0 1px rgba(0,0,0,0.95), 0 1px 2px rgba(0,0,0,0.9), 0 0 5px rgba(${c},0.75), 0 0 12px rgba(${c},0.35)`;
};
export const golge = "0 2px 10px rgba(0,0,0,0.9)";
const OLCEK = 1.45;
const ROZET = { en: 180, boy: 150 };

type Nokta = { x: number; y: number };
export type Ozellik = { yer: Nokta; parca: string[]; bas: number; sure: number };

export const kademe = (frame: number, bas: number, sure: number) => {
  const f = frame - bas;
  const A = (p: number, q: number, c: number, d: number) =>
    interpolate(f, [p, q], [c, d], { easing: E, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cik = f > sure - 8 ? interpolate(f, [sure - 8, sure], [1, 0], { extrapolateRight: "clamp" }) : 1;
  return { f, A, cik };
};

export const konum = (yer: Nokta, w: number, h: number, en: number, boy: number) => {
  const E2 = en * OLCEK, B2 = boy * OLCEK;
  const left = Math.min(Math.max((yer.x / 100) * w, 40), w - E2 - 40);
  let top = Math.min(Math.max((yer.y / 100) * h, 40), h - B2 - 40);
  if (left < ROZET.en && top < ROZET.boy) top = ROZET.boy + 10;
  return { left, top };
};

export const Panel: React.FC<{ en: number; boy: number; op: number; left: number; top: number;
  children: React.ReactNode }> = ({ en, boy, op, left, top, children }) => (
  <div style={{
    position: "absolute", left, top, width: en, height: boy,
    transform: `scale(${OLCEK})`, transformOrigin: "top left",
    background: "linear-gradient(135deg, rgba(8,12,12,0.86), rgba(8,12,12,0.66))",
    borderLeft: `3px solid ${vurgu()}`, opacity: op, padding: "16px 20px",
    boxSizing: "border-box", boxShadow: `0 0 26px rgba(${tema().parilti},0.18)`,
  }}>{children}</div>
);

export const Baslik: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: 15, letterSpacing: "0.22em",
    color: vurgu(), textShadow: isilti(), marginBottom: 10 }}>{t}</div>
);

export const Alt: React.FC<{ t?: string; op?: number }> = ({ t, op = 1 }) => t ? (
  <div style={{ fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 17, letterSpacing: "0.08em",
    color: "#ffffff", textShadow: isilti(), marginTop: 10, opacity: op }}>{t}</div>
) : null;

export const Sar: React.FC<{ cik: number; children: React.ReactNode }> = ({ cik, children }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>{children}</AbsoluteFill>
);

/* 1. FIEBER — "<deger>|<baslik>|<alt>"   ornek: "38,1|DREI FARBEN|GRÜN · ORANGE · ROT" */
export const FieberSkala: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 440, BOY = 200, p = konum(yer, w, h, EN, BOY);
  const hedef = sayiOku(parca[0] ?? "37").deger || 37;
  const MIN = 34, MAX = 43, G = 380;
  const deger = A(8, 34, MIN + 1, hedef);
  const xx = ((deger - MIN) / (MAX - MIN)) * G;
  const renk = deger < 37.5 ? vurgu() : deger < 38.5 ? TURUNCU : KIRMIZI;
  const bolge = (a: number, b: number, c: string) => (
    <div style={{ position: "absolute", left: ((a - MIN) / (MAX - MIN)) * G, width: ((b - a) / (MAX - MIN)) * G,
      top: 0, height: 14, background: c, opacity: 0.85 }} />);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "FIEBER"} />
      <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 50, color: renk, textShadow: golge, lineHeight: 1 }}>
        {sayiYaz(Math.round(deger * 10) / 10, 1)}<span style={{ fontSize: 26 }}> °C</span>
      </div>
      <div style={{ position: "relative", width: G, height: 34, marginTop: 10 }}>
        {bolge(MIN, 37.5, vurgu())}{bolge(37.5, 38.5, TURUNCU)}{bolge(38.5, MAX, KIRMIZI)}
        <div style={{ position: "absolute", left: xx - 7, top: -6, width: 14, height: 26, borderRadius: 4,
          background: BEYAZ, boxShadow: `0 0 12px ${renk}` }} />
        {[34, 37, 40, 43].map(t => (
          <div key={t} style={{ position: "absolute", left: ((t - MIN) / (MAX - MIN)) * G - 10, top: 18, width: 20,
            textAlign: "center", fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 12, color: SOLUK }}>{t}</div>))}
      </div>
      <Alt t={parca[2]} op={A(26, 36, 0, 1)} />
    </Panel></Sar>
  );
};

/* 2. MESSZEIT — "<saniye>|<baslik>|<marke>"   ornek: "1|SEKUNDE|FEMOMETER" */
export const MessZeit: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 340, BOY = 190, p = konum(yer, w, h, EN, BOY);
  const sn = sayiOku(parca[0] ?? "1").deger || 1;
  const bas2 = 10;
  const ilerle = interpolate(f, [bas2, bas2 + sn * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bitti = ilerle >= 1;
  const R = 46, C = 2 * Math.PI * R;
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={(parca[2] || "MESSZEIT").toUpperCase()} />
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width={110} height={110} viewBox="0 0 110 110">
          <circle cx={55} cy={55} r={R} fill="none" stroke={SOLUK} strokeWidth={8} />
          <circle cx={55} cy={55} r={R} fill="none" stroke={vurgu()} strokeWidth={8} strokeLinecap="round"
            strokeDasharray={`${C * ilerle} ${C}`} transform="rotate(-90 55 55)"
            style={{ filter: `drop-shadow(0 0 6px ${vurgu()})` }} />
          {bitti && <path d="M38 56 l11 11 l22 -24" fill="none" stroke={BEYAZ} strokeWidth={7}
            strokeLinecap="round" strokeLinejoin="round" opacity={A(bas2 + sn * fps, bas2 + sn * fps + 6, 0, 1)} />}
        </svg>
        <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 54, color: BEYAZ, textShadow: golge, lineHeight: 1 }}>
          {sayiYaz(Math.round(sn * ilerle * 10) / 10, 1)}
          <div style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: 17, letterSpacing: "0.16em", color: vurgu() }}>
            {parca[1] || "SEK."}</div>
        </div>
      </div>
    </Panel></Sar>
  );
};

/* 3. SPEICHER — "<adet>|<baslik>|<alt>"   ornek: "50|SPEICHER|ÄLTERE FALLEN RAUS" */
export const Speicher: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const n = Math.max(5, Math.min(60, Math.round(sayiOku(parca[0] ?? "50").deger || 50)));
  const sutun = 10, satir = Math.ceil(n / sutun), K = 30, B = 6;
  const EN = 40 + sutun * (K + B), BOY = 130 + satir * (K + B), p = konum(yer, w, h, EN, BOY);
  const dolan = Math.round(A(8, 40, 0, n));
  const kay = A(46, 60, 0, 1);   // en eski kutu duser, sira kayar
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "SPEICHER"} />
      <div style={{ position: "relative", width: sutun * (K + B), height: satir * (K + B) }}>
        {Array.from({ length: n }, (_, i) => {
          const s = Math.floor(i / sutun), c = i % sutun;
          const ilk = i === 0;
          return <div key={i} style={{ position: "absolute", left: c * (K + B), top: s * (K + B) + (ilk ? kay * 40 : 0),
            width: K, height: K, borderRadius: 4, opacity: i < dolan ? (ilk ? 1 - kay : 1) : 0.15,
            background: i < dolan ? vurgu() : SOLUK, boxShadow: i < dolan ? `0 0 6px ${vurgu()}` : "none" }} />;
        })}
      </div>
      <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 30, color: BEYAZ, textShadow: golge, marginTop: 8 }}>
        {dolan} <span style={{ fontSize: 18, color: SOLUK }}>/ {n}</span></div>
      <Alt t={parca[2]} op={A(46, 56, 0, 1)} />
    </Panel></Sar>
  );
};

/* 4. DATENBLATT — "<alan>|<deger>|<yorum>"   ornek: "GEWICHT|0,16 g|LEICHTER ALS PAPIER" */
export const Datenblatt: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 460, BOY = 180, p = konum(yer, w, h, EN, BOY);
  const deger = parca[1] || "?";
  const harf = Math.round(A(8, 22, 0, deger.length));
  const cizgi = A(26, 34, 0, 1);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t="DATENBLATT" />
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, borderTop: `1px solid ${SOLUK}`,
        borderBottom: `1px solid ${SOLUK}`, padding: "8px 0" }}>
        <div style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: 17, letterSpacing: "0.14em",
          color: "rgba(255,255,255,0.7)", minWidth: 150 }}>{parca[0] || ""}</div>
        <div style={{ position: "relative", fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 40,
          color: BEYAZ, textShadow: golge }}>
          {deger.slice(0, harf)}
          <div style={{ position: "absolute", left: -6, top: "52%", height: 5, borderRadius: 3, background: KIRMIZI,
            width: `calc(${cizgi * 100}% + 12px)`, transform: "rotate(-6deg)", boxShadow: `0 0 8px ${KIRMIZI}` }} />
        </div>
      </div>
      <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 22, letterSpacing: "0.06em",
        color: vurgu(), textShadow: golge, marginTop: 10, opacity: A(34, 44, 0, 1) }}>{parca[2] || ""}</div>
    </Panel></Sar>
  );
};

/* 5. ABSTAND — "<min>|<max>|<baslik>"   ornek: "3|5|ZIELLICHT IN DIE MITTE" */
export const Abstand: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 440, BOY = 210, p = konum(yer, w, h, EN, BOY);
  const ok = A(10, 26, 0, 1);
  const nabiz = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[2] || "ABSTAND"} />
      <svg width={400} height={130} viewBox="0 0 400 130">
        <rect x={10} y={50} width={110} height={34} rx={14} fill="rgba(255,255,255,0.9)" />
        <rect x={112} y={56} width={16} height={22} rx={5} fill={vurgu()} />
        <path d="M330 10 C 290 40, 290 90, 330 122" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={5} strokeLinecap="round" />
        <line x1={132} y1={67} x2={132 + 160 * ok} y2={67} stroke={vurgu()} strokeWidth={3} strokeDasharray="6 6" />
        <circle cx={302} cy={67} r={6 + 4 * nabiz} fill={vurgu()} opacity={ok} style={{ filter: `drop-shadow(0 0 8px ${vurgu()})` }} />
        <line x1={136} y1={104} x2={296} y2={104} stroke={BEYAZ} strokeWidth={2} opacity={ok} />
        <line x1={136} y1={96} x2={136} y2={112} stroke={BEYAZ} strokeWidth={2} opacity={ok} />
        <line x1={296} y1={96} x2={296} y2={112} stroke={BEYAZ} strokeWidth={2} opacity={ok} />
      </svg>
      <div style={{ position: "absolute", left: 150, bottom: 14, fontFamily: FONT, fontVariationSettings: SIKI,
        fontSize: 30, color: BEYAZ, textShadow: golge, opacity: ok }}>{parca[0] || "3"}–{parca[1] || "5"} CM</div>
    </Panel></Sar>
  );
};

/* 6. MODUS — "<a>|<b>|<alt>"   ornek: "STIRN|OHR|AUTOMATISCH" */
export const Modus: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 420, BOY = 180, p = konum(yer, w, h, EN, BOY);
  const gec = A(28, 40, 0, 1);
  const kutu = (t: string, aktif: number) => (
    <div style={{ flex: 1, textAlign: "center", padding: "10px 0", borderRadius: 6,
      fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 30, letterSpacing: "0.06em",
      color: aktif > 0.5 ? "rgba(6,20,14,0.98)" : BEYAZ,
      background: `rgba(${tema().parilti},${0.12 + 0.86 * aktif})`, border: `2px solid ${vurgu()}` }}>{t}</div>);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t="MODUS" />
      <div style={{ display: "flex", gap: 14 }}>{kutu(parca[0] || "STIRN", 1 - gec)}{kutu(parca[1] || "OHR", gec)}</div>
      <Alt t={parca[2]} op={A(36, 46, 0, 1)} />
    </Panel></Sar>
  );
};

/* 7. VIELSEITIG — "<a>|<b>|<c>|<d>"   ornek: "KÖRPER|OBERFLÄCHE|FLÜSSIGKEIT|RAUM" */
export const Vielseitig: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const adlar = parca.filter(Boolean).slice(0, 4);
  const EN = 470, BOY = 90 + adlar.length * 34, p = konum(yer, w, h, EN, BOY);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={`${adlar.length} IN 1`} />
      {adlar.map((t, i) => {
        const yan = A(10 + i * 8, 18 + i * 8, 0, 1);
        return <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, height: 34, opacity: 0.3 + 0.7 * yan }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: vurgu(), boxShadow: `0 0 ${10 * yan}px ${vurgu()}` }} />
          <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 26, letterSpacing: "0.05em", color: BEYAZ, textShadow: golge }}>{t}</div>
        </div>;
      })}
    </Panel></Sar>
  );
};

export const VITAL_TURLER = ["fieber", "messzeit", "speicher", "datenblatt", "abstand", "modus", "vielseitig"];

export const vitalAnimasyon = (tip: string, key: string, yer: Nokta, parca: string[],
  bas: number, sure: number): React.ReactElement | null => {
  const o = { yer, parca, bas, sure };
  if (tip === "fieber") return <FieberSkala key={key} {...o} />;
  if (tip === "messzeit") return <MessZeit key={key} {...o} />;
  if (tip === "speicher") return <Speicher key={key} {...o} />;
  if (tip === "datenblatt") return <Datenblatt key={key} {...o} />;
  if (tip === "abstand") return <Abstand key={key} {...o} />;
  if (tip === "modus") return <Modus key={key} {...o} />;
  if (tip === "vielseitig") return <Vielseitig key={key} {...o} />;
  return null;
};
