/**
 * CANLI URUN SAHNESI — kullanici 2026-11-29: "tek urun koydugun resimlerde etrafinda BIRDEN COK hareket olsun, tek hareket istemiyorum".
 * Ayni anda: kamera itme + hafif egim, arka plan kayar ve isik noktalari suzulur, urun girer-suzulur-3B salinir, govdesinden isik suzmesi gecer,
 * urunun etrafinda donen yorunge halkasi ve uzerinde gezen isik, prizden disari akan enerji hatlari, yukselen parcaciklar,
 * sirayla acilan cagrilar (rakam sayarak), kosede canli olcum paneli (W sayaci + kayan grafik), ekrani tarayan isik + lens parlamasi.
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { tema } from "./tema";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = Easing.out(Easing.cubic);
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 2px 6px rgba(0,0,0,0.85))";
const F = "Archivo, Arial, sans-serif";

export type CanliCagri = { metin: string; alt?: string; deger?: number; birim?: string };
export type UrunCanliOz = { urun: string; arka: string; oran: number; isik?: string; cagrilar: CanliCagri[]; panel?: { baslik: string; deger: number; birim: string }; mod?: number; olcu?: [number, number]; aydinlik?: number };

export const UrunCanli: React.FC<UrunCanliOz> = ({ urun, arka, oran, isik = "120,200,255", cagrilar, panel, mod, olcu, aydinlik = 0.5 }) => {
  // 2026-11-29 "urunler cok parlamis belli olmuyor": beyaz urun (aydinlik>0.7) parlatilmaz, kenari koyu golgeyle ayrilir
  const beyaz = aydinlik > 0.7, orta = aydinlik > 0.45;
  const urunFiltre = beyaz
    ? `brightness(0.9) contrast(1.15) drop-shadow(0 0 2px rgba(0,0,0,0.75)) drop-shadow(0 0 10px rgba(${isik},0.3)) drop-shadow(0 30px 40px rgba(0,0,0,0.7))`
    : `brightness(${orta ? 1.12 : 1.35}) contrast(1.05) drop-shadow(0 0 18px rgba(${isik},0.55)) drop-shadow(0 30px 40px rgba(0,0,0,0.6))`;
  const f = useCurrentFrame(); const { width: W, height: H, durationInFrames: D } = useVideoConfig();
  const c = tema().vurgu;
  // kamera
  const itme = interpolate(f, [0, D], [1.0, 1.12]);
  const egim = Math.sin(f / 70) * 0.6;
  // urun
  const gir = interpolate(f, [0, 28], [0, 1], { ...kl, easing: eo });
  const UH = H * 0.56, UW = UH * oran;
  const ux = W * 0.42, uy = H * 0.52 + Math.sin(f / 22) * 10;
  const ry = Math.sin(f / 45) * 14 - (1 - gir) * 40;           // 3B salinim (kendi etrafinda hafif doner)
  const suz = ((f % 90) / 90) * 160 - 30;                        // govdeden gecen isik
  // yorunge
  const yaci = f / 26;
  const RX = UW * 0.95, RY = UH * 0.16, oy = uy + UH * 0.42;
  const nokta = (a: number) => ({ x: ux + Math.cos(a) * RX, y: oy + Math.sin(a) * RY, on: Math.sin(a) > 0 });
  const n1 = nokta(yaci), n2 = nokta(yaci + Math.PI);
  return (
    <AbsoluteFill style={{ background: "#05070a", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${itme}) rotate(${egim}deg)` }}>
        {/* arka plan: bulanik oda, ters yone kayar */}
        <Img src={staticFile(arka)} style={{ position: "absolute", inset: -60, width: W + 120, height: H + 120, objectFit: "cover",
          filter: "blur(14px) brightness(0.5) saturate(1.2)", transform: `translateX(${interpolate(f, [0, D], [30, -30])}px)` }} />
        {/* suzulen isik noktalari (bokeh) */}
        {Array.from({ length: 22 }, (_, i) => {
          const x = rnd(i) * W, y0 = rnd(i + 50) * H, r = 8 + rnd(i + 9) * 34;
          const y = (y0 - f * (0.3 + rnd(i + 3) * 0.8) + H * 2) % (H + 80) - 40;
          return <div key={i} style={{ position: "absolute", left: x + Math.sin(f / 40 + i) * 18, top: y, width: r, height: r, borderRadius: "50%",
            background: `radial-gradient(circle, rgba(${i % 3 ? isik : "255,190,120"},0.55), transparent 70%)`, opacity: 0.55 + 0.4 * rnd(i + 7) }} />;
        })}
        {/* zeminde isik havuzu */}
        <div style={{ position: "absolute", left: ux - UW * 1.4, top: oy - 60, width: UW * 2.8, height: 160, borderRadius: "50%",
          background: `radial-gradient(closest-side, rgba(${isik},0.35), transparent)` }} />
        {/* yorunge halkasi: arka yarisi urunun arkasinda */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <ellipse cx={ux} cy={oy} rx={RX} ry={RY} fill="none" stroke={`rgba(${isik},0.5)`} strokeWidth={2} />
          <ellipse cx={ux} cy={oy} rx={RX * 1.18} ry={RY * 1.18} fill="none" stroke={`rgba(${isik},0.22)`} strokeWidth={1.5} strokeDasharray="6 10"
            strokeDashoffset={-f * 2} />
          {[n1, n2].filter(n => !n.on).map((n, i) => <circle key={i} cx={n.x} cy={n.y} r={7} fill="#fff" style={{ filter: `drop-shadow(0 0 10px rgb(${isik}))` }} />)}
        </svg>
        {/* prizden disari akan enerji hatlari */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[-1, 0, 1].map(k => {
            const d = `M ${ux} ${uy - UH * 0.1} C ${ux + 220} ${uy - 140 + k * 90}, ${ux + 420} ${uy + k * 160}, ${ux + 760} ${uy - 40 + k * 210}`;
            return <path key={k} d={d} fill="none" stroke={`rgba(${isik},0.85)`} strokeWidth={5} strokeLinecap="round" strokeDasharray="60 200"
              strokeDashoffset={-(f * 9 + k * 60)} opacity={interpolate(f, [30, 50], [0, 1], kl)} style={{ filter: `drop-shadow(0 0 8px rgb(${isik}))` }} />;
          })}
        </svg>
        {/* urun: 3B salinim + isik suzmesi */}
        <div style={{ position: "absolute", left: ux - UW / 2, top: uy - UH / 2, width: UW, height: UH, perspective: 1200,
          opacity: gir, transform: `translateX(${(1 - gir) * -260}px)` }}>
          <div style={{ position: "relative", width: "100%", height: "100%", transform: `rotateY(${ry}deg)`,
            WebkitMaskImage: `url(${staticFile(urun)})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center" }}>
            <Img src={staticFile(urun)} style={{ width: "100%", height: "100%", objectFit: "contain", filter: urunFiltre }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${suz - 12}%, rgba(255,255,255,${beyaz ? 0.18 : 0.55}) ${suz}%, transparent ${suz + 12}%)`,
              mixBlendMode: "screen" }} />
          </div>
        </div>
        {/* yorunge on yarisi (urunun onunde) */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={`M ${ux - RX} ${oy} A ${RX} ${RY} 0 0 0 ${ux + RX} ${oy}`} fill="none" stroke={`rgba(${isik},0.85)`} strokeWidth={2.5}
            style={{ filter: `drop-shadow(0 0 6px rgb(${isik}))` }} />
          {[n1, n2].filter(n => n.on).map((n, i) => <circle key={i} cx={n.x} cy={n.y} r={8} fill="#fff" style={{ filter: `drop-shadow(0 0 12px rgb(${isik}))` }} />)}
        </svg>
        {/* yukselen parcaciklar */}
        {Array.from({ length: 30 }, (_, i) => {
          const p = ((f * (0.6 + rnd(i) * 0.8) + rnd(i + 20) * 200) % 200) / 200;
          return <div key={"p" + i} style={{ position: "absolute", left: ux + (rnd(i + 5) - 0.5) * UW * 1.6, top: oy - p * UH * 1.3,
            width: 4, height: 4, borderRadius: 2, background: `rgb(${isik})`, opacity: (1 - p) * 0.9, boxShadow: `0 0 8px rgb(${isik})` }} />;
        })}
      </AbsoluteFill>

      {/* cagrilar: sirayla acilir, rakam sayar */}
      {cagrilar.slice(0, 3).map((cg, i) => {
        const t0 = 40 + i * 55, u = interpolate(f, [t0, t0 + 16], [0, 1], { ...kl, easing: eo });
        const y = H * (0.2 + i * 0.22), x = W * 0.66;
        const deger = cg.deger != null ? Math.round(cg.deger * interpolate(f, [t0, t0 + 30], [0, 1], kl)) : null;
        return <div key={i} style={{ position: "absolute", left: x, top: y, opacity: u, transform: `translateX(${(1 - u) * 40}px)`, filter: KONTUR }}>
          <svg width={140} height={4} style={{ position: "absolute", left: -150, top: 34 }}><line x1={140 * (1 - u)} y1={2} x2={140} y2={2} stroke="#fff" strokeWidth={2.5} /></svg>
          <div style={{ fontFamily: F, fontVariationSettings: "'wght' 820, 'wdth' 68", fontSize: 64, color: "#fff", lineHeight: 1 }}>
            {deger != null ? `${deger.toLocaleString("de-DE")}${cg.birim ?? ""}` : cg.metin}</div>
          {cg.alt && <div style={{ marginTop: 8, fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 22, letterSpacing: "0.16em", color: c }}>{cg.alt}</div>}
        </div>;
      })}

      {/* kose olcum paneli: W sayaci + kayan grafik */}
      {panel && (() => {
        const u = interpolate(f, [20, 36], [0, 1], { ...kl, easing: eo });
        const v = panel.deger * (0.9 + 0.1 * Math.sin(f / 9)) * interpolate(f, [20, 70], [0, 1], kl);
        const pts = Array.from({ length: 40 }, (_, i) => { const t = f - (39 - i) * 2; return `${i * 7},${50 - 30 * (0.5 + 0.35 * Math.sin(t / 9) + 0.15 * Math.sin(t / 3.3))}`; }).join(" ");
        return <div style={{ position: "absolute", left: 70, top: 120, opacity: u, transform: `translateY(${(1 - u) * 16}px)`, filter: KONTUR }}>
          <div style={{ fontFamily: F, fontVariationSettings: "'wght' 700, 'wdth' 75", fontSize: 20, letterSpacing: "0.22em", color: c }}>{panel.baslik}</div>
          <div style={{ fontFamily: F, fontVariationSettings: "'wght' 820, 'wdth' 68", fontSize: 58, color: "#fff", lineHeight: 1.1 }}>
            {Math.round(v).toLocaleString("de-DE")} {panel.birim}</div>
          <svg width={280} height={56}><polyline points={pts} fill="none" stroke={c} strokeWidth={2.5} /><line x1={0} y1={54} x2={280} y2={54} stroke="rgba(255,255,255,0.4)" /></svg>
        </div>;
      })()}

      {mod != null && <EkHareket mod={mod % 6} ux={ux} uy={uy} UW={UW} UH={UH} isik={isik} olcu={olcu} />}
      {/* ekrani tarayan isik + lens parlamasi */}
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen",
        background: `linear-gradient(100deg, transparent ${((f * 0.6) % 160) - 40}%, rgba(${isik},0.10) ${((f * 0.6) % 160) - 30}%, transparent ${((f * 0.6) % 160) - 20}%)` }} />
      <div style={{ position: "absolute", left: ux - 380 + Math.sin(f / 50) * 40, top: uy - UH * 0.42, width: 760, height: 3,
        background: `linear-gradient(90deg, transparent, rgba(${isik},0.8), #fff, rgba(${isik},0.8), transparent)`, opacity: 0.35 + 0.25 * Math.sin(f / 13), filter: "blur(1px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

/* ---- 6 EK HAREKET (kullanici 2026-11-29: "buraya her seferinde YENI hareketli bir animasyon ekle") ----
 0 olcu    : urunun etrafina olcu cizgileri cizilir (en/boy cm)
 1 tarama  : lazer cizgisi urunu asagi-yukari tarar, izgara + "SCAN" okumasi
 2 kadran  : solda ibreli gosterge, ibre degere oturur
 3 telefon : solda telefon, urunden telefona enerji, ekranda canli cubuklar
 4 kablo   : urunden cikan kablo soldaki isiticiya gider, akim akar, isitici isir
 5 patlama : urunden periyodik sok halkasi + kivilcim, donen hologram halkasi */
const EkHareket: React.FC<{ mod: number; ux: number; uy: number; UW: number; UH: number; isik: string; olcu?: [number, number] }> = ({ mod, ux, uy, UW, UH, isik, olcu }) => {
  const f = useCurrentFrame(); const c = tema().vurgu;
  const g = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...kl, easing: eo });
  const R = `rgb(${isik})`, gl = `drop-shadow(0 0 8px ${R})`;
  if (mod === 0) {
    const [en, boy] = olcu ?? [4.4, 7];
    const x0 = ux - UW * 0.42, x1 = ux + UW * 0.42, y0 = uy - UH * 0.5, y1 = uy + UH * 0.5, u = g(30, 60), v = g(50, 80);
    return <svg style={{ position: "absolute", inset: 0, overflow: "visible", filter: KONTUR }} width="100%" height="100%">
      <line x1={x0} x2={x0 + (x1 - x0) * u} y1={y1 + 40} y2={y1 + 40} stroke="#fff" strokeWidth={2.5} />
      <line x1={x0} x2={x0} y1={y1 + 28} y2={y1 + 52} stroke="#fff" strokeWidth={2.5} />
      <line x1={x1} x2={x1} y1={y1 + 28} y2={y1 + 52} stroke="#fff" strokeWidth={2.5} opacity={u} />
      <text x={(x0 + x1) / 2} y={y1 + 84} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={40} fill="#fff" opacity={u}>{String(en).replace(".", ",")} cm</text>
      <line x1={x0 - 50} x2={x0 - 50} y1={y1} y2={y1 - (y1 - y0) * v} stroke={c} strokeWidth={2.5} />
      <text x={x0 - 70} y={(y0 + y1) / 2} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={40} fill={c} opacity={v}>{String(boy).replace(".", ",")} cm</text>
    </svg>;
  }
  if (mod === 1) {
    const y = uy - UH * 0.5 + ((Math.sin(f / 18) + 1) / 2) * UH, u = g(20, 34);
    return <div style={{ position: "absolute", inset: 0, opacity: u }}>
      <div style={{ position: "absolute", left: ux - UW * 0.7, top: uy - UH * 0.55, width: UW * 1.4, height: UH * 1.1,
        backgroundImage: `linear-gradient(rgba(${isik},0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(${isik},0.12) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
      <div style={{ position: "absolute", left: ux - UW * 0.75, top: y, width: UW * 1.5, height: 3, background: R, boxShadow: `0 0 18px ${R}, 0 0 40px ${R}` }} />
      <div style={{ position: "absolute", left: ux - UW * 0.75, top: y - 60, width: UW * 1.5, height: 60, background: `linear-gradient(transparent, rgba(${isik},0.25))` }} />
      <div style={{ position: "absolute", left: 70, top: 940, fontFamily: F, fontVariationSettings: "'wght' 700, 'wdth' 75", fontSize: 22, letterSpacing: "0.3em", color: c, filter: KONTUR }}>
        SCAN · {String(Math.min(100, Math.round(f / 1.6))).padStart(3, "0")} %</div>
    </div>;
  }
  if (mod === 2) {
    const u = g(20, 36), val = 0.15 + 0.62 * g(30, 70) + 0.03 * Math.sin(f / 5), a = Math.PI * (1 + val), cx = 270, cy = 800, r = 190;
    return <svg style={{ position: "absolute", inset: 0, overflow: "visible", opacity: u, filter: KONTUR }} width="100%" height="100%">
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={6} />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`} fill="none" stroke={c} strokeWidth={8} style={{ filter: gl }} />
      {Array.from({ length: 11 }, (_, i) => { const b = Math.PI * (1 + i / 10);
        return <line key={i} x1={cx + (r - 18) * Math.cos(b)} y1={cy + (r - 18) * Math.sin(b)} x2={cx + (r - 4) * Math.cos(b)} y2={cy + (r - 4) * Math.sin(b)} stroke="#fff" strokeWidth={2} />; })}
      <line x1={cx} y1={cy} x2={cx + (r - 26) * Math.cos(a)} y2={cy + (r - 26) * Math.sin(a)} stroke="#fff" strokeWidth={4} />
      <circle cx={cx} cy={cy} r={9} fill="#fff" />
      <text x={cx} y={cy + 56} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={44} fill="#fff">{Math.round(val * 3680).toLocaleString("de-DE")} W</text>
    </svg>;
  }
  if (mod === 3) {
    const u = g(20, 36), px = 80, py = 440, pw = 290, ph = 540;
    return <div style={{ position: "absolute", inset: 0, opacity: u }}>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
        <path d={`M ${ux - UW * 0.3} ${uy} Q ${(ux + px + pw) / 2} ${uy - 160} ${px + pw} ${py + ph * 0.4}`} fill="none" stroke={R} strokeWidth={4}
          strokeDasharray="30 30" strokeDashoffset={-f * 6} style={{ filter: gl }} />
      </svg>
      <div style={{ position: "absolute", left: px, top: py, width: pw, height: ph, border: "3px solid rgba(255,255,255,0.85)", borderRadius: 30, background: "rgba(8,12,18,0.55)", filter: KONTUR }}>
        <div style={{ margin: "40px 18px 0", fontFamily: F, fontWeight: 800, fontSize: 30, color: "#fff" }}>{Math.round(1200 + 600 * (0.5 + 0.5 * Math.sin(f / 10))).toLocaleString("de-DE")} W</div>
        <div style={{ position: "absolute", left: 18, right: 18, bottom: 30, height: 200, display: "flex", alignItems: "flex-end", gap: 8 }}>
          {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ flex: 1, height: `${(25 + 65 * Math.abs(Math.sin(f / 14 + i * 0.9))) * g(30 + i * 3, 50 + i * 3)}%`,
            background: i === 7 ? c : "rgba(120,200,255,0.8)", borderRadius: 3 }} />)}
        </div>
      </div>
    </div>;
  }
  if (mod === 4) {
    const u = g(20, 40), hx = 240, hy = 780;
    const d = `M ${ux - UW * 0.1} ${uy + UH * 0.45} C ${ux - UW * 0.2} ${uy + UH * 0.9}, ${hx + 300} ${hy + 140}, ${hx + 70} ${hy + 40}`;
    const isi = g(45, 70) * (0.8 + 0.2 * Math.sin(f / 4));
    return <svg style={{ position: "absolute", inset: 0, overflow: "visible", opacity: u, filter: KONTUR }} width="100%" height="100%">
      <path d={d} fill="none" stroke="#e8e8e6" strokeWidth={9} strokeLinecap="round" />
      <path d={d} fill="none" stroke={R} strokeWidth={7} strokeDasharray="14 46" strokeDashoffset={-f * 8} strokeLinecap="round" style={{ filter: gl }} />
      <rect x={hx - 105} y={hy - 165} width={210} height={285} rx={24} fill="#eceae6" />
      <rect x={hx - 75} y={hy - 128} width={150} height={165} rx={10} fill={`rgba(255,${Math.round(120 + 60 * isi)},40,${0.25 + 0.75 * isi})`} style={{ filter: `drop-shadow(0 0 ${20 * isi}px #ff8a33)` }} />
      {[0, 1, 2, 3].map(i => <line key={i} x1={hx - 70} x2={hx + 70} y1={hy - 105 + i * 39} y2={hy - 105 + i * 39} stroke="rgba(60,30,10,0.6)" strokeWidth={3} />)}
    </svg>;
  }
  const T = (f % 50) / 50, u = g(20, 34);
  return <div style={{ position: "absolute", inset: 0, opacity: u }}>
    {[0, 0.5].map(k => { const t = (T + k) % 1, r = 60 + 420 * t;
      return <div key={k} style={{ position: "absolute", left: ux - r, top: uy - r, width: 2 * r, height: 2 * r, borderRadius: "50%",
        border: `3px solid rgba(${isik},${(1 - t) * 0.8})`, boxShadow: `0 0 30px rgba(${isik},${(1 - t) * 0.5})` }} />; })}
    {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + i, d = 80 + T * 380;
      return <div key={"k" + i} style={{ position: "absolute", left: ux + Math.cos(a) * d, top: uy + Math.sin(a) * d * 0.7, width: 10, height: 3, background: "#fff",
        transform: `rotate(${a}rad)`, opacity: 1 - T, boxShadow: `0 0 10px ${R}` }} />; })}
    <div style={{ position: "absolute", left: ux - UW * 0.75, top: uy - UH * 0.6, width: UW * 1.5, height: UH * 1.2, borderRadius: "50%",
      border: `2.5px solid ${R}`, transform: `rotateY(${f * 4}deg) rotateX(70deg)`, opacity: 0.7, filter: gl }} />
  </div>;
};

const FONT_CSS = `@font-face { font-family: "Archivo"; src: url("${staticFile("fonts/Archivo-VF.ttf")}"); font-weight: 100 900; font-stretch: 62% 125%; }`;
export const UrunCanliDeneme: React.FC = () => (<>
  <style>{FONT_CSS}</style>
  <UrunCanli urun="demo3b/urun.png" arka="demo3b/arka.png" oran={1073 / 1200}
    cagrilar={[{ metin: "4,4 cm", alt: "MINI · BLOCKIERT NICHTS" }, { metin: "", deger: 3680, birim: " W", alt: "16 A · AUCH FÜR DEN HEIZLÜFTER" }, { metin: "SMART LIFE", alt: "APP NUMMER ZWEI" }]}
    panel={{ baslik: "VERBRAUCH LIVE", deger: 1850, birim: "W" }} mod={Number((globalThis as { MOD?: number }).MOD ?? 0)} />
</>);
export const UrunCanliModlar: React.FC = () => {
  const f = useCurrentFrame();
  const m = Math.floor(f / 100);
  return (<><style>{FONT_CSS}</style>
    <Sequence from={m * 100} durationInFrames={100}>
      <UrunCanli urun="demo3b/urun.png" arka="demo3b/arka.png" oran={1073 / 1200} mod={m} olcu={[4.4, 5.2]}
        cagrilar={[{ metin: "4,4 cm", alt: "MINI · BLOCKIERT NICHTS" }, { metin: "", deger: 3680, birim: " W", alt: "16 A" }]}
        panel={{ baslik: "VERBRAUCH LIVE", deger: 1850, birim: "W" }} /></Sequence></>);
};
