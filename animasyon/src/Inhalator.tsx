/**
 * INHALATOR ANIMASYONLARI — 11_inhalator_de (Premium Vital). Konuyu cizen 6 animasyon (promptlar/ANIMASYON_PLANI.md).
 * 10'un ince cizgi kabugu (Panel/Baslik/Buyuk "cizgi": arkasi bos, koyu kontur), surekli hareket.
 *
 *   maskenzaehler  kosan espri: maskeler tek tek duser, sayac n-2 -> n            "6|alt"
 *   rangleiter     bestseller merdiveni 20 -> 1, urunun yeri parlar, 1. basamak "?" "7|alt"
 *   schlauch       cihazdan cikan hortum metre cetveliyle acilir                  "2|1|alt"   (metre|onceki metre|alt)
 *   ausatemstopp   nefes dalgasi: soluk alirken sis akar, verirken kesilir        "alt"
 *   nebelrate      iki damla kolonu ml/dk dolar                                   "0,25|0,4|AD1|AD2"
 *   widerspruch    urun sayfasi karti, ayni sayfada iki deger, aralarinda ≠        "KONU|deger1|deger2|alt"
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sayiOku } from "./dil";
import { Alt, FONT, isilti, kademe, KIRMIZI, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const sayi = (s: string | undefined, v = 0) => { const d = sayiOku(s ?? "").deger; return isNaN(d) ? v : d; };
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const BEYAZ = "rgba(255,255,255,0.92)";
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number }> = ({ t, boy = 16, renk = "#fff", op = 1 }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: boy, letterSpacing: "0.1em",
    color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}</div>);

/* seffaf maske ikonu (yuz maskesi: ust dar, alt genis, ortada baglanti agzi) */
const Maske: React.FC<{ x: number; y: number; s: number; renk: string; op: number; parlak?: boolean }> = ({ x, y, s, renk, op, parlak }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op} style={{ filter: parlak ? parla(renk, 6) : undefined }}>
    <path d="M -14 -26 Q 0 -34 14 -26 L 24 14 Q 0 30 -24 14 Z" fill="rgba(255,255,255,0.08)" stroke={renk} strokeWidth={2.4} />
    <circle cx={0} cy={4} r={7} fill="none" stroke={renk} strokeWidth={2.2} />
    <path d="M -24 6 L -38 0 M 24 6 L 38 0" stroke={renk} strokeWidth={1.6} opacity={0.7} />
  </g>);

/* 1. MASKENZAEHLER */
export const Maskenzaehler: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const n = Math.max(2, Math.round(sayi(parca[0], 2))), eski = n - 2;
  const EN = 560, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const sayac = Math.round(A(26, 44, eski, n));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="MASKENZÄHLER" />
    <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
      <svg width={300} height={150} style={{ overflow: "visible" }}>
        {Array.from({ length: n }, (_, i) => {
          const yeni = i >= eski, t0 = 10 + (i - eski) * 9;
          const dus = yeni ? interpolate(f, [t0, t0 + 12], [-70, 0], kl) : 0;
          const op = yeni ? interpolate(f, [t0, t0 + 6], [0, 1], kl) : 0.42;
          const sal = yeni ? Math.sin((f - t0) / 4) * interpolate(f, [t0 + 10, t0 + 26], [6, 0], kl) : 0;
          return <g key={i} transform={`rotate(${sal} ${36 + (i % 4) * 72} ${40 + Math.floor(i / 4) * 74})`}>
            <Maske x={36 + (i % 4) * 72} y={40 + Math.floor(i / 4) * 74 + dus} s={1.1} renk={yeni ? vurgu() : BEYAZ} op={op} parlak={yeni} /></g>;
        })}
      </svg>
      <div style={{ textAlign: "center" }}>
        <Buyuk t={String(sayac)} boy={96} renk={vurgu()} />
        <Sat t="MASKEN BISHER" boy={15} op={A(30, 40, 0, 1)} />
      </div>
    </div>
    <Alt t={parca[1]} op={A(46, 56, 0, 1)} />
  </Panel></Sar>);
};

/* 2. RANGLEITER — bestseller merdiveni (yatay: 20 solda, 1 sagda) */
export const Rangleiter: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const r = Math.round(sayi(parca[0], 20)), EN = 640, BOY = 285, p = konum(yer, w, h, EN, BOY), BW = 520, OX = 34;
  const BAS = [20, 10, 7, 6, 2, 1], X = (k: number) => OX + (BAS.indexOf(k) / (BAS.length - 1)) * BW;
  const hedef = BAS.includes(r) ? X(r) : OX + BW * (1 - (r - 1) / 19);
  const nokta = A(14, 40, OX, hedef), birAcik = r === 1;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="AMAZON-BESTSELLER · INHALATOREN" />
    <svg width={BW + 2 * OX} height={110} style={{ overflow: "visible" }}>
      {BAS.map((k, i) => { const hx = X(k), yuk = 20 + i * 12, ac = A(4 + i * 3, 12 + i * 3, 0, 1);
        const bu = k === r, kapali = k === 1 && !birAcik;
        return <g key={k} opacity={ac}>
          <rect x={hx - 30} y={96 - yuk} width={60} height={yuk} fill={bu ? "rgba(72,255,168,0.12)" : "none"}
            stroke={bu ? vurgu() : "rgba(255,255,255,0.55)"} strokeWidth={bu ? 2.6 : 1.4} style={{ filter: bu ? parla(vurgu(), 6) : undefined }} />
          <text x={hx} y={92 - yuk} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={kapali ? 22 : 16} fontWeight={700}
            fill={bu ? vurgu() : "#fff"}>{kapali ? "?" : k}</text>
        </g>; })}
      <circle cx={nokta} cy={102} r={7} fill={vurgu()} style={{ filter: parla(vurgu(), 4 + 3 * Math.sin(f / 5)) }} />
      <line x1={OX - 30} x2={OX + BW + 30} y1={102} y2={102} stroke="rgba(255,255,255,0.4)" />
    </svg>
    <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 6, opacity: A(40, 48, 0, 1) }}>
      <Buyuk t={`PLATZ ${r}`} boy={46} renk={vurgu()} />
      {!birAcik && <Sat t="PLATZ 1 · NOCH ZU" boy={15} renk="rgba(255,255,255,0.75)" />}
    </div>
    <Alt t={parca[1]} op={A(52, 62, 0, 1)} />
  </Panel></Sar>);
};

/* 3. SCHLAUCH — hortum metre cetveliyle */
export const Schlauch: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const m = sayi(parca[0], 1), once = sayi(parca[1], m), EN = 620, BOY = 275, p = konum(yer, w, h, EN, BOY);
  const CX = 80, MW = 230, uz = A(12, 42, 0, m * MW), dalga = (x: number) => 52 + Math.sin(x / 26 + f / 9) * 6;
  const yol = Array.from({ length: Math.max(2, Math.ceil(uz / 6)) }, (_, i) => { const x = Math.min(uz, i * 6); return `${i ? "L" : "M"} ${CX + x} ${dalga(x)}`; }).join(" ");
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="LUFTSCHLAUCH" />
    <svg width={580} height={110} style={{ overflow: "visible" }}>
      <rect x={10} y={28} width={60} height={46} rx={10} fill="none" stroke={BEYAZ} strokeWidth={2} />
      <path d="M 22 40 h 36 M 22 50 h 36 M 22 60 h 36" stroke="rgba(255,255,255,0.5)" strokeWidth={1.4} />
      {once < m && <path d={`M ${CX} 52 h ${once * MW}`} stroke="rgba(255,255,255,0.35)" strokeWidth={5} strokeDasharray="6 6" />}
      <path d={yol} fill="none" stroke={vurgu()} strokeWidth={5} strokeLinecap="round" style={{ filter: parla(vurgu(), 5) }} />
      <line x1={CX} x2={CX + 2 * MW} y1={92} y2={92} stroke="rgba(255,255,255,0.55)" />
      {[0, 0.5, 1, 1.5, 2].map(v => <g key={v}><line x1={CX + v * MW} x2={CX + v * MW} y1={v % 1 ? 88 : 84} y2={96} stroke="#fff" opacity={0.75} />
        {v % 1 === 0 && <text x={CX + v * MW} y={110} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={13} fill="rgba(255,255,255,0.85)">{v} m</text>}</g>)}
    </svg>
    <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 6, opacity: A(42, 50, 0, 1) }}>
      <Buyuk t={`${String(m).replace(".", ",")} METER`} boy={44} renk={vurgu()} />
      {once < m && <Sat t={`STATT ${String(once).replace(".", ",")} M · DOPPELT`} boy={15} />}
    </div>
    <Alt t={parca[2]} op={A(52, 62, 0, 1)} />
  </Panel></Sar>);
};

/* 4. AUSATEMSTOPP — nefes dalgasi, sis yalniz soluk alirken */
export const Ausatemstopp: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 620, BOY = 290, p = konum(yer, w, h, EN, BOY), BW = 560, PER = 60;
  const faz = ((f - 10) % PER + PER) % PER, ein = faz < PER / 2;           // ilk yari: einatmen
  const kalem = A(8, 30, 0, BW);
  const dalga = Array.from({ length: 141 }, (_, i) => { const x = (i / 140) * BW; const y = 50 - Math.sin(((x / BW) * 2 * Math.PI * 2) - f / 9.5) * 26;
    return `${i ? "L" : "M"} ${x} ${y}`; }).join(" ");
  const sis = Array.from({ length: 14 }, (_, i) => { const t = ((f * 1.6 + i * 23) % 120) / 120;
    return { x: 40 + t * 180, y: 140 + Math.sin(i * 1.7 + f / 8) * 10 - t * 8, r: 4 + t * 10, o: (1 - t) * 0.6 }; });
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="ATEMGESTEUERT · LAUT SEITE" />
    <svg width={BW} height={170} style={{ overflow: "visible" }}>
      <defs><clipPath id="ausKalem"><rect x={0} y={0} width={kalem} height={110} /></clipPath></defs>
      <path d={dalga} fill="none" stroke={BEYAZ} strokeWidth={2.4} clipPath="url(#ausKalem)" />
      <text x={0} y={12} fontFamily="Archivo, Arial" fontSize={13} letterSpacing="2" fill="rgba(255,255,255,0.75)">EINATMEN ↑</text>
      <text x={0} y={104} fontFamily="Archivo, Arial" fontSize={13} letterSpacing="2" fill="rgba(255,255,255,0.75)">AUSATMEN ↓</text>
      <rect x={4} y={128} width={30} height={26} rx={6} fill="none" stroke={BEYAZ} strokeWidth={2} />
      {ein && f > 14 && sis.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="rgba(255,255,255,0.9)" opacity={s.o} style={{ filter: "blur(2px)" }} />)}
      <g opacity={A(14, 20, 0, 1)}>
        <text x={260} y={150} fontFamily="Archivo, Arial" fontSize={30} fontWeight={800} letterSpacing="3"
          fill={ein ? vurgu() : KIRMIZI} style={{ filter: parla(ein ? vurgu() : KIRMIZI, 5) }}>{ein ? "NEBEL AN" : "PAUSE"}</text>
      </g>
    </svg>
    <Alt t={parca[0]} op={A(40, 50, 0, 1)} />
  </Panel></Sar>);
};

/* 5. NEBELRATE — iki kolon ml/dk */
export const Nebelrate: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const a = sayi(parca[0], 0.25), b = sayi(parca[1], 0.4), MAX = Math.max(a, b) * 1.15;
  const EN = 520, BOY = 300, p = konum(yer, w, h, EN, BOY), KH = 170;
  const kolon = (v: number, ad: string, i: number, ana: boolean) => {
    const dol = A(12 + i * 6, 44 + i * 6, 0, v), hy = (dol / MAX) * KH, r = ana ? vurgu() : BEYAZ, x = 40 + i * 190;
    return <g key={i}>
      <rect x={x} y={10} width={90} height={KH} rx={8} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={1.6} />
      <rect x={x + 3} y={10 + KH - hy} width={84} height={Math.max(0, hy - 3)} rx={6} fill={r} opacity={0.75} style={{ filter: parla(r, 6) }} />
      {[0, 1, 2].map(d => { const t = ((f + d * 14 + i * 7) % 42) / 42;
        return <circle key={d} cx={x + 45 + (d - 1) * 18} cy={14 + t * Math.max(0, KH - hy - 4)} r={4} fill={r} opacity={(1 - t) * A(10, 16, 0, 1)} />; })}
      <text x={x + 45} y={KH + 34} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={26} fontWeight={800} fill={r}>{dol.toFixed(2).replace(".", ",")}</text>
      <text x={x + 45} y={KH + 56} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={14} letterSpacing="2" fill="#fff">{ad}</text>
    </g>; };
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="VERNEBELUNG · ML PRO MINUTE" />
    <svg width={460} height={KH + 64} style={{ overflow: "visible" }}>
      {kolon(a, parca[2] || "A", 0, true)}{kolon(b, parca[3] || "B", 1, false)}
    </svg>
  </Panel></Sar>);
};

/* 6. WIDERSPRUCH — urun sayfasi, iki deger */
export const Widerspruch: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 600, BOY = 270, p = konum(yer, w, h, EN, BOY), konu = parca[0] || "ANGABE";
  const isle = (t0: number) => A(t0, t0 + 10, 0, 1);
  const satir = (y: number, deger: string, t0: number) => <g>
    <rect x={20} y={y - 20} width={isle(t0) * 400} height={30} fill="rgba(72,255,168,0.22)" />
    <text x={30} y={y} fontFamily="Archivo, Arial" fontSize={15} letterSpacing="1" fill="rgba(255,255,255,0.8)">{konu}:</text>
    <text x={170} y={y} fontFamily="Archivo, Arial" fontSize={22} fontWeight={800} fill="#fff">{deger}</text>
  </g>;
  const tit = f > 40 ? Math.sin(f / 2.2) * 2 : 0;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="EINE SEITE · ZWEI ANGABEN" />
    <svg width={560} height={160} style={{ overflow: "visible" }}>
      <rect x={6} y={4} width={440} height={150} rx={6} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={1.6} />
      {[26, 112, 138].map(y => <line key={y} x1={24} x2={24 + (y === 26 ? 180 : 300)} y1={y} y2={y} stroke="rgba(255,255,255,0.22)" strokeWidth={6} strokeLinecap="round" />)}
      {satir(62, parca[1] || "?", 12)}
      {satir(96, parca[2] || "?", 26)}
      <text x={490} y={92} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={70} fontWeight={900} fill={KIRMIZI}
        opacity={A(36, 42, 0, 1)} transform={`translate(${tit} 0)`} style={{ filter: parla(KIRMIZI, 6) }}>≠</text>
    </svg>
    <Alt t={parca[3]} op={A(46, 56, 0, 1)} />
  </Panel></Sar>);
};

export const INHALATOR_TURLER = ["maskenzaehler", "rangleiter", "schlauch", "ausatemstopp", "nebelrate", "widerspruch"];

export const inhalatorAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { maskenzaehler: Maskenzaehler, rangleiter: Rangleiter, schlauch: Schlauch,
    ausatemstopp: Ausatemstopp, nebelrate: Nebelrate, widerspruch: Widerspruch };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME — alti animasyon arka arkaya */
import { AbsoluteFill } from "remotion";
import { temaAyarla } from "./tema";
export const InhalatorDeneme: React.FC = () => {
  temaAyarla("vital");
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["maskenzaehler", ["6", "WIR WUNDERN UNS ÜBER NICHTS MEHR"]],
    ["rangleiter", ["7", "ÜBER 1.000 STÜCK IM LETZTEN MONAT"]],
    ["schlauch", ["2", "1", "DOPPELT SO LANG WIE BEIM OMRON"]],
    ["ausatemstopp", ["PAUSIERT BEIM AUSATMEN · LAUT SEITE"]],
    ["nebelrate", ["0,25", "0,4", "SANFT", "STARK"]],
    ["widerspruch", ["GEWICHT", "1,05 kg", "1,36 kg", "EINE SEITE, ZWEI ANGABEN"]],
  ];
  const S = 110, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "linear-gradient(135deg,#2a2f33,#55606a)" }}>
    {inhalatorAnimasyon(L[i][0], "d", { x: 5, y: 18 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
