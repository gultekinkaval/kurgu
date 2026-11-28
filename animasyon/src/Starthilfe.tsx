/**
 * STARTHILFE ANIMASYONLARI — 08_starthilfe_de (Premium Auslese).
 * Tez: "Ampere degil Hubraum". 07'nin ince cizgi ("cizgi") kabugu, surekli hareket,
 * gercekci/profesyonel: ince hatlar, yumusak isilti, cizgi film yok.
 *
 *   strichliste  centik listesi; yeni centikler tek tek cizilir     "4|2|STRICHLISTE|AMPERE-ANGABEN"
 *   amperesalat  tek cihazin farkli Ampere degerleri + "?"          "10.000 A:TITEL|8.000 A:TEXT|…|alt"
 *   hubraum      piston + Benzin/Diesel litre cubuklari             "10|8|alt"
 *   ampvhub      Ampere zipliyor, Hubraum dar bantta                 "*DINO:600:7,5;NOCO:1000:3;…|alt"
 *   lumen        iki isik konisi, kac kat                            "400:SHARMEAL|100:NOCO|alt"
 *   ladestand    pil dolar, %75 esigi, 2-3 ay takvimi                "75|alt"
 *   kaelte       termometre iner, pil kiragi tutar                   "-30|alt"
 *   whrechnung   mAh x 3,7 V = Wh, tutarsa ✓ tutmazsa ✗              "18000|66,6|DINO|alt"
 *   gewicht      terazi salinip oturur                               "423|HALBLITERFLASCHE|500|alt"
 *   kabel        cetvel uzerinde kablo uzanir                        "39|alt"
 *   zwoelfvolt   akim ibresi, 10 A siniri                            "12|10|alt"
 *   fahrzeugschein  ruhsat karti, P.1 alani -> litre                 "1598|alt"
 *   UrunAdi      part basi buyuk urun adi girisi (ayri katman)
 */
import React from "react";
import { interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { dil, sayiOku, sayiYaz } from "./dil";
import { Alt, BEYAZ, FONT, isilti, kademe, KIRMIZI, konum, Ozellik, Sar, SOLUK, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";
import { tema, temaAyarla } from "./tema";

const YESIL = "rgba(80,220,140,0.98)";
const BUZ = "rgba(150,210,255,0.95)";
const sayi = (s: string | undefined, v = 0) => { const d = sayiOku(s ?? "").deger; return isNaN(d) ? v : d; };
const virgul = (x: number, ond = 0) => dil() === "en" ? x.toFixed(ond) : x.toFixed(ond).replace(".", ",");
/* 09 (EN): etiketler dile gore */
const T = (de: string, en: string) => dil() === "en" ? en : de;
const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number }> = ({ t, boy = 16, renk = "#fff", op = 1 }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: boy, letterSpacing: "0.1em",
    color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}</div>);
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;

/* 1. STRICHLISTE */
export const Strichliste: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const onceki = sayi(parca[0], 0), yeni = sayi(parca[1], 1), top = onceki + yeni;
  const EN = 420, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const ADIM = 9, BAS = 14;                       // yeni centik basina kare
  const centik = (i: number) => {                 // i: 0..top-1
    const grup = Math.floor(i / 5), k = i % 5, gx = grup * 92;
    const yeniMi = i >= onceki, t0 = BAS + (i - onceki) * ADIM;
    const c = yeniMi ? interpolate(f, [t0, t0 + 7], [0, 1], kl) : A(4, 12, 0, 1);
    const son = i === top - 1 && f > t0 + 7;
    const parl = son ? 0.6 + 0.4 * Math.sin(f / 7) : 0;
    const renk = yeniMi ? vurgu() : "rgba(255,255,255,0.9)";
    if (k < 4) { const x = gx + 10 + k * 16; return <line key={i} x1={x} y1={10} x2={x} y2={10 + 70 * c} stroke={renk} strokeWidth={4}
      strokeLinecap="round" style={{ filter: parla(renk, 3 + parl * 8) }} />; }
    return <line key={i} x1={gx} y1={70} x2={gx + 70 * c} y2={70 - 52 * c} stroke={renk} strokeWidth={4} strokeLinecap="round"
      style={{ filter: parla(renk, 3 + parl * 8) }} />;
  };
  const say = Math.round(interpolate(f, [BAS, BAS + yeni * ADIM + 6], [onceki, top], kl));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={parca[2] || T("STRICHLISTE", "TALLY")} />
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <svg width={280} height={92} style={{ overflow: "visible" }}>
        {[22, 46, 70].map(y => <line key={y} x1={-6} x2={280} y1={y + 12} y2={y + 12} stroke="rgba(255,255,255,0.22)" />)}
        {Array.from({ length: top }, (_, i) => centik(i))}
      </svg>
      <Buyuk t={String(say)} boy={64} renk={vurgu()} />
    </div>
    <Alt t={parca[3] || T("AMPERE-ANGABEN", "AMP CLAIMS")} op={A(20, 30, 0, 1)} />
  </Panel></Sar>);
};

/* 2. AMPERESALAT */
export const AmpereSalat: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const satir = parca.filter(s => s.includes(":")).map(s => s.split(":"));
  const alt = parca.find(s => !s.includes(":"));
  const EN = 440, BOY = 110 + satir.length * 50, p = konum(yer, w, h, EN, BOY);
  const SON = 10 + satir.length * 12;
  const soru = interpolate(f, [SON, SON + 10], [0, 1], kl);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={T("AMPERE LAUT SEITE", "AMPS PER THE LISTING")} />
    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
      <div>{satir.map(([deger, kaynak], i) => {
        const t0 = 8 + i * 12, g = interpolate(f, [t0, t0 + 8], [0, 1], kl);
        const titre = f > SON ? Math.sin(f / 5 + i * 2) * 1.5 : 0;
        return (<div key={i} style={{ display: "flex", alignItems: "baseline", gap: 14, height: 48, opacity: g,
          transform: `translateY(${(1 - g) * -18 + titre}px)` }}>
          <div style={{ width: 120 }}><Sat t={kaynak} boy={15} renk="rgba(255,255,255,0.88)" /></div>
          <Buyuk t={deger} boy={36} />
        </div>);
      })}</div>
      <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 300, 'wdth' 80", fontSize: 120, color: vurgu(), opacity: soru,
        transform: `scale(${0.8 + 0.2 * soru + 0.04 * Math.sin(f / 9)})`, textShadow: `0 0 18px ${vurgu()}`, lineHeight: 1 }}>?</div>
    </div>
    <Alt t={alt} op={A(SON, SON + 10, 0, 1)} />
  </Panel></Sar>);
};

/* 3. HUBRAUM — piston + iki litre cubugu */
export const Hubraum: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ben = sayi(parca[0], 6), die = sayi(parca[1], 3), MAX = 10, G = 200;
  const EN = 470, BOY = 236, p = konum(yer, w, h, EN, BOY);
  const pis = Math.sin(f / 6) * 13;              // surekli piston hareketi
  const cubuk = (ad: string, v: number, i: number) => {
    const d = A(10 + i * 8, 36 + i * 8, 0, 1);
    return (<div key={ad} style={{ display: "flex", alignItems: "center", gap: 12, height: 52 }}>
      <div style={{ width: 70 }}><Sat t={ad} boy={15} /></div>
      <div style={{ position: "relative", width: G, height: 6, background: "rgba(255,255,255,0.22)" }}>
        <div style={{ width: (v / MAX) * G * d, height: 6, background: vurgu(), boxShadow: `0 0 10px ${vurgu()}` }} />
        {Array.from({ length: 11 }, (_, t) => <div key={t} style={{ position: "absolute", left: (t / MAX) * G, top: -4, width: 1,
          height: t % 5 === 0 ? 12 : 8, background: "rgba(255,255,255,0.45)" }} />)}
        {d >= 1 && <div style={{ position: "absolute", top: -4, height: 12, width: 26, left: ((f * 3 + i * 50) % Math.max(26, (v / MAX) * G)) - 13,
          background: "radial-gradient(closest-side, rgba(255,255,255,0.95), transparent)" }} />}
      </div>
      <Buyuk t={`${virgul(v * d, 1)} L`} boy={28} />
    </div>);
  };
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={T("HUBRAUM LAUT SEITE", "ENGINE SIZE PER LISTING")} />
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <svg width={54} height={104} style={{ overflow: "visible", opacity: A(4, 14, 0, 1) }}>
        <rect x={6} y={4} width={42} height={96} rx={3} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={2} />
        <g transform={`translate(0 ${pis})`}>
          <rect x={10} y={34} width={34} height={22} rx={2} fill="none" stroke={vurgu()} strokeWidth={2} style={{ filter: parla(vurgu(), 4) }} />
          <line x1={27} y1={56} x2={27} y2={86} stroke={vurgu()} strokeWidth={2} />
        </g>
      </svg>
      <div>{cubuk(T("BENZIN", "GAS"), ben, 0)}{cubuk("DIESEL", die, 1)}</div>
    </div>
    <Alt t={parca[2]} op={A(36, 46, 0, 1)} />
  </Panel></Sar>);
};

/* 4. AMPERE vs HUBRAUM */
export const AmpVHub: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const satir = (parca[0] || "").split(";").filter(Boolean).map(s => { const [ad, a, l] = s.split(":");
    return { ad: ad.replace("*", ""), yildiz: ad.startsWith("*"), a: sayi(a), l: sayi(l) }; });
  const EN = 640, BOY = 130 + satir.length * 46, p = konum(yer, w, h, EN, BOY), GA = 200, GH = 150;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <div style={{ display: "flex", gap: 16, marginBottom: 6 }}>
      <div style={{ width: 130 }} /><div style={{ width: GA + 74 }}><Baslik t={T("AMPERE", "AMPS")} /></div><Baslik t={T("HUBRAUM DIESEL", "DIESEL ENGINE")} />
    </div>
    {satir.map((s, i) => {
      const d = A(8 + i * 6, 30 + i * 6, 0, 1);
      const zipla = f > 40 ? 1 + 0.18 * Math.sin(f / 4 + i * 1.7) : 1;     // Ampere surekli ziplar
      const wa = Math.min(GA, (s.a / 10000) * GA) * d * zipla;
      const wh = (s.l / 10) * GH * d;
      const r = s.yildiz ? YESIL : "rgba(255,255,255,0.85)";
      return (<div key={i} style={{ display: "flex", alignItems: "center", gap: 16, height: 46 }}>
        <div style={{ width: 130 }}><Sat t={s.ad} boy={15} renk={s.yildiz ? YESIL : "#fff"} /></div>
        <div style={{ width: GA + 74, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: wa, height: 6, background: "rgba(255,255,255,0.55)" }} />
          <Sat t={sayiYaz(Math.round(s.a * d))} boy={14} renk="rgba(255,255,255,0.88)" />
        </div>
        <div style={{ position: "relative", width: GH, height: 6, background: "rgba(255,255,255,0.2)" }}>
          <div style={{ width: wh, height: 6, background: r, boxShadow: `0 0 10px ${r}` }} />
        </div>
        <Sat t={`${virgul(s.l * d, 1)} L`} boy={15} renk={r} />
      </div>);
    })}
    <Alt t={parca[1]} op={A(44, 54, 0, 1)} />
  </Panel></Sar>);
};

/* 5. LUMEN — hacimli isik konileri */
export const Lumen: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const s = parca.filter(x => x.includes(":")).map(x => x.split(":")).map(([l, ad]) => ({ l: sayi(l), ad }));
  const max = Math.max(...s.map(x => x.l), 1);
  const EN = 520, BOY = 110 + s.length * 64, p = konum(yer, w, h, EN, BOY);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={T("LAMPE · LUMEN", "LIGHT · LUMENS")} />
    {s.map((x, i) => {
      const d = A(8 + i * 10, 34 + i * 10, 0, 1), L = (x.l / max) * 300 * d;
      const tit = 0.85 + 0.15 * Math.sin(f / 3.3 + i);
      return (<div key={i} style={{ display: "flex", alignItems: "center", gap: 10, height: 64 }}>
        <div style={{ width: 96 }}><Sat t={x.ad} boy={14} /></div>
        <svg width={320} height={56} style={{ overflow: "visible" }}>
          <defs><linearGradient id={`lg${i}`} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.85 * tit} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient></defs>
          <polygon points={`0,24 ${L},${24 - 6 - L * 0.07} ${L},${32 + 6 + L * 0.07} 0,32`} fill={`url(#lg${i})`} style={{ filter: "blur(2px)" }} />
          <circle cx={2} cy={28} r={5} fill="#fff" style={{ filter: parla("#fff", 8) }} />
          {Array.from({ length: 6 }, (_, k) => { const x0 = ((f * (1.2 + k * 0.3) + k * 47) % Math.max(20, L));
            return <circle key={k} cx={x0} cy={28 + Math.sin(f / 9 + k) * (4 + x0 * 0.05)} r={1.1} fill="#fff" opacity={0.6 * (1 - x0 / Math.max(L, 1))} />; })}
        </svg>
        <Buyuk t={`${Math.round(x.l * d)} lm`} boy={26} />
      </div>);
    })}
    {s.length > 1 && <div style={{ display: "flex", alignItems: "baseline", gap: 10, opacity: A(40, 50, 0, 1) }}>
      <Buyuk t={`${virgul(s[0].l / Math.max(1, s[1].l))}×`} boy={40} renk={vurgu()} /><Sat t={T("SO HELL", "AS BRIGHT")} boy={15} />
    </div>}
    <Alt t={parca.find(x => !x.includes(":"))} op={A(46, 56, 0, 1)} />
  </Panel></Sar>);
};

/* 6. LADESTAND — %75 esigi + nachladen takvimi */
export const Ladestand: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const esik = sayi(parca[0], 75), EN = 470, BOY = 250, p = konum(yer, w, h, EN, BOY);
  // 09: esik < 20 ise BOSALMA ("phone at 4 percent"): 100'den esige iner, kirmizi
  const bosal = esik < 20;
  const dol = bosal ? A(8, 46, 100, esik) : A(8, 46, 0, 100), BW = 220, BH = 56;
  const gecti = !bosal && dol >= esik;
  const ay = Math.floor(((f - 50) / 18) % 12 + 12) % 12;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={T("LADESTAND", "CHARGE LEVEL")} />
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <svg width={BW + 14} height={BH + 26} style={{ overflow: "visible" }}>
        <rect x={0} y={10} width={BW} height={BH} rx={6} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={1.8} />
        <rect x={BW + 2} y={10 + BH / 2 - 10} width={8} height={20} rx={2} fill="rgba(255,255,255,0.75)" />
        <rect x={5} y={15} width={(BW - 10) * dol / 100} height={BH - 10} rx={3} fill={bosal ? KIRMIZI : gecti ? YESIL : vurgu()} opacity={0.85}
          style={{ filter: parla(bosal ? KIRMIZI : gecti ? YESIL : vurgu(), 6) }} />
        {!bosal && dol >= 100 && <rect x={5 + ((f * 4) % (BW - 30))} y={15} width={20} height={BH - 10} fill="rgba(255,255,255,0.35)" style={{ filter: "blur(4px)" }} />}
        <line x1={5 + (BW - 10) * esik / 100} x2={5 + (BW - 10) * esik / 100} y1={2} y2={BH + 18} stroke="#fff" strokeWidth={1.5} strokeDasharray="3 3" />
        <text x={5 + (BW - 10) * esik / 100} y={BH + 30} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={13} fill="#fff">{bosal ? "" : T(`START AB ${esik} %`, `START AT ${esik} %`)}</text>
      </svg>
      <Buyuk t={`${Math.round(dol)} %`} boy={36} renk={bosal ? KIRMIZI : gecti ? YESIL : undefined} />
    </div>
    <div style={{ display: "flex", gap: 5, marginTop: 18, opacity: A(44, 54, 0, 1) }}>
      {Array.from({ length: 12 }, (_, i) => { const on = i % 3 === 0; const akt = i === ay;
        return <div key={i} style={{ width: 22, height: 8, background: on ? vurgu() : "rgba(255,255,255,0.18)",
          boxShadow: on && akt ? `0 0 12px ${vurgu()}` : "none", transform: `scaleY(${on && akt ? 1.6 : 1})` }} />; })}
    </div>
    <Alt t={parca[1] || "ALLE 2–3 MONATE NACHLADEN"} op={A(50, 60, 0, 1)} />
  </Panel></Sar>);
};

/* 7. KAELTE — termometre + kiragi */
export const Kaelte: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const min = sayi(parca[0], -30), EN = 450, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const t = A(6, 44, 20, min), H = 150, yT = (v: number) => 10 + (20 - v) / (20 - min) * H;
  const buz = interpolate(-t, [0, Math.max(1, -min)], [0, 1], kl);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={T("BETRIEBSTEMPERATUR", "OPERATING TEMPERATURE")} />
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <svg width={40} height={H + 30} style={{ overflow: "visible" }}>
        <line x1={20} x2={20} y1={10} y2={H + 10} stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
        <line x1={20} x2={20} y1={yT(t)} y2={H + 10} stroke={BUZ} strokeWidth={4} style={{ filter: parla(BUZ, 6) }} />
        <circle cx={20} cy={H + 18} r={9} fill={BUZ} style={{ filter: parla(BUZ, 8) }} />
        {[20, 0, min].map(v => <line key={v} x1={26} x2={34} y1={yT(v)} y2={yT(v)} stroke="#fff" strokeWidth={1} />)}
      </svg>
      <div>
        <Buyuk t={dil() === "en" ? `${t * 9 / 5 + 32 < 0 ? "−" : ""}${Math.abs(Math.round(t * 9 / 5 + 32))} °F` : `${t < 0 ? "−" : ""}${Math.abs(Math.round(t))} °C`} boy={56} renk={buz > 0.5 ? BUZ : undefined} />
        <svg width={170} height={70} style={{ marginTop: 12, overflow: "visible" }}>
          <rect x={0} y={10} width={120} height={46} rx={5} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={1.6} />
          <rect x={122} y={25} width={7} height={16} fill="rgba(255,255,255,0.7)" />
          <rect x={4} y={14} width={112 * (1 - 0.35 * buz)} height={38} rx={3} fill={vurgu()} opacity={0.75 - 0.4 * buz} />
          {Array.from({ length: 9 }, (_, k) => { const x0 = 8 + k * 13, l = buz * (8 + (k % 3) * 5), sp = 0.5 + 0.5 * Math.sin(f / 6 + k);
            return <g key={k} opacity={buz * (0.6 + 0.4 * sp)} stroke={BUZ} strokeWidth={1}>
              <line x1={x0} y1={10} x2={x0} y2={10 + l} /><line x1={x0 - l / 3} y1={10 + l / 2} x2={x0 + l / 3} y2={10 + l / 2} /></g>; })}
          <text x={150} y={42} fontFamily="Archivo, Arial" fontSize={30} fill={BUZ} opacity={A(46, 56, 0, 1)}>?</text>
        </svg>
      </div>
    </div>
    <Alt t={parca[1]} op={A(46, 56, 0, 1)} />
  </Panel></Sar>);
};

/* 8. WH-RECHNUNG */
export const WhRechnung: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const mah = sayi(parca[0], 18000), wh = sayi(parca[1], 66.6), hes = mah * 3.7 / 1000;
  const tutar = Math.abs(hes - wh) / wh < 0.03, r = tutar ? YESIL : KIRMIZI;
  const EN = 640, BOY = 230, p = konum(yer, w, h, EN, BOY);
  const g = (t0: number) => interpolate(f, [t0, t0 + 8], [0, 1], kl);
  const parca3 = [`${sayiYaz(mah)} mAh`, T("× 3,7 V", "× 3.7 V"), `= ${virgul(hes, 1)} Wh`];
  const sonuc = g(44);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`${T("NACHGERECHNET", "DOUBLE-CHECKED")} · ${parca[2] || ""}`} />
    <div style={{ display: "flex", gap: 14, alignItems: "baseline" }}>
      {parca3.map((s, i) => <div key={i} style={{ opacity: g(8 + i * 12), transform: `translateY(${(1 - g(8 + i * 12)) * 14}px)` }}>
        <Buyuk t={s} boy={i === 2 ? 38 : 32} renk={i === 2 ? r : undefined} /></div>)}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18, opacity: sonuc }}>
      <div style={{ width: 44, height: 44, borderRadius: 22, border: `2px solid ${r}`, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 26, color: r, boxShadow: `0 0 ${10 + 6 * Math.sin(f / 7)}px ${r}`, transform: `scale(${interpolate(f, [44, 52], [1.5, 1], kl)})` }}>{tutar ? "✓" : "✗"}</div>
      <Sat t={`${T("LAUT SEITE", "LISTING SAYS")} ${virgul(wh, wh % 1 ? 1 : 0)} Wh`} boy={17} />
      {!tutar && <Sat t={`→ ${T("PASST ZU", "MATCHES")} ≈ ${sayiYaz(Math.round(wh / 3.7 * 1000 / 100) * 100)} mAh`} boy={15} renk="rgba(255,255,255,0.88)" />}
    </div>
    <Alt t={parca[3]} op={A(52, 62, 0, 1)} />
  </Panel></Sar>);
};

/* 9. GEWICHT — terazi */
export const Gewicht: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const g = sayi(parca[0], 423), kiyasAd = parca[1] || "", kg = sayi(parca[2], 0);
  const EN = 470, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const hedef = kg ? Math.max(-14, Math.min(14, (g - kg) / Math.max(g, kg) * 30)) : 0;
  const t = Math.max(0, f - 10);
  const aci = hedef + (f > 10 ? 18 * Math.exp(-t / 14) * Math.cos(t / 3.2) : 0) + Math.sin(f / 20) * 0.8;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={T("GEWICHT", "WEIGHT")} />
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <svg width={200} height={120} style={{ overflow: "visible", opacity: A(4, 14, 0, 1) }}>
        <line x1={100} y1={30} x2={100} y2={112} stroke="rgba(255,255,255,0.85)" strokeWidth={2} />
        <line x1={70} y1={112} x2={130} y2={112} stroke="rgba(255,255,255,0.85)" strokeWidth={2} />
        <g transform={`rotate(${aci} 100 30)`}>
          <line x1={10} y1={30} x2={190} y2={30} stroke={vurgu()} strokeWidth={2} style={{ filter: parla(vurgu(), 4) }} />
          <g transform={`rotate(${-aci} 20 30)`}><line x1={20} y1={30} x2={20} y2={62} stroke="#fff" strokeWidth={1} />
            <path d="M 0 62 Q 20 76 40 62" fill="none" stroke="#fff" strokeWidth={1.6} /></g>
          <g transform={`rotate(${-aci} 180 30)`}><line x1={180} y1={30} x2={180} y2={62} stroke="#fff" strokeWidth={1} />
            <path d="M 160 62 Q 180 76 200 62" fill="none" stroke="#fff" strokeWidth={1.6} /></g>
        </g>
        <circle cx={100} cy={30} r={4} fill="#fff" />
      </svg>
      <div>
        <Buyuk t={dil() === "en" ? `${virgul(A(10, 40, 0, g) / 453.6, 1)} lb` : g >= 1000 ? `${virgul(A(10, 40, 0, g) / 1000, 1)} kg` : `${Math.round(A(10, 40, 0, g))} g`} boy={46} />
        {kiyasAd && <div style={{ marginTop: 8, opacity: A(30, 40, 0, 1) }}><Sat t={`VS. ${kiyasAd}`} boy={14} renk="rgba(255,255,255,0.88)" /></div>}
      </div>
    </div>
    <Alt t={parca[3]} op={A(40, 50, 0, 1)} />
  </Panel></Sar>);
};

/* 10. KABEL — cetvel */
export const Kabel: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const cm = sayi(parca[0], 39), MAX = 60, G = 400, EN = 500, BOY = 210, p = konum(yer, w, h, EN, BOY);
  const d = A(10, 40, 0, 1), L = (cm / MAX) * G * d;
  const gez = ((f * 4) % Math.max(10, L));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={T("KABELLÄNGE", "CABLE LENGTH")} />
    <svg width={G + 20} height={90} style={{ overflow: "visible" }}>
      <path d={`M 0 26 C ${L * 0.3} 12, ${L * 0.6} 40, ${L} 26`} fill="none" stroke={KIRMIZI} strokeWidth={4} strokeLinecap="round"
        style={{ filter: parla(KIRMIZI, 5) }} />
      {d >= 1 && <circle cx={gez} cy={26 + Math.sin(gez / Math.max(L, 1) * Math.PI * 2) * 6} r={3} fill="#fff" style={{ filter: parla("#fff", 6) }} />}
      <path d={`M ${L} 18 l 18 -6 l 4 8 l -4 8 l -18 -6 z`} fill="none" stroke={KIRMIZI} strokeWidth={1.8} opacity={d} />
      <line x1={0} x2={G} y1={56} y2={56} stroke="rgba(255,255,255,0.5)" strokeWidth={1} />
      {Array.from({ length: MAX / 5 + 1 }, (_, i) => { const x = (i * 5 / MAX) * G;
        return <g key={i}><line x1={x} x2={x} y1={56} y2={i % 2 === 0 ? 66 : 61} stroke="rgba(255,255,255,0.6)" />
          {i % 2 === 0 && <text x={x} y={82} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={12} fill="rgba(255,255,255,0.88)">{i * 5}</text>}</g>; })}
      <line x1={L} x2={L} y1={30} y2={70} stroke={vurgu()} strokeWidth={1.5} strokeDasharray="3 3" opacity={d} />
    </svg>
    <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}><Buyuk t={dil() === "en" ? `${Math.round(cm * d / 2.54)} in` : `${Math.round(cm * d)} cm`} boy={40} renk={vurgu()} /></div>
    <Alt t={parca[1]} op={A(40, 50, 0, 1)} />
  </Panel></Sar>);
};

/* 11. ZWOELF VOLT — akim ibresi */
export const ZwoelfVolt: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const V = sayi(parca[0], 12), lim = sayi(parca[1], 10), MAX = 15, EN = 470, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const R = 80, cx = 100, cy = 100, a = (v: number) => Math.PI * (1 + v / MAX);
  const akim = A(8, 30, 0, 6.5) + (f > 30 ? 1.2 * Math.sin(f / 10) + 0.5 * Math.sin(f / 3.7) : 0);
  const yay = (v0: number, v1: number) => `M ${cx + R * Math.cos(a(v0))} ${cy + R * Math.sin(a(v0))} A ${R} ${R} 0 0 1 ${cx + R * Math.cos(a(v1))} ${cy + R * Math.sin(a(v1))}`;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`${V} V DAUERAUSGANG`} />
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <svg width={200} height={120} style={{ overflow: "visible" }}>
        <path d={yay(0, lim)} stroke="rgba(255,255,255,0.4)" strokeWidth={2} fill="none" />
        <path d={yay(lim, MAX)} stroke={KIRMIZI} strokeWidth={3} fill="none" style={{ filter: parla(KIRMIZI, 4) }} opacity={A(10, 20, 0, 1)} />
        {Array.from({ length: 16 }, (_, v) => <line key={v} x1={cx + (R - 6) * Math.cos(a(v))} y1={cy + (R - 6) * Math.sin(a(v))}
          x2={cx + (R + (v % 5 === 0 ? 6 : 2)) * Math.cos(a(v))} y2={cy + (R + (v % 5 === 0 ? 6 : 2)) * Math.sin(a(v))} stroke="#fff" strokeWidth={1} opacity={0.7} />)}
        <line x1={cx} y1={cy} x2={cx + (R - 12) * Math.cos(a(akim))} y2={cy + (R - 12) * Math.sin(a(akim))} stroke={vurgu()} strokeWidth={2.5}
          style={{ filter: parla(vurgu(), 5) }} />
        <circle cx={cx} cy={cy} r={5} fill="#fff" />
        <text x={cx + (R + 18) * Math.cos(a(lim))} y={cy + (R + 18) * Math.sin(a(lim))} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={13} fill={KIRMIZI}>{lim} A</text>
      </svg>
      <div><Buyuk t={`MAX. ${lim} A`} boy={34} /><div style={{ marginTop: 8 }}><Sat t={T("KÜHLBOX · LAMPE · PUMPE", "COOLER · LIGHT · PUMP")} boy={13} renk="rgba(255,255,255,0.88)" /></div></div>
    </div>
    <Alt t={parca[2]} op={A(36, 46, 0, 1)} />
  </Panel></Sar>);
};

/* 12. FAHRZEUGSCHEIN — P.1 alani */
export const Fahrzeugschein: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ccm = sayi(parca[0], 1598), EN = 500, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const v = A(18, 42, 0, ccm), puls = 0.5 + 0.5 * Math.sin(f / 7);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="FAHRZEUGSCHEIN · FELD P.1" />
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={170} height={110} style={{ overflow: "visible", opacity: A(4, 14, 0, 1) }}>
        <rect x={0} y={0} width={170} height={110} rx={6} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} />
        {[18, 34, 50, 66, 82, 98].map((y, i) => <line key={y} x1={12} x2={i === 3 ? 60 : 150} y1={y} y2={y} stroke="rgba(255,255,255,0.22)" strokeWidth={3} />)}
        <rect x={70} y={58} width={88} height={16} rx={2} fill="none" stroke={vurgu()} strokeWidth={2} style={{ filter: parla(vurgu(), 4 + puls * 6) }} />
        <text x={74} y={70} fontFamily="Archivo, Arial" fontSize={11} fill={vurgu()}>P.1</text>
      </svg>
      <div>
        <Buyuk t={`${sayiYaz(Math.round(v))} cm³`} boy={40} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 10, opacity: A(44, 54, 0, 1) }}>
          <Sat t="=" boy={22} /><Buyuk t={`${virgul(ccm / 1000, 1)} L`} boy={40} renk={vurgu()} />
        </div>
      </div>
    </div>
    <Alt t={parca[1] || "1.000 cm³ = 1 LITER"} op={A(54, 64, 0, 1)} />
  </Panel></Sar>);
};

/* PART BASI URUN ADI — afilli ama abartisiz: maske acilisi, tek isik suzmesi, iki yana uzayan ince cizgi */
export const UrunAdi: React.FC<{ ad: string; alt?: string; bas: number; sure?: number; ust?: number }> = ({ ad, alt, bas, sure = 90, ust }) => {   // ust: dikey yer (10 imza: urunleri ortmesin)
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const f = frame - bas; if (f < 0 || f > sure) return null;
  const ac = interpolate(f, [2, 22], [0, 1], { ...kl, easing: (x: number) => 1 - Math.pow(1 - x, 3) });
  const cizgi = interpolate(f, [8, 30], [0, 1], { ...kl, easing: (x: number) => 1 - Math.pow(1 - x, 3) });
  const sw = interpolate(f, [22, 46], [-20, 120], kl);
  const cik = interpolate(f, [sure - 12, sure], [1, 0], kl);
  const suz = interpolate(f, [0, sure], [0, -8]);
  const c = tema().bantIsilti;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: h * (ust ?? 0.60), display: "flex", flexDirection: "column", alignItems: "center",
      opacity: cik, transform: `translateY(${suz}px)`, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -60, width: w * 0.7, height: 260,
        background: "radial-gradient(closest-side, rgba(0,0,0,0.42), rgba(0,0,0,0) 100%)" }} />
      <div style={{ overflow: "hidden", paddingBottom: 6, position: "relative" }}>
        <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 780, 'wdth' 70", fontSize: 128, letterSpacing: "0.06em", lineHeight: 1,
          color: "#fff", transform: `translateY(${(1 - ac) * 105}%)`, whiteSpace: "nowrap",
          textShadow: `0 0 1px rgba(0,0,0,0.9), 0 3px 14px rgba(0,0,0,0.75), 0 0 18px rgba(${c},0.55), 0 0 40px rgba(${c},0.25)`,
          WebkitMaskImage: `linear-gradient(100deg, #000 ${sw - 10}%, rgba(0,0,0,0.92) ${sw}%, #000 ${sw + 10}%)` }}>
          {ad.toUpperCase()}
        </div>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "screen",
          background: `linear-gradient(100deg, transparent ${sw - 8}%, rgba(255,255,255,0.75) ${sw}%, transparent ${sw + 8}%)`,
          WebkitMaskImage: "linear-gradient(#000, #000)", opacity: ac }} />
      </div>
      <div style={{ position: "relative", width: 900 * cizgi, height: 2, marginTop: 14,
        background: `linear-gradient(90deg, transparent, rgba(${c},0.95) 20%, #fff 50%, rgba(${c},0.95) 80%, transparent)`,
        boxShadow: `0 0 12px rgba(${c},0.8)` }} />
      {alt && <div style={{ marginTop: 14, fontFamily: FONT, fontVariationSettings: "'wght' 600, 'wdth' 80", fontSize: ust != null ? 34 : 26, letterSpacing: ust != null ? "0.22em" : "0.42em",
        color: "#fff", opacity: interpolate(f, [24, 38], [0, 1], kl), textShadow: isilti() }}>{alt}</div>}
    </div>);
};

export const STARTHILFE_TURLER = ["strichliste", "amperesalat", "hubraum", "ampvhub", "lumen", "ladestand", "kaelte",
  "whrechnung", "gewicht", "kabel", "zwoelfvolt", "fahrzeugschein"];

export const starthilfeAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const o = { yer, parca, bas, sure };
  const stil: Stil = zorStil ?? "cizgi";
  const M: Record<string, React.FC<Ozellik>> = { strichliste: Strichliste, amperesalat: AmpereSalat, hubraum: Hubraum, ampvhub: AmpVHub,
    lumen: Lumen, ladestand: Ladestand, kaelte: Kaelte, whrechnung: WhRechnung, gewicht: Gewicht, kabel: Kabel,
    zwoelfvolt: ZwoelfVolt, fahrzeugschein: Fahrzeugschein };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil, bas }}><C {...o} /></StilCtx.Provider> : null;
};

/* DENEME — hepsi arka arkaya, gercek video resmi uzerinde */
export const StarthilfeDeneme: React.FC<{ arka?: string }> = ({ arka }) => {
  temaAyarla("sari");
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["urunadi", ["Sharmeal", "BUDGET"]],
    ["amperesalat", ["10.000 A:TITEL", "8.000 A:TEXT", "6.000 A:TABELLE", "8000A:TEILENUMMER", "VIER WERTE · EIN GERÄT"]],
    ["strichliste", ["4", "2", "STRICHLISTE", "AMPERE-ANGABEN"]],
    ["hubraum", ["10", "8", "BENZIN 10 L · DIESEL 8 L"]],
    ["lumen", ["400:SHARMEAL", "100:NOCO", "HELLSTE LAMPE DER LISTE"]],
    ["ladestand", ["75", "ALLE 2–3 MONATE NACHLADEN"]],
    ["kaelte", ["-30", "WIE VIELE STARTS BLEIBEN?"]],
    ["whrechnung", ["18000", "66,6", "DINO KRAFTPAKET", "BEIDE ANGABEN PASSEN"]],
    ["whrechnung", ["23800", "74", "POVASEE A30", "EINE ANGABE STIMMT NICHT"]],
    ["gewicht", ["423", "HALBLITERFLASCHE", "500", "LEICHTER ALS EIN HALBER LITER"]],
    ["kabel", ["39", "GERÄT MUSS NAH AN DIE BATTERIE"]],
    ["zwoelfvolt", ["12", "10", "KÜHLBOX STATT AUTOBATTERIE"]],
    ["ampvhub", ["*DINO:600:7,5;*NOCO:1000:3;POVASEE:7000:8;TREKURE:8000:6,5;SHARMEAL:10000:10", "AMPERE SPRINGEN · HUBRAUM BLEIBT"]],
    ["fahrzeugschein", ["1598", "1.000 cm³ = 1 LITER"]],
  ];
  const S = 125, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  const [tip, parca] = L[i];
  const el = tip === "urunadi" ? <UrunAdi ad={parca[0]} alt={parca[1]} bas={bas} sure={S} />
    : starthilfeAnimasyon(tip, "d", { x: 5, y: 18 }, parca, bas, S);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0b0f14" }}>
      {arka && <img src={staticFile(arka)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
        transform: `scale(${1.04 + (frame % S) / S * 0.04})` }} />}
      {el}
    </div>);
};
