/**
 * BAD ANIMASYONLARI — 13_badheizkoerper_de (Premium Auslese). Tez: "Nur Handtuch oder ganzes Bad? 100 W pro m²".
 * 08/10'un ince cizgi kabugu (Panel/Baslik/Buyuk), surekli hareket; cizgi film yok.
 *
 *   wattflaeche   banyo ustten plan, m² karolari; W/100 kadar karo sicak yanar, kalani soguk   "300|3|6|alt"   (watt|isinan m²|banyo m²|alt)
 *   bohrliste     BOHR-LISTE: 5 urun satiri, BOHREN / OHNE (/ FACHKRAFT n>=4); n. satir yeni eklenir   "3|alt"
 *   stromuhr      elektrik sayaci: W × h = kWh, ibre doner, rakam sayar                         "500|2|1|alt"
 *   wandlast      duvar kesiti, dubel + vida, radyator asili, kg yuku; agirlasinca kirmizi           "24,6|alt"
 *   badzonen      banyo kesiti, dus/kuvet cevresi koruma bolgeleri 0-1-2, su damlalari; IP rozeti     "IPX5|alt"  ("?" = bilgi yok)
 *   massrechnung  zemin dikdortgeni, metre acilir: L × B = m² × 100 = W                              "2,5|2,4|6|600"
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sayiOku, sayiYaz } from "./dil";
import { Alt, FONT, isilti, kademe, KIRMIZI, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";
import { Oda3D } from "./Oda3D";

const YESIL = "rgba(80,220,140,0.98)";
const SICAK = "rgba(255,150,60,0.95)";
const SOGUK = "rgba(120,190,255,0.55)";
const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const sayi = (s: string | undefined, v = 0) => { const d = sayiOku(s ?? "").deger; return isNaN(d) ? v : d; };
const virgul = (x: number, ond = 0) => x.toFixed(ond).replace(".", ",");
const kisa = (x: number) => (Math.abs(x - Math.round(x)) < 0.05 ? sayiYaz(Math.round(x)) : virgul(x, 1));
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number }> = ({ t, boy = 16, renk = "#fff", op = 1 }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: boy, letterSpacing: "0.1em",
    color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}</div>);
const TX = { fontFamily: "Archivo, Arial", fill: "#fff" } as const;

/* 1. WATTFLAECHE — W ÷ 100 = m² */
export const Wattflaeche: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const watt = sayi(parca[0], 300), isinan = sayi(parca[1], watt / 100), oda = Math.max(1, sayi(parca[2], 6));
  const EN = 640, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const n = Math.ceil(oda), kolon = n <= 4 ? n : Math.ceil(n / 2), satir = Math.ceil(n / kolon), K = Math.min(64, 250 / kolon);
  const dolu = A(16, 50, 0, Math.min(isinan, oda));
  const tamam = isinan >= oda - 0.01;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`${sayiYaz(watt)} W · 100 W PRO m²`} />
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={kolon * K + 8} height={satir * K + 8} style={{ overflow: "visible" }}>
        <rect x={0} y={0} width={kolon * K + 8} height={satir * K + 8} rx={6} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={2} />
        {Array.from({ length: n }, (_, i) => {
          const c = Math.max(0, Math.min(1, dolu - i)), x = 4 + (i % kolon) * K, y = 4 + Math.floor(i / kolon) * K;
          const kismi = i + 1 > oda ? oda - i : 1;   // son karo kismi olabilir
          return <g key={i}>
            <rect x={x + 2} y={y + 2} width={(K - 4) * kismi} height={K - 4} rx={4} fill="none" stroke={SOGUK} strokeWidth={1.5} />
            <rect x={x + 2} y={y + 2} width={(K - 4) * kismi * c} height={K - 4} rx={4} fill={SICAK} opacity={0.75 + 0.15 * Math.sin(f / 8 + i)}
              style={{ filter: parla(SICAK, 6) }} />
          </g>; })}
      </svg>
      <div>
        <div style={{ opacity: A(10, 18, 0, 1) }}><Sat t={`${sayiYaz(watt)} W ÷ 100`} boy={18} /></div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, opacity: A(18, 26, 0, 1) }}>
          <Buyuk t={`${kisa(dolu)} m²`} boy={52} renk={SICAK} />
        </div>
        <div style={{ opacity: A(52, 60, 0, 1) }}>
          <Sat t={tamam ? `GANZES BAD · ${kisa(oda)} m²` : `VON ${kisa(oda)} m² BAD`} boy={17} renk={tamam ? YESIL : "rgba(255,255,255,0.85)"} />
        </div>
      </div>
    </div>
    <Alt t={parca[3]} op={A(60, 70, 0, 1)} />
  </Panel></Sar>);
};

/* 2. BOHR-LISTE */
const BOHR: [string, boolean, boolean][] = [   // ad, bohren?, fachkraft?
  ["EMKE", true, false], ["CREATE", false, false], ["CECOTEC", true, false], ["SAFIELINA", true, true], ["ANAPONT", true, false]];
export const Bohrliste: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const n = Math.max(1, Math.min(5, Math.round(sayi(parca[0], 1)))), fach = n >= 4;
  const EN = fach ? 620 : 520, BOY = 110 + n * 30 + (n === 5 ? 36 : 0), p = konum(yer, w, h, EN, BOY);
  const kol = fach ? ["BOHREN", "OHNE", "FACHKRAFT"] : ["BOHREN", "OHNE"];
  const KX = [170, 290, 410];
  const yeni = n - 1, t0 = 14;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="BOHR-LISTE" />
    <svg width={EN - 60} height={n * 30 + 30} style={{ overflow: "visible" }}>
      {kol.map((k, i) => { const ek = i === 2 && n === 4; const o = ek ? A(t0, t0 + 10, 0, 1) : A(4, 10, 0, 1);
        return <text key={k} x={KX[i]} y={16} textAnchor="middle" {...TX} fontSize={14} letterSpacing="2" opacity={o}
          fill={ek ? vurgu() : "rgba(255,255,255,0.8)"}>{k}</text>; })}
      <line x1={0} x2={EN - 60} y1={24} y2={24} stroke="rgba(255,255,255,0.35)" />
      {BOHR.slice(0, n).map(([ad, bohr, fk], r) => {
        const y = 48 + r * 30, isYeni = r === yeni, o = isYeni ? A(t0, t0 + 8, 0, 1) : A(6 + r * 2, 12 + r * 2, 0, 1);
        const tik = isYeni ? A(t0 + 10, t0 + 18, 0, 1) : 1;
        const isaretler: number[] = [bohr ? 0 : 1, ...(fach && fk ? [2] : [])];
        return <g key={ad} opacity={o}>
          <text x={0} y={y + 5} {...TX} fontSize={17} letterSpacing="1.5" fill={isYeni ? vurgu() : "#fff"}>{ad}</text>
          {isaretler.map(c => { const renk = c === 1 ? YESIL : c === 2 ? KIRMIZI : vurgu();
            return <g key={c} transform={`translate(${KX[c]} ${y}) scale(${interpolate(tik, [0, 1], [1.6, 1])})`} opacity={tik}>
              <circle r={11} fill="none" stroke={renk} strokeWidth={2} style={{ filter: isYeni ? parla(renk, 4 + 3 * Math.sin(f / 6)) : undefined }} />
              <path d="M -5 0 L -1 4 L 6 -5" fill="none" stroke={renk} strokeWidth={2.5} strokeLinecap="round" />
            </g>; })}
        </g>; })}
    </svg>
    {n === 5 && <div style={{ display: "flex", gap: 22, opacity: A(t0 + 22, t0 + 30, 0, 1) }}>
      <Buyuk t="4× BOHREN" boy={26} renk={vurgu()} /><Buyuk t="1× OHNE" boy={26} renk={YESIL} /><Buyuk t="1× FACHKRAFT" boy={26} renk={KIRMIZI} />
    </div>}
    <Alt t={parca[1]} op={A(t0 + 24, t0 + 34, 0, 1)} />
  </Panel></Sar>);
};

/* 3. STROMUHR — W × h = kWh */
export const Stromuhr: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const watt = sayi(parca[0], 500), saat = sayi(parca[1], 2), kwh = sayi(parca[2], watt * saat / 1000);
  const EN = 600, BOY = 270, p = konum(yer, w, h, EN, BOY);
  const ilerle = A(14, 54, 0, 1), simdi = kwh * ilerle, aci = -120 + 240 * ilerle;
  const ond = kwh < 1 || Math.abs(kwh - Math.round(kwh)) > 0.01 ? 1 : 0;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="STROMVERBRAUCH · HÖCHSTENS" />
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width={170} height={150} style={{ overflow: "visible" }}>
        <circle cx={85} cy={85} r={70} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
        {Array.from({ length: 13 }, (_, i) => { const a = (-120 + i * 20 - 90) * Math.PI / 180;
          return <line key={i} x1={85 + Math.cos(a) * 60} y1={85 + Math.sin(a) * 60} x2={85 + Math.cos(a) * 68} y2={85 + Math.sin(a) * 68}
            stroke="#fff" opacity={0.7} strokeWidth={i % 3 === 0 ? 2.5 : 1} />; })}
        <g transform={`rotate(${aci} 85 85)`}>
          <line x1={85} y1={85} x2={85} y2={28} stroke={vurgu()} strokeWidth={3.5} strokeLinecap="round" style={{ filter: parla(vurgu(), 5) }} />
        </g>
        <circle cx={85} cy={85} r={6} fill={vurgu()} />
        <text x={85} y={128} textAnchor="middle" {...TX} fontSize={13} letterSpacing="2" fill="rgba(255,255,255,0.75)">kWh</text>
      </svg>
      <div>
        <div style={{ opacity: A(6, 14, 0, 1) }}><Sat t={`${sayiYaz(watt)} W × ${kisa(saat)} h`} boy={22} /></div>
        <div style={{ opacity: A(14, 22, 0, 1) }}><Buyuk t={`${virgul(simdi, ond)} kWh`} boy={54} renk={vurgu()} /></div>
      </div>
    </div>
    <Alt t={parca[3]} op={A(56, 66, 0, 1)} />
  </Panel></Sar>);
};

/* 4. WANDLAST — kg an der Wand */
export const Wandlast: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const kg = sayi(parca[0], 16);
  const EN = 600, BOY = 280, p = konum(yer, w, h, EN, BOY);
  const yuk = A(14, 44, 0, kg), renk = yuk > 20 ? KIRMIZI : yuk > 10 ? vurgu() : YESIL;
  const sark = A(14, 44, 0, Math.min(10, kg / 2.5));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="LAST AN DER WAND" />
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={220} height={180} style={{ overflow: "visible" }}>
        {/* duvar kesiti */}
        <rect x={0} y={0} width={60} height={180} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.55)" strokeWidth={1.5} />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={0} y1={i * 22} x2={60} y2={i * 22 + 18} stroke="rgba(255,255,255,0.18)" />)}
        {/* dubel + vida */}
        {[45, 135].map((y, i) => <g key={i}>
          <rect x={20} y={y - 7} width={44} height={14} rx={3} fill="none" stroke={renk} strokeWidth={2} style={{ filter: parla(renk, 4) }} />
          <line x1={14} y1={y} x2={92} y2={y + sark * 0.3} stroke="#fff" strokeWidth={3} />
        </g>)}
        {/* radyator */}
        <g transform={`translate(0 ${sark})`}>
          <rect x={92} y={20} width={14} height={150} rx={4} fill="none" stroke="#fff" strokeWidth={2} />
          {Array.from({ length: 7 }, (_, i) => <line key={i} x1={106} x2={190} y1={34 + i * 19} y2={34 + i * 19} stroke="rgba(255,255,255,0.8)" strokeWidth={4} strokeLinecap="round" />)}
        </g>
        {/* yuk oku */}
        <g opacity={A(14, 20, 0, 1)}>
          <line x1={205} y1={60} x2={205} y2={60 + 40 + sark * 4} stroke={renk} strokeWidth={3} />
          <path d={`M 197 ${92 + sark * 4} L 205 ${106 + sark * 4} L 213 ${92 + sark * 4}`} fill={renk} />
        </g>
      </svg>
      <div>
        <Buyuk t={`${virgul(yuk, kg % 1 ? 1 : 0)} kg`} boy={56} renk={renk} />
        <div style={{ opacity: A(44, 52, 0, 1) }}><Sat t={kg > 20 ? "SCHWERSTES GERÄT HIER" : kg > 10 ? "NUR MIT ORDENTLICHEN DÜBELN" : "LEICHT"} boy={16} renk={renk} /></div>
      </div>
    </div>
    <Alt t={parca[1]} op={A(54, 64, 0, 1)} />
  </Panel></Sar>);
};

/* 5. BADZONEN — Schutzbereiche */
export const Badzonen: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ip = (parca[0] || "?").toUpperCase(), bilinmez = ip.includes("?");
  const d = (ip.match(/(\d)\s*$/) || [])[1];
  const zon = bilinmez ? -1 : d && Number(d) >= 5 ? 1 : 2;   // IPX5 -> Bereich 1, IPX4/IP44/IP24 -> Bereich 2
  const EN = 620, BOY = 280, p = konum(yer, w, h, EN, BOY);
  const ZX = [0, 70, 140, 280];   // bolge sinirlari (px): 0 = dus ici, 1, 2
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="SCHUTZBEREICHE IM BAD · 0 · 1 · 2" />
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width={290} height={170} style={{ overflow: "visible" }}>
        {[0, 1, 2].map(z => { const on = z === zon; const r = on ? (z === 1 ? YESIL : vurgu()) : "rgba(255,255,255,0.35)";
          return <g key={z} opacity={A(4 + z * 4, 12 + z * 4, 0, 1)}>
            <rect x={ZX[z]} y={10} width={ZX[z + 1] - ZX[z]} height={150} fill={on ? r : "rgba(255,255,255,0.04)"} opacity={on ? 0.22 + 0.08 * Math.sin(f / 7) : 1} />
            <rect x={ZX[z]} y={10} width={ZX[z + 1] - ZX[z]} height={150} fill="none" stroke={r} strokeWidth={on ? 2.5 : 1} strokeDasharray={on ? undefined : "4 4"} />
            <text x={(ZX[z] + ZX[z + 1]) / 2} y={152} textAnchor="middle" {...TX} fontSize={on ? 22 : 18} fill={r}>{z}</text>
          </g>; })}
        {/* dus basligi + damlalar */}
        <path d="M 20 24 L 50 24 L 50 32" fill="none" stroke="#fff" strokeWidth={2} />
        {Array.from({ length: 10 }, (_, i) => { const y = 40 + ((f * 3 + i * 23) % 100); const x = 26 + (i % 5) * 8 + (i > 4 ? 30 : 0) * ((y - 40) / 100);
          return <line key={i} x1={x} y1={y} x2={x} y2={y + 6} stroke={SOGUK} strokeWidth={2} opacity={0.8} />; })}
        {/* cihaz */}
        {zon >= 0 && <g transform={`translate(${(ZX[zon] + ZX[zon + 1]) / 2 - 14} 50)`} opacity={A(20, 28, 0, 1)}>
          <rect x={0} y={0} width={28} height={60} rx={3} fill="none" stroke="#fff" strokeWidth={2} />
          {[12, 24, 36, 48].map(y => <line key={y} x1={4} x2={24} y1={y} y2={y} stroke="#fff" strokeWidth={3} />)}
        </g>}
      </svg>
      <div>
        <Buyuk t={bilinmez ? "IP: ?" : ip} boy={54} renk={bilinmez ? "rgba(255,255,255,0.8)" : zon === 1 ? YESIL : vurgu()} />
        <div style={{ opacity: A(26, 34, 0, 1) }}><Sat t={bilinmez ? "KEINE ANGABE · ABSTAND HALTEN" : zon === 1 ? "AUCH NÄHER AN DER DUSCHE" : "SPRITZWASSER · BEREICH 2"} boy={16} /></div>
      </div>
    </div>
    <Alt t={parca[1]} op={A(40, 50, 0, 1)} />
  </Panel></Sar>);
};

/* 6. MASSRECHNUNG — L × B = m² × 100 = W */
export const Massrechnung: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const L = sayi(parca[0], 2.5), B = sayi(parca[1], 2.4), m2 = sayi(parca[2], L * B), W = sayi(parca[3], m2 * 100);
  const EN = 640, BOY = 290, p = konum(yer, w, h, EN, BOY), S = 72;   // 1 m = 72 px
  const lx = A(10, 28, 0, L), by = A(30, 46, 0, B), alan = A(48, 58, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="DEIN BAD · ZOLLSTOCK" />
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={L * S + 20} height={B * S + 40} style={{ overflow: "visible" }}>
        <rect x={10} y={10} width={L * S} height={B * S} fill={SICAK} opacity={0.25 * alan} stroke="rgba(255,255,255,0.4)" strokeDasharray="5 5" />
        {/* metre: sari zigzag segmentler */}
        <line x1={10} y1={B * S + 22} x2={10 + lx * S} y2={B * S + 22} stroke="rgba(250,210,60,0.98)" strokeWidth={8} strokeDasharray="14 3" />
        <text x={10 + (lx * S) / 2} y={B * S + 40} textAnchor="middle" {...TX} fontSize={15}>{virgul(lx, 1)} m</text>
        <line x1={L * S + 18} y1={10} x2={L * S + 18} y2={10 + by * S} stroke="rgba(250,210,60,0.98)" strokeWidth={8} strokeDasharray="14 3" opacity={A(30, 32, 0, 1)} />
        <text x={L * S + 30} y={14 + (by * S) / 2} {...TX} fontSize={15} opacity={A(30, 34, 0, 1)}>{virgul(by, 1)} m</text>
        <text x={10 + (L * S) / 2} y={14 + (B * S) / 2} textAnchor="middle" {...TX} fontSize={30} fill={SICAK} opacity={alan}>{kisa(m2)} m²</text>
      </svg>
      <div>
        <div style={{ opacity: A(48, 56, 0, 1) }}><Sat t={`${virgul(L, 1)} × ${virgul(B, 1)} = ${kisa(m2)} m²`} boy={20} /></div>
        <div style={{ opacity: A(60, 68, 0, 1) }}><Sat t={`${kisa(m2)} m² × 100`} boy={20} /></div>
        <div style={{ opacity: A(66, 74, 0, 1) }}><Buyuk t={`${sayiYaz(W)} W`} boy={56} renk={vurgu()} /></div>
      </div>
    </div>
  </Panel></Sar>);
};

export const badAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { wattflaeche: Wattflaeche, bohrliste: Bohrliste, stromuhr: Stromuhr,
    wandlast: Wandlast, badzonen: Badzonen, massrechnung: Massrechnung };
  // 3B ODA ISINMA HARITASI (2026-12-02, kullanici onayladi): tam ekran 3B sahne, "watt|isinan m²|oda m²|etiket"
  if (tip === "oda3d") {
    const w = sayi(parca[0], 600);
    return <Oda3D key={key} watt={w} isinan={sayi(parca[1], w / 100)} oda={sayi(parca[2], 6)} etiket={parca[3]} bas={bas} sure={sure} />;
  }
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME — alti animasyon arka arkaya */
import { AbsoluteFill, Img, staticFile } from "remotion";
import { temaAyarla } from "./tema";
export const BadDeneme: React.FC = () => {
  temaAyarla("sari");
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["wattflaeche", ["300", "3", "6", "CA. 3 M² LAUT SEITE"]],
    ["bohrliste", ["4", "SAFIELINA: FACHKRAFT EMPFOHLEN"]],
    ["stromuhr", ["500", "2", "1", "HÖCHSTENS 1 KWH"]],
    ["wandlast", ["24,6", "TRAGFÄHIGE WAND NÖTIG"]],
    ["badzonen", ["IP44", "SPRITZWASSER VON ALLEN SEITEN"]],
    ["massrechnung", ["2,5", "2,4", "6", "600"]],
    ["bohrliste", ["5", "4× BOHREN · 1× OHNE · 1× FACHKRAFT"]],
  ];
  const S = 110, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <Img src={staticFile("arkaB.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    {badAnimasyon(L[i][0], "d", { x: 4, y: 16 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
