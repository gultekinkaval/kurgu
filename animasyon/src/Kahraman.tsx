/**
 * KAHRAMAN — 20 sn ozgun super kahraman cizgi filmi (500 kare, 25 fps), tamamen kodla cizilir.
 * Hikaye: sokakta durur -> comelip havalanir -> sehrin ustunden ucar -> gokdelen catisina konar ->
 * karsidan mor zirhli dusman gelir -> havada yumruk (agir cekim, flas, POW) -> dusman done done uzaklara ucar -> kahraman havada gulumser.
 * Karakterler eklemli iskelet: her kare poz acilarindan hesaplanir (Poz), konumlar anahtar karelerden (Anahtar).
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";

// ---------------------------------------------------------------- yardimcilar
type V = { x: number; y: number };
const rad = (d: number) => (d * Math.PI) / 180;
const yon = (a: number): V => ({ x: Math.sin(rad(a)), y: Math.cos(rad(a)) }); // 0 = asagi, + = ileri
const top = (a: V, b: V, k = 1): V => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const kar = (a: number, b: number, t: number) => a + (b - a) * t;
const ioc = Easing.inOut(Easing.cubic);
const sinir = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------------------------------------------------------------- pozlar
type Poz = { t: number; bas: number; kOn: [number, number]; kArka: [number, number]; bOn: [number, number]; bArka: [number, number]; gul: number };
const P: Record<string, Poz> = {
  dur: { t: 0, bas: 0, kOn: [12, 12], kArka: [-10, 14], bOn: [6, -4], bArka: [-6, -2], gul: 0 },
  comel: { t: 28, bas: -12, kOn: [-25, 45], kArka: [-45, 40], bOn: [75, -115], bArka: [35, -95], gul: 0 },
  kalk: { t: 0, bas: -18, kOn: [178, 0], kArka: [-15, 20], bOn: [8, -5], bArka: [-12, -30], gul: 0 },
  uc: { t: 0, bas: -62, kOn: [178, 0], kArka: [-8, 5], bOn: [-4, 0], bArka: [-14, -18], gul: 0 },
  kon: { t: 45, bas: -35, kOn: [12, 8], kArka: [-60, 70], bOn: [85, -120], bArka: [-25, -85], gul: 0 },
  bak: { t: 0, bas: -8, kOn: [-20, 60], kArka: [-25, 50], bOn: [10, -6], bArka: [-8, -2], gul: 0 },
  hazir: { t: 0, bas: -55, kOn: [-60, 125], kArka: [150, 0], bOn: [-5, 0], bArka: [-15, -25], gul: 0 },
  yumruk: { t: 6, bas: -55, kOn: [182, 0], kArka: [-70, 95], bOn: [-10, 0], bArka: [-20, -30], gul: 0 },
  havada: { t: 0, bas: 4, kOn: [-35, 105], kArka: [-30, 100], bOn: [8, -14], bArka: [-6, -26], gul: 1 },
  vUc: { t: 0, bas: -60, kOn: [160, 10], kArka: [140, 22], bOn: [-5, 0], bArka: [-15, -15], gul: 0 },
  vSavrul: { t: -20, bas: 25, kOn: [120, -70], kArka: [-130, 40], bOn: [45, -70], bArka: [-55, -30], gul: 0 },
};
const pozKar = (a: Poz, b: Poz, t: number): Poz => ({
  t: kar(a.t, b.t, t),
  bas: kar(a.bas, b.bas, t),
  kOn: [kar(a.kOn[0], b.kOn[0], t), kar(a.kOn[1], b.kOn[1], t)],
  kArka: [kar(a.kArka[0], b.kArka[0], t), kar(a.kArka[1], b.kArka[1], t)],
  bOn: [kar(a.bOn[0], b.bOn[0], t), kar(a.bOn[1], b.bOn[1], t)],
  bArka: [kar(a.bArka[0], b.bArka[0], t), kar(a.bArka[1], b.bArka[1], t)],
  gul: kar(a.gul, b.gul, t),
});

// ---------------------------------------------------------------- anahtar kareler
type Anahtar = { f: number; x: number; y: number; R: number; poz: string; s?: number; e?: "lin" | "out" | "in" };
type Durum = { x: number; y: number; R: number; s: number; poz: Poz };
const izle = (keys: Anahtar[], f: number): Durum => {
  if (f <= keys[0].f) return { ...keys[0], s: keys[0].s ?? 1, poz: P[keys[0].poz] };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f < b.f) {
      const t0 = (f - a.f) / (b.f - a.f);
      const t = b.e === "lin" ? t0 : b.e === "out" ? Easing.out(Easing.cubic)(t0) : b.e === "in" ? Easing.in(Easing.quad)(t0) : ioc(t0);
      return {
        x: kar(a.x, b.x, t),
        y: kar(a.y, b.y, t),
        R: kar(a.R, b.R, t),
        s: kar(a.s ?? 1, b.s ?? 1, t),
        poz: pozKar(P[a.poz], P[b.poz], ioc(t0)),
      };
    }
  }
  const z = keys[keys.length - 1];
  return { ...z, s: z.s ?? 1, poz: P[z.poz] };
};

// Kahraman: sokak (400,0) -> havalan -> ucus -> cati (5200,-650) -> yumruk -> havada kal
const ROOF_Y = -650;
const KAHRAMAN: Anahtar[] = [
  { f: 0, x: 400, y: -100, R: 0, poz: "dur" },
  { f: 36, x: 400, y: -100, R: 0, poz: "dur" },
  { f: 52, x: 400, y: -55, R: 0, poz: "comel" },
  { f: 58, x: 400, y: -55, R: 0, poz: "comel" },
  { f: 66, x: 410, y: -260, R: 0, poz: "kalk", e: "in" },
  { f: 98, x: 520, y: -1000, R: 20, poz: "kalk", e: "out" },
  { f: 116, x: 950, y: -1060, R: 80, poz: "uc" },
  { f: 210, x: 4700, y: -1000, R: 80, poz: "uc", e: "lin" },
  { f: 236, x: 5150, y: -820, R: 35, poz: "uc" },
  { f: 250, x: 5200, y: ROOF_Y - 52, R: 0, poz: "kon", e: "in" },
  { f: 278, x: 5200, y: ROOF_Y - 52, R: 0, poz: "kon" },
  { f: 298, x: 5200, y: ROOF_Y - 100, R: 0, poz: "bak" },
  { f: 330, x: 5200, y: ROOF_Y - 100, R: 0, poz: "bak" },
  { f: 342, x: 5230, y: ROOF_Y - 70, R: 0, poz: "comel" },
  { f: 368, x: 5560, y: -985, R: 70, poz: "hazir", e: "out" },
  { f: 378, x: 5622, y: -992, R: 72, poz: "yumruk", e: "in" },
  { f: 394, x: 5640, y: -994, R: 72, poz: "yumruk", e: "lin" },
  { f: 425, x: 5600, y: -1010, R: 15, poz: "havada" },
  { f: 500, x: 5585, y: -1020, R: 0, poz: "havada" },
];
const DUSMAN: Anahtar[] = [
  { f: 0, x: 7400, y: -1200, R: -80, poz: "vUc" },
  { f: 290, x: 7300, y: -1180, R: -80, poz: "vUc" },
  { f: 378, x: 5845, y: -1002, R: -80, poz: "vUc", e: "lin" },
  { f: 394, x: 5885, y: -1010, R: -60, poz: "vSavrul", e: "lin" },
  { f: 470, x: 6750, y: -1600, R: -60, poz: "vSavrul", s: 0.05, e: "out" },
];

// ---------------------------------------------------------------- iskelet
type Renk = { ten: string; govde: string; govde2: string; kol: string; eldiven: string; bot: string; kemer: string; sac: string };
const KR: Renk = { ten: "#f5c79f", govde: "#1f55d6", govde2: "#173f9e", kol: "#1f55d6", eldiven: "#e3262b", bot: "#e3262b", kemer: "#ffd23a", sac: "#151820" };
const DR: Renk = { ten: "#7a3aa8", govde: "#5a2a8c", govde2: "#3d1a63", kol: "#6b33a3", eldiven: "#2b1240", bot: "#2b1240", kemer: "#3dff7a", sac: "#4a1f73" };
const CIZGI = "#0d0d14";

const Kapsul: React.FC<{ a: V; b: V; w: number; renk: string }> = ({ a, b, w, renk }) => (
  <>
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={CIZGI} strokeWidth={w + 7} strokeLinecap="round" />
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={renk} strokeWidth={w} strokeLinecap="round" />
  </>
);

const Karakter: React.FC<{ d: Durum; ayna: 1 | -1; renk: Renk; dusman?: boolean; pelerin?: V | null; f: number; ek?: number }> = ({
  d, ayna, renk, dusman, pelerin, f, ek = 0,
}) => {
  const { poz: p, s } = d;
  const R = d.R + ek;
  const kal = dusman ? 1.25 : 1;
  const c = Math.cos(rad(R));
  const sn = Math.sin(rad(R));
  // govde yerel -> dunya
  const W = (l: V): V => {
    const x = l.x * ayna * s;
    const y = l.y * s;
    return { x: d.x + x * c - y * sn, y: d.y + x * sn + y * c };
  };
  const rotT = (l: V, a: number): V => ({ x: l.x * Math.cos(rad(a)) - l.y * Math.sin(rad(a)), y: l.x * Math.sin(rad(a)) + l.y * Math.cos(rad(a)) });
  const kalca: V = { x: 0, y: 0 };
  const ust: V = { x: Math.sin(rad(p.t)), y: -Math.cos(rad(p.t)) };
  const boyun = top(kalca, ust, 70);
  const omuz = top(kalca, ust, 60);
  const basAci = p.t + p.bas;
  const basM = top(boyun, { x: Math.sin(rad(basAci)), y: -Math.cos(rad(basAci)) }, 30);
  const kol = (a: [number, number], o: V) => {
    const dirsek = top(o, yon(a[0]), 36);
    const el = top(dirsek, yon(a[0] + a[1]), 34);
    return { dirsek, el };
  };
  const bacak = (a: [number, number], h: V) => {
    const diz = top(h, yon(a[0]), 46);
    const ayak = top(diz, yon(a[0] + a[1]), 46);
    const bilek = top(diz, yon(a[0] + a[1]), 24);
    const parmak = top(ayak, yon(a[0] + a[1] + 90), 14);
    return { diz, ayak, bilek, parmak };
  };
  const kO = kol(p.kOn, top(omuz, rotT({ x: 5, y: 0 }, p.t)));
  const kA = kol(p.kArka, top(omuz, rotT({ x: -5, y: 0 }, p.t)));
  const bO = bacak(p.bOn, { x: 4, y: 0 });
  const bA = bacak(p.bArka, { x: -4, y: 0 });
  const w = (n: number) => n * s * kal;

  const Kol: React.FC<{ k: { dirsek: V; el: V }; o: V; arka?: boolean }> = ({ k, o, arka }) => (
    <>
      <Kapsul a={W(o)} b={W(k.dirsek)} w={w(17)} renk={arka ? renk.govde2 : renk.kol} />
      <Kapsul a={W(k.dirsek)} b={W(k.el)} w={w(16)} renk={arka ? renk.govde2 : renk.kol} />
      <circle cx={W(k.el).x} cy={W(k.el).y} r={w(11)} fill={renk.eldiven} stroke={CIZGI} strokeWidth={3.5 * s} />
    </>
  );
  const Bacak: React.FC<{ b: ReturnType<typeof bacak>; h: V; arka?: boolean }> = ({ b, h, arka }) => (
    <>
      <Kapsul a={W(h)} b={W(b.diz)} w={w(22)} renk={arka ? renk.govde2 : renk.govde} />
      <Kapsul a={W(b.diz)} b={W(b.ayak)} w={w(20)} renk={arka ? renk.govde2 : renk.govde} />
      <Kapsul a={W(b.bilek)} b={W(b.ayak)} w={w(22)} renk={renk.bot} />
      <Kapsul a={W(b.ayak)} b={W(b.parmak)} w={w(15)} renk={renk.bot} />
    </>
  );

  // pelerin: omuzdan, verilen dunya yonune dalgali
  let pelerinYol = "";
  if (pelerin) {
    const kok = W(top(omuz, rotT({ x: -9, y: 4 }, p.t)));
    const n = 12;
    const L = 150 * s;
    const dik = { x: -pelerin.y, y: pelerin.x };
    const sol: V[] = [];
    const sag: V[] = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const m = top(kok, pelerin, L * k);
      const dal = Math.sin(f * 0.55 - i * 0.9) * 13 * k * s;
      const gen = (14 + 30 * k) * s;
      sol.push(top(m, dik, dal + gen));
      sag.push(top(m, dik, dal - gen));
    }
    const pts = [...sol, ...sag.reverse()];
    pelerinYol = "M" + pts.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" L") + " Z";
  }

  const govdeA = W(kalca);
  const govdeB = W(top(boyun, ust, -6));
  const goguş = (l: V) => W(top(kalca, rotT(l, p.t)));
  const simsek = [
    { x: -3, y: -62 }, { x: 7, y: -62 }, { x: 2, y: -52 }, { x: 9, y: -52 }, { x: -5, y: -36 }, { x: -1, y: -48 }, { x: -7, y: -48 },
  ].map(goguş);
  const bR = 24 * s * (dusman ? 1.1 : 1);
  const basYer = (l: V) => W(top(basM, rotT(l, basAci)));
  const hm = basYer({ x: 0, y: 0 });

  return (
    <g>
      {pelerin && (
        <>
          <path d={pelerinYol} fill="#c41d24" stroke={CIZGI} strokeWidth={4 * s} strokeLinejoin="round" />
          <path d={pelerinYol} fill="url(#pelerinIsik)" opacity={0.6} />
        </>
      )}
      <Kol k={kA} o={top(omuz, rotT({ x: -5, y: 0 }, p.t))} arka />
      <Bacak b={bA} h={{ x: -4, y: 0 }} arka />
      {/* govde */}
      <Kapsul a={govdeA} b={govdeB} w={w(46)} renk={renk.govde} />
      <Kapsul a={goguş({ x: -20, y: -7 })} b={goguş({ x: 20, y: -7 })} w={w(10)} renk={renk.kemer} />
      {!dusman && <polygon points={simsek.map((q) => `${q.x},${q.y}`).join(" ")} fill="#ffd23a" stroke={CIZGI} strokeWidth={2.5 * s} strokeLinejoin="round" />}
      {dusman && <circle cx={goguş({ x: 2, y: -45 }).x} cy={goguş({ x: 2, y: -45 }).y} r={9 * s} fill="#3dff7a" stroke={CIZGI} strokeWidth={3 * s} style={{ filter: "drop-shadow(0 0 8px #3dff7a)" }} />}
      <Bacak b={bO} h={{ x: 4, y: 0 }} />
      {/* bas */}
      {!dusman ? (
        <>
          <circle cx={hm.x} cy={hm.y} r={bR + 3.5 * s} fill={CIZGI} />
          <circle cx={hm.x} cy={hm.y} r={bR} fill={renk.ten} />
          {/* sac: arka-ust yarim ay */}
          <path
            d={(() => {
              const a = basYer({ x: 20, y: -14 });
              const b = basYer({ x: -22, y: 10 });
              const k1 = basYer({ x: 6, y: -38 });
              const k2 = basYer({ x: -34, y: -18 });
              return `M${a.x},${a.y} C${k1.x},${k1.y} ${k2.x},${k2.y} ${b.x},${b.y} Q${basYer({ x: -6, y: -6 }).x},${basYer({ x: -6, y: -6 }).y} ${a.x},${a.y} Z`;
            })()}
            fill={renk.sac}
            stroke={CIZGI}
            strokeWidth={2.5 * s}
          />
          {/* kulak */}
          <circle cx={basYer({ x: -3, y: 3 }).x} cy={basYer({ x: -3, y: 3 }).y} r={5 * s} fill="#e9b088" stroke={CIZGI} strokeWidth={2 * s} />
          {/* goz + kas */}
          <ellipse cx={basYer({ x: 13, y: -3 }).x} cy={basYer({ x: 13, y: -3 }).y} rx={3 * s} ry={4.2 * s} fill={CIZGI} />
          <line x1={basYer({ x: 8, y: -10 }).x} y1={basYer({ x: 8, y: -10 }).y} x2={basYer({ x: 19, y: -11 + p.gul * 2 }).x} y2={basYer({ x: 19, y: -11 + p.gul * 2 }).y} stroke={CIZGI} strokeWidth={3 * s} strokeLinecap="round" />
          {/* agiz */}
          <path
            d={(() => {
              const a = basYer({ x: 11, y: 11 });
              const b = basYer({ x: 21, y: 9 - p.gul * 3 });
              const k = basYer({ x: 16, y: 13 + p.gul * 4 });
              return `M${a.x},${a.y} Q${k.x},${k.y} ${b.x},${b.y}`;
            })()}
            fill="none"
            stroke={CIZGI}
            strokeWidth={2.6 * s}
            strokeLinecap="round"
          />
          {/* cene */}
          <path
            d={(() => {
              const a = basYer({ x: 22, y: 6 });
              const b = basYer({ x: 14, y: 22 });
              const k = basYer({ x: 25, y: 20 });
              return `M${a.x},${a.y} Q${k.x},${k.y} ${b.x},${b.y}`;
            })()}
            fill="none"
            stroke={CIZGI}
            strokeWidth={2 * s}
            opacity={0.5}
          />
        </>
      ) : (
        <>
          {/* kask */}
          <circle cx={hm.x} cy={hm.y} r={bR + 3.5 * s} fill={CIZGI} />
          <circle cx={hm.x} cy={hm.y} r={bR} fill={renk.govde} />
          <path
            d={(() => {
              const a = basYer({ x: -10, y: -bR / s + 2 });
              const b = basYer({ x: -4, y: -bR / s - 16 });
              const c2 = basYer({ x: 6, y: -bR / s + 1 });
              return `M${a.x},${a.y} L${b.x},${b.y} L${c2.x},${c2.y} Z`;
            })()}
            fill={renk.govde2}
            stroke={CIZGI}
            strokeWidth={2.5 * s}
          />
          <line x1={basYer({ x: 4, y: -4 }).x} y1={basYer({ x: 4, y: -4 }).y} x2={basYer({ x: 22, y: -5 }).x} y2={basYer({ x: 22, y: -5 }).y} stroke={CIZGI} strokeWidth={11 * s} strokeLinecap="round" />
          <line x1={basYer({ x: 4, y: -4 }).x} y1={basYer({ x: 4, y: -4 }).y} x2={basYer({ x: 22, y: -5 }).x} y2={basYer({ x: 22, y: -5 }).y} stroke="#5dff8f" strokeWidth={6 * s} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px #3dff7a)" }} />
          <path
            d={(() => {
              const a = basYer({ x: 10, y: 12 });
              const b = basYer({ x: 20, y: 10 });
              return `M${a.x},${a.y} L${b.x},${b.y}`;
            })()}
            stroke={CIZGI}
            strokeWidth={3 * s}
            strokeLinecap="round"
          />
        </>
      )}
      <Kol k={kO} o={top(omuz, rotT({ x: 5, y: 0 }, p.t))} />
    </g>
  );
};

// on kolun dunya konumu (yumruk carpma noktasi icin)
const elKonumu = (d: Durum): V => {
  const p = d.poz;
  const ust: V = { x: Math.sin(rad(p.t)), y: -Math.cos(rad(p.t)) };
  const omuz = top({ x: 0, y: 0 }, ust, 60);
  const el = top(top(omuz, yon(p.kOn[0]), 36), yon(p.kOn[0] + p.kOn[1]), 34);
  const c = Math.cos(rad(d.R));
  const sn = Math.sin(rad(d.R));
  return { x: d.x + (el.x * c - el.y * sn) * d.s, y: d.y + (el.x * sn + el.y * c) * d.s };
};

// ---------------------------------------------------------------- kamera
const KAMERA: { f: number; x: number; y: number; z: number }[] = [
  { f: 0, x: 620, y: -300, z: 1 },
  { f: 56, x: 600, y: -280, z: 1.08 },
  { f: 98, x: 600, y: -840, z: 0.92 },
  { f: 116, x: 1120, y: -1000, z: 0.9 },
  { f: 210, x: 4870, y: -950, z: 0.9 },
  { f: 236, x: 5180, y: -820, z: 1.0 },
  { f: 252, x: 5240, y: -760, z: 1.18 },
  { f: 300, x: 5330, y: -800, z: 1.0 },
  { f: 332, x: 5560, y: -900, z: 0.82 },
  { f: 368, x: 5700, y: -985, z: 1.1 },
  { f: 378, x: 5730, y: -1000, z: 1.5 },
  { f: 394, x: 5735, y: -1000, z: 1.55 },
  { f: 425, x: 5850, y: -1170, z: 0.88 },
  { f: 470, x: 5860, y: -1180, z: 0.84 },
  { f: 500, x: 5680, y: -1060, z: 1.0 },
];
const kamera = (f: number) => {
  const fr = KAMERA.map((k) => k.f);
  const o = { easing: ioc, ...sinir };
  return {
    x: interpolate(f, fr, KAMERA.map((k) => k.x), o),
    y: interpolate(f, fr, KAMERA.map((k) => k.y), o),
    z: interpolate(f, fr, KAMERA.map((k) => k.z), o) * 1.35,
  };
};

// ---------------------------------------------------------------- sehir
type Bina = { x: number; w: number; h: number; tip: number };
const binalar = (tohum: string, x0: number, x1: number, wMin: number, wMax: number, hMin: number, hMax: number, bos?: [number, number]): Bina[] => {
  const out: Bina[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = wMin + random(`${tohum}w${i}`) * (wMax - wMin);
    const h = hMin + random(`${tohum}h${i}`) * (hMax - hMin);
    if (!bos || x + w < bos[0] || x > bos[1]) out.push({ x, w, h, tip: Math.floor(random(`${tohum}t${i}`) * 3) });
    x += w + 6 + random(`${tohum}g${i}`) * 30;
    i++;
  }
  return out;
};
const UZAK = binalar("u", -3000, 4000, 90, 200, 250, 700);
const ORTA = binalar("o", -3000, 6000, 110, 230, 250, 800);
const YAKIN = binalar("y", -1400, 8200, 140, 300, 180, 540, [4990, 5470]);
const KULE = { x: 5020, w: 380, h: -ROOF_Y };

const BinaCiz: React.FC<{ b: Bina; renk: string; pencere: string; pencereYogun: number; cizgi?: boolean; tohum: string }> = ({ b, renk, pencere, pencereYogun, cizgi, tohum }) => {
  const pen: React.ReactNode[] = [];
  const pw = 16;
  const ph = 22;
  const kol = Math.floor((b.w - 20) / 30);
  const sat = Math.floor((b.h - 30) / 40);
  for (let r = 0; r < sat; r++) {
    for (let k = 0; k < kol; k++) {
      const yan = random(`${tohum}${b.x}p${r}-${k}`) < pencereYogun;
      pen.push(<rect key={`${r}-${k}`} x={b.x + 14 + k * 30} y={-b.h + 24 + r * 40} width={pw} height={ph} fill={yan ? pencere : "rgba(0,0,0,0.25)"} rx={2} />);
    }
  }
  return (
    <g>
      <rect x={b.x} y={-b.h} width={b.w} height={b.h + 400} fill={renk} stroke={cizgi ? CIZGI : "none"} strokeWidth={cizgi ? 4 : 0} />
      {b.tip === 1 && <rect x={b.x + b.w * 0.3} y={-b.h - 26} width={b.w * 0.4} height={26} fill={renk} stroke={cizgi ? CIZGI : "none"} strokeWidth={cizgi ? 4 : 0} />}
      {b.tip === 2 && <line x1={b.x + b.w * 0.7} y1={-b.h} x2={b.x + b.w * 0.7} y2={-b.h - 60} stroke={cizgi ? CIZGI : renk} strokeWidth={5} />}
      {pen}
    </g>
  );
};

// ---------------------------------------------------------------- efektler
const Catlak: React.FC<{ x: number; y: number; f0: number; f: number; boy: number }> = ({ x, y, f0, f, boy }) => {
  if (f < f0) return null;
  const t = interpolate(f, [f0, f0 + 5], [0, 1], sinir);
  return (
    <g opacity={interpolate(f, [f0, f0 + 120], [1, 0.6], sinir)}>
      <ellipse cx={x} cy={y + 4} rx={boy * 0.55 * t} ry={14 * t} fill="rgba(0,0,0,0.35)" />
      {Array.from({ length: 9 }).map((_, i) => {
        const yonx = i % 2 === 0 ? 1 : -1;
        const u = (0.4 + random(`c${f0}${i}`) * 0.6) * boy * t;
        const k1 = u * 0.45;
        const dy = (random(`cy${f0}${i}`) - 0.3) * 12;
        return (
          <polyline
            key={i}
            points={`${x},${y} ${x + yonx * k1},${y + dy} ${x + yonx * k1 * 1.4},${y + dy * 2 + 5} ${x + yonx * u},${y + dy * 1.5}`}
            fill="none"
            stroke={CIZGI}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
};

const Toz: React.FC<{ x: number; y: number; f0: number; f: number; n?: number }> = ({ x, y, f0, f, n = 14 }) => {
  const t = (f - f0) / 32;
  if (t < 0 || t > 1) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const yonx = (random(`t${f0}${i}`) - 0.5) * 2;
        const r = (22 + random(`tr${f0}${i}`) * 30) * (0.5 + t);
        return (
          <circle
            key={i}
            cx={x + yonx * 230 * Easing.out(Easing.cubic)(t)}
            cy={y - 10 - random(`ty${f0}${i}`) * 50 * t}
            r={r}
            fill="#e8d2b8"
            stroke={CIZGI}
            strokeWidth={3}
            opacity={1 - t}
          />
        );
      })}
    </g>
  );
};

const Moloz: React.FC<{ x: number; y: number; f0: number; f: number }> = ({ x, y, f0, f }) => {
  const t = (f - f0) / 25;
  if (t < 0 || t > 1) return null;
  return (
    <g>
      {Array.from({ length: 12 }).map((_, i) => {
        const vx = (random(`m${f0}${i}`) - 0.5) * 18;
        const vy = -8 - random(`mv${f0}${i}`) * 12;
        const tt = t * 25;
        const px = x + vx * tt;
        const py = y + vy * tt + 0.9 * tt * tt;
        const b = 6 + random(`mb${f0}${i}`) * 9;
        return <rect key={i} x={px} y={py} width={b} height={b * 0.8} fill="#8a8f9e" stroke={CIZGI} strokeWidth={2.5} transform={`rotate(${tt * 25 * (i % 2 ? 1 : -1)} ${px} ${py})`} opacity={1 - t * 0.6} />;
      })}
    </g>
  );
};

const Yildiz: React.FC<{ x: number; y: number; r: number; uc: number; renk: string; ic?: number; cizgi?: number }> = ({ x, y, r, uc, renk, ic = 0.5, cizgi = 5 }) => {
  const pts: string[] = [];
  for (let i = 0; i < uc * 2; i++) {
    const a = (i / (uc * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * ic * (0.85 + random(`ys${i}${uc}`) * 0.3);
    pts.push(`${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`);
  }
  return <polygon points={pts.join(" ")} fill={renk} stroke={CIZGI} strokeWidth={cizgi} strokeLinejoin="round" />;
};

// ekran uzayinda hiz cizgileri
const HizCizgileri: React.FC<{ f: number; guc: number; yonX: number }> = ({ f, guc, yonX }) => {
  if (guc <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 26 }).map((_, i) => {
        const y = random(`hy${i}`) * 1080;
        const hiz = 70 + random(`hh${i}`) * 80;
        const L = 160 + random(`hl${i}`) * 320;
        const x = ((((random(`hx${i}`) * 2600 - f * hiz) % 2600) + 2600) % 2600) - 340;
        const gx = yonX > 0 ? x : 1920 - x;
        return <line key={i} x1={gx} y1={y} x2={gx + L * yonX} y2={y} stroke="#ffffff" strokeWidth={2 + random(`hw${i}`) * 3} opacity={guc * (0.25 + random(`ho${i}`) * 0.5)} strokeLinecap="round" />;
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- ana bilesen
export const Kahraman: React.FC<{ ses: boolean }> = ({ ses }) => {
  const f = useCurrentFrame();
  const kam = kamera(f);

  // sarsinti
  const sars = (f0: number, guc: number, sure: number) => (f >= f0 && f < f0 + sure ? (1 - (f - f0) / sure) * guc : 0);
  const sg = sars(58, 10, 8) + sars(250, 22, 12) + sars(378, 30, 14);
  const shx = sg * (random(`sx${f}`) - 0.5) * 2;
  const shy = sg * (random(`sy${f}`) - 0.5) * 2;

  const k = izle(KAHRAMAN, f);
  const kOnce = izle(KAHRAMAN, f - 2);
  const d = izle(DUSMAN, f);
  const dOnce = izle(DUSMAN, Math.max(0, f - 1));

  // pelerin yonu: hizin tersi + yercekimi
  const vx = k.x - kOnce.x;
  const vy = k.y - kOnce.y;
  const hiz = Math.hypot(vx, vy);
  const hk = Math.min(1, hiz / 14);
  const yercek = { x: -0.35, y: 1 };
  const ruzgar = { x: Math.sin(f * 0.07) * 0.25, y: 0 };
  let px = (hiz > 0.01 ? -vx / hiz : 0) * hk + (yercek.x + ruzgar.x) * (1 - hk);
  let py = (hiz > 0.01 ? -vy / hiz : 0) * hk + yercek.y * (1 - hk);
  const pl = Math.hypot(px, py) || 1;
  px /= pl;
  py /= pl;

  // dusman donusu
  const donus = interpolate(f, [380, 394, 470], [0, 30, 1900], sinir);
  const dusmanGorunur = f >= 280 && f < 472;

  // carpma noktasi
  const carp = elKonumu(izle(KAHRAMAN, 378));

  const dunya = (p: number, z: number) => `translate(${960 + shx * p} ${540 + shy * p}) scale(${1 + (z - 1) * p}) translate(${-kam.x * p} ${-kam.y * p})`;

  const flas = interpolate(f, [377, 378, 382], [0, 0.95, 0], sinir) + interpolate(f, [57, 58, 61], [0, 0.35, 0], sinir) + interpolate(f, [249, 250, 254], [0, 0.4, 0], sinir);
  const hizGuc = Math.max(
    interpolate(f, [104, 120, 215, 236], [0, 1, 1, 0], sinir),
    interpolate(f, [344, 356, 376, 380], [0, 0.8, 0.8, 0], sinir),
  );
  const pow = interpolate(f, [379, 384, 406, 414], [0, 1, 1, 0], sinir);
  const powOlcek = interpolate(f, [379, 384, 388], [0.2, 1.25, 1], { ...sinir, easing: Easing.out(Easing.back(2)) });
  const pirilti = interpolate(f, [466, 471, 482], [0, 1, 0], sinir);
  const son = interpolate(f, [486, 499], [0, 1], sinir);
  const gok = Math.min(1, Math.max(0, (-kam.y - 300) / 900));

  // dusmanin yesil izi
  const iz: V[] = [];
  for (let i = 0; i < 14; i++) {
    const q = izle(DUSMAN, Math.max(0, f - i * 1.5));
    iz.push({ x: q.x, y: q.y });
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {ses && (
        <>
          <Sequence from={30}><Audio src={staticFile("sfx/riser.wav")} volume={0.6} /></Sequence>
          <Sequence from={57}><Audio src={staticFile("sfx/boom.wav")} volume={0.9} /></Sequence>
          <Sequence from={60}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.9} /></Sequence>
          <Sequence from={112}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.7} /></Sequence>
          <Sequence from={228}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.6} /></Sequence>
          <Sequence from={249}><Audio src={staticFile("sfx/boom.wav")} volume={1} /></Sequence>
          <Sequence from={250}><Audio src={staticFile("sfx/impact.wav")} volume={0.7} /></Sequence>
          <Sequence from={300}><Audio src={staticFile("sfx/riser.wav")} volume={0.45} /></Sequence>
          <Sequence from={342}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.9} /></Sequence>
          <Sequence from={377}><Audio src={staticFile("sfx/impact.wav")} volume={1} /></Sequence>
          <Sequence from={378}><Audio src={staticFile("sfx/boom.wav")} volume={1} /></Sequence>
          <Sequence from={394}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.8} /></Sequence>
          <Sequence from={466}><Audio src={staticFile("sfx/tick.wav")} volume={0.8} /></Sequence>
        </>
      )}

      {/* gokyuzu: gun batimi, yukseldikce koyulasir */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${gok > 0.5 ? "#241650" : "#2e1d63"} 0%, #6a2f8a ${30 - gok * 10}%, #e2557a ${58 - gok * 12}%, #ff9447 ${76 - gok * 10}%, #ffd27a 100%)`,
        }}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="gunes">
            <stop offset="0%" stopColor="#fff6c8" />
            <stop offset="55%" stopColor="#ffd06a" />
            <stop offset="100%" stopColor="#ffb04a" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="pelerinIsik" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff6a5a" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#7a0d14" stopOpacity={0.7} />
          </linearGradient>
        </defs>
        {/* gunes */}
        <g transform={dunya(0.06, kam.z)}>
          <circle cx={900} cy={-60} r={420} fill="url(#gunes)" opacity={0.85} />
          <circle cx={900} cy={-60} r={150} fill="#fff1b8" />
        </g>
        {/* bulutlar */}
        <g transform={dunya(0.3, kam.z)}>
          {Array.from({ length: 16 }).map((_, i) => {
            const bx = -1600 + i * 480 + random(`bx${i}`) * 200 - f * 0.6;
            const by = -900 + random(`by${i}`) * 700;
            const ol = 0.7 + random(`bs${i}`) * 0.8;
            return (
              <g key={i} opacity={0.85} transform={`translate(${bx} ${by}) scale(${ol})`}>
                <ellipse cx={0} cy={0} rx={130} ry={34} fill="#ffb3a1" />
                <ellipse cx={-40} cy={-18} rx={60} ry={34} fill="#ffc2ae" />
                <ellipse cx={35} cy={-24} rx={70} ry={40} fill="#ffcab6" />
              </g>
            );
          })}
        </g>
        {/* uzak siluet */}
        <g transform={dunya(0.22, kam.z)}>
          {UZAK.map((b, i) => (
            <rect key={i} x={b.x} y={-b.h + 120} width={b.w} height={b.h + 900} fill="#4a2a6e" opacity={0.85} />
          ))}
        </g>
        {/* orta katman */}
        <g transform={dunya(0.5, kam.z)}>
          {ORTA.map((b, i) => (
            <BinaCiz key={i} b={{ ...b, h: b.h }} renk="#35225a" pencere="#ffcf6e" pencereYogun={0.35} tohum="o" />
          ))}
        </g>
        {/* yakin katman: sokak, binalar, kule, karakterler */}
        <g transform={dunya(1, kam.z)}>
          {YAKIN.map((b, i) => (
            <BinaCiz key={i} b={b} renk={["#2a3a6e", "#33447a", "#25315c"][b.tip]} pencere="#ffe08a" pencereYogun={0.45} cizgi tohum="y" />
          ))}
          {/* kahramanin konacagi kule */}
          <g>
            <BinaCiz b={{ x: KULE.x, w: KULE.w, h: KULE.h, tip: 0 }} renk="#3b4f8f" pencere="#ffe9a8" pencereYogun={0.5} cizgi tohum="k" />
            <rect x={KULE.x - 14} y={ROOF_Y - 16} width={KULE.w + 28} height={20} fill="#4b5f9f" stroke={CIZGI} strokeWidth={4} />
            <rect x={KULE.x + 260} y={ROOF_Y - 100} width={70} height={84} rx={8} fill="#6a5a4a" stroke={CIZGI} strokeWidth={4} />
            <line x1={KULE.x + 295} y1={ROOF_Y - 100} x2={KULE.x + 295} y2={ROOF_Y - 210} stroke={CIZGI} strokeWidth={5} />
            <circle cx={KULE.x + 295} cy={ROOF_Y - 214} r={7} fill={f % 20 < 10 ? "#ff3a3a" : "#7a1a1a"} stroke={CIZGI} strokeWidth={3} />
          </g>
          {/* sokak */}
          <rect x={-2000} y={0} width={12000} height={900} fill="#3a3d4a" stroke={CIZGI} strokeWidth={4} />
          <rect x={-2000} y={0} width={12000} height={26} fill="#8e8a96" stroke={CIZGI} strokeWidth={4} />
          {Array.from({ length: 60 }).map((_, i) => (
            <rect key={i} x={-2000 + i * 200} y={110} width={110} height={12} fill="#f2e28a" />
          ))}
          <Catlak x={400} y={0} f0={58} f={f} boy={300} />
          <Catlak x={5200} y={ROOF_Y} f0={250} f={f} boy={240} />
          <Toz x={400} y={0} f0={58} f={f} />
          <Toz x={5200} y={ROOF_Y} f0={250} f={f} n={10} />
          <Moloz x={5200} y={ROOF_Y - 10} f0={250} f={f} />

          {/* kalkis izi */}
          {f >= 60 && f < 104 && (
            <g opacity={interpolate(f, [60, 104], [1, 0], sinir)}>
              {[-20, 0, 20].map((o, i) => (
                <line key={i} x1={k.x + o} y1={k.y + 120} x2={k.x + o * 0.6} y2={Math.min(0, k.y + 520)} stroke="#ffffff" strokeWidth={5 - i} opacity={0.6} strokeLinecap="round" />
              ))}
            </g>
          )}

          {/* dusman izi + dusman */}
          {dusmanGorunur && f < 378 && (
            <polyline points={iz.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke="#3dff7a" strokeWidth={18} strokeLinecap="round" opacity={0.35} style={{ filter: "blur(4px)" }} />
          )}
          {dusmanGorunur && <Karakter d={d} ayna={-1} renk={DR} dusman f={f} ek={-donus} />}

          {/* kahraman */}
          <Karakter d={k} ayna={1} renk={KR} pelerin={{ x: px, y: py }} f={f} />

          {/* sok dalgasi */}
          {f >= 378 && f < 402 && (
            <circle
              cx={carp.x + 30}
              cy={carp.y}
              r={interpolate(f, [378, 402], [30, 520], { ...sinir, easing: Easing.out(Easing.cubic) })}
              fill="none"
              stroke="#ffffff"
              strokeWidth={interpolate(f, [378, 402], [18, 2], sinir)}
              opacity={interpolate(f, [378, 402], [1, 0], sinir)}
            />
          )}
          {/* POW */}
          {pow > 0 && (
            <g transform={`translate(${carp.x + 60} ${carp.y - 120}) scale(${powOlcek}) rotate(-8)`} opacity={pow}>
              <Yildiz x={0} y={0} r={150} uc={12} renk="#ff4b2b" ic={0.62} cizgi={7} />
              <Yildiz x={0} y={0} r={112} uc={12} renk="#ffd23a" ic={0.7} cizgi={5} />
              <text x={0} y={22} textAnchor="middle" fontFamily="'Arial Black', Impact, sans-serif" fontWeight={900} fontSize={78} fill="#ffffff" stroke={CIZGI} strokeWidth={8} paintOrder="stroke" letterSpacing={2}>
                POW!
              </text>
            </g>
          )}
          {/* uzakta parilti */}
          {pirilti > 0 && (
            <g transform={`translate(${6750} ${-1600}) scale(${pirilti}) rotate(${f * 6})`}>
              <Yildiz x={0} y={0} r={40} uc={4} renk="#ffffff" ic={0.22} cizgi={3} />
            </g>
          )}
        </g>
      </svg>

      <HizCizgileri f={f} guc={hizGuc} yonX={f < 300 ? -1 : -1} />

      {/* carpma isin patlamasi (ekran) */}
      {f >= 378 && f < 392 && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 22 }).map((_, i) => {
            const a = (i / 22) * Math.PI * 2;
            const cx = 960 + (carp.x - kam.x) * kam.z;
            const cy = 540 + (carp.y - kam.y) * kam.z;
            const r0 = 160;
            const r1 = 1300;
            return (
              <polygon
                key={i}
                points={`${cx + Math.cos(a - 0.03) * r0},${cy + Math.sin(a - 0.03) * r0} ${cx + Math.cos(a) * r1},${cy + Math.sin(a) * r1} ${cx + Math.cos(a + 0.03) * r0},${cy + Math.sin(a + 0.03) * r0}`}
                fill="#ffffff"
                opacity={interpolate(f, [378, 392], [0.75, 0], sinir)}
              />
            );
          })}
        </svg>
      )}

      {/* sinematik siyah bantlar + vinyet */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(10,0,30,0.55) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, background: "#000" }} />
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flas }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: son }} />
    </AbsoluteFill>
  );
};
