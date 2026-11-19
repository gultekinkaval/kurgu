import React from "react";
import {
  AbsoluteFill, Easing, interpolate, spring,
  useCurrentFrame, useVideoConfig,
} from "remotion";

/* ==================================================================== *
 *  ANLATIM DAGARCIGI 2
 *
 *  Tik ve soru isaretiyle video olmuyor. Urun karsilastirma
 *  videolarinda gercekten kullanilan hareketler:
 *
 *    olcuT   teknik olcu cizgisi (uc cizgileri + ok uclari + deger)
 *    tarama  nesnenin uzerinden gecen parlak tarama cizgisi
 *    kontur  nesnenin cevresini cizen kesik kontur
 *    gosterge yarim daire gosterge, ibre degere kosar
 *    nabiz   bir noktadan yayilan es merkezli halkalar
 *    damga   inip vuran muhur
 *    odak    nesne disinda kalan her yeri karartan isik lekesi
 *
 *  Hepsi ayni kurala uyar: kalin, hacimli, kadrajin %20-40'ini kaplar,
 *  kendini cizerek girer.
 * ==================================================================== */

const yum = Easing.bezier(0.3, 0, 0.12, 1);
const olcek = (w: number) => w / 1920;
const N = (p: { x: number; y: number }, w: number, h: number) =>
  ({ x: (p.x / 100) * w, y: (p.y / 100) * h });

type Temel = { renk: string; bas: number; sure: number };

/** Girip cikma zarfi: 0 -> 1 -> 0 */
const zarf = (t: number, d: number, fps: number) => {
  const gir = interpolate(t, [0, 0.35 * fps], [0, 1],
    { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cik = interpolate(t, [d - 0.4 * fps, d], [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return gir * cik;
};

/* ---------------- 1. TEKNIK OLCU CIZGISI ---------------- */
export const OlcuTeknik: React.FC<Temel & {
  a: { x: number; y: number }; b: { x: number; y: number }; metin?: string;
}> = ({ a, b, metin, renk, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;
  const k = olcek(w);
  const A = N(a, w, h), B = N(b, w, h);
  const g = zarf(t, sure, fps);
  const ciz = interpolate(t, [0.2 * fps, 0.9 * fps], [0, 1],
    { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const aci = Math.atan2(B.y - A.y, B.x - A.x);
  const dik = aci + Math.PI / 2;
  const ucBoy = 26 * k;                       // uc cizgilerinin yarisi
  const uc = (P: { x: number; y: number }) => ({
    x1: P.x + Math.cos(dik) * ucBoy, y1: P.y + Math.sin(dik) * ucBoy,
    x2: P.x - Math.cos(dik) * ucBoy, y2: P.y - Math.sin(dik) * ucBoy,
  });
  const uA = uc(A), uB = uc(B);
  const C = { x: A.x + (B.x - A.x) * ciz, y: A.y + (B.y - A.y) * ciz };
  const okBoy = 20 * k;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g }}>
      <svg width={w} height={h}>
        <g style={{ filter: `drop-shadow(0 0 ${16 * k}px ${renk})` }}>
          <line {...uA} stroke={renk} strokeWidth={5 * k} strokeLinecap="round" />
          <line {...uB} stroke={renk} strokeWidth={5 * k} strokeLinecap="round"
                opacity={ciz > 0.96 ? 1 : 0} />
          <line x1={A.x} y1={A.y} x2={C.x} y2={C.y}
                stroke={renk} strokeWidth={6 * k} strokeLinecap="round" />
          {/* iki uctaki ok uclari */}
          <polygon
            points={`${A.x},${A.y} ${A.x + Math.cos(aci - 0.4) * okBoy},${A.y + Math.sin(aci - 0.4) * okBoy} ${A.x + Math.cos(aci + 0.4) * okBoy},${A.y + Math.sin(aci + 0.4) * okBoy}`}
            fill={renk} />
          {ciz > 0.96 && (
            <polygon
              points={`${B.x},${B.y} ${B.x - Math.cos(aci - 0.4) * okBoy},${B.y - Math.sin(aci - 0.4) * okBoy} ${B.x - Math.cos(aci + 0.4) * okBoy},${B.y - Math.sin(aci + 0.4) * okBoy}`}
              fill={renk} />
          )}
        </g>
      </svg>
      {metin ? (
        <div style={{
          position: "absolute",
          left: (A.x + B.x) / 2, top: (A.y + B.y) / 2,
          transform: "translate(-50%,-50%)",
          opacity: ciz > 0.9 ? 1 : 0,
          background: "rgba(8,12,18,0.86)", color: renk,
          fontFamily: "Cinzel, Georgia, serif", fontWeight: 700,
          fontSize: 34 * k, letterSpacing: 2 * k,
          padding: `${6 * k}px ${14 * k}px`, whiteSpace: "pre",
        }}>{metin}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- 2. TARAMA ---------------- */
export const Tarama: React.FC<Temel & {
  a: { x: number; y: number }; b: { x: number; y: number };
}> = ({ a, b, renk, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;
  const k = olcek(w);
  const A = N(a, w, h), B = N(b, w, h);
  const x0 = Math.min(A.x, B.x), x1 = Math.max(A.x, B.x);
  const y0 = Math.min(A.y, B.y), y1 = Math.max(A.y, B.y);
  const g = zarf(t, sure, fps);
  const p = interpolate(t, [0.2 * fps, sure - 0.5 * fps], [0, 1],
    { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cx = x0 + (x1 - x0) * p;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g, mixBlendMode: "screen" }}>
      <svg width={w} height={h}>
        <defs>
          <linearGradient id="tarGrad" x1="0" x2="1">
            <stop offset="0%" stopColor={renk} stopOpacity={0} />
            <stop offset="50%" stopColor={renk} stopOpacity={0.95} />
            <stop offset="100%" stopColor={renk} stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* taranan bolgenin cercevesi, tarama gectikce beliriyor */}
        <rect x={x0} y={y0} width={(x1 - x0) * p} height={y1 - y0}
              fill="none" stroke={renk} strokeWidth={3 * k} opacity={0.5} />
        <rect x={cx - 34 * k} y={y0 - 10 * k} width={68 * k} height={y1 - y0 + 20 * k}
              fill="url(#tarGrad)" />
        <line x1={cx} y1={y0 - 10 * k} x2={cx} y2={y1 + 10 * k}
              stroke={renk} strokeWidth={5 * k}
              style={{ filter: `drop-shadow(0 0 ${20 * k}px ${renk})` }} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- 3. KONTUR ---------------- */
export const Kontur: React.FC<Temel & {
  merkez: { x: number; y: number }; yaricap: { x: number; y: number };
}> = ({ merkez, yaricap, renk, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;
  const k = olcek(w);
  const c = N(merkez, w, h);
  const rx = (yaricap.x / 100) * w, ry = (yaricap.y / 100) * h;
  const g = zarf(t, sure, fps);
  const ciz = interpolate(t, [0.2 * fps, 1.1 * fps], [0, 1],
    { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cevre = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const kay = (t / fps) * 40 * k;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g }}>
      <svg width={w} height={h}>
        <g style={{ filter: `drop-shadow(0 0 ${18 * k}px ${renk})` }}>
          <ellipse cx={c.x} cy={c.y} rx={rx} ry={ry} fill="none"
                   stroke={renk} strokeWidth={5 * k}
                   strokeDasharray={`${22 * k} ${16 * k}`}
                   strokeDashoffset={-kay}
                   pathLength={undefined}
                   opacity={0.95}
                   style={{ strokeDasharray: `${cevre * ciz} ${cevre}` }} />
          <ellipse cx={c.x} cy={c.y} rx={rx} ry={ry} fill="none"
                   stroke={renk} strokeWidth={2 * k} opacity={0.35}
                   strokeDasharray={`${10 * k} ${12 * k}`}
                   strokeDashoffset={kay} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- 4. GOSTERGE ---------------- */
export const Gosterge: React.FC<Temel & {
  merkez: { x: number; y: number }; oran: number; metin?: string;
}> = ({ merkez, oran, metin, renk, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;
  const k = olcek(w);
  const c = N(merkez, w, h);
  const R = 120 * k;
  const g = zarf(t, sure, fps);
  const p = interpolate(t, [0.25 * fps, 1.3 * fps], [0, Math.min(1, oran)],
    { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const a0 = Math.PI * 0.86, a1 = Math.PI * 0.14;      // sol alt -> sag alt
  const aci = a0 + (a1 - a0) * p;
  const nokta = (r: number, a: number) =>
    `${c.x + Math.cos(a) * r},${c.y - Math.sin(a) * r}`;
  const yay = (r: number, from: number, to: number) =>
    `M ${nokta(r, from)} A ${r} ${r} 0 0 0 ${nokta(r, to)}`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g }}>
      <svg width={w} height={h}>
        <g style={{ filter: `drop-shadow(0 0 ${18 * k}px ${renk})` }}>
          <path d={yay(R, a0, a1)} fill="none" stroke="rgba(255,255,255,0.18)"
                strokeWidth={14 * k} strokeLinecap="round" />
          <path d={yay(R, a0, aci)} fill="none" stroke={renk}
                strokeWidth={14 * k} strokeLinecap="round" />
          <line x1={c.x} y1={c.y} x2={c.x + Math.cos(aci) * R * 0.82}
                y2={c.y - Math.sin(aci) * R * 0.82}
                stroke={renk} strokeWidth={7 * k} strokeLinecap="round" />
          <circle cx={c.x} cy={c.y} r={11 * k} fill={renk} />
        </g>
      </svg>
      {metin ? (
        <div style={{
          position: "absolute", left: c.x, top: c.y + 34 * k,
          transform: "translateX(-50%)", color: renk,
          fontFamily: "Cinzel, Georgia, serif", fontWeight: 700,
          fontSize: 36 * k, letterSpacing: 2 * k, whiteSpace: "pre",
          textShadow: `0 0 ${18 * k}px ${renk}`,
        }}>{metin}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- 5. NABIZ HALKALARI ---------------- */
export const NabizHalka: React.FC<Temel & {
  merkez: { x: number; y: number };
}> = ({ merkez, renk, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;
  const k = olcek(w);
  const c = N(merkez, w, h);
  const g = zarf(t, sure, fps);
  const sn = t / fps;
  const halkalar = [0, 1, 2].map(i => {
    const f = ((sn * 0.75) + i / 3) % 1;
    return { r: (40 + f * 210) * k, o: (1 - f) * 0.85 };
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g }}>
      <svg width={w} height={h}>
        <g style={{ filter: `drop-shadow(0 0 ${14 * k}px ${renk})` }}>
          {halkalar.map((x, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={x.r} fill="none"
                    stroke={renk} strokeWidth={6 * k} opacity={x.o} />
          ))}
          <circle cx={c.x} cy={c.y} r={13 * k} fill={renk} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- 6. DAMGA ---------------- */
export const Damga: React.FC<Temel & {
  merkez: { x: number; y: number }; metin: string;
}> = ({ merkez, metin, renk, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;
  const k = olcek(w);
  const c = N(merkez, w, h);
  const vur = spring({ frame: t, fps, config: { damping: 9, stiffness: 180, mass: 0.5 } });
  const olcekD = interpolate(vur, [0, 1], [2.4, 1]);
  const g = zarf(t, sure, fps);
  const sarsinti = t < 0.5 * fps ? (1 - t / (0.5 * fps)) * 5 * k * Math.sin(t * 2.2) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g }}>
      <div style={{
        position: "absolute", left: c.x, top: c.y + sarsinti,
        transform: `translate(-50%,-50%) scale(${olcekD}) rotate(-9deg)`,
        border: `${7 * k}px solid ${renk}`,
        color: renk, background: "rgba(8,12,18,0.42)",
        fontFamily: "Cinzel, Georgia, serif", fontWeight: 700,
        fontSize: 54 * k, letterSpacing: 5 * k,
        padding: `${10 * k}px ${26 * k}px`, whiteSpace: "pre",
        textShadow: `0 0 ${16 * k}px ${renk}`,
        boxShadow: `0 0 ${26 * k}px ${renk}`,
      }}>{metin}</div>
    </AbsoluteFill>
  );
};

/* ---------------- 7. ODAK ---------------- */
export const Odak: React.FC<Temel & {
  merkez: { x: number; y: number }; yaricap: { x: number; y: number };
}> = ({ merkez, yaricap, renk, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;
  const k = olcek(w);
  const c = N(merkez, w, h);
  const rx = (yaricap.x / 100) * w, ry = (yaricap.y / 100) * h;
  const g = zarf(t, sure, fps);
  const ac = interpolate(t, [0, 0.6 * fps], [0, 1],
    { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g }}>
      <svg width={w} height={h}>
        <defs>
          <mask id="odakMask">
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <ellipse cx={c.x} cy={c.y} rx={rx * ac} ry={ry * ac} fill="black" />
          </mask>
        </defs>
        <rect x={0} y={0} width={w} height={h}
              fill="rgba(2,5,10,0.62)" mask="url(#odakMask)" />
        <ellipse cx={c.x} cy={c.y} rx={rx * ac} ry={ry * ac} fill="none"
                 stroke={renk} strokeWidth={4 * k} opacity={0.75}
                 style={{ filter: `drop-shadow(0 0 ${20 * k}px ${renk})` }} />
      </svg>
    </AbsoluteFill>
  );
};
