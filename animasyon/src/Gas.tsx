/**
 * GAS ANIMASYONLARI — 15_gasheizung_de (Premium Auslese). Plan: video/15_.../promptlar/ANIMASYON_PLANI.md
 * Blutdruck/Bad kabugu (Panel/Baslik/Buyuk "cizgi": arkasi bos, koyu kontur), surekli hareket.
 *
 *   gaskippen        soba ikonu yatar, alev soner, "KIPPSCHUTZ: AUS"        "UST YAZI|BUYUK YAZI"
 *   gasschutzschild  2-4 kalkan sirayla duser, her biri tik alir, sayac      "AD1|AD2|AD3|AD4"
 *   gasueberhitzung  termometre kirmiziya cikar, vana kapanir, alev soner   "ZU HEISS|GAS: AUS"
 *   gasflaeche       oda tabani kareleri; tek deger ya da uc sutun (* = vurgu)
 *                    "82 m²|MEHR ALS EINE WOHNUNG"   ya da   "82 m²|60–70 m²|42 m²*|DIE SICHERSTE"
 */
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sayiOku } from "./dil";
import { Alt, FONT, isilti, kademe, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel, Stil, StilCtx } from "./Rohr";

const sayi = (s: string | undefined, v = 0) => { const d = sayiOku(s ?? "").deger; return isNaN(d) ? v : d; };
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const KIRMIZI = "rgba(255,92,80,0.98)";
const ALEV = "rgba(120,190,255,0.98)";   // gaz alevi mavi
const SOLUK = "rgba(255,255,255,0.38)";
const TX = { fontFamily: "Archivo, Arial", fill: "#fff" } as const;
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number }> = ({ t, boy = 16, renk = "#fff", op = 1 }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: boy, letterSpacing: "0.1em",
    color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}</div>);

/* Soba ikonu: govde + izgara + alev. alev 0..1 */
const Soba: React.FC<{ alev: number; f: number; renk?: string }> = ({ alev, f, renk = "#fff" }) => (
  <g>
    <rect x={-46} y={-118} width={92} height={118} rx={10} fill="rgba(255,255,255,0.05)" stroke={renk} strokeWidth={2.6} />
    <rect x={-34} y={-104} width={68} height={46} rx={5} fill="none" stroke={renk} strokeWidth={1.6} opacity={0.8} />
    {[0, 1, 2].map(i => <line key={i} x1={-28} x2={28} y1={-92 + i * 12} y2={-92 + i * 12} stroke={renk} strokeWidth={1.2} opacity={0.6} />)}
    {/* alev: izgaranin onunde uc dil */}
    {alev > 0.02 && [-14, 0, 14].map((x, i) => {
      const t = 1 + 0.18 * Math.sin(f / 3 + i * 2);
      const H = 22 * alev * t;
      return <path key={i} d={`M ${x - 6} -60 Q ${x} ${-60 - H * 1.4} ${x + 6} -60 Z`} fill={ALEV} opacity={0.9 * alev}
        style={{ filter: parla(ALEV, 6) }} />;
    })}
    <rect x={-38} y={-8} width={76} height={8} rx={3} fill={renk} opacity={0.5} />
  </g>
);

/* 1. GASKIPPEN — soba yatar, alev soner, kilit yazisi */
export const GasKippen: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ust = parca[0] || "", buyuk = parca[1] || "KIPPSCHUTZ: AUS";
  const EN = 560, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const aci = A(14, 38, 0, 78);                  // derece, sag alt kose etrafinda
  const alev = A(30, 42, 1, 0);
  const kapali = A(40, 50, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={ust ? `${ust} · KIPPSCHUTZ` : "KIPPSCHUTZ"} />
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={220} height={170} style={{ overflow: "visible" }}>
        <line x1={0} x2={220} y1={150} y2={150} stroke="rgba(255,255,255,0.6)" strokeWidth={1.6} />
        <g transform={`translate(160 150) translate(-46 0) rotate(${-aci}) translate(46 0)`}>
          <Soba alev={alev} f={f} renk={kapali > 0.5 ? KIRMIZI : "#fff"} />
        </g>
        {/* donus oku */}
        <path d="M 170 30 A 80 80 0 0 0 70 50" fill="none" stroke={vurgu()} strokeWidth={2} strokeDasharray="5 4"
          opacity={A(8, 16, 0, 1) * (1 - kapali)} />
      </svg>
      <div style={{ opacity: kapali, transform: `translateY(${(1 - kapali) * 10}px)` }}>
        <Sat t="KIPPSCHUTZ" boy={18} op={0.8} />
        <Buyuk t={buyuk.replace(/^KIPPSCHUTZ:\s*/i, "") || buyuk} renk={KIRMIZI} boy={58} />
        <Alt t="FLAMME AUS · ZUFUHR ZU" />
      </div>
    </div>
  </Panel></Sar>);
};

/* 2. GASSCHUTZSCHILD — kalkanlar sirayla, sayac */
export const GasSchutzschild: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const adlar = parca.filter(x => x && x.trim() !== "-").slice(0, 4);
  const n = adlar.length || 1;
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const ARA = 12, gel = (i: number) => A(8 + i * ARA, 16 + i * ARA, 0, 1);
  const sayac = adlar.filter((_, i) => f >= 16 + i * ARA).length;
  const W = 120;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
      <Baslik t="SCHUTZFUNKTIONEN" />
      <div style={{ fontFamily: FONT, fontVariationSettings: "'wght' 800, 'wdth' 68", fontSize: 40, color: vurgu(), textShadow: isilti() }}>{sayac}</div>
    </div>
    <svg width={EN - 40} height={190} style={{ overflow: "visible" }}>
      {adlar.map((ad, i) => {
        const g = gel(i), x = i * (W + 14) + W / 2;
        const tik = A(14 + i * ARA, 20 + i * ARA, 0, 1);
        const nabiz = 0.6 + 0.4 * Math.sin(f / 7 + i);
        return <g key={i} opacity={g} transform={`translate(${x} ${30 - (1 - g) * 30})`}>
          <path d="M 0 0 L 42 14 L 38 64 Q 30 96 0 112 Q -30 96 -38 64 L -42 14 Z" fill="rgba(255,255,255,0.04)"
            stroke={vurgu()} strokeWidth={2.6} style={{ filter: parla(vurgu(), 3 + 4 * nabiz * tik) }} />
          <path d={`M -14 56 L -3 68 L 17 42`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={60} strokeDashoffset={60 * (1 - tik)} />
          <text x={0} y={140} textAnchor="middle" {...TX} fontSize={ad.length > 10 ? 13 : 15} fontWeight={700} letterSpacing="0.06em">{ad}</text>
        </g>;
      })}
    </svg>
    {n >= 4 && <Alt t="VIER STATT DREI" op={A(16 + n * ARA, 24 + n * ARA, 0, 1)} />}
  </Panel></Sar>);
};

/* 3. GASUEBERHITZUNG — termometre, vana, alev */
export const GasUeberhitzung: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ust = parca[0] || "ZU HEISS", buyuk = parca[1] || "GAS: AUS";
  const EN = 580, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const sev = A(6, 34, 0.15, 0.95);
  const sicak = A(22, 34, 0, 1);
  const vana = A(34, 42, 0, 90);
  const alev = A(36, 46, 1, 0);
  const yaz = A(42, 52, 0, 1);
  const renk = `rgba(255,${Math.round(190 - 100 * sicak)},${Math.round(90 - 10 * sicak)},0.98)`;
  const titre = sicak > 0.5 && f < 38 ? Math.sin(f * 2.2) * 1.5 : 0;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="ÜBERHITZUNGSSCHUTZ" />
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <svg width={235} height={170} style={{ overflow: "visible" }}>
        {/* termometre */}
        <g transform={`translate(${30 + titre} 10)`}>
          <rect x={-9} y={0} width={18} height={124} rx={9} fill="none" stroke="#fff" strokeWidth={2} />
          <circle cx={0} cy={138} r={15} fill={renk} style={{ filter: parla(renk, 6) }} />
          <rect x={-4} y={4 + 120 * (1 - sev)} width={8} height={120 * sev} rx={4} fill={renk} />
          {[0, 1, 2, 3].map(i => <line key={i} x1={11} x2={18} y1={20 + i * 28} y2={20 + i * 28} stroke="#fff" strokeWidth={1.2} opacity={0.6} />)}
        </g>
        {/* boru + vana */}
        <line x1={70} x2={160} y1={120} y2={120} stroke="#fff" strokeWidth={6} opacity={0.75} />
        <g transform="translate(115 120)">
          <circle r={14} fill="rgba(0,0,0,0.3)" stroke={vana > 45 ? KIRMIZI : "#fff"} strokeWidth={2.4} />
          <line x1={-12} x2={12} y1={0} y2={0} stroke={vana > 45 ? KIRMIZI : "#fff"} strokeWidth={4}
            transform={`rotate(${vana})`} strokeLinecap="round" />
        </g>
        {/* gaz akisi: kapaninca durur */}
        {Array.from({ length: 4 }, (_, i) => {
          const x = 70 + ((f * 3 + i * 22) % 90);
          return <circle key={i} cx={x} cy={120} r={3} fill={ALEV} opacity={(1 - vana / 90) * 0.9} />;
        })}
        <g transform="translate(200 150) scale(0.8)"><Soba alev={alev} f={f} /></g>
      </svg>
      <div>
        <Sat t={ust} boy={20} renk={renk} op={A(20, 28, 0, 1)} />
        <div style={{ opacity: yaz, transform: `translateY(${(1 - yaz) * 10}px)` }}>
          <Buyuk t={buyuk} renk={KIRMIZI} boy={44} />
        </div>
      </div>
    </div>
  </Panel></Sar>);
};

/* 4. GASFLAECHE — oda tabani; tek deger ya da uc sutun */
export const GasFlaeche: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const degerli = parca.filter(s => /\d/.test(s));
  const alt = parca.filter(s => s && !/\d/.test(s)).join(" · ");
  const EN = degerli.length > 1 ? 620 : 520, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const ust = (s: string) => { const m = s.replace(/–/g, "-").replace(/^[^:]*:/, "").match(/[\d.,]+/g) || ["0"]; return Math.max(...m.map(x => sayi(x, 0))); };
  const enBuyuk = Math.max(...degerli.map(ust), 1);
  const yildizVar = degerli.some(x => x.includes("*"));
  const KARE = 13, HUCRE = 15;   // 1 kare = ~2 m²
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="HEIZFLÄCHE" />
    <div style={{ display: "flex", alignItems: "flex-end", gap: 28 }}>
      {degerli.map((s, i) => {
        const yildiz = s.includes("*"), t = s.replace("*", "").trim();
        const m2 = ust(t), adet = Math.round(m2 / 2), sutun = Math.ceil(Math.sqrt(adet * 1.3));
        const gecikme = 6 + i * 10;
        const goster = Math.round(A(gecikme, gecikme + 22, 0, adet));
        const tek = degerli.length === 1 || !yildizVar, renk = yildiz || tek ? vurgu() : "rgba(255,255,255,0.8)";
        const solgun = !tek && !yildiz ? 0.55 : 1;
        const satir = Math.ceil(adet / sutun);
        const yH = Math.ceil((enBuyuk / 2) / Math.ceil(Math.sqrt((enBuyuk / 2) * 1.3))) * HUCRE;
        return <div key={i} style={{ opacity: A(gecikme - 4, gecikme + 4, 0, 1) * solgun }}>
          <svg width={sutun * HUCRE} height={yH} style={{ overflow: "visible", display: "block" }}>
            {Array.from({ length: goster }, (_, k) => {
              const cx = (k % sutun) * HUCRE, cy = yH - (Math.floor(k / sutun) + 1) * HUCRE;
              return <rect key={k} x={cx} y={cy} width={KARE} height={KARE} rx={2} fill={renk} opacity={0.35 + 0.5 * ((k * 7) % 10) / 10}
                style={yildiz ? { filter: parla(renk, 3) } : undefined} />;
            })}
            <rect x={-3} y={yH - satir * HUCRE - 3} width={sutun * HUCRE + 4} height={satir * HUCRE + 4} fill="none"
              stroke={renk} strokeWidth={yildiz || tek ? 2.4 : 1.4} strokeDasharray={yildiz || tek ? undefined : "4 3"}
              opacity={A(gecikme + 20, gecikme + 28, 0, 1)} />
          </svg>
          <div style={{ marginTop: 10 }}>
            {t.includes(":") && <Sat t={t.split(":")[0]} boy={14} op={0.8} />}
            <Buyuk t={t.includes(":") ? t.split(":").slice(1).join(":").trim() : t} renk={yildiz || tek ? vurgu() : undefined} boy={degerli.length === 1 ? 56 : 38} />
          </div>
        </div>;
      })}
    </div>
    <Alt t={alt} op={A(34, 44, 0, 1)} />
  </Panel></Sar>);
};

/* 5. GASBESTSELLER — rozet + aylik siparis sayaci, kutular yigilir */
export const GasBestseller: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const rozet = parca[0] || "NR. 1", satir = parca[1] || "";
  const m = satir.match(/[\d.]+/); const hedef = m ? sayi(m[0].replace(/\./g, ""), 1000) : 0;
  const kuyruk = m ? satir.slice((m.index ?? 0) + m[0].length) : satir;
  const n = Math.round(A(14, 46, 0, hedef));
  const yaz = n.toLocaleString("de-DE");
  const EN = 580, BOY = 280, p = konum(yer, w, h, EN, BOY);
  const don = A(4, 18, -90, 0), nabiz = 0.6 + 0.4 * Math.sin(f / 6);
  const kutu = Math.round(A(14, 46, 0, 12));
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="BESTSELLER · GASHEIZUNGEN" />
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={150} height={170} style={{ overflow: "visible" }}>
        <g transform={`translate(75 70) rotate(${don})`} opacity={A(4, 12, 0, 1)}>
          {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, r1 = 56, r2 = 66;
            return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={vurgu()} strokeWidth={3} />; })}
          <circle r={52} fill="rgba(255,255,255,0.04)" stroke={vurgu()} strokeWidth={2.6} style={{ filter: parla(vurgu(), 3 + 5 * nabiz) }} />
          <text y={12} textAnchor="middle" {...TX} fontSize={30} fontWeight={800}>{rozet}</text>
        </g>
        <path d="M 52 118 L 40 165 L 60 152 L 72 168 L 75 120 Z" fill={vurgu()} opacity={0.8 * A(10, 18, 0, 1)} />
        <path d="M 98 118 L 110 165 L 90 152 L 78 168 L 75 120 Z" fill={vurgu()} opacity={0.6 * A(10, 18, 0, 1)} />
      </svg>
      <div>
        {hedef > 0 && <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <Buyuk t={yaz + (satir.includes("+") && n >= hedef ? "+" : "")} renk={vurgu()} boy={56} />
        </div>}
        <Sat t={kuyruk.replace(/^\+/, "").trim()} boy={18} op={A(20, 28, 0, 1)} />
        <svg width={260} height={56} style={{ overflow: "visible", marginTop: 10 }}>
          {Array.from({ length: kutu }, (_, i) => { const x = (i % 6) * 40, y = 30 - Math.floor(i / 6) * 26;
            return <g key={i} transform={`translate(${x} ${y})`}><rect width={34} height={22} rx={2} fill="rgba(255,255,255,0.06)" stroke="#fff" strokeWidth={1.4} opacity={0.85} />
              <line x1={17} x2={17} y1={0} y2={22} stroke={vurgu()} strokeWidth={1.2} opacity={0.7} /></g>; })}
        </svg>
      </div>
    </div>
  </Panel></Sar>);
};

/* 6. GASFLASCHENUHR — tup boşalır, saat ilerler: "[ETIKET|]icerik|tuketim|sure"  sure "?" olabilir */
export const GasFlaschenuhr: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const P = /\d/.test(parca[0] || "") ? ["", ...parca] : parca;
  const etiket = P[0] || "", icerik = P[1] || "", tuk = P[2] || "", son = P[3] || "?";
  const kartus = /KARTUSCHE/i.test(etiket);
  const EN = 600, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const ilerle = A(12, 52, 0, 1);
  const soru = son.trim() === "?";
  const sev = 1 - ilerle * (soru ? 0.55 : 1);
  const akrep = ilerle * 330;
  const bitti = A(50, 58, 0, 1);
  const TW = kartus ? 46 : 80, TH = kartus ? 120 : 130;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={etiket ? `${etiket} · LAUFZEIT` : "LAUFZEIT PRO FLASCHE"} />
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width={300} height={170} style={{ overflow: "visible" }}>
        {/* tup */}
        <g transform={`translate(${60 - TW / 2} ${160 - TH})`}>
          <rect x={TW * 0.3} y={-14} width={TW * 0.4} height={14} rx={3} fill="none" stroke="#fff" strokeWidth={2} />
          <rect width={TW} height={TH} rx={kartus ? 8 : TW / 2.6} fill="rgba(255,255,255,0.04)" stroke="#fff" strokeWidth={2.4} />
          <clipPath id={`gt${bas}`}><rect width={TW} height={TH} rx={kartus ? 8 : TW / 2.6} /></clipPath>
          <rect clipPath={`url(#gt${bas})`} x={0} y={TH * (1 - sev)} width={TW} height={TH * sev} fill={ALEV} opacity={0.35} />
          <line clipPath={`url(#gt${bas})`} x1={0} x2={TW} y1={TH * (1 - sev)} y2={TH * (1 - sev)} stroke={ALEV} strokeWidth={2.4} style={{ filter: parla(ALEV, 5) }} />
          <text x={TW / 2} y={TH * 0.32} textAnchor="middle" {...TX} fontSize={kartus ? 13 : 17} fontWeight={800}>{icerik}</text>
        </g>
        {/* ok + tuketim */}
        <g opacity={A(6, 14, 0, 1)}>
          <line x1={118} x2={176} y1={92} y2={92} stroke={vurgu()} strokeWidth={2} strokeDasharray="5 4" strokeDashoffset={-f} />
          <path d="M 176 86 L 186 92 L 176 98 Z" fill={vurgu()} />
          <text x={150} y={80} textAnchor="middle" {...TX} fontSize={14} opacity={0.85}>{tuk}</text>
        </g>
        {/* saat */}
        <g transform="translate(240 92)">
          <circle r={46} fill="rgba(255,255,255,0.04)" stroke={soru ? "#fff" : vurgu()} strokeWidth={2.4} />
          {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={Math.sin(a) * 38} y1={-Math.cos(a) * 38} x2={Math.sin(a) * 44} y2={-Math.cos(a) * 44} stroke="#fff" strokeWidth={1.4} opacity={0.7} />; })}
          <path d={`M 0 0 L 0 -40 A 40 40 0 ${akrep > 180 ? 1 : 0} 1 ${Math.sin(akrep * Math.PI / 180) * 40} ${-Math.cos(akrep * Math.PI / 180) * 40} Z`}
            fill={soru ? "rgba(255,255,255,0.18)" : vurgu()} opacity={soru ? 1 : 0.28} />
          <line x1={0} y1={0} x2={Math.sin(akrep * Math.PI / 180) * 34} y2={-Math.cos(akrep * Math.PI / 180) * 34} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
          <circle r={4} fill="#fff" />
        </g>
      </svg>
      <div style={{ opacity: bitti, transform: `translateY(${(1 - bitti) * 10}px)` }}>
        <Sat t={soru ? "WIE LANGE?" : "REICHT FÜR"} boy={16} op={0.8} />
        <Buyuk t={son} renk={soru ? undefined : vurgu()} boy={son.length > 6 ? 40 : 54} />
        <Alt t={soru ? "KEINE ANGABE" : "AUF VOLLER STUFE"} />
      </div>
    </div>
  </Panel></Sar>);
};

/* 7. GASLUEFTEN — oda kesiti: soba atik gaz + su buhari uretir, oda dolar; pencere acilir, akis disari  "UST|BUYUK" */
export const GasLueften: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ust = parca[0] || "ABGASE + WASSERDAMPF", buyuk = parca[1] || "LÜFTEN";
  const EN = 600, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const ac = A(40, 52, 0, 1);              // pencere acilir
  const dolu = A(6, 40, 0, 1) * (1 - 0.75 * A(48, 90, 0, 1));
  const RW = 240, RH = 160;
  const N = 26;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={ust} />
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width={RW + 50} height={RH + 10} style={{ overflow: "visible" }}>
        {/* oda */}
        <path d={`M ${RW} 40 L ${RW} 0 L 0 0 L 0 ${RH} L ${RW} ${RH} L ${RW} 110`} fill="none" stroke="#fff" strokeWidth={2.4} />
        <rect x={0} y={0} width={RW} height={RH} fill={`rgba(170,190,210,${0.22 * dolu})`} />
        {/* pencere kanadi */}
        <line x1={RW} y1={40} x2={RW + 46 * Math.sin(ac * 1.1)} y2={40 + 70 * Math.cos(ac * 1.1)} stroke={vurgu()} strokeWidth={3} />
        <line x1={RW} y1={40} x2={RW} y2={110} stroke="#fff" strokeWidth={1} strokeDasharray="3 3" opacity={0.5 * (1 - ac)} />
        {/* soba */}
        <g transform={`translate(60 ${RH}) scale(0.55)`}><Soba alev={1} f={f} /></g>
        {/* parcaciklar: CO2 halkalari + su damlalari */}
        {Array.from({ length: N }, (_, i) => {
          const t = ((f * 1.4 + i * 37) % 120) / 120;
          const su = i % 2 === 0;
          let x = 60 + Math.sin(i * 1.7 + f / 14) * 30 + t * (40 + (i % 5) * 32);
          let y = RH - 70 - t * 120;
          if (y < 14) y = 14 + (i % 4) * 12;
          // pencere acikken saga, disari akis
          const cik2 = ac * Math.max(0, ((f - 44 + i * 2) % 60) / 60);
          x = x + cik2 * (RW + 40 - x); y = y + cik2 * (75 - y);
          const op = Math.min(1, A(4 + i, 12 + i, 0, 1)) * (0.4 + 0.6 * dolu);
          return su
            ? <path key={i} d={`M ${x} ${y - 6} Q ${x + 4} ${y} ${x} ${y + 3} Q ${x - 4} ${y} ${x} ${y - 6} Z`} fill={ALEV} opacity={op} />
            : <circle key={i} cx={x} cy={y} r={5} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={1.6} opacity={op} />;
        })}
        {/* disari ok */}
        <g opacity={ac}>
          <line x1={RW + 8} x2={RW + 44} y1={75} y2={75} stroke={vurgu()} strokeWidth={2.4} strokeDasharray="5 4" strokeDashoffset={-f} />
          <path d={`M ${RW + 44} 69 L ${RW + 54} 75 L ${RW + 44} 81 Z`} fill={vurgu()} />
        </g>
      </svg>
      <div style={{ opacity: A(44, 54, 0, 1), transform: `translateY(${(1 - A(44, 54, 0, 1)) * 10}px)` }}>
        <Buyuk t={buyuk} renk={vurgu()} boy={44} />
        <Alt t="FENSTER AUF" />
      </div>
    </div>
  </Panel></Sar>);
};

/* 8. GASKELLER — ev kesiti: gaz havadan agir, bodrumda yere coker ve birikir; bodrum carpilanir  "UST|BUYUK" */
export const GasKeller: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ust = parca[0] || "SCHWERER ALS LUFT", buyuk = parca[1] || "UNTER ERDGLEICHE: NEIN";
  const [bOn, bSon] = buyuk.includes(":") ? [buyuk.split(":")[0].trim(), buyuk.split(":").slice(1).join(":").trim()] : ["", buyuk];
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const G = 92;                       // zemin cizgisi
  const W2 = 220;
  const birik = A(10, 46, 0, 1);      // bodrum tabaninda gaz katmani
  const carpi = A(44, 52, 0, 1);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={ust} />
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <svg width={W2 + 30} height={190} style={{ overflow: "visible" }}>
        {/* toprak */}
        <rect x={-10} y={G} width={W2 + 40} height={96} fill="rgba(140,110,70,0.18)" />
        <line x1={-10} x2={W2 + 30} y1={G} y2={G} stroke="#fff" strokeWidth={2} />
        {/* ev: cati + zemin kat */}
        <path d={`M 20 ${G} L 20 30 L ${W2 / 2 + 10} 0 L ${W2} 30 L ${W2} ${G}`} fill="none" stroke="#fff" strokeWidth={2.2} />
        <line x1={20} x2={W2} y1={30} y2={30} stroke="#fff" strokeWidth={1.2} opacity={0.5} />
        <text x={W2 / 2 + 10} y={G - 14} textAnchor="middle" {...TX} fontSize={12} opacity={0.75}>EG</text>
        {/* bodrum */}
        <rect x={20} y={G} width={W2 - 20} height={80} fill="none" stroke={carpi > 0.5 ? KIRMIZI : "#fff"} strokeWidth={2.2} />
        <text x={W2 / 2 + 10} y={G + 20} textAnchor="middle" {...TX} fontSize={12} opacity={0.75}>KELLER</text>
        {/* tup */}
        <g transform={`translate(60 ${G + 80})`}>
          <rect x={-12} y={-40} width={24} height={40} rx={9} fill="rgba(255,255,255,0.08)" stroke="#fff" strokeWidth={1.6} />
          <rect x={-5} y={-46} width={10} height={6} fill="none" stroke="#fff" strokeWidth={1.4} />
        </g>
        {/* gaz parcaciklari: yukari degil asagi coker */}
        {Array.from({ length: 22 }, (_, i) => {
          const t = ((f * 1.2 + i * 23) % 70) / 70;
          const x = 60 + (i % 2 ? 1 : -1) * t * (20 + (i % 6) * 22) + Math.sin(f / 9 + i) * 3;
          const y = G + 34 + t * (40 - (i % 3) * 3);
          return <circle key={i} cx={Math.min(W2 - 6, Math.max(26, x))} cy={y} r={3} fill={ALEV} opacity={0.85 * A(6 + i, 12 + i, 0, 1)} />;
        })}
        <rect x={22} y={G + 78 - 22 * birik} width={W2 - 24} height={22 * birik} fill={ALEV} opacity={0.28} />
        {/* asagi ok */}
        <g opacity={A(8, 16, 0, 1) * (1 - carpi)}>
          <line x1={W2 + 16} x2={W2 + 16} y1={G + 10} y2={G + 64} stroke={vurgu()} strokeWidth={2.2} strokeDasharray="5 4" strokeDashoffset={f} />
          <path d={`M ${W2 + 10} ${G + 64} L ${W2 + 16} ${G + 74} L ${W2 + 22} ${G + 64} Z`} fill={vurgu()} />
        </g>
        {/* carpi */}
        <g opacity={carpi} stroke={KIRMIZI} strokeWidth={5} strokeLinecap="round" style={{ filter: parla(KIRMIZI, 5) }}>
          <line x1={W2 / 2 - 20} y1={G + 22} x2={W2 / 2 + 40} y2={G + 70} />
          <line x1={W2 / 2 + 40} y1={G + 22} x2={W2 / 2 - 20} y2={G + 70} />
        </g>
      </svg>
      <div style={{ opacity: carpi, transform: `translateY(${(1 - carpi) * 10}px)` }}>
        {bOn && <Sat t={bOn} boy={16} op={0.85} />}
        <Buyuk t={bSon} renk={KIRMIZI} boy={56} />
        <Alt t="KEIN KELLER" />
      </div>
    </div>
  </Panel></Sar>);
};

/* 9. GASSAUERSTOFF — oda kesiti: O2 gostergesi 21 % -> esige iner, esikte alev kesilir  "UST|DURUM|BUYUK" */
export const GasSauerstoff: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ust = parca[0] || "O2 IM RAUM", durum = parca[1] || "SINKT", buyuk = parca[2] || "ODS: AUS";
  const [bOn, bSon] = buyuk.includes(":") ? [buyuk.split(":")[0].trim(), buyuk.split(":").slice(1).join(":").trim()] : ["", buyuk];
  const EN = 600, BOY = 300, p = konum(yer, w, h, EN, BOY);
  const ESIK = 18.5;
  const dus = A(8, 44, 0, 1);
  const o2 = 21 - (21 - ESIK) * dus;
  const kes = A(44, 50, 0, 1);              // alev kesilir
  const GH = 170, GW = 34;                   // gosterge
  const yuz = (v: number) => GH - ((v - 15) / (21.5 - 15)) * GH;
  const RW = 190, RH = 150;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={ust} />
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={GW + 74} height={GH + 10} style={{ overflow: "visible" }}>
        <rect x={0} y={0} width={GW} height={GH} rx={8} fill="rgba(255,255,255,0.06)" stroke="#fff" strokeWidth={2} />
        <rect x={4} y={yuz(o2)} width={GW - 8} height={GH - 4 - yuz(o2)} rx={5} fill={kes > 0.5 ? KIRMIZI : ALEV} opacity={0.8} />
        <line x1={-6} x2={GW + 6} y1={yuz(ESIK)} y2={yuz(ESIK)} stroke={KIRMIZI} strokeWidth={2.4} strokeDasharray="5 3" />
        <text x={GW + 10} y={yuz(ESIK) + 4} {...TX} fontSize={11} fill={KIRMIZI}>GRENZE</text>
        <text x={GW + 10} y={Math.min(yuz(o2) + 4, yuz(ESIK) - 10)} {...TX} fontSize={20} fontWeight={800}>{o2.toFixed(1).replace(".", ",")} %</text>
        <text x={GW / 2} y={GH + 2 + 16} textAnchor="middle" {...TX} fontSize={12} opacity={0.8}>O₂</text>
      </svg>
      <svg width={RW} height={RH + 6} style={{ overflow: "visible" }}>
        <rect x={0} y={0} width={RW} height={RH} fill={`rgba(120,190,255,${0.14 * (1 - dus)})`} stroke="#fff" strokeWidth={2.2} />
        {/* kapali pencere */}
        <rect x={RW - 46} y={24} width={32} height={46} fill="none" stroke="#fff" strokeWidth={1.4} opacity={0.6} />
        <line x1={RW - 30} x2={RW - 30} y1={24} y2={70} stroke="#fff" strokeWidth={1} opacity={0.5} />
        {/* O2 molekulleri azalir */}
        {Array.from({ length: 18 }, (_, i) => {
          const gor = i / 18 < 1 - 0.6 * dus;
          const x = 18 + ((i * 47) % (RW - 70)) + Math.sin(f / 12 + i) * 6;
          const y = 16 + ((i * 29) % (RH - 70)) + Math.cos(f / 15 + i) * 5;
          return <text key={i} x={x} y={y} {...TX} fontSize={11} opacity={gor ? 0.75 : 0.08}>O₂</text>;
        })}
        <g transform={`translate(70 ${RH}) scale(0.5)`}><Soba alev={1 - kes} f={f} /></g>
        {/* kesildi isareti */}
        <g opacity={kes} transform={`translate(120 ${RH - 48})`}>
          <circle r={16} fill="none" stroke={KIRMIZI} strokeWidth={3} style={{ filter: parla(KIRMIZI, 5) }} />
          <line x1={-11} y1={11} x2={11} y2={-11} stroke={KIRMIZI} strokeWidth={3} />
        </g>
      </svg>
      <div>
        <div style={{ opacity: A(10, 20, 0, 1) * (1 - kes) }}><Sat t={durum} boy={18} renk={ALEV} /></div>
        <div style={{ opacity: kes, transform: `translateY(${(1 - kes) * 10}px)`, marginTop: -22 }}>
          {bOn && <Sat t={bOn} boy={16} op={0.85} />}
          <Buyuk t={bSon} renk={KIRMIZI} boy={50} />
          <Alt t="GERÄT SCHALTET AB" />
        </div>
      </div>
    </div>
  </Panel></Sar>);
};

/* 10. GASRAUMCHECK — 5 maddelik oda kontrol listesi, maddeler sirayla tik alir  "M1|M2|M3|M4|M5" */
export const GasRaumcheck: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const M = parca.filter(x => x && x.trim() && x.trim() !== "-").slice(0, 5);
  const EN = 520, BOY = 90 + M.length * 50, p = konum(yer, w, h, EN, BOY);
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t="RAUM-CHECK" />
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {M.map((m, i) => {
        const g = A(8 + i * 12, 16 + i * 12, 0, 1);
        const t = A(14 + i * 12, 22 + i * 12, 0, 1);
        return (<div key={i} style={{ display: "flex", alignItems: "center", gap: 14, opacity: g, transform: `translateX(${(1 - g) * -18}px)` }}>
          <svg width={36} height={36} style={{ overflow: "visible" }}>
            <rect x={2} y={2} width={32} height={32} rx={6} fill="rgba(255,255,255,0.06)" stroke={t > 0.5 ? vurgu() : "#fff"} strokeWidth={2.4} />
            <path d="M 9 19 L 16 26 L 28 10" fill="none" stroke={vurgu()} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={30} strokeDashoffset={30 * (1 - t)} style={{ filter: parla(vurgu(), 5) }} />
          </svg>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 0.5 }}>
            <span style={{ color: vurgu(), marginRight: 10 }}>{i + 1}.</span>{m}</span>
        </div>);
      })}
    </div>
  </Panel></Sar>);
};

/* 11. GASRAUMWUERFEL — oda kupu: kenarlar cizilir (L, B, H), hacim sayar -> esik  "FORMUL|SONUC" */
export const GasRaumwuerfel: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const formul = parca[0] || "LÄNGE × BREITE × HÖHE", sonuc = parca[1] || "ÜBER 15 m³";
  const hedef = Number(((sonuc.match(/\d+(?:[.,]\d+)?/) || ["15"])[0]).replace(",", ".")) || 15;
  const EN = 600, BOY = 290, p = konum(yer, w, h, EN, BOY);
  const L = A(6, 18, 0, 1), B = A(16, 28, 0, 1), H = A(26, 38, 0, 1), dol = A(36, 52, 0, 1);
  const v = hedef * dol;
  // izometrik kup: on alt sol (40,170)
  const ox = 30, oy = 160, lx = 150, bx = 70, by = -40, hh = 100;
  const P = (a: number, b: number, c: number) => `${ox + a * lx + b * bx},${oy + b * by - c * hh}`;
  const kenar = (a: string, b: string, t: number, renk = "#fff") => {
    const [x1, y1] = a.split(",").map(Number), [x2, y2] = b.split(",").map(Number);
    return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke={renk} strokeWidth={2.6} strokeLinecap="round" />;
  };
  const yaz = (x: number, y: number, t: string, op: number) => <text x={x} y={y} textAnchor="middle" {...TX} fontSize={16} fontWeight={800} fill={vurgu()} opacity={op}>{t}</text>;
  return (<Sar cik={cik}><Panel en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
    <Baslik t={formul} />
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={260} height={196} style={{ overflow: "visible" }}>
        <polygon points={`${P(0,0,0)} ${P(1,0,0)} ${P(1,1,0)} ${P(0,1,0)}`} fill={ALEV} opacity={0.12 + 0.18 * dol} />
        <polygon points={`${P(0,0,0)} ${P(1,0,0)} ${P(1,0,dol)} ${P(0,0,dol)}`} fill={ALEV} opacity={0.22 * dol} />
        <polygon points={`${P(1,0,0)} ${P(1,1,0)} ${P(1,1,dol)} ${P(1,0,dol)}`} fill={ALEV} opacity={0.15 * dol} />
        {kenar(P(0,0,0), P(1,0,0), L, vurgu())}
        {kenar(P(1,0,0), P(1,1,0), B, vurgu())}
        {kenar(P(0,0,0), P(0,0,1), H, vurgu())}
        <g opacity={H}>
          {kenar(P(1,0,0), P(1,0,1), 1)}{kenar(P(1,1,0), P(1,1,1), 1)}
          {kenar(P(0,0,1), P(1,0,1), 1)}{kenar(P(1,0,1), P(1,1,1), 1)}{kenar(P(0,0,1), P(0,1,1), 1)}{kenar(P(0,1,1), P(1,1,1), 1)}
          <g opacity={0.45}>{kenar(P(0,0,0), P(0,1,0), 1)}{kenar(P(0,1,0), P(1,1,0), 1)}{kenar(P(0,1,0), P(0,1,1), 1)}</g>
        </g>
        {yaz(ox + lx / 2, oy + 22, "L", L)}
        {yaz(ox + lx + bx / 2 + 16, oy + by / 2 + 10, "B", B)}
        {yaz(ox - 16, oy - hh / 2, "H", H)}
      </svg>
      <div>
        <div style={{ opacity: A(36, 44, 0, 1) }}><Sat t="RAUMVOLUMEN" boy={16} op={0.85} /></div>
        <div style={{ opacity: A(36, 44, 0, 1) }}>
          <Buyuk t={`${Math.round(v)} m³`} renk={dol >= 1 ? vurgu() : "#fff"} boy={56} />
        </div>
        <div style={{ opacity: A(52, 60, 0, 1) }}><Alt t={sonuc} /></div>
      </div>
    </div>
  </Panel></Sar>);
};

export const GAS_TURLER = ["gaskippen", "gasschutzschild", "gasueberhitzung", "gasflaeche", "gasbestseller", "gasflaschenuhr", "gaslueften", "gaskeller", "gassauerstoff", "gasraumcheck", "gasraumwuerfel"];

export const gasAnimasyon = (tip: string, key: string, yer: { x: number; y: number }, parca: string[],
  bas: number, sure: number, zorStil?: Stil): React.ReactElement | null => {
  const M: Record<string, React.FC<Ozellik>> = { gaskippen: GasKippen, gasschutzschild: GasSchutzschild,
    gasueberhitzung: GasUeberhitzung, gasflaeche: GasFlaeche,
    gasbestseller: GasBestseller, gasflaschenuhr: GasFlaschenuhr, gaslueften: GasLueften, gaskeller: GasKeller, gassauerstoff: GasSauerstoff, gasraumcheck: GasRaumcheck, gasraumwuerfel: GasRaumwuerfel };
  const C = M[tip];
  return C ? <StilCtx.Provider key={key} value={{ stil: zorStil ?? "cizgi", bas }}><C yer={yer} parca={parca} bas={bas} sure={sure} /></StilCtx.Provider> : null;
};

/* DENEME */
import { AbsoluteFill, Img, staticFile } from "remotion";
export const GasDeneme: React.FC = () => {
  const frame = useCurrentFrame();
  const L: [string, string[]][] = [
    ["gaskippen", ["GESTREIFT", "KIPPSCHUTZ: AUS"]],
    ["gasschutzschild", ["ODS", "ZÜNDSICHERUNG", "KIPPSCHUTZ", "ÜBERHITZUNG"]],
    ["gasueberhitzung", ["ZU HEISS", "GAS: AUS"]],
    ["gasflaeche", ["82 m²", "60–70 m²", "42 m²*", "DIE SICHERSTE"]],
    ["gasflaeche", ["TEXT: 82 m²", "TABELLE: 60–70 m²"]],
    ["gaskeller", ["SCHWERER ALS LUFT", "UNTER ERDGLEICHE: NEIN"]],
    ["gassauerstoff", ["O2 IM RAUM", "SINKT", "ODS: AUS"]],
    ["gasraumcheck", ["ÜBER 15 m³", "FENSTER ODER TÜR", "MAX. 2 FLASCHEN", "KEIN KELLER", "LÜFTEN"]],
    ["gasraumwuerfel", ["LÄNGE × BREITE × HÖHE", "ÜBER 15 m³"]],
    ["gaslueften", ["ABGASE + WASSERDAMPF", "LÜFTEN"]],
    ["gasbestseller", ["NR. 1", "1.000+ IM MONAT"]],
    ["gasflaschenuhr", ["11 kg", "300 g/h", "36 h"]],
    ["gasflaschenuhr", ["KARTUSCHE", "227 g", "124 g/h", "?"]],
  ];
  const S = 125, i = Math.floor(frame / S) % L.length, bas = Math.floor(frame / S) * S;
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <Img src={staticFile("arkaB.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    {gasAnimasyon(L[i][0], "d", { x: 4, y: 16 }, L[i][1], bas, S)}
  </AbsoluteFill>);
};
