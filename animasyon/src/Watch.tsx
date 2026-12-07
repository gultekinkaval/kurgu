/**
 * WATCH ANIMASYONLARI — 16_galaxy_watch_en (Premium Tech). Plan: video/16_.../promptlar/ANIMASYON_PLANI.md
 * Kabuk Gas/Blutdruck ile ayni: arkasi bos, koyu kontur + kalin cizgi + parlak etiket, surekli hareket.
 *
 *   wsekme   iki tarayici sekmesi; Watch 8 sekmesinde kirmizi DISCONTINUED, sonra sekme kapanir
 *            "AD9|AD8|KIRMIZI YAZI|mod|t1|t2|t3"   mod=ac: t1 sekme1, t2 sekme2, t3 fiyat satiri (sn, vurgu basindan)
 *                                                   mod=kapat: t1 kirmizi yazi, t2 sekme kapanir
 *   wsira    guncelleme kuyrugu: saatler siraya girer, isik ilk siradakine iner   "ETIKET|ILK;IKINCI;UCUNCU"
 *   wrollout zaman cizgisi, olaylar sirayla yanar; BETA olan bekler (kesikli)    "TARIH|YAZI;TARIH|YAZI;BETA|YAZI"
 *   wdepo    depo rafi: kutular kayarak cikar + asagi kayan fiyat cizgisi          "UST YAZI|FIYAT YAZISI"
 *   wsurum   surum pullari: her saat icin sirayla dolan pullar, fazla olan parlar     "BASLIK|AD:sayi;AD:sayi"
 *   wboy     ayni saat iki boy: kucuk ve buyuk kadran yan yana, olcu cizgileri       "BASLIK|ETIKET1;ETIKET2"
 *   wliste   uygunluk listesi: satirlar sirayla tik alir; "X " ile baslayan ustu cizili  "BASLIK|AD;AD;X AD"
 *   wpil40 / wpil44  iki pil hucresi dolar, sayac mAh sayar; fark >= %10 ise "+N %" damgasi, degilse "+N MAH"
 *            "BOY|AD:mAh;AD:mAh"
 *   wtuketim pil ikonundan uc kanal akar (her biri bir tuketici), sirayla yanar   "BASLIK|AD;AD;AD"
 */
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Alt, FONT, isilti, kademe, konum, Ozellik, Sar } from "./Vital";
import { Baslik, Buyuk, Panel } from "./Rohr";

const FPS = 25;
const KIRMIZI = "rgba(255,84,72,0.98)";
const GUMUS = "rgba(170,225,255,0.98)";
const GRAFIT = "rgba(255,190,120,0.98)";
const KONTUR = "drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 0 7px rgba(0,0,0,0.8))";
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const yaziStil = (boy: number, renk = "#fff", agirlik = 760): React.CSSProperties => ({
  fontFamily: FONT, fontVariationSettings: `'wght' ${agirlik}, 'wdth' 72`, fontSize: boy, letterSpacing: "0.06em",
  color: renk, textShadow: isilti(), whiteSpace: "nowrap", lineHeight: 1,
});

/* Tek sekme: ust sekme sekli + kapatma carpisi + sayfa govdesi */
const Sekme: React.FC<{ x: number; y: number; en: number; ad: string; renk: string; op: number; kay: number;
  fiyat: number; damga: number; carpi: number; kapan: number; f: number; kirmizi: string }> =
  ({ x, y, en, ad, renk, op, kay, fiyat, damga, carpi, kapan, f, kirmizi }) => {
    const H = 64, G = 250;
    const s = 1 - 0.35 * kapan;
    return (
      <div style={{ position: "absolute", left: x, top: y + kay, width: en, opacity: op * (1 - kapan),
        transform: `scale(${s}) translateY(${-kapan * 40}px)`, transformOrigin: "50% 0%", filter: KONTUR }}>
        <svg width={en} height={H + G} style={{ overflow: "visible", position: "absolute", left: 0, top: 0 }}>
          {/* sekme */}
          <path d={`M 0 ${H} L 22 6 Q 26 0 34 0 L ${en * 0.72 - 8} 0 Q ${en * 0.72} 0 ${en * 0.72 + 4} 6 L ${en * 0.72 + 26} ${H}`}
            fill="rgba(255,255,255,0.05)" stroke={renk} strokeWidth={3.2} style={{ filter: parla(renk, 5) }} />
          {/* sayfa */}
          <rect x={0} y={H} width={en} height={G} rx={10} fill="rgba(0,0,0,0.0)" stroke="rgba(255,255,255,0.85)" strokeWidth={2.4} />
          {/* carpi */}
          <g transform={`translate(${en * 0.72 - 22} ${H / 2})`} opacity={0.55 + 0.45 * carpi}>
            <circle r={15} fill={carpi > 0.5 ? "rgba(255,84,72,0.25)" : "none"} stroke={carpi > 0.5 ? kirmizi : "rgba(255,255,255,0.7)"} strokeWidth={2} />
            <path d="M -6 -6 L 6 6 M 6 -6 L -6 6" stroke={carpi > 0.5 ? kirmizi : "#fff"} strokeWidth={3} strokeLinecap="round" />
          </g>
          {/* urun gorseli yerine yuvarlak saat ikonu */}
          <g transform={`translate(${en * 0.2} ${H + G * 0.42})`}>
            <rect x={-20} y={-62} width={40} height={124} rx={14} fill="none" stroke={renk} strokeWidth={2} opacity={0.6} />
            <circle r={44} fill="rgba(0,0,0,0.55)" stroke={renk} strokeWidth={3.4} style={{ filter: parla(renk, 4) }} />
            <line x1={0} y1={0} x2={-18} y2={-14} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
            <line x1={0} y1={0} x2={24} y2={-22} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          </g>
          {/* fiyat cizgileri */}
          <g opacity={fiyat}>
            <rect x={en * 0.42} y={H + 70} width={(en * 0.48) * fiyat} height={16} rx={8} fill="rgba(255,255,255,0.85)" />
            <rect x={en * 0.42} y={H + 100} width={(en * 0.3) * fiyat} height={10} rx={5} fill="rgba(255,255,255,0.45)" />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 44, top: 20, ...yaziStil(26, "#fff", 800) }}>{ad}</div>
        {/* kirmizi damga */}
        {damga > 0.01 && (
          <div style={{ position: "absolute", left: en * 0.06, top: H + 150, opacity: damga,
            transform: `scale(${1.6 - 0.6 * damga}) rotate(-4deg)`, transformOrigin: "0% 50%" }}>
            <div style={{ ...yaziStil(44, kirmizi, 900), padding: "6px 14px", border: `3.5px solid ${kirmizi}`, borderRadius: 6,
              filter: parla(kirmizi, 4 + 4 * (0.5 + 0.5 * Math.sin(f / 5))) }}>{"DISCONTINUED"}</div>
          </div>
        )}
      </div>
    );
  };

export const WSekme: React.FC<Ozellik> = ({ parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ad9 = parca[0] || "GALAXY WATCH 9", ad8 = parca[1] || "GALAXY WATCH 8";
  const mod = (parca[3] || "ac").toLowerCase();
  const t = (i: number, v: number) => { const s = parseFloat(parca[i] ?? ""); return Math.round((isNaN(s) ? v : s) * FPS); };
  const OL = 0.9, EN = 520, ARA = 60, x0 = (w - (EN * 2 + ARA) * OL) / 2 / OL, Y = 40;
  let g9 = 1, g8 = 1, fy = 1, dm = 0, cp = 0, kp = 0;
  if (mod === "ac") {
    const t1 = t(4, 0.6), t2 = t(5, 3.0), t3 = t(6, 5.5);
    g9 = A(t1, t1 + 10, 0, 1); g8 = A(t2, t2 + 10, 0, 1); fy = A(t3, t3 + 14, 0, 1);
  } else {
    const t1 = t(4, 1.6), t2 = t(5, 3.6);
    dm = A(t1, t1 + 6, 0, 1); cp = A(t2 - 6, t2, 0, 1); kp = A(t2, t2 + 14, 0, 1);
  }
  const salin = (i: number) => Math.sin(f / 22 + i) * 3;
  return (<Sar cik={cik}><div style={{ position: "absolute", left: 0, top: 0, width: w / OL, height: 1080 / OL, transform: `scale(${OL})`, transformOrigin: "0 0" }}>
    <Sekme x={x0} y={Y + salin(0)} en={EN} ad={ad9} renk={GUMUS} op={g9} kay={(1 - g9) * 30}
      fiyat={fy} damga={0} carpi={0} kapan={0} f={f} kirmizi={KIRMIZI} />
    <Sekme x={x0 + EN + ARA} y={Y + salin(1.5)} en={EN} ad={ad8} renk={GRAFIT} op={g8} kay={(1 - g8) * 30}
      fiyat={fy} damga={dm} carpi={cp} kapan={kp} f={f} kirmizi={KIRMIZI} />
  </div></Sar>);
};

/* Kucuk saat ikonu (panel ici) */
const Saat: React.FC<{ r: number; renk: string; isik?: number }> = ({ r, renk, isik = 0 }) => (
  <g>
    <rect x={-r * 0.45} y={-r * 1.45} width={r * 0.9} height={r * 2.9} rx={r * 0.3} fill="none" stroke={renk} strokeWidth={1.8} opacity={0.55} />
    <circle r={r} fill="rgba(0,0,0,0.55)" stroke={renk} strokeWidth={2.6 + isik * 1.4} style={{ filter: parla(renk, 3 + isik * 8) }} />
    <line x1={0} y1={0} x2={-r * 0.4} y2={-r * 0.32} stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
    <line x1={0} y1={0} x2={r * 0.55} y2={-r * 0.5} stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
  </g>
);

/* WSIRA — guncelleme kuyrugu */
export const WSira: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const etiket = parca[0] || "FIRST IN LINE";
  const adlar = (parca[1] || "WATCH 8;WATCH 7;ULTRA").split(";").filter(Boolean);
  const EN = 600, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const ARA = 150, X0 = 90;
  const isik = A(30, 44, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="ONE UI 9 WATCH · STABLE" />
    <svg width={EN - 44} height={210} style={{ overflow: "visible" }}>
      {/* yol */}
      <line x1={20} x2={EN - 60} y1={150} y2={150} stroke="rgba(255,255,255,0.55)" strokeWidth={1.6} strokeDasharray="6 5" />
      {/* isik huzmesi ilk siraya */}
      <path d={`M ${X0 - 34} 0 L ${X0 + 34} 0 L ${X0 + 62} 150 L ${X0 - 62} 150 Z`} fill={GRAFIT} opacity={0.16 * isik} />
      <path d={`M ${X0} -10 L ${X0} ${-10 + 70 * isik}`} stroke={GRAFIT} strokeWidth={3} markerEnd="" opacity={isik} style={{ filter: parla(GRAFIT, 6) }} />
      {adlar.map((ad, i) => {
        const g = A(6 + i * 7, 18 + i * 7, 0, 1);
        const ilk = i === 0;
        return (<g key={i} transform={`translate(${X0 + i * ARA + (1 - g) * 120} 100)`} opacity={g * (ilk ? 1 : 0.75 - 0.15 * isik)}>
          <Saat r={30} renk={ilk ? GRAFIT : "rgba(255,255,255,0.8)"} isik={ilk ? isik * (0.7 + 0.3 * Math.sin(f / 4)) : 0} />
          <text x={0} y={78} textAnchor="middle" style={{ fontFamily: FONT, fontVariationSettings: "'wght' 760, 'wdth' 72", fontSize: 20, letterSpacing: "0.06em" }}
            fill={ilk ? GRAFIT : "#fff"}>{ad}</text>
          <text x={0} y={-58} textAnchor="middle" style={{ fontFamily: FONT, fontVariationSettings: "'wght' 800, 'wdth' 72", fontSize: 18 }}
            fill="#fff" opacity={0.85}>{`#${i + 1}`}</text>
        </g>);
      })}
    </svg>
    <div style={{ opacity: isik, transform: `translateY(${(1 - isik) * 10}px)`, marginTop: -6 }}>
      <Buyuk t={etiket} renk={GRAFIT} boy={44} />
    </div>
  </Panel></Sar>);
};

/* WROLLOUT — zaman cizgisi */
export const WRollout: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const olay = parca.join("|").split(";").map(s => { const [t, y] = s.split("|"); return { t: (t || "").trim(), y: (y || "").trim() }; }).filter(o => o.t);
  const EN = 640, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const n = Math.max(1, olay.length), U = EN - 110, ARA = U / Math.max(1, n - 1);
  const cizgi = A(4, 4 + 22 * n, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="ROLLOUT · ONE UI 9 WATCH" />
    <svg width={EN - 44} height={250} style={{ overflow: "visible" }}>
      <line x1={20} x2={20 + U * cizgi} y1={70} y2={70} stroke="#fff" strokeWidth={3.2} style={{ filter: parla("rgba(255,255,255,0.8)", 4) }} />
      {olay.map((o, i) => {
        const t0 = 8 + i * 22, g = A(t0, t0 + 10, 0, 1);
        const beta = /beta/i.test(o.t);
        const renk = beta ? "rgba(255,255,255,0.55)" : i === 0 ? GUMUS : GRAFIT;
        const x = 20 + i * ARA;
        const nabiz = beta ? 0.5 + 0.5 * Math.sin(f / 6) : 1;
        return (<g key={i} opacity={g} transform={`translate(${x} 0)`}>
          <circle cx={0} cy={70} r={11 + 3 * g} fill={beta ? "rgba(0,0,0,0.5)" : renk} stroke={renk} strokeWidth={2.6}
            strokeDasharray={beta ? "4 3" : undefined} style={{ filter: parla(renk, beta ? 2 : 7) }} />
          <text x={0} y={40} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} dx={i === 0 ? -10 : i === n - 1 ? 10 : 0}
            style={{ fontFamily: FONT, fontVariationSettings: "'wght' 850, 'wdth' 70", fontSize: 30 }} fill={renk} opacity={beta ? 0.55 + 0.45 * nabiz : 1}>{o.t}</text>
          {o.y.split(",").length > 0 && (
            <foreignObject x={i === 0 ? -14 : i === n - 1 ? -ARA * 0.6 + 14 : -ARA * 0.35} y={100} width={i === 0 || i === n - 1 ? ARA * 0.6 : ARA * 0.7} height={120}>
              <div style={{ ...yaziStil(19, "#fff", 700), whiteSpace: "normal", textAlign: i === 0 ? "left" : i === n - 1 ? "right" : "center", lineHeight: 1.15,
                transform: `translateY(${(1 - g) * 12}px)` }}>{o.y}</div>
            </foreignObject>)}
          {!beta && <path d={`M -7 70 l 5 5 l 9 -10`} stroke="#000" strokeWidth={3} fill="none" opacity={A(t0 + 8, t0 + 14, 0, 1)} />}
        </g>);
      })}
    </svg>
  </Panel></Sar>);
};

/* WDEPO — depo rafi + asagi kayan fiyat */
export const WDepo: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ust = parca[0] || "STILL SHIPPING", fiyat = parca[1] || "PRICE SLIDING";
  const EN = 620, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const kay = (f % 50) / 50;            // kutular surekli sola, kapidan cikar
  const cz = A(26, 70, 0, 1);
  const nokta = [[0, 30], [0.2, 38], [0.4, 52], [0.6, 60], [0.8, 74], [1, 86]];
  const yol = nokta.filter(([x]) => x <= cz + 0.001).map(([x, y], i) => `${i ? "L" : "M"} ${300 + x * 230} ${y + 20}`).join(" ");
  const son = nokta.filter(([x]) => x <= cz + 0.001).slice(-1)[0];
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="DISCONTINUED = NO NEW UNITS" />
    <svg width={EN - 44} height={200} style={{ overflow: "visible" }}>
      {/* raf */}
      {[60, 130].map(y => <line key={y} x1={0} x2={250} y1={y} y2={y} stroke="#fff" strokeWidth={2.4} />)}
      <line x1={0} x2={0} y1={0} y2={150} stroke="#fff" strokeWidth={2.4} />
      <line x1={250} x2={250} y1={0} y2={150} stroke="#fff" strokeWidth={2.4} />
      {[0, 1].map(r => [0, 1, 2, 3].map(i => {
        const x = 18 + ((i - kay * (r === 0 ? 1 : 0.6)) * 62 + 248) % 248;
        const op = A(4 + i * 3, 12 + i * 3, 0, 1) * (x > 200 ? Math.max(0, (236 - x) / 36) : 1) * (x < 18 ? Math.max(0, x / 18) : 1);
        return <g key={`${r}${i}`} opacity={op} transform={`translate(${x} ${r === 0 ? 18 : 88})`}>
          <rect width={40} height={42} rx={3} fill="rgba(255,255,255,0.06)" stroke={GRAFIT} strokeWidth={2} style={{ filter: parla(GRAFIT, 3) }} />
          <circle cx={20} cy={21} r={10} fill="none" stroke="#fff" strokeWidth={1.6} />
        </g>;
      }))}
      {/* fiyat cizgisi */}
      <line x1={300} x2={540} y1={150} y2={150} stroke="rgba(255,255,255,0.55)" strokeWidth={1.4} />
      <line x1={300} x2={300} y1={20} y2={150} stroke="rgba(255,255,255,0.55)" strokeWidth={1.4} />
      <path d={yol} fill="none" stroke={KIRMIZI} strokeWidth={4} strokeLinejoin="round" style={{ filter: parla(KIRMIZI, 5) }} />
      {son && <circle cx={300 + son[0] * 230} cy={son[1] + 20} r={7} fill={KIRMIZI} style={{ filter: parla(KIRMIZI, 8) }} />}
      <text x={300} y={180} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 700, 'wdth' 72", fontSize: 16 }} fill="#fff" opacity={0.8}>JUL</text>
      <text x={540} y={180} textAnchor="end" style={{ fontFamily: FONT, fontVariationSettings: "'wght' 700, 'wdth' 72", fontSize: 16 }} fill="#fff" opacity={0.8}>NOW</text>
    </svg>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
      <div style={{ opacity: A(8, 18, 0, 1) }}><Buyuk t={ust} renk={GRAFIT} boy={34} /></div>
      <div style={{ opacity: cz }}><Buyuk t={fiyat} renk={KIRMIZI} boy={34} /></div>
    </div>
  </Panel></Sar>);
};

/* WSURUM — surum pullari */
export const WSurum: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "MAJOR OS UPGRADES";
  const sat = (parca[1] || "WATCH 8:4;WATCH 9:5").split(";").map(x => { const [ad, n] = x.split(":"); return { ad: ad.trim(), n: parseInt(n || "0", 10) || 0 }; });
  const enCok = Math.max(...sat.map(x => x.n), 1);
  const EN = 600, BOY = 230, p = konum(yer, w, h, EN, BOY);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={baslik} />
    {sat.map((x, r) => {
      const renk = r === 0 ? GRAFIT : GUMUS;
      return (<div key={r} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: r ? 22 : 8 }}>
        <div style={{ ...yaziStil(24, renk, 800), width: 130 }}>{x.ad}</div>
        <svg width={enCok * 62} height={56} style={{ overflow: "visible" }}>
          {Array.from({ length: enCok }).map((_, i) => {
            const t0 = 10 + r * 6 + i * 7, g = A(t0, t0 + 8, 0, 1), dolu = i < x.n;
            const fazla = dolu && i >= Math.min(...sat.map(y => y.n));
            return <g key={i} transform={`translate(${i * 62 + 26} 28) scale(${dolu ? 0.6 + 0.4 * g : 1})`}>
              <rect x={-22} y={-22} width={44} height={44} rx={9} fill={dolu ? renk : "none"} fillOpacity={dolu ? 0.85 * g : 0}
                stroke={dolu ? renk : "rgba(255,255,255,0.35)"} strokeWidth={2.4} strokeDasharray={dolu ? undefined : "5 4"}
                style={{ filter: dolu ? parla(renk, fazla ? 6 + 6 * (0.5 + 0.5 * Math.sin(f / 4)) : 4) : undefined }} />
              {dolu && <text x={0} y={8} textAnchor="middle" style={{ fontFamily: FONT, fontVariationSettings: "'wght' 850, 'wdth' 72", fontSize: 22 }}
                fill="#111" opacity={g}>{i + 1}</text>}
            </g>;
          })}
        </svg>
        <div style={{ opacity: A(14 + r * 6 + x.n * 7, 22 + r * 6 + x.n * 7, 0, 1) }}><Buyuk t={String(x.n)} renk={renk} boy={46} /></div>
      </div>);
    })}
  </Panel></Sar>);
};

/* WBOY — ayni saat iki boy */
export const WBoy: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "SAME WATCH, TWO SIZES";
  const [e1, e2] = (parca[1] || "40 MM;44 MM").split(";");
  const EN = 560, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const g1 = A(6, 18, 0, 1), g2 = A(16, 28, 0, 1), cz = A(28, 40, 0, 1);
  const Kadran = ({ r, x, g, renk }: { r: number; x: number; g: number; renk: string }) => (
    <g transform={`translate(${x} 120) scale(${0.7 + 0.3 * g})`} opacity={g}>
      <rect x={-r * 0.42} y={-r * 1.5} width={r * 0.84} height={r * 3} rx={r * 0.28} fill="none" stroke={renk} strokeWidth={2} opacity={0.5} />
      <circle r={r} fill="rgba(0,0,0,0.55)" stroke={renk} strokeWidth={3.4} style={{ filter: parla(renk, 5) }} />
      <line x1={0} y1={0} x2={-r * 0.38} y2={-r * 0.3} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <line x1={0} y1={0} x2={r * 0.52} y2={-r * 0.48} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <line x1={0} y1={-r * 0.1} x2={0} y2={r * 0.6} stroke={GRAFIT} strokeWidth={2} />
    </g>);
  const r1 = 56, r2 = 72, x1 = 130, x2 = 360;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={baslik} />
    <svg width={EN - 44} height={250} style={{ overflow: "visible" }}>
      <Kadran r={r1} x={x1} g={g1} renk={GUMUS} />
      <Kadran r={r2} x={x2} g={g2} renk={GRAFIT} />
      {/* olcu cizgileri */}
      {[[x1, r1, e1], [x2, r2, e2]].map(([x, r, e], i) => (
        <g key={i} opacity={cz}>
          <line x1={(x as number) - (r as number)} x2={(x as number) - (r as number) + 2 * (r as number) * cz} y1={226} y2={226} stroke="#fff" strokeWidth={2.4} />
          <line x1={(x as number) - (r as number)} x2={(x as number) - (r as number)} y1={218} y2={234} stroke="#fff" strokeWidth={2.4} />
          <line x1={(x as number) + (r as number)} x2={(x as number) + (r as number)} y1={218} y2={234} stroke="#fff" strokeWidth={2.4} />
          <text x={x as number} y={256} textAnchor="middle" style={{ fontFamily: FONT, fontVariationSettings: "'wght' 850, 'wdth' 70", fontSize: 30 }}
            fill={i ? GRAFIT : GUMUS}>{(e as string || "").trim()}</text>
        </g>))}
    </svg>
  </Panel></Sar>);
};

/* WLISTE — uygunluk listesi */
export const WListe: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { A, cik, f } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "ONE UI 9 WATCH";
  const adlar = (parca[1] || "").split(";").filter(Boolean);
  const EN = 520, BOY = 90 + adlar.length * 46, p = konum(yer, w, h, EN, BOY);
  const adim = Math.max(5, Math.floor((sure * 0.6) / Math.max(1, adlar.length)));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`${baslik} · ELIGIBLE`} />
    {adlar.map((ad, i) => {
      const yok = /^X\s+/i.test(ad), metin = ad.replace(/^X\s+/i, "");
      const t0 = 8 + i * adim, g = A(t0, t0 + 8, 0, 1), tik = A(t0 + 4, t0 + 10, 0, 1);
      const renk = yok ? KIRMIZI : "#fff";
      return (<div key={i} style={{ display: "flex", alignItems: "center", gap: 16, height: 46, opacity: g, transform: `translateX(${(1 - g) * 24}px)` }}>
        <svg width={34} height={34} style={{ overflow: "visible" }}>
          <rect x={2} y={2} width={30} height={30} rx={6} fill="none" stroke={yok ? KIRMIZI : GUMUS} strokeWidth={2.4} />
          {yok
            ? <path d="M 9 9 L 25 25 M 25 9 L 9 25" stroke={KIRMIZI} strokeWidth={3.4} strokeLinecap="round" opacity={tik} style={{ filter: parla(KIRMIZI, 4) }} />
            : <path d={`M 8 18 l 6 6 l 12 -14`} stroke={GUMUS} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeDasharray={30} strokeDashoffset={30 * (1 - tik)} style={{ filter: parla(GUMUS, 4) }} />}
        </svg>
        <div style={{ position: "relative" }}>
          <div style={{ ...yaziStil(28, renk, 780), opacity: yok ? 0.85 : 1 }}>{metin}</div>
          {yok && <div style={{ position: "absolute", left: -4, top: "52%", height: 3.5, width: `${(tik * 108).toFixed(0)}%`, background: KIRMIZI,
            boxShadow: `0 0 6px ${KIRMIZI}` }} />}
        </div>
        {yok && <div style={{ ...yaziStil(18, KIRMIZI, 800), opacity: tik, marginLeft: 6 }}>NOT LISTED</div>}
      </div>);
    })}
  </Panel></Sar>);
};

/* WPIL — iki pil hucresi (wpil40 / wpil44) */
export const WPil: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const boy = parca[0] || "40 MM";
  const sat = (parca[1] || "WATCH 8:325;WATCH 9:390").split(";").map(x => { const [ad, n] = x.split(":"); return { ad: ad.trim(), n: parseInt(n || "0", 10) || 0 }; });
  const enCok = Math.max(...sat.map(x => x.n), 1), ust = 460;   // olcek tavani (mAh), iki boy ayni olcekte
  const fark = sat.length > 1 ? sat[1].n - sat[0].n : 0, yuzde = sat[0].n ? Math.round((fark / sat[0].n) * 100) : 0;
  const damga = yuzde >= 10 ? `+${yuzde} %` : `+${fark} mAh`;
  const EN = 600, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const HU = 330, HY = 64;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`${boy} · BATTERY`} />
    {sat.map((x, r) => {
      const renk = r === 0 ? GRAFIT : GUMUS;
      const dol = A(8 + r * 14, 34 + r * 14, 0, 1), deger = Math.round(x.n * dol);
      const gen = (x.n / ust) * HU;
      return (<div key={r} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: r ? 16 : 6 }}>
        <div style={{ ...yaziStil(22, renk, 800), width: 104 }}>{x.ad}</div>
        <svg width={HU + 16} height={HY} style={{ overflow: "visible" }}>
          <rect x={0} y={4} width={HU} height={HY - 8} rx={10} fill="none" stroke="#fff" strokeWidth={2.4} />
          <rect x={HU + 2} y={HY / 2 - 10} width={8} height={20} rx={3} fill="#fff" />
          <rect x={5} y={9} width={Math.max(0, gen * dol - 10)} height={HY - 18} rx={6} fill={renk} opacity={0.88}
            style={{ filter: parla(renk, 5 + (r === 1 ? 3 * (0.5 + 0.5 * Math.sin(f / 5)) : 0)) }} />
          {/* fark dilimi: ikinci hucrede ilkinin ustundeki kisim */}
          {r === 1 && fark > 0 && <rect x={(sat[0].n / ust) * HU - 5} y={6} width={Math.max(2, (fark / ust) * HU)} height={HY - 12} rx={3}
            fill="none" stroke={KIRMIZI} strokeWidth={2.6} strokeDasharray="5 3" opacity={A(48, 56, 0, 1)} style={{ filter: parla(KIRMIZI, 4) }} />}
        </svg>
        <div style={{ ...yaziStil(34, renk, 850), width: 120 }}>{deger}<span style={{ fontSize: 18, marginLeft: 6 }}>mAh</span></div>
      </div>);
    })}
    <div style={{ marginTop: 10, opacity: A(52, 60, 0, 1), transform: `scale(${1.4 - 0.4 * A(52, 60, 0, 1)})`, transformOrigin: "0% 50%" }}>
      <Buyuk t={damga} renk={yuzde >= 10 ? GUMUS : KIRMIZI} boy={44} />
    </div>
  </Panel></Sar>);
};

/* WTUKETIM — pilden akan uc kanal */
export const WTuketim: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "WHAT DRAINS IT";
  const adlar = (parca[1] || "ALWAYS-ON;BRIGHTNESS;GPS").split(";").filter(Boolean);
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const seviye = 1 - 0.55 * A(10, sure - 10, 0, 1);
  const PX = 20, PY = 40, PW = 90, PH = 170;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={baslik} />
    <svg width={EN - 44} height={230} style={{ overflow: "visible" }}>
      {/* pil */}
      <rect x={PX + PW / 2 - 18} y={PY - 12} width={36} height={12} rx={3} fill="#fff" />
      <rect x={PX} y={PY} width={PW} height={PH} rx={12} fill="none" stroke="#fff" strokeWidth={2.6} />
      <rect x={PX + 6} y={PY + 6 + (PH - 12) * (1 - seviye)} width={PW - 12} height={(PH - 12) * seviye} rx={7}
        fill={seviye > 0.5 ? GUMUS : GRAFIT} opacity={0.85} style={{ filter: parla(seviye > 0.5 ? GUMUS : GRAFIT, 5) }} />
      {adlar.map((ad, i) => {
        const t0 = 10 + i * 12, g = A(t0, t0 + 10, 0, 1);
        const y = PY + 30 + i * 58, x0 = PX + PW + 6, x1 = 250;
        const yol = `M ${x0} ${PY + PH / 2} C ${x0 + 60} ${PY + PH / 2} ${x1 - 80} ${y} ${x1} ${y}`;
        const akis = (f * 2 + i * 9) % 24;
        return (<g key={i} opacity={g}>
          <path d={yol} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
          <path d={yol} fill="none" stroke={KIRMIZI} strokeWidth={4} strokeDasharray="8 16" strokeDashoffset={-akis}
            style={{ filter: parla(KIRMIZI, 4) }} />
          <circle cx={x1} cy={y} r={7} fill={KIRMIZI} style={{ filter: parla(KIRMIZI, 6) }} />
          <text x={x1 + 20} y={y + 10} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 850, 'wdth' 70", fontSize: 30 }} fill="#fff">{ad}</text>
        </g>);
      })}
    </svg>
  </Panel></Sar>);
};

/* WYUZDE — uc sayac cubugu (CPU / GPU / verim) */
export const WYuzde: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "SAMSUNG FIGURES";
  const sat = (parca[1] || "PROCESSOR:32;GRAPHICS:19;EFFICIENCY:15").split(";").map(x => { const [ad, n] = x.split(":"); return { ad: ad.trim(), n: parseInt(n || "0", 10) || 0 }; });
  const ust = 40, HU = 300;
  const EN = 600, BOY = 90 + sat.length * 66, p = konum(yer, w, h, EN, BOY);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`${baslik} · WATCH 9 VS WATCH 8`} />
    {sat.map((x, r) => {
      const renk = r === 0 ? GUMUS : r === 1 ? GRAFIT : "rgba(140,255,170,0.98)";
      const t0 = 8 + r * 12, dol = A(t0, t0 + 22, 0, 1), deger = Math.round(x.n * dol);
      const ilk = r === 0;
      return (<div key={r} style={{ display: "flex", alignItems: "center", gap: 16, height: 66, opacity: A(t0 - 4, t0 + 4, 0, 1) }}>
        <div style={{ ...yaziStil(22, "#fff", 800), width: 140 }}>{x.ad}</div>
        <svg width={HU + 6} height={40} style={{ overflow: "visible" }}>
          <rect x={0} y={8} width={HU} height={24} rx={12} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
          <rect x={3} y={11} width={Math.max(0, (x.n / ust) * (HU - 6) * dol)} height={18} rx={9} fill={renk} opacity={0.9}
            style={{ filter: parla(renk, 5 + (ilk ? 4 * (0.5 + 0.5 * Math.sin(f / 4)) : 0)) }} />
          {/* hareketli parilti */}
          <rect x={3 + ((f * 6 + r * 40) % Math.max(20, (x.n / ust) * (HU - 6))) * dol} y={11} width={14} height={18} rx={7} fill="#fff" opacity={0.35 * dol} />
        </svg>
        <div style={{ ...yaziStil(40, renk, 880), width: 110 }}>{`+${deger}`}<span style={{ fontSize: 22, marginLeft: 4 }}>%</span></div>
      </div>);
    })}
  </Panel></Sar>);
};

/* WYUK — yillara gore yukselen yazilim yuku, iki yonga tavani */
export const WYuk: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "SOFTWARE LOAD";
  const yillar = (parca[1] || "YEAR 1;YEAR 4;YEAR 5").split(";").filter(Boolean);
  const EN = 620, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const GX = 30, GY = 20, GW = 520, GH = 190;
  const cz = A(8, sure * 0.75, 0, 1);
  // yuk egrisi 0..1 (yil ilerledikce artar), tavanlar: eski yonga 0.78, yeni 0.98 (grafik yuksekligi oraninda)
  const yuk = (x: number) => 0.14 + 0.46 * Math.pow(x, 1.3);
  const n = 40, nok = Array.from({ length: n + 1 }, (_, i) => i / n).filter(x => x <= cz + 1e-6);
  const yol = nok.map((x, i) => `${i ? "L" : "M"} ${GX + x * GW} ${GY + GH * (1 - yuk(x))}`).join(" ");
  const son = nok[nok.length - 1] ?? 0;
  const T8 = 0.64, T9 = 0.94;
  const yakin = A(sure * 0.6, sure * 0.75, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={baslik} />
    <svg width={EN - 44} height={260} style={{ overflow: "visible" }}>
      <line x1={GX} x2={GX + GW} y1={GY + GH} y2={GY + GH} stroke="rgba(255,255,255,0.6)" strokeWidth={1.6} />
      {/* tavanlar */}
      {[[T9, GUMUS, "WATCH 9 CHIP"], [T8, GRAFIT, "WATCH 8 CHIP"]].map(([t, renk, ad], i) => (
        <g key={i} opacity={A(4 + i * 6, 14 + i * 6, 0, 1)}>
          <line x1={GX} x2={GX + GW} y1={GY + GH * (1 - (t as number))} y2={GY + GH * (1 - (t as number))} stroke={renk as string} strokeWidth={3}
            strokeDasharray="10 6" style={{ filter: parla(renk as string, i === 1 ? 4 + 5 * yakin * (0.5 + 0.5 * Math.sin(f / 4)) : 4) }} />
          <text x={GX + 6} y={GY + GH * (1 - (t as number)) - 8} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 820, 'wdth' 70", fontSize: 19, letterSpacing: "0.05em" }}
            fill={renk as string}>{ad as string}</text>
        </g>))}
      {/* yuk */}
      <path d={`${yol} L ${GX + son * GW} ${GY + GH} L ${GX} ${GY + GH} Z`} fill="rgba(255,255,255,0.10)" />
      <path d={yol} fill="none" stroke="#fff" strokeWidth={4.4} strokeLinejoin="round" style={{ filter: parla("rgba(255,255,255,0.9)", 5) }} />
      <circle cx={GX + son * GW} cy={GY + GH * (1 - yuk(son))} r={8} fill="#fff" style={{ filter: parla("rgba(255,255,255,0.9)", 8) }} />
      {/* yil etiketleri */}
      {yillar.map((y, i) => {
        const x = yillar.length > 1 ? (i === 0 ? 0.05 : 0.6 + (0.38 * (i - 1)) / Math.max(1, yillar.length - 2)) : 0.5;
        return <text key={i} x={GX + x * GW} y={GY + GH + 30} textAnchor="middle" opacity={A(x * sure * 0.75, x * sure * 0.75 + 8, 0, 1)}
          style={{ fontFamily: FONT, fontVariationSettings: "'wght' 820, 'wdth' 70", fontSize: 22 }} fill={i === 0 ? "#fff" : GRAFIT}>{y}</text>;
      })}
      {/* bosluk oku: son yilda yuk ile yeni yonga tavani arasi */}
      <g opacity={yakin}>
        <line x1={GX + GW - 20} x2={GX + GW - 20} y1={GY + GH * (1 - T9) + 6} y2={GY + GH * (1 - yuk(1)) - 6} stroke={GUMUS} strokeWidth={3} />
        <text x={GX + GW - 32} y={GY + GH * (1 - (T9 + yuk(1)) / 2) + 7} textAnchor="end"
          style={{ fontFamily: FONT, fontVariationSettings: "'wght' 860, 'wdth' 70", fontSize: 22 }} fill={GUMUS}>HEADROOM</text>
      </g>
    </svg>
  </Panel></Sar>);
};

/* WCIP — iki yonga yan yana, sagdakine NPU blogu eklenir */
export const WCip: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const cip = (parca.join("|") || "EXYNOS W1000|3 NM;SNAPDRAGON WEAR ELITE|+ NPU").split(";").map(s => { const [ad, alt] = s.split("|"); return { ad: (ad || "").trim(), alt: (alt || "").trim() }; });
  const EN = 720, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const npu = A(sure * 0.45, sure * 0.45 + 12, 0, 1);
  const ok = A(16, 30, 0, 1);
  const Yonga = ({ x, renk, g, ekle }: { x: number; renk: string; g: number; ekle: boolean }) => {
    const S = 120;
    return (<g transform={`translate(${x} 100) scale(${0.75 + 0.25 * g})`} opacity={g}>
      {/* bacaklar */}
      {Array.from({ length: 6 }).map((_, i) => {
        const d = -S / 2 + 12 + i * ((S - 24) / 5);
        return <g key={i} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8}>
          <line x1={d} x2={d} y1={-S / 2 - 14} y2={-S / 2} /><line x1={d} x2={d} y1={S / 2} y2={S / 2 + 14} />
          <line y1={d} y2={d} x1={-S / 2 - 14} x2={-S / 2} /><line y1={d} y2={d} x1={S / 2} x2={S / 2 + 14} />
        </g>;
      })}
      <rect x={-S / 2} y={-S / 2} width={S} height={S} rx={12} fill="rgba(0,0,0,0.55)" stroke={renk} strokeWidth={4} style={{ filter: parla(renk, 6) }} />
      {/* devre izi, surekli akar */}
      <rect x={-S / 2 + 18} y={-S / 2 + 18} width={S - 36} height={ekle ? S * 0.32 : S - 36} rx={6} fill="none" stroke={renk} strokeWidth={2}
        strokeDasharray="6 6" strokeDashoffset={-f * 1.2} opacity={0.8} />
      {ekle && <g opacity={npu} transform={`translate(0 ${(1 - npu) * -40})`}>
        <rect x={-S / 2 + 18} y={S * 0.02} width={S - 36} height={S * 0.3} rx={6} fill={KIRMIZI} fillOpacity={0.25} stroke={KIRMIZI} strokeWidth={3}
          style={{ filter: parla(KIRMIZI, 4 + 5 * (0.5 + 0.5 * Math.sin(f / 4))) }} />
        <text x={0} y={S * 0.23} textAnchor="middle" style={{ fontFamily: FONT, fontVariationSettings: "'wght' 900, 'wdth' 70", fontSize: 24 }} fill="#fff">NPU</text>
      </g>}
    </g>);
  };
  const [c1, c2] = [cip[0] || { ad: "", alt: "" }, cip[1] || { ad: "", alt: "" }];
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="WATCH 8 → WATCH 9 · THE CHIP" />
    <svg width={EN - 44} height={200} style={{ overflow: "visible" }}>
      <Yonga x={120} renk={GRAFIT} g={A(4, 16, 0, 1)} ekle={false} />
      <Yonga x={520} renk={GUMUS} g={A(14, 26, 0, 1)} ekle={true} />
      <path d={`M 235 100 L ${235 + 160 * ok} 100`} stroke="#fff" strokeWidth={4} strokeLinecap="round" style={{ filter: parla("rgba(255,255,255,0.8)", 4) }} />
      {ok > 0.95 && <path d="M 383 88 L 397 100 L 383 112" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
      <div style={{ opacity: A(8, 18, 0, 1), width: 280 }}>
        <div style={{ ...yaziStil(26, GRAFIT, 850) }}>{c1.ad}</div>
        <div style={{ ...yaziStil(20, "#fff", 700), marginTop: 6 }}>{c1.alt}</div>
      </div>
      <div style={{ opacity: A(18, 28, 0, 1), width: 360, textAlign: "right" }}>
        <div style={{ ...yaziStil(24, GUMUS, 850) }}>{c2.ad}</div>
        <div style={{ ...yaziStil(22, KIRMIZI, 850), marginTop: 6, opacity: npu }}>{c2.alt}</div>
      </div>
    </div>
  </Panel></Sar>);
};

/* Fiyat etiketi (wfiyat ici) */
const Etiket: React.FC<{ x: number; y: number; renk: string; ad: string; fiyat: string; g: number; ciz?: number; alt?: string; altG?: number }> =
  ({ x, y, renk, ad, fiyat, g, ciz = 0, alt = "", altG = 0 }) => (
  <g transform={`translate(${x} ${y + (1 - g) * 20})`} opacity={g}>
    <path d="M 0 0 L 190 0 L 220 40 L 190 80 L 0 80 Z" fill="rgba(0,0,0,0.5)" stroke={renk} strokeWidth={3.2} style={{ filter: parla(renk, 5) }} />
    <circle cx={196} cy={40} r={7} fill="none" stroke={renk} strokeWidth={2.4} />
    <text x={14} y={28} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 800, 'wdth' 70", fontSize: 19, letterSpacing: "0.05em" }} fill="#fff">{ad}</text>
    <text x={14} y={66} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 880, 'wdth' 70", fontSize: 36 }} fill={renk} opacity={1 - 0.45 * ciz}>{fiyat}</text>
    {ciz > 0 && <line x1={10} x2={10 + 150 * ciz} y1={54} y2={54} stroke={KIRMIZI} strokeWidth={4} style={{ filter: parla(KIRMIZI, 4) }} />}
    {alt && <text x={14} y={118} opacity={altG} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 880, 'wdth' 70", fontSize: 38 }} fill={GRAFIT}>{alt}</text>}
  </g>);

/* WFIYAT — fiyat etiketleri; W8 etiketi asagi kayar */
export const WFiyat: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const k = (parca.join("|") || "WATCH 8 44 MM|$329.99;MID $200S;WATCH 9 44 MM|$409.99").split(";");
  const [ad8, f8] = (k[0] || "|").split("|"), sokak = (k[1] || "").trim(), [ad9, f9] = (k[2] || "|").split("|");
  const EN = 620, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const g8 = A(4, 14, 0, 1), ciz = A(20, 30, 0, 1), kay = A(26, 40, 0, 1), g9 = A(sure * 0.5, sure * 0.5 + 10, 0, 1), ara = A(sure * 0.5 + 10, sure * 0.5 + 22, 0, 1);
  const y8 = 20 + 60 * kay;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="PRICE · CHECK BEFORE YOU BUY" />
    <svg width={EN - 44} height={250} style={{ overflow: "visible" }}>
      <Etiket x={10} y={y8} renk={GRAFIT} ad={(ad8 || "").trim()} fiyat={(f8 || "").trim()} g={g8} ciz={ciz} alt={sokak} altG={kay} />
      {/* asagi ok */}
      <path d={`M 250 40 L 250 ${40 + 90 * kay}`} stroke={GRAFIT} strokeWidth={3} strokeDasharray="6 5" opacity={kay} />
      {kay > 0.9 && <path d="M 240 122 L 250 134 L 260 122" stroke={GRAFIT} strokeWidth={3} fill="none" />}
      <Etiket x={330} y={20} renk={GUMUS} ad={(ad9 || "").trim()} fiyat={(f9 || "").trim()} g={g9} />
      {/* fark araligi */}
      <g opacity={ara}>
        <line x1={300} x2={300} y1={60} y2={60 + 140 * ara} stroke={KIRMIZI} strokeWidth={3.4} style={{ filter: parla(KIRMIZI, 4 + 4 * (0.5 + 0.5 * Math.sin(f / 4))) }} />
        <line x1={290} x2={310} y1={60} y2={60} stroke={KIRMIZI} strokeWidth={3.4} />
        <line x1={290} x2={310} y1={60 + 140 * ara} y2={60 + 140 * ara} stroke={KIRMIZI} strokeWidth={3.4} />
        <text x={330} y={190} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 880, 'wdth' 70", fontSize: 40 }} fill={KIRMIZI}>THE GAP</text>
      </g>
    </svg>
  </Panel></Sar>);
};

/* WTUZAK — yanlis eslesen etiketler kirmizi, dogru eslesme yesil */
export const WTuzak: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const [bt, lte] = ((parca.join("|") || "BLUETOOTH;LTE").split(";").map(s => s.trim()));
  const YESIL = "rgba(120,255,160,0.98)";
  const EN = 620, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const r1 = A(6, 16, 0, 1), x1 = A(18, 26, 0, 1), r2 = A(sure * 0.5, sure * 0.5 + 10, 0, 1), x2 = A(sure * 0.5 + 10, sure * 0.5 + 18, 0, 1);
  const Kutu = ({ x, y, ad, renk, alt }: { x: number; y: number; ad: string; renk: string; alt: string }) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width={190} height={64} rx={10} fill="rgba(0,0,0,0.5)" stroke={renk} strokeWidth={3} style={{ filter: parla(renk, 4) }} />
      <text x={14} y={26} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 760, 'wdth' 70", fontSize: 17 }} fill="#fff" opacity={0.85}>{alt}</text>
      <text x={14} y={54} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 880, 'wdth' 70", fontSize: 26 }} fill={renk}>{ad}</text>
    </g>);
  const Satir = ({ y, g, xg, sag, iyi }: { y: number; g: number; xg: number; sag: string; iyi: boolean }) => {
    const renk = iyi ? YESIL : KIRMIZI;
    return (<g opacity={g} transform={`translate(${(1 - g) * 30} 0)`}>
      <Kutu x={0} y={y} ad={bt} renk={GRAFIT} alt="WATCH 8" />
      <line x1={196} x2={196 + 140 * g} y1={y + 32} y2={y + 32} stroke={xg > 0 ? renk : "#fff"} strokeWidth={3.4} strokeDasharray="8 6" strokeDashoffset={-f * 1.5} />
      <Kutu x={340} y={y} ad={sag} renk={GUMUS} alt="WATCH 9" />
      <g transform={`translate(266 ${y + 32}) scale(${0.6 + 0.4 * xg})`} opacity={xg}>
        <circle r={22} fill="rgba(0,0,0,0.7)" stroke={renk} strokeWidth={3.4} style={{ filter: parla(renk, 6 + 4 * (0.5 + 0.5 * Math.sin(f / 4))) }} />
        {iyi ? <path d="M -10 1 L -3 9 L 11 -8" stroke={renk} strokeWidth={4} fill="none" strokeLinecap="round" />
             : <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke={renk} strokeWidth={4} strokeLinecap="round" />}
      </g>
    </g>);
  };
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="COMPARE LIKE FOR LIKE" />
    <svg width={EN - 44} height={210} style={{ overflow: "visible" }}>
      <Satir y={10} g={r1} xg={x1} sag={lte} iyi={false} />
      <Satir y={110} g={r2} xg={x2} sag={bt} iyi={true} />
    </svg>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
      <div style={{ opacity: x1 }}><Buyuk t="WRONG MATCH" renk={KIRMIZI} boy={30} /></div>
      <div style={{ opacity: x2 }}><Buyuk t="SAME VERSION" renk={YESIL} boy={30} /></div>
    </div>
  </Panel></Sar>);
};

/* WCERCEVE — donen cerceve halkasi + ustu cizili model */
export const WCerceve: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "ROTATING BEZEL";
  const yok = (parca[1] || "X WATCH 9 CLASSIC").replace(/^X\s+/i, "");
  const EN = 600, BOY = 320, p = konum(yer, w, h, EN, BOY);
  const g = A(4, 16, 0, 1), don = f * 2.2, cz = A(sure * 0.45, sure * 0.45 + 10, 0, 1);
  const R = 92;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={baslik} />
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={230} height={230} style={{ overflow: "visible" }}>
        <g transform={`translate(115 115) scale(${0.7 + 0.3 * g})`} opacity={g}>
          <g transform={`rotate(${don})`}>
            <circle r={R} fill="none" stroke={GRAFIT} strokeWidth={14} opacity={0.35} />
            {Array.from({ length: 24 }).map((_, i) => (
              <line key={i} x1={0} x2={0} y1={-R - 6} y2={-R + (i % 6 === 0 ? 12 : 6)} transform={`rotate(${i * 15})`}
                stroke={i % 6 === 0 ? "#fff" : GRAFIT} strokeWidth={i % 6 === 0 ? 4 : 2.4} style={{ filter: parla(GRAFIT, 3) }} />))}
          </g>
          <circle r={R - 20} fill="rgba(0,0,0,0.6)" stroke="#fff" strokeWidth={2.4} />
          <line x1={0} y1={0} x2={-26} y2={-20} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <line x1={0} y1={0} x2={36} y2={-32} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          {/* donus oku */}
          <path d={`M ${R + 18} -30 A ${R + 18} ${R + 18} 0 0 1 ${R + 18} 30`} fill="none" stroke={GRAFIT} strokeWidth={3} opacity={0.8} />
        </g>
      </svg>
      <div>
        <div style={{ opacity: g }}><Buyuk t="WATCH 8 CLASSIC" renk={GRAFIT} boy={30} /></div>
        <div style={{ position: "relative", marginTop: 24, opacity: cz }}>
          <div style={{ ...yaziStil(27, "#fff", 820), opacity: 0.8 }}>{yok}</div>
          <div style={{ position: "absolute", left: -4, top: "50%", height: 4, width: `${(cz * 106).toFixed(0)}%`, background: KIRMIZI, boxShadow: `0 0 8px ${KIRMIZI}` }} />
          <div style={{ ...yaziStil(22, KIRMIZI, 860), marginTop: 10 }}>DOESN'T EXIST</div>
        </div>
      </div>
    </div>
  </Panel></Sar>);
};

/* WBIRYIL — tek kalan fark: iki destek cubugu, uc dilim 1 YEAR */
export const WBirYil: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const etiket = parca[0] || "ONE YEAR";
  const [y8, y9] = (parca[1] || "2029;2031").split(";").map(s => s.trim());
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const bas0 = 2025, son0 = parseInt(y9, 10) || 2031, bit8 = parseInt(y8, 10) || 2029;
  const X0 = 120, U = 370, x = (yil: number) => X0 + ((yil - bas0) / (son0 - bas0)) * U;
  const d8 = A(6, 26, 0, 1), d9 = A(14, 38, 0, 1), dil = A(40, 50, 0, 1);
  const Cubuk = ({ y, renk, d, ad, bit }: { y: number; renk: string; d: number; ad: string; bit: number }) => (
    <g>
      <text x={0} y={y + 26} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 820, 'wdth' 70", fontSize: 22 }} fill={renk}>{ad}</text>
      <rect x={X0} y={y} width={(x(bit) - X0) * d} height={36} rx={8} fill={renk} opacity={0.85} style={{ filter: parla(renk, 5) }} />
      <text x={X0 + (x(bit) - X0) * d + 10} y={y + 28} opacity={d} style={{ fontFamily: FONT, fontVariationSettings: "'wght' 880, 'wdth' 70", fontSize: 30 }} fill="#fff">{String(Math.round(bas0 + (bit - bas0) * d))}</text>
    </g>);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="SUPPORT THROUGH" />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      <Cubuk y={14} renk={GRAFIT} d={d8} ad="WATCH 8" bit={bit8} />
      <Cubuk y={80} renk={GUMUS} d={d9} ad="WATCH 9" bit={son0} />
      {/* fark dilimi */}
      <rect x={x(bit8)} y={74} width={(x(son0) - x(bit8))} height={48} rx={6} fill="none" stroke={KIRMIZI} strokeWidth={3}
        strokeDasharray="6 4" opacity={dil} style={{ filter: parla(KIRMIZI, 4 + 5 * (0.5 + 0.5 * Math.sin(f / 4))) }} />
      <line x1={x(bit8)} x2={x(bit8)} y1={8} y2={130} stroke="rgba(255,255,255,0.5)" strokeWidth={1.6} strokeDasharray="4 4" opacity={dil} />
    </svg>
    <div style={{ marginTop: 4, opacity: dil, transform: `scale(${1.3 - 0.3 * dil})`, transformOrigin: "0% 50%" }}>
      <Buyuk t={etiket} renk={KIRMIZI} boy={50} />
    </div>
  </Panel></Sar>);
};

export const watchAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { wsekme: WSekme, wsira: WSira, wrollout: WRollout, wdepo: WDepo, wsurum: WSurum, wboy: WBoy, wliste: WListe, wpil40: WPil, wpil44: WPil, wtuketim: WTuketim, wyuzde: WYuzde, wyuk: WYuk, wcip: WCip, wfiyat: WFiyat, wtuzak: WTuzak, wcerceve: WCerceve, wbiryil: WBirYil };
  const C = M[tip];
  return C ? <C key={key} yer={yer} parca={parca} bas={bas} sure={sure} /> : null;
};

/* DENEME */
import { AbsoluteFill } from "remotion";
export const WatchDeneme: React.FC = () => (
  <AbsoluteFill style={{ background: "#222" }}>
    <WSekme yer={{ x: 50, y: 50 }} parca={["GALAXY WATCH 9", "GALAXY WATCH 8", "DISCONTINUED", "ac", "0.6", "3", "5.5"]} bas={0} sure={170} />
    <WSekme yer={{ x: 50, y: 50 }} parca={["GALAXY WATCH 9", "GALAXY WATCH 8", "DISCONTINUED", "kapat", "1.6", "3.6"]} bas={175} sure={125} />
    <WSira yer={{ x: 5, y: 8 }} parca={["FIRST IN LINE", "WATCH 8;WATCH 7;ULTRA"]} bas={300} sure={120} />
    <WRollout yer={{ x: 5, y: 8 }} parca={"JUL|WATCH 9 OUT OF THE BOX;9 NOV|WATCH 8 STABLE;BETA|WATCH 7, 6, ULTRA".split("|")} bas={420} sure={120} />
    <WDepo yer={{ x: 5, y: 8 }} parca={["STILL SHIPPING", "PRICE SLIDING"]} bas={540} sure={120} />
    <WSurum yer={{ x: 5, y: 8 }} parca={["MAJOR OS UPGRADES", "WATCH 8:4;WATCH 9:5"]} bas={660} sure={120} />
    <WBoy yer={{ x: 5, y: 8 }} parca={["SAME WATCH, TWO SIZES", "40 MM;44 MM"]} bas={780} sure={120} />
    <WListe yer={{ x: 5, y: 8 }} parca={["ONE UI 9 WATCH", "WATCH 7;ULTRA;WATCH FE;WATCH 6;WATCH 5;X WATCH 4"]} bas={900} sure={120} />
    <WPil yer={{ x: 5, y: 8 }} parca={["40 MM", "WATCH 8:325;WATCH 9:390"]} bas={1020} sure={120} />
    <WPil yer={{ x: 5, y: 8 }} parca={["44 MM", "WATCH 8:435;WATCH 9:445"]} bas={1140} sure={120} />
    <WTuketim yer={{ x: 5, y: 8 }} parca={["WHAT DRAINS IT", "ALWAYS-ON;BRIGHTNESS;GPS"]} bas={1260} sure={120} />
    <WYuzde yer={{ x: 5, y: 8 }} parca={["SAMSUNG FIGURES", "PROCESSOR:32;GRAPHICS:19;EFFICIENCY:15"]} bas={1380} sure={120} />
    <WYuk yer={{ x: 5, y: 8 }} parca={["SOFTWARE LOAD", "YEAR 1;YEAR 4;YEAR 5"]} bas={1500} sure={120} />
    <WCip yer={{ x: 5, y: 8 }} parca={"EXYNOS W1000|3 NM;SNAPDRAGON WEAR ELITE|+ NPU".split("|")} bas={1620} sure={120} />
    <WFiyat yer={{ x: 5, y: 8 }} parca={"WATCH 8 44 MM|$329.99;MID $200S;WATCH 9 44 MM|$409.99".split("|")} bas={1740} sure={120} />
    <WTuzak yer={{ x: 5, y: 8 }} parca={["BLUETOOTH;LTE"]} bas={1860} sure={120} />
    <WCerceve yer={{ x: 5, y: 8 }} parca={["ROTATING BEZEL", "X WATCH 9 CLASSIC"]} bas={1980} sure={120} />
    <WBirYil yer={{ x: 5, y: 8 }} parca={["ONE YEAR", "2029;2031"]} bas={2100} sure={120} />
  </AbsoluteFill>
);
