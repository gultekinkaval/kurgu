/**
 * LADE ANIMASYONLARI — 17_batterieladegeraet_de (Premium Auslese). Plan: video/17_.../promptlar/ANIMASYON_PLANI.md
 * Gas/Bad kabugu (Panel/Baslik/Buyuk "cizgi": arkasi bos, koyu kontur), surekli hareket. Bilesenler partlar kuruldukca eklenir.
 *
 *   ladekalender  NOV..MÄR seridi; gecen aylar soluk + tik, o ay buz kristaliyle yanar     "NOV|DEZ|JAN|FEB|MÄR|aktif(0..4)|ALT"
 *   ladetypen     aku tipi / voltaj cipleri; "✗" sonda = desteklemez (cizilir), "*" = vurgu  "6 V✗|12 V*|LITHIUM✗|AGM|NASS"
 *   ladeforce     gerilim 12,6 V -> volt; aku bosalir, sayac      "BASLIK|volt|DURUM|NOT"
 *   ladetemperatur termometre gidip gelir, sarj egrisi esner         "KALT|HEISS|ALT"
 *   ladezeit      60 Ah aku yari bos dolar, saat sayaci             "5 A|30 AH FEHLEN|6|ALT"
 *   ladeschild    kalkan: su/toz seker, IP damgasi                  "IP65|1|2"
 *   laderuhe      auto duruyor: gun sayaci, 3 tuketici akim ceker, aku iner  "AY|T1;T2;T3|ALT"
 *   ladeeingang   priz -> cihaz -> aku akisi, tablo satiri kirmizi cizilir   "REIN|RAUS|TABELLE"
 *   ladecheck     3 kart; ilk N kart doner, tik alir; gerisi ?            "BASLIK|K1|K2|K3|N"
 *   ladeleiter    garanti merdiveni: 5 basamak yukselir, o urunun basamagi yanar; "–" = bos basamak
 *                 "30 T|1 J|–|3 J|5 J|aktif(1..5)|ALT"
 */
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Alt, FONT, isilti, kademe, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";

const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const KIRMIZI = "rgba(255,92,80,0.98)";
const BUZ = "rgba(150,220,255,0.98)";
const SOLUK = "rgba(255,255,255,0.6)";
const TX = { fontFamily: "Archivo, Arial", fill: "#fff" } as const;
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number }> = ({ t, boy = 16, renk = "#fff", op = 1 }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: boy, letterSpacing: "0.1em",
    color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}</div>);

/* Buz kristali: 6 kol, her kolda iki dal */
const Kristal: React.FC<{ r: number; renk: string; aci: number; op?: number }> = ({ r, renk, aci, op = 1 }) => (
  <g transform={`rotate(${aci})`} opacity={op} style={{ filter: parla(renk, 5) }}>
    {[0, 60, 120, 180, 240, 300].map(a => (
      <g key={a} transform={`rotate(${a})`}>
        <line x1={0} y1={0} x2={0} y2={-r} stroke={renk} strokeWidth={2.4} strokeLinecap="round" />
        <line x1={0} y1={-r * 0.55} x2={-r * 0.24} y2={-r * 0.75} stroke={renk} strokeWidth={1.8} strokeLinecap="round" />
        <line x1={0} y1={-r * 0.55} x2={r * 0.24} y2={-r * 0.75} stroke={renk} strokeWidth={1.8} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

/* 1. LADEKALENDER — kis seridi */
export const LadeKalender: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const aylar = parca.slice(0, 5).map(x => x || "");
  const ham = parseInt(parca[5] ?? "0", 10);
  const aktif = isNaN(ham) ? 0 : Math.max(0, Math.min(4, ham));
  const alt = parca[6] || "";
  const EN = 640, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const KW = 104, ARA = 12, X0 = 6;
  const cx = (i: number) => X0 + i * (KW + ARA) + KW / 2;
  const gel = (i: number) => A(6 + i * 5, 14 + i * 5, 0, 1);
  const yol = A(24, 40, 0, 1);                                  // ilerleme cizgisi Kasim -> aktif ay
  const yan = A(38, 48, 0, 1);                                  // aktif ay yanar
  const nabiz = 0.65 + 0.35 * Math.sin(f / 6);
  const xYol = cx(0) + (cx(aktif) - cx(0)) * yol;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="WINTER · NOVEMBER BIS MÄRZ" />
    <svg width={EN - 44} height={170} style={{ overflow: "visible" }}>
      {/* zaman cizgisi */}
      <line x1={cx(0)} x2={cx(4)} y1={150} y2={150} stroke={SOLUK} strokeWidth={1.6} strokeDasharray="6 5" />
      <line x1={cx(0)} x2={xYol} y1={150} y2={150} stroke={vurgu()} strokeWidth={3.4} style={{ filter: parla(vurgu(), 4) }} />
      <circle cx={xYol} cy={150} r={6} fill={vurgu()} style={{ filter: parla(vurgu(), 6) }} opacity={yol > 0 ? 1 : 0} />
      {aylar.map((ad, i) => {
        const g = gel(i), x = cx(i) - KW / 2;
        const gecti = i < aktif, buAy = i === aktif;
        const renk = buAy ? BUZ : gecti ? SOLUK : "rgba(255,255,255,0.75)";
        const kalin = buAy ? 2.6 + 1.6 * yan * nabiz : 1.8;
        const tik = gecti ? A(26 + i * 4, 34 + i * 4, 0, 1) : 0;
        return <g key={i} opacity={g} transform={`translate(0 ${(1 - g) * 18})`}>
          <rect x={x} y={8} width={KW} height={116} rx={12} fill={buAy ? `rgba(150,220,255,${0.10 * yan})` : "rgba(255,255,255,0.03)"}
            stroke={renk} strokeWidth={kalin} strokeDasharray={!gecti && !buAy ? "5 4" : undefined}
            style={buAy ? { filter: parla(BUZ, 4 + 10 * yan * nabiz) } : undefined} />
          <text x={cx(i)} y={46} textAnchor="middle" {...TX} fontSize={buAy ? 30 : 26} fontWeight={800}
            fill={buAy ? "#fff" : renk} letterSpacing="0.06em">{ad}</text>
          {buAy && <g transform={`translate(${cx(i)} 88)`}><Kristal r={24 * (0.6 + 0.4 * yan)} renk={BUZ} aci={f * 1.6} op={yan} /></g>}
          {gecti && <path d={`M ${cx(i) - 14} 88 L ${cx(i) - 4} 98 L ${cx(i) + 16} 76`} fill="none" stroke={SOLUK} strokeWidth={4}
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - tik)} />}
        </g>;
      })}
      {/* aktif ayin ustunde dusen kar taneleri */}
      {Array.from({ length: 7 }, (_, k) => {
        const yy = ((f * 1.3 + k * 23) % 120) + 4, xx = cx(aktif) - KW / 2 + 10 + ((k * 37) % (KW - 20));
        return <circle key={k} cx={xx + Math.sin((f + k * 9) / 8) * 4} cy={yy} r={2} fill="#fff" opacity={0.7 * yan} />;
      })}
    </svg>
    {alt && <div style={{ opacity: A(46, 56, 0, 1), transform: `translateY(${(1 - A(46, 56, 0, 1)) * 8}px)` }}>
      <Buyuk t={alt} renk={BUZ} boy={40} />
    </div>}
  </Panel></Sar>);
};

/* 2. LADETYPEN — cipler */
export const LadeTypen: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const cipler = parca.filter(x => x && x.trim()).slice(0, 6).map(ham => {
    const t = ham.trim();
    const yok = /✗$/.test(t), yildiz = /\*$/.test(t);
    return { ad: t.replace(/[✗*]+$/, "").trim(), yok, yildiz };
  });
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const SUTUN = 3, CW = 168, CH = 62, ARA = 14;
  const gel = (i: number) => A(6 + i * 6, 14 + i * 6, 0, 1);
  const son = 14 + cipler.length * 6;
  const cizik = A(son, son + 10, 0, 1);
  const nabiz = 0.65 + 0.35 * Math.sin(f / 6);
  const evet = cipler.filter(c => !c.yok).length, hayir = cipler.length - evet;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="BATTERIETYPEN" />
    <svg width={EN - 44} height={2 * CH + ARA + 8} style={{ overflow: "visible" }}>
      {cipler.map((c, i) => {
        const g = gel(i), x = (i % SUTUN) * (CW + ARA), y = Math.floor(i / SUTUN) * (CH + ARA) + 4;
        const renk = c.yok ? (cizik > 0.5 ? KIRMIZI : "#fff") : c.yildiz ? vurgu() : "#fff";
        const op = c.yok ? 1 - 0.45 * cizik : 1;
        const isik = c.yildiz ? A(son, son + 10, 0, 1) * nabiz : 0;
        return <g key={i} opacity={g * op} transform={`translate(${x} ${y + (1 - g) * 14})`}>
          <rect x={0} y={0} width={CW} height={CH} rx={CH / 2} fill={c.yildiz ? `rgba(255,190,80,${0.10 * isik})` : "rgba(255,255,255,0.03)"}
            stroke={renk} strokeWidth={c.yildiz ? 2.6 + 1.6 * isik : 2} style={c.yildiz ? { filter: parla(vurgu(), 3 + 9 * isik) } : undefined} />
          <text x={CW / 2} y={CH / 2 + 9} textAnchor="middle" {...TX} fontSize={c.ad.length > 8 ? 21 : 26} fontWeight={800}
            letterSpacing="0.05em">{c.ad}</text>
          {c.yok && <line x1={14} y1={CH - 12} x2={14 + (CW - 28) * cizik} y2={12} stroke={KIRMIZI} strokeWidth={4} strokeLinecap="round"
            style={{ filter: parla(KIRMIZI, 4) }} />}
          {!c.yok && <circle cx={CW - 16} cy={16} r={5} fill={c.yildiz ? vurgu() : "rgba(120,230,150,0.95)"} opacity={A(son, son + 8, 0, 1)}
            style={{ filter: parla(c.yildiz ? vurgu() : "rgba(120,230,150,0.95)", 4) }} />}
        </g>;
      })}
    </svg>
    <div style={{ display: "flex", gap: 22, opacity: A(son + 6, son + 16, 0, 1) }}>
      <Sat t={`✓ ${evet} JA`} boy={20} renk="rgba(140,235,160,0.98)" />
      {hayir > 0 && <Sat t={`✗ ${hayir} NEIN`} boy={20} renk={KIRMIZI} />}
    </div>
  </Panel></Sar>);
};

/* 3. LADELEITER — garanti merdiveni */
export const LadeLeiter: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const basamak = parca.slice(0, 5).map(x => (x ?? "").trim());
  const ham = parseInt(parca[5] ?? "5", 10);
  const aktif = (isNaN(ham) ? 5 : Math.max(1, Math.min(5, ham))) - 1;
  const alt = parca[6] || "";
  const EN = 620, BOY = 320, p = konum(yer, w, h, EN, BOY);
  const SW = 100, ARA = 8, H0 = 26, DH = 26;
  const gel = (i: number) => A(6 + i * 6, 14 + i * 6, 0, 1);
  const yan = A(40, 50, 0, 1);
  const nabiz = 0.65 + 0.35 * Math.sin(f / 6);
  const TAB = 168;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="GARANTIE · VON PLATZ 5 BIS 1" />
    <svg width={EN - 44} height={TAB + 30} style={{ overflow: "visible" }}>
      <line x1={0} x2={5 * (SW + ARA)} y1={TAB} y2={TAB} stroke={SOLUK} strokeWidth={1.6} />
      {basamak.map((t, i) => {
        const g = gel(i), x = i * (SW + ARA), hh = (H0 + i * DH) * g;
        const bos = t === "–" || t === "-" || t === "";
        const buBasamak = i === aktif, gecti = i < aktif;
        const renk = buBasamak ? vurgu() : gecti ? SOLUK : "rgba(255,255,255,0.7)";
        const kalin = buBasamak ? 2.6 + 1.8 * yan * nabiz : 1.8;
        return <g key={i}>
          <rect x={x} y={TAB - hh} width={SW} height={hh} rx={6}
            fill={buBasamak ? `rgba(255,190,80,${0.14 * yan})` : "rgba(255,255,255,0.03)"}
            stroke={bos ? SOLUK : renk} strokeWidth={kalin} strokeDasharray={bos ? "5 5" : undefined}
            style={buBasamak ? { filter: parla(vurgu(), 4 + 10 * yan * nabiz) } : undefined} />
          <text x={x + SW / 2} y={TAB - hh - 12} textAnchor="middle" {...TX} fontSize={buBasamak ? 30 : 24} fontWeight={800}
            fill={bos ? SOLUK : buBasamak ? "#fff" : renk} opacity={g}>{bos ? "?" : t}</text>
          <text x={x + SW / 2} y={TAB + 24} textAnchor="middle" {...TX} fontSize={15} fontWeight={700} letterSpacing="0.12em"
            fill={buBasamak ? vurgu() : SOLUK} opacity={g}>{`PLATZ ${5 - i}`}</text>
        </g>;
      })}
      {/* yildiz: aktif basamagin ustunde */}
      {(() => {
        const x = aktif * (SW + ARA) + SW / 2, y = TAB - (H0 + aktif * DH) - 58;
        const s = 10 * yan;
        const pts = Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? s * 0.45 : s; const a = -Math.PI / 2 + k * Math.PI / 5;
          return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`; }).join(" ");
        return <polygon points={pts} fill={vurgu()} opacity={yan} style={{ filter: parla(vurgu(), 6) }} />;
      })()}
    </svg>
    {alt && <div style={{ opacity: A(48, 58, 0, 1) }}><Alt t={alt} /></div>}
  </Panel></Sar>);
};

/* 4. LADEFORCE — gerilim cizgisi 12,6 V'tan dusur, sayac sifira iner, aku bosalir   "BASLIK|volt|DURUM|NOT" */
export const LadeForce: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "", hedef = parseFloat((parca[1] ?? "0").replace(",", ".")) || 0;
  const durum = parca[2] || "", not = parca[3] || "";
  const EN = 620, BOY = 360, p = konum(yer, w, h, EN, BOY);
  const GW = 340, GH = 130, VMAX = 13;
  const d = A(10, 46, 0, 1);                                   // dusus ilerlemesi
  const e = 1 - Math.pow(1 - d, 2.2);
  const volt = 12.6 + (hedef - 12.6) * e;
  const yv = (v: number) => GH - (v / VMAX) * GH;
  const N = 40, pts: string[] = [];
  for (let k = 0; k <= N * d; k++) {
    const t = k / N, ee = 1 - Math.pow(1 - t, 2.2);
    pts.push(`${t * GW},${yv(12.6 + (hedef - 12.6) * ee + Math.sin(k * 1.7) * 0.12)}`);
  }
  const kirmizi = volt < 3;
  const renk = kirmizi ? KIRMIZI : vurgu();
  const nabiz = 0.6 + 0.4 * Math.sin(f / 4);
  const dolu = Math.max(0, Math.min(1, volt / 12.6));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={baslik ? `${baslik} · BATTERIESPANNUNG` : "BATTERIESPANNUNG"} />
    <div style={{ display: "flex", gap: 22, alignItems: "flex-end" }}>
      <svg width={GW + 30} height={GH + 26} style={{ overflow: "visible" }}>
        {[12, 6, 0].map(v => <g key={v}>
          <line x1={0} x2={GW} y1={yv(v)} y2={yv(v)} stroke={SOLUK} strokeWidth={1} strokeDasharray="4 6" opacity={0.6} />
          <text x={GW + 8} y={yv(v) + 5} {...TX} fontSize={14} fill={SOLUK}>{`${v} V`}</text>
        </g>)}
        <polyline points={pts.join(" ")} fill="none" stroke={renk} strokeWidth={3.6} strokeLinejoin="round"
          style={{ filter: parla(renk, 5) }} />
        {pts.length > 0 && (() => { const [x, y] = pts[pts.length - 1].split(",").map(Number);
          return <circle cx={x} cy={y} r={7} fill={renk} style={{ filter: parla(renk, 8 * nabiz) }} />; })()}
      </svg>
      {/* aku: dolum asagi iner, bosken kirmizi yanip soner */}
      <svg width={130} height={GH + 56} style={{ overflow: "visible" }}>
        <rect x={34} y={8} width={52} height={12} rx={3} fill="none" stroke="#fff" strokeWidth={2.4} />
        <rect x={14} y={20} width={92} height={GH - 6} rx={10} fill="none" stroke={renk} strokeWidth={3}
          style={{ filter: parla(renk, kirmizi ? 4 + 8 * nabiz : 4) }} />
        <rect x={22} y={20 + 8 + (GH - 22) * (1 - dolu)} width={76} height={(GH - 22) * dolu} rx={5} fill={renk} opacity={0.8} />
        <text x={60} y={GH + 50} textAnchor="middle" {...TX} fontSize={30} fontWeight={800} fill={renk}>
          {`${volt.toFixed(1).replace(".", ",")} V`}</text>
      </svg>
    </div>
    {durum && <div style={{ opacity: A(44, 52, 0, 1) }}><Buyuk t={durum} renk={KIRMIZI} boy={38} /></div>}
    {not && <div style={{ opacity: A(52, 62, 0, 1) }}><Alt t={not} /></div>}
  </Panel></Sar>);
};

/* 5. LADETEMPERATUR — termometre kayar, sarj egrisi ona gore esner   "KALT|HEISS|ALT" */
export const LadeTemperatur: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const soguk = parca[0] || "KÄLTE", sicak = parca[1] || "HITZE", alt = parca[2] || "";
  const EN = 620, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const s = 0.5 - 0.5 * Math.cos(Math.max(0, f - 14) / 26);          // 0 soguk .. 1 sicak, gidip gelir
  const g = A(6, 16, 0, 1);
  const renk = `rgb(${Math.round(110 + 145 * s)},${Math.round(200 - 90 * s)},${Math.round(255 - 175 * s)})`;
  const TH = 170, GW = 330, GH = 150;
  // sarj gerilimi: soguk = daha yuksek tepe, sicak = daha alcak (asiri sarj yok)
  const tepe = 0.92 - 0.42 * s;
  const egri = Array.from({ length: 41 }, (_, k) => {
    const t = k / 40, y = t < 0.55 ? (t / 0.55) * tepe : tepe - (tepe - 0.3) * Math.min(1, (t - 0.55) / 0.3);
    return `${t * GW},${GH - y * GH}`; }).join(" ");
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="TEMPERATURSENSOR" />
    <div style={{ display: "flex", gap: 26, alignItems: "flex-end", opacity: g }}>
      <svg width={70} height={TH + 24} style={{ overflow: "visible" }}>
        <rect x={22} y={4} width={26} height={TH - 30} rx={13} fill="none" stroke="#fff" strokeWidth={2.6} />
        <circle cx={35} cy={TH - 6} r={22} fill="none" stroke="#fff" strokeWidth={2.6} />
        <circle cx={35} cy={TH - 6} r={15} fill={renk} style={{ filter: parla(renk, 6) }} />
        <rect x={29} y={12 + (TH - 50) * (1 - (0.15 + 0.8 * s))} width={12} height={(TH - 50) * (0.15 + 0.8 * s) + 26} rx={6}
          fill={renk} style={{ filter: parla(renk, 5) }} />
      </svg>
      <svg width={GW + 10} height={GH + 24} style={{ overflow: "visible" }}>
        <line x1={0} x2={GW} y1={GH} y2={GH} stroke={SOLUK} strokeWidth={1.4} />
        <text x={0} y={GH + 20} {...TX} fontSize={14} fill={SOLUK} letterSpacing="0.12em">LADESPANNUNG</text>
        <polyline points={egri} fill="none" stroke={renk} strokeWidth={3.6} strokeLinejoin="round" style={{ filter: parla(renk, 5) }} />
        <text x={GW * 0.55} y={GH - tepe * GH - 14} textAnchor="middle" {...TX} fontSize={22} fontWeight={800} fill={renk}>
          {s < 0.5 ? "MEHR" : "WENIGER"}</text>
      </svg>
    </div>
    <div style={{ display: "flex", gap: 30, opacity: A(16, 26, 0, 1) }}>
      <Sat t={`❄ ${soguk}`} boy={22} renk={BUZ} op={0.45 + 0.55 * (1 - s)} />
      <Sat t={`☀ ${sicak}`} boy={22} renk="rgba(255,150,80,0.98)" op={0.45 + 0.55 * s} />
    </div>
    {alt && <div style={{ opacity: A(30, 40, 0, 1) }}><Alt t={alt} /></div>}
  </Panel></Sar>);
};

/* 6. LADEZEIT — 60 Ah aku yari bos; eksik dolar, saat sayaci amperden sayar   "5 A|30 AH FEHLEN|6|ALT" */
export const LadeZeit: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const akim = parca[0] || "", eksik = parca[1] || "", saat = parseFloat((parca[2] ?? "6").replace(",", ".")) || 6;
  const alt = parca[3] || "";
  const EN = 640, BOY = 320, p = konum(yer, w, h, EN, BOY);
  const d = A(14, 64, 0, 1);
  const sayac = saat * d;
  const BW = 250, BH = 120;
  const dolu = 0.5 + 0.5 * d;
  const bitti = d >= 1;
  const nabiz = 0.6 + 0.4 * Math.sin(f / 5);
  const renk = bitti ? "rgba(140,235,160,0.98)" : vurgu();
  const kol = (sayac % 1) * 360, kolS = (sayac / 12) * 360;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="LADEZEIT · 60-AH-BATTERIE" />
    <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
      <svg width={BW + 20} height={BH + 40} style={{ overflow: "visible" }}>
        <rect x={BW * 0.2} y={0} width={34} height={12} rx={3} fill="none" stroke="#fff" strokeWidth={2.4} />
        <rect x={BW * 0.7} y={0} width={34} height={12} rx={3} fill="none" stroke="#fff" strokeWidth={2.4} />
        <rect x={0} y={12} width={BW} height={BH} rx={12} fill="none" stroke={renk} strokeWidth={3}
          style={{ filter: parla(renk, bitti ? 4 + 8 * nabiz : 4) }} />
        <rect x={8} y={20} width={(BW - 16) * 0.5} height={BH - 16} rx={6} fill="rgba(255,255,255,0.35)" />
        <rect x={8 + (BW - 16) * 0.5} y={20} width={(BW - 16) * (dolu - 0.5)} height={BH - 16} rx={6} fill={renk} opacity={0.85} />
        <line x1={8 + (BW - 16) * 0.5} x2={8 + (BW - 16) * 0.5} y1={14} y2={BH + 10} stroke="#fff" strokeWidth={2} strokeDasharray="5 4" />
        <text x={8 + (BW - 16) * 0.25} y={BH / 2 + 22} textAnchor="middle" {...TX} fontSize={20} fontWeight={800}>30 AH</text>
        <text x={8 + (BW - 16) * 0.75} y={BH / 2 + 22} textAnchor="middle" {...TX} fontSize={20} fontWeight={800}
          fill={d > 0.4 ? "#fff" : SOLUK}>{eksik.replace(/ FEHLEN$/, "") || "30 AH"}</text>
        <text x={0} y={BH + 36} {...TX} fontSize={16} fontWeight={700} letterSpacing="0.1em" fill={SOLUK}>{eksik}</text>
      </svg>
      <svg width={150} height={176} style={{ overflow: "visible" }}>
        <circle cx={75} cy={70} r={60} fill="none" stroke="#fff" strokeWidth={2.6} />
        <path d={`M 75 70 L 75 10 A 60 60 0 ${d > 0.5 ? 1 : 0} 1 ${75 + 60 * Math.sin(d * 2 * Math.PI)} ${70 - 60 * Math.cos(d * 2 * Math.PI)} Z`}
          fill={renk} opacity={0.22} />
        <line x1={75} y1={70} x2={75 + 34 * Math.sin(kolS * Math.PI / 180)} y2={70 - 34 * Math.cos(kolS * Math.PI / 180)}
          stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        <line x1={75} y1={70} x2={75 + 50 * Math.sin(kol * Math.PI / 180)} y2={70 - 50 * Math.cos(kol * Math.PI / 180)}
          stroke={renk} strokeWidth={3} strokeLinecap="round" style={{ filter: parla(renk, 4) }} />
        <text x={75} y={166} textAnchor="middle" {...TX} fontSize={30} fontWeight={800} fill={renk}>
          {`≈ ${Math.floor(sayac)} STD.`}</text>
      </svg>
    </div>
    <div style={{ opacity: A(20, 30, 0, 1) }}><Sat t={`${akim} × ${saat} STD. = ${eksik.replace(/ FEHLEN$/, "")} · PLUS VERLUSTE`} boy={20} renk={vurgu()} /></div>
    {alt && <div style={{ opacity: A(64, 74, 0, 1) }}><Alt t={alt} /></div>}
  </Panel></Sar>);
};

/* 7. LADESCHILD — kalkan: toz ve fiskiran su damlalari kalkana carpip seker, IP damgasi basilir   "IP65|1|2" */
export const LadeSchild: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ip = parca[0] || "IP65", s1 = parca[1] || "", s2 = parca[2] || "";
  const EN = 600, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const SW = 230, SH = 220, cx = SW / 2 + 150, cy = 108;
  const g = A(4, 16, 0, 1);
  const kalkan = `M ${cx} ${cy - 96} L ${cx + 82} ${cy - 66} L ${cx + 76} ${cy + 22} Q ${cx + 60} ${cy + 78} ${cx} ${cy + 104}
    Q ${cx - 60} ${cy + 78} ${cx - 76} ${cy + 22} L ${cx - 82} ${cy - 66} Z`;
  const damga = A(34, 42, 0, 1), sars = damga > 0 && damga < 1 ? Math.sin(damga * Math.PI) * 8 : 0;
  const nabiz = 0.65 + 0.35 * Math.sin(f / 6);
  // parcaciklar: soldan (su) ve sagdan (toz) gelir, kalkan kenarinda geri seker
  const parca_ = Array.from({ length: 16 }, (_, k) => {
    const su = k % 2 === 0, faz = ((f * 2.2 + k * 17) % 60) / 60;
    const yy = cy - 70 + ((k * 29) % 140);
    const kenar = 74, git = faz < 0.55 ? faz / 0.55 : 1 - (faz - 0.55) / 0.45 * 0.9;
    const xx = su ? cx - 200 + (200 - kenar) * git : cx + 200 - (200 - kenar) * git;
    const dy = faz < 0.55 ? 0 : (faz - 0.55) * 90;
    return { su, x: xx, y: yy + dy, op: faz < 0.9 ? 1 : (1 - faz) * 10 };
  });
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="SCHUTZART" />
    <svg width={EN - 44} height={SH} style={{ overflow: "visible" }} opacity={g}>
      {parca_.map((q, k) => q.su
        ? <path key={k} d={`M ${q.x} ${q.y - 9} Q ${q.x + 6} ${q.y} ${q.x} ${q.y + 4} Q ${q.x - 6} ${q.y} ${q.x} ${q.y - 9} Z`}
            fill={BUZ} opacity={0.9 * q.op * g} style={{ filter: parla(BUZ, 3) }} />
        : <circle key={k} cx={q.x} cy={q.y} r={3 + (k % 3)} fill="rgba(230,200,150,0.9)" opacity={0.85 * q.op * g} />)}
      <path d={kalkan} fill="rgba(150,220,255,0.06)" stroke={vurgu()} strokeWidth={3.6 + 1.6 * nabiz * damga}
        style={{ filter: parla(vurgu(), 4 + 8 * damga * nabiz) }} />
      <g transform={`translate(${cx} ${cy + 6}) rotate(${-8 + sars}) scale(${1.6 - 0.6 * damga})`} opacity={damga}>
        <rect x={-62} y={-30} width={124} height={60} rx={8} fill="none" stroke="#fff" strokeWidth={4} />
        <text x={0} y={14} textAnchor="middle" {...TX} fontSize={40} fontWeight={900} letterSpacing="0.04em">{ip}</text>
      </g>
      <text x={cx - 205} y={SH - 4} {...TX} fontSize={15} fontWeight={700} letterSpacing="0.12em" fill={BUZ} opacity={A(18, 28, 0, 1)}>STRAHLWASSER</text>
      <text x={cx + 205} y={SH - 4} textAnchor="end" {...TX} fontSize={15} fontWeight={700} letterSpacing="0.12em"
        fill="rgba(230,200,150,0.95)" opacity={A(18, 28, 0, 1)}>STAUB</text>
    </svg>
    <div style={{ display: "flex", gap: 22, opacity: A(42, 52, 0, 1) }}>
      {s1 && <Sat t={`✓ ${s1}`} boy={22} renk="rgba(140,235,160,0.98)" />}
      {s2 && <Sat t={`✓ ${s2}`} boy={22} renk="rgba(140,235,160,0.98)" />}
    </div>
  </Panel></Sar>);
};

/* 8. LADERUHE — Auto steht: Tage zaehlen hoch, drei Verbraucher ziehen Strom, Batterie sinkt
      "MONAT|VERBRAUCHER1;VERBRAUCHER2;VERBRAUCHER3|ALT" */
export const LadeRuhe: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ay = parca[0] || "", ver = (parca[1] || "").split(";").filter(Boolean).slice(0, 3), alt = parca[2] || "";
  const EN = 640, BOY = 350, p = konum(yer, w, h, EN, BOY);
  const d = A(12, 70, 0, 1);
  const gun = Math.round(21 * d);
  const dolu = 1 - 0.42 * d;
  const renk = dolu < 0.66 ? KIRMIZI : vurgu();
  const nabiz = 0.6 + 0.4 * Math.sin(f / 5);
  const BX = 6, BY = 20, BW = 110, BH = 130;
  const IX = 196;                                                  // tuketici sutunu
  const iy = (i: number) => 14 + i * 50;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={ay ? `${ay} · AUTO STEHT` : "AUTO STEHT"} />
    <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
      <svg width={410} height={BH + 62} style={{ overflow: "visible" }}>
        <rect x={BX + 28} y={BY - 12} width={22} height={12} rx={3} fill="none" stroke="#fff" strokeWidth={2.4} />
        <rect x={BX + 72} y={BY - 12} width={22} height={12} rx={3} fill="none" stroke="#fff" strokeWidth={2.4} />
        <rect x={BX} y={BY} width={BW} height={BH} rx={12} fill="none" stroke={renk} strokeWidth={3}
          style={{ filter: parla(renk, dolu < 0.66 ? 4 + 6 * nabiz : 4) }} />
        <rect x={BX + 9} y={BY + 9 + (BH - 18) * (1 - dolu)} width={BW - 18} height={(BH - 18) * dolu} rx={6} fill={renk} opacity={0.8} />
        <text x={BX + BW / 2} y={BY + BH + 34} textAnchor="middle" {...TX} fontSize={28} fontWeight={800} fill={renk}>
          {`${Math.round(dolu * 100)} %`}</text>
        {ver.map((v, i) => {
          const g = A(8 + i * 6, 16 + i * 6, 0, 1), y = iy(i) + 18;
          const yol = `M ${BX + BW} ${BY + 34 + i * 30} C ${BX + BW + 40} ${BY + 34 + i * 30}, ${IX - 50} ${y}, ${IX - 14} ${y}`;
          return <g key={i} opacity={g}>
            <path d={yol} fill="none" stroke={SOLUK} strokeWidth={1.6} strokeDasharray="4 5" />
            {[0, 1, 2].map(k => {
              const u = ((f * 0.035 + k / 3 + i * 0.17) % 1);
              const x0 = BX + BW, y0 = BY + 34 + i * 30, x1 = IX - 14;
              const xx = x0 + (x1 - x0) * u, yy = y0 + (y - y0) * (u * u * (3 - 2 * u));
              return <circle key={k} cx={xx} cy={yy} r={4} fill={vurgu()} style={{ filter: parla(vurgu(), 4) }} />;
            })}
            <circle cx={IX} cy={y} r={9} fill="none" stroke={KIRMIZI} strokeWidth={2.4}
              style={{ filter: parla(KIRMIZI, 3 + 5 * (0.5 + 0.5 * Math.sin(f / 3 + i * 2))) }} />
            <text x={IX + 20} y={y + 7} {...TX} fontSize={19} fontWeight={800} letterSpacing="0.04em">{v}</text>
          </g>;
        })}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, marginTop: 6 }}>
        <Sat t="TAG" boy={16} renk={SOLUK} />
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 76, color: "#fff", lineHeight: 1,
          filter: parla(vurgu(), 4), fontVariantNumeric: "tabular-nums" }}>{gun}</div>
        <svg width={120} height={46}>
          {Array.from({ length: 21 }, (_, k) => <rect key={k} x={(k % 7) * 17} y={Math.floor(k / 7) * 15} width={13} height={11} rx={2}
            fill={k < gun ? vurgu() : "none"} stroke={SOLUK} strokeWidth={1} opacity={k < gun ? 0.9 : 0.6} />)}
        </svg>
      </div>
    </div>
    {alt && <div style={{ opacity: A(56, 66, 0, 1), marginTop: 4 }}><Buyuk t={alt} renk={vurgu()} boy={36} /></div>}
  </Panel></Sar>);
};

/* 9. LADEEINGANG — Steckdose -> Geraet -> Batterie; Strom fliesst, dann "Tabelle"-Zeile rot korrigiert
      "REIN|RAUS|TABELLE" (z. B. "230 V REIN|0,8 A · 12 V RAUS|TABELLE: 12 V EINGANG") */
export const LadeEingang: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const rein = parca[0] || "", raus = parca[1] || "", tab = parca[2] || "";
  const EN = 640, BOY = 330, p = konum(yer, w, h, EN, BOY);
  const SW = EN - 44, SH = 150;
  const g1 = A(6, 14, 0, 1), g2 = A(12, 20, 0, 1), g3 = A(18, 26, 0, 1);
  const akis = A(22, 32, 0, 1);
  const cizik = A(48, 56, 0, 1);
  const nabiz = 0.6 + 0.4 * Math.sin(f / 5);
  const X1 = 50, X2 = SW / 2, X3 = SW - 60, Y = 70;
  const KALIN = "rgba(255,180,90,0.98)";
  const parcacik = (xa: number, xb: number, renk: string, n: number, r: number, hiz: number) =>
    Array.from({ length: n }, (_, k) => { const u = (f * hiz + k / n) % 1;
      return <circle key={k} cx={xa + (xb - xa) * u} cy={Y + Math.sin(u * Math.PI * 2 + k) * 3} r={r} fill={renk}
        opacity={akis} style={{ filter: parla(renk, 4) }} />; });
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="WAS REIN, WAS RAUS" />
    <svg width={SW} height={SH} style={{ overflow: "visible" }}>
      {/* Steckdose */}
      <g opacity={g1}>
        <rect x={X1 - 38} y={Y - 38} width={76} height={76} rx={12} fill="none" stroke="#fff" strokeWidth={2.8} />
        <circle cx={X1} cy={Y} r={24} fill="none" stroke="#fff" strokeWidth={2.4} />
        <circle cx={X1 - 9} cy={Y} r={4} fill="#fff" /><circle cx={X1 + 9} cy={Y} r={4} fill="#fff" />
      </g>
      <line x1={X1 + 40} x2={X2 - 56} y1={Y} y2={Y} stroke={KALIN} strokeWidth={5} opacity={g2 * 0.5} />
      {parcacik(X1 + 40, X2 - 56, KALIN, 6, 6, 0.05)}
      {/* Geraet */}
      <g opacity={g2}>
        <rect x={X2 - 56} y={Y - 30} width={112} height={60} rx={26} fill="none" stroke={vurgu()} strokeWidth={3}
          style={{ filter: parla(vurgu(), 4 + 4 * nabiz * akis) }} />
        <circle cx={X2} cy={Y} r={8} fill="rgba(140,235,160,0.98)" opacity={0.4 + 0.6 * akis * nabiz}
          style={{ filter: parla("rgba(140,235,160,0.98)", 6) }} />
      </g>
      <line x1={X2 + 56} x2={X3 - 46} y1={Y} y2={Y} stroke={vurgu()} strokeWidth={2.4} opacity={g3 * 0.5} />
      {parcacik(X2 + 56, X3 - 46, vurgu(), 4, 3.5, 0.025)}
      {/* Batterie */}
      <g opacity={g3}>
        <rect x={X3 - 30} y={Y - 44} width={16} height={9} rx={2} fill="none" stroke="#fff" strokeWidth={2.2} />
        <rect x={X3 + 14} y={Y - 44} width={16} height={9} rx={2} fill="none" stroke="#fff" strokeWidth={2.2} />
        <rect x={X3 - 46} y={Y - 35} width={92} height={74} rx={10} fill="none" stroke="#fff" strokeWidth={2.8} />
        <text x={X3} y={Y + 12} textAnchor="middle" {...TX} fontSize={24} fontWeight={900}>12 V</text>
      </g>
      <text x={X1 - 38} y={Y + 72} {...TX} fontSize={22} fontWeight={900} fill={KALIN} opacity={g1}>{rein}</text>
      <text x={X3 + 46} y={Y + 72} textAnchor="end" {...TX} fontSize={22} fontWeight={900} fill={vurgu()} opacity={g3}>{raus}</text>
    </svg>
    {tab && <div style={{ position: "relative", alignSelf: "flex-start", display: "inline-block", width: "fit-content", opacity: A(40, 48, 0, 1) }}>
      <Sat t={tab} boy={26} renk={cizik > 0.5 ? KIRMIZI : "#fff"} op={1 - 0.3 * cizik} />
      <div style={{ position: "absolute", left: -6, top: "52%", height: 4, width: `calc(${cizik * 100}% + 12px)`,
        background: KIRMIZI, borderRadius: 2, boxShadow: `0 0 8px ${KIRMIZI}` }} />
    </div>}
  </Panel></Sar>);
};

/* 10. LADECHECK — drei Karten "Angaben"; die ersten N drehen sich auf und bekommen einen Haken, Rest "?"
      "BASLIK|KARTE1|KARTE2|KARTE3|N(1..3)" */
export const LadeCheck: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const baslik = parca[0] || "", kart = [parca[1], parca[2], parca[3]].map(x => (x ?? "?").trim() || "?");
  const ham = parseInt(parca[4] ?? "1", 10), n = isNaN(ham) ? 1 : Math.max(0, Math.min(3, ham));
  const EN = 620, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const KW = 178, KH = 150, ARA = 12;
  const nabiz = 0.6 + 0.4 * Math.sin(f / 5);
  const YESIL = "rgba(140,235,160,0.98)";
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={baslik} />
    <div style={{ display: "flex", gap: ARA }}>
      {kart.map((t, i) => {
        const gel = A(6 + i * 5, 14 + i * 5, 0, 1);
        const acik = i < n;
        const don = acik ? A(22 + i * 10, 32 + i * 10, 0, 1) : 0;    // 0 kapali .. 1 acik
        const sx = Math.abs(Math.cos(don * Math.PI));
        const yuz = don > 0.5;
        const sonAcik = i === n - 1 && yuz;
        const renk = yuz ? (sonAcik ? vurgu() : YESIL) : SOLUK;
        const bekle = !acik ? 0.5 + 0.5 * Math.sin(f / 7 + i) : 1;
        return <div key={i} style={{ width: KW, height: KH, opacity: gel, transform: `translateY(${(1 - gel) * 24}px) scaleX(${sx})`,
          border: `3px solid ${renk}`, borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", gap: 6, filter: parla(renk, sonAcik ? 4 + 8 * nabiz : 3), boxSizing: "border-box" }}>
          <div style={{ fontFamily: FONT, fontSize: 16, fontWeight: 800, letterSpacing: "0.14em", color: SOLUK }}>{`ANGABE ${i + 1}`}</div>
          {yuz
            ? <><div style={{ fontFamily: FONT, fontSize: t.length > 9 ? 20 : 24, fontWeight: 900, color: "#fff", textAlign: "center" }}>{t}</div>
                <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 900, color: renk }}>✓</div></>
            : <div style={{ fontFamily: FONT, fontSize: 64, fontWeight: 900, color: "#fff", opacity: 0.35 + 0.4 * bekle }}>?</div>}
        </div>;
      })}
    </div>
  </Panel></Sar>);
};

export const LADE_TURLER = ["ladekalender", "ladetypen", "ladeleiter", "ladeforce", "ladetemperatur", "ladezeit", "ladeschild", "laderuhe", "ladeeingang", "ladecheck"];

export const ladeAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { ladekalender: LadeKalender, ladetypen: LadeTypen, ladeleiter: LadeLeiter,
    ladeforce: LadeForce, ladetemperatur: LadeTemperatur, ladezeit: LadeZeit, ladeschild: LadeSchild,
    laderuhe: LadeRuhe, ladeeingang: LadeEingang, ladecheck: LadeCheck };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME */
import { AbsoluteFill, Img, staticFile } from "remotion";
export const LadeDeneme: React.FC = () => {
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["ladekalender", ["NOV", "DEZ", "JAN", "FEB", "MÄR", "4", "BATTERIE HIN?"]],
    ["ladekalender", ["NOV", "DEZ", "JAN", "FEB", "MÄR", "0", "QUER DURCH DEN WINTER"]],
    ["ladetypen", ["6 V✗", "12 V*", "LITHIUM✗", "AGM", "NASS"]],
    ["ladetypen", ["12 V", "24 V*", "AGM", "EFB", "GEL", "NASS"]],
    ["ladeleiter", ["30 T", "1 J", "–", "3 J", "5 J", "5", "AUF 5 JAHRE GERECHNET"]],
    ["ladeleiter", ["30 T", "1 J", "–", "3 J", "5 J", "3", "KEINE EIGENE ANGABE"]],    ["ladeforce", ["FEBRUAR", "0", "FAST LEER", "VIELE GERÄTE STARTEN NICHT"]],
    ["ladetemperatur", ["KÄLTE", "HITZE", "LADUNG PASST SICH AN"]],
    ["ladezeit", ["5 A", "30 AH FEHLEN", "6", "NACH EIN PAAR STUNDEN: STARTEN"]],
    ["ladeschild", ["IP65", "STAUBDICHT", "STRAHLWASSER"]],
    ["laderuhe", ["DEZEMBER", "ALARMANLAGE;STEUERGERÄTE;FUNKSCHLÜSSEL", "3 WOCHEN STILL"]],
    ["ladeeingang", ["230 V REIN", "0,8 A · 12 V RAUS", "TABELLE: 12 V EINGANG"]],
    ["ladecheck", ["DREI ANGABEN", "LADESTROM", "?", "?", "1"]],
    ["ladecheck", ["DREI ANGABEN", "LADESTROM", "BATTERIETYP", "?", "2"]],
  ];
  const S = 125, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <Img src={staticFile("arkaB.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    {ladeAnimasyon(L[i][0], "d", { x: 4, y: 16 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
