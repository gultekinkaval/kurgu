/**
 * 3B DENEME (10 sn) — @remotion/three. Gercek 3B akilli priz: yuvarlatilmis govde, Schuko yuzu, iki pim, durum isigi.
 * Kamera etrafinda doner, isik vurur, golge duser; prizin icinden mavi enerji halkalari yukselir.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const yuvarlakKutu = (w: number, h: number, d: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 6, curveSegments: 12 });
  g.translate(0, 0, -d / 2);
  return g;
};

const Priz: React.FC<{ f: number }> = ({ f }) => {
  const govde = useMemo(() => yuvarlakKutu(1.5, 1.9, 1.3, 0.35), []);
  const led = 0.6 + 0.4 * Math.sin(f / 6);
  return (
    <group>
      <mesh geometry={govde} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f4f6f8" roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.25} />
      </mesh>
      {/* Schuko yuzu: on yuzde cukur daire */}
      <mesh position={[0, -0.12, 0.72]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 64]} />
        <meshStandardMaterial color="#e3e7eb" roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.12, 0.69]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.47, 0.47, 0.1, 64]} />
        <meshStandardMaterial color="#c9ced4" roughness={0.6} />
      </mesh>
      {[-0.2, 0.2].map(x => (
        <mesh key={x} position={[x, -0.12, 0.76]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.04, 24]} />
          <meshStandardMaterial color="#2a2e33" />
        </mesh>
      ))}
      {/* durum isigi */}
      <mesh position={[0, 0.7, 0.72]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color="#34ff8a" emissive="#34ff8a" emissiveIntensity={2 * led} />
      </mesh>
      {/* yan dugme */}
      <mesh position={[-0.8, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.13, 0.13, 0.06, 32]} />
        <meshStandardMaterial color="#e8ebee" roughness={0.4} />
      </mesh>
      {/* arka pimler */}
      {[-0.32, 0.32].map(x => (
        <mesh key={x} position={[x, -0.12, -0.95]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.6, 24]} />
          <meshStandardMaterial color="#c8ccd0" metalness={1} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

const Enerji: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {[0, 1, 2, 3].map(i => {
      const t = ((f / 60 + i / 4) % 1);
      return (
        <mesh key={i} position={[0, -1.15 + t * 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.25 + t * 0.6, 0.015, 8, 96]} />
          <meshBasicMaterial color="#5ab8ff" transparent opacity={(1 - t) * 0.9} />
        </mesh>
      );
    })}
  </group>
);

export const Steckdose3D: React.FC = () => {
  const f = useCurrentFrame(); const { width, height, durationInFrames } = useVideoConfig();
  const a = interpolate(f, [0, durationInFrames], [-0.9, 0.9]);
  const giris = interpolate(f, [0, 30], [0, 1], { ...kl, easing: (x: number) => 1 - Math.pow(1 - x, 3) });
  const R = 9.5 - 1.5 * giris;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1b2533 0%, #070a0f 70%)" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 35, position: [Math.sin(a) * R, 1.4, Math.cos(a) * R] }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
        <CameraTakip a={a} R={R} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 5]} intensity={2.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
        <pointLight position={[-3, 1, 2]} intensity={18} color="#4aa8ff" distance={12} />
        <pointLight position={[0, -0.5, 2.5]} intensity={6 + 4 * Math.sin(f / 8)} color="#7cc6ff" distance={6} />
        <group position={[0, 0.25, 0]} rotation={[0, Math.sin(f / 50) * 0.15, 0]}>
          <Priz f={f} />
        </group>
        <Enerji f={f} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.15, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#0d131b" roughness={0.25} metalness={0.4} />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

import { useThree } from "@react-three/fiber";
const CameraTakip: React.FC<{ a: number; R: number }> = ({ a, R }) => {
  const { camera } = useThree();
  camera.position.set(Math.sin(a) * R, 1.4, Math.cos(a) * R);
  camera.lookAt(0, 0, 0);
  return null;
};
