/**
 * URUN SAHNESI — Flow yerine (Flow urunu bozuyordu, kullanici iptal etti,
 * 2026-11-23). Gercek urun fotografi dekupe edilir (hat/dekupe.py), partin
 * kendi resmi bulanik/karartilmis arka plan olur; urun onunde yavasca
 * yaklasir ve hafifce yana kayar, altinda yumusak golge, govdesinden isik
 * suzmesi gecer, havada parcaciklar suzulur. Urun hic degismez.
 *
 * 08 (kullanici): "sahneyi bos birakiyorsun; urunden cikan animasyon + yaninda yazi,
 * cocukca degil, gercekci, film sahnesi gibi". efekt urunun KENDI noktasindan cikar
 * (nokta = urun gorselinde 0..1), etiket o noktadan ince cizgiyle yana acilir.
 *   lamba  — hacimli isik konisi, havada toz, kaynakta parlama
 *   akim   — klemensten akan enerji cizgileri, ince kivilcim
 *   sarj   — USB'den telefona akan sarj darbeleri, telefon dolar
 *   kalkan — urunu saran koruma halkasi (Funkenschutz / Verpolung)
 *   tara   — olcum taramasi + kose isaretleri
 * Arkasi bos: etiket kutusuz, siki koyu kontur.
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema } from "./tema";
import { UrunAksiyon, Cagri } from "./UrunAksiyon";

export type UrunSahneOz = {
  urun: string;          // public icindeki dekupe PNG (seffaf)
  arka: string;          // public icindeki arka plan resmi
  yon?: number;          // +1 sagdan sola kayar, -1 soldan saga
  boy?: number;          // urun yuksekligi, kadraj oraninda (0.55)
  x?: number;            // urun merkezi, kadraj yuzdesi (50)
  sure?: number;         // kare
  efekt?: "lamba" | "akim" | "sarj" | "kalkan" | "tara" | "desarj" | "huzme" | "enerji" | "hud";
  nokta2?: [number, number];
  cagrilar?: Cagri[];
  nokta?: [number, number];            // efektin ciktigi yer, urun gorselinde 0..1
  oran?: number;                        // urun gorseli en/boy
  etiket?: { metin: string; alt?: string };
  taraf?: number;                       // etiket +1 sagda, -1 solda
};

const parcaciklar = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37.7) % 100, y: (i * 61.3) % 100, r: 1.5 + ((i * 7) % 4), h: 0.25 + ((i * 13) % 10) / 20,
}));
const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 1px 3px rgba(0,0,0,0.85))";
const MAVI = "120,210,255";

export const UrunSahne: React.FC<UrunSahneOz> = (oz) => {
  // 08 part01 sonrasi: aksiyonlu efektler ayri bilesende (UrunAksiyon.tsx)
  if (oz.efekt && ["desarj", "huzme", "enerji", "hud"].includes(oz.efekt))
    return <UrunAksiyon {...(oz as React.ComponentProps<typeof UrunAksiyon>)} />;
  return <UrunSahneSade {...oz} />;
};

const UrunSahneSade: React.FC<UrunSahneOz> = ({ urun, arka, yon = 1, boy = 0.55, x = 50, sure,
  efekt, nokta = [0.5, 0.5], oran = 1.5, etiket, taraf = 1 }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, durationInFrames } = useVideoConfig();
  const D = sure ?? durationInFrames;
  const t = Math.min(1, frame / D);
  const giris = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const olcek = 0.94 + 0.1 * t;                 // yavas yaklasma
  const kay = yon * (18 - 36 * t);              // hafif yana kayma (px)
  const egim = yon * (2.2 - 4.4 * t);           // hafif yatma (derece)
  const arkaKay = -yon * (24 - 48 * t);         // arka plan ters yone: derinlik
  const sweep = interpolate(frame, [D * 0.25, D * 0.7], [-0.4, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const UH = H * boy, UW = UH * oran;
  const parilti = tema().parilti;
  const nx = nokta[0] * UW, ny = nokta[1] * UH;          // urun icinde efekt kaynagi
  const ef = interpolate(frame, [10, 26], [0, 1], kl);    // efekt acilisi
  const et = interpolate(frame, [22, 38], [0, 1], kl);    // etiket acilisi

  /* ---- urunden cikan efekt (urunle birlikte hareket eder) ---- */
  const efektSvg = (() => {
    if (!efekt) return null;
    const dir = taraf;
    if (efekt === "lamba") {
      const L = UW * 1.25 * ef, tit = 0.82 + 0.18 * Math.sin(frame / 2.7) * Math.sin(frame / 7.3);
      const ac = UH * 0.5 * ef;
      const motes = Array.from({ length: 22 }, (_, k) => {
        const u = ((frame * (0.004 + (k % 5) * 0.0015) + k * 0.137) % 1);
        return { u, v: Math.sin(k * 12.9 + frame / 30) * 0.8, r: 0.8 + (k % 3) * 0.6 };
      });
      return (<g>
        <defs>
          <linearGradient id="kon" x1={dir > 0 ? 0 : 1} x2={dir > 0 ? 1 : 0}>
            <stop offset="0" stopColor="#fffbea" stopOpacity={0.55 * tit} />
            <stop offset="0.45" stopColor="#fff4d6" stopOpacity={0.18 * tit} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="kay"><stop offset="0" stopColor="#fff" stopOpacity={0.95} /><stop offset="0.3" stopColor="#fff6dc" stopOpacity={0.5} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
        </defs>
        <polygon points={`${nx},${ny - 6} ${nx + dir * L},${ny - ac} ${nx + dir * L},${ny + ac} ${nx},${ny + 6}`} fill="url(#kon)" style={{ filter: "blur(10px)", mixBlendMode: "screen" }} />
        <polygon points={`${nx},${ny - 3} ${nx + dir * L * 0.8},${ny - ac * 0.45} ${nx + dir * L * 0.8},${ny + ac * 0.45} ${nx},${ny + 3}`} fill="url(#kon)" style={{ filter: "blur(4px)", mixBlendMode: "screen" }} />
        {motes.map((m, k) => <circle key={k} cx={nx + dir * m.u * L} cy={ny + m.v * m.u * ac} r={m.r} fill="#fff" opacity={0.7 * (1 - m.u) * ef} />)}
        <circle cx={nx} cy={ny} r={46 * ef} fill="url(#kay)" style={{ mixBlendMode: "screen" }} />
        <line x1={nx - 90 * ef} x2={nx + 90 * ef} y1={ny} y2={ny} stroke="#fff" strokeWidth={1.2} opacity={0.55 * tit} style={{ filter: "blur(0.6px)" }} />
      </g>);
    }
    if (efekt === "akim") {
      const yollar = [0, 1, 2].map(k => {
        const ex = nx + dir * (UW * (0.75 + k * 0.18)), ey = ny + (k - 1) * UH * 0.28;
        return `M ${nx} ${ny} C ${nx + dir * UW * 0.25} ${ny + (k - 1) * 30}, ${ex - dir * UW * 0.3} ${ey}, ${ex} ${ey}`;
      });
      return (<g style={{ mixBlendMode: "screen" }}>
        {yollar.map((d, k) => <g key={k}>
          <path d={d} fill="none" stroke={`rgba(${MAVI},0.4)`} strokeWidth={9} style={{ filter: "blur(5px)" }} opacity={ef} />
          <path d={d} fill="none" stroke={`rgba(${MAVI},1)`} strokeWidth={3.5} strokeDasharray="80 320" strokeDashoffset={-(frame * (9 + k * 2)) % 400}
            style={{ filter: `drop-shadow(0 0 6px rgba(${MAVI},1))` }} opacity={ef} />
          <path d={d} fill="none" stroke="#fff" strokeWidth={1.8} strokeDasharray="18 382" strokeDashoffset={-(frame * (9 + k * 2)) % 400 - 23} opacity={ef} />
        </g>)}
        {Array.from({ length: 6 }, (_, k) => { const ph = (frame + k * 9) % 18; if (ph > 5) return null;
          const a = (k * 61 + frame * 7) % 360 * Math.PI / 180, r0 = 8, r1 = 8 + 26 * (ph / 5);
          return <line key={k} x1={nx + Math.cos(a) * r0} y1={ny + Math.sin(a) * r0} x2={nx + Math.cos(a) * r1} y2={ny + Math.sin(a) * r1}
            stroke="#eaf7ff" strokeWidth={1.2} opacity={(1 - ph / 5) * ef} />; })}
        <circle cx={nx} cy={ny} r={10 + 3 * Math.sin(frame / 3)} fill={`rgba(${MAVI},0.9)`} style={{ filter: `blur(5px)` }} opacity={ef} />
      </g>);
    }
    if (efekt === "sarj") {
      const px = nx + dir * UW * 0.95, py = ny - UH * 0.1, PW = 96, PH = 176;
      const dol = interpolate(frame, [20, D - 10], [0.15, 1], kl);
      const d = `M ${nx} ${ny} C ${nx + dir * 120} ${ny + 40}, ${px - dir * 160} ${py + 60}, ${px - dir * PW / 2} ${py + PH * 0.3}`;
      return (<g opacity={ef}>
        <path d={d} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2.5} />
        {[0, 1, 2].map(k => <path key={k} d={d} fill="none" stroke={`rgba(${MAVI},1)`} strokeWidth={3} strokeDasharray="10 120"
          strokeDashoffset={-((frame * 6 + k * 43) % 130)} style={{ filter: `drop-shadow(0 0 6px rgba(${MAVI},1))` }} />)}
        <rect x={px - PW / 2} y={py} width={PW} height={PH} rx={12} fill="rgba(0,0,0,0.0)" stroke="#fff" strokeWidth={2} />
        <rect x={px - PW / 2 + 8} y={py + 14 + (PH - 28) * (1 - dol)} width={PW - 16} height={(PH - 28) * dol} rx={3}
          fill={`rgba(${MAVI},0.85)`} style={{ filter: `drop-shadow(0 0 8px rgba(${MAVI},0.9))` }} />
        <text x={px} y={py + PH + 24} textAnchor="middle" fontFamily="Archivo, Arial" fontWeight={700} fontSize={20} fill="#fff">{Math.round(dol * 100)} %</text>
      </g>);
    }
    if (efekt === "kalkan") {
      const r = Math.max(UW, UH) * 0.62;
      return (<g style={{ mixBlendMode: "screen" }} opacity={ef}>
        {[0, 1, 2].map(k => { const ph = ((frame / 40) + k / 3) % 1;
          return <ellipse key={k} cx={UW / 2} cy={UH / 2} rx={r * (0.85 + ph * 0.35)} ry={r * 0.62 * (0.85 + ph * 0.35)} fill="none"
            stroke={`rgba(${MAVI},${0.9 * (1 - ph)})`} strokeWidth={2} style={{ filter: `drop-shadow(0 0 6px rgba(${MAVI},0.9))` }} />; })}
        <ellipse cx={UW / 2} cy={UH / 2} rx={r * 0.85} ry={r * 0.53} fill="none" stroke="#fff" strokeWidth={1}
          strokeDasharray="4 10" strokeDashoffset={-frame * 2} opacity={0.6} />
      </g>);
    }
    // tara
    const sy = ((frame * 4) % (UH + 80)) - 40;
    const kose = (x0: number, y0: number, sx: number, sy2: number) => <path d={`M ${x0} ${y0 + sy2 * 34} L ${x0} ${y0} L ${x0 + sx * 34} ${y0}`} fill="none" stroke="#fff" strokeWidth={2.5} />;
    return (<g opacity={ef}>
      <rect x={-10} y={sy} width={UW + 20} height={3} fill={`rgba(${MAVI},0.95)`} style={{ filter: `drop-shadow(0 0 10px rgba(${MAVI},1))` }} />
      <rect x={-10} y={sy - 40} width={UW + 20} height={40} fill={`url(#tz)`} />
      <defs><linearGradient id="tz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`rgb(${MAVI})`} stopOpacity={0} /><stop offset="1" stopColor={`rgb(${MAVI})`} stopOpacity={0.18} /></linearGradient></defs>
      {kose(-16, -16, 1, 1)}{kose(UW + 16, -16, -1, 1)}{kose(-16, UH + 16, 1, -1)}{kose(UW + 16, UH + 16, -1, -1)}
    </g>);
  })();

  /* ---- etiket: kaynaktan ince cizgi + nokta + metin (kutusuz) ---- */
  const etiketEl = etiket ? (() => {
    const ex = taraf > 0 ? UW + 70 : -70, ey = efekt === "kalkan" || efekt === "tara" ? -40 : efekt === "akim" ? ny - UH * 0.62 : ny - 70;
    const bx = efekt === "kalkan" || efekt === "tara" ? (taraf > 0 ? UW : 0) : nx;
    const by = efekt === "kalkan" || efekt === "tara" ? 0 : ny;
    const L = 160 * et;
    return (<div style={{ position: "absolute", left: 0, top: 0, width: UW, height: UH, overflow: "visible", filter: KONTUR }}>
      <svg width={UW} height={UH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <polyline points={`${bx},${by} ${bx + (ex - bx) * et},${by + (ey - by) * et} ${ex + taraf * L},${ey}`}
          fill="none" stroke="#fff" strokeWidth={2} opacity={et} />
        <circle cx={bx} cy={by} r={5} fill="#fff" opacity={et} />
        <circle cx={ex + taraf * L} cy={ey} r={3 + Math.sin(frame / 6)} fill={tema().vurgu} opacity={et} />
      </svg>
      <div style={{ position: "absolute", top: ey - 64, [taraf > 0 ? "left" : "right"]: taraf > 0 ? ex : UW - ex,
        transform: `translateY(${(1 - et) * 16}px)`, opacity: et, textAlign: taraf > 0 ? "left" : "right", whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 800, 'wdth' 68", fontSize: 58, color: "#fff", lineHeight: 1,
          textShadow: `0 0 14px rgba(${tema().bantIsilti},0.45)` }}>{etiket.metin}</div>
        {etiket.alt && <div style={{ marginTop: 8, fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: 22,
          letterSpacing: "0.16em", color: (tema().yazi ?? tema().vurgu) }}>{etiket.alt}</div>}
      </div>
    </div>);
  })() : null;

  return (
    <AbsoluteFill style={{ background: "#0b0d10", overflow: "hidden" }}>
      <Img src={staticFile(arka)} style={{
        position: "absolute", width: W * 1.15, height: H * 1.15, left: -W * 0.075 + arkaKay, top: -H * 0.075,
        objectFit: "cover", filter: "blur(22px) brightness(0.55) saturate(0.85)",
        transform: `scale(${1.04 + 0.04 * t})`,
      }} />
      {/* vinyet + urune dusen sicak isik */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 55% at ${x}% 55%, rgba(${parilti},0.20), rgba(0,0,0,0) 60%), radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)` }} />
      {parcaciklar.map((p, i) => {
        const yy = (p.y - t * 18 * p.h * 2 + 100) % 100;
        return <div key={i} style={{ position: "absolute", left: `${(p.x + t * 4) % 100}%`, top: `${yy}%`,
          width: p.r * 2, height: p.r * 2, borderRadius: p.r, background: `rgba(${parilti},${0.35 * giris})`,
          boxShadow: `0 0 ${p.r * 4}px rgba(${parilti},0.6)` }} />;
      })}
      {/* golge */}
      <div style={{ position: "absolute", left: `${x}%`, top: H * 0.55 + UH * 0.47, width: UH * 1.1, height: UH * 0.12,
        transform: `translate(-50%, 0) translateX(${kay}px) scale(${olcek})`, borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(0,0,0,0.75), rgba(0,0,0,0) 70%)", opacity: giris }} />
      {/* urun + isik suzmesi (maske: urunun kendi seffafligi) + urunden cikan efekt */}
      <div style={{ position: "absolute", left: `${x}%`, top: H * 0.55, height: UH, width: efekt || etiket ? UW : undefined,
        transform: `translate(-50%, -50%) translateX(${kay}px) scale(${olcek}) rotate(${egim}deg)`, opacity: giris }}>
        {efekt === "lamba" || efekt === "akim" ? null : efektSvg && <svg width={UW} height={UH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{efektSvg}</svg>}
        <Img src={staticFile(urun)} style={{ height: UH, display: "block", position: "relative", filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.55))" }} />
        <div style={{ position: "absolute", left: 0, top: 0, height: UH, width: UW,
          WebkitMaskImage: `url(${staticFile(urun)})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile(urun)})`, maskSize: "100% 100%",
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep * 100 - 18}%, rgba(255,250,235,0.55) ${sweep * 100}%, rgba(255,255,255,0) ${sweep * 100 + 18}%)`,
          mixBlendMode: "screen" }} />
        {(efekt === "lamba" || efekt === "akim") && <svg width={UW} height={UH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{efektSvg}</svg>}
        {etiketEl}
      </div>
    </AbsoluteFill>
  );
};
