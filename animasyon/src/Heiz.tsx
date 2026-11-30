/**
 * HEIZJACKEN ANIMASYONLARI — 04_heizjacke_de icin, videonun konusunu
 * KENDISI ciziyor (isaret etmiyor). Kural: "her videoya uygun
 * animasyon" (skill: Her videoya ozel animasyon).
 *
 *   akku     AkkuDisplay  — dort cubuklu batarya ekrani dolar, sonra
 *                           bir cubuk boşalır: "kalan sarji gosterir"
 *   laufzeit LaufzeitUhr  — NIEDRIG / MITTEL / HOCH uc sure cubugu;
 *                           saat sayarak gelir, bilinmeyen "?"
 *   thermo   Thermometer  — termometre kademe kademe dolar
 *   zonen    ZonenKarte   — mont silueti, isitma bolgeleri sirayla yanar;
 *                           kollar var/yok
 *   mah      MahFalle     — "mAh × V = ?" denklemi; ayni mAh farkli volt
 *
 * Stil Cagri ailesiyle ayni: Archivo sikistirilmis, tablo rakami,
 * tek vurgu rengi (amber), kademeli giris, golge; arkada yumusak koyu
 * zemin (okunurluk). Panel genisligi <= 520 px: kadrajdan TASMAZ.
 *
 * plan.json vurgu satiri: "<tip> x,y | <alanlar|...>"
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sayiOku, sayiYaz } from "./dil";
import { tema } from "./tema";

const SIKI = "'wght' 800, 'wdth' 68";
const ORTA = "'wght' 500, 'wdth' 88";
const ALT = "'wght' 600, 'wdth' 72";
const FONT = "Archivo, Arial, sans-serif";
const E = Easing.bezier(0.16, 1, 0.3, 1);
// amberRenk() artik temadan (tema.ts): Vital yesil, digerleri amber.
const amberRenk = () => tema().amber;
const yaziRenk = () => (tema().yazi ?? tema().amber);
const SICAK = "rgba(255,120,40,0.98)";
const SOLUK = "rgba(255,255,255,0.32)";
const golge = "0 2px 10px rgba(0,0,0,0.9)";

type Nokta = { x: number; y: number };

const kademe = (frame: number, bas: number, sure: number) => {
  const f = frame - bas;
  const A = (p: number, q: number, c: number, d: number) =>
    interpolate(f, [p, q], [c, d],
      { easing: E, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cik = f > sure - 8
    ? interpolate(f, [sure - 8, sure], [1, 0], { extrapolateRight: "clamp" })
    : 1;
  return { f, A, cik };
};

/** Butun paneller bu katla buyutulur (ilk ornekte 15 px etiketler
 *  telefonda okunmuyordu). Olculer olcek ONCESI yazilir. */
const OLCEK = 1.45;
/** Sol ustteki kanal rozeti bu kutuda: panel oraya girmez. */
const ROZET = { en: 180, boy: 150 };

/** Panelin sol ustu; olcekli boyuta gore kadraja sigdirilir. */
const konum = (yer: Nokta, w: number, h: number, en: number, boy: number) => {
  const E2 = en * OLCEK, B2 = boy * OLCEK;
  const left = Math.min(Math.max((yer.x / 100) * w, 40), w - E2 - 40);
  let top = Math.min(Math.max((yer.y / 100) * h, 40), h - B2 - 40);
  if (left < ROZET.en && top < ROZET.boy) top = ROZET.boy + 10;
  return { left, top };
};

const Zemin: React.FC<{ en: number; boy: number; op: number; children: React.ReactNode;
  left: number; top: number }> = ({ en, boy, op, children, left, top }) => (
  <div style={{
    position: "absolute", left, top, width: en, height: boy,
    transform: `scale(${OLCEK})`, transformOrigin: "top left",
    background: "linear-gradient(135deg, rgba(8,10,14,0.84), rgba(8,10,14,0.66))",
    borderLeft: `3px solid ${amberRenk()}`, opacity: op, padding: "18px 22px",
    boxSizing: "border-box",
  }}>{children}</div>
);

const Baslik: React.FC<{ t: string; renk?: string }> = ({ t, renk = yaziRenk() }) => (
  <div style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: 15,
    letterSpacing: "0.22em", color: renk, textShadow: golge, marginBottom: 12 }}>{t}</div>
);

/* ---------------- 1. AKKU-DISPLAY ----------------
   metin: "<dolu cubuk 1-4>|<baslik>|<alt yazi>"
   ornek: "4|RESTANZEIGE|NUR BRIMEKEY"                          */
export const AkkuDisplay: React.FC<{ yer: Nokta; parca: string[]; bas: number; sure: number }> =
  ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const dolu = Math.min(4, Math.max(1, Number(parca[0]) || 4));
  const EN = 420, BOY = 210;
  const p = konum(yer, w, h, EN, BOY);
  const gir = A(0, 10, 0, 1);
  // Cubuklar sirayla dolar, sonra en ustteki yavasca solar (bosalma)
  const bosalma = interpolate(f, [fps * 2.4, fps * 3.6], [1, 0.25],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <Zemin en={EN} boy={BOY} op={gir} left={p.left} top={p.top}>
        <Baslik t={parca[1] || "RESTANZEIGE"} />
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width={200} height={96} viewBox="0 0 200 96">
            <rect x={3} y={3} width={176} height={90} rx={12} fill="rgba(0,0,0,0.5)"
                  stroke="rgba(255,255,255,0.85)" strokeWidth={4} />
            <rect x={182} y={30} width={14} height={36} rx={4} fill="rgba(255,255,255,0.85)" />
            {[0, 1, 2, 3].map(i => {
              const yan = A(6 + i * 6, 14 + i * 6, 0, 1) * (i < dolu ? 1 : 0.12);
              const op = i === dolu - 1 ? yan * bosalma : yan;
              return <rect key={i} x={14 + i * 41} y={14} width={34} height={68} rx={5}
                           fill={i === 0 && dolu === 1 ? "rgba(255,110,110,0.98)" : amberRenk()}
                           opacity={op} />;
            })}
          </svg>
          <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 52,
            color: "rgba(255,255,255,0.98)", textShadow: golge, lineHeight: 1 }}>
            {Math.round([0, 1, 2, 3].reduce((top, i) => {
              const yan = A(6 + i * 6, 14 + i * 6, 0, 1) * (i < dolu ? 1 : 0);
              return top + 25 * (i === dolu - 1 ? yan * (0.44 + 0.56 * bosalma) : yan);
            }, 0))}%
          </div>
        </div>
        {parca[2] && <div style={{ fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 18,
          letterSpacing: "0.1em", color: "rgba(255,255,255,0.8)", textShadow: golge,
          marginTop: 12, opacity: A(20, 30, 0, 1) }}>{parca[2]}</div>}
      </Zemin>
    </AbsoluteFill>
  );
};

/* ---------------- 2. LAUFZEIT-UHR ----------------
   metin: "<niedrig>|<mittel>|<hoch>|<baslik>"   bilinmeyen = ?
   ornek: "10|6|3|LAUFZEIT"  ·  "8|?|?|NUR „BIS ZU“"            */
export const LaufzeitUhr: React.FC<{ yer: Nokta; parca: string[]; bas: number; sure: number }> =
  ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const adlar = ["NIEDRIG", "MITTEL", "HOCH"];
  const deg = [0, 1, 2].map(i => (parca[i] ?? "?").trim());
  const sayilar = deg.map(d => (d === "?" ? null : sayiOku(d).deger));
  const enCok = Math.max(10, ...sayilar.map(s => s ?? 0));
  const EN = 430, BOY = 236;
  const p = konum(yer, w, h, EN, BOY);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <Zemin en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
        <Baslik t={parca[3] || "LAUFZEIT PRO STUFE"} />
        {adlar.map((ad, i) => {
          const s = sayilar[i];
          const g = s == null ? 0 : A(6 + i * 6, 26 + i * 6, 0, s / enCok);
          const say = s == null ? null : Math.round(A(6 + i * 6, 26 + i * 6, 0, s));
          const bilinmez = s == null;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14,
              marginBottom: 12, opacity: A(i * 5, 8 + i * 5, 0, 1) }}>
              <div style={{ width: 92, fontFamily: FONT, fontVariationSettings: ALT,
                fontSize: 15, letterSpacing: "0.16em", textShadow: golge,
                color: i === 2 ? yaziRenk() : "rgba(255,255,255,0.7)" }}>{ad}</div>
              <div style={{ width: 190, height: 16, background: "rgba(0,0,0,0.55)",
                border: `1px ${bilinmez ? "dashed" : "solid"} rgba(255,255,255,0.3)` }}>
                <div style={{ width: `${g * 100}%`, height: "100%",
                  background: i === 2 ? amberRenk() : "rgba(255,255,255,0.55)" }} />
              </div>
              <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 32,
                fontVariantNumeric: "tabular-nums", textShadow: golge,
                color: bilinmez ? "rgba(255,110,110,0.98)" : "rgba(255,255,255,0.98)" }}>
                {bilinmez ? "?" : say}<span style={{ fontVariationSettings: ORTA, fontSize: 15,
                  marginLeft: 5, color: SOLUK }}>{bilinmez ? "" : "STD."}</span>
              </div>
            </div>
          );
        })}
      </Zemin>
    </AbsoluteFill>
  );
};

/* ---------------- 3. THERMOMETER ----------------
   metin: "<stufe1>|<stufe2>|<stufe3>|<baslik>"  (°C)
   ornek: "45|55|65|HÖCHSTE STUFE"                               */
export const Thermometer: React.FC<{ yer: Nokta; parca: string[]; bas: number; sure: number }> =
  ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const st = [0, 1, 2].map(i => sayiOku(parca[i]).deger || 0);
  const MIN = 30, MAX = 70;
  const EN = 330, BOY = 300;
  const p = konum(yer, w, h, EN, BOY);
  // Uc kademe sirayla: her biri 0,7 sn
  const adim = (i: number) => A(8 + i * fps * 0.7, 8 + i * fps * 0.7 + 12, 0, 1);
  const seviye = st[0] + (st[1] - st[0]) * adim(1) + (st[2] - st[1]) * adim(2);
  const g0 = A(4, 16, 0, 1);
  const deger = MIN + (seviye - MIN) * g0;
  const oran = (deger - MIN) / (MAX - MIN);
  const TUP_Y = 20, TUP_B = 200;
  const doluY = TUP_Y + TUP_B * (1 - oran);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <Zemin en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
        <Baslik t={parca[3] || "TEMPERATUR"} />
        <div style={{ display: "flex", alignItems: "flex-start", gap: 20 }}>
          <svg width={80} height={250} viewBox="0 0 80 250">
            <rect x={28} y={TUP_Y - 6} width={24} height={TUP_B + 12} rx={12}
                  fill="rgba(0,0,0,0.5)" stroke="rgba(255,255,255,0.8)" strokeWidth={3} />
            <rect x={33} y={doluY} width={14} height={TUP_Y + TUP_B - doluY + 8} rx={7} fill={SICAK} />
            <circle cx={40} cy={232} r={16} fill={SICAK} stroke="rgba(255,255,255,0.8)" strokeWidth={3} />
            {st.map((t, i) => {
              const y = TUP_Y + TUP_B * (1 - (t - MIN) / (MAX - MIN));
              return <line key={i} x1={56} x2={72} y1={y} y2={y}
                           stroke={amberRenk()} strokeWidth={3} opacity={adim(i)} />;
            })}
          </svg>
          <div>
            <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 64,
              color: "rgba(255,255,255,0.98)", textShadow: golge, lineHeight: 1 }}>
              {Math.round(deger)}<span style={{ fontSize: 30, color: yaziRenk() }}>°C</span>
            </div>
            {st.map((t, i) => (
              <div key={i} style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: 17,
                letterSpacing: "0.14em", marginTop: i ? 6 : 16, textShadow: golge,
                color: i === 2 ? yaziRenk() : "rgba(255,255,255,0.75)", opacity: adim(i) }}>
                STUFE {i + 1} · {t} °C
              </div>
            ))}
          </div>
        </div>
      </Zemin>
    </AbsoluteFill>
  );
};

/* ---------------- 4. ZONEN-KARTE ----------------
   metin: "<adet>|<arme: ja/nein>|<baslik>"
   ornek: "5|nein|5 ZONEN" · "15|ja|15 ZONEN INKL. ARME"
   Bolgeler govde ve (varsa) kollara esit dagitilir, sirayla yanar. */
export const ZonenKarte: React.FC<{ yer: Nokta; parca: string[]; bas: number; sure: number }> =
  ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const adet = Math.max(1, Math.min(16, Number(parca[0]) || 5));
  const arme = /^(ja|yes|evet)/i.test(parca[1] ?? "");
  const EN = 420, BOY = 330;
  const p = konum(yer, w, h, EN, BOY);
  // Govde bolge yerleri (siluet koordinatlari, 200x220 kutu)
  const govde: [number, number][] = [
    [100, 40], [78, 92], [122, 92], [100, 120], [78, 150], [122, 150],
    [100, 66], [78, 178], [122, 178], [100, 178],
  ];
  const kol: [number, number][] = [[42, 92], [158, 92], [32, 140], [168, 140], [26, 182], [174, 182]];
  const kolAdet = arme ? Math.min(kol.length, Math.max(2, Math.round(adet * 0.33))) : 0;
  const govAdet = Math.min(govde.length, adet - kolAdet);
  const yerler = [...govde.slice(0, govAdet), ...kol.slice(0, kolAdet)];
  const n = Math.min(adet, yerler.length);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <Zemin en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
        <Baslik t={parca[2] || `${adet} ZONEN`} />
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <svg width={220} height={240} viewBox="0 0 200 220">
            <defs>
              <radialGradient id="zone" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255,200,90,1)" />
                <stop offset="60%" stopColor="rgba(255,120,40,0.85)" />
                <stop offset="100%" stopColor="rgba(255,90,20,0)" />
              </radialGradient>
            </defs>
            {/* Mont silueti: govde + kollar + yaka */}
            <path d="M70 18 L100 30 L130 18 L160 30 L190 200 L162 206 L150 110 L150 214 L50 214 L50 110 L38 206 L10 200 L40 30 Z"
                  fill="rgba(20,24,30,0.85)" stroke="rgba(255,255,255,0.75)" strokeWidth={2.5}
                  strokeLinejoin="round" />
            <line x1={100} y1={30} x2={100} y2={214} stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} />
            {yerler.slice(0, n).map(([x, y], i) => {
              const g = A(10 + i * 4, 18 + i * 4, 0, 1);
              return <circle key={i} cx={x} cy={y} r={15 * (0.7 + 0.3 * g)} fill="url(#zone)" opacity={g} />;
            })}
            {!arme && <g opacity={A(10 + n * 4, 18 + n * 4, 0, 1)}>
              <line x1={22} y1={110} x2={52} y2={150} stroke="rgba(255,110,110,0.95)" strokeWidth={4} />
              <line x1={52} y1={110} x2={22} y2={150} stroke="rgba(255,110,110,0.95)" strokeWidth={4} />
              <line x1={148} y1={110} x2={178} y2={150} stroke="rgba(255,110,110,0.95)" strokeWidth={4} />
              <line x1={178} y1={110} x2={148} y2={150} stroke="rgba(255,110,110,0.95)" strokeWidth={4} />
            </g>}
          </svg>
          <div>
            <div style={{ fontFamily: FONT, fontVariationSettings: SIKI, fontSize: 72,
              color: "rgba(255,255,255,0.98)", textShadow: golge, lineHeight: 1 }}>
              {Math.min(n, Math.floor(A(10, 10 + n * 4 + 8, 0, n + 0.99)))}
            </div>
            <div style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: 17,
              letterSpacing: "0.18em", color: yaziRenk(), textShadow: golge }}>ZONEN</div>
            <div style={{ fontFamily: FONT, fontVariationSettings: ALT, fontSize: 15,
              letterSpacing: "0.14em", marginTop: 10, textShadow: golge,
              color: arme ? "rgba(126,235,170,0.98)" : "rgba(255,110,110,0.98)",
              opacity: A(10 + n * 4, 20 + n * 4, 0, 1) }}>{arme ? "ARME: JA" : "ARME: NEIN"}</div>
          </div>
        </div>
      </Zemin>
    </AbsoluteFill>
  );
};

/* ---------------- 5. MAH-FALLE ----------------
   metin: "<mAh>|<V>|<mAh>|<V>|<baslik>"  (ikinci satir bos olabilir)
   ornek: "10000|3,7|10000|5|GLEICHE MAH?"  · "18400|12|||12 V ODER ZELLEN?"
   Wh = mAh × V / 1000 hesaplanir ama EKRANA "?" ile gelir: tez,
   mAh tek basina karsilastirilamaz.                              */
export const MahFalle: React.FC<{ yer: Nokta; parca: string[]; bas: number; sure: number }> =
  ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const satirlar = [[parca[0], parca[1]], [parca[2], parca[3]]]
    .filter(([m, v]) => (m ?? "").trim() && (v ?? "").trim());
  const EN = 500, BOY = 100 + satirlar.length * 70;
  const p = konum(yer, w, h, EN, BOY);
  const soru = 0.6 + 0.4 * Math.abs(Math.sin((f / fps) * Math.PI * 1.6));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <Zemin en={EN} boy={BOY} op={A(0, 10, 0, 1)} left={p.left} top={p.top}>
        <Baslik t={parca[4] || "MAH ALLEIN SAGT WENIG"} />
        {satirlar.map(([m, v], i) => {
          const mah = sayiOku(m).deger, volt = sayiOku(v);
          const g = A(6 + i * 10, 16 + i * 10, 0, 1);
          return (
            <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 12,
              marginBottom: 14, opacity: g, transform: `translateX(${(1 - g) * -20}px)`,
              fontFamily: FONT, textShadow: golge }}>
              <span style={{ fontVariationSettings: SIKI, fontSize: 40, color: "rgba(255,255,255,0.98)" }}>
                {sayiYaz(mah)}</span>
              <span style={{ fontVariationSettings: ORTA, fontSize: 18, color: SOLUK }}>mAh</span>
              <span style={{ fontVariationSettings: ORTA, fontSize: 30, color: yaziRenk() }}>×</span>
              <span style={{ fontVariationSettings: SIKI, fontSize: 40, color: yaziRenk() }}>
                {sayiYaz(volt.deger, volt.ondalik)}</span>
              <span style={{ fontVariationSettings: ORTA, fontSize: 18, color: SOLUK }}>V</span>
              <span style={{ fontVariationSettings: ORTA, fontSize: 30, color: "rgba(255,255,255,0.7)" }}>=</span>
              <span style={{ fontVariationSettings: SIKI, fontSize: 44,
                color: "rgba(255,110,110,0.98)", opacity: A(22 + i * 10, 30 + i * 10, 0, 1) * soru }}>?</span>
              <span style={{ fontVariationSettings: ORTA, fontSize: 18, color: SOLUK }}>Wh</span>
            </div>
          );
        })}
      </Zemin>
    </AbsoluteFill>
  );
};

/** Video.tsx'ten tek giris: tip bu ailedense eleman, degilse null. */
export const heizAnimasyon = (tip: string, key: string, yer: Nokta, parca: string[],
  bas: number, sure: number): React.ReactElement | null => {
  const ortak = { yer, parca, bas, sure };
  if (tip === "akku") return <AkkuDisplay key={key} {...ortak} />;
  if (tip === "laufzeit") return <LaufzeitUhr key={key} {...ortak} />;
  if (tip === "thermo") return <Thermometer key={key} {...ortak} />;
  if (tip === "zonen") return <ZonenKarte key={key} {...ortak} />;
  if (tip === "mah") return <MahFalle key={key} {...ortak} />;
  return null;
};
