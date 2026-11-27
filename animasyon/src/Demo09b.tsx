/** 09 DEMO 2 — kullanicinin 6 fotografi + AMAZON RESIMLERI GORUNUR sekilde + urun videosu + belgesel animasyonlari */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema, temaAyarla } from "./tema";
import { dilAyarla } from "./dil";
import { FontTanimi } from "./Katmanlar";
import { EgikPanel, FilmDokusu, KinetikYazi } from "./Belgesel";
import { DokumanSahne3B, KararHaritasi3B, BANT } from "./Belgesel2";
import { UrunAdi } from "./Starthilfe";
import { UrunAksiyon } from "./UrunAksiyon";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 1px 4px rgba(0,0,0,0.85))";
const F = "Archivo, Arial, sans-serif";

/* AMAZON GALERISI 3B: listeleme resimleri egik duzlemde kart kart dizilir, kamera onlerinden suzulur */
export const AmazonGaleri3B: React.FC<{ resimler: string[]; baslik: string; dur: number }> = ({ resimler, baslik, dur }) => {
  const f = useCurrentFrame(); const { width: W, height: H } = useVideoConfig();
  const kay = interpolate(f, [0, dur], [300, -900]);
  const c = tema().vurgu;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #1a2230, #05070a)", perspective: 1400, perspectiveOrigin: "50% 40%" }}>
      <div style={{ position: "absolute", top: H * 0.08, width: "100%", textAlign: "center", filter: KONTUR, opacity: interpolate(f, [4, 18], [0, 1], kl) }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 700, 'wdth' 75", fontSize: 30, letterSpacing: "0.3em", color: c }}>{baslik}</div>
      </div>
      <div style={{ position: "absolute", left: W * 0.1, top: H * 0.24, transformStyle: "preserve-3d", transform: `rotateY(-28deg) rotateX(6deg) translateX(${kay}px)` }}>
        {resimler.map((r, i) => {
          const u = interpolate(f, [4 + i * 5, 22 + i * 5], [0, 1], { ...kl, easing: eo });
          return <div key={i} style={{ position: "absolute", left: i * 470, top: 0, width: 430, height: 560, transform: `translateZ(${(1 - u) * -300}px) translateY(${(1 - u) * 60}px)`,
            opacity: u, borderRadius: 10, overflow: "hidden", background: "#fff", boxShadow: "0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.25)" }}>
            <Img src={staticFile(r)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>;
        })}
      </div>
    </AbsoluteFill>);
};

/* AMAZON KARTI + BUYUTEC: dikey listeleme resmi kart olarak durur, buyutec resmin icindeki iddiaya iner */
export const AmazonKartBuyutec: React.FC<{ src: string; iw: number; ih: number; nx: number; ny: number; etiket: string; alt?: string; dur: number }> =
  ({ src, iw, ih, nx, ny, etiket, alt, dur }) => {
  const f = useCurrentFrame(); const { width: W, height: H } = useVideoConfig();
  const KH = H * 0.84, KW = KH * iw / ih, kx = W * 0.3 - KW / 2, ky = (H - KH) / 2;
  const gir = interpolate(f, [0, 16], [0, 1], { ...kl, easing: eo });
  const ac = interpolate(f, [24, 40], [0, 1], { ...kl, easing: eo });
  const sx = kx + nx * KW, sy = ky + ny * KH, R = 150 * ac, m = 2.6;
  const et = interpolate(f, [38, 54], [0, 1], { ...kl, easing: eo });
  const ex = W * 0.6, ey = H * 0.42;
  return (
    <AbsoluteFill style={{ perspective: 1600 }}>
      <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(30px) brightness(0.4)" }} />
      <div style={{ position: "absolute", left: kx, top: ky, width: KW, height: KH, borderRadius: 10, overflow: "hidden", opacity: gir,
        transform: `rotateY(${8 * (1 - gir) + 6 + f * 0.02}deg) translateY(${(1 - gir) * 50}px)`, boxShadow: "0 40px 90px rgba(0,0,0,0.7)", filter: `brightness(${1 - 0.25 * ac})` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%" }} />
      </div>
      {R > 1 && <div style={{ position: "absolute", left: sx - R, top: sy - R, width: R * 2, height: R * 2, borderRadius: "50%", overflow: "hidden",
        boxShadow: "0 0 0 3px rgba(255,255,255,0.95), 0 0 0 9px rgba(0,0,0,0.25), 0 20px 50px rgba(0,0,0,0.6)", background: "#000",
        backgroundImage: `url(${staticFile(src)})`, backgroundSize: `${KW * m}px ${KH * m}px`, backgroundPosition: `${R - nx * KW * m}px ${R - ny * KH * m}px` }} />}
      <svg width={W} height={H} style={{ position: "absolute", filter: KONTUR }}>
        {et > 0 && <polyline points={`${sx + R * 0.9},${sy - R * 0.3} ${sx + R + (ex - sx - R) * et},${sy - R * 0.3 + (ey - sy + R * 0.3) * et} ${ex + 40 * et},${ey}`} fill="none" stroke="#fff" strokeWidth={2.5} />}
      </svg>
      <div style={{ position: "absolute", left: ex + 56, top: ey - 74, opacity: et, transform: `translateY(${(1 - et) * 16}px)`, filter: KONTUR }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 830, 'wdth' 68", fontSize: 76, color: "#fff", lineHeight: 1 }}>{etiket}</div>
        {alt && <div style={{ marginTop: 10, fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 26, letterSpacing: "0.18em", color: tema().vurgu }}>{alt}</div>}
      </div>
    </AbsoluteFill>);
};

const S: React.FC<{ src: string; at: number; vol?: number }> = ({ src, at, vol = 1 }) => (
  <Sequence from={at} durationInFrames={70}><Audio src={staticFile(`sfx/${src}.wav`)} volume={vol} /></Sequence>);
const Foto: React.FC<{ src: string; dur: number; koyu?: number; ust?: boolean }> = ({ src, dur, koyu = 0, ust = false }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, 10], [0, 1], kl) }}><Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover",
    transform: ust ? `translateY(${1080 * BANT}px) scale(${1.3 + (f / dur) * 0.04})` : `scale(${1.05 + (f / dur) * 0.06})`, transformOrigin: ust ? "0% 0%" : undefined,
    filter: koyu ? `blur(${koyu * 12}px) brightness(${1 - 0.45 * koyu})` : undefined }} /></AbsoluteFill>;
};

const T = { s1: 0, s2: 100, s3: 225, s4: 335, s5: 465, s6: 565, s7: 665, s8: 775, son: 935 };
export const DEMO09B_SURE = T.son;

export const Demo09b: React.FC = () => {
  temaAyarla("sari"); dilAyarla("en");
  const f = useCurrentFrame();
  const bant = interpolate(f, [0, 12, T.s2 - 8, T.s2, T.s8, T.s8 + 15], [1, 1, 1, 0, 0, 1], kl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FontTanimi />
      <Audio src={staticFile("demo_yeni/pad.wav")} volume={0.7} />
      {/* 1 senin fotografin + kinetik yazi */}
      <Sequence from={T.s1} durationInFrames={T.s2 - T.s1 + 10}><Foto src="demo_yeni/5.jpg" dur={100} />
        <KinetikYazi bas={10} kelimeler={["One", "box", "says", "3,000", "amps."]} y={64} /></Sequence>
      {/* 2 Amazon galerisi 3B */}
      <Sequence from={T.s2} durationInFrames={T.s3 - T.s2 + 10}>
        <AmazonGaleri3B dur={T.s3 - T.s2 + 10} baslik="WHAT THE AMAZON LISTINGS SAY"
          resimler={["demo09/a/part05_2.png", "demo09/a/part04_6.png", "demo09/a/part03_9.png", "demo09/a/part02_13.png", "demo09/a/part01_16.png", "demo09/a/part04_5.png", "demo09/a/part05_1.png", "demo09/a/part01_14.png"]} /></Sequence>
      {/* 3 Amazon karti + buyutec: kutudaki iddia */}
      <Sequence from={T.s3} durationInFrames={T.s4 - T.s3 + 10}>
        <AmazonKartBuyutec src="demo09/a/part05_2.png" iw={432} ih={552} nx={0.4} ny={0.925} etiket="3,000 A" alt="DBPOWER · BOX FRONT" dur={T.s4 - T.s3} /></Sequence>
      {/* 4 dokuman 3B: tablo 600 diyor */}
      <Sequence from={T.s4} durationInFrames={T.s5 - T.s4 + 10}><Foto src="demo_yeni/2.jpg" dur={130} koyu={0.7} />
        <DokumanSahne3B dur={T.s5 - T.s4 + 10} ust="Product information" kase="BOX SAYS 3,000 A" baslik="DBPOWER 3000A Jump Starter, 12V Car Battery Booster Pack with LED Light" buyuk="600 A" resim="demo09/dbp_kesik.png" adres="www.amazon.com/dp/B0…" yildiz="4.4  ·  12,840 ratings"
          satirlar={["Brand: DBPOWER", "Battery Capacity: 18000 Milliamp Hours", "Item Weight: 1.1 Pounds", "Amperage: 600 Amps", "Voltage: 12 Volts"]} vurgu={{ satir: 3, metin: "600 Amps" }} /></Sequence>
      {/* 5 senin fotografin + egik panel */}
      <Sequence from={T.s5} durationInFrames={T.s6 - T.s5 + 10}><Foto src="demo_yeni/3.jpg" dur={100} koyu={0.3} />
        <EgikPanel dur={100} baslik="STANLEY · THE ONLY ONE THAT PRINTS BOTH" satirlar={[{ ad: "PEAK AMPS", deger: 1000, birim: "A" }, { ad: "INSTANT AMPS", deger: 500, birim: "A", vurgu: true }]} /></Sequence>
      {/* 6 urun videosu + urun adi */}
      <Sequence from={T.s6} durationInFrames={T.s7 - T.s6 + 10}>
        <AbsoluteFill><OffthreadVideo src={staticFile("demo09/clore.mp4")} startFrom={Math.round(44.6 * 25)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>
        <UrunAdi ad="CLORE JNC660" alt="PRO TOOL" bas={4} sure={96} /></Sequence>
      {/* 7 urun sahnesi: Noco dekupe, arkada Amazon resmi */}
      <Sequence from={T.s7} durationInFrames={T.s8 - T.s7 + 10}>
        <UrunAksiyon urun="demo09/noco_kesik.png" arka="demo09/a/part01_16.png" efekt="hud" oran={908 / 570} boy={0.42} x={38} yon={1} sure={T.s8 - T.s7 + 10}
          cagrilar={[{ metin: "SPARK-PROOF", alt: "CLAMPS TOUCH · NOTHING HAPPENS", nokta: [0.15, 0.9] }, { metin: "130,000+", alt: "REVIEWS ON AMAZON", nokta: [0.5, 0.35] }]} /></Sequence>
      {/* 8 senin fotografin + karar haritasi */}
      <Sequence from={T.s8} durationInFrames={T.son - T.s8}><Foto src="demo_yeni/4.jpg" dur={160} koyu={0.15} ust />
        <KararHaritasi3B bas={20} baslik="How to read any box" dallar={[
          { soru: "Lead acid box?", cevap: "Halve the peak", ikon: "kutu" }, { soru: "Lithium pack?", cevap: "Read the mAh", ikon: "simsek" }, { soru: "Never done it?", cevap: "Spark-proof", ikon: "araba" }]} /></Sequence>
      <FilmDokusu bant={0} sizma={0.6} />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1080 * BANT * bant, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1080 * BANT * bant, background: "#000" }} />
      </AbsoluteFill>
      <S src="tok" at={2} vol={0.9} />
      {[0, 1, 2, 3, 4].map(i => <S key={`k${i}`} src="tick" at={10 + i * 7} vol={0.5} />)}
      {[0, 1, 2, 3, 4, 5].map(i => <S key={`g${i}`} src="tick" at={T.s2 + 6 + i * 5} vol={0.35} />)}
      <S src="tick" at={T.s3 + 26} vol={0.6} /><S src="tok" at={T.s3 + 40} vol={0.5} />
      <S src="tick" at={T.s4 + 38} vol={0.5} /><S src="tok" at={T.s4 + 65} vol={0.6} />
      {[14, 24].map(d => <S key={d} src="tick" at={T.s5 + d} vol={0.5} />)}
      <S src="tok" at={T.s6 + 4} vol={0.8} />
      <S src="tick" at={T.s7 + 20} vol={0.5} /><S src="tick" at={T.s7 + 42} vol={0.5} />
      <S src="riser" at={T.s8 - 30} vol={0.7} /><S src="tok" at={T.s8 + 20} vol={0.9} />
      {[0, 1, 2].map(i => <S key={`t${i}`} src="tick" at={T.s8 + 20 + 22 + i * 24} vol={0.7} />)}
    </AbsoluteFill>);
};
