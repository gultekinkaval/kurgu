/**
 * WAAGE ANIMASYONLARI — 18_koerperwaage_de (Premium Vital). Plan: video/18_.../promptlar/ANIMASYON_PLANI.md
 * Lade kabugu (Panel/Baslik/Buyuk "cizgi": arkasi bos, koyu kontur), surekli hareket.
 *
 *   waagekalender  5 adimlik takvim seridi; gecenler tik, aktif adim yanar          "A1|A2|A3|A4|A5|aktif(0..4)|ALT"
 *   waagebia       iki ayaktan akim yukari akar, ciplere "≈" hesap                  "BASLIK|C1;C2;C3|ALT"
 *   waagelast      tasima gucu sutunlari; ibre aktif sutunda durur                  "150|180|200|aktif|ALT"
 *   waageapps      kaynak dugum -> hedef uygulamalara akan veri noktalari, kagit cizilir "KAYNAK|H1;H2;H3|ALT"
 *   waagevarianten renk varyantlari tek sayaca akar                                 "BASLIK|V1;V2;V3|ALT"
 *   waagenote      test notu damgasi + satir cubuklari                             "NOT|S1;S2;S3|SATIRNOTU|ALT"
 *   waageboden     iki zemin: yanlis (sallanir, ✗) / dogru (✓)                      "YANLIS|DOGRU|ALT"
 *   waagekurve     aylar boyunca gunluk noktalar dalgali, egilim cizgisi iner        "JAN|FEB|MÄR|ALT"
 *   waagekaeufe    yatay satis cubuklari sayarak dolar, biri vurgulu                "AD:DEGER;AD:DEGER|VURGU|ALT"
 *   waagepunkte    uc madde tik alir                                               "M1|M2|M3|ALT"
 */
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, isilti, kademe, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";

const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const KIRMIZI = "rgba(255,92,80,0.98)";
const YESIL = "rgba(140,235,160,0.98)";
const TURKUAZ = "rgba(120,225,235,0.98)";
const SOLUK = "rgba(255,255,255,0.6)";
const TX = { fontFamily: "Archivo, Arial", fill: "#fff" } as const;
const sayi = (s: string) => { const v = parseFloat((s || "").replace(/\./g, "").replace(",", ".")); return isNaN(v) ? 0 : v; };
const bicim = (v: number, ornek: string) => {
  const ond = (ornek.split(",")[1] || "").length;
  const t = v.toFixed(ond).split(".");
  return t[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (t[1] ? "," + t[1] : "");
};
const AltYazi: React.FC<{ t: string; A: (p: number, q: number, c: number, d: number) => number; t0?: number; renk?: string; boy?: number }> =
  ({ t, A, t0 = 46, renk, boy = 38 }) => t ? (
  <div style={{ opacity: A(t0, t0 + 10, 0, 1), transform: `translateY(${(1 - A(t0, t0 + 10, 0, 1)) * 8}px)`, marginTop: 14 }}>
    <Buyuk t={t} renk={renk ?? vurgu()} boy={Math.min(boy, Math.floor(980 / Math.max(1, t.length)))} />
  </div>) : null;

/* Kucuk tarti simgesi (ustten): kare cam + 4 elektrot + ekran */
const Tarti: React.FC<{ x: number; y: number; s: number; renk: string; dolgu?: string; op?: number }> = ({ x, y, s, renk, dolgu, op = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={op}>
    <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.12} fill={dolgu ?? "rgba(255,255,255,0.04)"} stroke={renk} strokeWidth={2.6} />
    <rect x={-s * 0.16} y={-s * 0.42} width={s * 0.32} height={s * 0.12} rx={3} fill="none" stroke={renk} strokeWidth={1.8} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
      <circle key={i} cx={a * s * 0.26} cy={b * s * 0.2 + s * 0.06} r={s * 0.08} fill="none" stroke={renk} strokeWidth={1.6} />))}
  </g>
);

/* 1. WAAGEKALENDER */
export const WaageKalender: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const adim = parca.slice(0, 5).map(x => x || "");
  const ham = parseInt(parca[5] ?? "0", 10);
  const aktif = isNaN(ham) ? 0 : Math.max(0, Math.min(4, ham));
  const alt = parca[6] || "";
  const EN = 640, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const KW = 108, ARA = 9, X0 = 4;
  const cx = (i: number) => X0 + i * (KW + ARA) + KW / 2;
  const gel = (i: number) => A(6 + i * 5, 14 + i * 5, 0, 1);
  const yol = A(24, 40, 0, 1), yan = A(38, 48, 0, 1);
  const nabiz = 0.65 + 0.35 * Math.sin(f / 6);
  const xYol = cx(0) + (cx(aktif) - cx(0)) * yol;
  const V = vurgu();
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="VOM VORSATZ ZUR ROUTINE" />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      <line x1={cx(0)} x2={cx(4)} y1={150} y2={150} stroke={SOLUK} strokeWidth={1.6} strokeDasharray="6 5" />
      <line x1={cx(0)} x2={xYol} y1={150} y2={150} stroke={V} strokeWidth={3.4} style={{ filter: parla(V, 4) }} />
      <circle cx={xYol} cy={150} r={6} fill={V} style={{ filter: parla(V, 6) }} opacity={yol > 0 ? 1 : 0} />
      {adim.map((ad, i) => {
        const g = gel(i), x = cx(i) - KW / 2;
        const gecti = i < aktif, bu = i === aktif;
        const renk = bu ? TURKUAZ : gecti ? SOLUK : "rgba(255,255,255,0.75)";
        const tik = gecti ? A(26 + i * 4, 34 + i * 4, 0, 1) : 0;
        const kel = ad.split(" ");
        return <g key={i} opacity={g} transform={`translate(0 ${(1 - g) * 18})`}>
          <rect x={x} y={8} width={KW} height={116} rx={12} fill={bu ? `rgba(120,225,235,${0.12 * yan})` : "rgba(255,255,255,0.03)"}
            stroke={renk} strokeWidth={bu ? 2.6 + 1.6 * yan * nabiz : 1.8} strokeDasharray={!gecti && !bu ? "5 4" : undefined}
            style={bu ? { filter: parla(TURKUAZ, 4 + 10 * yan * nabiz) } : undefined} />
          {kel.length > 1
            ? <><text x={cx(i)} y={36} textAnchor="middle" {...TX} fontSize={17} fontWeight={700} fill={renk} letterSpacing="0.08em">{kel[0]}</text>
                <text x={cx(i)} y={64} textAnchor="middle" {...TX} fontSize={Math.min(bu ? 26 : 23, Math.floor(150 / Math.max(1, kel.slice(1).join(" ").length)))} fontWeight={800} fill={bu ? "#fff" : renk}>{kel.slice(1).join(" ")}</text></>
            : <text x={cx(i)} y={56} textAnchor="middle" {...TX} fontSize={Math.min(bu ? 26 : 23, Math.floor(150 / Math.max(1, ad.length)))} fontWeight={800} fill={bu ? "#fff" : renk}>{ad}</text>}
          {bu && <g style={{ filter: parla(TURKUAZ, 4) }}><Tarti x={cx(i)} y={96} s={34 * (0.7 + 0.3 * yan)} renk={TURKUAZ} op={yan} /></g>}
          {gecti && <path d={`M ${cx(i) - 14} 94 L ${cx(i) - 4} 104 L ${cx(i) + 16} 82`} fill="none" stroke={SOLUK} strokeWidth={4}
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - tik)} />}
        </g>;
      })}
    </svg>
    <AltYazi t={alt} A={A} renk={TURKUAZ} />
  </Panel></Sar>);
};

/* 2. WAAGEBIA — akim ayaklardan gecer, degerler hesaplanir */
export const WaageBia: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "", cip = (parca[1] || "").split(";").map(s => s.trim()).filter(Boolean).slice(0, 4), alt = parca[2] || "";
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const RENK = ["rgba(255,196,90,0.98)", TURKUAZ, KIRMIZI, YESIL];
  // sol: iki ayak tabani + yukari ters U akim yolu
  const yolD = "M 40 150 L 40 70 Q 40 22 80 22 Q 120 22 120 70 L 120 150";
  const ak = A(10, 40, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={baslik} />
    <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
      <svg width={170} height={175} style={{ overflow: "visible" }}>
        <rect x={6} y={150} width={150} height={18} rx={6} fill="rgba(255,255,255,0.05)" stroke={SOLUK} strokeWidth={1.8} />
        {[40, 120].map((x, i) => <ellipse key={i} cx={x} cy={150} rx={16} ry={7} fill="none" stroke="#fff" strokeWidth={2.2} />)}
        <path d={yolD} fill="none" stroke={SOLUK} strokeWidth={2} strokeDasharray="5 5" />
        <path d={yolD} fill="none" stroke={V} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ak}
          style={{ filter: parla(V, 6) }} strokeLinecap="round" />
        {ak >= 1 && Array.from({ length: 5 }, (_, k) => {
          const t = ((f * 0.02 + k / 5) % 1);
          // yol uzerinde kaba konum: 3 parca
          const L1 = 80, L2 = 126, L3 = 80, T = L1 + L2 + L3, d = t * T;
          let x = 40, y = 150;
          if (d < L1) { y = 150 - d; } else if (d < L1 + L2) { const a = Math.PI * (1 - (d - L1) / L2); x = 80 + 40 * Math.cos(a); y = 70 - 48 * Math.sin(a); }
          else { x = 120; y = 70 + (d - L1 - L2); }
          return <circle key={k} cx={x} cy={y} r={4.5} fill="#fff" style={{ filter: parla(V, 5) }} />;
        })}
        <path d="M 80 2 l -7 12 h 6 l -4 11 l 11 -14 h -6 l 5 -9 z" fill={V} opacity={A(30, 38, 0, 1) * (0.6 + 0.4 * Math.sin(f / 3))} transform="translate(0 -6)" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {cip.map((c, i) => {
          const g = A(34 + i * 7, 42 + i * 7, 0, 1);
          return <div key={i} style={{ opacity: g, transform: `translateX(${(1 - g) * 24}px)`, display: "flex", alignItems: "center", gap: 12,
            border: `2.5px solid ${RENK[i]}`, borderRadius: 12, padding: "6px 16px", filter: parla(RENK[i], 3) }}>
            <span style={{ fontFamily: FONT, fontSize: 30, fontWeight: 900, color: RENK[i] }}>≈</span>
            <span style={{ fontFamily: FONT, fontSize: 26, fontWeight: 900, color: "#fff", letterSpacing: "0.06em", textShadow: isilti() }}>{c}</span>
          </div>;
        })}
      </div>
    </div>
    <AltYazi t={alt} A={A} t0={58} boy={34} />
  </Panel></Sar>);
};

/* 3. WAAGELAST — tasima gucu sutunlari */
export const WaageLast: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const alt = parca[parca.length - 1] || "";
  const ham = parseInt(parca[parca.length - 2] ?? "0", 10);
  const deger = parca.slice(0, parca.length - 2).map(sayi).filter(v => v > 0).slice(0, 5);
  const aktif = isNaN(ham) ? 0 : Math.max(0, Math.min(deger.length - 1, ham));
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const mx = Math.max(...deger, 1), H = 140, SW = 86, ARA = 40;
  const V = vurgu();
  const yuk = A(18, 44, 0, 1);
  const hedef = deger[aktif] ?? 0;
  const ibreY = H - (hedef / mx) * H * yuk;
  const nabiz = 0.6 + 0.4 * Math.sin(f / 5);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="TRAGKRAFT IN KILO" />
    <svg width={EN - 44} height={190} style={{ overflow: "visible" }}>
      {deger.map((v, i) => {
        const g = A(6 + i * 5, 16 + i * 5, 0, 1), x = 20 + i * (SW + ARA), hh = (v / mx) * H * g;
        const bu = i === aktif, renk = bu ? KIRMIZI : SOLUK;
        return <g key={i}>
          <rect x={x} y={H - hh + 10} width={SW} height={hh} rx={8} fill={bu ? "rgba(255,92,80,0.18)" : "rgba(255,255,255,0.05)"}
            stroke={renk} strokeWidth={bu ? 3 + nabiz : 2} style={bu ? { filter: parla(KIRMIZI, 5 + 5 * nabiz) } : undefined} />
          <text x={x + SW / 2} y={H - hh} textAnchor="middle" {...TX} fontSize={bu ? 34 : 28} fontWeight={900} fill={bu ? "#fff" : renk} opacity={g}>{v}</text>
          <text x={x + SW / 2} y={H + 40} textAnchor="middle" {...TX} fontSize={18} fontWeight={700} fill={SOLUK}>KG</text>
        </g>;
      })}
      {/* aktif sutunun tepesinde durdurma cizgisi */}
      <g opacity={A(40, 48, 0, 1)}>
        <line x1={0} x2={20 + deger.length * (SW + ARA) - ARA + 20} y1={ibreY + 10} y2={ibreY + 10} stroke={KIRMIZI} strokeWidth={3}
          strokeDasharray="10 6" style={{ filter: parla(KIRMIZI, 4) }} />
        <text x={20 + deger.length * (SW + ARA) - ARA + 26} y={ibreY + 18} {...TX} fontSize={20} fontWeight={900} fill={KIRMIZI}>STOP</text>
      </g>
      <line x1={0} x2={20 + deger.length * (SW + ARA)} y1={H + 10} y2={H + 10} stroke={SOLUK} strokeWidth={1.6} />
    </svg>
    <AltYazi t={alt} A={A} t0={50} renk={V} boy={34} />
  </Panel></Sar>);
};

/* 4. WAAGEAPPS — veri akisi */
export const WaageApps: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const kaynak = parca[0] || "", hedef = (parca[1] || "").split(";").map(s => s.trim()).filter(Boolean).slice(0, 4), alt = parca[2] || "";
  const EN = 640, BOY = 310, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const HY = (i: number) => 18 + i * (170 / Math.max(1, hedef.length - 1 || 1));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="AUTOMATISCH SYNCHRON" />
    <svg width={EN - 44} height={200} style={{ overflow: "visible" }}>
      <g opacity={A(4, 12, 0, 1)}>
        <Tarti x={60} y={95} s={78} renk={TURKUAZ} />
        <text x={60} y={160} textAnchor="middle" {...TX} fontSize={18} fontWeight={800} fill={TURKUAZ}>{kaynak}</text>
      </g>
      {hedef.map((t, i) => {
        const g = A(14 + i * 6, 24 + i * 6, 0, 1), y = HY(i);
        const d = `M 104 95 C 190 95 200 ${y} 290 ${y}`;
        return <g key={i}>
          <path d={d} fill="none" stroke={SOLUK} strokeWidth={1.8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - g} />
          {g >= 1 && [0, 0.5].map(o => {
            const t2 = (f * 0.025 + o + i * 0.17) % 1;
            const x = (1 - t2) ** 3 * 104 + 3 * (1 - t2) ** 2 * t2 * 190 + 3 * (1 - t2) * t2 ** 2 * 200 + t2 ** 3 * 290;
            const yy = (1 - t2) ** 3 * 95 + 3 * (1 - t2) ** 2 * t2 * 95 + 3 * (1 - t2) * t2 ** 2 * y + t2 ** 3 * y;
            return <circle key={o} cx={x} cy={yy} r={4.5} fill={V} style={{ filter: parla(V, 5) }} />;
          })}
          <g opacity={g} transform={`translate(${(1 - g) * 20} 0)`}>
            <rect x={296} y={y - 19} width={230} height={38} rx={10} fill="rgba(255,255,255,0.05)" stroke="#fff" strokeWidth={2} />
            <text x={411} y={y + 8} textAnchor="middle" {...TX} fontSize={t.length > 14 ? 17 : 20} fontWeight={800}>{t}</text>
            <path d={`M 500 ${y} l 6 6 l 12 -12`} fill="none" stroke={YESIL} strokeWidth={3.2} strokeLinecap="round" opacity={A(36 + i * 4, 42 + i * 4, 0, 1)} />
          </g>
        </g>;
      })}
    </svg>
    {/* zettel: sol altta, kirmizi carpi */}
    <AltYazi t={alt} A={A} t0={52} boy={34} />
  </Panel></Sar>);
};

/* 5. WAAGEVARIANTEN — varyantlar tek sayaca */
export const WaageVarianten: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "", vs = (parca[1] || "").split(";").map(s => s.trim()).filter(Boolean).slice(0, 4), alt = parca[2] || "";
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const DOLGU: Record<string, string> = { SCHWARZ: "rgba(20,20,24,0.95)", WEISS: "rgba(245,245,245,0.9)", GRAU: "rgba(130,134,140,0.95)" };
  const V = vurgu();
  const n = vs.length, X = (i: number) => 70 + i * 150;
  const birles = A(26, 40, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="EINE ZAHL FÜR ALLE FARBEN" />
    <svg width={EN - 44} height={175} style={{ overflow: "visible" }}>
      {vs.map((v, i) => {
        const g = A(4 + i * 6, 14 + i * 6, 0, 1);
        return <g key={i} opacity={g}>
          <Tarti x={X(i)} y={46} s={64} renk="#fff" dolgu={DOLGU[v.toUpperCase()] ?? "rgba(255,255,255,0.08)"} />
          <text x={X(i)} y={98} textAnchor="middle" {...TX} fontSize={17} fontWeight={800} fill={SOLUK}>{v}</text>
          <path d={`M ${X(i)} 106 L ${X(i)} 120 Q ${X(i)} 132 ${X((n - 1) / 2)} 140`} fill="none" stroke={V} strokeWidth={2.6}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - birles} style={{ filter: parla(V, 4) }} />
        </g>;
      })}
      <g opacity={A(38, 46, 0, 1)}>
        <rect x={X((n - 1) / 2) - 150} y={136} width={300} height={44} rx={12} fill="rgba(255,190,80,0.12)" stroke={V} strokeWidth={2.6 + Math.sin(f / 5)}
          style={{ filter: parla(V, 6) }} />
        <text x={X((n - 1) / 2)} y={167} textAnchor="middle" {...TX} fontSize={26} fontWeight={900}>{baslik}</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={54} boy={32} />
  </Panel></Sar>);
};

/* 6. WAAGENOTE — test notu */
export const WaageNote: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const not = parca[0] || "", satir = (parca[1] || "").split(";").map(s => s.trim()).filter(Boolean).slice(0, 4),
    sn = parca[2] || "", alt = parca[3] || "";
  const EN = 640, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const dam = A(40, 48, 0, 1);
  const olc = 1 + (1 - dam) * 0.8;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="VERBRAUCHERTEST · 10/2024" />
    <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 330 }}>
        {satir.map((s, i) => {
          const g = A(8 + i * 8, 26 + i * 8, 0, 1);
          return <div key={i}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT, fontSize: 19, fontWeight: 800, color: "#fff", letterSpacing: "0.06em", textShadow: isilti() }}>
              <span>{s}</span><span style={{ color: YESIL, opacity: g }}>{sn}</span></div>
            <div style={{ height: 10, borderRadius: 5, border: `1.5px solid ${SOLUK}`, marginTop: 4, overflow: "hidden" }}>
              <div style={{ width: `${78 * g}%`, height: "100%", background: YESIL, boxShadow: `0 0 8px ${YESIL}` }} /></div>
          </div>;
        })}
      </div>
      <div style={{ width: 190, height: 190, borderRadius: 95, border: `5px solid ${YESIL}`, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", opacity: dam, transform: `scale(${olc}) rotate(${-8 + Math.sin(f / 20) * 2}deg)`,
        filter: parla(YESIL, 6 + 4 * Math.sin(f / 6)) }}>
        <div style={{ fontFamily: FONT, fontSize: 18, fontWeight: 800, letterSpacing: "0.2em", color: YESIL }}>TESTNOTE</div>
        <div style={{ fontFamily: FONT, fontSize: not.length > 6 ? 40 : 54, fontWeight: 900, color: "#fff", textShadow: isilti(), lineHeight: 1.05, textAlign: "center" }}>
          {not.split(" ").map((x, i) => <div key={i}>{x}</div>)}</div>
      </div>
    </div>
    <AltYazi t={alt} A={A} t0={56} boy={34} />
  </Panel></Sar>);
};

/* 7. WAAGEBODEN — yanlis / dogru zemin */
export const WaageBoden: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const yanlis = parca[0] || "", dogru = parca[1] || "", alt = parca[2] || "";
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const sal = Math.sin(f / 4) * 7 * A(10, 20, 0, 1);
  const Kutu: React.FC<{ x: number; ad: string; iyi: boolean; g: number }> = ({ x, ad, iyi, g }) => {
    const renk = iyi ? YESIL : KIRMIZI;
    return <g opacity={g} transform={`translate(${x} 0)`}>
      <rect x={0} y={0} width={250} height={170} rx={14} fill="rgba(255,255,255,0.03)" stroke={renk} strokeWidth={2.6} style={{ filter: parla(renk, 3) }} />
      {/* zemin */}
      {iyi
        ? [0, 1, 2, 3].map(k => <line key={k} x1={20 + k * 70} x2={20 + k * 70} y1={112} y2={150} stroke={SOLUK} strokeWidth={1.4} />)
        : Array.from({ length: 22 }, (_, k) => <line key={k} x1={16 + k * 10} x2={20 + k * 10 + Math.sin(k + f / 6) * 2} y1={128} y2={114} stroke={SOLUK} strokeWidth={2} />)}
      <line x1={14} x2={236} y1={iyi ? 112 : 128} y2={iyi ? 112 : 128} stroke={SOLUK} strokeWidth={1.6} />
      <g transform={`translate(125 ${iyi ? 100 : 108}) rotate(${iyi ? 0 : sal})`}>
        <rect x={-70} y={-10} width={140} height={14} rx={5} fill="rgba(255,255,255,0.08)" stroke="#fff" strokeWidth={2.4} />
      </g>
      <text x={125} y={40} textAnchor="middle" {...TX} fontSize={24} fontWeight={900}>{ad}</text>
      <text x={125} y={84} textAnchor="middle" {...TX} fontSize={36} fontWeight={900} fill={renk} opacity={A(30, 38, 0, 1)}>{iyi ? "✓" : "✗"}</text>
    </g>;
  };
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="WO DIE WAAGE STEHT" />
    <svg width={EN - 44} height={175} style={{ overflow: "visible" }}>
      <Kutu x={0} ad={yanlis} iyi={false} g={A(4, 14, 0, 1)} />
      <Kutu x={300} ad={dogru} iyi={true} g={A(14, 24, 0, 1)} />
    </svg>
    <AltYazi t={alt} A={A} t0={46} renk={YESIL} boy={36} />
  </Panel></Sar>);
};

/* 8. WAAGEKURVE — gunluk noktalar + inen egilim */
export const WaageKurve: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const aylar = parca.slice(0, parca.length - 1).filter(Boolean), alt = parca[parca.length - 1] || "";
  const EN = 640, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const GW = 560, GH = 140, N = 45;
  const V = vurgu();
  const ciz = A(8, 46, 0, 1);
  const nokta = Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    const egilim = 30 + t * 70;
    const sap = Math.sin(i * 1.7) * 14 + Math.sin(i * 0.6) * 8;
    return { x: t * GW, y: egilim + sap, e: egilim };
  });
  const gor = Math.floor(ciz * N);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="TÄGLICH SCHWANKT ES · DIE LINIE NICHT" />
    <svg width={GW} height={GH + 34} style={{ overflow: "visible" }}>
      {aylar.map((m, i) => {
        const x = (i + 0.5) * GW / aylar.length;
        return <g key={i}>
          {i > 0 && <line x1={i * GW / aylar.length} x2={i * GW / aylar.length} y1={0} y2={GH} stroke={SOLUK} strokeWidth={1} strokeDasharray="4 5" />}
          <text x={x} y={GH + 28} textAnchor="middle" {...TX} fontSize={20} fontWeight={800} fill={SOLUK}>{m}</text>
        </g>;
      })}
      {nokta.slice(0, gor).map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={3.6} fill="rgba(255,255,255,0.75)" />)}
      <path d={`M 0 ${nokta[0].e} L ${GW} ${nokta[N - 1].e}`} fill="none" stroke={V} strokeWidth={4.5} pathLength={1} strokeDasharray={1}
        strokeDashoffset={1 - A(30, 52, 0, 1)} style={{ filter: parla(V, 6) }} strokeLinecap="round" />
      <circle cx={GW * A(30, 52, 0, 1)} cy={nokta[0].e + (nokta[N - 1].e - nokta[0].e) * A(30, 52, 0, 1)} r={7} fill={V}
        opacity={A(30, 34, 0, 1)} style={{ filter: parla(V, 8) }} />
    </svg>
    <AltYazi t={alt} A={A} t0={52} boy={36} />
  </Panel></Sar>);
};

/* 9. WAAGEKAEUFE — satis cubuklari */
export const WaageKaeufe: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const sat = (parca[0] || "").split(";").map(s => s.split(":").map(x => x.trim())).filter(x => x[0]).slice(0, 5);
  const vur = (parca[1] || "").trim().toUpperCase(), alt = parca[2] || "";
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const mx = Math.max(...sat.map(x => sayi(x[1])), 1);
  const V = vurgu();
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="KÄUFE IM LETZTEN MONAT" />
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {sat.map(([ad, d], i) => {
        const g = A(8 + i * 6, 34 + i * 6, 0, 1), v = sayi(d), bu = ad.toUpperCase() === vur;
        const renk = bu ? V : SOLUK;
        return <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, opacity: A(4 + i * 5, 12 + i * 5, 0, 1) }}>
          <div style={{ width: 130, fontFamily: FONT, fontSize: 20, fontWeight: 900, color: bu ? "#fff" : SOLUK, letterSpacing: "0.06em", textShadow: isilti() }}>{ad}</div>
          <div style={{ width: 300 * (v / mx) * g, height: 30, borderRadius: 8, border: `2.5px solid ${renk}`,
            background: bu ? "rgba(255,190,80,0.2)" : "rgba(255,255,255,0.05)", filter: bu ? parla(V, 4 + 3 * Math.sin(f / 5)) : undefined }} />
          <div style={{ fontFamily: FONT, fontSize: bu ? 30 : 24, fontWeight: 900, color: bu ? V : "#fff", textShadow: isilti() }}>
            {bicim(v * g, d)}+</div>
        </div>;
      })}
    </div>
    <AltYazi t={alt} A={A} t0={50} boy={34} />
  </Panel></Sar>);
};

/* 10. WAAGEPUNKTE — uc madde tik */
export const WaagePunkte: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const mad = parca.slice(0, 3).map(x => x || ""), alt = parca[3] || "";
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="DREI DINGE IN EINER WAAGE" />
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {mad.map((m, i) => {
        const g = A(6 + i * 9, 14 + i * 9, 0, 1), tk = A(14 + i * 9, 22 + i * 9, 0, 1);
        return <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, opacity: g, transform: `translateX(${(1 - g) * 26}px)` }}>
          <svg width={40} height={40}><rect x={2} y={2} width={36} height={36} rx={9} fill="none" stroke={YESIL} strokeWidth={3} />
            <path d="M 10 21 L 17 28 L 31 12" fill="none" stroke={YESIL} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={34} strokeDashoffset={34 * (1 - tk)} style={{ filter: parla(YESIL, 4) }} /></svg>
          <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 900, color: "#fff", letterSpacing: "0.05em", textShadow: isilti() }}>{m}</div>
        </div>;
      })}
    </div>
    <AltYazi t={alt} A={A} t0={44} renk={YESIL} boy={38} />
  </Panel></Sar>);
};

export const WAAGE_TURLER = ["waagekalender", "waagebia", "waagelast", "waageapps", "waagevarianten", "waagenote", "waageboden", "waagekurve", "waagekaeufe", "waagepunkte"];

export const waageAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { waagekalender: WaageKalender, waagebia: WaageBia, waagelast: WaageLast,
    waageapps: WaageApps, waagevarianten: WaageVarianten, waagenote: WaageNote, waageboden: WaageBoden,
    waagekurve: WaageKurve, waagekaeufe: WaageKaeufe, waagepunkte: WaagePunkte };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME */
import { AbsoluteFill, Img, staticFile } from "remotion";
export const WaageDeneme: React.FC = () => {
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["waagekalender", ["1. MORGEN", "WOCHE 1", "MONAT 1", "MONAT 3", "JAHR 5", "0", "VOM 1. JANUAR BIS JAHR 5"]],
    ["waagebia", ["STROMIMPULS", "FETT;WASSER;MUSKELN", "BERECHNET, NICHT GEMESSEN"]],
    ["waagelast", ["150", "180", "200", "0", "WITHINGS: BIS 150 KG"]],
    ["waageapps", ["WAAGE", "APPLE HEALTH;SAMSUNG HEALTH;FITBIT;MYFITNESSPAL", "DER ZETTEL KANN WEG"]],
    ["waagevarianten", ["200.000+ BEWERTUNGEN", "SCHWARZ;WEISS;GRAU", "MEHRERE VARIANTEN IN EINER ZAHL"]],
    ["waagenote", ["GUT (2,0)", "WIEGEN;KÖRPERANALYSE;HANDHABUNG", "GUT", "PLATZ 1 OHNE APP"]],
    ["waageboden", ["TEPPICH", "FLIESEN", "FESTER BODEN"]],
    ["waagekurve", ["JAN", "FEB", "MÄR", "DIE KURVE ZÄHLT"]],
    ["waagekaeufe", ["ETEKCITY:500;RENPHO:600;INES:800", "RENPHO", "MERK DIR DIE 600"]],
    ["waagepunkte", ["BLUETOOTH", "MEISTE KÄUFE", "LÄNGSTE GARANTIE", "ALLES IN EINER"]],
  ];
  const S = 125, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <Img src={staticFile("arkaB.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    {waageAnimasyon(L[i][0], "d", { x: 4, y: 16 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
