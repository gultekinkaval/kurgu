/**
 * PULSOXIMETER ANIMASYONLARI — 07_pulsoximeter_de (Premium Vital) icin.
 * Rohr.tsx'in HUD / cam kabugunu kullanir (ayni tarz secimi: icerik hash'i).
 *
 *   spo2        halka gosterge 80–100 %, bolgeler: <90 kirmizi, 90–94 turuncu,
 *               95–100 yesil; sayi sayarak gelir.      "98|SAUERSTOFF|NORMAL: 95–100 %"
 *   pulswelle   akan nabiz dalgasi (PPG) + kalp atisi, bpm sayaci. "65|PULS|SCHLÄGE PRO MINUTE"
 *   perfusion   PI cubugu 0–20 %, "schwach" bolgesi; isaret degerde durur. "1,5|PERFUSIONSINDEX"
 *   toleranz    gercek deger cizgisi + cihazin ± hata bandi.  "2|GENAUIGKEIT ±2 %"
 *   messdauer   halka geri sayim -> sonuc rozeti.          "8|SEKUNDEN BIS ZUM WERT"
 */
import React from "react";
import { interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { dil, sayiOku, sayiYaz } from "./dil";
import { ALT, Alt, BEYAZ, FONT, isilti, kademe, KIRMIZI, konum, Ozellik, Sar, SIKI, SOLUK, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";
import { temaAyarla } from "./tema";

const inceMi = () => ["ince", "cizgi"].includes(React.useContext(StilCtx).stil);
const YESIL = "rgba(80,220,140,0.98)";
const TURUNCU = "rgba(255,170,60,0.98)";
const sayi = (s: string | undefined, v = 0) => { const d = sayiOku(s ?? "").deger; return isNaN(d) ? v : d; };
const virgul = (x: number, ond = 0) => x.toFixed(ond).replace(".", ",");

/* 1. SPO2 */
export const Spo2: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const hedef = Math.min(100, Math.max(80, sayi(parca[0], 98)));
  const EN = 360, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const v = A(8, 44, 80, hedef) + (f > 48 ? Math.round(Math.sin(f / 13) * 0.6) : 0);
  const R = 92, cx = 158, cy = 130, BAS = 135, YAY = 270;
  const aci = (x: number) => BAS + ((x - 80) / 20) * YAY;
  const yay = (a0: number, a1: number) => {
    const r = (a: number) => [cx + R * Math.cos(a * Math.PI / 180), cy + R * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = r(a0), [x1, y1] = r(a1);
    return `M ${x0} ${y0} A ${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const renk = v < 90 ? KIRMIZI : v < 95 ? TURUNCU : YESIL;
  const KAL = inceMi() ? 4 : 16;
  const bolge = A(0, 14, 0, 1);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "SPO₂"} />
      <svg width={316} height={244} style={{ display: "block" }}>
        <path d={yay(aci(80), aci(100))} stroke="rgba(255,255,255,0.16)" strokeWidth={KAL === 4 ? 1.5 : 16} fill="none" />
        <g opacity={bolge * 0.55}>
          <path d={yay(aci(80), aci(90))} stroke={KIRMIZI} strokeWidth={4} fill="none" transform={`translate(0,0)`} />
          <path d={yay(aci(90.3), aci(95))} stroke={TURUNCU} strokeWidth={4} fill="none" />
          <path d={yay(aci(95.3), aci(100))} stroke={YESIL} strokeWidth={4} fill="none" />
        </g>
        <path d={yay(aci(80), Math.max(aci(80) + 0.5, aci(v)))} stroke={renk} strokeWidth={KAL} fill="none" strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 10px ${renk})` }} />
        {(() => { const a = aci(v) * Math.PI / 180, nb = 1 + 0.5 * Math.max(0, Math.sin(f / 6));
          return <circle cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r={5 * nb} fill="#fff" opacity={A(40, 46, 0, 1)}
            style={{ filter: `drop-shadow(0 0 8px ${renk})` }} />; })()}
        {[80, 90, 95, 100].map(t => {
          const a = aci(t) * Math.PI / 180;
          return <text key={t} x={cx + (R + 24) * Math.cos(a)} y={cy + (R + 24) * Math.sin(a) + 5} textAnchor="middle"
            fontFamily="Archivo, Arial" fontSize={13} fill={SOLUK}>{t}</text>;
        })}
        <text x={cx} y={cy + 18} textAnchor="middle" fontFamily="Archivo, Arial" fontWeight={800} fontSize={70}
          fill={BEYAZ} style={{ fontVariationSettings: SIKI }}>{Math.round(v)}</text>
        <text x={cx} y={cy + 46} textAnchor="middle" fontFamily="Archivo, Arial" fontSize={18} fill={renk}
          style={{ fontVariationSettings: ALT, letterSpacing: "0.2em" }}>% SpO₂</text>
      </svg>
      <Alt t={parca[2]} op={A(36, 46, 0, 1)} />
    </Panel></Sar>
  );
};

/* 2. PULSWELLE — akan PPG dalgasi */
const ppg = (t: number) => {            // t: atim fazi 0..1
  const sis = Math.exp(-Math.pow((t - 0.18) / 0.07, 2));
  const dik = 0.35 * Math.exp(-Math.pow((t - 0.42) / 0.08, 2));
  return sis + dik;
};
export const PulsWelle: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const bpm = sayi(parca[0], 65);
  const EN = 480, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const G = 430, H = 100, per = (60 / Math.max(30, bpm)) * fps;   // bir atim kac kare
  const kayma = f * 3.2;                                          // px/kare
  const atimPx = per * 3.2;
  const ciz = A(4, 30, 0, 1);
  const pts: string[] = [];
  for (let x = 0; x <= G * ciz; x += 3) {
    const faz = (((x - kayma) / atimPx) % 1 + 1) % 1;
    pts.push(`${x},${H - 8 - ppg(faz) * (H - 22)}`);
  }
  const atim = ((f % per) / per);
  const kalp = 1 + 0.22 * Math.exp(-Math.pow((atim - 0.18) / 0.08, 2));
  const say = Math.round(A(8, 40, 0, bpm));
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "PULS"} />
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 40, color: KIRMIZI, transform: `scale(${kalp})`, filter: `drop-shadow(0 0 8px ${KIRMIZI})` }}>♥</div>
        <Buyuk t={`${say} BPM`} boy={46} />
      </div>
      <svg width={G} height={H} style={{ display: "block", marginTop: 8 }}>
        {[0.25, 0.5, 0.75].map(y => <line key={y} x1={0} x2={G} y1={H * y} y2={H * y} stroke="rgba(255,255,255,0.07)" />)}
        <polyline points={pts.join(" ")} fill="none" stroke={vurgu()} strokeWidth={3.5} strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 6px ${vurgu()})` }} />
        {pts.length > 0 && (() => { const [x, y] = pts[pts.length - 1].split(",").map(Number);
          return <circle cx={x} cy={y} r={5} fill={BEYAZ} />; })()}
      </svg>
      <Alt t={parca[2]} op={A(30, 40, 0, 1)} />
    </Panel></Sar>
  );
};

/* 3. PERFUSION — PI 0–20 % (log olcek), 0,4 altı "schwach" */
export const Perfusion: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const pi = Math.max(0.1, Math.min(20, sayi(parca[0], 1.5)));
  const EN = 470, BOY = 220, p = konum(yer, w, h, EN, BOY), G = 420;
  const x = (v: number) => (Math.log10(v / 0.1) / Math.log10(200)) * G;
  const v = A(10, 40, 0.1, pi) * (f > 44 ? 1 + 0.06 * Math.sin(f / 10) : 1);
  const zayif = x(0.4), PH = inceMi() ? 4 : 16;
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "PERFUSIONSINDEX"} />
      <Buyuk t={`PI ${virgul(v, 1)} %`} boy={44} renk={v < 0.4 ? KIRMIZI : undefined} />
      <div style={{ position: "relative", width: G, height: 60, marginTop: 20 }}>
        <div style={{ position: "absolute", left: 0, top: (16 - PH) / 2, width: G, height: PH, borderRadius: 8,
          background: `linear-gradient(90deg, ${KIRMIZI} 0, ${TURUNCU} ${zayif}px, ${YESIL} ${zayif + 60}px, ${YESIL} 100%)`, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: x(v) - 3, top: -8, width: 6, height: 32, background: BEYAZ, borderRadius: 3,
          boxShadow: "0 0 10px rgba(255,255,255,0.8)" }} />
        {[0.2, 1, 5, 20].map(t => (
          <div key={t} style={{ position: "absolute", left: x(t) - 20, top: 26, width: 40, textAlign: "center",
            fontFamily: FONT, fontSize: 12, color: SOLUK }}>{virgul(t, t < 1 ? 1 : 0)}</div>))}
        <div style={{ position: "absolute", left: 0, top: 44, fontFamily: FONT, fontVariationSettings: ALT, fontSize: 12,
          letterSpacing: "0.16em", color: KIRMIZI, opacity: A(30, 40, 0, 1) }}>SCHWACH</div>
      </div>
      <Alt t={parca[2]} op={A(34, 44, 0, 1)} />
    </Panel></Sar>
  );
};

/* 4. TOLERANZ — gercek deger + cihazin ± bandi */
export const Toleranz: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const pm = sayi(parca[0], 2), gercek = sayi(parca[2], 94);
  const EN = 470, BOY = 230, p = konum(yer, w, h, EN, BOY), G = 420;
  const MIN = 86, MAX = 100, x = (v: number) => ((v - MIN) / (MAX - MIN)) * G;
  const ac = A(14, 38, 0, 1);
  const titre = Math.sin(f / 4) * pm * A(30, 44, 0, 1);
  const ikinci = parca[4] ? sayi(parca[4], 0) : 0, ac2 = A(40, 58, 0, 1);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "GENAUIGKEIT"} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <Buyuk t={`± ${virgul(pm, pm % 1 ? 1 : 0)} %`} boy={46} />
        {ikinci > 0 && <Sat t={`ANDERE: ± ${virgul(ikinci, ikinci % 1 ? 1 : 0)} %`} boy={16} op={A(40, 50, 0, 1)} />}
      </div>
      <div style={{ position: "relative", width: G, height: 70, marginTop: 22 }}>
        <div style={{ position: "absolute", left: 0, top: 18, width: G, height: 2, background: SOLUK }} />
        <div style={{ position: "absolute", left: x(gercek - pm * ac), top: 6, width: x(gercek + pm * ac) - x(gercek - pm * ac), height: 26,
          background: `${vurgu()}`, opacity: 0.35, borderRadius: 4 }} />
        {ikinci > 0 && <div style={{ position: "absolute", left: x(gercek - ikinci * ac2), top: 2, width: x(gercek + ikinci * ac2) - x(gercek - ikinci * ac2), height: 34,
          border: `2px dashed ${BEYAZ}`, opacity: 0.55, borderRadius: 4, boxSizing: "border-box" }} />}
        <div style={{ position: "absolute", left: x(gercek) - 1, top: 0, width: 2, height: 38, background: BEYAZ }} />
        <div style={{ position: "absolute", left: x(gercek + titre) - 6, top: 13, width: 12, height: 12, borderRadius: 6,
          background: vurgu(), boxShadow: `0 0 10px ${vurgu()}`, opacity: A(28, 34, 0, 1) }} />
        {[86, 90, 95, 100].map(t => (
          <div key={t} style={{ position: "absolute", left: x(t) - 15, top: 44, width: 30, textAlign: "center",
            fontFamily: FONT, fontSize: 12, color: t === 90 ? KIRMIZI : SOLUK }}>{t}</div>))}
      </div>
      <Alt t={parca[3]} op={A(34, 44, 0, 1)} />
    </Panel></Sar>
  );
};

/* 5. MESSDAUER — halka geri sayim, sonunda ✓ */
export const MessZeit: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const sn = sayi(parca[0], 8);
  const EN = 300, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const ilerle = A(8, Math.min(sure - 30, 70), 0, 1);
  const kalan = Math.ceil(sn * (1 - ilerle));
  const bitti = ilerle >= 0.999;
  const R = 70, C = 2 * Math.PI * R, KAL = inceMi() ? 3 : 12;
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "MESSZEIT"} />
      <svg width={256} height={180} style={{ display: "block" }}>
        <circle cx={128} cy={90} r={R} stroke="rgba(255,255,255,0.16)" strokeWidth={KAL === 3 ? 1 : 12} fill="none" />
        <circle cx={128} cy={90} r={R} stroke={bitti ? YESIL : vurgu()} strokeWidth={KAL} fill="none" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - ilerle)} transform="rotate(-90 128 90)"
          opacity={bitti ? 0.65 + 0.35 * Math.sin(f / 7) : 1}
          style={{ filter: `drop-shadow(0 0 ${bitti ? 8 + 6 * Math.sin(f / 7) : 8}px ${bitti ? YESIL : vurgu()})` }} />
        <text x={128} y={108} textAnchor="middle" fontFamily="Archivo, Arial" fontWeight={800} fontSize={bitti ? 56 : 52}
          fill={bitti ? YESIL : BEYAZ} style={{ fontVariationSettings: SIKI }}>{bitti ? "✓" : `${kalan} s`}</text>
      </svg>
      <Alt t={parca[2]} op={A(20, 30, 0, 1)} />
    </Panel></Sar>
  );
};

/* ---- METNE OZEL (07 script'i geldikten sonra) ---- */
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number }> = ({ t, boy = 17, renk: r0 = "#ffffff", op = 1 }) => { const renk = r0 === SOLUK && inceMi() ? "rgba(255,255,255,0.92)" : r0; return (
  <div style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: boy, letterSpacing: "0.14em", color: renk, opacity: op, whiteSpace: "nowrap",
    textShadow: renk === SOLUK || renk.startsWith("rgba(255,255,255") || renk === "#ffffff" ? isilti() : `0 0 1px rgba(0,0,0,0.95), 0 1px 2px rgba(0,0,0,0.9), 0 0 5px ${renk}` }}>{t}</div>); };

/* 6. FEHLERLISTE — videonun omurgasi: urun sayfalarindaki dort hata.
   "<n|alle>|<baslik>|<alt>"   n = bu partta eklenen kayit (1..4); "alle" = finalde hepsi sirayla */
const HATALAR: [string, string, string][] = [
  ["EINHEIT", "1 METER", "BRAUN"], ["GEWICHT", "0,15 g", "MEDISANA"],
  ["LAUFZEIT", "20 SEK.", "BEURER PO 45"], ["BATTERIEN", "4 × AAA", "BEURER PO 30"]];
export const FehlerListe: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const alle = (parca[0] || "").toLowerCase().startsWith("alle");
  const n = alle ? 4 : Math.max(1, Math.min(4, Math.round(sayi(parca[0], 1))));
  const EN = 500, BOY = 312, p = konum(yer, w, h, EN, BOY);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "UNSERE FEHLERLISTE"} />
      {HATALAR.map(([alan, deger, urun], i) => {
        const yeni = alle ? true : i === n - 1;
        const t0 = alle ? 8 + i * 12 : 10;                 // satirin girdigi kare
        const gorunur = i < n;
        const harf = yeni ? Math.round(A(t0, t0 + 14, 0, deger.length)) : deger.length;
        const cizgi = yeni ? A(t0 + 16, t0 + 24, 0, 1) : 1;
        const op = !gorunur ? 0.45 : yeni ? A(t0 - 4, t0, 0, 1) : 0.9;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "7px 0",
            borderBottom: `1px solid rgba(255,255,255,0.12)`, opacity: Math.max(op, 0.22) }}>
            <div style={{ width: 26, fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 22,
              color: gorunur ? KIRMIZI : SOLUK, opacity: gorunur ? cizgi : 1 }}>{gorunur ? "✗" : `${i + 1}`}</div>
            <div style={{ width: 120 }}><Sat t={alan} boy={14} /></div>
            <div style={{ position: "relative", minWidth: 120, fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 30,
              color: BEYAZ, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
              {gorunur ? deger.slice(0, harf) : "—"}
              {gorunur && <div style={{ position: "absolute", left: -4, top: "50%", height: 4, borderRadius: 2, background: KIRMIZI,
                width: `calc(${cizgi * 100}% + 8px)`, transform: "rotate(-4deg)",
                boxShadow: `0 0 ${yeni && cizgi >= 1 ? 8 + 8 * Math.abs(Math.sin(f / 8)) : 8}px ${KIRMIZI}` }} />}
            </div>
            <div style={{ marginLeft: "auto" }}><Sat t={gorunur ? urun : ""} boy={12} renk={SOLUK} /></div>
          </div>);
      })}
      <Alt t={parca[2]} op={A(alle ? 60 : 36, alle ? 70 : 46, 0, 1)} />
    </Panel></Sar>
  );
};

/* 7. HELLIGKEIT — N kademe yanar, ekran parlakligi kademeye gore. "10|HELLIGKEITSSTUFEN|alt" */
export const Helligkeit: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const n = Math.max(2, Math.min(12, Math.round(sayi(parca[0], 10))));
  const EN = 470, BOY = 250, p = konum(yer, w, h, EN, BOY);
  // once en alta iner (los, sofa), sonra en uste cikar (gunes)
  const lv = Math.max(1, Math.round(f < 40 ? A(8, 30, n * 0.5, 1) : f < 80 ? A(42, 74, 1, n)
    : n - 2.5 + 2.5 * Math.cos((f - 80) / 18)));
  const parlak = lv / n;
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "HELLIGKEIT"} />
      <div style={{ display: "flex", alignItems: "flex-end", gap: 22 }}>
        <div style={{ width: 120, height: 84, borderRadius: 10, background: "#05080b", border: "2px solid rgba(255,255,255,0.25)",
          display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 50, color: `rgba(90,200,255,${0.15 + 0.85 * parlak})`,
            textShadow: `0 0 ${4 + 18 * parlak}px rgba(90,200,255,${parlak})` }}>98</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 84 }}>
          {Array.from({ length: n }, (_, i) => (
            <div key={i} style={{ width: inceMi() ? 4 : 16, height: 18 + (i / (n - 1)) * 62, borderRadius: 3,
              background: i < lv ? vurgu() : "rgba(255,255,255,0.12)",
              boxShadow: i < lv ? `0 0 8px ${vurgu()}` : "none" }} />))}
        </div>
      </div>
      <div style={{ marginTop: 12 }}><Buyuk t={`STUFE ${lv} / ${n}`} boy={34} /></div>
      <Alt t={parca[2]} op={A(40, 50, 0, 1)} />
    </Panel></Sar>
  );
};

/* 8. DREHEN — cihaz doner, rakamlar hep dik kalir. "6|RICHTUNGEN|alt"  ya da "90|AUTOMATISCH|alt" */
export const Drehen: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const n = Math.round(sayi(parca[0], 6));
  const derece = n >= 45;                                  // "90" = derece, "6" = yon sayisi
  const adimlar = derece ? [0, n, 0, n] : [0, 90, 180, 270, 360];
  const ADIM = 18;
  const k = Math.max(0, (f - 10) / ADIM);
  const L = adimlar.length - 1;
  const kk = k % L, i = Math.floor(kk), j = i + 1;
  const t = interpolate(kk - i, [0, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ease = t * t * (3 - 2 * t);
  const aci = adimlar[i] + (adimlar[j] - adimlar[i]) * ease;
  // rakamlar donusu takip eder ama adim bitince dik konuma oturur
  const icAci = -(adimlar[i] + (adimlar[j] - adimlar[i]) * interpolate(kk - i, [0.55, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const EN = 380, BOY = 320, p = konum(yer, w, h, EN, BOY);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[1] || "DISPLAY DREHT MIT"} />
      <div style={{ height: 180, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 170, height: 110, borderRadius: 26, border: "3px solid rgba(255,255,255,0.7)", background: "rgba(255,255,255,0.06)",
          transform: `rotate(${aci}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 104, height: 74, borderRadius: 8, background: "#05080b", border: `1px solid ${vurgu()}`,
            display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <div style={{ transform: `rotate(${icAci}deg)`, textAlign: "center", lineHeight: 1 }}>
              <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 36, color: "rgba(90,200,255,0.98)" }}>98</div>
              <div style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: 14, color: KIRMIZI }}>♥ 72</div>
            </div>
          </div>
        </div>
      </div>
      <Buyuk t={derece ? `${n}° AUTOMATISCH` : `${n} RICHTUNGEN`} boy={34} />
      <Alt t={parca[2]} op={A(30, 40, 0, 1)} />
    </Panel></Sar>
  );
};

/* 9. RANG — Amazon sirasi.
   "1|2||alt"     AMAZON #1  ->  BEI UNS #2 (damga)
   "3|||alt"      yalniz Amazon sirasi
   "1||4,7|alt"   sira titrer (MOMENTAUFNAHME), yildiz sabit (UBER JAHRE) */
export const Rang: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const am = Math.round(sayi(parca[0], 1));
  const biz = parca[1] ? Math.round(sayi(parca[1], 0)) : 0;
  const yildiz = parca[2] ? sayi(parca[2], 0) : 0;
  const EN = biz || yildiz ? 520 : 300, BOY = 210, p = konum(yer, w, h, EN, BOY);
  const titre = yildiz > 0 && f > 26;
  const DIZI = [am, am + 3, am + 1, am + 5, am + 2, am];
  const gosterilen = titre ? DIZI[Math.floor((f - 26) / 9) % DIZI.length] : am;
  const Kutu: React.FC<{ ust: string; deger: string; alt: string; renk?: string; op: number; olcek?: number }> =
    ({ ust, deger, alt, renk, op, olcek = 1 }) => (
      <div style={{ flex: 1, opacity: op, transform: `scale(${olcek})`, transformOrigin: "left center" }}>
        <Sat t={ust} boy={14} />
        <div style={{ marginTop: 6, transform: `scale(${1 + 0.035 * Math.sin(useCurrentFrame() / 9)})`, transformOrigin: "left center" }}><Buyuk t={deger} boy={64} renk={renk} /></div>
        <div style={{ marginTop: 8 }}><Sat t={alt} boy={13} renk={SOLUK} /></div>
      </div>);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[4] || "BESTSELLER-RANG"} />
      <div style={{ display: "flex", gap: 24 }}>
        <Kutu ust="AMAZON" deger={`#${gosterilen}`} alt={yildiz ? "MOMENTAUFNAHME" : "OXIMETER"} op={A(4, 14, 0, 1)}
          renk={titre ? TURUNCU : undefined} />
        {biz > 0 && <Kutu ust="BEI UNS" deger={`#${biz}`} alt="IM VERGLEICH" op={A(26, 34, 0, 1)} olcek={A(26, 36, 1.4, 1)}
          renk={vurgu()} />}
        {yildiz > 0 && <Kutu ust="STERNE" deger={`${virgul(yildiz, 1)} ★`} alt="ÜBER JAHRE GESAMMELT" op={A(30, 40, 0, 1)} renk={YESIL} />}
      </div>
      <Alt t={parca[3]} op={A(40, 50, 0, 1)} />
    </Panel></Sar>
  );
};

/* 10. UNRUHE — duzgun dalga titremeye doner, uyari simgesi: tekrar olc. "<baslik>|<alt>" */
export const Unruhe: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const EN = 480, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const G = 430, H = 96, kayma = f * 3.2, atimPx = 23 * 3.2;
  const gurultu = A(30, 44, 0, 1);
  const pts: string[] = [];
  for (let x = 0; x <= G * A(4, 26, 0, 1); x += 3) {
    const faz = (((x - kayma) / atimPx) % 1 + 1) % 1;
    const n = (Math.sin(x * 0.37 + f * 1.3) + Math.sin(x * 0.11 - f * 0.7) * 0.8) * 0.35 * gurultu;
    pts.push(`${x},${Math.max(4, Math.min(H - 4, H - 14 - (ppg(faz) + n) * (H - 30) * 0.85))}`);
  }
  const uyari = f > 46;
  const yan = uyari && Math.floor(f / 8) % 2 === 0;
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={parca[0] || "UNRUHIGE MESSUNG"} />
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Buyuk t={gurultu > 0.5 ? "-- %" : "97 %"} boy={44} renk={gurultu > 0.5 ? SOLUK : undefined} />
        <div style={{ fontSize: 40, lineHeight: 1, color: TURUNCU, opacity: uyari ? (yan ? 1 : 0.45) : 0,
          filter: `drop-shadow(0 0 10px ${TURUNCU})` }}>⚠</div>
      </div>
      <svg width={G} height={H} style={{ display: "block", marginTop: 6, marginBottom: 10 }}>
        <polyline points={pts.join(" ")} fill="none" stroke={gurultu > 0.5 ? TURUNCU : vurgu()} strokeWidth={3.5} strokeLinejoin="round" />
      </svg>
      <Sat t="BITTE NOCHMAL MESSEN" boy={18} renk={TURUNCU} op={A(48, 56, 0, 1)} />
      <Alt t={parca[1]} op={A(56, 64, 0, 1)} />
    </Panel></Sar>
  );
};

/* 11. GARANTIE — yil cubuklari. "5|2|PO 30|PO 45|alt"; 0 = KEINE (kirmizi) */
export const Garantie: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const satir: [number, string][] = [[sayi(parca[0], 2), parca[2] || ""]];
  if (parca[1]) satir.push([sayi(parca[1], 2), parca[3] || ""]);
  const EN = 480, BOY = 120 + satir.length * 62, p = konum(yer, w, h, EN, BOY), G = 250, MAX = 5;
  const ince = inceMi();
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t="GARANTIE" />
      {satir.map(([yil, ad], i) => {
        const dol = A(10 + i * 10, 34 + i * 10, 0, 1);
        const H = ince ? 4 : 22;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, height: 56 }}>
            <div style={{ width: 120 }}><Sat t={ad} boy={15} /></div>
            {yil > 0 ? <>
              <div style={{ position: "relative", width: G, height: H, background: "rgba(255,255,255,0.14)", borderRadius: 4 }}>
                <div style={{ width: (yil / MAX) * G * dol, height: H, borderRadius: 4, background: i === 0 ? vurgu() : "rgba(255,255,255,0.55)",
                  boxShadow: i === 0 ? `0 0 10px ${vurgu()}` : "none" }} />
                {dol >= 1 && <div style={{ position: "absolute", top: ince ? -3 : 0, height: ince ? 10 : H, width: 30, borderRadius: 5,
                  left: ((f * 4 + i * 60) % Math.max(30, (yil / MAX) * G)) - 15,
                  background: "radial-gradient(closest-side, rgba(255,255,255,0.95), transparent)" }} />}
                {[1, 2, 3, 4].map(t => <div key={t} style={{ position: "absolute", left: (t / MAX) * G, top: ince ? -4 : 0, width: ince ? 1 : 2, height: ince ? 12 : 22, background: ince ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)" }} />)}
              </div>
              <Buyuk t={`${Math.round(yil * dol)} J.`} boy={30} />
            </> : <Buyuk t="KEINE" boy={34} renk={KIRMIZI} />}
          </div>);
      })}
      <Alt t={parca[4]} op={A(36, 46, 0, 1)} />
    </Panel></Sar>
  );
};

/* 12. BEWERTUNG — sayac yuvarlak sayiya gelir, sonra "exakt" degere tik tik. "28400|28411|4,6|alt" */
export const Bewertung: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const yuv = sayi(parca[0], 1000), tam = parca[1] ? sayi(parca[1], yuv) : yuv, yildiz = sayi(parca[2], 0);
  const EN = 470, BOY = 236, p = konum(yer, w, h, EN, BOY);
  const v = f < 40 ? A(6, 34, 0, yuv) : interpolate(f, [44, 60], [yuv, tam], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exakt = tam !== yuv && f >= 60;
  const dolu = A(14, 40, 0, yildiz / 5);
  return (
    <Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
      <Baslik t={dil() === "en" ? "REVIEWS" : "BEWERTUNGEN"} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <Buyuk t={sayiYaz(Math.round(v))} boy={60} />
        <div style={{ opacity: exakt ? 1 : 0, transform: `scale(${exakt ? interpolate(f, [60, 66], [1.6, 1], { extrapolateRight: "clamp" }) : 1})`,
          border: `2px solid ${vurgu()}`, padding: "2px 8px", borderRadius: 4 }}><Sat t={dil() === "en" ? "EXACT" : "EXAKT"} boy={15} renk={vurgu()} /></div>
      </div>
      {yildiz > 0 && <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14 }}>
        <div style={{ position: "relative", fontSize: 34, letterSpacing: 4, lineHeight: 1 }}>
          <div style={{ color: "rgba(255,255,255,0.18)" }}>★★★★★</div>
          <div style={{ position: "absolute", left: 0, top: 0, width: `${dolu * 100}%`, overflow: "hidden", whiteSpace: "nowrap",
            color: vurgu(), textShadow: `0 0 ${10 + 6 * Math.sin(f / 8)}px ${vurgu()}` }}>★★★★★</div>
          {f > 40 && <div style={{ position: "absolute", top: -4, bottom: -4, width: 26, left: `${((f - 40) % 45) / 45 * 110 - 10}%`,
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", mixBlendMode: "screen" }} />}
        </div>
        <Buyuk t={sayiYaz(dolu * 5, 1)} boy={34} />
      </div>}
      <Alt t={parca[3]} op={A(40, 50, 0, 1)} />
    </Panel></Sar>
  );
};

export const PULSOX_TURLER = ["spo2", "pulswelle", "perfusion", "toleranz", "messdauer",
  "fehlerliste", "helligkeit", "drehen", "rang", "unruhe", "garantie", "bewertung"];

export const pulsoxAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const o = { yer, parca, bas, sure };
  const h = (tip + parca.join("|")).split("").reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
  // 07: kullanici "arkasi bos, ince cizgili" 05 Vital tarzini secti -> hepsi cizgi
  const stil: Stil = zorStil ?? "cizgi"; void h;
  let el: React.ReactElement | null = null;
  if (tip === "spo2") el = <Spo2 {...o} />;
  else if (tip === "pulswelle") el = <PulsWelle {...o} />;
  else if (tip === "perfusion") el = <Perfusion {...o} />;
  else if (tip === "toleranz") el = <Toleranz {...o} />;
  else if (tip === "messdauer") el = <MessZeit {...o} />;
  else if (tip === "fehlerliste") el = <FehlerListe {...o} />;
  else if (tip === "helligkeit") el = <Helligkeit {...o} />;
  else if (tip === "drehen") el = <Drehen {...o} />;
  else if (tip === "rang") el = <Rang {...o} />;
  else if (tip === "unruhe") el = <Unruhe {...o} />;
  else if (tip === "garantie") el = <Garantie {...o} />;
  else if (tip === "bewertung") el = <Bewertung {...o} />;
  return el ? <StilCtx.Provider key={key} value={{ stil, bas }}>{el}</StilCtx.Provider> : null;
};

/* DENEME — bes animasyon arka arkaya (iki tarzda) */
export const PulsoxDeneme: React.FC<{ zorStil?: Stil; arka?: string }> = ({ zorStil, arka }) => {
  temaAyarla("vital");
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["fehlerliste", ["2", "UNSERE FEHLERLISTE", "LEICHTER ALS EINE BÜROKLAMMER?"]],
    ["fehlerliste", ["alle", "UNSERE FEHLERLISTE", "VIER EINTRÄGE"]],
    ["helligkeit", ["10", "HELLIGKEITSSTUFEN", "SOFA ODER MITTAGSSONNE"]],
    ["drehen", ["6", "DISPLAY DREHT MIT", "ZAHLEN STEHEN RICHTIG HERUM"]],
    ["drehen", ["90", "DISPLAY DREHT MIT", ""]],
    ["rang", ["1", "2", "", "BESTSELLER ≠ TESTSIEGER"]],
    ["rang", ["1", "", "4,7", "RANG SCHWANKT STÜNDLICH"]],
    ["unruhe", ["UNRUHE-SYMBOL", "HAND WACKELT → WERT UNSICHER"]],
    ["garantie", ["5", "2", "PO 30", "PO 45", "LAUT PRODUKTSEITE"]],
    ["garantie", ["0", "2", "HERSTELLER", "GESETZLICH", "GEWÄHRLEISTUNG ≠ GARANTIE"]],
    ["bewertung", ["28400", "28411", "4,6", "MEISTE BEWERTUNGEN"]],
    ["toleranz", ["0,5", "GENAUIGKEIT LAUT SEITE", "94", "TIPPFEHLER?", "2"]],
  ];
  const S = 120, i = Math.floor(frame / S) % L.length;
  const [tip, parca] = L[i];
  const stil: Stil = zorStil ?? (i % 2 === 0 ? "hud" : "cam");
  const bas = Math.floor(frame / S) * S;
  const o = { yer: { x: 8, y: 22 }, parca, bas, sure: S };
  const el = pulsoxAnimasyon(tip, "d", o.yer, parca, bas, S);
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 70% 40%, #2a3440, #0b0f14)" }}>
      {arka && <img src={staticFile(arka)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      {el && <StilCtx.Provider value={{ stil, bas }}>{el.props.children}</StilCtx.Provider>}
    </div>);
};
