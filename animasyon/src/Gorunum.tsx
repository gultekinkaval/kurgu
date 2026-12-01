/**
 * PROFESYONEL GORUNUM (2026-12-01, kullanici "daha profesyonel gozuksun"): uc katman.
 *   Renklendirme  — ortak "film" tonu: hafif kontrast, gölgeler soguk camgobegi, ışıklar sicak, siyah hafif kalkik.
 *                   (resimler ayrica hat/renk_esitle.py ile ayni isiga/sicakliga cekilir)
 *   FilmDokusu2   — gren, vinyet, kesimlerde gecen isik sizmasi, istege bagli sinematik bant. Doz ayarlanabilir.
 *   BolumKarti    — TV belgeseli bolum acilisi: koyu zemin, ince numara, kendini ciken cizgi, baslik.
 * GorunumDeneme: ayni 15 sn uc versiyon (1 = bugunku, 2 = hafif, 3 = guclu); kullanici numara secer.
 */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SahneYazi } from "./SahneYazi";
import { UrunAdi } from "./Starthilfe";
import { FilmDokusu } from "./Belgesel";
import { temaAyarla, tema } from "./tema";
import { FontTanimi } from "./Katmanlar";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const F = "Archivo, Arial, sans-serif";

export type Gorunum = { renk: number; doku: number; bant: number; kart: boolean };
export const GORUNUM: Record<string, Gorunum> = {
  yok: { renk: 0, doku: 0, bant: 0, kart: false },
  hafif: { renk: 0.7, doku: 0.7, bant: 0, kart: true },
  guclu: { renk: 1, doku: 1, bant: 0.55, kart: true },
};

/* sahne katmaninin USTUNE (yazinin ALTINA) konur: rengi ortak "film" tonuna ceker */
export const Renklendirme: React.FC<{ g: number }> = ({ g }) => g <= 0 ? null : (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {/* gölgeler soguk, isiklar sicak (teal-orange, abartisiz) */}
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,70,95,${0.22 * g}) 0%, rgba(0,55,80,${0.16 * g}) 55%, rgba(255,150,80,${0.10 * g}) 100%)`, mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: `rgba(255,170,110,${0.06 * g})`, mixBlendMode: "overlay" }} />
    {/* siyah hafif kalkik (film) */}
    <AbsoluteFill style={{ background: `rgba(18,22,30,${0.10 * g})`, mixBlendMode: "lighten" }} />
  </AbsoluteFill>);

/* sahne kapsayicisina verilen CSS filtresi (kontrast/doygunluk) */
export const renkFiltre = (g: number) => g <= 0 ? undefined : `contrast(${1 + 0.08 * g}) saturate(${1 - 0.08 * g})`;

export const FilmDokusu2: React.FC<{ doz: number; bant?: number; kesimler?: number[] }> = ({ doz, bant = 0, kesimler = [] }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  if (doz <= 0 && bant <= 0) return null;
  // kesimde gecen sicak isik sizmasi (0,9 sn)
  const yakin = kesimler.map(k => f - k).find(d => d > -6 && d < 22);
  const sz = yakin === undefined ? 0 : interpolate(yakin, [-6, 4, 22], [0, 1, 0], kl);
  const sx = yakin === undefined ? 0 : interpolate(yakin, [-6, 22], [-20, 120], kl);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {sz > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 80% at ${sx}% 40%, rgba(255,160,80,${0.42 * sz * doz}), rgba(255,110,40,${0.12 * sz * doz}) 45%, rgba(0,0,0,0) 75%)`, mixBlendMode: "screen" }} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${62 - 10 * doz}%, rgba(0,0,0,${0.35 + 0.25 * doz}) 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.06 + 0.09 * doz, mixBlendMode: "overlay" }}>
        <filter id={`g2${f % 10}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 10} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter={`url(#g2${f % 10})`} />
      </svg>
      {bant > 0 && <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: H * 0.105 * bant, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.105 * bant, background: "#000" }} />
      </>}
    </AbsoluteFill>);
};

/* TV belgeseli bolum acilisi. sure kare; sonda kendiliginden saydamlasir (alttaki sahne gorunur) */
export const BolumKarti: React.FC<{ no: string; baslik: string; alt?: string; sure: number }> = ({ no, baslik, alt, sure }) => {
  const f = useCurrentFrame();
  if (f > sure) return null;
  const cik = interpolate(f, [sure - 14, sure], [1, 0], kl);
  const n = interpolate(f, [2, 26], [0, 1], { ...kl, easing: eo });
  const c = interpolate(f, [10, 40], [0, 1], { ...kl, easing: eo });
  const b = interpolate(f, [18, 38], [0, 1], { ...kl, easing: eo });
  const a = interpolate(f, [28, 46], [0, 1], { ...kl, easing: eo });
  const v = tema().vurgu;
  return (
    <AbsoluteFill style={{ opacity: cik, background: "radial-gradient(ellipse at 50% 45%, #15191f 0%, #07080a 70%)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", transform: `translateY(${(1 - n) * 14}px)` }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 200, 'wdth' 80", fontSize: 150, lineHeight: 1, color: "transparent",
          WebkitTextStroke: `2px rgba(255,255,255,${0.85 * n})`, letterSpacing: "0.08em", textShadow: `0 0 30px rgba(255,255,255,${0.12 * n})` }}>{no}</div>
        <div style={{ margin: "26px auto 22px", height: 2, width: 520 * c, background: `linear-gradient(90deg, rgba(255,255,255,0), ${v}, rgba(255,255,255,0))`, boxShadow: `0 0 12px ${v}` }} />
        <div style={{ overflow: "hidden" }}>
          <div style={{ fontFamily: F, fontVariationSettings: "'wght' 760, 'wdth' 72", fontSize: 64, letterSpacing: "0.16em", color: "#fff",
            transform: `translateY(${(1 - b) * 100}%)` }}>{baslik}</div>
        </div>
        {alt && <div style={{ marginTop: 14, fontFamily: F, fontVariationSettings: "'wght' 420, 'wdth' 85", fontSize: 24, letterSpacing: "0.32em",
          color: `rgba(255,255,255,${0.7 * a})` }}>{alt.toUpperCase()}</div>}
      </div>
    </AbsoluteFill>);
};

/* ---------------- DENEME: ayni 15 sn, uc versiyon ---------------- */
const SAHNE = 3.1, GECIS = 0.6, KART = 2.6;
export const GorunumDeneme: React.FC<{ varyant: number }> = ({ varyant = 1 }) => {
  temaAyarla("samsung");
  const { fps } = useVideoConfig();
  const g = varyant === 1 ? GORUNUM.yok : varyant === 2 ? GORUNUM.hafif : GORUNUM.guclu;
  const resim = (i: number) => staticFile(`deneme_gorunum/${varyant === 1 ? "r" : "e"}${i}.png`);
  const bas0 = g.kart ? KART - 0.5 : 0;
  const kesimler = [1, 2, 3].map(i => Math.round((bas0 + i * SAHNE) * fps));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FontTanimi />
      <AbsoluteFill style={{ filter: renkFiltre(g.renk) }}>
        {[1, 2, 3, 4].map((i, k) => {
          const from = Math.round((bas0 + k * SAHNE) * fps), dur = Math.round((SAHNE + GECIS) * fps);
          return <Sequence key={i} from={from} durationInFrames={dur}><Kaydir src={resim([1, 3, 4, 6][k])} dur={dur} yon={k % 2 ? -1 : 1} /></Sequence>;
        })}
        <Renklendirme g={g.renk} />
      </AbsoluteFill>
      {/* eski doku (1. versiyonda bugunku hal), yenilerde yeni doku */}
      {varyant === 1 ? <FilmDokusu bant={0} sizma={0.6} /> : <FilmDokusu2 doz={g.doku} bant={g.bant} kesimler={kesimler} />}
      <Sequence from={Math.round((bas0 + SAHNE + 0.6) * fps)} durationInFrames={Math.round(2.4 * fps)}>
        <SahneYazi metin="NOTHING TURNS GOLD" yer="BL" fontNo={0} renkNo={0} hareket="daktilo" sira={2} bas={0} sure={Math.round(2.4 * fps)} />
      </Sequence>
      {varyant === 1
        ? <UrunAdi ad="THE MISSING TOGGLE" bas={2} sure={Math.round(3.4 * fps)} />
        : <BolumKarti no="05" baslik="THE MISSING TOGGLE" alt="The setting you can't find" sure={Math.round(KART * fps)} />}
      <div style={{ position: "absolute", right: 30, top: 24, fontFamily: F, fontSize: 30, color: "rgba(255,255,255,0.75)", fontVariationSettings: "'wght' 700" }}>{varyant}</div>
    </AbsoluteFill>);
};

const Kaydir: React.FC<{ src: string; dur: number; yon: number }> = ({ src, dur, yon }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const op = interpolate(f, [0, GECIS * fps, dur - GECIS * fps, dur], [0, 1, 1, 0], kl);
  const u = f / dur;
  return <AbsoluteFill style={{ opacity: op }}>
    <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.06 + 0.05 * u}) translateX(${yon * (u - 0.5) * 2.5}%)` }} />
  </AbsoluteFill>;
};
