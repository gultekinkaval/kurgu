/**
 * YENILIK DEMOSU — ses tasarimi, ritim kiricilar (ani yakinlasma, ekrani kaplayan rakam),
 * finalde karar agaci. Kullaniciya gostermek icin; videoda kullanilacak parcalar:
 *   KararAgaci, BuyukRakam, punch-in (yakinlasma) mantigi.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema, temaAyarla } from "./tema";
import { starthilfeAnimasyon } from "./Starthilfe";
import { FontTanimi } from "./Katmanlar";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eoc = Easing.bezier(0.16, 1, 0.3, 1);
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 1px 3px rgba(0,0,0,0.85))";

/* EKRANI KAPLAYAN RAKAM: bir anda gelir, kisa durur, kuculup gider */
export const BuyukRakam: React.FC<{ metin: string; alt?: string; bas: number; sure?: number }> = ({ metin, alt, bas, sure = 30 }) => {
  const f = useCurrentFrame() - bas;
  if (f < 0 || f > sure) return null;
  const gir = interpolate(f, [0, 5], [1.6, 1], { ...kl, easing: eoc });
  const cik = interpolate(f, [sure - 6, sure], [1, 0], kl);
  const c = tema().bantIsilti;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: cik,
      background: `radial-gradient(ellipse at center, rgba(0,0,0,${0.55 * cik}), rgba(0,0,0,${0.8 * cik}))` }}>
      <div style={{ transform: `scale(${gir * (1 + f * 0.002)})`, textAlign: "center", filter: KONTUR }}>
        <div style={{ fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 850, 'wdth' 66", fontSize: 330, lineHeight: 0.9, color: "#fff",
          textShadow: `0 0 40px rgba(${c},0.6)` }}>{metin}</div>
        {alt && <div style={{ marginTop: 18, fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 650, 'wdth' 80", fontSize: 40,
          letterSpacing: "0.3em", color: (tema().yazi ?? tema().vurgu) }}>{alt}</div>}
      </div>
    </AbsoluteFill>);
};

/* KARAR AGACI: baslik, govde, dallar sirayla cizilir; her dalin ucunda secenek */
export const KararAgaci: React.FC<{ baslik: string; dallar: { soru: string; cevap: string }[]; bas: number; aralik?: number }> =
  ({ baslik, dallar, bas, aralik = 22 }) => {
  const f = useCurrentFrame() - bas;
  const { width: W, height: H } = useVideoConfig();
  if (f < 0) return null;
  const n = dallar.length, ust = H * 0.24, govdeY = H * 0.36, dalY = H * 0.47, ucY = H * 0.62;
  const xs = dallar.map((_, i) => W * (0.14 + (0.72 * i) / Math.max(1, n - 1)));
  const bA = interpolate(f, [0, 14], [0, 1], { ...kl, easing: eoc });
  const gv = interpolate(f, [8, 20], [0, 1], kl);
  const c = tema().vurgu;
  return (
    <AbsoluteFill style={{ background: `rgba(4,6,10,${0.55 * bA})` }}>
      <div style={{ position: "absolute", top: ust - 70, width: "100%", textAlign: "center", opacity: bA, transform: `translateY(${(1 - bA) * 20}px)`, filter: KONTUR }}>
        <div style={{ fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 800, 'wdth' 70", fontSize: 72, color: "#fff" }}>{baslik}</div>
      </div>
      <svg width={W} height={H} style={{ position: "absolute", filter: KONTUR }}>
        <line x1={W / 2} y1={ust + 10} x2={W / 2} y2={ust + 10 + (govdeY - ust - 10) * gv} stroke="#fff" strokeWidth={3} />
        {dallar.map((_, i) => {
          const t0 = 18 + i * aralik, u = interpolate(f, [t0, t0 + 12], [0, 1], { ...kl, easing: eoc });
          const x = xs[i];
          return (<g key={i} opacity={u > 0 ? 1 : 0}>
            <path d={`M ${W / 2} ${govdeY} L ${W / 2 + (x - W / 2) * u} ${govdeY + (dalY - govdeY) * u}`} stroke="#fff" strokeWidth={3} fill="none" />
            <line x1={x} y1={dalY} x2={x} y2={dalY + (ucY - dalY) * u} stroke={c} strokeWidth={3} style={{ filter: `drop-shadow(0 0 6px ${c})` }} />
            <circle cx={x} cy={ucY} r={8 * u} fill={c} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />
          </g>);
        })}
      </svg>
      {dallar.map((d, i) => {
        const t0 = 18 + i * aralik, u = interpolate(f, [t0 + 4, t0 + 16], [0, 1], { ...kl, easing: eoc });
        const aktif = Math.floor((f - 18) / aralik) === i;
        return (<div key={i} style={{ position: "absolute", left: xs[i] - 160, width: 320, textAlign: "center", opacity: u, filter: KONTUR }}>
          <div style={{ position: "absolute", top: dalY - 70, width: 320, fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 650, 'wdth' 78",
            fontSize: 28, color: "#fff", letterSpacing: "0.04em" }}>{d.soru}</div>
          <div style={{ position: "absolute", top: ucY + 26, width: 320, fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 800, 'wdth' 68",
            fontSize: aktif ? 52 : 44, color: aktif ? c : "#fff", textShadow: aktif ? `0 0 18px ${c}` : "none", transform: `translateY(${(1 - u) * 16}px)` }}>{d.cevap}</div>
        </div>);
      })}
    </AbsoluteFill>);
};

/* ---- DEMO ---- */
const PLAN = 125;
const Etiket: React.FC<{ t: string; bas: number }> = ({ t, bas }) => {
  const f = useCurrentFrame() - bas; const u = interpolate(f, [0, 10], [0, 1], kl);
  return <div style={{ position: "absolute", left: 40, bottom: 40, padding: "10px 18px", background: "rgba(0,0,0,0.65)", borderLeft: `4px solid ${tema().vurgu}`,
    fontFamily: "Archivo, Arial", fontSize: 30, color: "#fff", opacity: u }}>{t}</div>;
};
const Resim: React.FC<{ src: string; punch?: number; dur: number }> = ({ src, punch, dur }) => {
  const f = useCurrentFrame();
  let s = 1.04 + (f / dur) * 0.06;
  if (punch != null && f >= punch) s *= interpolate(f, [punch, punch + 4], [1, 1.28], { ...kl, easing: eoc }) * interpolate(f, [punch + 40, punch + 60], [1, 1 / 1.28 * 1.1], kl);
  const giris = interpolate(f, [0, 12], [0, 1], kl);
  return <AbsoluteFill style={{ opacity: giris }}><Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})`, transformOrigin: "55% 35%" }} /></AbsoluteFill>;
};
const Ses: React.FC<{ src: string; at: number; vol?: number }> = ({ src, at, vol = 1 }) => (
  <Sequence from={at} durationInFrames={90}><Audio src={staticFile(`demo_yeni/${src}`)} volume={vol} /></Sequence>);

export const YenilikDemo: React.FC = () => {
  temaAyarla("sari");
  const f = useCurrentFrame();
  const P = (i: number) => i * PLAN;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FontTanimi />
      {/* muzik zemini: rakam/agac anlarinda kisilir (konusmada da boyle kisilacak) */}
      <Audio src={staticFile("demo_yeni/pad.wav")} volume={(fr) => interpolate(fr, [P(2) + 25, P(2) + 32, P(2) + 60, P(2) + 70], [1, 0.35, 0.35, 1], kl)} />
      <Sequence from={P(0)} durationInFrames={PLAN + 12}><Resim src="demo_yeni/1.jpg" dur={PLAN} /></Sequence>
      <Sequence from={P(1)} durationInFrames={PLAN + 12}><Resim src="demo_yeni/6.jpg" dur={PLAN} punch={22} /></Sequence>
      <Sequence from={P(2)} durationInFrames={PLAN + 12}><Resim src="demo_yeni/2.jpg" dur={PLAN} /></Sequence>
      <Sequence from={P(3)} durationInFrames={PLAN + 12}><Resim src="demo_yeni/3.jpg" dur={PLAN} /></Sequence>
      <Sequence from={P(4)} durationInFrames={PLAN + 12}><Resim src="demo_yeni/4.jpg" dur={PLAN} /></Sequence>
      <Sequence from={P(5)} durationInFrames={210}><Resim src="demo_yeni/5.jpg" dur={210} /></Sequence>

      {/* 1: acilis yazisi + bum */}
      <Sequence from={P(0)} durationInFrames={PLAN}>
        <AbsoluteFill style={{ alignItems: "flex-start", justifyContent: "flex-start", padding: 80 }}>
          {(() => { const u = interpolate(f, [8, 22], [0, 1], { ...kl, easing: eoc });
            return <div style={{ fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 800, 'wdth' 70", fontSize: 96, color: "#fff", opacity: u,
              transform: `translateX(${(1 - u) * -40}px)`, filter: KONTUR, textShadow: `0 0 20px rgba(${tema().bantIsilti},0.5)` }}>ABFLUSS VERSTOPFT?</div>; })()}
        </AbsoluteFill>
      </Sequence>
      {/* 3: ekrani kaplayan rakam */}
      <BuyukRakam metin="200 €" alt="NOTDIENST AM WOCHENENDE" bas={P(2) + 30} sure={34} />
      {/* 4: panel animasyonu (tik sesleriyle) */}
      {starthilfeAnimasyon("kabel", "k", { x: 4, y: 14 }, ["45", "SPIRALE BIS ZUM SIPHON"], P(3), PLAN)}
      {/* 6: karar agaci */}
      <KararAgaci bas={P(5) + 45} baslik="Welche Spirale passt zu dir?" dallar={[
        { soru: "Nur Waschbecken", cevap: "Kurz & günstig" },
        { soru: "Tiefe Rohre", cevap: "5-m-Spirale" },
        { soru: "Oft verstopft", cevap: "Elektrisch" },
      ]} />

      {/* Turkce aciklama etiketleri */}
      <Sequence from={P(0)} durationInFrames={PLAN}><Etiket t="Ses: açılış 'bum' + geçişte 'fşşt'" bas={0} /></Sequence>
      <Sequence from={P(1)} durationInFrames={PLAN}><Etiket t="Ritim kırıcı 1: ani yakınlaşma + çarpma sesi" bas={0} /></Sequence>
      <Sequence from={P(2)} durationInFrames={PLAN}><Etiket t="Ritim kırıcı 2: ekranı kaplayan rakam (müzik kısılır)" bas={0} /></Sequence>
      <Sequence from={P(3)} durationInFrames={PLAN}><Etiket t="Ses: panel ve cetvel çizilirken tıklar" bas={0} /></Sequence>
      <Sequence from={P(4)} durationInFrames={PLAN}><Etiket t="Normal plan (karşılaştırma için)" bas={0} /></Sequence>
      <Sequence from={P(5)} durationInFrames={210}><Etiket t="Final: yükselen ses → karar ağacı, her dalda tık" bas={0} /></Sequence>

      {/* SES TASARIMI */}
      <Ses src="boom.wav" at={2} vol={0.9} />
      <Ses src="tick.wav" at={10} />
      {[1, 2, 3, 4, 5].map(i => <Ses key={i} src="whoosh.wav" at={P(i) - 10} vol={0.8} />)}
      <Ses src="impact.wav" at={P(1) + 22} vol={1} />
      <Ses src="boom.wav" at={P(2) + 30} vol={1} />
      {[0, 6, 10, 14, 18, 22].map(d => <Ses key={d} src="tick.wav" at={P(3) + 4 + d} vol={0.7} />)}
      {Array.from({ length: 10 }, (_, k) => <Ses key={`c${k}`} src="tick.wav" at={P(3) + 12 + k * 3} vol={0.35} />)}
      <Ses src="riser.wav" at={P(5)} vol={0.9} />
      <Ses src="boom.wav" at={P(5) + 45} vol={0.9} />
      {[0, 1, 2].map(i => <Ses key={`t${i}`} src="tick.wav" at={P(5) + 45 + 18 + i * 22} vol={0.8} />)}
    </AbsoluteFill>);
};
