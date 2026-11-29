/**
 * STECKDOSE ANIMASYONLARI — 10_steckdose_de (Premium Auslese). Tez: "Typenschild neben die Grenze der Steckdose".
 * 08'in ince cizgi kabugu (Panel/Baslik/Buyuk), surekli hareket, gercekci; cizgi film yok.
 *
 *   wattgrenze      priz siniri cubugu, cihaz Watt'i biner; sigarsa yesil, asarsa kirmizi "AUS"   "2500|2000|HEIZLÜFTER|alt"
 *   standbyluecke   0–3 W gorunmez bolge, yanip sonen standby lambalari, kWh/Jahr sayaci          "3|26|130|alt"
 *   appzaehler      telefon, uygulama karolari tek tek eklenir, sayac                              "2|SHELLY;SMART LIFE;EWELINK;TAPO|alt"
 *   doppeldose      cift priz onden; iki fis yan yana, kucuk olcu sigar / buyuk olcu carpisir      "4,4|5,1|alt"
 *   ampererechnung  A × 230 V = W, sayfadaki deger ile kiyas (✓ / ≠)                               "16|230|4000|alt"
 *   typenschild     cihaz etiketi, Watt satiri vurgulanir, priz sinirina ok                       "2000|2500|alt"
 */
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { sayiOku, sayiYaz } from "./dil";
import { Alt, FONT, isilti, kademe, KIRMIZI, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";

const YESIL = "rgba(80,220,140,0.98)";
const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const sayi = (s: string | undefined, v = 0) => { const d = sayiOku(s ?? "").deger; return isNaN(d) ? v : d; };
const virgul = (x: number, ond = 0) => x.toFixed(ond).replace(".", ",");
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number }> = ({ t, boy = 16, renk = "#fff", op = 1 }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: boy, letterSpacing: "0.1em",
    color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}</div>);
const Isaret: React.FC<{ ok: boolean; f: number; t0: number }> = ({ ok, f, t0 }) => {
  const r = ok ? YESIL : KIRMIZI;
  return <div style={{ width: 44, height: 44, borderRadius: 22, border: `2px solid ${r}`, display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 26, color: r, boxShadow: `0 0 ${10 + 6 * Math.sin(f / 7)}px ${r}`, opacity: interpolate(f, [t0, t0 + 6], [0, 1], kl),
    transform: `scale(${interpolate(f, [t0, t0 + 8], [1.5, 1], kl)})` }}>{ok ? "✓" : "✗"}</div>;
};

/* 1. WATTGRENZE */
export const Wattgrenze: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const lim = sayi(parca[0], 2500), cihaz = sayi(parca[1], 2000), ad = parca[2] || "GERÄT";
  const MAX = Math.max(4000, cihaz * 1.15), EN = 600, BOY = 250, p = konum(yer, w, h, EN, BOY), BW = 540;
  const x = (v: number) => (v / MAX) * BW;
  const dolu = A(14, 44, 0, cihaz), asar = cihaz > lim, gecti = dolu > lim;
  const renk = gecti ? KIRMIZI : YESIL;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`GRENZE DER STECKDOSE · ${sayiYaz(lim)} W`} />
    <svg width={BW} height={96} style={{ overflow: "visible" }}>
      <rect x={0} y={34} width={BW} height={26} rx={4} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={1.5} />
      <rect x={x(lim)} y={34} width={BW - x(lim)} height={26} fill="rgba(255,70,70,0.16)" opacity={A(6, 14, 0, 1)} />
      <rect x={2} y={36} width={Math.max(0, x(dolu) - 4)} height={22} rx={3} fill={renk} opacity={0.85} style={{ filter: parla(renk, 6) }} />
      <line x1={x(lim)} x2={x(lim)} y1={20} y2={74} stroke={vurgu()} strokeWidth={3} style={{ filter: parla(vurgu(), 5) }} opacity={A(4, 12, 0, 1)} />
      <text x={x(lim)} y={14} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={15} fill={vurgu()} opacity={A(4, 12, 0, 1)}>{sayiYaz(lim)} W</text>
      <text x={Math.min(BW - 4, Math.max(40, x(dolu)))} y={92} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={15} fill="#fff">{ad} {sayiYaz(Math.round(dolu / 10) * 10)} W</text>
    </svg>
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 4 }}>
      <Isaret ok={!asar} f={f} t0={48} />
      <div style={{ opacity: A(48, 56, 0, 1) }}><Buyuk t={asar ? "ÜBERLAST · AUS" : "PASST"} boy={34} renk={asar ? KIRMIZI : YESIL} /></div>
    </div>
    <Alt t={parca[3]} op={A(58, 68, 0, 1)} />
  </Panel></Sar>);
};

/* 2. STANDBY-LUECKE */
export const Standbyluecke: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const esik = sayi(parca[0], 3), bir = sayi(parca[1], 26), bes = sayi(parca[2], 130);
  const EN = 600, BOY = 260, p = konum(yer, w, h, EN, BOY), BW = 540, MAX = 10, x = (v: number) => (v / MAX) * BW;
  const sayac = f < 50 ? A(20, 46, 0, bir) : A(54, 74, bir, bes);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`ANZEIGE ERST AB ${virgul(esik)} W`} />
    <svg width={BW} height={84} style={{ overflow: "visible" }}>
      <rect x={0} y={20} width={x(esik)} height={40} fill="rgba(0,0,0,0.55)" stroke="rgba(255,255,255,0.25)" strokeDasharray="4 4" opacity={A(4, 14, 0, 1)} />
      {[0.5, 1.2, 1.9, 2.5].map((v, i) => { const on = 0.35 + 0.65 * Math.abs(Math.sin(f / 9 + i * 1.7));
        return <circle key={i} cx={x(v)} cy={40} r={5} fill={KIRMIZI} opacity={on * A(8 + i * 3, 14 + i * 3, 0, 1)} style={{ filter: parla(KIRMIZI, 5) }} />; })}
      <line x1={0} x2={BW} y1={64} y2={64} stroke="rgba(255,255,255,0.5)" />
      {Array.from({ length: MAX + 1 }, (_, v) => <g key={v}><line x1={x(v)} x2={x(v)} y1={60} y2={68} stroke="#fff" opacity={0.7} />
        <text x={x(v)} y={82} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={12} fill="rgba(255,255,255,0.8)">{v}</text></g>)}
      <line x1={x(esik)} x2={x(esik)} y1={12} y2={68} stroke={vurgu()} strokeWidth={3} style={{ filter: parla(vurgu(), 5) }} />
      <text x={x(esik) / 2} y={12} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={13} letterSpacing="2" fill="rgba(255,255,255,0.85)" opacity={A(10, 18, 0, 1)}>UNSICHTBAR</text>
    </svg>
    <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 8, opacity: A(18, 26, 0, 1) }}>
      <Buyuk t={`${sayiYaz(Math.round(sayac))} kWh`} boy={40} renk={vurgu()} />
      <Sat t={f < 50 ? "PRO JAHR · 1 GERÄT" : "PRO JAHR · 5 GERÄTE"} boy={16} />
    </div>
    <Alt t={parca[3]} op={A(70, 80, 0, 1)} />
  </Panel></Sar>);
};

/* 3. APP-ZAEHLER */
export const Appzaehler: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const n = Math.round(sayi(parca[0], 1)), adlar = (parca[1] || "").split(";").filter(Boolean);
  const EN = 520, BOY = 270, p = konum(yer, w, h, EN, BOY);
  const karo = (i: number) => interpolate(f, [10 + i * 7, 18 + i * 7], [0, 1], kl);
  const son = 10 + (n - 1) * 7;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="APP-ZÄHLUNG" />
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={120} height={190} style={{ overflow: "visible" }}>
        <rect x={2} y={2} width={116} height={186} rx={16} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={2} />
        {Array.from({ length: n }, (_, i) => { const c = karo(i), yeni = i === n - 1;
          const r = yeni ? vurgu() : "rgba(255,255,255,0.85)";
          return <rect key={i} x={16 + (i % 2) * 48} y={22 + Math.floor(i / 2) * 50} width={40} height={40} rx={9} fill="none" stroke={r} strokeWidth={yeni ? 3 : 2}
            opacity={c} transform={`translate(${(1 - c) * 20} 0)`} style={{ filter: yeni ? parla(r, 4 + 4 * Math.sin(f / 6)) : undefined }} />; })}
      </svg>
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <Buyuk t={`APP ${n}`} boy={52} renk={vurgu()} /><Sat t="/ 5 STECKDOSEN" boy={16} op={A(son, son + 8, 0, 1)} />
        </div>
        <div style={{ marginTop: 12, opacity: A(son + 4, son + 12, 0, 1) }}>
          {adlar.slice(0, n).map((a, i) => <Sat key={i} t={`${i + 1} · ${a}`} boy={15} renk={i === n - 1 ? vurgu() : "rgba(255,255,255,0.85)"} />)}
        </div>
      </div>
    </div>
    <Alt t={parca[2]} op={A(son + 14, son + 24, 0, 1)} />
  </Panel></Sar>);
};

/* 4. DOPPELDOSE */
export const Doppeldose: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const kucuk = sayi(parca[0], 4.4), buyuk = sayi(parca[1], 5.1), ARA = 4.6;   // iki dose merkezi arasi ~4,6 cm (tipik cift priz)
  const EN = 620, BOY = 270, p = konum(yer, w, h, EN, BOY), S = 34;            // 1 cm = 34 px
  const ikinci = f > 46, olcu = ikinci ? buyuk : kucuk, carp = olcu > ARA;
  const g = ikinci ? A(46, 60, 0, 1) : A(12, 26, 0, 1), renk = carp ? KIRMIZI : YESIL;
  const cx1 = 110, cx2 = cx1 + ARA * S, cy = 90, kw = olcu * S * g;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="DOPPELSTECKDOSE · ZWEI NEBENEINANDER" />
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={330} height={180} style={{ overflow: "visible" }}>
        <rect x={20} y={20} width={330 - 40} height={140} rx={14} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2} />
        {[cx1, cx2].map((cx, i) => <g key={i}><circle cx={cx} cy={cy} r={44} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
          <circle cx={cx - 14} cy={cy} r={4} fill="rgba(255,255,255,0.6)" /><circle cx={cx + 14} cy={cy} r={4} fill="rgba(255,255,255,0.6)" /></g>)}
        {[cx1, cx2].map((cx, i) => <rect key={"k" + i} x={cx - kw / 2} y={cy - kw / 2} width={kw} height={kw} rx={10} fill="rgba(20,24,30,0.55)"
          stroke={renk} strokeWidth={2.5} style={{ filter: parla(renk, 5) }} />)}
        {carp && g > 0.95 && <rect x={cx2 - kw / 2} y={cy - kw / 2} width={cx1 + kw / 2 - (cx2 - kw / 2)} height={kw} fill="rgba(255,70,70,0.45)"
          opacity={0.6 + 0.4 * Math.sin(f / 5)} />}
      </svg>
      <div>
        <Buyuk t={`${virgul(olcu, 1)} cm`} boy={46} renk={renk} />
        <div style={{ marginTop: 8 }}><Sat t={ikinci ? (parca[4] || "LAUT TABELLE") : (parca[3] || "LAUT TEXT")} boy={15} /></div>
        <div style={{ marginTop: 10 }}><Sat t={carp ? "WIRD ENG" : "PASST"} boy={20} renk={renk} op={g} /></div>
      </div>
    </div>
    <Alt t={parca[2]} op={A(64, 74, 0, 1)} />
  </Panel></Sar>);
};

/* 5. AMPERE-RECHNUNG */
export const Ampererechnung: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const amp = sayi(parca[0], 16), volt = sayi(parca[1], 230), seite = sayi(parca[2], 4000), hes = amp * volt;
  const tutar = Math.abs(hes - seite) / seite < 0.02, r = tutar ? YESIL : KIRMIZI;
  const EN = 640, BOY = 230, p = konum(yer, w, h, EN, BOY);
  const g = (t0: number) => interpolate(f, [t0, t0 + 8], [0, 1], kl);
  const parcalar = [`${virgul(amp, amp % 1 ? 1 : 0)} A`, `× ${volt} V`, `= ${sayiYaz(Math.round(A(32, 46, 0, hes) / 5) * 5)} W`];
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="NACHGERECHNET" />
    <div style={{ display: "flex", gap: 14, alignItems: "baseline" }}>
      {parcalar.map((s, i) => <div key={i} style={{ opacity: g(8 + i * 12), transform: `translateY(${(1 - g(8 + i * 12)) * 14}px)` }}>
        <Buyuk t={s} boy={i === 2 ? 40 : 34} renk={i === 2 ? vurgu() : undefined} /></div>)}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18 }}>
      <Isaret ok={tutar} f={f} t0={50} />
      <div style={{ opacity: g(50) }}><Sat t={`LAUT SEITE ${sayiYaz(seite)} W`} boy={18} /></div>
      {!tutar && <div style={{ opacity: g(56) }}><Sat t={hes < seite ? "→ RECHNUNG KLEINER" : "→ RECHNUNG GRÖSSER"} boy={15} renk="rgba(255,255,255,0.88)" /></div>}
    </div>
    <Alt t={parca[3]} op={A(60, 70, 0, 1)} />
  </Panel></Sar>);
};

/* 6. TYPENSCHILD */
export const Typenschild: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const watt = sayi(parca[0], 2000), lim = sayi(parca[1], 2500), ok = watt <= lim, r = ok ? YESIL : KIRMIZI;
  const EN = 620, BOY = 260, p = konum(yer, w, h, EN, BOY), puls = 0.5 + 0.5 * Math.sin(f / 7);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="TYPENSCHILD · UNTEN AM GERÄT" />
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <svg width={200} height={130} style={{ overflow: "visible", opacity: A(4, 14, 0, 1) }}>
        <rect x={0} y={0} width={200} height={130} rx={6} fill="rgba(200,205,210,0.12)" stroke="rgba(255,255,255,0.7)" strokeWidth={1.5} />
        {[20, 40, 62, 84, 106].map((y, i) => <line key={y} x1={14} x2={i === 2 ? 70 : 186} y1={y} y2={y} stroke="rgba(255,255,255,0.25)" strokeWidth={4} />)}
        <rect x={80} y={52} width={108} height={22} rx={3} fill="none" stroke={vurgu()} strokeWidth={2} style={{ filter: parla(vurgu(), 4 + puls * 6) }} />
        <text x={86} y={69} fontFamily="Archivo, Arial" fontSize={16} fill={vurgu()}>{sayiYaz(watt)} W</text>
      </svg>
      <svg width={70} height={30} style={{ overflow: "visible", opacity: A(24, 32, 0, 1) }}>
        <line x1={0} y1={15} x2={60 * A(24, 34, 0, 1)} y2={15} stroke="#fff" strokeWidth={2.5} />
        <polygon points="58,7 70,15 58,23" fill="#fff" opacity={A(32, 36, 0, 1)} />
      </svg>
      <div style={{ opacity: A(32, 42, 0, 1) }}>
        <Sat t="STECKDOSE" boy={15} />
        <Buyuk t={`${sayiYaz(lim)} W`} boy={44} />
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}><Isaret ok={ok} f={f} t0={46} />
          <Sat t={ok ? "PASST" : "ZU VIEL"} boy={20} renk={r} op={A(46, 54, 0, 1)} /></div>
      </div>
    </div>
    <Alt t={parca[2]} op={A(58, 68, 0, 1)} />
  </Panel></Sar>);
};


/* 7. RAKAM CARPMASI — kilit iddia soylendigi anda: buyuk gelir, sekerek oturur, flas + halka, sonra hafif titresir.
   "7,5 A|NUR EINMAL · IN DER TABELLE"   yer.x: rakamin merkezi (% ekran), yuz bos tarafa verilir */
export const Carpma: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { fps, width: W, height: H } = useVideoConfig();
  const f = frame - bas; if (f < 0 || f > sure) return null;
  const s = spring({ frame: f, fps, config: { damping: 8, stiffness: 200, mass: 0.7 } });
  const flas = interpolate(f, [4, 10], [0.55, 0], kl), halka = interpolate(f, [4, 26], [0, 1], kl);
  const tit = f > 20 ? Math.sin(f / 4) * 1.5 : 0, cik = interpolate(f, [sure - 8, sure], [1, 0], kl);
  const cx = (yer.x / 100) * W, cy = (yer.y / 100) * H;
  return (<AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
    <AbsoluteFill style={{ background: `rgba(255,255,255,${flas})` }} />
    <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", width: 300 + 900 * halka, height: 300 + 900 * halka, borderRadius: "50%", border: `4px solid ${vurgu()}`, opacity: 1 - halka }} />
      <div style={{ transform: `scale(${2.6 - 1.6 * s}) translateY(${tit}px)`, textAlign: "center",
        filter: "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 2px 8px rgba(0,0,0,0.85))" }}>
        <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 850, 'wdth' 66", fontSize: 170, color: "#fff", lineHeight: 0.9, whiteSpace: "nowrap",
          textShadow: `0 0 30px ${vurgu()}` }}>{parca[0]}</div>
        {parca[1] && <div style={{ marginTop: 18, fontFamily: FONT, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 34, letterSpacing: "0.16em",
          color: vurgu(), whiteSpace: "nowrap", opacity: interpolate(f, [12, 22], [0, 1], kl) }}>{parca[1]}</div>}
      </div>
    </div>
  </AbsoluteFill>);
};

export const STECKDOSE_TURLER = ["wattgrenze", "standbyluecke", "appzaehler", "doppeldose", "ampererechnung", "typenschild", "carpma"];

export const steckdoseAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { wattgrenze: Wattgrenze, standbyluecke: Standbyluecke, appzaehler: Appzaehler,
    doppeldose: Doppeldose, ampererechnung: Ampererechnung, typenschild: Typenschild, carpma: Carpma };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME — alti animasyon arka arkaya, gercek resim uzerinde */
import { AbsoluteFill, Img, staticFile } from "remotion";
import { temaAyarla } from "./tema";
export const SteckdoseDeneme: React.FC = () => {
  temaAyarla("sari");
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["wattgrenze", ["2500", "3000", "HEIZLÜFTER", "SHELLY SCHALTET AB"]],
    ["standbyluecke", ["3", "26", "130", "DAS SIEHT DIE ANTELA NICHT"]],
    ["appzaehler", ["2", "SHELLY;SMART LIFE;EWELINK;TAPO", "MAL SEHEN, WO WIR LANDEN"]],
    ["doppeldose", ["4,4", "5,1", "VORHER NACHMESSEN"]],
    ["ampererechnung", ["16", "230", "4000", "TABELLE RUNDET GROSSZÜGIG"]],
    ["typenschild", ["2000", "2500", "MEHR MUSST DU NICHT RECHNEN"]],
  ];
  const S = 100, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <Img src={staticFile("arkaB.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + (frame % S) / S * 0.04})` }} />
    {steckdoseAnimasyon(L[i][0], "d", { x: 5, y: 18 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
