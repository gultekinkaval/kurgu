/**
 * URUN AKSIYON SAHNESI — 08 part01 sonrasi (kullanici: "urune koydugun animasyonlar cok basit,
 * daha aksiyonlu, daha profesyonel"). Reklam filmi dili:
 *   - urun yandan hizla girer (hareket bulanikligi), oturur, yavasca itilir; parlak zeminde yansimasi
 *   - kenar isigi (rim light), govdeden gecen isik suzmesi
 *   - efekt urunun kendi noktasindan cikar:
 *       desarj  — klemenslerden dallanan, titreyen elektrik arklari, flas, zeminde sok halkasi, kivilcim
 *       huzme   — hacimli isik huzmeleri + lens parlamasi + yatay anamorfik cizgi + toz
 *       enerji  — urun silueti boyunca dolasan enerji, zeminde dalga halkalari, yukselen parcaciklar
 *       hud     — sirayla acilan 2-3 cagri, rakamlar sayarak gelir, alt cubuk dolar
 *   - arkasi bos: yazilar kutusuz, siki koyu kontur
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema } from "./tema";

export type Cagri = { metin: string; alt?: string; nokta?: [number, number]; taraf?: number };
export type UrunAksiyonOz = {
  urun: string; arka: string; yon?: number; boy?: number; x?: number; sure?: number; oran?: number;
  efekt: "desarj" | "huzme" | "enerji" | "hud";
  nokta?: [number, number]; nokta2?: [number, number];
  etiket?: { metin: string; alt?: string }; taraf?: number;
  cagrilar?: Cagri[];
};

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 1px 3px rgba(0,0,0,0.85))";
const MAVI = "120,210,255";
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const eoc = (x: number) => 1 - Math.pow(1 - x, 3);

/* dallanan ark: orta nokta kaydirma */
const ark = (x0: number, y0: number, x1: number, y1: number, tohum: number, sert = 0.28, derin = 5): string => {
  let p: [number, number][] = [[x0, y0], [x1, y1]];
  for (let d = 0; d < derin; d++) {
    const q: [number, number][] = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1];
      const L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / (L || 1), ny = (bx - ax) / (L || 1);
      const k = (rnd(tohum + d * 17 + i * 3.1) - 0.5) * L * sert;
      q.push([(ax + bx) / 2 + nx * k, (ay + by) / 2 + ny * k], p[i + 1]);
    }
    p = q;
  }
  return "M " + p.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L ");
};

const sayarak = (metin: string, u: number) => {
  const m = metin.match(/^([\d.,]+)(.*)$/);
  if (!m) return metin;
  const ham = m[1], ond = ham.includes(",") ? ham.split(",")[1].length : 0;
  const deger = parseFloat(ham.replace(/\./g, "").replace(",", "."));
  if (isNaN(deger)) return metin;
  const v = deger * u;
  const s = ond ? v.toFixed(ond).replace(".", ",") : Math.round(v).toLocaleString("de-DE");
  return s + m[2];
};

const Etiket: React.FC<{ metin: string; alt?: string; u: number; f: number; taraf: number; boyut?: number }> = ({ metin, alt, u, f, taraf, boyut = 64 }) => (
  <div style={{ opacity: u, transform: `translateY(${(1 - u) * 18}px)`, textAlign: taraf > 0 ? "left" : "right", whiteSpace: "nowrap", filter: KONTUR }}>
    <div style={{ fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 800, 'wdth' 68", fontSize: boyut, color: "#fff", lineHeight: 1,
      textShadow: `0 0 16px rgba(${tema().bantIsilti},0.5)` }}>{sayarak(metin, eoc(Math.min(1, u * 1.15)))}</div>
    {alt && <div style={{ marginTop: 8, fontFamily: "Archivo, Arial", fontVariationSettings: "'wght' 650, 'wdth' 75", fontSize: 22,
      letterSpacing: "0.16em", color: tema().vurgu }}>{alt}</div>}
    <div style={{ marginTop: 10, height: 3, width: 220 * eoc(u), marginLeft: taraf > 0 ? 0 : "auto", background: `linear-gradient(90deg, ${tema().vurgu}, rgba(255,255,255,0.9))`,
      boxShadow: `0 0 10px ${tema().vurgu}` }} />
    {u >= 1 && <div style={{ position: "relative", height: 0 }}><div style={{ position: "absolute", top: -6, width: 30, height: 9, borderRadius: 5,
      left: taraf > 0 ? ((f * 5) % 220) - 15 : undefined, right: taraf < 0 ? ((f * 5) % 220) - 15 : undefined,
      background: "radial-gradient(closest-side, rgba(255,255,255,0.95), transparent)" }} /></div>}
  </div>
);

export const UrunAksiyon: React.FC<UrunAksiyonOz> = ({ urun, arka, yon = 1, boy = 0.5, x = 50, sure, oran = 1.5,
  efekt, nokta = [0.5, 0.5], nokta2, etiket, taraf = 1, cagrilar }) => {
  const f = useCurrentFrame();
  const { width: W, height: H, durationInFrames } = useVideoConfig();
  const D = sure ?? durationInFrames, t = Math.min(1, f / D);
  const UH = H * boy, UW = UH * oran;
  const c = tema().bantIsilti;

  /* giris: yandan hizli, bulanik, oturur */
  const g = eoc(interpolate(f, [0, 16], [0, 1], kl));
  const hiz = Math.abs(interpolate(f, [0, 16], [1, 0], kl)) ** 2;
  const girX = yon * W * 0.42 * (1 - g);
  const olcek = (0.9 + 0.1 * g) * (1 + 0.06 * t);
  const yuz = Math.sin(f / 22) * 6;
  const sweep = interpolate(f, [14, 40], [-0.3, 1.3], kl);
  const cx = W * x / 100, cy = H * 0.52;

  /* efekt yogunlugu: patlamalar */
  const patla = efekt === "desarj" ? (f % 34 < 9 && f > 14 ? 1 - (f % 34) / 9 : 0) : 0;
  const nx = nokta[0] * UW, ny = nokta[1] * UH;

  const efektSvg = (() => {
    if (efekt === "desarj") {
      const kaynaklar: [number, number][] = [[nx, ny], ...(nokta2 ? [[nokta2[0] * UW, nokta2[1] * UH] as [number, number]] : [])];
      const sayi = 2 + Math.round(patla * 4), tohum = Math.floor(f / 2);
      const aktif = interpolate(f, [12, 18], [0, 1], kl);
      return (<g style={{ mixBlendMode: "screen" }} opacity={aktif}>
        {kaynaklar.map(([sx, sy], k) => Array.from({ length: sayi }, (_, i) => {
          const a = (k === 0 ? Math.PI : 0) + (rnd(tohum * 7 + i + k * 50) - 0.5) * 2.2 + (sy > UH * 0.6 ? 0.6 : -0.3) * (k === 0 ? -1 : 1);
          const L = 140 + rnd(tohum * 3 + i * 9 + k) * (220 + 260 * patla);
          const d = ark(sx, sy, sx + Math.cos(a) * L, sy + Math.sin(a) * L * 0.75, tohum * 13 + i * 5 + k * 99);
          return <g key={`${k}-${i}`}>
            <path d={d} fill="none" stroke={`rgba(${MAVI},0.45)`} strokeWidth={12} style={{ filter: "blur(7px)" }} />
            <path d={d} fill="none" stroke={`rgba(${MAVI},0.95)`} strokeWidth={3.2} style={{ filter: `drop-shadow(0 0 6px rgba(${MAVI},1))` }} />
            <path d={d} fill="none" stroke="#fff" strokeWidth={1.3} />
          </g>;
        }))}
        {kaynaklar.map(([sx, sy], k) => <g key={`g${k}`}>
          <circle cx={sx} cy={sy} r={34 + 40 * patla} fill={`rgba(${MAVI},0.55)`} style={{ filter: "blur(14px)" }} />
          <circle cx={sx} cy={sy} r={9 + 6 * patla} fill="#fff" style={{ filter: "blur(2px)" }} />
          {Array.from({ length: 10 }, (_, i) => { const ph = ((f + i * 5) % 22) / 22, a = rnd(i * 11 + Math.floor((f + i * 5) / 22) * 3) * Math.PI * 2;
            const vx = Math.cos(a) * 260 * ph, vy = Math.sin(a) * 180 * ph + 260 * ph * ph;
            return <line key={i} x1={sx + vx} y1={sy + vy} x2={sx + vx * 0.92} y2={sy + vy * 0.92 - 4} stroke="#fff4d0" strokeWidth={2} opacity={(1 - ph) * 0.9} />; })}
        </g>)}
      </g>);
    }
    if (efekt === "huzme") {
      const tit = 0.85 + 0.15 * Math.sin(f / 2.3) * Math.sin(f / 5.1);
      const ac = interpolate(f, [10, 24], [0, 1], kl), dir = taraf;
      return (<g style={{ mixBlendMode: "screen" }} opacity={ac}>
        <defs><linearGradient id="hz" x1={dir > 0 ? 0 : 1} x2={dir > 0 ? 1 : 0}>
          <stop offset="0" stopColor="#fffaf0" stopOpacity={0.7 * tit} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.15 * tit} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient></defs>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i - 4) * 0.075 + Math.sin(f / 30 + i) * 0.02, L = UW * (1.6 + rnd(i) * 0.6), w2 = 10 + rnd(i * 3) * 26;
          const ex = nx + dir * Math.cos(a) * L, ey = ny + Math.sin(a) * L;
          return <polygon key={i} points={`${nx},${ny - 3} ${ex},${ey - w2} ${ex},${ey + w2} ${nx},${ny + 3}`} fill="url(#hz)"
            style={{ filter: `blur(${4 + (i % 3) * 3}px)` }} opacity={0.5 + 0.5 * rnd(i * 7 + Math.floor(f / 4))} />;
        })}
        <circle cx={nx} cy={ny} r={70} fill="#fff" opacity={0.35 * tit} style={{ filter: "blur(24px)" }} />
        <circle cx={nx} cy={ny} r={16} fill="#fff" style={{ filter: "blur(3px)" }} />
        <rect x={nx - W} y={ny - 1.5} width={W * 2} height={3} fill={`rgba(${MAVI},0.55)`} opacity={tit} style={{ filter: "blur(1.5px)" }} />
        <rect x={nx - W * 0.6} y={ny - 6} width={W * 1.2} height={12} fill={`rgba(${MAVI},0.18)`} style={{ filter: "blur(6px)" }} />
        {[0.35, 0.6, 0.85, 1.15].map((k, i) => { const gx = nx + (UW / 2 - nx) * k * 2.2, gy = ny + (UH / 2 - ny) * k * 2.2, r = 14 + i * 12;
          return <circle key={i} cx={gx} cy={gy} r={r} fill="none" stroke={`rgba(${i % 2 ? "255,210,150" : MAVI},0.35)`} strokeWidth={2} opacity={tit} />; })}
        {Array.from({ length: 30 }, (_, k) => { const u = ((f * (0.003 + (k % 6) * 0.0012) + k * 0.113) % 1);
          return <circle key={k} cx={nx + dir * u * UW * 1.8} cy={ny + Math.sin(k * 9.7 + f / 25) * u * 160} r={0.9 + (k % 3) * 0.7} fill="#fff" opacity={0.75 * (1 - u)} />; })}
      </g>);
    }
    if (efekt === "enerji") {
      const ac = interpolate(f, [10, 22], [0, 1], kl);
      return (<g opacity={ac}>
        {Array.from({ length: 48 }, (_, k) => { const ph = ((f / 60) + k / 48) % 1, xx = (rnd(k) * 1.2 - 0.1) * UW;
          return <circle key={k} cx={xx + Math.sin(f / 15 + k) * 10} cy={UH * 1.05 - ph * UH * 1.2} r={1.2 + (k % 3)} fill={`rgba(${MAVI},0.9)`}
            opacity={Math.sin(ph * Math.PI)} style={{ filter: `drop-shadow(0 0 4px rgba(${MAVI},1))` }} />; })}
      </g>);
    }
    return null;
  })();

  /* zemin dalgalari / sok halkasi (ekran uzayi) */
  const zemin = (() => {
    const halkalar: React.ReactNode[] = [];
    if (efekt === "desarj" && patla > 0) {
      const u = 1 - patla;
      halkalar.push(<ellipse key="s" cx={cx} cy={cy + UH * 0.5} rx={UW * (0.4 + u * 1.3)} ry={UH * (0.06 + u * 0.18)} fill="none"
        stroke={`rgba(${MAVI},${0.8 * patla})`} strokeWidth={3} style={{ filter: `drop-shadow(0 0 10px rgba(${MAVI},1))` }} />);
    }
    if (efekt === "enerji") for (let k = 0; k < 3; k++) {
      const ph = ((f / 45) + k / 3) % 1;
      halkalar.push(<ellipse key={k} cx={cx} cy={cy + UH * 0.5} rx={UW * (0.3 + ph * 1.2)} ry={UH * (0.05 + ph * 0.16)} fill="none"
        stroke={`rgba(${MAVI},${0.75 * (1 - ph)})`} strokeWidth={2.5} style={{ filter: `drop-shadow(0 0 8px rgba(${MAVI},1))` }} />);
    }
    return halkalar.length ? <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>{halkalar}</svg> : null;
  })();

  /* cagrilar (hud) ya da tek etiket */
  const liste: Cagri[] = efekt === "hud" && cagrilar?.length ? cagrilar : etiket ? [{ ...etiket, nokta: efekt === "enerji" ? [0.95, 0.3] : nokta, taraf }] : [];

  return (
    <AbsoluteFill style={{ background: "#07090c", overflow: "hidden" }}>
      <Img src={staticFile(arka)} style={{ position: "absolute", width: W * 1.2, height: H * 1.2, left: -W * 0.1 - yon * 40 * t, top: -H * 0.1,
        objectFit: "cover", filter: "blur(26px) brightness(0.42) saturate(0.8)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 45% at ${x}% 50%, rgba(${c},0.22), rgba(0,0,0,0) 65%), linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)` }} />
      {patla > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% 55%, rgba(${MAVI},${0.22 * patla}), rgba(0,0,0,0) 60%)` }} />}
      {/* parlak zemin cizgisi */}
      <div style={{ position: "absolute", left: 0, right: 0, top: cy + UH * 0.5, height: 2, background: `linear-gradient(90deg, transparent, rgba(${c},0.5), transparent)`, opacity: g }} />
      {zemin}
      <div style={{ position: "absolute", left: cx, top: cy, width: UW, height: UH,
        transform: `translate(-50%, -50%) translateX(${girX}px) translateY(${yuz}px) scale(${olcek})` }}>
        {/* yansima */}
        <Img src={staticFile(urun)} style={{ position: "absolute", left: 0, top: UH, width: UW, height: UH, transform: "scaleY(-1)", opacity: 0.22,
          WebkitMaskImage: "linear-gradient(0deg, rgba(0,0,0,0.9), rgba(0,0,0,0) 45%)", maskImage: "linear-gradient(0deg, rgba(0,0,0,0.9), rgba(0,0,0,0) 45%)",
          filter: `blur(${2 + hiz * 10}px)` }} />
        {efekt === "huzme" && <svg width={UW} height={UH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{efektSvg}</svg>}
        <Img src={staticFile(urun)} style={{ position: "absolute", left: 0, top: 0, width: UW, height: UH,
          filter: `blur(${hiz * 12}px) drop-shadow(0 0 ${14 + 6 * Math.sin(f / 9)}px rgba(${c},0.55)) drop-shadow(0 24px 30px rgba(0,0,0,0.6)) brightness(${1 + patla * 0.35})` }} />
        <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `url(${staticFile(urun)})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile(urun)})`, maskSize: "100% 100%",
          background: efekt === "enerji"
            ? `radial-gradient(circle at ${50 + 45 * Math.cos(f / 10)}% ${50 + 40 * Math.sin(f / 10)}%, rgba(${MAVI},0.75), rgba(${MAVI},0) 30%)`
            : `linear-gradient(105deg, rgba(255,255,255,0) ${sweep * 100 - 16}%, rgba(255,250,235,0.6) ${sweep * 100}%, rgba(255,255,255,0) ${sweep * 100 + 16}%)`,
          mixBlendMode: "screen" }} />
        {efekt !== "huzme" && efektSvg && <svg width={UW} height={UH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{efektSvg}</svg>}
        {liste.map((cg, i) => {
          const bas = 20 + i * 22, u = eoc(interpolate(f, [bas, bas + 16], [0, 1], kl));
          // cagrilar urunun BOS tarafinda alt alta (sol tarafa tasan cagri kadrajdan cikiyordu)
          const bosTaraf = x <= 50 ? 1 : -1;
          const tr = liste.length > 1 ? bosTaraf : (cg.taraf ?? bosTaraf), [px, py] = [(cg.nokta ?? [0.5, 0.5])[0] * UW, (cg.nokta ?? [0.5, 0.5])[1] * UH];
          const ex = tr > 0 ? UW + 80 : -80, ey = liste.length > 1 ? -50 + i * (UH + 60) / liste.length : -40;
          return (<div key={i} style={{ position: "absolute", left: 0, top: 0, width: UW, height: UH, overflow: "visible" }}>
            <svg width={UW} height={UH} style={{ position: "absolute", overflow: "visible", filter: KONTUR }}>
              <polyline points={`${px},${py} ${px + (ex - px) * u},${py + (ey - py) * u} ${ex + tr * 40 * u},${ey}`} fill="none" stroke="#fff" strokeWidth={2.2} opacity={u} />
              <circle cx={px} cy={py} r={6 + 2 * Math.sin(f / 5)} fill="none" stroke="#fff" strokeWidth={2} opacity={u} />
              <circle cx={px} cy={py} r={3} fill={tema().vurgu} opacity={u} />
            </svg>
            <div style={{ position: "absolute", top: ey - 74, [tr > 0 ? "left" : "right"]: tr > 0 ? ex + 52 : UW - ex + 52 }}>
              <Etiket metin={cg.metin} alt={cg.alt} u={u} f={f} taraf={tr} boyut={liste.length > 1 ? 56 : 66} />
            </div>
          </div>);
        })}
      </div>
    </AbsoluteFill>
  );
};
