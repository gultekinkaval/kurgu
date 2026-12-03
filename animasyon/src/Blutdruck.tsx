/**
 * BLUTDRUCK ANIMASYONLARI — 14_blutdruck_handgelenk_de (Premium Vital). Plan: video/14_.../promptlar/ANIMASYON_PLANI.md
 * 10/13'un ince cizgi kabugu (Panel/Baslik/Buyuk "cizgi": arkasi bos, koyu kontur), surekli hareket.
 * SAGLIK SINIRI: tansiyon degeri, esik, "normal/hoch" yazisi CIZILMEZ — olcum satirlari yalniz bos cubuk.
 *
 *   manschette    bilek cevresi cetveli 12–22 cm, urunun araligi bant olarak acilir; eski bantlar soluk
 *                 "von|bis|ETIKET|alt|eski1;eski2"   ornek "13,5|19,5|SANITAS||14-19,5"
 *   zeitstempel   cihaz ekrani, olcum satirlari; once "HEUTE FRÜH?" "GESTERN?" balonlari, sonra her satira tarih+saat damgasi
 *                 "BASLIK|alt"   (damga ~2,4 sn'de basar: vurgu bas'i soze gore ver)
 *   mittelwert3   uc olcum karti kayip tek "Ø" kartinda birlesir      "ETIKET|alt"
 *   gruppenliste  ureticinin listesi: gruplar ikonla tek tek duser      "BASLIK|grup1;grup2;...|alt|aralik(kare)"
 *   displayvergleich kucuk ekran tek tek / buyuk ekran uc satir birlikte "SYS|DIA|PULS|BUYUK YAZI|alt"  (rakam yok)
 *   ampelskala    renk seridi + kayan ibre, rakam/esik yok              "BASLIK|BUYUK|alt"
 *   speicherfrage 120 kutu: birlikte (yarisi yarisi) mi, kisi basi mi    "SAYI|SECENEK1|SECENEK2|BUYUK|alt"
 *   appgeneration GEN 1 (carpi + kagit) / GEN 2 (telefon yanar)        "GEN 1|GEN 2|BUYUK|alt"
 *   testurteil    test karti (logo yok), istege bagli 2. satir sari     "TARIH|URTEIL|SATIR2|URTEIL2|alt"
 *   garantiejahre kalkan + yil sayaci                                  "SAYI|BUYUK|alt"
 *   preisfaktor   tek jeton / N jeton duser, "× N" (fiyat yok)          "SOL|SAG|N|alt"
 *   zettelapp     not kagidi kaybolur, degerler telefona akar          "SOL|SAG|BUYUK|alt"
 *   scanskala     PAPIER — SCAN & SAVE — BLUETOOTH olcegi, telefon flas  "SOL|ORTA|SAG|alt"
 *   kaufzaehler   iki cubuk sayarak dolar, "≈ × N"                      "AD1:SAYI;AD2:SAYI|BUYUK|alt"
 *   messtipps     kutucuklar sirayla isaretlenir (Ruhe: geri sayan halka) "tip1;tip2;...|aralik|alt"
 *   papierzaehler kagit : uygulama skor tabelasi, skor ~1 sn'de doner   "PAPIER:1;APP:0|alt"
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sayiOku } from "./dil";
import { Alt, FONT, isilti, kademe, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const sayi = (s: string | undefined, v = 0) => { const d = sayiOku(s ?? "").deger; return isNaN(d) ? v : d; };
const virgul = (x: number) => (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1).replace(".", ","));
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const BEYAZ = "rgba(255,255,255,0.92)";
const SOLUK = "rgba(255,255,255,0.38)";
const TX = { fontFamily: "Archivo, Arial", fill: "#fff" } as const;
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number }> = ({ t, boy = 16, renk = "#fff", op = 1 }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: boy, letterSpacing: "0.1em",
    color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}</div>);

/* 1. MANSCHETTE — bilek cevresi cetveli */
const aralik = (s: string): [number, number] | null => {
  const m = s.replace(/–/g, "-").split("-").map(x => sayi(x.trim(), NaN));
  return m.length === 2 && !isNaN(m[0]) && !isNaN(m[1]) ? [m[0], m[1]] : null;
};
export const Manschette: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const von = sayi(parca[0], 13.5), bis = sayi(parca[1], 19.5), etiket = parca[2] || "";
  const eski = (parca[4] || "").split(";").map(aralik).filter(Boolean) as [number, number][];
  const EN = 640, BOY = 280, p = konum(yer, w, h, EN, BOY);
  const X = (cm: number) => 24 + (cm - 12) * 52, Y = 58;
  const orta = (von + bis) / 2, ac = A(12, 40, 0, 1);
  const a = orta - (orta - von) * ac, b = orta + (bis - orta) * ac;
  const nabiz = 0.75 + 0.25 * Math.sin(f / 6);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="HANDGELENKUMFANG · MANSCHETTE" />
    <svg width={580} height={120} style={{ overflow: "visible" }}>
      {/* eski bantlar soluk */}
      {eski.map(([e0, e1], i) => <rect key={i} x={X(e0)} y={Y - 30 - i * 9} width={X(e1) - X(e0)} height={6} rx={3}
        fill={SOLUK} opacity={A(4, 12, 0, 1)} />)}
      {/* manset: bandin ustunde saran kayis */}
      <rect x={X(a)} y={Y - 18} width={Math.max(2, X(b) - X(a))} height={26} rx={13} fill="rgba(72,255,168,0.10)"
        stroke={vurgu()} strokeWidth={2.6} style={{ filter: parla(vurgu(), 4 + 4 * nabiz) }} />
      {Array.from({ length: 14 }, (_, i) => { const x = X(a) + 10 + i * ((X(b) - X(a) - 20) / 13);
        return <line key={i} x1={x} x2={x} y1={Y - 11} y2={Y + 1} stroke={vurgu()} strokeWidth={1.2} opacity={0.45 * ac} />; })}
      {/* cetvel */}
      <line x1={X(12)} x2={X(22)} y1={Y + 20} y2={Y + 20} stroke="rgba(255,255,255,0.7)" strokeWidth={1.6} />
      {Array.from({ length: 21 }, (_, i) => { const cm = 12 + i * 0.5, tam = i % 2 === 0;
        return <g key={i} opacity={A(2 + i * 0.4, 8 + i * 0.4, 0, 1)}>
          <line x1={X(cm)} x2={X(cm)} y1={Y + 20} y2={Y + (tam ? 32 : 27)} stroke="#fff" strokeWidth={tam ? 1.8 : 1} opacity={0.8} />
          {tam && <text x={X(cm)} y={Y + 50} textAnchor="middle" {...TX} fontSize={14} opacity={0.8}>{cm}</text>}
        </g>; })}
      <text x={X(22) + 14} y={Y + 50} {...TX} fontSize={13} opacity={0.6}>cm</text>
      {/* uc isaretleri */}
      {[von, bis].map((v, i) => <g key={i} opacity={A(36, 44, 0, 1)}>
        <line x1={X(v)} x2={X(v)} y1={Y - 24} y2={Y + 34} stroke={vurgu()} strokeWidth={2} strokeDasharray="4 3" />
        <circle cx={X(v)} cy={Y + 20} r={5} fill={vurgu()} style={{ filter: parla(vurgu(), 5) }} />
      </g>)}
    </svg>
    <div style={{ display: "flex", alignItems: "baseline", gap: 16, opacity: A(38, 46, 0, 1) }}>
      <Buyuk t={`${virgul(von)}–${virgul(bis)} CM`} boy={44} renk={vurgu()} />
      {etiket && <Sat t={etiket} boy={18} />}
    </div>
    <Alt t={parca[3]} op={A(50, 60, 0, 1)} />
  </Panel></Sar>);
};

/* 2. ZEITSTEMPEL — her olcume tarih + saat */
const DAMGA = ["02.12. · 07:14", "01.12. · 19:42", "01.12. · 07:08"];
export const Zeitstempel: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 640, BOY = 290, p = konum(yer, w, h, EN, BOY), T = 60;   // T: damga ani (kare)
  const balon = (t: string, x: number, y: number, t0: number) => {
    const op = Math.min(A(t0, t0 + 8, 0, 1), A(T - 6, T + 2, 1, 0)), s = interpolate(f, [t0, t0 + 8], [0.6, 1], kl);
    const sal = Math.sin((f - t0) / 7) * 3;
    return <g transform={`translate(${x} ${y + sal}) scale(${s})`} opacity={op}>
      <rect x={-78} y={-20} width={156} height={36} rx={18} fill="rgba(0,0,0,0.25)" stroke="rgba(255,255,255,0.8)" strokeWidth={1.8} />
      <path d="M -10 16 L -18 30 L 4 16" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={1.8} />
      <text x={0} y={5} textAnchor="middle" {...TX} fontSize={16} fontWeight={700} letterSpacing="1.5">{t}</text>
    </g>;
  };
  const saat = (f / 25) * 60;   // akrep/yelkovan doner
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={parca[0] || "SPEICHER · JEDE MESSUNG"} />
    <svg width={590} height={170} style={{ overflow: "visible" }}>
      {/* cihaz ekrani */}
      <rect x={4} y={10} width={390} height={150} rx={10} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={2} />
      {[0, 1, 2].map(i => { const y = 44 + i * 42, t0 = T + i * 8, d = A(t0, t0 + 6, 0, 1);
        const sk = interpolate(f, [t0, t0 + 6], [1.7, 1], kl), fl = interpolate(f, [t0, t0 + 3, t0 + 10], [0, 1, 0], kl);
        return <g key={i} opacity={A(6 + i * 3, 12 + i * 3, 0, 1)}>
          <text x={22} y={y + 5} {...TX} fontSize={13} letterSpacing="1.5" opacity={0.7}>{`M${i + 1}`}</text>
          <rect x={56} y={y - 7} width={110} height={12} rx={6} fill="rgba(255,255,255,0.22)" />
          <rect x={56} y={y - 7} width={110 * (0.55 + 0.1 * i)} height={12} rx={6} fill="rgba(255,255,255,0.35)" />
          <g transform={`translate(270 ${y}) scale(${sk})`} opacity={d}>
            <rect x={-92} y={-15} width={184} height={28} rx={4} fill={`rgba(72,255,168,${0.12 + 0.3 * fl})`}
              stroke={vurgu()} strokeWidth={2} style={{ filter: parla(vurgu(), 3 + 6 * fl) }} />
            <text x={0} y={5} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} letterSpacing="1" fill={vurgu()}>{DAMGA[i]}</text>
          </g>
        </g>; })}
      {balon("HEUTE FRÜH?", 170, 30, 6)}
      {balon("GESTERN?", 300, 96, 20)}
      {/* saat */}
      <g transform="translate(500 84)" opacity={A(T - 4, T + 6, 0.35, 1)}>
        <circle r={46} fill="none" stroke={f > T ? vurgu() : "rgba(255,255,255,0.6)"} strokeWidth={2.4}
          style={{ filter: f > T ? parla(vurgu(), 5) : undefined }} />
        {Array.from({ length: 12 }, (_, i) => { const r = (i * 30 - 90) * Math.PI / 180;
          return <line key={i} x1={Math.cos(r) * 38} y1={Math.sin(r) * 38} x2={Math.cos(r) * 44} y2={Math.sin(r) * 44} stroke="#fff" strokeWidth={i % 3 ? 1 : 2} />; })}
        <line x1={0} y1={0} x2={0} y2={-24} stroke="#fff" strokeWidth={3} strokeLinecap="round" transform={`rotate(${saat / 12})`} />
        <line x1={0} y1={0} x2={0} y2={-36} stroke={vurgu()} strokeWidth={2} strokeLinecap="round" transform={`rotate(${saat})`} />
        <circle r={3.5} fill={vurgu()} />
      </g>
    </svg>
    <div style={{ opacity: A(T + 18, T + 26, 0, 1) }}><Buyuk t="DATUM + UHRZEIT" boy={40} renk={vurgu()} /></div>
    <Alt t={parca[1]} op={A(T + 28, T + 38, 0, 1)} />
  </Panel></Sar>);
};

/* 3. MITTELWERT3 — uc olcum tek Ø kartinda */
export const Mittelwert3: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 600, BOY = 280, p = konum(yer, w, h, EN, BOY);
  const birles = A(30, 50, 0, 1), cik2 = A(46, 54, 1, 0);
  const kart = (i: number) => { const x0 = 20 + i * 120, x = interpolate(birles, [0, 1], [x0, 140]), y = interpolate(birles, [0, 1], [30, 34 + i * 3]);
    return <g key={i} transform={`translate(${x} ${y})`} opacity={A(4 + i * 6, 12 + i * 6, 0, 1) * cik2}>
      <rect x={0} y={0} width={100} height={110} rx={8} fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.75)" strokeWidth={1.8} />
      <text x={50} y={24} textAnchor="middle" {...TX} fontSize={13} letterSpacing="1.5" opacity={0.75}>{`MESSUNG ${i + 1}`}</text>
      {[44, 66, 88].map((yy, j) => <rect key={j} x={16} y={yy} width={68 * (0.5 + 0.15 * ((i + j) % 3))} height={10} rx={5} fill="rgba(255,255,255,0.35)" />)}
    </g>; };
  const o = A(48, 58, 0, 1), sk = interpolate(f, [48, 58], [0.6, 1], kl);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="MITTELWERT · AUF WUNSCH" />
    <svg width={560} height={160} style={{ overflow: "visible" }}>
      {[0, 1, 2].map(kart)}
      <g transform={`translate(190 86) scale(${sk})`} opacity={o}>
        <rect x={-62} y={-62} width={124} height={124} rx={12} fill="rgba(72,255,168,0.10)" stroke={vurgu()} strokeWidth={2.8}
          style={{ filter: parla(vurgu(), 5 + 3 * Math.sin(f / 6)) }} />
        <text x={0} y={22} textAnchor="middle" {...TX} fontSize={70} fontWeight={800} fill={vurgu()}>Ø</text>
      </g>
      <g opacity={A(56, 64, 0, 1)}>
        <path d="M 290 86 L 330 86" stroke="#fff" strokeWidth={2} />
        <text x={344} y={80} {...TX} fontSize={26} fontWeight={800}>LETZTE 3</text>
        <text x={344} y={106} {...TX} fontSize={15} letterSpacing="1.5" opacity={0.8}>MESSUNGEN</text>
      </g>
    </svg>
    <div style={{ opacity: A(60, 68, 0, 1) }}><Sat t={parca[0] || "EIN WERT STATT DREI"} boy={20} renk={vurgu()} /></div>
    <Alt t={parca[1]} op={A(66, 76, 0, 1)} />
  </Panel></Sar>);
};

/* 4. GRUPPENLISTE — ureticinin "nicht ohne weiteres geeignet" listesi */
const Ikon: React.FC<{ ad: string; renk: string }> = ({ ad, renk }) => {
  const a = ad.toLowerCase(), s = { fill: "none", stroke: renk, strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (a.includes("ält") || a.includes("alt"))   // baston + egik figur
    return <g {...s}><circle cx={0} cy={-14} r={5} /><path d="M 0 -8 Q 4 0 2 8 L -3 18 M 2 8 L 6 18 M 1 -2 L 9 4" /><path d="M 10 4 L 12 18" /></g>;
  if (a.includes("rauch"))                       // sigara + duman
    return <g {...s}><rect x={-16} y={4} width={26} height={7} rx={1.5} /><line x1={6} x2={6} y1={4} y2={11} />
      <path d="M 14 0 Q 10 -6 14 -11 Q 18 -16 14 -20" opacity={0.7} /></g>;
  if (a.includes("diab"))                        // damla
    return <g {...s}><path d="M 0 -18 Q 13 -2 11 6 A 11 11 0 0 1 -11 6 Q -13 -2 0 -18 Z" /><path d="M -4 4 h 8 M 0 0 v 8" /></g>;
  if (a.includes("gewicht") || a.includes("über")) // tarti
    return <g {...s}><rect x={-15} y={-12} width={30} height={30} rx={6} /><path d="M -8 -3 A 8 8 0 0 1 8 -3" /><line x1={0} y1={-3} x2={4} y2={-8} /></g>;
  if (a.includes("herz"))                        // kalp ritmi
    return <g {...s}><path d="M -16 2 L -8 2 L -4 -10 L 2 12 L 6 2 L 16 2" /></g>;
  return <g {...s}><circle r={10} /></g>;
};
export const Gruppenliste: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const gruplar = (parca[1] || "").split(";").map(x => x.trim()).filter(Boolean).slice(0, 5);
  const ara = Math.max(4, sayi(parca[3], 10)), EN = 560, SAT = 46, BOY = 120 + gruplar.length * SAT, p = konum(yer, w, h, EN, BOY);
  const son = 8 + gruplar.length * ara;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={parca[0] || "LAUT HERSTELLER"} />
    <svg width={EN - 50} height={gruplar.length * SAT + 8} style={{ overflow: "visible" }}>
      {gruplar.map((g, i) => { const t0 = 8 + i * ara, y = 22 + i * SAT;
        const dus = interpolate(f, [t0, t0 + 10], [-40, 0], kl), op = A(t0, t0 + 6, 0, 1);
        const yeni = f < t0 + 22, renk = yeni ? vurgu() : BEYAZ;
        return <g key={i} transform={`translate(0 ${y + dus})`} opacity={op}>
          <g transform="translate(24 0) scale(1.3)" style={{ filter: yeni ? parla(vurgu(), 5) : undefined }}><Ikon ad={g} renk={renk} /></g>
          <text x={64} y={7} {...TX} fontSize={22} fontWeight={800} letterSpacing="1.5" fill={renk}>{g.toUpperCase()}</text>
          <line x1={64} x2={64 + 360 * A(t0 + 4, t0 + 16, 0, 1)} y1={20} y2={20} stroke="rgba(255,255,255,0.22)" strokeWidth={1} />
        </g>; })}
    </svg>
    <div style={{ opacity: A(son + 8, son + 16, 0, 1) }}><Sat t={parca[2] || ""} boy={19} renk={vurgu()} /></div>
  </Panel></Sar>);
};


/* 5. DISPLAYVERGLEICH — kucuk ekran (deger deger) / buyuk ekran (uc deger birlikte). Rakam YOK, yalniz satir cubugu */
export const Displayvergleich: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ad = [parca[0] || "SYS", parca[1] || "DIA", parca[2] || "PULS"];
  const EN = 620, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const kucukSira = Math.floor(Math.max(0, f - 14) / 14) % 3;          // kucuk ekranda tek satir doner
  const buyukAc = (i: number) => A(30 + i * 3, 40 + i * 3, 0, 1);      // buyukte uc satir birlikte
  const nabiz = 0.75 + 0.25 * Math.sin(f / 5);
  const Ekran: React.FC<{ x: number; y: number; ew: number; eh: number; buyuk: boolean }> = ({ x, y, ew, eh, buyuk }) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width={ew} height={eh} rx={10} fill="rgba(255,255,255,0.04)" stroke={buyuk ? vurgu() : "rgba(255,255,255,0.7)"}
        strokeWidth={buyuk ? 2.6 : 1.6} style={{ filter: buyuk ? parla(vurgu(), 3 + 4 * nabiz) : undefined }} />
      {ad.map((a, i) => { const sy = 14 + i * ((eh - 28) / 3), sh = (eh - 28) / 3 - 8;
        const on = buyuk ? buyukAc(i) : (f >= 14 && i === kucukSira ? 1 : 0.12);
        return <g key={i}>
          <rect x={buyuk ? 62 : 10} y={sy} width={(ew - (buyuk ? 76 : 20))} height={sh} rx={4}
            fill={on > 0.5 ? (buyuk ? vurgu() : "#fff") : "rgba(255,255,255,0.10)"} opacity={0.25 + 0.75 * on} />
          {buyuk && <text x={12} y={sy + sh / 2 + 7} {...TX} fontSize={20} fontWeight={800} letterSpacing="1" opacity={0.3 + 0.7 * on}>{a}</text>}
        </g>; })}
    </g>);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="DISPLAY · KLEIN GEGEN GROSS" />
    <svg width={EN - 50} height={200} style={{ overflow: "visible" }}>
      <g opacity={A(4, 14, 0, 1)}><Ekran x={0} y={70} ew={120} eh={100} buyuk={false} />
        <text x={60} y={190} textAnchor="middle" {...TX} fontSize={14} opacity={0.7} letterSpacing="1.5">EINZELN</text></g>
      <path d={`M 140 120 L ${140 + 60 * A(20, 30, 0, 1)} 120`} stroke="#fff" strokeWidth={2} opacity={0.7} />
      <g opacity={A(18, 28, 0, 1)} transform={`translate(0 ${interpolate(f, [18, 30], [12, 0], kl)})`}>
        <Ekran x={220} y={0} ew={330} eh={180} buyuk /></g>
    </svg>
    <div style={{ opacity: A(44, 52, 0, 1) }}><Buyuk t={parca[3] || "3 WERTE ZUGLEICH"} boy={40} renk={vurgu()} /></div>
    <Alt t={parca[4]} op={A(54, 64, 0, 1)} />
  </Panel></Sar>);
};

/* 6. PAPIERZAEHLER — kagit : uygulama skor tabelasi   "PAPIER:1;APP:0|alt" */
const Kagit: React.FC<{ renk: string }> = ({ renk }) => (
  <g fill="none" stroke={renk} strokeWidth={2.6} strokeLinejoin="round"><path d="M -22 -30 L 12 -30 L 24 -18 L 24 30 L -22 30 Z" />
    <path d="M 12 -30 L 12 -18 L 24 -18" />{[-6, 4, 14].map(y => <line key={y} x1={-12} x2={14} y1={y} y2={y} strokeWidth={2} />)}</g>);
const Telefon: React.FC<{ renk: string }> = ({ renk }) => (
  <g fill="none" stroke={renk} strokeWidth={2.6}><rect x={-18} y={-32} width={36} height={64} rx={7} />
    <line x1={-5} x2={5} y1={24} y2={24} strokeWidth={2} /></g>);
export const Papierzaehler: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const taraf = (parca[0] || "PAPIER:1;APP:0").split(";").map(x => { const [a, b] = x.split(":"); return { ad: (a || "").trim(), n: sayi(b, 0) }; });
  const [L, R] = [taraf[0] ?? { ad: "PAPIER", n: 1 }, taraf[1] ?? { ad: "APP", n: 0 }];
  const EN = 560, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const T = 26;                                                       // skor bu karede doner
  const goster = (n: number) => (f < T ? Math.max(0, n - 1) : n);
  const vur = interpolate(f, [T, T + 4, T + 14], [1, 1.25, 1], kl);
  const onde = L.n >= R.n ? 0 : 1;
  const Taraf: React.FC<{ x: number; t: { ad: string; n: number }; i: number }> = ({ x, t, i }) => {
    const renk = i === onde && f >= T ? vurgu() : BEYAZ;
    return <g transform={`translate(${x} 0)`}>
      <g transform="translate(0 62)" style={{ filter: renk === vurgu() ? parla(vurgu(), 6) : undefined }}>{i === 0 ? <Kagit renk={renk} /> : <Telefon renk={renk} />}</g>
      <text y={128} textAnchor="middle" {...TX} fontSize={18} fontWeight={800} letterSpacing="2" fill={renk}>{t.ad.toUpperCase()}</text>
      <g transform={`translate(0 196) scale(${t.n !== goster(t.n) || f >= T ? (f >= T && t.n > 0 ? vur : 1) : 1})`}>
        <text y={0} textAnchor="middle" {...TX} fontSize={78} fontWeight={900} fill={renk}>{goster(t.n)}</text></g>
    </g>; };
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="SPIELSTAND · BLUTDRUCK-NOTIZEN" />
    <svg width={EN - 50} height={210} style={{ overflow: "visible" }}>
      <g opacity={A(4, 14, 0, 1)}><Taraf x={110} t={L} i={0} /></g>
      <text x={(EN - 50) / 2} y={190} textAnchor="middle" {...TX} fontSize={60} fontWeight={900} opacity={A(8, 16, 0, 0.8)}>:</text>
      <g opacity={A(8, 18, 0, 1)}><Taraf x={EN - 50 - 110} t={R} i={1} /></g>
    </svg>
    <Alt t={parca[1]} op={A(T + 10, T + 20, 0, 1)} />
  </Panel></Sar>);
};

/* 7. AMPELSKALA — renk seridi, ibre kayar; RAKAM ve ESIK YOK   "BASLIK|BUYUK YAZI|alt" */
export const Ampelskala: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 600, BOY = 270, p = konum(yer, w, h, EN, BOY), GEN = 500;
  const renk = ["#3ddc84", "#9be15d", "#ffd43b", "#ff922b", "#ff4d4f"];
  const ibre = interpolate(f, [18, 40, 58, 74], [0.1, 0.62, 0.38, 0.45], kl) * GEN;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={parca[0] || "AMPELFARBEN"} />
    <svg width={GEN + 20} height={110} style={{ overflow: "visible" }}>
      {renk.map((r, i) => <rect key={i} x={10 + i * (GEN / 5)} y={40} width={GEN / 5 - 4} height={26} rx={5} fill={r}
        opacity={A(4 + i * 3, 12 + i * 3, 0, 0.9)} />)}
      <g transform={`translate(${10 + ibre} 0)`} opacity={A(16, 22, 0, 1)}>
        <path d="M -11 12 L 11 12 L 0 34 Z" fill="#fff" style={{ filter: parla("#fff", 4) }} />
        <line x1={0} x2={0} y1={34} y2={74} stroke="#fff" strokeWidth={2} />
      </g>
      <text x={10} y={100} {...TX} fontSize={14} opacity={0.7} letterSpacing="1.5">FARBE STATT ZAHL · KEINE DIAGNOSE</text>
    </svg>
    <div style={{ opacity: A(40, 48, 0, 1) }}><Buyuk t={parca[1] || "ERSTE EINORDNUNG"} boy={38} renk={vurgu()} /></div>
    <Alt t={parca[2]} op={A(52, 62, 0, 1)} />
  </Panel></Sar>);
};

/* 8. SPEICHERFRAGE — 120 kutu: hepsi birlikte mi (yarisi yarisi) yoksa kisi basi mi   "SAYI|SECENEK1|SECENEK2|BUYUK|alt" */
export const Speicherfrage: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const N = Math.round(sayi(parca[0], 120)), EN = 640, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const Izgara: React.FC<{ n: number; renk: (i: number) => string; t0: number }> = ({ n, renk, t0 }) => (
    <g>{Array.from({ length: n }, (_, i) => { const c = i % 12, r = Math.floor(i / 12);
      return <rect key={i} x={c * 19} y={r * 13} width={15} height={9} rx={2} fill={renk(i)} opacity={A(t0 + i * 0.15, t0 + 4 + i * 0.15, 0, 1)} />; })}</g>);
  const kisi = (k: number) => k === 0 ? vurgu() : "rgba(255,255,255,0.85)";
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`${N} SPEICHERPLÄTZE · 2 PERSONEN`} />
    <svg width={EN - 50} height={190} style={{ overflow: "visible" }}>
      <g opacity={A(6, 14, 0, 1)}>
        <text x={0} y={14} {...TX} fontSize={17} fontWeight={800} letterSpacing="1.5">{parca[1] || "INSGESAMT?"}</text>
        <g transform="translate(0 28)"><Izgara n={N} renk={i => kisi(i < N / 2 ? 0 : 1)} t0={8} /></g>
      </g>
      <text x={262} y={110} textAnchor="middle" {...TX} fontSize={46} fontWeight={900} fill={vurgu()} opacity={A(30, 38, 0, 1)}
        style={{ filter: parla(vurgu(), 5) }}>?</text>
      <g opacity={A(24, 32, 0, 1)} transform="translate(300 0)">
        <text x={0} y={14} {...TX} fontSize={17} fontWeight={800} letterSpacing="1.5">{parca[2] || "PRO KOPF?"}</text>
        <g transform="translate(0 28) scale(0.5)"><Izgara n={N} renk={() => kisi(0)} t0={26} /></g>
        <g transform="translate(0 100) scale(0.5)"><Izgara n={N} renk={() => kisi(1)} t0={30} /></g>
      </g>
    </svg>
    <div style={{ opacity: A(44, 52, 0, 1) }}><Buyuk t={parca[3] || "BLEIBT OFFEN"} boy={36} renk={vurgu()} /></div>
    <Alt t={parca[4]} op={A(54, 64, 0, 1)} />
  </Panel></Sar>);
};

/* 9. APPGENERATION — GEN 1 (telefon carpi, kalem-kagit) / GEN 2 (telefon yanar)   "GEN 1|GEN 2|BUYUK|alt" */
export const Appgeneration: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 600, BOY = 320, p = konum(yer, w, h, EN, BOY);
  const nabiz = 0.7 + 0.3 * Math.sin(f / 5);
  const Kutu: React.FC<{ x: number; ad: string; app: boolean; t0: number }> = ({ x, ad, app, t0 }) => {
    const r = app ? vurgu() : BEYAZ;
    return <g transform={`translate(${x} 0)`} opacity={A(t0, t0 + 10, 0, 1)}>
      <rect width={230} height={170} rx={12} fill="rgba(255,255,255,0.04)" stroke={r} strokeWidth={app ? 2.6 : 1.6}
        style={{ filter: app ? parla(vurgu(), 3 + 4 * nabiz) : undefined }} />
      <text x={115} y={32} textAnchor="middle" {...TX} fontSize={20} fontWeight={900} letterSpacing="2" fill={r}>{ad}</text>
      <g transform="translate(70 100)"><Telefon renk={r} /></g>
      {app ? <g opacity={A(t0 + 14, t0 + 22, 0, 1)}>
          {[0, 1, 2].map(i => <path key={i} d={`M ${100 + i * 12} ${100} q 10 -16 0 -32`} fill="none" stroke={r} strokeWidth={2.2} opacity={0.4 + 0.2 * i} />)}
          <text x={150} y={110} {...TX} fontSize={20} fontWeight={800} fill={r}>APP</text></g>
        : <g opacity={A(t0 + 12, t0 + 20, 0, 1)}>
          <path d="M 52 72 L 88 128 M 88 72 L 52 128" stroke="#ff6b6b" strokeWidth={4} strokeLinecap="round" />
          <g transform="translate(165 100) scale(0.8)"><Kagit renk={BEYAZ} /></g></g>}
    </g>; };
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="ZWEI GENERATIONEN · EINE SEITE" />
    <svg width={EN - 50} height={180} style={{ overflow: "visible" }}>
      <Kutu x={0} ad={parca[0] || "GEN 1"} app={false} t0={4} />
      <Kutu x={290} ad={parca[1] || "GEN 2"} app t0={22} />
    </svg>
    <div style={{ opacity: A(44, 52, 0, 1) }}><Buyuk t={parca[2] || "APP NUR BEI GEN 2"} boy={34} renk={vurgu()} /></div>
    <Alt t={parca[3]} op={A(54, 64, 0, 1)} />
  </Panel></Sar>);
};

/* 10. TESTURTEIL — genel test karti (kurum logosu CIZILMEZ); istenirse ikinci satir sariyla   "TARIH|URTEIL|SATIR2|URTEIL2|alt" */
export const Testurteil: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ikinci = !!parca[2];
  const EN = 560, BOY = ikinci ? 330 : 270, p = konum(yer, w, h, EN, BOY), SARI = "#ffd43b";
  const damga = interpolate(f, [14, 20, 26], [1.6, 0.92, 1], kl);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={`TESTURTEIL · ${parca[0] || "09/2020"}`} />
    <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: A(6, 14, 0, 1) }}>
      <svg width={120} height={120} style={{ overflow: "visible" }}>
        <circle cx={60} cy={60} r={52} fill="none" stroke={vurgu()} strokeWidth={3} style={{ filter: parla(vurgu(), 6) }} />
        <g transform={`translate(60 60) scale(${damga})`} opacity={A(14, 18, 0, 1)}>
          <text y={14} textAnchor="middle" {...TX} fontSize={40} fontWeight={900} fill={vurgu()}>{(parca[1] || "GUT").toUpperCase()}</text></g>
      </svg>
      <div><Sat t="GESAMTURTEIL · TEST" boy={18} op={0.8} /><Buyuk t={parca[0] || "09/2020"} boy={48} renk="#fff" /></div>
    </div>
    {ikinci && <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 14, opacity: A(34, 42, 0, 1) }}>
      <Sat t={parca[2]} boy={20} />
      <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 800, 'wdth' 80", fontSize: 30, color: SARI,
        textShadow: isilti(), transform: `scale(${interpolate(f, [40, 46, 52], [1.3, 0.95, 1], kl)})`, transformOrigin: "left center" }}>{parca[3]}</div>
    </div>}
    {ikinci && <svg width={360} height={8} style={{ opacity: A(44, 50, 0, 1) }}><line x1={0} x2={360 * A(44, 58, 0, 1)} y1={4} y2={4} stroke={SARI} strokeWidth={3} /></svg>}
    <Alt t={parca[4]} op={A(ikinci ? 56 : 30, ikinci ? 66 : 40, 0, 1)} />
  </Panel></Sar>);
};

/* 11. GARANTIE — kalkan, yil sayaci   "SAYI|BUYUK|alt" */
export const Garantiejahre: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const n = sayi(parca[0], 3), EN = 580, BOY = 280, p = konum(yer, w, h, EN, BOY);
  const say = Math.min(n, Math.floor(interpolate(f, [12, 36], [0, n + 0.999], kl)));
  const nabiz = 0.7 + 0.3 * Math.sin(f / 5);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="HERSTELLERGARANTIE" />
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width={130} height={150} style={{ overflow: "visible" }}>
        <path d={`M 65 8 L 120 28 L 120 72 Q 120 118 65 142 Q 10 118 10 72 L 10 28 Z`} fill="rgba(72,255,168,0.08)" stroke={vurgu()}
          strokeWidth={3} strokeDasharray={420} strokeDashoffset={420 * (1 - A(2, 20, 0, 1))} style={{ filter: parla(vurgu(), 3 + 5 * nabiz) }} />
        <text x={65} y={96} textAnchor="middle" {...TX} fontSize={64} fontWeight={900} fill={vurgu()} opacity={A(12, 16, 0, 1)}>{say}</text>
      </svg>
      <div style={{ opacity: A(30, 38, 0, 1) }}><Buyuk t={parca[1] || "JAHRE GARANTIE"} boy={30} renk="#fff" />
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>{Array.from({ length: n }, (_, i) =>
          <div key={i} style={{ width: 46, height: 10, borderRadius: 3, background: i < say ? vurgu() : "rgba(255,255,255,0.15)" }} />)}</div></div>
    </div>
    <Alt t={parca[2]} op={A(44, 54, 0, 1)} />
  </Panel></Sar>);
};

/* 12. PREISFAKTOR — sol tek jeton, sagda N jeton ust uste duser, "× N"; FIYAT RAKAMI YOK   "SOL AD|SAG AD|N|alt" */
export const Preisfaktor: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const n = Math.max(1, Math.round(sayi(parca[2], 4))), EN = 560, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const Jeton: React.FC<{ x: number; y: number; r: string; op: number }> = ({ x, y, r, op }) => (
    <g transform={`translate(${x} ${y})`} opacity={op}><ellipse rx={44} ry={13} fill="rgba(11,15,20,0.6)" stroke={r} strokeWidth={2.4} />
      <ellipse cy={-6} rx={44} ry={13} fill="rgba(11,15,20,0.85)" stroke={r} strokeWidth={2.4} /></g>);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="PREIS IM VERGLEICH" />
    <svg width={EN - 50} height={170} style={{ overflow: "visible" }}>
      <Jeton x={90} y={130} r={BEYAZ} op={A(4, 10, 0, 1)} />
      <text x={90} y={165} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} letterSpacing="1.5" opacity={A(4, 12, 0, 0.85)}>{(parca[0] || "MEDISANA").toUpperCase()}</text>
      {Array.from({ length: n }, (_, i) => { const t0 = 14 + i * 7, dus = interpolate(f, [t0, t0 + 8], [-120, 0], kl);
        return <Jeton key={i} x={300} y={130 - i * 20 + dus} r={vurgu()} op={A(t0, t0 + 3, 0, 1)} />; })}
      <text x={300} y={165} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} letterSpacing="1.5" fill={vurgu()} opacity={A(14, 22, 0, 1)}>{(parca[1] || "OMRON").toUpperCase()}</text>
      <text x={400} y={90} {...TX} fontSize={54} fontWeight={900} fill={vurgu()} opacity={A(14 + n * 7, 20 + n * 7, 0, 1)}
        style={{ filter: parla(vurgu(), 5) }}>× {n}</text>
    </svg>
    <Alt t={parca[3]} op={A(20 + n * 7, 30 + n * 7, 0, 1)} />
  </Panel></Sar>);
};

/* 13. ZETTELAPP — not kagidi post + alisveris listesi arasinda kaybolur, degerler telefona akar   "SOL|SAG|BUYUK|alt" */
export const Zettelapp: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 600, BOY = 320, p = konum(yer, w, h, EN, BOY);
  const kayip = A(22, 40, 0, 1);
  const Yaprak: React.FC<{ x: number; y: number; r: number; ad: string; vur?: boolean }> = ({ x, y, r, ad, vur }) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-46} y={-30} width={92} height={60} rx={3} fill="rgba(11,15,20,0.7)"
      stroke={vur ? "#fff" : "rgba(255,255,255,0.45)"} strokeWidth={vur ? 2.4 : 1.4} />
      <text y={-8} textAnchor="middle" {...TX} fontSize={12} fontWeight={800} letterSpacing="1" opacity={vur ? 1 : 0.6}>{ad}</text>
      {[4, 14].map(yy => <line key={yy} x1={-30} x2={30} y1={yy} y2={yy} stroke="#fff" strokeWidth={1.2} opacity={vur ? 0.7 : 0.35} />)}</g>);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="WERTE NOTIEREN" />
    <svg width={EN - 50} height={180} style={{ overflow: "visible" }}>
      <g opacity={A(4, 12, 0, 1)}>
        <Yaprak x={70 + 30 * kayip} y={90} r={-14 + 10 * kayip} ad="POST" />
        <Yaprak x={150 - 20 * kayip} y={100} r={12 - 6 * kayip} ad="EINKAUF" />
        <g opacity={1 - 0.85 * kayip}><Yaprak x={110} y={80 + 30 * kayip} r={-3 + 20 * kayip} ad={(parca[0] || "ZETTEL").toUpperCase()} vur /></g>
        <text x={110} y={170} textAnchor="middle" {...TX} fontSize={15} letterSpacing="1.5" opacity={0.75 * kayip}>WEG?</text>
      </g>
      {[0, 1, 2].map(i => { const t0 = 34 + i * 6, x = interpolate(f, [t0, t0 + 18], [140, 380], kl);
        return <rect key={i} x={x} y={70 + i * 18} width={26} height={8} rx={2} fill={vurgu()} opacity={A(t0, t0 + 4, 0, 1) * (1 - A(t0 + 16, t0 + 20, 0, 1))} />; })}
      <g transform="translate(430 90)" opacity={A(28, 36, 0, 1)} style={{ filter: parla(vurgu(), 5) }}>
        <Telefon renk={vurgu()} />
        {[0, 1, 2].map(i => <rect key={i} x={-11} y={-20 + i * 12} width={22} height={6} rx={2} fill={vurgu()} opacity={A(50 + i * 6, 54 + i * 6, 0, 1)} />)}
      </g>
      <text x={430} y={170} textAnchor="middle" {...TX} fontSize={15} fontWeight={800} letterSpacing="1.5" fill={vurgu()} opacity={A(36, 44, 0, 1)}>{(parca[1] || "APP").toUpperCase()}</text>
    </svg>
    <div style={{ opacity: A(56, 64, 0, 1) }}><Buyuk t={parca[2] || "SCHON AUF DEM HANDY"} boy={34} renk={vurgu()} /></div>
    <Alt t={parca[3]} op={A(64, 74, 0, 1)} />
  </Panel></Sar>);
};

/* 14. SCANSKALA — PAPIER — SCAN & SAVE — BLUETOOTH olcegi, telefon ekrani fotograflar (flas), ibre ortada durur   "SOL|ORTA|SAG|alt" */
export const Scanskala: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 620, BOY = 300, p = konum(yer, w, h, EN, BOY), GEN = 520;
  const ad = [parca[0] || "PAPIER", parca[1] || "SCAN & SAVE", parca[2] || "BLUETOOTH"];
  const ibre = interpolate(f, [16, 34, 44, 52], [0, 0.85, 0.42, 0.5], kl) * GEN;
  const flas = interpolate(f, [52, 54, 62], [0, 1, 0], kl);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="WIE KOMMEN DIE WERTE AUFS HANDY?" />
    <svg width={GEN + 40} height={170} style={{ overflow: "visible" }}>
      <line x1={20} x2={20 + GEN} y1={110} y2={110} stroke="rgba(255,255,255,0.6)" strokeWidth={2} opacity={A(2, 10, 0, 1)} />
      {[0, 0.5, 1].map((t, i) => <g key={i} opacity={A(4 + i * 4, 12 + i * 4, 0, 1)}>
        <circle cx={20 + t * GEN} cy={110} r={i === 1 ? 9 : 6} fill={i === 1 && f > 44 ? vurgu() : "#fff"} style={{ filter: i === 1 && f > 44 ? parla(vurgu(), 6) : undefined }} />
        <text x={20 + t * GEN} y={150} textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"} {...TX} fontSize={16} fontWeight={800} letterSpacing="1.5"
          fill={i === 1 && f > 44 ? vurgu() : "#fff"}>{ad[i].toUpperCase()}</text></g>)}
      <g transform="translate(20 70) scale(0.55)" opacity={A(4, 12, 0, 0.8)}><Kagit renk={BEYAZ} /></g>
      <g transform={`translate(${20 + GEN} 70) scale(0.55)`} opacity={A(12, 20, 0, 0.8)}>
        <path d="M -8 -14 L 8 2 L 0 10 L 0 -10 L 8 -2 L -8 14" fill="none" stroke="#fff" strokeWidth={3} /></g>
      <g transform={`translate(${20 + ibre} 0)`} opacity={A(16, 22, 0, 1)}>
        <g transform="translate(0 40) scale(0.75)"><Telefon renk={vurgu()} /></g>
        <rect x={-14} y={16} width={28} height={46} rx={4} fill="#fff" opacity={flas * 0.9} />
        <path d="M -8 92 L 8 92 L 0 104 Z" fill={vurgu()} />
      </g>
    </svg>
    <div style={{ opacity: A(56, 64, 0, 1) }}><Buyuk t="IRGENDWO DAZWISCHEN" boy={32} renk={vurgu()} /></div>
    <Alt t={parca[3]} op={A(64, 74, 0, 1)} />
  </Panel></Sar>);
};

/* 15. KAUFZAEHLER — iki cubuk, sayilar sayar, "≈ × N"   "AD1:SAYI;AD2:SAYI|BUYUK|alt" */
export const Kaufzaehler: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const sat = (parca[0] || "OMRON:700;BEURER:4000").split(";").map(x => { const [a, b] = x.split(":"); return { ad: (a || "").trim(), n: sayi(b, 0) }; });
  const mx = Math.max(...sat.map(x => x.n), 1), EN = 600, BOY = 290, p = konum(yer, w, h, EN, BOY), GEN = 380;
  const fmt = (x: number) => Math.round(x).toLocaleString("de-DE");
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="KÄUFE IM LETZTEN MONAT" />
    <svg width={EN - 50} height={130} style={{ overflow: "visible" }}>
      {sat.map((x, i) => { const t0 = 8 + i * 10, k = interpolate(f, [t0, t0 + 26], [0, 1], { ...kl }), son = i === sat.length - 1;
        const r = son ? vurgu() : BEYAZ;
        return <g key={i} transform={`translate(0 ${20 + i * 56})`} opacity={A(t0 - 4, t0 + 2, 0, 1)}>
          <text x={0} y={18} {...TX} fontSize={18} fontWeight={800} letterSpacing="1.5" fill={r}>{x.ad.toUpperCase()}</text>
          <rect x={110} y={0} width={Math.max(4, GEN * (x.n / mx) * k)} height={26} rx={5} fill={r} opacity={son ? 0.95 : 0.6}
            style={{ filter: son ? parla(vurgu(), 4) : undefined }} />
          <text x={118 + GEN * (x.n / mx) * k} y={20} {...TX} fontSize={18} fontWeight={800} fill={r}>{(son ? "über " : "~") + fmt(x.n * k)}</text>
        </g>; })}
    </svg>
    <div style={{ opacity: A(44, 52, 0, 1) }}><Buyuk t={parca[1] || "≈ × 6"} boy={44} renk={vurgu()} /></div>
    <Alt t={parca[2]} op={A(54, 64, 0, 1)} />
  </Panel></Sar>);
};

/* 16. MESSTIPPS — kutucuklar sirayla isaretlenir, "Ruhe" satirinda geri sayan halka   "tip1;tip2;tip3;tip4|aralik(kare)|alt" */
export const Messtipps: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const tipler = (parca[0] || "Gleiche Uhrzeit;5 Min. Ruhe;Auf Herzhöhe;Nicht reden").split(";").slice(0, 5);
  const ara = Math.max(6, sayi(parca[1], 22)), EN = 560, SAT = 46, BOY = 110 + tipler.length * SAT, p = konum(yer, w, h, EN, BOY);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="RICHTIG MESSEN · TIPPS" />
    <svg width={EN - 50} height={tipler.length * SAT + 6} style={{ overflow: "visible" }}>
      {tipler.map((t, i) => { const t0 = 6 + i * ara, ok = f >= t0 + 6, r = ok ? vurgu() : BEYAZ, y = 4 + i * SAT;
        const ruhe = /ruhe|min/i.test(t);
        return <g key={i} transform={`translate(0 ${y})`} opacity={A(t0 - 4, t0, 0.35, 1)}>
          <rect x={0} y={0} width={28} height={28} rx={6} fill="none" stroke={r} strokeWidth={2.4} />
          {ok && <path d="M 6 14 L 12 21 L 23 7" fill="none" stroke={vurgu()} strokeWidth={3.2} strokeLinecap="round"
            strokeDasharray={30} strokeDashoffset={30 * (1 - A(t0 + 6, t0 + 12, 0, 1))} style={{ filter: parla(vurgu(), 4) }} />}
          <text x={44} y={21} {...TX} fontSize={22} fontWeight={800} letterSpacing="1" fill={r}>{t.toUpperCase()}</text>
          {ruhe && <circle cx={360} cy={14} r={12} fill="none" stroke={vurgu()} strokeWidth={3} strokeDasharray={75.4}
            strokeDashoffset={75.4 * A(t0, t0 + ara + 10, 0, 1)} transform="rotate(-90 360 14)" opacity={A(t0, t0 + 4, 0, 1)} />}
        </g>; })}
    </svg>
    <Alt t={parca[2]} op={A(6 + tipler.length * ara, 14 + tipler.length * ara, 0, 1)} />
  </Panel></Sar>);
};

export const BLUTDRUCK_TURLER = ["manschette", "zeitstempel", "mittelwert3", "gruppenliste", "displayvergleich", "papierzaehler",
  "ampelskala", "speicherfrage", "appgeneration",
  "testurteil", "garantiejahre", "preisfaktor", "zettelapp",
  "scanskala", "kaufzaehler", "messtipps"];

export const blutdruckAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { manschette: Manschette, zeitstempel: Zeitstempel, mittelwert3: Mittelwert3,
    gruppenliste: Gruppenliste, displayvergleich: Displayvergleich, papierzaehler: Papierzaehler,
    ampelskala: Ampelskala, speicherfrage: Speicherfrage, appgeneration: Appgeneration,
    testurteil: Testurteil, garantiejahre: Garantiejahre, preisfaktor: Preisfaktor, zettelapp: Zettelapp,
    scanskala: Scanskala, kaufzaehler: Kaufzaehler, messtipps: Messtipps };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME — dort animasyon arka arkaya */
import { AbsoluteFill, Img, staticFile } from "remotion";
import { temaAyarla } from "./tema";
export const BlutdruckDeneme: React.FC = () => {
  temaAyarla("vital");
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["manschette", ["14", "19,5", "KLEINSTER BEREICH", "GANZ VORNE · KOMMT NOCH"]],
    ["zeitstempel", ["SANITAS SBC 22 · SPEICHER", "EIN BLICK AUFS DISPLAY"]],
    ["mittelwert3", ["EIN WERT STATT DREI", "2 × 60 SPEICHERPLÄTZE"]],
    ["gruppenliste", ["LAUT SANITAS", "Ältere;Raucher;Diabetes;Übergewicht", "ARZT FRAGEN: HANDGELENK ODER OBERARM"]],
    ["manschette", ["13,5", "21,5", "BOSO", "", "13,5-19,5"]],
    ["displayvergleich", ["SYS", "DIA", "PULS", "3 WERTE ZUGLEICH", "OBERER · UNTERER WERT · PULS"]],
    ["papierzaehler", ["PAPIER:1;APP:0", "BLUTDRUCKPASS IM KARTON"]],
    ["ampelskala", ["AMPELFARBEN", "ERSTE EINORDNUNG", "BEDEUTUNG KLÄRT DIE PRAXIS"]],
    ["speicherfrage", ["120", "INSGESAMT?", "PRO KOPF?", "BLEIBT OFFEN", "LAUT SEITE: 2 PERSONEN"]],
    ["appgeneration", ["GEN 1", "GEN 2", "APP NUR BEI GEN 2", "PREIS WIE DER BESTSELLER"]],
    ["testurteil", ["09/2020", "GUT", "MESSGENAUIGKEIT", "BEFRIEDIGEND", "AUCH BEIM TESTSIEGER"]],
    ["garantiejahre", ["3", "JAHRE GARANTIE", "MEHR NENNT KEINE SEITE"]],
    ["preisfaktor", ["MEDISANA", "OMRON", "4", "RUND VIERMAL SO VIEL"]],
    ["zettelapp", ["ZETTEL", "APP", "SCHON AUF DEM HANDY", "BEVOR DER ZETTEL VERSCHWINDET"]],
    ["scanskala", ["PAPIER", "SCAN & SAVE", "BLUETOOTH", "DISPLAY ABFOTOGRAFIEREN"]],
    ["kaufzaehler", ["OMRON:700;BEURER:4000", "≈ × 6", "PLATZ 1 DER LISTE"]],
    ["messtipps", ["Gleiche Uhrzeit;5 Min. Ruhe;Auf Herzhöhe;Nicht reden", "22", "TIPPS LAUT BEURER"]],
  ];
  const S = 125, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <Img src={staticFile("arkaB.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    {blutdruckAnimasyon(L[i][0], "d", { x: 4, y: 16 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
