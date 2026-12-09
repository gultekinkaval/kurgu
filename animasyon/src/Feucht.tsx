/**
 * FEUCHT ANIMASYONLARI — 20_luftbefeuchter_de (Premium Auslese, Luftbefeuchter). Plan: video/20_.../promptlar/ANIMASYON_PLANI.md
 * Streu/Waage kabugu (Panel/Baslik/Buyuk "cizgi": arkasi bos, koyu kontur), surekli hareket. Renk: tema vurgu (sari).
 *
 *   feuchtsensor  sensor dalgalari odayi tarar, nem okumasi kendi kendine yukselir ve hedefte yavaslar   "ETIKET|ALT"
 *   feuchtmlh     iki kart: "28 m²" soner, "250 ml/h" olcu kabinda dolar ve one cikar                    "M2|MLH|ALT"
 *   feuchttitel   urun basligi satiri, kelimeler soner, tek kelime parlayip buyur                        "KELIME|ALT"
 *   feuchttasten  kalabalik kumanda, yalniz birkac tus yanar, sayac TOPLAM -> KULLANILAN                "TOPLAM|KULLANILAN|ALT"
 *   feuchtmass    cihaz silueti komodinde, yukseklik cizgisi + kilo etiketi                             "OLCU|AGIRLIK|ALT"
 *   feuchtknopf   doner dugme doner, bulut/sunucu soner ve ustu cizilir                                 "ETIKET|ALT"
 *   feuchtflaeche oda plani; tek deger m² dolar ("M2|ETIKET|ALT") · iki deger arasinda salinir ("A|B|ALT")
 *   feuchttechnik dampf/ultraschall/verdunst yan yana, secilen yanar                                     "TEKNIK|ETIKET|ALT"
 *   feuchtwasserhahn musluk + sertlik ibresi; hart = beyaz toz, weich = temiz                            "weich|hart|ETIKET|ALT"
 *   feuchtsiegel  not halkasi dolar + not cetveli + damga (logo yok)                                     "NOT|SOZ|ALT"
 *   feuchtwaage   terazide cihaz, gram + titreyen "?", genislik cetveli uzar                              "DEGER|ALT"
 *   feuchthygro   ibreli higrometre, ibre "?" uzerinde titrer, 40-60 yesil bant                          "DEGER|ETIKET|ALT"
 *   feuchtwatt    elektrik sayaci doner, su isiticisi kaynar, watt kutusu yanip soner                    "DEGER|ETIKET|ALT"
 */
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { isilti, kademe, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";

const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const SOLUK = "rgba(255,255,255,0.6)";
const GUMUS = "rgba(226,230,236,0.98)";
const MAVI = "rgba(130,200,255,0.98)";
const TX = { fontFamily: "Archivo, Arial", fill: "#fff" } as const;
const sayi = (s: string) => { const v = parseFloat((s || "").replace(/\./g, "").replace(",", ".")); return isNaN(v) ? 0 : v; };

const AltYazi: React.FC<{ t: string; A: (p: number, q: number, c: number, d: number) => number; t0?: number; renk?: string; boy?: number }> =
  ({ t, A, t0 = 46, renk, boy = 36 }) => t ? (
  <div style={{ opacity: A(t0, t0 + 10, 0, 1), transform: `translateY(${(1 - A(t0, t0 + 10, 0, 1)) * 8}px)`, marginTop: 10 }}>
    <Buyuk t={t} renk={renk ?? vurgu()} boy={Math.min(boy, Math.floor(820 / Math.max(1, t.length)))} />
  </div>) : null;

/* nemlendirici simgesi: govde + ekran + yukselen buhar */
const Cihaz: React.FC<{ x: number; y: number; s: number; f: number; renk: string; buhar?: number }> = ({ x, y, s, f, renk, buhar = 1 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 5 }, (_, k) => {
      const t = ((f * 0.9 + k * 14) % 70) / 70;
      return <circle key={k} cx={Math.sin((f + k * 20) / 9) * 6 * t} cy={-s * 1.05 - t * s * 1.3} r={s * (0.12 + t * 0.22)}
        fill="rgba(255,255,255,0.55)" opacity={(1 - t) * 0.7 * buhar} />;
    })}
    <path d={`M ${-s * 0.55} ${-s} Q 0 ${-s * 1.12} ${s * 0.55} ${-s} L ${s * 0.6} ${s * 0.6} Q 0 ${s * 0.7} ${-s * 0.6} ${s * 0.6} Z`}
      fill="rgba(255,255,255,0.05)" stroke={GUMUS} strokeWidth={2.6} strokeLinejoin="round" />
    <rect x={-s * 0.3} y={s * 0.12} width={s * 0.6} height={s * 0.26} rx={s * 0.08} fill="rgba(0,0,0,0.5)" stroke={renk} strokeWidth={2} />
  </g>
);

/* 1. FEUCHTSENSOR — cihaz olcer, nem kendiliginden hedefe yaklasir */
export const FeuchtSensor: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const etiket = parca[0] || "AUTOMATIK", alt = parca[1] || "";
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  // nem: 32 -> 50, hedefe yaklastikca yavaslar (ustel), sonra hafif salinir
  const t = Math.max(0, f - 12);
  const nem = 32 + 18 * (1 - Math.exp(-t / 22)) + (t > 60 ? Math.sin(t / 9) * 0.4 : 0);
  const buhar = Math.max(0.15, 1 - (nem - 32) / 18 * 0.85);   // hedefe yakinken buhar azalir
  const yaklas = nem > 48.5;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      <Cihaz x={80} y={110} s={48} f={f} renk={V} buhar={buhar * A(4, 14, 0, 1)} />
      {/* sensor dalgalari odaya yayilir */}
      {[0, 1, 2, 3].map(k => {
        const q = ((f + k * 11) % 44) / 44;
        return <path key={k} d={`M ${130 + q * 160} ${40 - q * 30} Q ${150 + q * 200} ${100} ${130 + q * 160} ${160 + q * 30}`}
          fill="none" stroke={MAVI} strokeWidth={3} opacity={(1 - q) * 0.8 * A(8, 18, 0, 1)} style={{ filter: parla(MAVI, 4) }} />;
      })}
      {/* olcum: yuzde gostergesi */}
      <g transform="translate(420 92)" opacity={A(10, 20, 0, 1)}>
        <circle r={70} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={12} />
        <circle r={70} fill="none" stroke={yaklas ? V : MAVI} strokeWidth={12} strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 70} strokeDashoffset={2 * Math.PI * 70 * (1 - nem / 100)} transform="rotate(-90)"
          style={{ filter: parla(yaklas ? V : MAVI, 6) }} />
        {/* hedef cizgisi 50 % */}
        <line x1={0} y1={-58} x2={0} y2={-84} stroke={V} strokeWidth={3} transform="rotate(180)" />
        <text x={0} y={10} textAnchor="middle" {...TX} fontSize={48} fontWeight={900} style={{ textShadow: isilti() }}>{Math.round(nem)}</text>
        <text x={0} y={38} textAnchor="middle" {...TX} fontSize={16} fontWeight={700} fill={SOLUK} letterSpacing="0.2em">% RH</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={40} />
  </Panel></Sar>);
};

/* 2. FEUCHTMLH — m² soner, ml/h olcu kabinda dolar */
export const FeuchtMlh: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const m2 = parca[0] || "28", mlh = sayi(parca[1] || "250"), alt = parca[2] || "";
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const sonuk = A(26, 40, 1, 0.32);         // m² karti geri cekilir
  const dol = A(22, 58, 0, 1);              // olcu kabi dolar
  const say = Math.round(mlh * dol);
  const one = A(40, 52, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="WAS ZÄHLT WIRKLICH" />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      {/* m² karti */}
      <g transform={`translate(110 90) scale(${1 - 0.12 * (1 - sonuk)})`} opacity={sonuk * A(4, 14, 0, 1)}>
        <rect x={-90} y={-62} width={180} height={124} rx={12} fill="rgba(255,255,255,0.04)" stroke={GUMUS} strokeWidth={2.4} />
        <text x={0} y={14} textAnchor="middle" {...TX} fontSize={54} fontWeight={900} style={{ textShadow: isilti() }}>{m2}</text>
        <text x={0} y={46} textAnchor="middle" {...TX} fontSize={20} fontWeight={700} fill={SOLUK} letterSpacing="0.16em">m²</text>
        {sonuk < 0.6 && <line x1={-70} y1={48} x2={70} y2={-40} stroke="rgba(255,255,255,0.5)" strokeWidth={3} />}
      </g>
      {/* ok */}
      <path d="M 220 90 L 262 90 M 250 78 L 264 90 L 250 102" fill="none" stroke={V} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"
        opacity={A(20, 28, 0, 1)} />
      {/* olcu kabi */}
      <g transform={`translate(330 90) scale(${1 + 0.06 * one})`} opacity={A(14, 24, 0, 1)}>
        <defs><clipPath id={`kab${bas}`}><path d="M -40 -64 L 40 -64 L 34 66 L -34 66 Z" /></clipPath></defs>
        <g clipPath={`url(#kab${bas})`}>
          <rect x={-50} y={66 - 130 * dol} width={100} height={130} fill={MAVI} opacity={0.45} />
          <path d={`M -50 ${66 - 130 * dol} q 12 ${-6} 25 0 t 25 0 t 25 0 t 25 0`} transform={`translate(${-(f % 25)} 0)`} fill="none" stroke={MAVI} strokeWidth={3} />
        </g>
        <path d="M -40 -64 L 40 -64 L 34 66 L -34 66 Z" fill="none" stroke={GUMUS} strokeWidth={2.6} strokeLinejoin="round" />
        {[0.25, 0.5, 0.75].map((q, k) => <line key={k} x1={-36} x2={-22} y1={66 - 130 * q} y2={66 - 130 * q} stroke={SOLUK} strokeWidth={2} />)}
      </g>
      <g transform="translate(470 90)" opacity={A(22, 30, 0, 1)}>
        <text x={0} y={12} textAnchor="middle" {...TX} fontSize={58} fontWeight={900} fill={one > 0.5 ? V : "#fff"}
          style={{ textShadow: isilti(), filter: one > 0.5 ? parla(V, 5) : undefined }}>{say}</text>
        <text x={0} y={44} textAnchor="middle" {...TX} fontSize={20} fontWeight={700} fill={SOLUK} letterSpacing="0.16em">ml / h</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={52} />
  </Panel></Sar>);
};

/* 3. FEUCHTTITEL — basligin kelimeleri soner, tek kelime kalir ve buyur */
export const FeuchtTitel: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const kelime = parca[0] || "FEUCHTIGKEITSSENSOR", alt = parca[1] || "";
  const EN = 640, BOY = 280, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const diger = ["Luftbefeuchter", "3 L", "Top-Fill", "leise", "30 Std."];
  const son = A(18, 34, 1, 0.12);
  const buyu = A(30, 46, 0, 1);
  const tara = Math.min(1, Math.max(0, (f - 6) / 22));   // isaretci basligi tarar
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="IM PRODUKTTITEL" />
    <div style={{ position: "relative", height: 150, width: EN - 44 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px", fontFamily: "Archivo, Arial", fontSize: 26, fontWeight: 700, color: "#fff",
        textShadow: isilti(), opacity: A(2, 12, 0, 1) }}>
        {diger.slice(0, 2).map((d, i) => <span key={i} style={{ opacity: son }}>{d}</span>)}
        <span style={{ color: V, opacity: 1 - buyu, filter: parla(V, 4) }}>{kelime[0] + kelime.slice(1).toLowerCase()}</span>
        {diger.slice(2).map((d, i) => <span key={i} style={{ opacity: son }}>{d}</span>)}
      </div>
      {/* tarama cizgisi */}
      <div style={{ position: "absolute", left: tara * (EN - 60), top: 0, width: 3, height: 70, background: V, boxShadow: `0 0 10px ${V}`,
        opacity: tara > 0 && tara < 1 ? 0.9 : 0 }} />
      {/* buyuyen tek kelime */}
      <div style={{ position: "absolute", left: 0, top: 68, opacity: buyu, transform: `scale(${0.7 + 0.3 * buyu})`, transformOrigin: "left center" }}>
        <Buyuk t={kelime} renk={V} boy={Math.min(54, Math.floor(740 / Math.max(1, kelime.length)))} />
      </div>
    </div>
    <AltYazi t={alt} A={A} t0={46} />
  </Panel></Sar>);
};

/* 4. FEUCHTTASTEN — kalabalik kumanda, yalniz birkac tus yanar */
export const FeuchtTasten: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const toplam = Math.max(4, Math.round(sayi(parca[0] || "40"))), kul = Math.max(1, Math.round(sayi(parca[1] || "3"))), alt = parca[2] || "";
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const sut = 5, sat = Math.ceil(toplam / sut);
  const yanan = new Set([2, 7, 12].slice(0, kul).map(i => Math.min(toplam - 1, i)));
  const sec = A(26, 40, 0, 1);                        // digerleri soner, kullanilanlar parlar
  const sayac = Math.round(toplam - (toplam - kul) * A(26, 44, 0, 1));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="FERNBEDIENUNG" />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      <g transform="translate(40 4)">
        <rect x={0} y={0} width={sut * 22 + 16} height={Math.min(172, sat * 18 + 22)} rx={18} fill="rgba(255,255,255,0.04)" stroke={GUMUS} strokeWidth={2.6} />
        {Array.from({ length: toplam }, (_, i) => {
          const c = i % sut, r = Math.floor(i / sut), on = yanan.has(i);
          const gor = A(4 + i * 0.35, 8 + i * 0.35, 0, 1);
          const op = on ? 1 : 1 - 0.75 * sec;
          const nab = on && sec > 0.5 ? 0.5 + 0.5 * Math.sin(f / 4) : 0;
          return <rect key={i} x={10 + c * 22} y={14 + r * Math.min(18, 150 / sat)} width={16} height={Math.min(11, 130 / sat)} rx={3}
            fill={on && sec > 0.3 ? V : "rgba(255,255,255,0.55)"} opacity={gor * op} style={on && sec > 0.3 ? { filter: parla(V, 3 + 4 * nab) } : undefined} />;
        })}
      </g>
      <g transform="translate(330 96)" opacity={A(12, 22, 0, 1)}>
        <text x={0} y={10} textAnchor="middle" {...TX} fontSize={72} fontWeight={900} fill={sec > 0.6 ? V : "#fff"} style={{ textShadow: isilti() }}>{sayac}</text>
        <text x={0} y={42} textAnchor="middle" {...TX} fontSize={17} fontWeight={700} fill={SOLUK} letterSpacing="0.18em">{sec > 0.6 ? "BENUTZT" : "TASTEN"}</text>
      </g>
      <g transform="translate(470 96)" opacity={A(30, 40, 0, 1)}>
        <text x={0} y={0} textAnchor="middle" {...TX} fontSize={22} fontWeight={700} fill={SOLUK}>von</text>
        <text x={0} y={30} textAnchor="middle" {...TX} fontSize={34} fontWeight={900} style={{ textShadow: isilti() }}>{toplam}</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

/* 5. FEUCHTMASS — cihaz silueti, yukseklik cizgisi + kilo, komodin uzerinde */
export const FeuchtMass: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const olcu = parca[0] || "30 CM", agir = parca[1] || "1 KG", alt = parca[2] || "";
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const cik1 = A(10, 30, 0, 1), kilo = A(30, 42, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="KLEIN GENUG" />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      <g transform="translate(70 0)">
      {/* komodin */}
      <g opacity={A(2, 10, 0, 1)}>
        <rect x={40} y={150} width={260} height={14} rx={3} fill="rgba(255,255,255,0.05)" stroke={GUMUS} strokeWidth={2.4} />
        <line x1={60} y1={164} x2={60} y2={180} stroke={GUMUS} strokeWidth={2.4} /><line x1={280} y1={164} x2={280} y2={180} stroke={GUMUS} strokeWidth={2.4} />
      </g>
      <Cihaz x={170} y={92} s={56} f={f} renk={V} buhar={A(6, 16, 0, 1)} />
      {/* yukseklik cizgisi */}
      <g stroke={V} strokeWidth={3} style={{ filter: parla(V, 4) }}>
        <line x1={110} y1={150} x2={110} y2={150 - 120 * cik1} />
        <line x1={100} y1={150} x2={120} y2={150} />
        {cik1 > 0.98 && <line x1={100} y1={30} x2={120} y2={30} />}
      </g>
      <text x={96} y={96} textAnchor="end" {...TX} fontSize={34} fontWeight={900} opacity={A(24, 32, 0, 1)} style={{ textShadow: isilti() }}>{olcu}</text>
      {/* kilo etiketi */}
      <g transform={`translate(350 ${70 + (1 - kilo) * -20})`} opacity={kilo}>
        <path d="M -60 -10 L -30 -40 L 30 -40 L 60 -10 L 60 50 L -60 50 Z" fill="rgba(255,255,255,0.05)" stroke={GUMUS} strokeWidth={2.4} strokeLinejoin="round" />
        <circle cx={0} cy={-26} r={7} fill="none" stroke={GUMUS} strokeWidth={2.4} />
        <text x={0} y={30} textAnchor="middle" {...TX} fontSize={34} fontWeight={900} fill={V} style={{ textShadow: isilti() }}>{agir}</text>
      </g>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

/* 6. FEUCHTKNOPF — doner dugme doner, bulut/sunucu soner ve ustu cizilir */
export const FeuchtKnopf: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const etiket = parca[0] || "KEIN SERVER", alt = parca[1] || "";
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const aci = -120 + 240 * (0.5 + 0.5 * Math.sin(f / 18));     // dugme surekli ileri-geri doner
  const son = A(18, 30, 1, 0.3), ciz = A(26, 38, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      {/* doner dugme */}
      <g transform="translate(110 90)" opacity={A(2, 10, 0, 1)}>
        <path d="M -64 40 A 75 75 0 1 1 64 40" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={8} strokeLinecap="round" />
        <path d={`M -64 40 A 75 75 0 ${aci > 60 ? 1 : 0} 1 ${75 * Math.sin((aci * Math.PI) / 180)} ${-75 * Math.cos((aci * Math.PI) / 180)}`}
          fill="none" stroke={V} strokeWidth={8} strokeLinecap="round" style={{ filter: parla(V, 5) }} />
        <circle r={52} fill="rgba(255,255,255,0.06)" stroke={GUMUS} strokeWidth={3} />
        <g transform={`rotate(${aci})`}><line x1={0} y1={-18} x2={0} y2={-44} stroke={V} strokeWidth={6} strokeLinecap="round" /></g>
        <text x={-64} y={64} textAnchor="middle" {...TX} fontSize={15} fontWeight={700} fill={SOLUK}>MIN</text>
        <text x={64} y={64} textAnchor="middle" {...TX} fontSize={15} fontWeight={700} fill={SOLUK}>MAX</text>
      </g>
      {/* bulut + sunucu */}
      <g transform="translate(390 86)" opacity={A(6, 14, 0, 1) * son}>
        <path d="M -70 20 Q -90 20 -88 0 Q -86 -22 -60 -20 Q -52 -50 -18 -46 Q 10 -64 34 -40 Q 70 -44 72 -10 Q 92 -6 88 14 Q 86 24 70 24 Z"
          fill="rgba(255,255,255,0.05)" stroke={GUMUS} strokeWidth={2.6} strokeLinejoin="round" />
        {[0, 1, 2].map(k => <rect key={k} x={-26} y={-24 + k * 14} width={52} height={10} rx={2} fill="none" stroke={GUMUS} strokeWidth={2} />)}
        {[0, 1, 2].map(k => <circle key={k} cx={18} cy={-19 + k * 14} r={2} fill={son > 0.6 ? "rgba(140,235,160,0.98)" : "rgba(255,255,255,0.3)"} />)}
      </g>
      <g stroke="rgba(255,92,80,0.98)" strokeWidth={6} strokeLinecap="round" style={{ filter: parla("rgba(255,92,80,0.98)", 4) }}>
        <line x1={300} y1={20} x2={300 + 180 * ciz} y2={20 + 130 * ciz} />
      </g>
      <text x={390} y={164} textAnchor="middle" {...TX} fontSize={18} fontWeight={700} fill={SOLUK} letterSpacing="0.14em" opacity={ciz}>KEINE APP · KEIN UPDATE</text>
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

/* 7. FEUCHTFLAECHE — oda plani; tek deger: m² sayarak dolar · iki deger: A <-> B arasinda gidip gelir, "?" */
export const FeuchtFlaeche: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ikili = parca.length >= 3 && !isNaN(parseFloat(parca[1])) && /^\s*[\d.,]+\s*$/.test(parca[1]);
  const a = sayi(parca[0] || "17"), b = ikili ? sayi(parca[1]) : a;
  const etiket = ikili ? "WELCHE FLÄCHE?" : (parca[1] || "FLÄCHE"), alt = ikili ? parca[2] || "" : parca[2] || "";
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const maks = Math.max(a, b) * 1.15;
  // ikili: 0..1 arasinda yavas salinim; tekli: 0 -> a dolum
  const sal = ikili ? 0.5 - 0.5 * Math.cos(Math.max(0, f - 14) / 16) : 0;
  const deger = ikili ? a + (b - a) * sal : a * A(10, 40, 0, 1);
  const oran = Math.sqrt(deger / maks);
  const OW = 240, OH = 150;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      <g transform="translate(20 12)">
        {/* dis duvar = en buyuk deger */}
        <rect x={0} y={0} width={OW} height={OH} fill="rgba(255,255,255,0.03)" stroke={GUMUS} strokeWidth={2.6} strokeDasharray={ikili ? "8 6" : undefined} />
        {/* dolan alan */}
        <rect x={0} y={OH - OH * oran} width={OW * oran} height={OH * oran} fill={V} opacity={0.22} />
        <rect x={0} y={OH - OH * oran} width={OW * oran} height={OH * oran} fill="none" stroke={V} strokeWidth={3} style={{ filter: parla(V, 5) }} />
        {/* kapi + yatak simgesi */}
        <path d={`M ${OW - 46} ${OH} A 30 30 0 0 1 ${OW - 16} ${OH - 30}`} fill="none" stroke={SOLUK} strokeWidth={2} />
        <rect x={14} y={OH - 44} width={46} height={30} rx={4} fill="none" stroke={SOLUK} strokeWidth={2} />
        {/* cihaz noktasi + nem halkasi */}
        {[0, 1, 2].map(k => { const q = ((f + k * 15) % 45) / 45; return <circle key={k} cx={30} cy={20} r={6 + q * 60 * oran} fill="none" stroke={MAVI} strokeWidth={2} opacity={(1 - q) * 0.7} />; })}
        <circle cx={30} cy={20} r={6} fill={MAVI} />
      </g>
      <g transform="translate(400 80)" opacity={A(8, 18, 0, 1)}>
        <text x={0} y={10} textAnchor="middle" {...TX} fontSize={64} fontWeight={900} fill={V} style={{ textShadow: isilti() }}>{Math.round(deger)}</text>
        <text x={0} y={42} textAnchor="middle" {...TX} fontSize={20} fontWeight={700} fill={SOLUK} letterSpacing="0.16em">m²</text>
        {ikili && <text x={0} y={80} textAnchor="middle" {...TX} fontSize={20} fontWeight={700} fill="#fff" opacity={A(20, 30, 0, 1)}>{`${Math.round(a)} ODER ${Math.round(b)} ?`}</text>}
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

/* 8. FEUCHTTECHNIK — uc teknik yan yana, biri yanar: dampf | ultraschall | verdunst */
export const FeuchtTechnik: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const sec = (parca[0] || "ultraschall").toLowerCase(), etiket = parca[1] || "", alt = parca[2] || "";
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const L: [string, string, string][] = [["dampf", "DAMPF", "heiß"], ["ultraschall", "ULTRASCHALL", "kalter Nebel"], ["verdunst", "VERDUNSTER", "unsichtbar"]];
  const vurgu1 = A(20, 32, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket || "DREI TECHNIKEN"} />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      {L.map(([k, ad, ozl], i) => {
        const x = 90 + i * 190, on = sec.startsWith(k.slice(0, 5));
        const op = on ? 1 : 1 - 0.65 * vurgu1;
        const renk = on && vurgu1 > 0.3 ? V : GUMUS;
        return (<g key={k} transform={`translate(${x} 0)`} opacity={A(2 + i * 4, 12 + i * 4, 0, 1) * op}>
          {/* kap */}
          <path d="M -40 70 L 40 70 L 34 130 L -34 130 Z" fill="rgba(255,255,255,0.04)" stroke={renk} strokeWidth={2.6} strokeLinejoin="round"
            style={on && vurgu1 > 0.3 ? { filter: parla(V, 4) } : undefined} />
          <rect x={-32} y={100} width={64} height={28} fill={MAVI} opacity={0.35} />
          {k === "dampf" && <>
            {[-14, 0, 14].map((dx, j) => <circle key={j} cx={dx} cy={112 - ((f * 1.4 + j * 9) % 14)} r={3} fill="#fff" opacity={0.7} />)}
            {[0, 1, 2].map(j => { const q = ((f + j * 12) % 36) / 36; return <path key={j} d={`M ${-10 + j * 10} ${66 - q * 50} q 8 -8 0 -16 q -8 -8 0 -16`} fill="none" stroke="rgba(255,160,120,0.9)" strokeWidth={3} opacity={1 - q} />; })}
            <path d="M -30 140 q 10 8 20 0 t 20 0 t 20 0" fill="none" stroke="rgba(255,120,80,0.95)" strokeWidth={3} />
          </>}
          {k === "ultraschall" && <>
            <ellipse cx={0} cy={124} rx={14} ry={3} fill={renk} />
            {[0, 1, 2].map(j => <path key={j} d={`M ${-12 - j * 6} ${118 - j * 6} q ${12 + j * 6} ${-6} ${24 + j * 12} 0`} fill="none" stroke={MAVI} strokeWidth={2} opacity={0.5 + 0.5 * Math.sin(f / 2 + j)} />)}
            {Array.from({ length: 6 }, (_, j) => { const q = ((f * 0.8 + j * 8) % 48) / 48; return <circle key={j} cx={Math.sin(j * 2 + f / 10) * 10 * q} cy={66 - q * 60} r={4 + q * 10} fill="rgba(255,255,255,0.6)" opacity={(1 - q) * 0.8} />; })}
          </>}
          {k === "verdunst" && <>
            <rect x={-26} y={78} width={52} height={22} rx={3} fill="none" stroke={renk} strokeWidth={2} />
            {[0, 1, 2, 3].map(j => <line key={j} x1={-22 + j * 14} y1={80} x2={-22 + j * 14} y2={98} stroke={MAVI} strokeWidth={2} />)}
            <g transform={`translate(0 40) rotate(${f * 12})`}>{[0, 120, 240].map(r => <path key={r} d="M 0 0 L 4 -16 L -4 -16 Z" transform={`rotate(${r})`} fill={renk} />)}</g>
            {[0, 1, 2].map(j => { const q = ((f + j * 10) % 30) / 30; return <line key={j} x1={-20 + j * 20} y1={30 - q * 30} x2={-20 + j * 20} y2={20 - q * 30} stroke="rgba(255,255,255,0.35)" strokeWidth={2} opacity={1 - q} />; })}
          </>}
          <text x={0} y={160} textAnchor="middle" {...TX} fontSize={17} fontWeight={800} fill={on && vurgu1 > 0.3 ? V : "#fff"} letterSpacing="0.06em">{ad}</text>
          <text x={0} y={180} textAnchor="middle" {...TX} fontSize={14} fontWeight={600} fill={SOLUK}>{ozl}</text>
        </g>);
      })}
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

/* 9. FEUCHTWASSERHAHN — musluktan damla, sertlik gostergesi; hart: sis beyaz toz birakir */
export const FeuchtWasserhahn: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const sert = (parca[0] || "weich").toLowerCase().startsWith("h"), etiket = parca[1] || "WASSERHAHN-FRAGE", alt = parca[2] || "";
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const ibre = A(14, 34, 0, 1) * (sert ? 0.88 : 0.12);       // 0 weich .. 1 hart
  const toz = sert ? A(34, 56, 0, 1) : 0;
  const temiz = !sert ? A(34, 44, 0, 1) : 0;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      {/* musluk */}
      <g transform="translate(40 20)" opacity={A(2, 10, 0, 1)} stroke={GUMUS} strokeWidth={3} fill="none" strokeLinecap="round">
        <path d="M 0 0 L 60 0 Q 80 0 80 20 L 80 34" />
        <line x1={20} y1={-10} x2={40} y2={-10} />
        <line x1={30} y1={-10} x2={30} y2={0} />
      </g>
      {[0, 1, 2].map(j => { const q = ((f * 1.1 + j * 10) % 30) / 30; return <path key={j} d="M 0 -7 Q 6 2 0 6 Q -6 2 0 -7 Z" transform={`translate(120 ${62 + q * 70})`} fill={MAVI} opacity={1 - q * 0.6} />; })}
      {/* sertlik gostergesi */}
      <g transform="translate(250 120)" opacity={A(8, 16, 0, 1)}>
        <path d="M -80 0 A 80 80 0 0 1 80 0" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={12} />
        <path d="M -80 0 A 80 80 0 0 1 -28 -75" fill="none" stroke="rgba(140,235,160,0.9)" strokeWidth={12} />
        <path d="M 28 -75 A 80 80 0 0 1 80 0" fill="none" stroke="rgba(255,92,80,0.9)" strokeWidth={12} />
        <g transform={`rotate(${-90 + 180 * ibre})`}><line x1={0} y1={0} x2={0} y2={-66} stroke="#fff" strokeWidth={4} strokeLinecap="round" /></g>
        <circle r={7} fill="#fff" />
        <text x={-80} y={26} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} fill="rgba(140,235,160,0.98)">WEICH</text>
        <text x={80} y={26} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} fill="rgba(255,92,80,0.98)">HART</text>
      </g>
      {/* yuzey: toz ya da temiz */}
      <g transform="translate(400 40)" opacity={A(24, 32, 0, 1)}>
        <rect x={0} y={60} width={150} height={10} rx={2} fill="rgba(255,255,255,0.08)" stroke={GUMUS} strokeWidth={2} />
        {Array.from({ length: 22 }, (_, j) => <circle key={j} cx={8 + (j * 37) % 140} cy={56 - (j % 3) * 2} r={2.2} fill="#fff" opacity={toz * (0.5 + 0.5 * ((j * 7) % 3) / 2)} />)}
        {Array.from({ length: 5 }, (_, j) => { const q = ((f + j * 9) % 45) / 45; return <circle key={j} cx={40 + j * 18} cy={50 - q * 50} r={5 + q * 8} fill="rgba(255,255,255,0.5)" opacity={(1 - q) * 0.6} />; })}
        {temiz > 0 && <path d="M 56 96 L 70 110 L 98 84" fill="none" stroke="rgba(140,235,160,0.98)" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={60} strokeDashoffset={60 * (1 - temiz)} />}
        {toz > 0.4 && <text x={75} y={110} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} fill="#fff" opacity={toz}>WEISSER STAUB</text>}
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={46} />
  </Panel></Sar>);
};

/* 10. FEUCHTSIEGEL — genel not damgasi (logo yok): halka dolar, not sayar, SOZ oturur */
export const FeuchtSiegel: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const not = parca[0] || "1,9", soz = parca[1] || "GUT", alt = parca[2] || "";
  const hedef = sayi(not), basla = 5.0;
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const dol = A(6, 34, 0, 1);
  const deger = basla + (hedef - basla) * dol;
  const yazi = deger.toFixed(1).replace(".", ",");
  const damga = A(34, 40, 0, 1), sars = damga > 0 && damga < 1 ? Math.sin(damga * Math.PI) * 0.12 : 0;
  const R = 70, C = 2 * Math.PI * R;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="TESTERGEBNIS" />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      <g transform={`translate(110 88) scale(${1 + sars})`} opacity={A(2, 10, 0, 1)}>
        <circle r={R} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.16)" strokeWidth={10} />
        <circle r={R} fill="none" stroke={V} strokeWidth={10} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - dol)}
          transform="rotate(-90)" style={{ filter: parla(V, 5) }} />
        {Array.from({ length: 24 }, (_, k) => <line key={k} x1={0} y1={-R - 14} x2={0} y2={-R - 20} stroke={GUMUS} strokeWidth={2}
          transform={`rotate(${k * 15 + f * 0.6})`} opacity={0.6} />)}
        <text x={0} y={18} textAnchor="middle" {...TX} fontSize={54} fontWeight={900} style={{ textShadow: isilti() }}>{yazi}</text>
        <text x={0} y={44} textAnchor="middle" {...TX} fontSize={15} fontWeight={700} fill={SOLUK} letterSpacing="0.16em">NOTE</text>
      </g>
      {/* not cetveli 1..5 */}
      <g transform="translate(240 40)" opacity={A(8, 16, 0, 1)}>
        {[1, 2, 3, 4, 5].map((n, k) => <g key={n}>
          <rect x={k * 60} y={0} width={54} height={14} rx={3} fill={n === 2 ? V : "rgba(255,255,255,0.12)"} opacity={n === 2 ? 0.9 : 1} />
          <text x={k * 60 + 27} y={36} textAnchor="middle" {...TX} fontSize={16} fontWeight={700} fill={SOLUK}>{n}</text>
        </g>)}
        <path d="M 0 -8 L 8 -18 L -8 -18 Z" transform={`translate(${(deger - 1) * 60 + 27 - 27 * 0} 0)`} fill="#fff" />
      </g>
      {/* damga */}
      <g transform={`translate(390 128) rotate(-8) scale(${0.6 + 0.4 * damga + sars})`} opacity={damga}>
        <rect x={-92} y={-30} width={184} height={60} rx={8} fill="rgba(0,0,0,0.25)" stroke={V} strokeWidth={4} style={{ filter: parla(V, 6) }} />
        <text x={0} y={16} textAnchor="middle" {...TX} fontSize={44} fontWeight={900} fill={V} letterSpacing="0.1em">{soz}</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

/* 11. FEUCHTWAAGE — terazi: kefede gram degeri + soru isareti titrer, yaninda genislik cetveli uzar */
export const FeuchtWaage: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const deger = parca[0] || "2,92 G?", alt = parca[1] || "";
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const kon = A(4, 16, 0, 1), cet = A(18, 38, 0, 1);
  const salla = Math.sin(f / 5) * 3 * (1 - A(20, 40, 0, 0.7));
  const titre = Math.sin(f * 1.3) * 2;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="GEWICHT LAUT TABELLE" />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      {/* dijital terazi */}
      <g transform="translate(130 0)" opacity={A(2, 10, 0, 1)}>
        <rect x={-110} y={120} width={220} height={36} rx={10} fill="rgba(255,255,255,0.05)" stroke={GUMUS} strokeWidth={2.6} />
        <rect x={-60} y={128} width={120} height={22} rx={4} fill="rgba(0,0,0,0.5)" stroke={V} strokeWidth={2} />
        <text x={0} y={145} textAnchor="middle" {...TX} fontSize={18} fontWeight={900} fill={V} style={{ filter: parla(V, 4) }}>{deger.replace("?", "").trim()}</text>
        <line x1={-100} y1={116} x2={100} y2={116} stroke={GUMUS} strokeWidth={3} />
        {/* kefede cihaz, yukaridan iner */}
        <g transform={`translate(0 ${-50 * (1 - kon) + salla})`} opacity={kon}>
          <Cihaz x={0} y={64} s={46} f={f} renk={V} buhar={0} />
        </g>
        <text x={78} y={56} textAnchor="middle" {...TX} fontSize={56} fontWeight={900} fill={V} opacity={A(20, 28, 0, 1)}
          transform={`rotate(${titre} 78 40)`} style={{ textShadow: isilti() }}>?</text>
      </g>
      {/* genislik cetveli */}
      <g transform="translate(300 60)" opacity={A(16, 24, 0, 1)}>
        <line x1={0} y1={0} x2={230 * cet} y2={0} stroke={V} strokeWidth={4} style={{ filter: parla(V, 4) }} />
        <line x1={0} y1={-12} x2={0} y2={12} stroke={V} strokeWidth={4} />
        {cet > 0.98 && <line x1={230} y1={-12} x2={230} y2={12} stroke={V} strokeWidth={4} />}
        {Array.from({ length: 9 }, (_, k) => <line key={k} x1={k * 28.75} y1={0} x2={k * 28.75} y2={k % 2 ? 6 : 10} stroke={GUMUS} strokeWidth={2} opacity={cet * 28.75 * 8 >= k * 28.75 ? 1 : 0} />)}
        <text x={115} y={48} textAnchor="middle" {...TX} fontSize={40} fontWeight={900} opacity={A(30, 40, 0, 1)} style={{ textShadow: isilti() }}>{`${Math.round(40 * cet)} CM`}</text>
        <text x={115} y={80} textAnchor="middle" {...TX} fontSize={16} fontWeight={700} fill={SOLUK} letterSpacing="0.14em" opacity={A(34, 42, 0, 1)}>BREITE</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

/* 12. FEUCHTHYGRO — ibreli higrometre; ibre "?" uzerinde titrer, 40-60 yesil bant; deger verilirse oraya oturur */
export const FeuchtHygro: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const dg = parca[0] || "?", etiket = parca[1] || "LUFTFEUCHTE", alt = parca[2] || "";
  const bilinmez = !/\d/.test(dg), hedef = bilinmez ? 50 : sayi(dg);
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu(); const YESIL = "rgba(140,235,160,0.95)";
  const gir = A(6, 26, 0, 1);
  const deger = bilinmez ? 20 + (hedef - 20) * gir + Math.sin(f / 3.2) * 16 * gir + Math.sin(f / 1.7) * 4 : 20 + (hedef - 20) * gir;
  const aci = -120 + 240 * (Math.max(0, Math.min(100, deger)) / 100);
  const R = 78;
  const yay = (a0: number, a1: number) => {
    const r = (a: number) => ((a - 90) * Math.PI) / 180;
    return `M ${R * Math.cos(r(a0))} ${R * Math.sin(r(a0))} A ${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${R * Math.cos(r(a1))} ${R * Math.sin(r(a1))}`;
  };
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket} />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      <g transform="translate(130 100)" opacity={A(2, 10, 0, 1)}>
        <circle r={R + 16} fill="rgba(255,255,255,0.04)" stroke={GUMUS} strokeWidth={3} />
        <path d={yay(-120, 120)} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={10} />
        <path d={yay(-24, 24)} fill="none" stroke={YESIL} strokeWidth={10} style={{ filter: parla(YESIL, 4) }} />
        {Array.from({ length: 11 }, (_, k) => { const a = ((-120 + k * 24 - 90) * Math.PI) / 180;
          return <line key={k} x1={(R - 14) * Math.cos(a)} y1={(R - 14) * Math.sin(a)} x2={(R - 6) * Math.cos(a)} y2={(R - 6) * Math.sin(a)} stroke={GUMUS} strokeWidth={2} />; })}
        <text x={-R + 6} y={R - 6} textAnchor="middle" {...TX} fontSize={14} fontWeight={700} fill={SOLUK}>0</text>
        <text x={R - 6} y={R - 6} textAnchor="middle" {...TX} fontSize={14} fontWeight={700} fill={SOLUK}>100</text>
        <g transform={`rotate(${aci})`}><line x1={0} y1={10} x2={0} y2={-R + 8} stroke={V} strokeWidth={4} strokeLinecap="round" style={{ filter: parla(V, 4) }} /></g>
        <circle r={8} fill={V} />
        <text x={0} y={46} textAnchor="middle" {...TX} fontSize={15} fontWeight={700} fill={SOLUK} letterSpacing="0.14em">% rF</text>
      </g>
      <g transform="translate(390 90)" opacity={A(12, 22, 0, 1)}>
        <text x={0} y={10} textAnchor="middle" {...TX} fontSize={74} fontWeight={900} fill={V} style={{ textShadow: isilti() }}>
          {bilinmez ? "?" : `${Math.round(deger)} %`}</text>
        <text x={0} y={52} textAnchor="middle" {...TX} fontSize={18} fontWeight={800} fill={YESIL} letterSpacing="0.1em" opacity={A(24, 34, 0, 1)}>GRÜNER BEREICH</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

/* 13. FEUCHTWATT — elektrik sayaci doner, watt kutusu "?" yanip soner, su isiticisi kopurur */
export const FeuchtWatt: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const dg = parca[0] || "?", etiket = parca[1] || "WATT", alt = parca[2] || "";
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const V = vurgu();
  const yan = 0.55 + 0.45 * Math.abs(Math.sin(f / 6));
  const kwh = (12345.6 + f * 0.37).toFixed(1).replace(".", ",").padStart(7, "0");
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`STROM · ${etiket}`} />
    <svg width={EN - 44} height={180} style={{ overflow: "visible" }}>
      {/* sayac */}
      <g transform="translate(20 14)" opacity={A(2, 10, 0, 1)}>
        <rect x={0} y={0} width={180} height={150} rx={12} fill="rgba(255,255,255,0.04)" stroke={GUMUS} strokeWidth={2.6} />
        <rect x={16} y={18} width={148} height={34} rx={4} fill="rgba(0,0,0,0.5)" stroke={GUMUS} strokeWidth={2} />
        <text x={90} y={43} textAnchor="middle" {...TX} fontSize={22} fontWeight={800} fill="#fff" letterSpacing="0.08em">{kwh}</text>
        <text x={90} y={70} textAnchor="middle" {...TX} fontSize={13} fontWeight={700} fill={SOLUK} letterSpacing="0.16em">kWh</text>
        <line x1={30} y1={104} x2={150} y2={104} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
        <ellipse cx={90 + 50 * Math.sin(f / 4)} cy={104} rx={10} ry={4} fill={V} style={{ filter: parla(V, 4) }} />
      </g>
      {/* su isiticisi */}
      <g transform="translate(290 40)" opacity={A(8, 16, 0, 1)}>
        <path d="M -40 100 L -32 20 Q 0 10 32 20 L 40 100 Z" fill="rgba(255,255,255,0.05)" stroke={GUMUS} strokeWidth={2.6} strokeLinejoin="round" />
        <path d="M 34 32 Q 60 40 54 70 Q 50 86 38 88" fill="none" stroke={GUMUS} strokeWidth={2.6} />
        <rect x={-46} y={100} width={92} height={10} rx={3} fill="none" stroke={GUMUS} strokeWidth={2.4} />
        {Array.from({ length: 5 }, (_, j) => <circle key={j} cx={-20 + j * 10} cy={86 - ((f * 1.6 + j * 7) % 40)} r={3} fill="#fff" opacity={0.6} />)}
        {[0, 1, 2].map(j => { const q = ((f + j * 12) % 36) / 36; return <path key={j} d={`M ${-14 + j * 14} ${10 - q * 40} q 8 -8 0 -16 q -8 -8 0 -16`} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={3} opacity={1 - q} />; })}
      </g>
      {/* watt kutusu */}
      <g transform="translate(450 70)" opacity={A(14, 22, 0, 1)}>
        <rect x={-62} y={-50} width={124} height={100} rx={10} fill="rgba(0,0,0,0.3)" stroke={V} strokeWidth={4} opacity={yan} style={{ filter: parla(V, 6) }} />
        <text x={0} y={18} textAnchor="middle" {...TX} fontSize={62} fontWeight={900} fill={V} opacity={yan} style={{ textShadow: isilti() }}>{dg}</text>
        <text x={0} y={76} textAnchor="middle" {...TX} fontSize={18} fontWeight={800} fill="#fff" letterSpacing="0.14em">{etiket}</text>
      </g>
    </svg>
    <AltYazi t={alt} A={A} t0={44} />
  </Panel></Sar>);
};

export const FEUCHT_TURLER = ["feuchtsensor", "feuchtmlh", "feuchttitel", "feuchttasten", "feuchtmass", "feuchtknopf", "feuchtflaeche", "feuchttechnik", "feuchtwasserhahn", "feuchtsiegel", "feuchtwaage", "feuchthygro", "feuchtwatt"];

export const feuchtAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { feuchtsensor: FeuchtSensor, feuchtmlh: FeuchtMlh, feuchttitel: FeuchtTitel,
    feuchttasten: FeuchtTasten, feuchtmass: FeuchtMass, feuchtknopf: FeuchtKnopf,
    feuchtflaeche: FeuchtFlaeche, feuchttechnik: FeuchtTechnik, feuchtwasserhahn: FeuchtWasserhahn,
    feuchtsiegel: FeuchtSiegel, feuchtwaage: FeuchtWaage, feuchthygro: FeuchtHygro, feuchtwatt: FeuchtWatt };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME */
export const FeuchtDeneme: React.FC = () => {
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["feuchtsensor", ["AUTOMATIK", "misst selbst"]],
    ["feuchtmlh", ["28", "250", "erst ml/h, dann m²"]],
    ["feuchttitel", ["FEUCHTIGKEITSSENSOR", "das Wort im Titel"]],
    ["feuchttasten", ["40", "3", "benutzt werden drei"]],
    ["feuchtmass", ["30 CM", "1 KG", "passt auf jeden Nachttisch"]],
    ["feuchtknopf", ["KEIN SERVER", "der Knopf dreht sich immer"]],
    ["feuchtflaeche", ["17", "35", "welche stimmt?"]],
    ["feuchttechnik", ["ultraschall", "KALTER NEBEL", "statt heißer Dampf"]],
    ["feuchtwasserhahn", ["weich", "WASSERHAHN-FRAGE", "weich = kein Belag"]],
    ["feuchtwasserhahn", ["hart", "WASSERHAHN-FRAGE", "hart = weißer Staub"]],
    ["feuchtsiegel", ["1,9", "GUT", "Testsieger 10/2025"]],
    ["feuchtwaage", ["2,92 G?", "fast 40 cm breit"]],
    ["feuchthygro", ["?", "LUFTFEUCHTE", "die Zahl kommt am Ende"]],
    ["feuchtwatt", ["?", "WATT", "keine Angabe"]],
  ];
  const S = 125, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <Img src={staticFile("arkaB.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    {feuchtAnimasyon(L[i][0], "d", { x: 4, y: 16 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
