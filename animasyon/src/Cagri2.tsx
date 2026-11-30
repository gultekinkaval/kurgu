/**
 * TEKNIK CAGRI AILESININ KALANI — Cagri.tsx ile AYNI kurallara uyar:
 * sikistirilmis grotesk, tablo rakami, dik aci, koyu alt hatli sac
 * cizgi, tek vurgu rengi, kademeli giris, girdikten sonra sabit.
 *
 *   OlcuKotasi  — teknik resim kotasi: uzatma cizgileri, ok uclu kota
 *                 cizgisi, ortasindaki bosluga oturan deger.
 *   VeriCubugu  — skalali, buyuyen cubuk; deger ucunda sayarak gelir.
 *   DetayKutusu — kadrajdan bir bolge buyutulup koseye oturur; cerceve
 *                 ile bolge arasinda iki baglanti cizgisi.
 */
import React from "react";
import { tema } from "./tema";
import { sayiYaz, yuvarla } from "./dil";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const SIKI = "'wght' 800, 'wdth' 68";
const ORTA = "'wght' 500, 'wdth' 88";
const ALT = "'wght' 600, 'wdth' 72";
const E = Easing.bezier(0.16, 1, 0.3, 1);

const VURGU: Record<string, string> = {
  beyaz: "rgba(255,255,255,0.95)",
  amber: "rgba(255,186,64,0.98)",
  cam: "rgba(120,206,255,0.98)",
  yesil: "rgba(126,235,170,0.98)",
  kirmizi: "rgba(255,110,110,0.98)",
};

type Nokta = { x: number; y: number };

/** Ortak: koyu alt hat + beyaz ust hat. Parlama yerine KONTRAST. */
const CiftCizgi: React.FC<{
  d: string; ciz: number; uzunluk: number; kalin?: number;
}> = ({ d, ciz, uzunluk, kalin = 1.5 }) => (
  <>
    <path d={d} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={kalin + 2}
          strokeDasharray={uzunluk} strokeDashoffset={uzunluk * (1 - ciz)} />
    <path d={d} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={kalin}
          strokeDasharray={uzunluk} strokeDashoffset={uzunluk * (1 - ciz)} />
  </>
);

/* ------------------------------------------------------------------ */
/* 1. OLCU KOTASI                                                      */
/* ------------------------------------------------------------------ */
export const OlcuKotasi: React.FC<{
  a: Nokta; b: Nokta;          // olculen iki uc (yuzde)
  deger: string; birim?: string;
  renk?: string;
  /** Kota cizgisinin olculen eksenden kac piksel oteleneceği. */
  ofset?: number;
  bas: number; sure: number;
}> = ({ a, b, deger, birim, renk = "amber", ofset = 64, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const f = frame - bas;
  if (f < 0 || f > sure) return null;
  const v = renk === "amber" || !VURGU[renk] ? tema().amber : VURGU[renk];
  const vy = renk === "amber" || !VURGU[renk] ? (tema().yazi ?? v) : v;

  const ax = (a.x / 100) * w, ay = (a.y / 100) * h;
  const bx = (b.x / 100) * w, by = (b.y / 100) * h;
  // Olculen eksene DIK birim vektor: kota cizgisi oraya otelenir
  const uzun = Math.hypot(bx - ax, by - ay) || 1;
  const nx = -(by - ay) / uzun, ny = (bx - ax) / uzun;
  const k = (p: number[], o: number) => [p[0] + nx * o, p[1] + ny * o];
  const [a2x, a2y] = k([ax, ay], ofset);
  const [b2x, b2y] = k([bx, by], ofset);

  const A = (x: number, y: number, c: number, d: number) =>
    interpolate(f, [x, y], [c, d],
      { easing: E, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cik = f > sure - 8
    ? interpolate(f, [sure - 8, sure], [1, 0], { extrapolateRight: "clamp" }) : 1;

  const uzatma = A(0, 7, 0, 1);      // uzatma cizgileri disari cikar
  const kota = A(6, 15, 0, 1);       // kota cizgisi ortadan iki yana
  const okOl = A(13, 18, 0, 1);      // ok uclari
  const yaziY = A(16, 22, 100, 0);

  const ortaX = (a2x + b2x) / 2, ortaY = (a2y + b2y) / 2;
  const aci = (Math.atan2(b2y - a2y, b2x - a2x) * 180) / Math.PI;
  // Kota cizgisi ortada deger icin BOSLUK birakir — teknik resim boyle
  const bosluk = Math.max(96, deger.length * 26 + (birim ? 44 : 0));
  const yariB = bosluk / 2;
  const t = (p: number) => [a2x + (b2x - a2x) * p, a2y + (b2y - a2y) * p];
  const uz = Math.hypot(b2x - a2x, b2y - a2y);
  const p1 = Math.max(0, 0.5 - yariB / uz);
  const p2 = Math.min(1, 0.5 + yariB / uz);
  const [s1x, s1y] = t(p1 * kota + 0.5 * (1 - kota));
  const [s2x, s2y] = t(p2 * kota + 0.5 * (1 - kota));

  const ok = (x: number, y: number, yon: number) =>
    `M ${x} ${y} l ${Math.cos((aci + yon) * Math.PI / 180) * 16} ` +
    `${Math.sin((aci + yon) * Math.PI / 180) * 16} ` +
    `M ${x} ${y} l ${Math.cos((aci - yon) * Math.PI / 180) * 16} ` +
    `${Math.sin((aci - yon) * Math.PI / 180) * 16}`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {/* uzatma cizgileri: olculen uctan kota cizgisine kadar */}
        <CiftCizgi uzunluk={ofset + 14} ciz={uzatma} kalin={1.2}
          d={`M ${ax} ${ay} L ${k([ax, ay], ofset + 14)[0]} ${k([ax, ay], ofset + 14)[1]}`} />
        <CiftCizgi uzunluk={ofset + 14} ciz={uzatma} kalin={1.2}
          d={`M ${bx} ${by} L ${k([bx, by], ofset + 14)[0]} ${k([bx, by], ofset + 14)[1]}`} />
        {/* kota cizgisi, ortasi bos */}
        <CiftCizgi uzunluk={uz} ciz={1} kalin={1.6}
          d={`M ${a2x} ${a2y} L ${s1x} ${s1y}`} />
        <CiftCizgi uzunluk={uz} ciz={1} kalin={1.6}
          d={`M ${s2x} ${s2y} L ${b2x} ${b2y}`} />
        {/* ok uclari */}
        <g opacity={okOl}>
          <path d={ok(a2x, a2y, 22)} stroke="rgba(0,0,0,0.55)" strokeWidth={4}
                fill="none" />
          <path d={ok(a2x, a2y, 22)} stroke={v} strokeWidth={2} fill="none" />
          <path d={ok(b2x, b2y, 158)} stroke="rgba(0,0,0,0.55)" strokeWidth={4}
                fill="none" />
          <path d={ok(b2x, b2y, 158)} stroke={v} strokeWidth={2} fill="none" />
        </g>
      </svg>

      <div style={{
        position: "absolute", left: ortaX, top: ortaY,
        transform: `translate(-50%,-50%) rotate(${aci}deg)`,
        overflow: "hidden", height: 46, display: "flex", alignItems: "center",
      }}>
        <div style={{
          transform: `translateY(${yaziY}%)`,
          display: "flex", alignItems: "baseline", gap: 7,
          textShadow: "0 2px 8px rgba(0,0,0,0.85)",
        }}>
          <span style={{
            fontFamily: "Archivo, Arial, sans-serif",
            fontVariationSettings: SIKI, fontVariantNumeric: "tabular-nums",
            fontSize: 38, lineHeight: "44px", color: "rgba(255,255,255,0.98)",
          }}>{deger}</span>
          {birim && <span style={{
            fontFamily: "Archivo, Arial, sans-serif",
            fontVariationSettings: ORTA, fontSize: 19,
            letterSpacing: "0.08em", color: vy,
          }}>{birim}</span>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. VERI CUBUGU                                                      */
/* ------------------------------------------------------------------ */
export const VeriCubugu: React.FC<{
  yer: Nokta;                  // cubugun SOL ucu (yuzde)
  en?: number;                 // piksel
  oran: number;                // 0..1 doluluk
  deger: number;               // sayarak gelen rakam
  ondalik?: number;            // 4.77 -> 2
  birim?: string; alt?: string;
  renk?: string;
  bas: number; sure: number;
}> = ({ yer, en = 520, oran, deger, ondalik = 0, birim, alt, renk = "amber", bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const f = frame - bas;
  if (f < 0 || f > sure) return null;
  const v = renk === "amber" || !VURGU[renk] ? tema().amber : VURGU[renk];
  const vy = renk === "amber" || !VURGU[renk] ? (tema().yazi ?? v) : v;

  const x = (yer.x / 100) * w, y = (yer.y / 100) * h;
  const A = (p: number, q: number, c: number, d: number) =>
    interpolate(f, [p, q], [c, d],
      { easing: E, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cik = f > sure - 8
    ? interpolate(f, [sure - 8, sure], [1, 0], { extrapolateRight: "clamp" }) : 1;

  const ray = A(0, 8, 0, 1);         // skala cizgisi
  const dolu = A(8, 26, 0, oran);    // cubuk buyur
  const sayi = yuvarla(deger * A(8, 26, 0, 1), ondalik);
  const altY = A(22, 28, 100, 0);
  const YUK = 16;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {/* skala: taban cizgisi + bes centik */}
        <CiftCizgi d={`M ${x} ${y + YUK + 12} L ${x + en} ${y + YUK + 12}`}
                   ciz={ray} uzunluk={en} kalin={1.2} />
        {[0, 0.25, 0.5, 0.75, 1].map((o, i) => (
          <line key={i} x1={x + en * o} y1={y + YUK + 12}
                x2={x + en * o} y2={y + YUK + 12 + (o === 0 || o === 1 ? 12 : 7)}
                stroke="rgba(255,255,255,0.6)" strokeWidth={1.2}
                opacity={A(2 + i * 1.5, 7 + i * 1.5, 0, 1)} />
        ))}
        {/* oluk + dolu kisim */}
        <rect x={x} y={y} width={en} height={YUK} fill="rgba(0,0,0,0.5)" />
        <rect x={x} y={y} width={en * dolu} height={YUK} fill={v} />
        <rect x={x} y={y} width={en} height={YUK} fill="none"
              stroke="rgba(255,255,255,0.28)" strokeWidth={1} />
      </svg>

      {/* Deger cubugun UCUNDA, onunla birlikte gelir */}
      <div style={{
        position: "absolute", left: x + en * dolu + 16, top: y - 16,
        display: "flex", alignItems: "baseline", gap: 8,
        textShadow: "0 2px 10px rgba(0,0,0,0.9)",
      }}>
        <span style={{
          fontFamily: "Archivo, Arial, sans-serif",
          fontVariationSettings: SIKI, fontVariantNumeric: "tabular-nums",
          fontSize: 46, lineHeight: "46px", color: "rgba(255,255,255,0.98)",
        }}>{sayiYaz(sayi, ondalik)}</span>
        {birim && <span style={{
          fontFamily: "Archivo, Arial, sans-serif",
          fontVariationSettings: ORTA, fontSize: 21,
          letterSpacing: "0.07em", color: vy,
        }}>{birim}</span>}
      </div>

      {alt && (
        <div style={{
          position: "absolute", left: x, top: y - 34,
          overflow: "hidden", height: 22,
        }}>
          <div style={{
            transform: `translateY(${altY}%)`,
            fontFamily: "Archivo, Arial, sans-serif",
            fontVariationSettings: ALT, fontSize: 16,
            letterSpacing: "0.2em", color: "rgba(255,255,255,0.6)",
            textShadow: "0 2px 8px rgba(0,0,0,0.9)", whiteSpace: "nowrap",
          }}>{alt}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. DETAY KUTUSU                                                     */
/* ------------------------------------------------------------------ */
export const DetayKutusu: React.FC<{
  hedef: Nokta;                // buyutulecek bolgenin merkezi (yuzde)
  kutu: Nokta;                 // buyutulmus kutunun SOL UST kosesi (yuzde)
  kaynak: string;              // staticFile yolu (efekt klibi ya da resim)
  video?: boolean;             // kaynak video mu
  olcek?: number;              // buyutme carpani
  en?: number; boy?: number;   // kutunun olcusu (piksel)
  baslik?: string;
  renk?: string;
  bas: number; sure: number;
}> = ({
  hedef, kutu, kaynak, video = true, olcek = 2.6, en = 460, boy = 300,
  baslik, renk = "amber", bas, sure,
}) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const f = frame - bas;
  if (f < 0 || f > sure) return null;
  const v = renk === "amber" || !VURGU[renk] ? tema().amber : VURGU[renk];
  const vy = renk === "amber" || !VURGU[renk] ? (tema().yazi ?? v) : v;

  const ax = (hedef.x / 100) * w, ay = (hedef.y / 100) * h;
  const kx = Math.min(w - 48 - en, Math.max(48, (kutu.x / 100) * w));
  const ky = Math.min(h - 48 - boy, Math.max(48, (kutu.y / 100) * h));

  const A = (p: number, q: number, c: number, d: number) =>
    interpolate(f, [p, q], [c, d],
      { easing: E, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cik = f > sure - 8
    ? interpolate(f, [sure - 8, sure], [1, 0], { extrapolateRight: "clamp" }) : 1;

  // Kadrajdaki isaretleyici: buyutulecek bolgenin gercek olcusu
  const mEn = en / olcek, mBoy = boy / olcek;
  const mx = ax - mEn / 2, my = ay - mBoy / 2;

  const isaret = A(0, 6, 0, 1);
  const baglanti = A(5, 12, 0, 1);
  const ac = A(10, 20, 0, 1);       // kutu acilir
  const basY = A(18, 24, 100, 0);

  const ortak = {
    position: "absolute" as const,
    width: w * olcek, height: h * olcek,
    left: -(ax * olcek - en / 2), top: -(ay * olcek - boy / 2),
    maxWidth: "none" as const,
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {/* kadrajdaki isaretleyici cerceve — koseleri, tam kutu degil */}
        <g opacity={isaret}>
          {[[0, 0, 1, 1], [1, 0, -1, 1], [0, 1, 1, -1], [1, 1, -1, -1]]
            .map(([sx, sy, dx, dy], i) => {
              const px = mx + mEn * sx, py = my + mBoy * sy;
              const L = 22;
              return (
                <path key={i}
                  d={`M ${px + dx * L} ${py} L ${px} ${py} L ${px} ${py + dy * L}`}
                  fill="none" stroke={v} strokeWidth={2.5} />
              );
            })}
        </g>
        {/* isaretleyicinin iki kosesinden kutunun iki kosesine */}
        <CiftCizgi uzunluk={Math.hypot(kx - mx, ky - my)} ciz={baglanti}
          kalin={1.1}
          d={`M ${mx + mEn} ${my} L ${kx + (kx > mx ? 0 : en)} ${ky}`} />
        <CiftCizgi uzunluk={Math.hypot(kx - mx, ky + boy - my - mBoy)}
          ciz={baglanti} kalin={1.1}
          d={`M ${mx + mEn} ${my + mBoy} L ${kx + (kx > mx ? 0 : en)} ${ky + boy}`} />
      </svg>

      {/* buyutulmus kutu: ayni kaynak, olceklenip kaydirilmis */}
      <div style={{
        position: "absolute", left: kx, top: ky, width: en, height: boy,
        overflow: "hidden",
        clipPath: `inset(${(1 - ac) * 50}% 0 ${(1 - ac) * 50}% 0)`,
        boxShadow: "0 14px 40px rgba(0,0,0,0.55)",
        outline: `2px solid ${v}`,
      }}>
        {video
          ? <OffthreadVideo src={staticFile(kaynak)} muted style={ortak} />
          : <Img src={staticFile(kaynak)} style={ortak} />}
        {baslik && (
          <div style={{
            position: "absolute", left: 0, right: 0, bottom: 0,
            background: "rgba(9,12,16,0.82)", padding: "7px 14px",
            overflow: "hidden",
          }}>
            <div style={{
              transform: `translateY(${basY}%)`,
              fontFamily: "Archivo, Arial, sans-serif",
              fontVariationSettings: ALT, fontSize: 16,
              letterSpacing: "0.18em", color: "rgba(255,255,255,0.8)",
            }}>{baslik}</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
