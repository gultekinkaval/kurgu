/**
 * STREU ANIMASYONLARI — 19_klumpstreu_de (Premium Pfote, kedi kumu). Plan: video/19_.../promptlar/ANIMASYON_PLANI.md
 * Waage kabugu (Panel/Baslik/Buyuk "cizgi": arkasi bos, koyu kontur), surekli hareket. Renk: tema "pfote" (turuncu).
 *
 *   streuuhr      misafire geri sayim: kapi + azalan halka, dakika sayarak iner; 0 = zil       "DAKIKA|ESKI|ALT"
 *   streuklumpen  damla -> taneler topaklanir -> kurek kaldirir; kirilir ya da tutar          "bricht|haelt|flach  |ETIKET|ALT"
 *   streustaub    torbadan dokulen kum, yukselen toz + gosterge (tek ya da iki gosterge)      "0.55|ETIKET|ALT"  /  "KAUM:0.2;SEHR:0.8|ETIKET|ALT"
 *   streugeruch   kum kabindan hedefe koku dalgalari; "weg" modunda halka dalgalari yutar     "KAYNAK|HEDEF|ALT|weg"
 *   streusack     torba dolar, litre ve kilo ayri sayar, "≈" baglar                            "LITRE|KILO|ALT"
 *   streuschicht  kesit: ince katman dibe yapisir (✗), kalin katmanda ustte topak (✓)          "INCE|KALIN|ALT"
 *   streukatzen   tek kaba 1..N kedi gelir, yuk cubugu dolar                                   "SAYI|ALT"
 *   streupfoten   pati izleri taneleri salona tasir; "mit" modunda paspasta biter              "ohne|mit|ETIKET|ALT"
 *   streukipp     kap yana yatar, topaklar uste kayar, kurek kirmadan alir                     "ETIKET|ALT"
 *   streuwahl     kedi kuma yaklasir, "?" -> ✓ / ✗                                             "ANNAHME(0..1)|ETIKET|ALT"
 *   streurang     Amazon siralamasi merdiveni (3·6·7·17·26), bu urunun basamagi yanar          "PLATZ|ALT"
 */
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, isilti, kademe, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";

const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const KIRMIZI = "rgba(255,92,80,0.98)";
const YESIL = "rgba(140,235,160,0.98)";
const SOLUK = "rgba(255,255,255,0.6)";
const GUMUS = "rgba(226,230,236,0.98)";
const TX = { fontFamily: "Archivo, Arial", fill: "#fff" } as const;
const sayi = (s: string) => { const v = parseFloat((s || "").replace(/\./g, "").replace(",", ".")); return isNaN(v) ? 0 : v; };
const bicim = (v: number, ornek: string) => {
  const ond = (ornek.split(",")[1] || "").length;
  const t = v.toFixed(ond).split(".");
  return t[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (t[1] ? "," + t[1] : "");
};
const oran = (s: string) => { const v = parseFloat((s || "").replace(",", ".")); return isNaN(v) ? 0 : Math.max(0, Math.min(1, v)); };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const AltYazi: React.FC<{ t: string; A: (p: number, q: number, c: number, d: number) => number; t0?: number; renk?: string; boy?: number }> =
  ({ t, A, t0 = 46, renk, boy = 38 }) => t ? (
  <div style={{ opacity: A(t0, t0 + 10, 0, 1), transform: `translateY(${(1 - A(t0, t0 + 10, 0, 1)) * 8}px)`, marginTop: 12 }}>
    <Buyuk t={t} renk={renk ?? vurgu()} boy={Math.min(boy, Math.floor(760 / Math.max(1, t.length)))} />
  </div>) : null;

/* --- simgeler --- */
const Kap: React.FC<{ x: number; y: number; s: number; renk: string; kum?: string; dolu?: number }> = ({ x, y, s, renk, kum, dolu = 0.55 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-s} ${-s * 0.42} L ${s} ${-s * 0.42} L ${s * 0.84} ${s * 0.42} L ${-s * 0.84} ${s * 0.42} Z`}
      fill="rgba(255,255,255,0.04)" stroke={renk} strokeWidth={2.6} strokeLinejoin="round" />
    {kum && <path d={`M ${-s * 0.94} ${s * 0.42 - s * 0.84 * dolu} L ${s * 0.94} ${s * 0.42 - s * 0.84 * dolu} L ${s * 0.84} ${s * 0.42} L ${-s * 0.84} ${s * 0.42} Z`}
      fill={kum} opacity={0.35} />}
  </g>
);
const KediKafa: React.FC<{ x: number; y: number; s: number; renk: string; op?: number }> = ({ x, y, s, renk, op = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={op}>
    <path d={`M ${-s} ${s * 0.15} L ${-s * 0.85} ${-s} L ${-s * 0.35} ${-s * 0.55} Q 0 ${-s * 0.7} ${s * 0.35} ${-s * 0.55} L ${s * 0.85} ${-s} L ${s} ${s * 0.15}
      Q ${s} ${s * 0.85} 0 ${s * 0.85} Q ${-s} ${s * 0.85} ${-s} ${s * 0.15} Z`} fill="rgba(255,255,255,0.04)" stroke={renk} strokeWidth={2.4} strokeLinejoin="round" />
    <circle cx={-s * 0.38} cy={0} r={s * 0.11} fill={renk} /><circle cx={s * 0.38} cy={0} r={s * 0.11} fill={renk} />
    <path d={`M ${-s * 0.1} ${s * 0.3} L ${s * 0.1} ${s * 0.3} L 0 ${s * 0.42} Z`} fill={renk} />
  </g>
);
const Pati: React.FC<{ x: number; y: number; s: number; renk: string; op?: number; aci?: number }> = ({ x, y, s, renk, op = 1, aci = 90 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci})`} opacity={op} fill={renk}>
    <ellipse cx={0} cy={s * 0.25} rx={s * 0.42} ry={s * 0.34} />
    {[-0.45, -0.16, 0.16, 0.45].map((a, i) => <ellipse key={i} cx={a * s} cy={-s * 0.32 - (i === 1 || i === 2 ? s * 0.12 : 0)} rx={s * 0.15} ry={s * 0.19} />)}
  </g>
);
const Tik: React.FC<{ x: number; y: number; p: number; renk?: string; s?: number }> = ({ x, y, p, renk = YESIL, s = 1 }) => (
  <path d={`M ${x - 14 * s} ${y} L ${x - 4 * s} ${y + 10 * s} L ${x + 16 * s} ${y - 12 * s}`} fill="none" stroke={renk} strokeWidth={5} strokeLinecap="round"
    strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - p)} style={{ filter: parla(renk, 4) }} />
);
const Carpi: React.FC<{ x: number; y: number; p: number; s?: number }> = ({ x, y, p, s = 1 }) => (
  <g stroke={KIRMIZI} strokeWidth={5} strokeLinecap="round" style={{ filter: parla(KIRMIZI, 4) }} opacity={p}>
    <line x1={x - 12 * s} y1={y - 12 * s} x2={x - 12 * s + 24 * s * p} y2={y - 12 * s + 24 * s * p} />
    <line x1={x + 12 * s} y1={y - 12 * s} x2={x + 12 * s - 24 * s * p} y2={y - 12 * s + 24 * s * p} />
  </g>
);

/* 1. STREUUHR — misafire geri sayim */
export const StreuUhr: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const hedef = sayi(parca[0]), eski = parca[1] ? sayi(parca[1]) : Math.min(60, hedef + 10), alt = parca[2] || "";
  const EN = 560, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const ak = A(10, 42, 0, 1);
  const dk = Math.round(eski + (hedef - eski) * ak);
  const R = 66, C = 2 * Math.PI * R, oran = Math.max(0, Math.min(1, dk / 60));
  const zil = hedef === 0 && ak >= 1;
  const titre = zil ? Math.sin(f * 1.6) * 6 : 0;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="BIS ES KLINGELT" />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      {/* kapi */}
      <g transform={`translate(70 86) rotate(${titre})`}>
        <rect x={-34} y={-70} width={68} height={140} rx={6} fill="rgba(255,255,255,0.04)" stroke={GUMUS} strokeWidth={2.6} />
        <circle cx={20} cy={4} r={5} fill={V} style={{ filter: parla(V, 5) }} />
        {zil && [0, 1, 2].map(k => <path key={k} d={`M ${44 + k * 12} -40 q 10 ${-8 - k * 4} 0 ${-20 - k * 6}`} fill="none" stroke={V} strokeWidth={3}
          opacity={0.5 + 0.5 * Math.sin(f / 2 + k)} />)}
      </g>
      {/* halka saat */}
      <g transform="translate(250 86)">
        <circle r={R} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={12} />
        <circle r={R} fill="none" stroke={V} strokeWidth={12} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - oran)}
          transform="rotate(-90)" style={{ filter: parla(V, 6) }} />
        <text x={0} y={zil ? 10 : 6} textAnchor="middle" {...TX} fontSize={zil ? 30 : 46} fontWeight={900} style={{ textShadow: isilti() }}>{zil ? "JETZT" : dk}</text>
        {!zil && <text x={0} y={34} textAnchor="middle" {...TX} fontSize={16} fontWeight={700} fill={SOLUK} letterSpacing="0.2em">MIN</text>}
      </g>
      {/* yol: kapidan saate kesik cizgi */}
      <line x1={112} x2={176} y1={86} y2={86} stroke={SOLUK} strokeWidth={2} strokeDasharray="5 5" strokeDashoffset={-f} />
      <g transform="translate(420 86)">
        {Array.from({ length: 6 }, (_, k) => {
          const dolu = k < Math.round(oran * 6);
          return <rect key={k} x={-12} y={56 - k * 22} width={24} height={16} rx={4} fill={dolu ? V : "rgba(255,255,255,0.06)"}
            stroke={dolu ? V : SOLUK} strokeWidth={1.6} opacity={A(8 + k * 3, 16 + k * 3, 0, 1)} />;
        })}
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={44} boy={36} />
  </Panel></Sar>);
};

/* 2. STREUKLUMPEN — topak olusur, kurek kaldirir; kirilir / tutar */
export const StreuKlumpen: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const mod = (parca[0] || "haelt").toLowerCase(), etiket = parca[1] || "", alt = parca[2] || "";
  const bricht = mod.startsWith("b"), flach = mod.startsWith("f");
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const ZEMIN = 140, CX = 270;
  const damla = A(4, 14, 0, 1), topak = A(14, 30, 0, 1), kurek = A(32, 46, 0, 1), karar = A(46, 56, 0, 1);
  const rx = flach ? 46 : 34, ry = flach ? 16 : 28;
  const yuk = kurek * 70;
  const ayrik = bricht ? karar : 0;
  const sn = Math.min(9, Math.round(topak * 8));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket || (bricht ? "DER KLUMPEN BRICHT" : "DER KLUMPEN HÄLT")} />
    <svg width={EN - 44} height={175} style={{ overflow: "visible" }}>
      {/* tane alani */}
      {Array.from({ length: 70 }, (_, i) => {
        const x = 30 + rnd(i) * 480, y = ZEMIN + 4 + rnd(i + 99) * 26;
        const yakin = Math.hypot(x - CX, (y - ZEMIN) * 2) < 44;
        if (yakin && topak > 0.3) return null;
        return <circle key={i} cx={x} cy={y} r={2.6 + rnd(i + 7) * 1.8} fill={GUMUS} opacity={0.55} />;
      })}
      {/* damla */}
      {damla < 1 && <path d={`M ${CX} ${10 + damla * 120} q -9 14 0 20 q 9 -6 0 -20 z`} fill={V} style={{ filter: parla(V, 5) }} />}
      {/* topak + kurek */}
      {topak > 0 && <g transform={`translate(0 ${-yuk})`}>
        {kurek > 0 && <g>
          <path d={`M ${CX - 70} ${ZEMIN + ry + 8} L ${CX + 70} ${ZEMIN + ry + 8} L ${CX + 58} ${ZEMIN + ry - 4} L ${CX - 58} ${ZEMIN + ry - 4} Z`} fill="rgba(255,255,255,0.05)" stroke={GUMUS} strokeWidth={2.4} />
          {Array.from({ length: 9 }, (_, k) => <line key={k} x1={CX - 52 + k * 13} x2={CX - 52 + k * 13} y1={ZEMIN + ry - 2} y2={ZEMIN + ry + 6} stroke={SOLUK} strokeWidth={1.4} />)}
          <line x1={CX + 70} x2={CX + 170} y1={ZEMIN + ry + 2} y2={ZEMIN + ry - 50} stroke={GUMUS} strokeWidth={6} strokeLinecap="round" />
        </g>}
        {/* topagin iki yarisi */}
        <g transform={`translate(${-ayrik * 8} ${ayrik * 0})`}>
          <path d={`M ${CX} ${ZEMIN - ry * topak} A ${rx * topak} ${ry * topak} 0 0 0 ${CX} ${ZEMIN + ry * topak} Z`} fill="rgba(226,230,236,0.9)" stroke={V} strokeWidth={2.6} />
        </g>
        <g transform={`translate(${ayrik * 14} ${ayrik * ayrik * 90}) rotate(${ayrik * 30} ${CX} ${ZEMIN})`} opacity={1 - ayrik * 0.85}>
          <path d={`M ${CX} ${ZEMIN - ry * topak} A ${rx * topak} ${ry * topak} 0 0 1 ${CX} ${ZEMIN + ry * topak} Z`} fill="rgba(226,230,236,0.9)" stroke={V} strokeWidth={2.6} />
        </g>
        {bricht && ayrik > 0 && Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={CX + 10 + rnd(i + 3) * 40} cy={ZEMIN + ayrik * (40 + rnd(i) * 80)} r={2.4} fill={GUMUS} opacity={1 - ayrik * 0.6} />))}
      </g>}
      {/* sayac */}
      <g transform="translate(470 40)" opacity={topak > 0 ? 1 : 0}>
        <text x={0} y={0} textAnchor="middle" {...TX} fontSize={40} fontWeight={900} style={{ textShadow: isilti() }}>{sn}</text>
        <text x={0} y={22} textAnchor="middle" {...TX} fontSize={14} fontWeight={700} fill={SOLUK} letterSpacing="0.2em">SEK.</text>
      </g>
      {karar > 0 && (bricht ? <Carpi x={470} y={110} p={karar} /> : <Tik x={470} y={108} p={karar} />)}
    </svg>
    <AltYazi t={alt} A={A} t0={52} renk={bricht ? KIRMIZI : undefined} boy={34} />
  </Panel></Sar>);
};

/* 3. STREUSTAUB — dokulen kum + toz bulutu + gosterge(ler) */
export const StreuStaub: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ham = parca[0] || "0.5", etiket = parca[1] || "STAUB", alt = parca[2] || "";
  const ikili = ham.includes(":");
  const gs = ikili ? ham.split(";").slice(0, 2).map(s => { const [a, b] = s.split(":"); return { ad: a, v: oran(b) }; })
    : [{ ad: "", v: oran(ham) }];
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const dok = A(4, 20, 0, 1), toz = A(14, 44, 0, 1), gost = A(22, 46, 0, 1);
  const maxV = Math.max(...gs.map(g => g.v));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={175} style={{ overflow: "visible" }}>
      {/* torba */}
      <g transform={`translate(70 40) rotate(${28 * dok})`}>
        <path d="M -30 -30 L 30 -30 L 36 40 L -36 40 Z" fill="rgba(255,255,255,0.04)" stroke={GUMUS} strokeWidth={2.6} strokeLinejoin="round" />
        <line x1={-30} x2={30} y1={-20} y2={-20} stroke={SOLUK} strokeWidth={1.4} strokeDasharray="4 4" />
      </g>
      {/* akan kum */}
      {dok > 0.3 && Array.from({ length: 16 }, (_, i) => {
        const t = ((f * 0.05 + i / 16) % 1);
        return <circle key={i} cx={104 + t * 22 + rnd(i) * 6} cy={60 + t * 80} r={2.4} fill={GUMUS} opacity={0.8} />;
      })}
      <Kap x={140} y={148} s={56} renk={GUMUS} kum={GUMUS} dolu={0.2 + 0.3 * dok} />
      {/* toz bulutu */}
      {Array.from({ length: Math.round(8 + 46 * maxV) }, (_, i) => {
        const t = ((f * (0.012 + rnd(i) * 0.01) + rnd(i + 5)) % 1);
        const x = 110 + rnd(i + 11) * 70 + Math.sin(f / 14 + i) * 14 * t;
        const y = 132 - t * (70 + 60 * maxV);
        return <circle key={i} cx={x} cy={y} r={3 + rnd(i + 2) * 7 * t} fill="rgba(230,226,215,0.5)" opacity={toz * (1 - t) * 0.8} />;
      })}
      {/* gosterge(ler) */}
      {gs.map((g, k) => {
        const gx = ikili ? 290 + k * 120 : 330, ust = 18, alt2 = 150, boy = alt2 - ust;
        const sev = g.v * gost;
        const renk = g.v > 0.6 ? KIRMIZI : g.v > 0.35 ? V : YESIL;
        return <g key={k}>
          <rect x={gx - 18} y={ust} width={36} height={boy} rx={10} fill="rgba(255,255,255,0.05)" stroke={SOLUK} strokeWidth={1.8} />
          <rect x={gx - 12} y={alt2 - 6 - (boy - 12) * sev} width={24} height={(boy - 12) * sev} rx={6} fill={renk} style={{ filter: parla(renk, 6) }} />
          {!ikili && <><text x={gx + 34} y={ust + 12} {...TX} fontSize={15} fontWeight={800} fill={SOLUK} letterSpacing="0.12em">VIEL</text>
            <text x={gx + 34} y={alt2} {...TX} fontSize={15} fontWeight={800} fill={SOLUK} letterSpacing="0.12em">WENIG</text></>}
          {ikili && <text x={gx} y={alt2 + 24} textAnchor="middle" {...TX} fontSize={18} fontWeight={900} fill={renk} letterSpacing="0.06em">{g.ad}</text>}
        </g>;
      })}
      {ikili && <text x={350} y={92} textAnchor="middle" {...TX} fontSize={30} fontWeight={900} fill={vurgu()} opacity={A(40, 50, 0, 1)}>≠</text>}
    </svg>
    <AltYazi t={alt} A={A} t0={50} boy={34} />
  </Panel></Sar>);
};

/* 4. STREUGERUCH — koku dalgalari kaynaktan hedefe; "weg": halka yutar */
export const StreuGeruch: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const kaynak = parca[0] || "KLO", hedef = parca[1] || "SOFA", alt = parca[2] || "", weg = (parca[3] || "").toLowerCase().startsWith("w");
  const EN = 620, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const halka = weg ? A(24, 38, 0, 1) : 0;
  const X0 = 80, X1 = 470, Y = 86;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={weg ? "GERUCH GEBUNDEN" : "DER GERUCH WANDERT"} />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      <Kap x={X0} y={Y + 26} s={46} renk={GUMUS} kum={GUMUS} />
      <text x={X0} y={Y + 74} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} fill={SOLUK} letterSpacing="0.14em">{kaynak}</text>
      {/* hedef: kanepe */}
      <g transform={`translate(${X1} ${Y + 20})`}>
        <path d="M -46 10 L -46 -14 Q -46 -24 -36 -24 L 36 -24 Q 46 -24 46 -14 L 46 10 M -56 -4 L -56 24 L 56 24 L 56 -4" fill="rgba(255,255,255,0.04)" stroke={GUMUS} strokeWidth={2.6} strokeLinejoin="round" />
        <text x={0} y={54} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} fill={SOLUK} letterSpacing="0.14em">{hedef}</text>
      </g>
      {/* dalgalar */}
      {Array.from({ length: 6 }, (_, k) => {
        const t = ((f * 0.018 + k / 6) % 1);
        const menzil = weg ? 0.08 + 0.92 * (1 - halka) : 1;
        if (t > menzil) return null;
        const x = X0 + 40 + t * (X1 - X0 - 100);
        const op = A(6, 14, 0, 1) * (1 - t / menzil) * (weg ? 1 - halka * 0.7 : 1);
        return <path key={k} d={`M ${x} ${Y - 30} q 16 30 0 60`} fill="none" stroke={weg ? V : "rgba(200,180,120,0.95)"} strokeWidth={4}
          strokeLinecap="round" opacity={op} style={{ filter: parla(weg ? V : "rgba(200,180,120,0.9)", 4) }} />;
      })}
      {weg && <circle cx={X0} cy={Y + 20} r={30 + 34 * halka} fill="none" stroke={V} strokeWidth={4} opacity={halka}
        strokeDasharray="10 6" strokeDashoffset={-f * 1.5} style={{ filter: parla(V, 7) }} />}
      {weg ? <Tik x={X1} y={Y - 44} p={A(40, 50, 0, 1)} /> : <Carpi x={X1} y={Y - 44} p={A(36, 46, 0, 1)} />}
    </svg>
    <AltYazi t={alt} A={A} t0={46} boy={34} />
  </Panel></Sar>);
};

/* 5. STREUSACK — litre ve kilo */
export const StreuSack: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const L = parca[0] || "10", K = parca[1] || "8", alt = parca[2] || "";
  const EN = 600, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const dol = A(8, 34, 0, 1), kg = A(22, 44, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="INHALT" />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      <defs><clipPath id="sackIc"><path d="M 50 22 L 150 22 L 162 160 L 38 160 Z" /></clipPath></defs>
      <rect x={30} y={160 - 138 * dol} width={140} height={140} fill={V} opacity={0.32} clipPath="url(#sackIc)" />
      {Array.from({ length: 30 }, (_, i) => {
        const y = 156 - rnd(i) * 130 * dol;
        return <circle key={i} cx={50 + rnd(i + 4) * 100} cy={y} r={2.2} fill={GUMUS} opacity={0.6} clipPath="url(#sackIc)" />;
      })}
      <path d="M 50 22 L 150 22 L 162 160 L 38 160 Z" fill="none" stroke={GUMUS} strokeWidth={2.8} strokeLinejoin="round" />
      <path d="M 78 22 Q 100 -4 122 22" fill="none" stroke={GUMUS} strokeWidth={2.6} />
      <text x={250} y={70} {...TX} fontSize={58} fontWeight={900} style={{ textShadow: isilti() }}>{bicim(sayi(L) * dol, L)} L</text>
      <text x={250} y={104} {...TX} fontSize={30} fontWeight={900} fill={V} opacity={kg}>≈</text>
      <text x={290} y={148} {...TX} fontSize={50} fontWeight={900} fill={V} opacity={kg} style={{ filter: parla(V, 5) }}>{bicim(sayi(K) * kg, K)} KG</text>
    </svg>
    <AltYazi t={alt} A={A} t0={46} boy={34} />
  </Panel></Sar>);
};

/* 6. STREUSCHICHT — ince / kalin katman kesiti */
export const StreuSchicht: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ince = parca[0] || "2 CM", kalin = parca[1] || "7 CM", alt = parca[2] || "";
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const akis = A(10, 34, 0, 1), karar = A(36, 46, 0, 1);
  const Kesit: React.FC<{ x: number; derin: number; ad: string; iyi: boolean }> = ({ x, derin, ad, iyi }) => {
    const ZB = 150, ust = ZB - derin;
    const dibe = iyi ? Math.min(akis, 0.45) : akis;
    return <g>
      <rect x={x} y={ust} width={170} height={derin} fill="rgba(226,230,236,0.18)" />
      {Array.from({ length: Math.round(derin * 0.9) }, (_, i) => <circle key={i} cx={x + 6 + rnd(i + x) * 158} cy={ust + 4 + rnd(i + x + 9) * (derin - 8)} r={2.2} fill={GUMUS} opacity={0.5} />)}
      <path d={`M ${x} 28 L ${x} ${ZB} L ${x + 170} ${ZB} L ${x + 170} 28`} fill="none" stroke={GUMUS} strokeWidth={2.8} />
      {/* sivi */}
      <ellipse cx={x + 85} cy={ust + (ZB - ust) * dibe} rx={18 + 10 * dibe} ry={8 + 18 * dibe * (iyi ? 1 : 0.5)} fill={V} opacity={0.55} />
      {!iyi && akis > 0.9 && <rect x={x + 55} y={ZB - 6} width={60} height={6} fill={V} opacity={0.9} style={{ filter: parla(V, 4) }} />}
      {/* cetvel */}
      <line x1={x - 14} x2={x - 14} y1={ust} y2={ZB} stroke={V} strokeWidth={2.4} />
      <line x1={x - 20} x2={x - 8} y1={ust} y2={ust} stroke={V} strokeWidth={2.4} />
      <text x={x - 22} y={(ust + ZB) / 2 + 6} textAnchor="end" {...TX} fontSize={18} fontWeight={900} fill={V}>{ad}</text>
      {iyi ? <Tik x={x + 150} y={50} p={karar} /> : <Carpi x={x + 150} y={50} p={karar} />}
    </g>;
  };
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="SCHICHTDICKE" />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      <Kesit x={90} derin={34} ad={ince} iyi={false} />
      <Kesit x={360} derin={110} ad={kalin} iyi />
    </svg>
    <AltYazi t={alt} A={A} t0={46} boy={34} />
  </Panel></Sar>);
};

/* 7. STREUKATZEN — tek kaba N kedi */
export const StreuKatzen: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const n = Math.max(1, Math.min(4, Math.round(sayi(parca[0] || "2")))), alt = parca[1] || "";
  const EN = 600, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const yerler = [[90, 60], [190, 30], [290, 30], [390, 60]].slice(0, n);
  const yuk = A(10 + n * 6, 30 + n * 6, 0, n / 4);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`${n} ${n === 1 ? "KATZE" : "KATZEN"} · 1 KLO`} />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      {yerler.map(([x, y], i) => { const g = A(8 + i * 8, 16 + i * 8, 0, 1); return <KediKafa key={i} x={x + (1 - g) * -30} y={y} s={26} renk={i === 0 ? GUMUS : V} op={g} />; })}
      <Kap x={240} y={136} s={70} renk={GUMUS} kum={GUMUS} dolu={0.45} />
      <rect x={360} y={118} width={150} height={20} rx={8} fill="rgba(255,255,255,0.06)" stroke={SOLUK} strokeWidth={1.6} />
      <rect x={364} y={122} width={142 * yuk} height={12} rx={5} fill={yuk > 0.6 ? KIRMIZI : V} style={{ filter: parla(V, 5) }} />
      <text x={435} y={164} textAnchor="middle" {...TX} fontSize={15} fontWeight={800} fill={SOLUK} letterSpacing="0.16em">BELASTUNG</text>
    </svg>
    <AltYazi t={alt} A={A} t0={50} boy={34} />
  </Panel></Sar>);
};

/* 8. STREUPFOTEN — pati izleri taneleri tasir; "mit": paspasta biter */
export const StreuPfoten: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const mit = (parca[0] || "").toLowerCase().startsWith("m"), etiket = parca[1] || (mit ? "MIT MATTE" : "KÖRNER WANDERN"), alt = parca[2] || "";
  const EN = 620, BOY = 280, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const yol = A(8, 46, 0, 1);
  const SINIR = mit ? 210 : 999;
  const adim = 9;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={160} style={{ overflow: "visible" }}>
      <Kap x={60} y={90} s={44} renk={GUMUS} kum={GUMUS} />
      {mit && <rect x={110} y={52} width={100} height={78} rx={10} fill={`rgba(242,140,40,${0.16 * A(4, 12, 0, 1)})`} stroke={V} strokeWidth={2.6}
        strokeDasharray="8 5" opacity={A(4, 12, 0, 1)} style={{ filter: parla(V, 4) }} />}
      {Array.from({ length: adim }, (_, i) => {
        const x = 130 + i * 46, y = 80 + (i % 2 ? 22 : 0);
        const g = yol * adim - i;
        if (g <= 0) return null;
        const durdu = x > SINIR;
        return <g key={i} opacity={durdu ? 0 : Math.min(1, g)}>
          <Pati x={x} y={y} s={18} renk={i < 2 ? GUMUS : V} />
          {Array.from({ length: 3 }, (_, k) => <circle key={k} cx={x - 8 + rnd(i * 3 + k) * 16} cy={y + 18 + rnd(i + k) * 8} r={2.2} fill={GUMUS} opacity={0.7} />)}
        </g>;
      })}
      {mit && yol > 0.6 && <Tik x={500} y={70} p={A(40, 50, 0, 1)} />}
      {!mit && yol > 0.8 && <text x={520} y={60} textAnchor="end" {...TX} fontSize={16} fontWeight={800} fill={SOLUK} letterSpacing="0.14em">→ FLUR · BETT</text>}
    </svg>
    <AltYazi t={alt} A={A} t0={46} boy={34} />
  </Panel></Sar>);
};

/* 9. STREUKIPP — kap yatar, topaklar uste kayar */
export const StreuKipp: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const etiket = parca[0] || "DER KIPP-TRICK", alt = parca[1] || "";
  const EN = 600, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const kip = A(8, 24, 0, 1), kay = A(20, 36, 0, 1), al = A(36, 50, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      <g transform={`rotate(${-14 * kip} 220 140)`}>
        <Kap x={220} y={110} s={110} renk={GUMUS} kum={GUMUS} dolu={0.5} />
        {[0, 1, 2].map(k => {
          const x0 = 160 + k * 50, x1 = 280 + k * 22;
          const x = x0 + (x1 - x0) * kay, y = 112 - 10 * kay;
          const alindi = k === 2 ? al : 0;
          return <ellipse key={k} cx={x} cy={y - alindi * 80} rx={16} ry={10} fill="rgba(226,230,236,0.92)" stroke={V} strokeWidth={2.4} />;
        })}
      </g>
      {al > 0 && <g transform={`translate(0 ${-al * 80})`}>
        <path d="M 300 128 L 360 128 L 352 116 L 308 116 Z" fill="none" stroke={GUMUS} strokeWidth={2.4} />
        <line x1={360} x2={430} y1={122} y2={92} stroke={GUMUS} strokeWidth={5} strokeLinecap="round" />
      </g>}
      <path d="M 440 120 q 30 -10 34 -44" fill="none" stroke={V} strokeWidth={3} strokeDasharray="6 5" opacity={kip} markerEnd="" />
      {al > 0.6 && <Tik x={480} y={60} p={A(44, 54, 0, 1)} />}
    </svg>
    <AltYazi t={alt} A={A} t0={48} boy={34} />
  </Panel></Sar>);
};

/* 10. STREUWAHL — kedi karar verir */
export const StreuWahl: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const evet = oran(parca[0] || "1") >= 0.5, etiket = parca[1] || "SIE ENTSCHEIDET", alt = parca[2] || "";
  const EN = 580, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const yurur = A(6, 26, 0, 1), soru = A(24, 34, 0, 1), karar = A(38, 48, 0, 1);
  const kx = 440 - 200 * yurur + (evet ? 0 : karar * 120);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      <Kap x={110} y={130} s={70} renk={GUMUS} kum={GUMUS} />
      <KediKafa x={kx} y={100 + Math.sin(f / 3) * 3 * (1 - soru)} s={32} renk={V} />
      {Array.from({ length: 4 }, (_, i) => <Pati key={i} x={460 - i * 50} y={150 - (i % 2) * 12} s={11} renk={SOLUK} op={yurur * 4 - i > 0 ? 0.5 : 0} />)}
      <text x={kx + 44} y={60} {...TX} fontSize={48} fontWeight={900} fill={V} opacity={soru * (1 - karar)} style={{ filter: parla(V, 6) }}>?</text>
      {evet ? <Tik x={kx + 56} y={58} p={karar} s={1.2} /> : <Carpi x={kx + 56} y={58} p={karar} s={1.2} />}
    </svg>
    <AltYazi t={alt} A={A} t0={48} renk={evet ? undefined : KIRMIZI} boy={34} />
  </Panel></Sar>);
};

/* 11. STREURANG — Amazon siralamasi merdiveni */
export const StreuRang: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const platz = Math.round(sayi(parca[0] || "6")), alt = parca[1] || "";
  const LISTE = [3, 6, 7, 17, 26];
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const ix = Math.max(0, LISTE.indexOf(platz));
  const isaret = A(20, 40, 0, 1);
  const by = (i: number) => 20 + i * 30;
  const nabiz = 0.65 + 0.35 * Math.sin(f / 6);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="KATZENSTREU · AMAZON.DE" />
    <svg width={EN - 44} height={175} style={{ overflow: "visible" }}>
      {LISTE.map((n, i) => {
        const g = A(4 + i * 4, 12 + i * 4, 0, 1), bu = i === ix;
        const gen = 360 - i * 50;
        return <g key={i} opacity={g} transform={`translate(${(1 - g) * -20} 0)`}>
          <rect x={60} y={by(i)} width={gen} height={22} rx={6} fill={bu ? `rgba(242,140,40,${0.25 * isaret})` : "rgba(255,255,255,0.04)"}
            stroke={bu ? V : SOLUK} strokeWidth={bu ? 2.6 + 1.4 * isaret * nabiz : 1.6} style={bu ? { filter: parla(V, 4 + 8 * isaret * nabiz) } : undefined} />
          <text x={48} y={by(i) + 17} textAnchor="end" {...TX} fontSize={18} fontWeight={900} fill={bu ? "#fff" : SOLUK}>#{n}</text>
        </g>;
      })}
      <g transform={`translate(${60 + (360 - ix * 50) + 18} ${by(ix) + 11})`} opacity={isaret}>
        <path d="M 0 0 L 18 -10 L 18 10 Z" fill={V} transform={`translate(${(1 - isaret) * 30} 0)`} style={{ filter: parla(V, 5) }} />
        <text x={28} y={9} {...TX} fontSize={26} fontWeight={900} style={{ textShadow: isilti() }}>PLATZ {platz}</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={46} boy={34} />
  </Panel></Sar>);
};

/* 12. STREUWOHNUNG — bes daire, her birine bir kum; aktif daire yanar */
export const StreuWohnung: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const n = Math.max(1, Math.min(5, Math.round(sayi(parca[0] || "5")))), aktif = Math.round(sayi(parca[1] || "-1")), alt = parca[2] || "";
  const EN = 620, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const nabiz = 0.65 + 0.35 * Math.sin(f / 6);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="FÜNF WOHNUNGEN" />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const g = A(6 + i * 5, 14 + i * 5, 0, 1), x = 55 + i * 108, bu = i === aktif;
        const kum = A(24 + i * 4, 32 + i * 4, 0, 1);
        const renk = bu ? V : GUMUS;
        return <g key={i} opacity={g} transform={`translate(0 ${(1 - g) * 20})`}>
          <path d={`M ${x - 40} 70 L ${x} 30 L ${x + 40} 70 L ${x + 40} 140 L ${x - 40} 140 Z`} fill={bu ? `rgba(242,140,40,${0.16 * nabiz})` : "rgba(255,255,255,0.04)"}
            stroke={renk} strokeWidth={bu ? 3.2 : 2.2} strokeLinejoin="round" style={bu ? { filter: parla(V, 4 + 8 * nabiz) } : undefined} />
          <rect x={x - 12} y={78} width={24} height={20} rx={3} fill="none" stroke={renk} strokeWidth={1.8} />
          <g opacity={kum}><Kap x={x} y={124} s={20} renk={V} kum={V} /></g>
        </g>;
      })}
    </svg>
    <AltYazi t={alt} A={A} t0={44} boy={34} />
  </Panel></Sar>);
};

export const STREU_TURLER = ["streuuhr", "streuklumpen", "streustaub", "streugeruch", "streusack", "streuschicht", "streukatzen", "streupfoten", "streukipp", "streuwahl", "streurang", "streuwohnung"];

export const streuAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { streuuhr: StreuUhr, streuklumpen: StreuKlumpen, streustaub: StreuStaub, streugeruch: StreuGeruch,
    streusack: StreuSack, streuschicht: StreuSchicht, streukatzen: StreuKatzen, streupfoten: StreuPfoten, streukipp: StreuKipp,
    streuwahl: StreuWahl, streurang: StreuRang, streuwohnung: StreuWohnung };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME */
import { temaAyarla } from "./tema";
export const StreuDeneme: React.FC = () => {
  temaAyarla("pfote");
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["streuuhr", ["50", "60", "IN FÜNFZIG MINUTEN"]],
    ["streuklumpen", ["bricht", "DER KLUMPEN BRICHT", "ZU FRÜH GESCHAUFELT"]],
    ["streustaub", ["0.55", "STAUB BEIM EINFÜLLEN", "SICHTBAR"]],
    ["streustaub", ["KAUM:0.2;SEHR:0.8", "WIDERSPRUCH", "STAUBT KAUM? STAUBT SEHR?"]],
    ["streugeruch", ["EIMER", "SOFA", "ZWEI METER", ""]],
    ["streugeruch", ["KLO", "SOFA", "NICHTS ZU RIECHEN", "weg"]],
    ["streusack", ["10", "7,9", "OHNE PARFÜM"]],
    ["streuschicht", ["2 CM", "7 CM", "MINDESTENS SIEBEN"]],
    ["streukatzen", ["3", "DREI KATZEN, EIN SACK"]],
    ["streupfoten", ["mit", "AUFFANGMATTE", "KÖRNER BLEIBEN HIER"]],
    ["streukipp", ["DER KIPP-TRICK", "KLUMPEN BLEIBEN GANZ"]],
    ["streuwahl", ["0", "SIE ENTSCHEIDET", "SCHNUPPERN, SCHARREN, WEG"]],
    ["streurang", ["6", "MEHR ALS 6.000 IM MONAT"]],
    ["streuwohnung", ["5", "2", "FÜNF WOHNUNGEN, FÜNF STREUS"]],
  ];
  const S = 125, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <Img src={staticFile("arkaB.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    {streuAnimasyon(L[i][0], "d", { x: 4, y: 16 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
