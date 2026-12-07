/**
 * BELGESEL TARZI GRAFIKLER — kullanici: "TV'lerdeki belgesellerdeki animasyonlar, daha profesyonel".
 *   FilmDokusu   — gren, isik sizmasi, vinyet, sinematik siyah bant
 *   KinetikYazi  — kelimeler sirayla maskeden kayar, harf araligi acilir, son kelime vurgulu
 *   Buyutec      — kamera detaya yaklasir (detay sabit kalir), yuvarlak buyutec + cizgiyle etiket
 *   EgikPanel    — 3B egik duzlemde veri cubuklari, kamera onlerinden suzulur, zeminde perspektif izgara
 *   DokumanKart  — "laut Seite" alintisi kagit kartta, fosforlu kalem soylenen degeri cizer
 * Arkasi bos kurali: kart disindaki grafiklerde kutu yok, siki koyu kontur.
 */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema } from "./tema";
import { sayiYaz } from "./dil";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 1px 4px rgba(0,0,0,0.85))";
const F = "Archivo, Arial, sans-serif";

/* ---------- FILM DOKUSU ---------- */
export const FilmDokusu: React.FC<{ bant?: number; sizma?: number }> = ({ bant = 0, sizma = 1 }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const lx = 15 + 20 * Math.sin(f / 70), ly = 10 + 10 * Math.cos(f / 55);
  const lo = (0.10 + 0.08 * Math.sin(f / 33)) * sizma;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 45% at ${lx}% ${ly}%, rgba(255,150,70,${lo}), rgba(255,120,40,0) 70%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id={`gr${f % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 8} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter={`url(#gr${f % 8})`} />
      </svg>
      {bant > 0 && <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: H * 0.105 * bant, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.105 * bant, background: "#000" }} />
      </>}
    </AbsoluteFill>);
};

/* ---------- KINETIK YAZI ---------- */
export const KinetikYazi: React.FC<{ kelimeler: string[]; bas: number; aralik?: number; boy?: number; x?: number; y?: number; vurguSon?: boolean }> =
  ({ kelimeler, bas, aralik = 7, boy = 104, x = 6, y = 16, vurguSon = true }) => {
  const f = useCurrentFrame() - bas;
  if (f < 0) return null;
  const c = tema().bantIsilti;
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, display: "flex", flexWrap: "wrap", columnGap: boy * 0.3, maxWidth: "70%", filter: KONTUR }}>
      {kelimeler.map((k, i) => {
        const u = interpolate(f, [i * aralik, i * aralik + 14], [0, 1], { ...kl, easing: eo });
        const son = vurguSon && i === kelimeler.length - 1;
        const sw = interpolate(f, [i * aralik + 10, i * aralik + 30], [-30, 130], kl);
        return (<div key={i} style={{ overflow: "hidden", paddingBottom: 8 }}>
          <div style={{ fontFamily: F, fontVariationSettings: "'wght' 820, 'wdth' 68", fontSize: boy, lineHeight: 1,
            letterSpacing: `${0.12 - 0.1 * u}em`, color: son ? (tema().yazi ?? tema().vurgu) : "#fff", transform: `translateY(${(1 - u) * 105}%)`,
            textShadow: son ? `0 0 24px ${tema().vurgu}` : `0 0 18px rgba(${c},0.35)`,
            WebkitMaskImage: `linear-gradient(100deg, #000 ${sw - 12}%, rgba(0,0,0,0.75) ${sw}%, #000 ${sw + 12}%)` }}>{k}</div>
        </div>);
      })}
    </div>);
};

/* ---------- BUYUTEC ---------- */
export const Buyutec: React.FC<{ src: string; nx: number; ny: number; etiket: string; alt?: string; dur: number; iw?: number; ih?: number; taraf?: number }> =
  ({ src, nx, ny, etiket, alt, dur, iw = 1376, ih = 768, taraf = 1 }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const s = Math.max(W / iw, H / ih), RW = iw * s, RH = ih * s, ox = (W - RW) / 2, oy = (H - RH) / 2;
  const dx = nx * RW, dy = ny * RH, sx = ox + dx, sy = oy + dy;        // detayin ekrandaki yeri
  const Z = interpolate(f, [0, 40], [1.0, 1.35], { ...kl, easing: eo }) * (1 + f * 0.0006);
  const ac = interpolate(f, [34, 52], [0, 1], { ...kl, easing: eo });
  const m = 2.4, R = 170 * ac;
  const asagi = sy < H * 0.36;                     // nokta ust kenara yakinsa etiket asagida acilir
  const ex = sx + taraf * 330, ey = asagi ? sy + 260 : sy - 230;
  const et = interpolate(f, [50, 66], [0, 1], { ...kl, easing: eo });
  const giris = interpolate(f, [0, 10], [0, 1], kl);
  return (
    <AbsoluteFill style={{ opacity: giris }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: ox, top: oy, width: RW, height: RH, transform: `scale(${Z})`, transformOrigin: `${dx}px ${dy}px`,
        filter: `brightness(${1 - 0.25 * ac})` }} />
      {R > 1 && <div style={{ position: "absolute", left: sx - R, top: sy - R, width: R * 2, height: R * 2, borderRadius: "50%", overflow: "hidden",
        boxShadow: `0 0 0 3px rgba(255,255,255,0.95), 0 0 0 9px rgba(0,0,0,0.25), 0 20px 50px rgba(0,0,0,0.6)`,
        backgroundImage: `url(${staticFile(src)})`, backgroundSize: `${RW * m * Z}px ${RH * m * Z}px`,
        backgroundPosition: `${R - dx * m * Z}px ${R - dy * m * Z}px` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.25), rgba(255,255,255,0) 40%)" }} />
      </div>}
      <svg width={W} height={H} style={{ position: "absolute", filter: KONTUR }}>
        {et > 0 && <polyline points={`${sx + taraf * R * 0.71},${sy + (asagi ? 1 : -1) * R * 0.71} ${sx + taraf * R * 0.71 + (ex - sx - taraf * R * 0.71) * et},${sy + (asagi ? 1 : -1) * R * 0.71 + (ey - sy - (asagi ? 1 : -1) * R * 0.71) * et} ${ex + taraf * 60 * et},${ey}`}
          fill="none" stroke="#fff" strokeWidth={2.5} />}
      </svg>
      <div style={{ position: "absolute", top: ey - 70, [taraf > 0 ? "left" : "right"]: taraf > 0 ? ex + 76 : W - ex + 76, opacity: et,
        transform: `translateY(${(1 - et) * 16}px)`, filter: KONTUR, textAlign: taraf > 0 ? "left" : "right" }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 820, 'wdth' 68", fontSize: 64, color: "#fff", lineHeight: 1 }}>{etiket}</div>
        {alt && <div style={{ marginTop: 8, fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 24, letterSpacing: "0.18em", color: (tema().yazi ?? tema().vurgu) }}>{alt}</div>}
      </div>
    </AbsoluteFill>);
};

/* ---------- EGIK PANEL (3B) ---------- */
export const EgikPanel: React.FC<{ baslik: string; satirlar: { ad: string; deger: number; birim: string; vurgu?: boolean; ondalik?: number }[]; dur: number; taraf?: number }> =
  ({ baslik, satirlar, dur, taraf = 1 }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const ry = interpolate(f, [0, dur], [-26 * taraf, -12 * taraf]);
  const tz = interpolate(f, [0, 30], [-400, 0], { ...kl, easing: eo });
  const max = Math.max(...satirlar.map(s => s.deger));
  const G = 620;
  const c = tema().vurgu;
  return (
    <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: "50% 40%" }}>
      <div style={{ position: "absolute", left: taraf > 0 ? W * 0.07 : W * 0.43, top: H * 0.2, width: 860, height: 600, transformStyle: "preserve-3d",
        transform: `translateZ(${tz}px) rotateY(${ry}deg) rotateX(7deg)`, transformOrigin: taraf > 0 ? "0% 50%" : "100% 50%", filter: KONTUR }}>
        {/* zemin izgarasi */}
        <svg width={860} height={600} style={{ position: "absolute", left: 0, top: 0, opacity: interpolate(f, [0, 20], [0, 0.5], kl) }}>
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 100 + 20} y1={60} x2={i * 100 + 20} y2={560} stroke="rgba(255,255,255,0.35)" strokeWidth={1} />)}
          <line x1={20} y1={560} x2={840} y2={560} stroke="#fff" strokeWidth={2} />
        </svg>
        <div style={{ position: "absolute", left: 20, top: 0, fontFamily: F, fontVariationSettings: "'wght' 700, 'wdth' 75", fontSize: 26, letterSpacing: "0.24em", color: c,
          opacity: interpolate(f, [6, 18], [0, 1], kl) }}>{baslik}</div>
        {satirlar.map((s, i) => {
          const u = interpolate(f, [14 + i * 10, 44 + i * 10], [0, 1], { ...kl, easing: eo });
          const w = (s.deger / max) * G * u;
          const y = 90 + i * 150;
          const r = s.vurgu ? c : "rgba(255,255,255,0.92)";
          return (<div key={i} style={{ position: "absolute", left: 20, top: y }}>
            <div style={{ fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 28, color: "#fff", letterSpacing: "0.08em", opacity: u }}>{s.ad}</div>
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: w, height: 22, background: `linear-gradient(90deg, ${r}, rgba(255,255,255,0.85))`, boxShadow: `0 0 18px ${r}`, transform: "translateZ(30px)" }} />
              <div style={{ fontFamily: F, fontVariationSettings: "'wght' 820, 'wdth' 68", fontSize: 54, color: s.vurgu ? c : "#fff", lineHeight: 1, whiteSpace: "nowrap" }}>
                {s.birim === "$" ? `$${sayiYaz(s.deger * u, s.ondalik ?? (s.deger % 1 ? 1 : 0))}` : <>{sayiYaz(s.deger * u, s.ondalik ?? (s.deger % 1 ? 1 : 0))} {s.birim}</>}</div>
            </div>
          </div>);
        })}
      </div>
    </AbsoluteFill>);
};

/* ---------- DOKUMAN KARTI ---------- */
export const DokumanKart: React.FC<{ baslik: string; satirlar: string[]; vurgu: { satir: number; metin: string }; kaynak?: string; dur: number }> =
  ({ baslik, satirlar, vurgu, kaynak = "PRODUKTSEITE", dur }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const gir = interpolate(f, [0, 22], [0, 1], { ...kl, easing: eo });
  const push = interpolate(f, [22, dur], [1, 1.12]);
  const kalem = interpolate(f, [34, 56], [0, 1], { ...kl, easing: Easing.inOut(Easing.cubic) });
  const KW = 980, KH = 620;
  return (
    <AbsoluteFill style={{ perspective: 1600 }}>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * gir})` }} />
      <div style={{ position: "absolute", left: (W - KW) / 2, top: (H - KH) / 2 + (1 - gir) * 120, width: KW, height: KH,
        transform: `scale(${push}) rotateX(${8 * (1 - gir) + 4}deg) rotateZ(${-2.2 + 0.6 * Math.sin(f / 40)}deg)`, opacity: gir,
        background: "linear-gradient(160deg, #f6f1e6 0%, #ece4d2 100%)", borderRadius: 6,
        boxShadow: "0 40px 90px rgba(0,0,0,0.65), 0 6px 18px rgba(0,0,0,0.4), inset 0 0 120px rgba(150,120,70,0.18)", padding: "54px 70px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 600, 'wdth' 80", fontSize: 18, letterSpacing: "0.3em", color: "#8a7a5c" }}>{kaynak}</div>
        <div style={{ marginTop: 14, fontFamily: F, fontVariationSettings: "'wght' 800, 'wdth' 72", fontSize: 44, color: "#2a2620" }}>{baslik}</div>
        <div style={{ marginTop: 18, height: 2, background: "#cbbd9e" }} />
        {satirlar.map((s, i) => {
          const v = i === vurgu.satir;
          const parca = v ? s.split(vurgu.metin) : [s];
          return (<div key={i} style={{ marginTop: 22, fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 32, color: "#3b352c", lineHeight: 1.25 }}>
            {v ? <>{parca[0]}<span style={{ position: "relative", display: "inline-block" }}>
              <span style={{ position: "absolute", left: -6, top: 6, bottom: 2, width: `calc(${kalem * 100}% + ${12 * kalem}px)`, background: "rgba(255,214,40,0.75)",
                transform: "skewX(-8deg)", borderRadius: 3, mixBlendMode: "multiply" }} />
              <span style={{ position: "relative", fontWeight: 700 }}>{vurgu.metin}</span></span>{parca[1]}</> : s}
          </div>);
        })}
      </div>
    </AbsoluteFill>);
};

/* ani yakinlasma icin yardimci */
export const punch = (f: number, at: number) =>
  f < at ? 1 : interpolate(f, [at, at + 4], [1, 1.26], { ...kl, easing: eo }) * interpolate(f, [at + 40, at + 62], [1, 1 / 1.26 * 1.08], kl);

/* ----------------- DEMO 2 ----------------- */
import { Audio, Sequence } from "remotion";
import { FontTanimi } from "./Katmanlar";
import { temaAyarla } from "./tema";
import { KararAgaci } from "./Yenilik";

const P = 150;
const Chip: React.FC<{ t: string }> = ({ t }) => {
  const f = useCurrentFrame(); const u = interpolate(f, [0, 10], [0, 1], kl);
  return <div style={{ position: "absolute", left: 40, bottom: 120, padding: "10px 18px", background: "rgba(0,0,0,0.7)", borderLeft: `4px solid ${tema().vurgu}`,
    fontFamily: F, fontVariationSettings: "'wght' 600", fontSize: 28, color: "#fff", opacity: u }}>{t}</div>;
};
const Duz: React.FC<{ src: string; dur: number; p?: number; koyu?: number }> = ({ src, dur, p, koyu = 0 }) => {
  const f = useCurrentFrame();
  const s = (1.05 + (f / dur) * 0.07) * (p != null ? punch(f, p) : 1);
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, 12], [0, 1], kl) }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})`, transformOrigin: "60% 35%",
      filter: koyu ? `blur(${koyu * 10}px) brightness(${1 - 0.4 * koyu})` : undefined }} /></AbsoluteFill>;
};
const S: React.FC<{ src: string; at: number; vol?: number }> = ({ src, at, vol = 1 }) => (
  <Sequence from={at} durationInFrames={90}><Audio src={staticFile(`demo_yeni/${src}`)} volume={vol} /></Sequence>);

export const BelgeselDemo: React.FC = () => {
  temaAyarla("sari");
  const f = useCurrentFrame();
  const bant = interpolate(f, [0, 20, P - 10, P + 5, 5 * P, 5 * P + 20], [0, 1, 1, 0, 0, 1], kl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FontTanimi />
      <Audio src={staticFile("demo_yeni/pad.wav")} volume={0.9} />
      {/* 1 kinetik yazi + sinematik bant */}
      <Sequence from={0} durationInFrames={P + 12}><Duz src="demo_yeni/4.jpg" dur={P} />
        <KinetikYazi bas={14} kelimeler={["Nicht", "jede", "Spirale", "schafft", "jedes", "Rohr."]} /><Chip t="1 · Kinetik yazı + sinematik siyah bant" /></Sequence>
      {/* 2 buyutec */}
      <Sequence from={P} durationInFrames={P + 12}><Buyutec src="demo_yeni/1.jpg" nx={0.43} ny={0.67} etiket="STEHENDES WASSER" alt="ABFLUSS BLOCKIERT" dur={P} />
        <Chip t="2 · Büyüteç: kamera detaya iner, çizgiyle etiket" /></Sequence>
      {/* 3 dokuman karti */}
      <Sequence from={2 * P} durationInFrames={P + 12}><Duz src="demo_yeni/2.jpg" dur={P} koyu={0.6} />
        <DokumanKart dur={P} baslik="Rohrreinigungsspirale" kaynak="LAUT PRODUKTSEITE" satirlar={[
          "Flexible Stahlspirale für Waschbecken,", "Dusche und Badewanne. Reinigt Rohre", "bis zu 10 Meter Länge ohne Chemie.", "Inklusive Handkurbel und Aufsätzen."]}
          vurgu={{ satir: 2, metin: "bis zu 10 Meter Länge" }} /><Chip t="3 · Doküman kartı: 'laut Seite' alıntısı, fosforlu kalem" /></Sequence>
      {/* 4 egik panel */}
      <Sequence from={3 * P} durationInFrames={P + 12}><Duz src="demo_yeni/3.jpg" dur={P} koyu={0.35} />
        <EgikPanel dur={P} baslik="REICHWEITE LAUT SEITE" satirlar={[{ ad: "HANDSPIRALE", deger: 5, birim: "m" }, { ad: "PROFI-SPIRALE", deger: 10, birim: "m", vurgu: true }, { ad: "ELEKTRISCH", deger: 15, birim: "m" }]} />
        <Chip t="4 · Eğik düzlemde veri: kamera önünden süzülür" /></Sequence>
      {/* 5 ani yakinlasma */}
      <Sequence from={4 * P} durationInFrames={P + 12}><Duz src="demo_yeni/6.jpg" dur={P} p={30} /><Chip t="5 · Ritim kırıcı: ani yakınlaşma + darbe" /></Sequence>
      {/* 6 karar agaci */}
      <Sequence from={5 * P} durationInFrames={230}><Duz src="demo_yeni/5.jpg" dur={230} />
        <KararAgaci bas={50} baslik="Welche Spirale passt zu dir?" dallar={[{ soru: "Nur Waschbecken", cevap: "Handspirale" }, { soru: "Tiefe Rohre", cevap: "Profi-Spirale" }, { soru: "Oft verstopft", cevap: "Elektrisch" }]} />
        <Chip t="6 · Final: karar ağacı + sinematik bant" /></Sequence>
      <FilmDokusu bant={bant} />
      {/* ses: gecis sesi YOK (kullanici begenmedi) */}
      <S src="boom.wav" at={2} vol={0.9} />
      {[0, 1, 2, 3, 4, 5].map(i => <S key={`w${i}`} src="tick.wav" at={14 + i * 7} vol={0.6} />)}
      <S src="tick.wav" at={P + 50} vol={0.8} />
      <S src="tick.wav" at={2 * P + 34} vol={0.6} />
      {[0, 1, 2].map(i => <S key={`b${i}`} src="tick.wav" at={3 * P + 14 + i * 10} vol={0.6} />)}
      <S src="impact.wav" at={4 * P + 30} vol={1} />
      <S src="riser.wav" at={5 * P + 5} vol={0.9} />
      <S src="boom.wav" at={5 * P + 50} vol={0.9} />
      {[0, 1, 2].map(i => <S key={`t${i}`} src="tick.wav" at={5 * P + 50 + 18 + i * 22} vol={0.8} />)}
    </AbsoluteFill>);
};
