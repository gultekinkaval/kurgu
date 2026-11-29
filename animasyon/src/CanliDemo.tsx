/**
 * ONCE / SONRA demosu (20 sn): 0-10 sn mevcut animasyonlar (duz giris, acildiktan sonra durur),
 * 10-20 sn ayni bilgiler YAY FIZIGI + KADEMELI GIRIS + SUREKLI CANLILIK + RAKAM CARPMASI ile.
 */
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { steckdoseAnimasyon } from "./Steckdose";
import { tema, temaAyarla } from "./tema";

const F = "Archivo, Arial, sans-serif";
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 2px 8px rgba(0,0,0,0.85))";
const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const FONT_CSS = `@font-face { font-family: "Archivo"; src: url("${staticFile("fonts/Archivo-VF.ttf")}"); font-weight: 100 900; font-stretch: 62% 125%; }`;

const Arka: React.FC = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile("demo3b/arka.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
    transform: `scale(${1.05 + f / 4000})`, filter: "brightness(0.8)" }} />;
};
const Rozet: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ position: "absolute", right: 60, top: 50, fontFamily: F, fontVariationSettings: "'wght' 800, 'wdth' 75", fontSize: 34, letterSpacing: "0.2em",
    color: "#111", background: "#ffd23f", padding: "8px 18px", borderRadius: 6 }}>{t}</div>
);

/* harf harf dalga ile acilan baslik (kademeli) */
const Dalga: React.FC<{ t: string; t0: number; boy: number; renk?: string }> = ({ t, t0, boy, renk = "#fff" }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return <div style={{ display: "flex", fontFamily: F, fontVariationSettings: "'wght' 800, 'wdth' 70", fontSize: boy, color: renk, lineHeight: 1 }}>
    {t.split("").map((ch, i) => { const s = spring({ frame: f - t0 - i * 1.6, fps, config: { damping: 11, stiffness: 160 } });
      return <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - s) * 40}px) scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.4), whiteSpace: "pre" }}>{ch}</span>; })}
  </div>;
};

/* SONRA: watt siniri — cubuk yayla firlar, sinirda sarsilir, sonra surekli nefes alir */
const WattCanli: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const c = tema().vurgu;
  const giris = spring({ frame: f, fps, config: { damping: 14, stiffness: 120 } });
  const BW = 760, lim = 1725, cihaz = 2000, MAX = 2600, x = (v: number) => (v / MAX) * BW;
  const dolu = spring({ frame: f - 14, fps, config: { damping: 9, stiffness: 70 } }) * cihaz;
  const asti = dolu > lim; const carp = asti ? Math.max(0, 1 - (f - 40) / 14) : 0;
  const sars = asti && f > 34 ? Math.sin(f * 2.3) * 6 * carp : 0;
  const nefes = 1 + 0.015 * Math.sin(f / 6);
  const renk = asti ? "rgba(255,92,92,0.98)" : "rgba(80,220,140,0.98)";
  return <div style={{ position: "absolute", left: 80, top: 150, transform: `translateX(${(1 - giris) * -80 + sars}px) scale(${nefes})`, opacity: giris, filter: KONTUR }}>
    <Dalga t={`GRENZE DER STECKDOSE · 1.725 W`} t0={2} boy={30} renk={c} />
    <svg width={BW} height={110} style={{ overflow: "visible", marginTop: 10 }}>
      <rect x={0} y={34} width={BW} height={30} rx={5} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={1.6} />
      {Array.from({ length: 13 }, (_, i) => { const s = spring({ frame: f - 6 - i * 1.5, fps, config: { damping: 12 } });
        return <line key={i} x1={i * 50} x2={i * 50} y1={70} y2={70 + 10 * s} stroke="#fff" opacity={0.7 * s} />; })}
      <rect x={2} y={36} width={Math.max(0, x(dolu) - 4)} height={26} rx={4} fill={renk} style={{ filter: `drop-shadow(0 0 ${8 + 6 * Math.sin(f / 5)}px ${renk})` }} />
      <rect x={Math.max(0, x(dolu) - 40) + ((f * 6) % 40)} y={36} width={14} height={26} fill="rgba(255,255,255,0.45)" />
      <line x1={x(lim)} x2={x(lim)} y1={18} y2={80} stroke={c} strokeWidth={3} />
      <text x={x(lim)} y={12} textAnchor="middle" fontFamily="Archivo" fontSize={17} fill={c}>1.725 W</text>
    </svg>
    {asti && <div style={{ marginTop: 6, transform: `scale(${1 + 0.35 * carp})`, transformOrigin: "left center" }}>
      <Dalga t="ÜBERLAST · AUS" t0={34} boy={78} renk="rgba(255,92,92,0.98)" /></div>}
  </div>;
};

/* SONRA: rakam carpmasi — buyuk gelir, sarsilarak oturur, flas + halka, sonra hafif titresir */
const Carpma: React.FC<{ ust: string; alt: string }> = ({ ust, alt }) => {
  const f = useCurrentFrame(); const { fps, width: W, height: H } = useVideoConfig(); const c = tema().vurgu;
  const s = spring({ frame: f, fps, config: { damping: 8, stiffness: 200, mass: 0.7 } });
  const flas = interpolate(f, [4, 10], [0.7, 0], kl);
  const halka = interpolate(f, [4, 26], [0, 1], kl);
  const tit = f > 20 ? Math.sin(f / 4) * 1.5 : 0;
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: `rgba(255,255,255,${flas})` }} />
    <div style={{ position: "absolute", left: W * 0.72, top: H * 0.38, width: 0, height: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "absolute", width: 300 + 900 * halka, height: 300 + 900 * halka, borderRadius: "50%", border: `4px solid ${c}`, opacity: 1 - halka }} />
    <div style={{ transform: `scale(${2.6 - 1.6 * s}) translateY(${tit}px)`, filter: KONTUR, textAlign: "center" }}>
      <div style={{ fontFamily: F, fontVariationSettings: "'wght' 850, 'wdth' 66", fontSize: 170, color: "#fff", lineHeight: 0.9, whiteSpace: "nowrap",
        textShadow: `0 0 30px ${c}` }}>{ust}</div>
      <div style={{ marginTop: 18, opacity: interpolate(f, [12, 22], [0, 1], kl), display: "flex", justifyContent: "center" }}><Dalga t={alt} t0={12} boy={34} renk={c} /></div>
    </div>
    </div>
  </AbsoluteFill>;
};

export const CanliDemo: React.FC = () => {
  temaAyarla("sari");
  return (<AbsoluteFill style={{ background: "#000" }}>
    <style>{FONT_CSS}</style>
    {/* ONCE */}
    <Sequence from={0} durationInFrames={250}>
      <Arka />
      <Sequence from={0} durationInFrames={125}>{steckdoseAnimasyon("wattgrenze", "a", { x: 4, y: 14 }, ["1725", "2000", "HEIZLÜFTER", "VORHER IN DIE ANLEITUNG SCHAUEN"], 0, 125)}</Sequence>
      <Sequence from={125} durationInFrames={125}>{steckdoseAnimasyon("ampererechnung", "b", { x: 4, y: 14 }, ["7,5", "230", "3680", "STEHT NUR EINMAL IN DER TABELLE"], 0, 125)}</Sequence>
      <Rozet t="ÖNCE" />
    </Sequence>
    {/* SONRA */}
    <Sequence from={250} durationInFrames={250}>
      <Arka />
      <Sequence from={0} durationInFrames={125}><WattCanli /></Sequence>
      <Sequence from={125} durationInFrames={125}><Carpma ust="7,5 A" alt="NUR EINMAL · IN DER TABELLE" /></Sequence>
      <Rozet t="SONRA" />
    </Sequence>
  </AbsoluteFill>);
};
