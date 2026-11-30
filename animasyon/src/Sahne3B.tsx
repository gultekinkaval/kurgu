/**
 * GERCEK 3B SAHNELER (@remotion/three) — Flow videosunun yerine gecen, konuyu kendisi anlatan sahneler (kullanici 2026-11-29).
 * Birim: santimetre. Bes priz kodla modellenir (sekil/renk/olcu gercek), sahneler rakam alir.
 *
 *   takma     fis duvar prizine girer, pimler deliğe oturur, durum isigi yanar          {urun, etiket, alt}
 *   asiriyuk  prizden cihaza akim akar; cihaz W > sinir ise role atar, isik kirmizi     {urun, sinir, cihaz, cihazAd}
 *   ciftpriz  iki fis cift prize girer; genislik > aralik ise ikincisi carpar           {urun, genislik, etiket, alt}
 *   boy       bes priz gercek olcusuyle yan yana, kamera boyunca kayar                  {secili, etiket}
 */
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { tema } from "./tema";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = Easing.out(Easing.cubic);
const eio = Easing.inOut(Easing.cubic);
const F = "Archivo, Arial, sans-serif";
const sayiDe = (x: number) => Math.round(x).toLocaleString("de-DE");

/* ------------------------------------------------------------------ prizler */
type Model = { ad: string; sekil: "kare" | "silindir"; w: number; h: number; d: number; renk: string; ikinci?: string; isik: string; ozel?: "dugme" | "seffaf" | "serit" | "halka" };
export const PRIZLER: Record<string, Model> = {
  p01: { ad: "TAPO P110", sekil: "kare", w: 5.3, h: 7.4, d: 4.2, renk: "#f2f4f6", isik: "#39ff8f" },
  p02: { ad: "SONOFF", sekil: "silindir", w: 5.0, h: 5.0, d: 6.1, renk: "#f4f5f6", ikinci: "#a9adb2", isik: "#ffffff", ozel: "halka" },
  p03: { ad: "EIGHTREE", sekil: "silindir", w: 4.4, h: 4.4, d: 5.2, renk: "#1d1f22", isik: "#2f8cff", ozel: "serit" },
  p04: { ad: "ANTELA", sekil: "silindir", w: 5.0, h: 5.0, d: 5.6, renk: "#f5f6f7", isik: "#2f9bff", ozel: "dugme" },
  p05: { ad: "SHELLY", sekil: "silindir", w: 4.4, h: 4.4, d: 7.0, renk: "#151618", isik: "#7fd0ff", ozel: "seffaf" },
};

const yuvarlakKutu = (w: number, h: number, d: number, r: number) => {
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const b = Math.min(0.35, r * 0.4);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 14 });
  g.translate(0, 0, -(d - 2 * b) / 2); return g;
};

/* Schuko yuzu (fisin onunde): cukur + iki delik + topraklama tirnaklari. z: on yuz */
const SchukoYuz: React.FC<{ r: number; z: number; renk: string }> = ({ r, z, renk }) => (
  <group position={[0, 0, z]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r, r, 0.12, 64]} /><meshStandardMaterial color={renk} roughness={0.55} /></mesh>
    <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r * 0.86, r * 0.86, 0.14, 64]} /><meshStandardMaterial color="#9da3a9" roughness={0.7} /></mesh>
    {[-0.95, 0.95].map(x => <mesh key={x} position={[x, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.26, 0.26, 0.1, 24]} /><meshStandardMaterial color="#1a1c1f" /></mesh>)}
    {[-1, 1].map(y => <mesh key={y} position={[0, y * r * 0.8, 0.03]}><boxGeometry args={[0.9, 0.18, 0.1]} /><meshStandardMaterial color="#c9ced3" metalness={0.9} roughness={0.25} /></mesh>)}
  </group>
);

export const PrizModel: React.FC<{ m: Model; isik?: string; isikGuc?: number; pim?: boolean }> = ({ m, isik, isikGuc = 1, pim = true }) => {
  const govde = useMemo(() => m.sekil === "kare" ? yuvarlakKutu(m.w, m.h, m.d, 0.9) : null, [m]);
  const R = m.w / 2, zOn = m.d / 2;
  const mat = <meshPhysicalMaterial color={m.renk} roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.3} />;
  const li = isik ?? m.isik;
  return (
    <group>
      {govde ? <mesh geometry={govde} castShadow receiveShadow>{mat}</mesh>
        : <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[R, R * 0.97, m.d, 72]} />{mat}</mesh>}
      {m.ozel === "halka" && <mesh position={[0, 0, zOn - 0.25]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[R * 1.01, R * 1.01, 0.55, 72]} /><meshStandardMaterial color={m.ikinci} roughness={0.5} /></mesh>}
      {m.ozel === "seffaf" && <mesh position={[0, 0, zOn - 0.35]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[R * 1.03, R * 1.03, 0.75, 72, 1, true]} /><meshPhysicalMaterial color="#cfe8ff" transmission={0.9} roughness={0.05} thickness={0.3} transparent opacity={0.55} /></mesh>}
      <SchukoYuz r={Math.min(m.w, m.h) * 0.39} z={zOn + 0.02} renk={m.sekil === "kare" ? "#e9ecef" : m.renk} />
      {/* durum isigi */}
      {m.ozel === "serit"
        ? <mesh position={[R * 0.98, -0.2, 0.4]}><boxGeometry args={[0.08, 0.9, 0.18]} /><meshStandardMaterial color={li} emissive={li} emissiveIntensity={2.5 * isikGuc} /></mesh>
        : m.ozel === "dugme"
          ? <mesh position={[0, R * 0.55, zOn + 0.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.08, 32]} /><meshStandardMaterial color={li} emissive={li} emissiveIntensity={1.6 * isikGuc} /></mesh>
          : <mesh position={m.sekil === "kare" ? [0, m.h / 2 - 0.7, zOn + 0.04] : [R * 0.6, -R * 0.62, zOn - 0.6]}><sphereGeometry args={[0.13, 16, 16]} /><meshStandardMaterial color={li} emissive={li} emissiveIntensity={3 * isikGuc} /></mesh>}
      {m.sekil === "kare" && <mesh position={[-m.w / 2 - 0.02, 0.4, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.45, 0.45, 0.12, 32]} /><meshStandardMaterial color="#e4e7ea" /></mesh>}
      {/* arka pimler */}
      {pim && [-0.95, 0.95].map(x => <mesh key={x} position={[x, 0, -m.d / 2 - 0.95]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 1.9, 24]} /><meshStandardMaterial color="#cfd3d6" metalness={1} roughness={0.18} /></mesh>)}
    </group>
  );
};

/* duvar prizi (cerceve + cukur) z=0 duvar yuzeyi */
const DuvarPriz: React.FC<{ x?: number }> = ({ x = 0 }) => (
  <group position={[x, 0, 0]}>
    <mesh position={[0, 0, 0.35]} castShadow receiveShadow><boxGeometry args={[8, 8, 0.7]} /><meshStandardMaterial color="#f1f2f0" roughness={0.45} /></mesh>
    <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[2.5, 2.5, 0.05, 64]} /><meshStandardMaterial color="#e6e7e4" /></mesh>
    <mesh position={[0, 0, 0.7]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[2.0, 2.0, 0.2, 64]} /><meshStandardMaterial color="#b9bcb8" /></mesh>
    {[-0.95, 0.95].map(dx => <mesh key={dx} position={[dx, 0, 0.78]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.28, 0.28, 0.06, 24]} /><meshStandardMaterial color="#141516" /></mesh>)}
  </group>
);

const Duvar: React.FC = () => (
  <mesh position={[0, 0, -0.01]} receiveShadow><planeGeometry args={[200, 120]} /><meshStandardMaterial color="#8c867d" roughness={0.92} /></mesh>
);

const Kamera: React.FC<{ p: [number, number, number]; h: [number, number, number] }> = ({ p, h }) => {
  const { camera } = useThree(); camera.position.set(...p); camera.lookAt(...h); return null;
};

const Isiklar: React.FC<{ vurgu?: string }> = ({ vurgu = "#5ab8ff" }) => (<>
  <ambientLight intensity={0.16} />
  <spotLight position={[10, 26, 34]} angle={0.42} penumbra={0.85} intensity={1600} decay={2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
  <pointLight position={[16, 4, -2]} intensity={90} color="#ffd6a8" distance={40} />
  <directionalLight position={[18, 22, 30]} intensity={0.5} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
    shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
  <pointLight position={[-14, 6, 14]} intensity={180} color={vurgu} distance={60} />
</>);

/* HTML etiket — konturlu, kutusuz (animasyon-arkasi-bos kurali) */
const Etiket: React.FC<{ ust?: string; alt?: string; op: number; renk?: string; sag?: boolean }> = ({ ust, alt, op, renk, sag }) => (
  <div style={{ position: "absolute", top: "11%", [sag ? "right" : "left"]: "6%", opacity: op, transform: `translateY(${(1 - op) * 14}px)`,
    filter: "drop-shadow(0 0 1px rgba(0,0,0,0.95)) drop-shadow(0 3px 10px rgba(0,0,0,0.8))", textAlign: sag ? "right" : "left" } as React.CSSProperties}>
    {ust && <div style={{ fontFamily: F, fontVariationSettings: "'wght' 820, 'wdth' 70", fontSize: 72, color: renk ?? "#fff", lineHeight: 1 }}>{ust}</div>}
    {alt && <div style={{ marginTop: 10, fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 26, letterSpacing: "0.16em", color: (tema().yazi ?? tema().vurgu) }}>{alt}</div>}
  </div>
);

const Zemin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (<AbsoluteFill style={{ background: "#0b0f14" }}>
    <ThreeCanvas width={width} height={height} shadows camera={{ fov: 32, near: 0.5, far: 400 }}>{children}</ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>);
};

/* ------------------------------------------------------------------ 1. TAKMA */
export const Takma3B: React.FC<{ urun: string; etiket?: string; alt?: string }> = ({ urun, etiket, alt }) => {
  const f = useCurrentFrame(); const { durationInFrames: D } = useVideoConfig(); const m = PRIZLER[urun] ?? PRIZLER.p01;
  const gir = interpolate(f, [8, D * 0.5], [0, 1], { ...kl, easing: eio });
  const z = 0.7 + m.d / 2 + 1.9 * 0 + (1 - gir) * 22;          // pimler duvar prizine gomulur (son konum: govde arkasi cerceveye dayali)
  const ryaw = (1 - gir) * 0.9;
  const yan = interpolate(f, [D * 0.5, D * 0.58], [0, 1], kl);
  const kx = interpolate(f, [0, D], [-16, 9]), kz = interpolate(f, [0, D], [34, 26]);
  return (<AbsoluteFill>
    <Zemin>
      <Kamera p={[kx, 4, kz]} h={[0, 0, 2]} /><Isiklar />
      <Duvar /><DuvarPriz />
      <group position={[0, 0, z + 0.7]} rotation={[0, ryaw, 0]}><PrizModel m={m} isikGuc={yan} /></group>
    </Zemin>
    <Etiket ust={etiket} alt={alt} op={interpolate(f, [D * 0.55, D * 0.68], [0, 1], kl)} />
  </AbsoluteFill>);
};

/* ------------------------------------------------------------------ 2. ASIRI YUK */
export const AsiriYuk3B: React.FC<{ urun: string; sinir: number; cihaz: number; cihazAd?: string }> = ({ urun, sinir, cihaz, cihazAd = "HEIZLÜFTER" }) => {
  const f = useCurrentFrame(); const { durationInFrames: D } = useVideoConfig(); const m = PRIZLER[urun] ?? PRIZLER.p01;
  const asar = cihaz > sinir;
  const yuk = interpolate(f, [12, D * 0.55], [0, cihaz], { ...kl, easing: eo });
  // akimin sinira ulastigi kare: role tam orada atar
  let tKes = 9999;
  if (asar) for (let k = 0; k < D; k++) { if (interpolate(k, [12, D * 0.55], [0, cihaz], { ...kl, easing: eo }) >= sinir) { tKes = k; break; } }
  const kesik = f >= tKes;
  const kesT = interpolate(f, [tKes, tKes + 6], [0, 1], kl);
  const zPriz = 0.7 + m.d / 2 + 0.7;
  // kablo: prizin altindan yere, yerde isitiriciya
  const egri = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -m.h / 2, zPriz), new THREE.Vector3(0, -9, zPriz + 1), new THREE.Vector3(4, -12.4, 8), new THREE.Vector3(14, -12.4, 10), new THREE.Vector3(18, -9, 10)]), [m, zPriz]);
  const kablo = useMemo(() => new THREE.TubeGeometry(egri, 80, 0.32, 10, false), [egri]);
  const akis = Array.from({ length: 14 }, (_, i) => ((f * 0.012 + i / 14) % 1));
  const izgara = kesik ? Math.max(0, 1 - kesT) : interpolate(yuk, [0, Math.min(cihaz, sinir)], [0.15, 1], kl);
  const renk = kesik ? "#ff3b3b" : (asar ? "#ffb02e" : "#39ff8f");
  const kx = interpolate(f, [0, D], [-6, 6]);
  return (<AbsoluteFill>
    <Zemin>
      <Kamera p={[8 + kx, 1, 56]} h={[8, -4, 4]} /><Isiklar vurgu={kesik ? "#ff4a4a" : "#5ab8ff"} />
      <Duvar /><DuvarPriz />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -12.8, 20]} receiveShadow><planeGeometry args={[200, 60]} /><meshStandardMaterial color="#6b5440" roughness={0.6} /></mesh>
      <group position={[0, 0, zPriz]}><PrizModel m={m} isik={renk} isikGuc={1} pim={false} /></group>
      <mesh geometry={kablo} castShadow><meshStandardMaterial color="#f0f0ee" roughness={0.5} /></mesh>
      {!kesik && akis.map((t, i) => { const p = egri.getPoint(t); return <mesh key={i} position={p}><sphereGeometry args={[0.42, 12, 12]} />
        <meshBasicMaterial color="#7cc6ff" transparent opacity={0.85} /></mesh>; })}
      {/* isitici: kutu + turuncu izgara */}
      <group position={[20, -6.4, 10]} rotation={[0, -0.5, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[9, 12, 6]} /><meshStandardMaterial color="#eeeeec" roughness={0.4} /></mesh>
        <mesh position={[0, 0.8, 3.02]}><planeGeometry args={[6.6, 7.4]} /><meshStandardMaterial color="#2a1a10" emissive="#ff7a1a" emissiveIntensity={2.6 * izgara} /></mesh>
        <pointLight position={[0, 0.8, 6]} intensity={120 * izgara} color="#ff8a33" distance={30} />
      </group>
    </Zemin>
    {/* sinir gostergesi */}
    <div style={{ position: "absolute", left: "6%", top: "10%", width: 640, filter: "drop-shadow(0 0 1px rgba(0,0,0,0.95)) drop-shadow(0 3px 10px rgba(0,0,0,0.8))" }}>
      <div style={{ fontFamily: F, fontVariationSettings: "'wght' 700, 'wdth' 75", fontSize: 22, letterSpacing: "0.2em", color: (tema().yazi ?? tema().vurgu) }}>
        GRENZE {sayiDe(sinir)} W · {cihazAd}</div>
      <div style={{ position: "relative", height: 26, marginTop: 12, border: "1.5px solid rgba(255,255,255,0.6)", borderRadius: 4 }}>
        <div style={{ position: "absolute", left: 2, top: 2, bottom: 2, width: `${Math.min(99, (Math.min(yuk, cihaz) / Math.max(cihaz, sinir) / 1.12) * 100)}%`, background: renk, borderRadius: 3, boxShadow: `0 0 12px ${renk}` }} />
        <div style={{ position: "absolute", top: -8, bottom: -8, left: `${(sinir / Math.max(cihaz, sinir) / 1.12) * 100}%`, width: 3, background: "#fff" }} />
      </div>
      <div style={{ marginTop: 14, fontFamily: F, fontVariationSettings: "'wght' 820, 'wdth' 68", fontSize: 64, lineHeight: 1, color: kesik ? "#ff5c5c" : "#fff" }}>
        {kesik ? "ÜBERLAST · AUS" : `${sayiDe(Math.round(yuk / 10) * 10)} W`}</div>
      {!asar && f > D * 0.6 && <div style={{ marginTop: 8, fontFamily: F, fontVariationSettings: "'wght' 760, 'wdth' 72", fontSize: 40, color: "#39ff8f" }}>PASST</div>}
    </div>
  </AbsoluteFill>);
};

/* ------------------------------------------------------------------ 3. CIFT PRIZ */
export const CiftPriz3B: React.FC<{ urun: string; genislik?: number; etiket?: string; alt?: string }> = ({ urun, genislik, etiket, alt }) => {
  const f = useCurrentFrame(); const { durationInFrames: D } = useVideoConfig(); const m0 = PRIZLER[urun] ?? PRIZLER.p03;
  const m = { ...m0, w: genislik ?? m0.w, h: m0.sekil === "kare" ? m0.h : (genislik ?? m0.w) };
  const ARA = 4.8, x1 = -ARA / 2 - 2.4, x2 = ARA / 2 + 2.4;        // iki duvar prizi merkezleri: 9,6 cm (cift cerceve)
  const carp = m.w > ARA + 4.8 - 0.01 ? true : m.w > 4.8;            // tek cerceve icinde bitisik dose araligi ~4,8 cm
  const zSon = 0.7 + m.d / 2 + 0.7;
  const g1 = interpolate(f, [6, D * 0.35], [0, 1], { ...kl, easing: eio });
  const g2 = interpolate(f, [D * 0.35, D * 0.65], [0, carp ? 0.55 : 1], { ...kl, easing: eio });
  const sars = carp && f > D * 0.65 ? Math.sin(f * 1.4) * 0.08 * Math.max(0, 1 - (f - D * 0.65) / 12) : 0;
  const kx = interpolate(f, [0, D], [-10, 8]);
  return (<AbsoluteFill>
    <Zemin>
      <Kamera p={[kx, 6, 40]} h={[0, 0, 2]} /><Isiklar vurgu={carp && f > D * 0.65 ? "#ff4a4a" : "#5ab8ff"} />
      <Duvar />
      <mesh position={[0, 0, 0.35]} castShadow receiveShadow><boxGeometry args={[17.5, 9, 0.7]} /><meshStandardMaterial color="#f1f2f0" roughness={0.45} /></mesh>
      <DuvarPriz x={-ARA / 2 - 0.05} /><DuvarPriz x={ARA / 2 + 0.05} />
      <group position={[-ARA / 2 - 0.05, 0, zSon + (1 - g1) * 20]}><PrizModel m={m} /></group>
      <group position={[ARA / 2 + 0.05 + sars, 0, zSon + (1 - g2) * 20]}><PrizModel m={m} isik={carp ? "#ff3b3b" : undefined} /></group>
      {carp && f > D * 0.62 && <mesh position={[0, 0, zSon + 4]}><boxGeometry args={[Math.max(0.2, m.w - ARA), m.h * 0.9, 0.4]} />
        <meshBasicMaterial color="#ff3b3b" transparent opacity={0.45 + 0.3 * Math.sin(f / 3)} /></mesh>}
    </Zemin>
    <Etiket ust={etiket ?? `${String(m.w).replace(".", ",")} cm`} alt={alt ?? (carp ? "WIRD ENG" : "PASSEN NEBENEINANDER")} op={interpolate(f, [D * 0.62, D * 0.74], [0, 1], kl)}
      renk={carp ? "#ff6b6b" : "#6bffad"} />
  </AbsoluteFill>);
};

/* ------------------------------------------------------------------ 4. BOY */
export const Boy3B: React.FC<{ secili?: string; etiket?: string; alt?: string }> = ({ secili, etiket, alt }) => {
  const f = useCurrentFrame(); const { durationInFrames: D } = useVideoConfig();
  const sira = ["p05", "p03", "p02", "p04", "p01"];
  let x = 0; const yer = sira.map(k => { const w = PRIZLER[k].w; const c = x + w / 2; x += w + 2.6; return c; });
  const orta = (x - 2.6) / 2;
  const kx = interpolate(f, [0, D], [-5, 5]);
  return (<AbsoluteFill>
    <Zemin>
      <Kamera p={[orta + kx, 10, 46]} h={[orta, 2.5, 0]} /><Isiklar />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[orta, 0, 0]} receiveShadow><planeGeometry args={[120, 60]} /><meshStandardMaterial color="#3a2a1e" roughness={0.35} metalness={0.1} /></mesh>
      {sira.map((k, i) => { const m = PRIZLER[k]; const sec = k === secili; const up = interpolate(f, [6 + i * 6, 22 + i * 6], [0, 1], { ...kl, easing: eo });
        return <group key={k} position={[yer[i] - 0, m.h / 2 + (sec ? 0.6 * Math.sin(f / 9) + 0.6 : 0), (1 - up) * -14]} rotation={[0, -0.35, 0]}>
          <PrizModel m={m} pim={false} isikGuc={sec ? 1 : 0.3} /></group>; })}
    </Zemin>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: "14%", display: "flex", justifyContent: "center", gap: 46,
      filter: "drop-shadow(0 0 1px rgba(0,0,0,0.95)) drop-shadow(0 3px 10px rgba(0,0,0,0.8))", opacity: interpolate(f, [30, 44], [0, 1], kl) }}>
      {sira.map(k => <div key={k} style={{ textAlign: "center", fontFamily: F }}>
        <div style={{ fontVariationSettings: "'wght' 800, 'wdth' 70", fontSize: 40, color: k === secili ? (tema().yazi ?? tema().vurgu) : "#fff" }}>{String(PRIZLER[k].w).replace(".", ",")} cm</div>
        <div style={{ fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 18, letterSpacing: "0.16em", color: "#ddd" }}>{PRIZLER[k].ad}</div></div>)}
    </div>
    <Etiket ust={etiket} alt={alt} op={interpolate(f, [12, 26], [0, 1], kl)} />
  </AbsoluteFill>);
};

/* ------------------------------------------------------------------ plan baglantisi */
export type Sahne3BVeri = { tip: "takma" | "asiriyuk" | "ciftpriz" | "boy"; urun?: string; sinir?: number; cihaz?: number; cihazAd?: string; genislik?: number; secili?: string; etiket?: string; alt?: string };
export const Sahne3B: React.FC<{ v: Sahne3BVeri }> = ({ v }) => {
  if (v.tip === "takma") return <Takma3B urun={v.urun ?? "p01"} etiket={v.etiket} alt={v.alt} />;
  if (v.tip === "asiriyuk") return <AsiriYuk3B urun={v.urun ?? "p01"} sinir={v.sinir ?? 3680} cihaz={v.cihaz ?? 2000} cihazAd={v.cihazAd} />;
  if (v.tip === "ciftpriz") return <CiftPriz3B urun={v.urun ?? "p03"} genislik={v.genislik} etiket={v.etiket} alt={v.alt} />;
  return <Boy3B secili={v.secili} etiket={v.etiket} alt={v.alt} />;
};

/* DENEME: dort sahne arka arkaya, 5'er sn */
import { Sequence } from "remotion";
const FONT_CSS = `@font-face { font-family: "Archivo"; src: url("${staticFile("fonts/Archivo-VF.ttf")}"); font-weight: 100 900; font-stretch: 62% 125%; }`;
export const Sahne3BDeneme: React.FC = () => (<>
  <style>{FONT_CSS}</style>
  <Sequence from={0} durationInFrames={125}><Sahne3B v={{ tip: "takma", urun: "p01", etiket: "TAPO P110", alt: "STECKT DIREKT IN DER WAND" }} /></Sequence>
  <Sequence from={125} durationInFrames={125}><Sahne3B v={{ tip: "asiriyuk", urun: "p05", sinir: 2500, cihaz: 3000 }} /></Sequence>
  <Sequence from={250} durationInFrames={125}><Sahne3B v={{ tip: "ciftpriz", urun: "p03", genislik: 4.4 }} /></Sequence>
  <Sequence from={375} durationInFrames={125}><Sahne3B v={{ tip: "boy", secili: "p01", etiket: "DIE GRÖSSTE", alt: "TAPO P110 · 5,3 CM BREIT" }} /></Sequence>
</>);

/* GERCEK EV RESMINDE 3B (10 sn): arka plan bizim resim (part01 p26, bos cift priz), 3B Tapo havadan gelip SOL prize girer.
   Resim ve 3B tuval AYNI kapta olceklenir: kamera yaklasmasi ikisini birlikte buyutur, hile belli olmaz. */
export const EvIci3B: React.FC = () => {
  const f = useCurrentFrame(); const { width: W, height: H, durationInFrames: D } = useVideoConfig();
  const m = PRIZLER.p01;
  const SX = 1687, SY = 703;                              // resimde sol duvar prizinin ekran konumu (1920x1080)
  const PX_CM = 7.6, FOV = 30;                           // 1 cm = 11,3 px (cerceve 8 cm = ~90 px)
  const DZ = H / (2 * Math.tan((FOV / 2) * Math.PI / 180) * PX_CM);
  const wx = (SX - W / 2) / PX_CM, wy = -(SY - H / 2) / PX_CM;
  const gir = interpolate(f, [30, 130], [0, 1], { ...kl, easing: eio });
  const zSon = m.d / 2 + 0.75;
  const pz = zSon + (1 - gir) * 60, px = wx - (1 - gir) * 30, py = wy + (1 - gir) * 12;
  const don = (1 - gir) * 2.2;
  const isik = interpolate(f, [132, 142], [0, 1], kl);
  const zoom = interpolate(f, [0, D], [1.0, 2.1], { ...kl, easing: Easing.inOut(Easing.quad) });
  const halka = f > 140 ? ((f - 140) % 40) / 40 : -1;
  return (<AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <style>{FONT_CSS}</style>
    {/* kamera: yaklasirken priz ekranin ortasina dogru kayar (son: 1150,600) */}
    <AbsoluteFill style={{ transform: `translate(${-(W - SX) * (zoom - 1)}px, ${(600 - SY) * (zoom - 1) / 1.1}px) scale(${zoom})`, transformOrigin: `${SX}px ${SY}px` }}>
      <img src={staticFile("demo3b/arka.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <ThreeCanvas width={W} height={H} shadows gl={{ alpha: true }} camera={{ fov: FOV, near: 1, far: 1000 }} style={{ position: "absolute", inset: 0 }}>
        <Kamera p={[0, 0, DZ]} h={[0, 0, 0]} />
        <ambientLight intensity={0.42} color="#ffe2c4" />
        <directionalLight position={[wx - 60, wy + 70, 90]} intensity={1.8} color="#ffe8cc" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
          shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-near={1} shadow-camera-far={300} />
        <mesh position={[wx, wy, 0]} receiveShadow><planeGeometry args={[120, 120]} /><shadowMaterial opacity={0.35} /></mesh>
        <group position={[px, py, pz]} rotation={[0.25 * (1 - gir), don, 0.3 * (1 - gir)]}><PrizModel m={m} isikGuc={isik} /></group>
        {halka >= 0 && <mesh position={[wx, wy, 0.3]}><ringGeometry args={[4 + halka * 9, 4.25 + halka * 9, 64]} />
          <meshBasicMaterial color="#7cc6ff" transparent opacity={(1 - halka) * 0.7} /></mesh>}
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
    <Etiket ust="TAPO P110" alt="STECKT DIREKT IN DER WAND · KEIN HUB" op={interpolate(f, [150, 168], [0, 1], kl)} />
  </AbsoluteFill>);
};
