/** Amazon listeleme sahneleri (Demo09b'den hatta tasindi, 2026-11-27): galeri 3B + Amazon karti uzerinde buyutec */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema } from "./tema";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const KONTUR = "drop-shadow(0 0 1px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,0.95)) drop-shadow(0 1px 4px rgba(0,0,0,0.85))";
const F = "Archivo, Arial, sans-serif";

/* AMAZON GALERISI 3B: listeleme resimleri egik duzlemde kart kart dizilir, kamera onlerinden suzulur */
export const AmazonGaleri3B: React.FC<{ resimler: string[]; baslik: string; dur: number }> = ({ resimler, baslik, dur }) => {
  const f = useCurrentFrame(); const { width: W, height: H } = useVideoConfig();
  // kayma resim sayisina gore: 2-3 resimde sona dogru ekran bos kaliyordu
  // 2026-12-04 (15 Gasheizung, kullanici): "ice kayan sayfalar yavas" -> kayma ~1,6 kat + kameraya dogru yaklasma (sag taraf bos kalmasin)
  const yol = Math.max(220, resimler.length * 470 - 1100) * 1.6;
  const kay = interpolate(f, [0, dur], [resimler.length <= 3 ? 480 : 340, (resimler.length <= 3 ? 480 : 340) - yol]);
  const yak = interpolate(f, [0, dur], [-120, 0]);
  const c = tema().vurgu;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #1a2230, #05070a)", perspective: 1400, perspectiveOrigin: "50% 40%" }}>
      <div style={{ position: "absolute", top: H * 0.08, width: "100%", textAlign: "center", filter: KONTUR, opacity: interpolate(f, [4, 18], [0, 1], kl) }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 700, 'wdth' 75", fontSize: 30, letterSpacing: "0.3em", color: c }}>{baslik}</div>
      </div>
      <div style={{ position: "absolute", left: W * 0.1, top: H * 0.24, transformStyle: "preserve-3d", transform: `rotateY(-28deg) rotateX(6deg) translateX(${kay}px) translateZ(${yak}px)` }}>
        {resimler.map((r, i) => {
          const u = interpolate(f, [4 + i * 5, 22 + i * 5], [0, 1], { ...kl, easing: eo });
          return <div key={i} style={{ position: "absolute", left: i * 470, top: 0, width: 430, height: 560, transform: `translateZ(${(1 - u) * -300}px) translateY(${(1 - u) * 60}px)`,
            opacity: u, borderRadius: 10, overflow: "hidden", background: "#fff", boxShadow: "0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.25)" }}>
            <Img src={staticFile(r)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>;
        })}
      </div>
    </AbsoluteFill>);
};

/* AMAZON KARTI + BUYUTEC: dikey listeleme resmi kart olarak durur, buyutec resmin icindeki iddiaya iner */
export const AmazonKartBuyutec: React.FC<{ src: string; iw: number; ih: number; nx: number; ny: number; etiket: string; alt?: string; dur: number }> =
  ({ src, iw, ih, nx, ny, etiket, alt, dur }) => {
  const f = useCurrentFrame(); const { width: W, height: H } = useVideoConfig();
  // yatay resim (Clore 871x562) soldan tasiyordu: genislik ekranin %52'siyle sinirli
  const KH = Math.min(H * 0.84, W * 0.52 * ih / iw), KW = KH * iw / ih, kx = Math.max(W * 0.04, W * 0.3 - KW / 2), ky = (H - KH) / 2;
  const gir = interpolate(f, [0, 16], [0, 1], { ...kl, easing: eo });
  const ac = interpolate(f, [24, 40], [0, 1], { ...kl, easing: eo });
  const sx = kx + nx * KW, sy = ky + ny * KH, R = 150 * ac, m = 2.6;
  const et = interpolate(f, [38, 54], [0, 1], { ...kl, easing: eo });
  const ex = W * 0.6, ey = H * 0.42;
  return (
    <AbsoluteFill style={{ perspective: 1600 }}>
      <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(30px) brightness(0.4)" }} />
      <div style={{ position: "absolute", left: kx, top: ky, width: KW, height: KH, borderRadius: 10, overflow: "hidden", opacity: gir,
        transform: `rotateY(${8 * (1 - gir) + 6 + f * 0.02}deg) translateY(${(1 - gir) * 50}px)`, boxShadow: "0 40px 90px rgba(0,0,0,0.7)", filter: `brightness(${1 - 0.25 * ac})` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%" }} />
      </div>
      {R > 1 && <div style={{ position: "absolute", left: sx - R, top: sy - R, width: R * 2, height: R * 2, borderRadius: "50%", overflow: "hidden",
        boxShadow: "0 0 0 3px rgba(255,255,255,0.95), 0 0 0 9px rgba(0,0,0,0.25), 0 20px 50px rgba(0,0,0,0.6)", background: "#000",
        backgroundImage: `url(${staticFile(src)})`, backgroundSize: `${KW * m}px ${KH * m}px`, backgroundPosition: `${R - nx * KW * m}px ${R - ny * KH * m}px` }} />}
      <svg width={W} height={H} style={{ position: "absolute", filter: KONTUR }}>
        {et > 0 && <polyline points={`${sx + R * 0.9},${sy - R * 0.3} ${sx + R + (ex - sx - R) * et},${sy - R * 0.3 + (ey - sy + R * 0.3) * et} ${ex + 40 * et},${ey}`} fill="none" stroke="#fff" strokeWidth={2.5} />}
      </svg>
      <div style={{ position: "absolute", left: ex + 56, top: ey - 74, opacity: et, transform: `translateY(${(1 - et) * 16}px)`, filter: KONTUR }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 830, 'wdth' 68", fontSize: 76, color: "#fff", lineHeight: 1 }}>{etiket}</div>
        {alt && <div style={{ marginTop: 10, fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 26, letterSpacing: "0.18em", color: (tema().yazi ?? tema().vurgu) }}>{alt}</div>}
      </div>
    </AbsoluteFill>);
};


/* AMAZON IKILI 3B: iki Amazon resmi 3B panel olarak yer degistirir (Clore videosundaki gecis) — biri kuculup sola cekilir,
   digeri sagdan gelip buyur; zeminde yansima, ustte etiket. Kullanici: "bunu amazon resimlerinde de kullan, iki resim koy" */
export const AmazonIkili3B: React.FC<{ a: string; b: string; etiket: string; alt?: string; dur: number }> = ({ a, b, etiket, alt, dur }) => {
  const f = useCurrentFrame(); const { width: W, height: H } = useVideoConfig();
  const c = tema().vurgu;
  const gir = interpolate(f, [0, 14], [0, 1], { ...kl, easing: eo });
  const t = interpolate(f, [dur * 0.32, dur * 0.32 + 45], [0, 1], { ...kl, easing: Easing.inOut(Easing.cubic) });
  const KH = H * 0.68;
  const kart = (src: string, x: number, s: number, ry: number, op: number) => (
    <div style={{ position: "absolute", left: W / 2 + x - KH * 0.4, top: H * 0.15, height: KH, width: KH * 0.8, opacity: op,
      transform: `perspective(1700px) scale(${s}) rotateY(${ry}deg)`, transformOrigin: "50% 50%",
      WebkitBoxReflect: "below 8px linear-gradient(transparent 60%, rgba(255,255,255,0.3))",
      boxShadow: "0 40px 90px rgba(0,0,0,0.7)", borderRadius: 8, overflow: "hidden", background: "#fff" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </div>);
  const s1 = interpolate(t, [0, 0.45, 1], [1, 0.62, 0.62]), x1 = -W * 0.27 * t, r1 = 34 * Math.min(1, t * 1.6);
  const s2 = interpolate(t, [0, 0.55, 1], [0.62, 0.62, 1]), x2 = W * 0.27 * (1 - t) + W * 0.45 * (1 - Math.min(1, t * 3)), r2 = -34 * Math.min(1, (1 - t) * 1.6);
  const et = interpolate(f, [dur * 0.32 + 40, dur * 0.32 + 58], [0, 1], { ...kl, easing: eo });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2b2f36 0%, #111317 55%, #050607 100%)", opacity: gir }}>
      {kart(b, x2 + W * 0.0, s2, r2, interpolate(t, [0, 0.15], [0, 1], kl))}
      {kart(a, x1, s1 * (0.92 + 0.08 * gir), r1, 1)}
      <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.04, textAlign: "center", opacity: et, transform: `translateY(${(1 - et) * -14}px)`, filter: KONTUR }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 830, 'wdth' 68", fontSize: 64, color: "#fff", lineHeight: 1 }}>{etiket}</div>
        {alt && <div style={{ marginTop: 8, fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 24, letterSpacing: "0.18em", color: c }}>{alt}</div>}
      </div>
    </AbsoluteFill>);
};

/* AKIS + BUYUTEC (kullanici fikri, 2026-11-28): Amazon resimleri yan yana AKAR, akis DURUR, secilen resim ONE GELIP buyur,
   sonra mercek o resmin icindeki iddiaya iner. Digerleri geride kararir. */
export const AmazonAkisBuyutec: React.FC<{ resimler: string[]; sec: number; iw: number; ih: number; nx: number; ny: number; etiket: string; alt?: string; dur: number; capraz?: boolean }> =
  ({ resimler, sec, iw, ih, nx, ny, etiket, alt, capraz, dur }) => {
  const f = useCurrentFrame(); const { width: W, height: H } = useVideoConfig();
  const c = tema().vurgu;
  const dur1 = interpolate(f, [0, 24], [0, 1], { ...kl, easing: Easing.out(Easing.quad) });   // yan: akis durur
  const one = capraz ? 0 : interpolate(f, [28, 44], [0, 1], { ...kl, easing: Easing.inOut(Easing.cubic) }); // secilen one gelir
  const ac = capraz ? 0 : interpolate(f, [48, 60], [0, 1], { ...kl, easing: eo });                         // mercek
  const et = capraz ? interpolate(f, [6, 20], [0, 1], kl) : interpolate(f, [58, 72], [0, 1], { ...kl, easing: eo });
  // secilen kartin son hali (kart+buyutec duzeni)
  const KH = Math.min(H * 0.82, W * 0.5 * ih / iw), KW = KH * iw / ih, kx = Math.max(W * 0.04, W * 0.3 - KW / 2), ky = (H - KH) / 2;
  // yan: kartlar yatay akar. capraz (kullanici 2026-11-28): GALERININ AYNI EGIK DUZLEMI (rotateY -28, rotateX 6, perspektif 1400),
  // kartlar sagdan gelip sola-iceri akar ve durur; secilen kart duzlemden cikip one gelir. Derinligi BUYUTME — kullanici galerideki kadarini istedi.
  const CW = H * 0.46 * 0.8, CH = H * 0.46, ARA = CW + 40;
  const GW = 430, GH = 560, GA = 470, PL = { x: W * 0.1, y: H * 0.24 }, PO = { x: W / 2, y: H * 0.4 }, PP = 1400;
  const rY = 28 * Math.PI / 180, rX = 6 * Math.PI / 180;
  // capraz DURMAZ, YAVASLAMAZ: plan boyunca sabit hizla iceri akar, sonraki plana akarken gecer (kullanici 2026-11-28)
  const kay = 640 - (sec * GA + GW / 2) + 375 - f * 6;   // AGIR CEKIM: 6 px/kare, hic durmaz
  const proj = (X: number, Y: number) => { const x = X + kay, y1 = Y * Math.cos(rX), z1 = Y * Math.sin(rX);
    const x2 = x * Math.cos(rY) - z1 * Math.sin(rY), z2 = x * Math.sin(rY) + z1 * Math.cos(rY);
    const k = PP / (PP - z2); return { x: PO.x + (PL.x + x2 - PO.x) * k, y: PO.y + (PL.y + y1 - PO.y) * k }; };
  const yanX = (i: number) => W / 2 - CW / 2 + (i - sec) * ARA + (1 - dur1) * W * 0.9;
  let k0 = { x: yanX(sec), y: (H - CH) / 2, w: CW, h: CH };
  if (capraz) { const a1 = proj(sec * GA, 0), a2 = proj(sec * GA + GW, GH); k0 = { x: a1.x, y: a1.y, w: a2.x - a1.x, h: a2.y - a1.y }; }
  const cx = k0.x + (kx - k0.x) * one, cy = k0.y + (ky - k0.y) * one, cw = k0.w + (KW - k0.w) * one, ch = k0.h + (KH - k0.h) * one;
  const cry = capraz ? -28 * (1 - one) : 0;
  const sx = kx + nx * KW, sy = ky + ny * KH, R = 150 * ac, m = 2.6;
  const ex = W * 0.6, ey = H * 0.42;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #232831 0%, #0d0f13 60%, #040506 100%)" }}>
      {capraz ? (
        <AbsoluteFill style={{ perspective: PP, perspectiveOrigin: "50% 40%" }}>
          <div style={{ position: "absolute", left: PL.x, top: PL.y, transformStyle: "preserve-3d", transform: `rotateY(-28deg) rotateX(6deg) translateX(${kay}px)` }}>
            {/* 13 part05 (kullanici): secilen resim listenin sonundaysa sagda kart kalmiyor, akis sola kaydikca ekran BOS kaliyordu.
                Kartlar iki yone DONGUYLE tekrar edilir: plan boyunca ekran dolu. */}
            {Array.from({ length: resimler.length * 3 + 8 }, (_, j) => j - resimler.length - 4).map(i => ({ i, r: resimler[((i % resimler.length) + resimler.length) % resimler.length] })).map(({ i, r }) => (
              <div key={i} style={{ position: "absolute", left: i * GA, top: 0, width: GW, height: GH, borderRadius: 10, overflow: "hidden", background: "#fff",
                opacity: i === sec ? 1 : 1 - 0.75 * one, filter: i === sec ? undefined : `blur(${one * 6}px)`,
                boxShadow: "0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.25)" }}>
                <Img src={staticFile(r)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>))}
          </div>
        </AbsoluteFill>
      ) : resimler.map((r, i) => i === sec ? null : (
        <div key={i} style={{ position: "absolute", left: yanX(i), top: (H - CH) / 2, width: CW, height: CH, borderRadius: 8, overflow: "hidden", background: "#fff",
          opacity: 1 - 0.75 * one, filter: `blur(${one * 6}px)`, transform: `scale(${1 - 0.12 * one})`,
          WebkitBoxReflect: "below 8px linear-gradient(transparent 62%, rgba(255,255,255,0.25))", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
          <Img src={staticFile(r)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>))}
      {(!capraz || one > 0) && <AbsoluteFill style={{ perspective: 1400 }}>
        <div style={{ position: "absolute", left: cx, top: cy, width: cw, height: ch, borderRadius: 8, overflow: "hidden", background: "#fff",
          transform: cry ? `rotateY(${cry}deg)` : undefined,
          boxShadow: `0 40px 90px rgba(0,0,0,0.7), 0 0 ${30 * one}px rgba(255,255,255,${0.15 * one})`, filter: `brightness(${1 - 0.22 * ac})`,
          WebkitBoxReflect: !capraz && one < 0.99 ? "below 8px linear-gradient(transparent 62%, rgba(255,255,255,0.25))" : undefined }}>
          <Img src={staticFile(resimler[sec])} style={{ width: "100%", height: "100%", objectFit: one > 0.98 ? "fill" : "contain" }} />
        </div>
      </AbsoluteFill>}
      {R > 1 && <div style={{ position: "absolute", left: sx - R, top: sy - R, width: R * 2, height: R * 2, borderRadius: "50%", overflow: "hidden",
        boxShadow: "0 0 0 3px rgba(255,255,255,0.95), 0 0 0 9px rgba(0,0,0,0.25), 0 20px 50px rgba(0,0,0,0.6)", background: "#000",
        backgroundImage: `url(${staticFile(resimler[sec])})`, backgroundSize: `${KW * m}px ${KH * m}px`, backgroundPosition: `${R - nx * KW * m}px ${R - ny * KH * m}px` }} />}
      <svg width={W} height={H} style={{ position: "absolute", filter: KONTUR }}>
        {et > 0 && !capraz && <polyline points={`${sx + R * 0.9},${sy - R * 0.3} ${sx + R + (ex - sx - R) * et},${sy - R * 0.3 + (ey - sy + R * 0.3) * et} ${ex + 40 * et},${ey}`} fill="none" stroke="#fff" strokeWidth={2.5} />}
      </svg>
      <div style={{ position: "absolute", left: capraz ? 0 : ex + 56, top: capraz ? H * 0.06 : ey - 74, width: capraz ? W : undefined, textAlign: capraz ? "center" : undefined,
        opacity: et, transform: `translateY(${(1 - et) * 16}px)`, filter: KONTUR }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 830, 'wdth' 68", fontSize: 76, color: "#fff", lineHeight: 1 }}>{etiket}</div>
        {alt && <div style={{ marginTop: 10, fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 26, letterSpacing: "0.18em", color: c }}>{alt}</div>}
      </div>
    </AbsoluteFill>);
};

