/**
 * BELGESEL 2 — kullanici geri bildirimi (2026-11-26):
 *   - sinematik bant kafayi kesiyordu -> ince bant + resim bant kadar asagi kayar (BantliResim)
 *   - dokuman karti "cok basit" -> DokumanSahne3B: kagit egik masada yatar, kamera satirlar ustunden kayar,
 *     fosforlu kalem cizer, isaretli ifade kagittan havaya kalkip buyuk yaziya donusur, kirmizi kase
 *   - karar agaci "guzel ama basit" -> KararHaritasi3B: egik zemin haritasi, dallarda akan isik,
 *     uclarda ayakta duran kartlar (ikon + cevap), kamera geri cekilir
 *   - en begenilen: egik duzlem -> hepsi perspektifte
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema, temaAyarla } from "./tema";
import { FontTanimi } from "./Katmanlar";
import { EgikPanel, FilmDokusu, KinetikYazi, punch } from "./Belgesel";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 1px 4px rgba(0,0,0,0.85))";
const F = "Archivo, Arial, sans-serif";
export const BANT = 0.07;                    // ekran yuksekliginin orani (eski 0.105 kafayi kesiyordu)

/* Bant varken resim bant kadar ASAGI kayar: kafa (ust ucte) kesilmez, alttan masa/zemin kirpilir */
export const BantliResim: React.FC<{ src: string; dur: number; bant: number; p?: number; koyu?: number }> = ({ src, dur, bant, p, koyu = 0 }) => {
  const f = useCurrentFrame(); const { height: H } = useVideoConfig();
  const s = (1.05 + (f / dur) * 0.06) * (p != null ? punch(f, p) : 1);
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, 12], [0, 1], kl) }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translateY(${H * BANT * bant}px) scale(${s})`,
      transformOrigin: "50% 0%", filter: koyu ? `blur(${koyu * 10}px) brightness(${1 - 0.45 * koyu})` : undefined }} /></AbsoluteFill>;
};

/* ---------- DOKUMAN SAHNESI 3B ---------- */
export const DokumanSahne3B: React.FC<{ baslik: string; satirlar: string[]; vurgu: { satir: number; metin: string }; buyuk: string; kase?: string; dur: number }> =
  ({ baslik, satirlar, vurgu, buyuk, kase = "LAUT SEITE", dur }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const gir = interpolate(f, [0, 24], [0, 1], { ...kl, easing: eo });
  const kay = interpolate(f, [10, 70], [140, -60], { ...kl, easing: Easing.inOut(Easing.cubic) });   // kamera satirlar ustunden
  const ry = interpolate(f, [0, dur], [-10, 6]);
  const kalem = interpolate(f, [38, 58], [0, 1], { ...kl, easing: Easing.inOut(Easing.cubic) });
  const kalk = interpolate(f, [64, 90], [0, 1], { ...kl, easing: eo });                               // ifade havaya kalkar
  const kaseU = interpolate(f, [24, 30], [2.2, 1], { ...kl, easing: Easing.out(Easing.back(2)) });
  const KW = 1100, KH = 1300, c = tema().vurgu;
  const satirY = 250 + vurgu.satir * 74;
  return (
    <AbsoluteFill style={{ perspective: 1300, perspectiveOrigin: "50% 30%" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 60%, rgba(40,30,20,${0.55 * gir}), rgba(0,0,0,${0.85 * gir}))` }} />
      <div style={{ position: "absolute", left: (W - KW) / 2, top: H * 0.18, width: KW, height: KH, transformStyle: "preserve-3d",
        transform: `translateY(${kay + (1 - gir) * 300}px) rotateX(48deg) rotateZ(${-5 + ry * 0.2}deg) rotateY(${ry * 0.3}deg)`, transformOrigin: "50% 30%", opacity: gir }}>
        {/* kagit */}
        <div style={{ position: "absolute", inset: 0, borderRadius: 4,
          background: "linear-gradient(165deg, #f7f2e7 0%, #ebe2cf 60%, #e2d6bd 100%)",
          boxShadow: "0 60px 120px rgba(0,0,0,0.75), inset 0 0 160px rgba(140,110,60,0.22)", padding: "70px 90px", boxSizing: "border-box" }}>
          <div style={{ position: "absolute", right: 0, top: 0, width: 120, height: 120, background: "linear-gradient(225deg, rgba(0,0,0,0.0) 50%, rgba(120,95,55,0.35) 50%, #d8cbb0 70%)" }} />
          <div style={{ fontFamily: F, fontVariationSettings: "'wght' 600, 'wdth' 80", fontSize: 22, letterSpacing: "0.32em", color: "#8a7a5c" }}>PRODUKTBESCHREIBUNG</div>
          <div style={{ marginTop: 16, fontFamily: F, fontVariationSettings: "'wght' 800, 'wdth' 72", fontSize: 56, color: "#2a2620" }}>{baslik}</div>
          <div style={{ marginTop: 22, height: 3, background: "#c9b997" }} />
          {satirlar.map((s, i) => {
            const v = i === vurgu.satir, p = v ? s.split(vurgu.metin) : [s];
            return (<div key={i} style={{ marginTop: 28, fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 40, color: "#3b352c", lineHeight: 1.2, opacity: v ? 1 : 0.85 }}>
              {v ? <>{p[0]}<span style={{ position: "relative", display: "inline-block" }}>
                <span style={{ position: "absolute", left: -8, top: 8, bottom: 0, width: `calc(${kalem * 100}% + ${16 * kalem}px)`, background: "rgba(255,212,30,0.8)",
                  transform: "skewX(-8deg)", borderRadius: 4, mixBlendMode: "multiply" }} />
                <span style={{ position: "relative", fontWeight: 700 }}>{vurgu.metin}</span></span>{p[1]}</> : s}
            </div>);
          })}
          {/* kase */}
          <div style={{ position: "absolute", right: 110, top: 560, transform: `rotate(-14deg) scale(${kaseU})`, opacity: interpolate(f, [24, 27], [0, 0.85], kl),
            border: "6px solid rgba(190,40,40,0.85)", borderRadius: 10, padding: "10px 26px", fontFamily: F, fontVariationSettings: "'wght' 850, 'wdth' 75",
            fontSize: 46, letterSpacing: "0.12em", color: "rgba(190,40,40,0.85)", mixBlendMode: "multiply" }}>{kase}</div>
        </div>
        {/* havaya kalkan ifade: kagitla arasinda isikli dikey cizgi */}
        {kalk > 0 && <>
          <div style={{ position: "absolute", left: 360, top: satirY + 30, width: 3, height: 260 * kalk, background: `linear-gradient(${c}, rgba(255,255,255,0))`,
            transform: `rotateX(-90deg)`, transformOrigin: "50% 0%", boxShadow: `0 0 14px ${c}` }} />
          <div style={{ position: "absolute", left: 120, top: satirY - 40, width: 900, textAlign: "center",
            transform: `translateZ(${260 * kalk}px) rotateX(-48deg) scale(${0.6 + 0.6 * kalk})`, transformOrigin: "50% 100%", filter: KONTUR }}>
            <div style={{ fontFamily: F, fontVariationSettings: "'wght' 850, 'wdth' 66", fontSize: 120, color: "#fff", lineHeight: 1,
              textShadow: `0 0 30px ${c}, 0 0 60px rgba(${tema().bantIsilti},0.4)`, opacity: kalk }}>{buyuk}</div>
          </div>
        </>}
      </div>
    </AbsoluteFill>);
};

/* ---------- KARAR HARITASI 3B ---------- */
type Ikon = "lavabo" | "boru" | "simsek" | "lamba" | "kar" | "cadir" | "araba" | "kutu";
const IkonCiz: React.FC<{ t: Ikon; c: string }> = ({ t, c }) => {
  const st = { fill: "none", stroke: c, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg width={96} height={96} viewBox="0 0 96 96">
    {t === "lavabo" && <><path d="M14 44 h68 q0 26 -34 26 q-34 0 -34 -26z" {...st} /><path d="M48 44 v-20 h14" {...st} /><path d="M48 70 v14" {...st} /></>}
    {t === "boru" && <><path d="M10 30 h40 q14 0 14 14 v40" {...st} /><path d="M10 46 h36 v38" {...st} /></>}
    {t === "simsek" && <path d="M54 8 L26 52 h20 l-6 36 l30 -46 h-20z" {...st} />}
    {t === "lamba" && <><circle cx={48} cy={40} r={20} {...st} /><path d="M38 64 h20 M40 74 h16" {...st} /></>}
    {t === "kar" && <path d="M48 10 v76 M15 29 l66 38 M15 67 l66 -38" {...st} />}
    {t === "cadir" && <path d="M8 80 L48 16 L88 80z M48 16 v64" {...st} />}
    {t === "araba" && <><path d="M10 62 h76 v-14 l-12 -18 h-48 l-12 18z" {...st} /><circle cx={28} cy={66} r={8} {...st} /><circle cx={68} cy={66} r={8} {...st} /></>}
    {t === "kutu" && <path d="M14 30 l34 -16 l34 16 v36 l-34 16 l-34 -16z M14 30 l34 16 l34 -16 M48 46 v36" {...st} />}
  </svg>;
};

export const KararHaritasi3B: React.FC<{ baslik: string; dallar: { soru: string; cevap: string; ikon: Ikon }[]; bas: number; aralik?: number }> =
  ({ baslik, dallar, bas, aralik = 24 }) => {
  const f = useCurrentFrame() - bas;
  const { width: W, height: H } = useVideoConfig();
  if (f < 0) return null;
  const n = dallar.length, c = tema().vurgu;
  const gir = interpolate(f, [0, 20], [0, 1], { ...kl, easing: eo });
  const geri = interpolate(f, [0, 120], [0.9, 0.82]);
  const PW = 1600, PH = 900, kok = { x: PW / 2, y: 120 };
  const uc = dallar.map((_, i) => ({ x: PW * (0.2 + (0.6 * i) / Math.max(1, n - 1)), y: 700 }));
  return (
    <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 20%" }}>
      <AbsoluteFill style={{ background: `rgba(3,5,9,${0.62 * gir})` }} />
      <div style={{ position: "absolute", top: H * 0.07, width: "100%", textAlign: "center", opacity: gir, filter: KONTUR, transform: `translateY(${(1 - gir) * -20}px)` }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 820, 'wdth' 68", fontSize: 78, color: "#fff", textShadow: `0 0 24px rgba(${tema().bantIsilti},0.45)` }}>{baslik}</div>
      </div>
      <div style={{ position: "absolute", left: (W - PW) / 2, top: H * 0.22, width: PW, height: PH, transformStyle: "preserve-3d",
        transform: `scale(${geri}) rotateX(55deg)`, transformOrigin: "50% 20%", opacity: gir }}>
        {/* zemin izgarasi */}
        <svg width={PW} height={PH} style={{ position: "absolute", opacity: 0.35 }}>
          {Array.from({ length: 17 }, (_, i) => <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={PH} stroke="rgba(255,255,255,0.35)" strokeWidth={1} />)}
          {Array.from({ length: 10 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 100} x2={PW} y2={i * 100} stroke="rgba(255,255,255,0.35)" strokeWidth={1} />)}
        </svg>
        {/* dallar + akan isik */}
        <svg width={PW} height={PH} style={{ position: "absolute", overflow: "visible" }}>
          <circle cx={kok.x} cy={kok.y} r={14} fill={c} style={{ filter: `drop-shadow(0 0 14px ${c})` }} />
          {uc.map((u, i) => {
            const t0 = 12 + i * aralik, d = interpolate(f, [t0, t0 + 18], [0, 1], { ...kl, easing: eo });
            const yol = `M ${kok.x} ${kok.y} C ${kok.x} ${kok.y + 260}, ${u.x} ${u.y - 320}, ${u.x} ${u.y}`;
            const L = 900;
            const ph = ((f - t0) % 40) / 40;
            return (<g key={i}>
              <path d={yol} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={4} strokeDasharray={L} strokeDashoffset={L * (1 - d)} />
              {d >= 1 && <path d={yol} fill="none" stroke={c} strokeWidth={8} strokeDasharray={`60 ${L}`} strokeDashoffset={-ph * L}
                style={{ filter: `drop-shadow(0 0 10px ${c})` }} />}
              <circle cx={u.x} cy={u.y} r={18 * d} fill="none" stroke={c} strokeWidth={4} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />
            </g>);
          })}
        </svg>
        {/* ayakta duran kartlar (zemine dik) */}
        {uc.map((u, i) => {
          const t0 = 22 + i * aralik, k = interpolate(f, [t0, t0 + 16], [0, 1], { ...kl, easing: Easing.out(Easing.back(1.4)) });
          const aktif = Math.floor((f - 22) / aralik) === i;
          return (<div key={i} style={{ position: "absolute", left: u.x - 170, top: u.y - 330, width: 340, height: 330, transformStyle: "preserve-3d",
            transform: `rotateX(-55deg) scale(${k})`, transformOrigin: "50% 100%", opacity: k, textAlign: "center", filter: KONTUR }}>
            <div style={{ display: "flex", justifyContent: "center" }}><IkonCiz t={dallar[i].ikon} c={aktif ? c : "#fff"} /></div>
            <div style={{ marginTop: 8, fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 30, color: "rgba(255,255,255,0.92)", letterSpacing: "0.04em" }}>{dallar[i].soru}</div>
            <div style={{ marginTop: 10, fontFamily: F, fontVariationSettings: "'wght' 850, 'wdth' 66", fontSize: aktif ? 64 : 54, color: aktif ? c : "#fff",
              textShadow: aktif ? `0 0 22px ${c}` : "none", lineHeight: 1 }}>{dallar[i].cevap}</div>
          </div>);
        })}
      </div>
    </AbsoluteFill>);
};

/* ---------------- DEMO 3 ---------------- */
const P = 150;
const Chip: React.FC<{ t: string }> = ({ t }) => {
  const f = useCurrentFrame(); const u = interpolate(f, [0, 10], [0, 1], kl);
  return <div style={{ position: "absolute", left: 40, bottom: 110, padding: "10px 18px", background: "rgba(0,0,0,0.7)", borderLeft: `4px solid ${tema().vurgu}`,
    fontFamily: F, fontVariationSettings: "'wght' 600", fontSize: 28, color: "#fff", opacity: u }}>{t}</div>;
};
const S: React.FC<{ src: string; at: number; vol?: number }> = ({ src, at, vol = 1 }) => (
  <Sequence from={at} durationInFrames={90}><Audio src={staticFile(`demo_yeni/${src}`)} volume={vol} /></Sequence>);

export const BelgeselDemo2: React.FC = () => {
  temaAyarla("sari");
  const f = useCurrentFrame();
  const bant = interpolate(f, [0, 20, P - 10, P + 5, 4 * P, 4 * P + 20], [0, 1, 1, 0, 0, 1], kl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FontTanimi />
      <Audio src={staticFile("demo_yeni/pad.wav")} volume={0.9} />
      <Sequence from={0} durationInFrames={P + 12}>
        <BantliResim src="demo_yeni/5.jpg" dur={P} bant={interpolate(f, [0, 20, P - 10, P + 5], [0, 1, 1, 0], kl)} />
        <KinetikYazi bas={14} kelimeler={["Nicht", "jede", "Spirale", "schafft", "jedes", "Rohr."]} y={62} /><Chip t="1 · İnce bant, resim aşağı kayar: kafa kesilmez" /></Sequence>
      <Sequence from={P} durationInFrames={P + 30}><BantliResim src="demo_yeni/2.jpg" dur={P} bant={0} koyu={0.7} />
        <DokumanSahne3B dur={P + 30} baslik="Rohrreinigungsspirale" buyuk="10 METER" satirlar={[
          "Flexible Stahlspirale für Waschbecken,", "Dusche und Badewanne. Reinigt Rohre", "bis zu 10 Meter Länge ohne Chemie.", "Inklusive Handkurbel und Aufsätzen.", "Robuster Griff, rostfreier Stahl."]}
          vurgu={{ satir: 2, metin: "bis zu 10 Meter Länge" }} /><Chip t="2 · Doküman 3B: kâğıt masada, ifade havaya kalkar" /></Sequence>
      <Sequence from={2 * P + 30} durationInFrames={P + 12}><BantliResim src="demo_yeni/3.jpg" dur={P} bant={0} koyu={0.35} />
        <EgikPanel dur={P} baslik="REICHWEITE LAUT SEITE" satirlar={[{ ad: "HANDSPIRALE", deger: 5, birim: "m" }, { ad: "PROFI-SPIRALE", deger: 10, birim: "m", vurgu: true }, { ad: "ELEKTRISCH", deger: 15, birim: "m" }]} />
        <Chip t="3 · Eğik düzlem (en beğendiğin)" /></Sequence>
      <Sequence from={3 * P + 30} durationInFrames={260}>
        <BantliResim src="demo_yeni/4.jpg" dur={260} bant={interpolate(f, [4 * P, 4 * P + 20], [0, 1], kl)} koyu={0.2} />
        <KararHaritasi3B bas={45} baslik="Welche Spirale passt zu dir?" dallar={[
          { soru: "Nur Waschbecken", cevap: "Handspirale", ikon: "lavabo" }, { soru: "Tiefe Rohre", cevap: "Profi-Spirale", ikon: "boru" }, { soru: "Oft verstopft", cevap: "Elektrisch", ikon: "simsek" }]} />
        <Chip t="4 · Karar haritası 3B: eğik zemin, akan ışık, ayakta kartlar" /></Sequence>
      <FilmDokusu bant={0} />
      {/* ince sinematik bant (BANT) */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1080 * BANT * bant, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1080 * BANT * bant, background: "#000" }} />
      </AbsoluteFill>
      <S src="boom.wav" at={2} vol={0.9} />
      {[0, 1, 2, 3, 4, 5].map(i => <S key={`w${i}`} src="tick.wav" at={14 + i * 7} vol={0.6} />)}
      <S src="impact.wav" at={P + 24} vol={0.7} />
      <S src="tick.wav" at={P + 38} vol={0.6} />
      <S src="boom.wav" at={P + 64} vol={0.8} />
      {[0, 1, 2].map(i => <S key={`b${i}`} src="tick.wav" at={2 * P + 30 + 14 + i * 10} vol={0.6} />)}
      <S src="riser.wav" at={3 * P + 30} vol={0.9} />
      <S src="boom.wav" at={3 * P + 75} vol={0.9} />
      {[0, 1, 2].map(i => <S key={`t${i}`} src="tick.wav" at={3 * P + 75 + 22 + i * 24} vol={0.8} />)}
    </AbsoluteFill>);
};

/* ---------------- HAT BAGLANTISI ----------------
 * vurgu tipleri (plan.vurgu[].tip), metin "|" ile:
 *   egik    "BASLIK|AD:deger:birim[:*];AD:deger:birim|L?"     (* = vurgulu satir, L = panel sagda)
 *   dokuman "BASLIK|satir1;satir2;...|vurguSatirNo|vurgu metni|BUYUK YAZI"
 *   karar   "BASLIK|soru:cevap:ikon;soru:cevap:ikon;..."       ikon: lavabo boru simsek lamba kar cadir araba kutu
 */
export const BELGESEL_TURLER = ["egik", "dokuman", "karar"];
export const belgeselAnimasyon = (tip: string, key: string, parca: string[], bas: number, sure: number): React.ReactElement | null => {
  if (!BELGESEL_TURLER.includes(tip)) return null;
  let el: React.ReactElement | null = null;
  if (tip === "egik") {
    const satirlar = (parca[1] || "").split(";").filter(Boolean).map(s => { const [ad, d, birim, y] = s.split(":");
      return { ad, deger: parseFloat((d || "0").replace(",", ".")), birim: birim || "", vurgu: y === "*" }; });
    el = <EgikPanel baslik={parca[0] || ""} satirlar={satirlar} dur={sure} taraf={parca[2] === "L" ? -1 : 1} />;
  } else if (tip === "dokuman") {
    el = <DokumanSahne3B baslik={parca[0] || ""} satirlar={(parca[1] || "").split(";")} vurgu={{ satir: parseInt(parca[2] || "0", 10), metin: parca[3] || "" }}
      buyuk={parca[4] || ""} dur={sure} />;
  } else if (tip === "karar") {
    const dallar = (parca[1] || "").split(";").filter(Boolean).map(s => { const [soru, cevap, ikon] = s.split(":"); return { soru, cevap, ikon: (ikon || "kutu") as Ikon }; });
    el = <KararHaritasi3B baslik={parca[0] || ""} dallar={dallar} bas={0} />;
  }
  return el ? <Sequence key={key} from={bas} durationInFrames={Math.max(1, sure)}>{el}</Sequence> : null;
};

/* Otomatik ses tasarimi: plandaki ogelerden efekt sesleri (gecis sesi YOK — kullanici begenmedi) */
type SesOge = { dosya: string; t: number; vol: number };
export const sesListesi = (b: { bas: number; planlar: { bas: number; vurgu: { tip: string; bas?: number }[]; punch?: number; buyutec?: unknown }[];
  katmanlar: { tip: string; bas: number }[] }, panelTurleri: string[]): SesOge[] => {
  const L: SesOge[] = [];
  for (const k of b.katmanlar) if (k.tip === "urunadi") L.push({ dosya: "tok", t: k.bas - b.bas, vol: 0.8 });
  for (const p of b.planlar) {
    const t0 = p.bas - b.bas;
    if (p.punch != null) L.push({ dosya: "impact", t: t0 + p.punch, vol: 0.8 });
    if (p.buyutec) L.push({ dosya: "tick", t: t0 + 1.5, vol: 0.6 });
    p.vurgu.forEach((v, i) => {
      const vb = t0 + (v.bas ?? (0.5 + i * 1.15));
      if (v.tip === "karar") { L.push({ dosya: "riser", t: Math.max(0, vb - 1.7), vol: 0.75 }); L.push({ dosya: "tok", t: vb, vol: 1 });
        [0, 1, 2, 3, 4].forEach(j => L.push({ dosya: "tick", t: vb + 0.9 + j * 0.96, vol: 0.55 })); }
      else if (v.tip === "dokuman") { L.push({ dosya: "tick", t: vb + 1.5, vol: 0.5 }); L.push({ dosya: "tok", t: vb + 2.6, vol: 0.55 }); }
      else if (v.tip === "egik") [0.6, 1.0, 1.4].forEach(d => L.push({ dosya: "tick", t: vb + d, vol: 0.45 }));
      else if (panelTurleri.includes(v.tip)) L.push({ dosya: "tick", t: vb + 0.2, vol: 0.3 });
    });
  }
  return L.filter(s => s.t >= 0);
};
export const BolumSesleri: React.FC<{ liste: SesOge[]; fps: number }> = ({ liste, fps }) => (
  <>{liste.map((s, i) => <Sequence key={`s${i}`} from={Math.round(s.t * fps)} durationInFrames={Math.round(2.2 * fps)}>
    <Audio src={staticFile(`sfx/${s.dosya}.wav`)} volume={s.vol} /></Sequence>)}</>
);

/* Bolum katmani "bant": ince sinematik bant; planlar bant kadar asagi kayar (kafa kesilmez) */
export const bantDegeri = (f: number, fps: number, b: { bas: number; katmanlar: { tip: string; bas: number; sure: number }[] }) => {
  let u = 0;
  for (const k of b.katmanlar) if (k.tip === "bant") {
    const a = (k.bas - b.bas) * fps, e = a + k.sure * fps;
    u = Math.max(u, interpolate(f, [a, a + 18, e - 18, e], [0, 1, 1, 0], kl));
  }
  return u;
};
export const BantSarici: React.FC<{ b: { bas: number; katmanlar: { tip: string; bas: number; sure: number }[] }; children: React.ReactNode }> = ({ b, children }) => {
  const f = useCurrentFrame(); const { fps, height: H } = useVideoConfig();
  const u = bantDegeri(f, fps, b);
  if (u <= 0) return <>{children}</>;
  return (<>
    <AbsoluteFill style={{ transform: `translateY(${H * BANT * u}px)` }}>{children}</AbsoluteFill>
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: H * BANT * u, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * BANT * u, background: "#000" }} />
    </AbsoluteFill></>);
};
