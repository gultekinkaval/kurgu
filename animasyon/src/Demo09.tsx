/** 09 DEMO — Amazon resimleri + urun videolari + belgesel animasyonlari (30 sn, EN) */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { temaAyarla } from "./tema";
import { dilAyarla } from "./dil";
import { FontTanimi } from "./Katmanlar";
import { Buyutec, EgikPanel, FilmDokusu, punch } from "./Belgesel";
import { DokumanSahne3B, BANT } from "./Belgesel2";
import { UrunAdi } from "./Starthilfe";
import { UrunAksiyon } from "./UrunAksiyon";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const P = 125;
const S: React.FC<{ src: string; at: number; vol?: number }> = ({ src, at, vol = 1 }) => (
  <Sequence from={at} durationInFrames={70}><Audio src={staticFile(`sfx/${src}.wav`)} volume={vol} /></Sequence>);
const Giris: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame(); return <AbsoluteFill style={{ opacity: interpolate(f, [0, 10], [0, 1], kl) }}>{children}</AbsoluteFill>;
};
const Video: React.FC<{ src: string; bas: number; p?: number; blur?: number }> = ({ src, bas, p, blur = 0 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ transform: `scale(${(blur ? 1.15 : 1) * (p != null ? punch(f, p) : 1)})`, transformOrigin: "55% 40%" }}>
    <OffthreadVideo src={staticFile(src)} startFrom={Math.round(bas * 25)} muted
      style={{ width: "100%", height: "100%", objectFit: "cover", filter: blur ? `blur(${blur}px) brightness(0.5)` : undefined }} /></AbsoluteFill>;
};

export const Demo09: React.FC = () => {
  temaAyarla("sari"); dilAyarla("en");
  const f = useCurrentFrame();
  const bant = interpolate(f, [0, 15, P - 10, P], [1, 1, 1, 0], kl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FontTanimi />
      <Audio src={staticFile("demo_yeni/pad.wav")} volume={0.7} />
      {/* 1 urun videosu + urun adi + ince bant */}
      <Sequence from={0} durationInFrames={P + 10}><Giris><Video src="demo09/clore.mp4" bas={44.6} /></Giris>
        <UrunAdi ad="CLORE JNC660" alt="PRO TOOL" bas={6} sure={P - 6} /></Sequence>
      {/* 2 Amazon fotografi + buyutec */}
      <Sequence from={P} durationInFrames={P + 10}><Giris>
        <Buyutec src="demo09/clore_a1.png" iw={871} ih={562} nx={0.795} ny={0.25} etiket="1,700 PEAK AMPS" alt="LEAD ACID · 18 LB" dur={P} taraf={-1} /></Giris></Sequence>
      {/* 3 dokuman 3B */}
      <Sequence from={2 * P} durationInFrames={P + 30}><Giris>
        <AbsoluteFill><Img src={staticFile("demo09/dbp_a1.png")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(18px) brightness(0.55)" }} /></AbsoluteFill>
        <DokumanSahne3B dur={P + 30} ust="AMAZON LISTING · SPEC TABLE" kase="BOX SAYS 3,000 A" baslik="DBPOWER DJS90" buyuk="600 A"
          satirlar={["Battery capacity: 18,000 mAh", "Item weight: 1.1 pounds", "Peak current: 600 amps", "Warranty: 2 years"]}
          vurgu={{ satir: 2, metin: "600 amps" }} /></Giris></Sequence>
      {/* 4 urun videosu kucuk + egik panel (peak vs instant) */}
      <Sequence from={3 * P + 30} durationInFrames={P + 10}><Giris>
        <Video src="demo09/stanley.mp4" bas={1} blur={28} />
        <div style={{ position: "absolute", width: "52%", height: "52%", left: "45%", top: "24%", borderRadius: 18, overflow: "hidden",
          boxShadow: "0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.2)" }}>
          <OffthreadVideo src={staticFile("demo09/stanley.mp4")} startFrom={25} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
        <EgikPanel dur={P} baslik="STANLEY J5C09 · PRINTS BOTH" satirlar={[{ ad: "PEAK AMPS", deger: 1000, birim: "A" }, { ad: "INSTANT AMPS", deger: 500, birim: "A", vurgu: true }]} />
      </Giris></Sequence>
      {/* 5 urun videosu bulanik + egik mAh siralamasi + ani yakinlasma */}
      <Sequence from={4 * P + 30} durationInFrames={P + 10}><Giris>
        <Video src="demo09/astroai.mp4" bas={16} blur={22} />
        <EgikPanel dur={P} baslik="LITHIUM · READ THE BATTERY" satirlar={[{ ad: "DBPOWER DJS90", deger: 18000, birim: "mAh" }, { ad: "ASTROAI S8", deger: 8000, birim: "mAh", vurgu: true }, { ad: "NOCO GB40", deger: 2150, birim: "mAh" }]} />
      </Giris></Sequence>
      {/* 6 urun sahnesi: dekupe urun + Amazon resmi arka plan + isik huzmesi */}
      <Sequence from={5 * P + 30} durationInFrames={P + 30}>
        <UrunAksiyon urun="demo09/dbp_kesik.png" arka="demo09/dbp_isik.png" efekt="huzme" oran={536 / 466} boy={0.5} x={38} yon={1}
          nokta={[0.27, 0.48]} taraf={1} etiket={{ metin: "3 LIGHT MODES", alt: "BUILT-IN LED · SOS · STROBE" }} sure={P + 30} />
      </Sequence>
      <FilmDokusu bant={0} sizma={0.6} />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1080 * BANT * bant, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1080 * BANT * bant, background: "#000" }} />
      </AbsoluteFill>
      {/* sesler */}
      <S src="tok" at={6} vol={0.9} />
      <S src="tick" at={P + 36} vol={0.6} />
      <S src="tick" at={2 * P + 38} vol={0.5} /><S src="tok" at={2 * P + 65} vol={0.6} />
      {[14, 24].map(d => <S key={d} src="tick" at={3 * P + 30 + d} vol={0.5} />)}
      {[14, 24, 34].map(d => <S key={`m${d}`} src="tick" at={4 * P + 30 + d} vol={0.5} />)}
      <S src="tok" at={5 * P + 30} vol={0.7} />
    </AbsoluteFill>);
};
