/**
 * GALAXY BUDS ANIMASYONLARI — 12_galaxy_buds_en (Premium Tech, Samsung temasi). Konuyu cizen animasyonlar (promptlar/ANIMASYON_PLANI.md).
 * Renk: cizgi/dolgu Samsung mavisi (vurgu = tema().amber), yazi ve rakam isiltili beyaz, "yok/kapali" sonuk gri.
 * Rohr'un "cizgi" kabugu: arkasi bos, koyu kontur, kalin cizgi.
 *
 * part01
 *   zincir     dort halka sirayla yanar, biri kopunca hepsi soner          "LIST|SOFTWARE|SWITCH|SOURCE|4|alt"  (4 = kopan halka, 0 = kopmaz)
 *   paket      UHQ borusundan kucuk sikistirilmis paket gecer, ayni boyda cikar  "UST|PAKET|alt"
 *   servis     iki sutun: hi-res yok (gri) / hi-res kademesi var (mavi)    "SOL BASLIK|a;b|SAG BASLIK|c;d|alt"
 *   bescodec   bes codec rozeti sirayla, biri parlar                        "A;B;C;D;E|5|alt"   (5 = parlayan, 1'den)
 *   odatavani  dort mekanda gurultu cubugu codec tavanini asar             "A;B;C;D|70;85;95;80|60|alt"  (yuzde, goreli; ekranda rakam YOK)
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Alt, FONT, isilti, kademe, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";
import { BUDS2 } from "./Buds2";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const GRI = "rgba(150,160,175,0.6)";
const KONTUR = "rgba(0,0,0,0.85)";
const GRIYAZI = "rgba(205,212,222,0.92)";   // "yok" yazisi: sonuk ama okunur
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number; kalin?: boolean }> = ({ t, boy = 16, renk = "#fff", op = 1, kalin }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: kalin ? "'wght' 800, 'wdth' 70" : "'wght' 650, 'wdth' 75", fontSize: boy,
    letterSpacing: "0.1em", color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}</div>);

/* kalin cizgi + altinda koyu kontur (arkasi bos tarz) */
const KYol: React.FC<{ d: string; renk: string; en?: number; op?: number; parlak?: boolean; dash?: string }> = ({ d, renk, en = 4, op = 1, parlak, dash }) => (
  <g opacity={op}>
    <path d={d} fill="none" stroke={KONTUR} strokeWidth={en + 4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
    <path d={d} fill="none" stroke={renk} strokeWidth={en} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash}
      style={{ filter: parlak ? parla(renk, 7) : undefined }} />
  </g>);
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

/* 1. ZINCIR */
export const Zincir: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const adlar = parca.slice(0, 4); const kirik = Math.round(Number(parca[4] ?? 4)) || 0;
  const EN = 640, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const LW = 130, LH = 70, ADIM = 112, X0 = 20, Y0 = 40;
  const kop = kirik ? interpolate(f, [52, 60], [0, 1], kl) : 0;
  const son = kirik ? interpolate(f, [60, 72], [0, 1], kl) : 0;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="FOUR LINKS · ONE CHAIN" />
    <svg width={EN - 40} height={150} style={{ overflow: "visible" }}>
      {adlar.map((ad, i) => {
        const yan = interpolate(f, [10 + i * 9, 18 + i * 9], [0, 1], kl);
        const buKirik = kirik === i + 1;
        const x = X0 + i * ADIM + (buKirik ? kop * 14 : 0), y = Y0 + (i % 2 ? 6 : -6) + (buKirik ? kop * 18 : 0);
        const renk = buKirik && kop > 0.3 ? GRI : (son > 0.5 ? GRI : vurgu());
        return <g key={i} transform={buKirik ? `rotate(${kop * 14} ${x + LW / 2} ${y + LH / 2})` : undefined}>
          <KYol d={rr(x, y, LW, LH, 34)} renk={renk} en={7} op={0.25 + 0.75 * yan} parlak={yan > 0.9 && son < 0.5 && !(buKirik && kop > 0.3)}
            dash={buKirik && kop > 0.3 ? "60 22" : undefined} />
        </g>;
      })}
    </svg>
    <div style={{ display: "flex", marginTop: -24, paddingLeft: 20 }}>
      {adlar.map((ad, i) => <div key={i} style={{ width: ADIM, textAlign: "center", marginLeft: i ? 0 : 6 }}>
        <Sat t={ad} boy={15} op={A(14 + i * 9, 22 + i * 9, 0, 1)} renk={kirik === i + 1 && kop > 0.3 ? GRIYAZI : "#fff"} /></div>)}
    </div>
    {kirik ? <div style={{ marginTop: 12 }}><Buyuk t="3 / 4 = 0 / 4" boy={44} /></div> : null}
    <Alt t={parca[5]} op={A(66, 76, 0, 1)} />
  </Panel></Sar>);
};

/* 2. PAKET */
export const Paket: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 640, BOY = 240, p = konum(yer, w, h, EN, BOY);
  const BX = 90, BW = 400, BY = 48, BH = 64;
  const ilerle = interpolate(f, [16, 70], [0, 1], kl);
  const px = -10 + ilerle * (BX + BW + 40);
  const icinde = px > BX - 30 && px < BX + BW;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={parca[0] || "UHQ · 24-BIT / 96 kHz"} />
    <svg width={EN - 40} height={150} style={{ overflow: "visible" }}>
      <KYol d={`M ${BX} ${BY} H ${BX + BW}`} renk={vurgu()} en={6} op={A(4, 14, 0, 1)} parlak />
      <KYol d={`M ${BX} ${BY + BH} H ${BX + BW}`} renk={vurgu()} en={6} op={A(4, 14, 0, 1)} parlak />
      {[0, 1, 2, 3, 4, 5].map(i => { const x = BX + ((i * 70 + f * 5) % BW);
        return <line key={i} x1={x} y1={BY + 10} x2={x + 26} y2={BY + 10} stroke={vurgu()} strokeWidth={2} opacity={0.35 * A(10, 20, 0, 1)} />; })}
      <g transform={`translate(${px} ${BY + BH / 2})`} opacity={A(12, 18, 0, 1)}>
        <path d={rr(-22, -18, 44, 36, 5)} fill="rgba(200,205,215,0.92)" stroke={KONTUR} strokeWidth={3} />
        <path d="M -22 -4 H 22 M 0 -18 V 18" stroke="rgba(110,115,125,0.9)" strokeWidth={2} />
      </g>
      {icinde && <circle cx={px} cy={BY + BH / 2} r={34} fill="none" stroke={vurgu()} strokeWidth={2} opacity={0.5} style={{ filter: parla(vurgu(), 8) }} />}
    </svg>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: -30, padding: "0 6px" }}>
      <Sat t={parca[1] || "COMPRESSED"} boy={15} renk={GRIYAZI} op={A(16, 26, 0, 1)} />
      <Sat t={"SAME SIZE OUT"} boy={15} op={A(66, 76, 0, 1)} />
    </div>
    <Alt t={parca[2]} op={A(70, 80, 0, 1)} />
  </Panel></Sar>);
};

/* 3. SERVIS */
export const Servis: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const EN = 620, BOY = 250, p = konum(yer, w, h, EN, BOY);
  const sol = (parca[1] || "").split(";").filter(Boolean), sag = (parca[3] || "").split(";").filter(Boolean);
  const Sutun: React.FC<{ bas: string; items: string[]; t0: number; iyi: boolean }> = ({ bas: b, items, t0, iyi }) => (
    <div style={{ flex: 1 }}>
      <Sat t={b} boy={15} renk={iyi ? "#fff" : GRIYAZI} op={A(t0, t0 + 8, 0, 1)} />
      <div style={{ height: 4, width: 220 * A(t0, t0 + 14, 0, 1), background: iyi ? vurgu() : GRI, margin: "8px 0 12px",
        boxShadow: iyi ? `0 0 10px ${vurgu()}` : undefined, outline: `2px solid ${KONTUR}` }} />
      {items.map((it, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8,
        opacity: A(t0 + 10 + i * 8, t0 + 18 + i * 8, 0, 1), transform: `translateX(${A(t0 + 10 + i * 8, t0 + 18 + i * 8, -14, 0)}px)` }}>
        <svg width={26} height={26}>{iyi
          ? <KYol d="M 4 14 L 11 21 L 23 6" renk={vurgu()} en={4} parlak />
          : <KYol d="M 5 5 L 21 21 M 21 5 L 5 21" renk={GRI} en={4} />}</svg>
        <Sat t={it} boy={26} kalin renk={iyi ? "#fff" : "rgba(220,225,232,0.75)"} />
      </div>)}
    </div>);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <div style={{ display: "flex", gap: 30 }}>
      <Sutun bas={parca[0] || "NOT HI-RES"} items={sol} t0={4} iyi={false} />
      <Sutun bas={parca[2] || "HI-RES TIERS"} items={sag} t0={30} iyi />
    </div>
    <Alt t={parca[4]} op={A(60, 70, 0, 1)} />
  </Panel></Sar>);
};

/* 4. BES CODEC */
export const BesCodec: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ad = (parca[0] || "").split(";").filter(Boolean); const parlak = Math.round(Number(parca[1] ?? ad.length));
  const EN = 660, BOY = 220, p = konum(yer, w, h, EN, BOY);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
      <Buyuk t={String(Math.min(ad.length, Math.floor(interpolate(f, [8, 8 + ad.length * 8], [0, ad.length], kl))))} boy={64} />
      <Baslik t="CODECS ON BOARD" />
    </div>
    <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
      {ad.map((a, i) => {
        const t0 = 8 + i * 8, gir = A(t0, t0 + 8, 0, 1), bu = i + 1 === parlak, vurgu1 = bu ? interpolate(f, [52, 62], [0, 1], kl) : 0;
        return <div key={i} style={{ padding: "8px 14px", borderRadius: 30, opacity: gir, transform: `scale(${0.7 + 0.3 * gir + 0.12 * vurgu1})`,
          border: `3px solid ${bu && vurgu1 > 0.5 ? vurgu() : "rgba(225,232,240,0.85)"}`, outline: `2px solid ${KONTUR}`,
          boxShadow: bu ? `0 0 ${18 * vurgu1}px ${vurgu()}` : undefined }}>
          <Sat t={a} boy={20} kalin />
        </div>;
      })}
    </div>
    <Alt t={parca[2]} op={A(60, 70, 0, 1)} />
  </Panel></Sar>);
};

/* 5. ODA TAVANI */
export const OdaTavani: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ad = (parca[0] || "").split(";").filter(Boolean); const deg = (parca[1] || "").split(";").map(Number);
  const tavan = Number(parca[2] || 60) / 100;
  const EN = 600, BOY = 270, p = konum(yer, w, h, EN, BOY);
  const H = 130, BW = 64, ARA = 130, X0 = 30;
  const ty = 10 + H * (1 - tavan);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="WHAT CAPS THE SOUND" />
    <svg width={EN - 40} height={H + 20} style={{ overflow: "visible" }}>
      {ad.map((a, i) => {
        const v = (deg[i] || 70) / 100, b = interpolate(f, [12 + i * 7, 34 + i * 7], [0, v], kl), x = X0 + i * ARA;
        const asti = b > tavan;
        return <g key={i}>
          <path d={`M ${x} ${10 + H} V ${10 + H * (1 - b)} H ${x + BW} V ${10 + H}`} fill={asti ? "rgba(185,192,205,0.55)" : "rgba(185,192,205,0.35)"}
            stroke={KONTUR} strokeWidth={3} />
          {[0.25, 0.5, 0.75].map(k => <line key={k} x1={x + 6} x2={x + BW - 6} y1={10 + H * (1 - k)} y2={10 + H * (1 - k)} stroke="rgba(0,0,0,0.35)" strokeWidth={1}
            opacity={b > k ? 1 : 0} />)}
        </g>;
      })}
      <KYol d={`M 10 ${ty} H ${EN - 60}`} renk={vurgu()} en={4} dash="14 10" parlak op={A(40, 50, 0, 1)} />
    </svg>
    <div style={{ position: "relative", height: 0 }}>
      <div style={{ position: "absolute", right: 30, top: -(H + 20) + ty - 30, opacity: A(44, 54, 0, 1) }}><Sat t="CODEC CEILING" boy={14} /></div>
    </div>
    <div style={{ display: "flex", paddingLeft: X0 - 30 }}>
      {ad.map((a, i) => <div key={i} style={{ width: ARA, textAlign: "center", marginLeft: i ? 0 : -2 }}><Sat t={a} boy={15} op={A(14 + i * 7, 22 + i * 7, 0, 1)} /></div>)}
    </div>
    <Alt t={parca[3]} op={A(60, 70, 0, 1)} />
  </Panel></Sar>);
};

export const BUDS_TIPLER = ["zincir", "paket", "servis", "bescodec", "odatavani"];

export const budsAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { zincir: Zincir, paket: Paket, servis: Servis, bescodec: BesCodec, odatavani: OdaTavani, ...BUDS2 };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME — bes animasyon arka arkaya (Root.tsx: BudsDeneme) */
import { AbsoluteFill, Img, staticFile } from "remotion";
import { temaAyarla } from "./tema";
export const BudsDeneme: React.FC = () => {
  temaAyarla("samsung");
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["zincir", ["LIST", "SOFTWARE", "SWITCH", "SOURCE", "4", "THREE OUT OF FOUR = ZERO OUT OF FOUR"]],
    ["paket", ["UHQ · 24-BIT / 96 kHz", "COMPRESSED", "A CODEC CARRIES WHAT IT'S HANDED"]],
    ["servis", ["NOT HI-RES", "SPOTIFY;YOUTUBE", "HI-RES TIERS", "TIDAL;AMAZON MUSIC", "WHAT YOU PLAY DECIDES"]],
    ["bescodec", ["SSC HIFI;SSC UHQ;AAC;SBC;LC3", "5", "LC3 = BLUETOOTH LE AUDIO"]],
    ["odatavani", ["WALK;GYM;PLANE;KITCHEN", "62;84;96;78", "58", "THE CEILING IS THE ROOM"]],
    ["gridugme", ["ULTRA HIGH QUALITY AUDIO", "GRAYED OUT · OR NOT THERE AT ALL", "NOT BROKEN, NOT HIDDEN"]],
    ["menutasindi", ["WEARABLE APP · ONE UI 7", "PHONE SETTINGS · ONE UI 8", "UHQ", "IT MOVED"]],
    ["adimlar", ["SETTINGS;BUDS4 PRO;SOUND QUALITY;ADVANCED", "TAPS DEEP", "UHQ ONLY SHOWS UP INSIDE"]],
    ["varsayilan", ["OUT OF THE BOX: OFF", "SWITCH IT ON YOURSELF", "SHIPS OFF BY DEFAULT"]],
    ["rozet", ["24 BIT", "96 kHz", "UHQ", "ULTRA HIGH QUALITY"]],
    ["budsliste", ["GALAXY S23 – S26;Z FOLD 5 · 6 · 7;Z FLIP 5 · 6 · 7;Z TRIFOLD;TAB S9 AND UP", "THE LIST", "tik", "ONE UI 6.1.1 OR LATER"]],
    ["budsliste", ["GALAXY A57;GALAXY A37;THE WHOLE A SERIES", "WHAT ISN'T IN IT", "carpi", "NO UPDATE BRINGS IT"]],
    ["kapilar", ["UHQ:S23+ · ONE UI 6.1.1;UWB CALLS:S23+ · SAME LINE;HEAD GESTURES:ONE UI 8.5 · S26", "SAME EARBUDS · THREE GATES", "THE BOX HAS ROOM FOR NONE"]],
    ["dipnot", ["* SUPPORTED DEVICES", "SPEC PAGE", "NOBODY READS A FOOTNOTE"]],
    ["ikicihaz", ["TAB S9", "FULL QUALITY", "YOUR PHONE", "NOT ON THE LIST", "TABLETS QUALIFY"]],
    ["surumcizgisi", ["4.0;5.0;6.0;6.1.1;7;8", "6.1.1", "ONE UI · THE LINE", "BELOW IT: NOTHING"]],
    ["taban", ["ANDROID 12+", "1.5 GB+ RAM", "THE FLOOR", "RULES OUT ALMOST NOTHING"]],
    ["ikisatir", ["24-BIT HI-FI:ONE UI 4.0+;UHQ:ONE UI 6.1.1+", "SAME PAGE · TWO ROWS APART", "WHICH ONE IS YOURS?"]],
    ["denklem", ["RIGHT PHONE;CURRENT SOFTWARE;SWITCH ON", "LIVE", "ALL THREE OR NOTHING"]],
    ["adimlar", ["UPDATE;RESTART;OPEN;TURN ON", "STEPS", "THE FIX COSTS NOTHING"]],
    ["uyarlamali", ["88", "512", "KBPS · SSC", "IT CLIMBS WHEN IT CAN"]],
    ["merdiven", ["IPHONE · AAC / SBC;ANY GALAXY · SSC;FLAGSHIP · UHQ", "2", "YOU ARE HERE", "NOT THE BOTTOM RUNG"]],
    ["hepacik", ["SSC · ALWAYS ON", "NOTHING TO SWITCH ON", "RUNNING SINCE YOU PAIRED THEM"]],
    ["ikiyollu", ["11 MM WOOFER", "+ TWEETER", "+20%", "THE SAME FOR EVERYONE"]],
    ["donusum", ["DEFECT?", "MENU", "NINE TIMES OUT OF TEN"]],
  ];
  const i = Math.min(L.length - 1, Math.floor(frame / 120)), b = i * 120;
  return <AbsoluteFill style={{ background: "#202630" }}>
    <Img src={staticFile("deneme_arka.png")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }} />
    {budsAnimasyon(L[i][0], "d", { x: 6, y: 18 }, L[i][1], b, 116)}
  </AbsoluteFill>;
};
