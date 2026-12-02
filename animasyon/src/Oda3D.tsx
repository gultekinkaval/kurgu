/**
 * 3B ODA ISINMA HARITASI — GERCEK BANYO GORUNUMU (2026-12-02; ilk sade surum onaylandi, kullanici "gercek oda gorunumunde" istedi).
 * Banyo: gercek fayans dokulari (zemin + duvar), gercek banyo HDRI isigi/yansimasi, beyaz boyali havlu radyatoru,
 * kosede saksi bitkisi + hasir sepet (Poly Haven, hepsi CC0, public/oda3d/).
 * Isi: W/100 kadar m² karo radyatorden disa dogru sicak turuncu parlar (fayansin ustunde), kalan soguk mavi ton; sicakta isi halkalari.
 * Kamera yavasca doner. Yaninda 2B sayac: "600 W ÷ 100 = 6 m²".
 *
 * Bilesen:  <Oda3D watt={600} isinan={6} oda={6} etiket="..." bas={0} sure={250} />   (sure kare cinsinden)
 * Deneme:   Root.tsx -> "Oda3DDeneme" (10 sn: 300 W / 6 m² yarim, sonra 600 W tam)
 * Render:   --gl=angle (render.py varsayilani)
 */
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing, staticFile, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const SICAK = new THREE.Color("#ff7a1f");
const SOGUK = new THREE.Color("#3f7fd8");
const DUVAR_Y = 2.5;

/* Oda olcusu: m² sayisina gore kolon x satir (1 karo = 1 m², 1 birim = 1 m) */
const izgara = (m2: number) => {
  const n = Math.max(1, Math.ceil(m2));
  const kolon = n <= 3 ? n : n <= 6 ? 3 : n <= 8 ? 4 : Math.ceil(Math.sqrt(n * 1.4));
  return { kolon, satir: Math.ceil(n / kolon), n };
};

/* ---- varliklar: bir kez yuklenir, tum ornekler paylasir ---- */
type Varlik = {
  zemin: THREE.Texture[]; duvar: THREE.Texture[]; hdr: THREE.DataTexture;
  bitki: THREE.Group; sepet: THREE.Group;
};
let yukleme: Promise<Varlik> | null = null;
const varlikYukle = () => {
  if (yukleme) return yukleme;
  const tl = new THREE.TextureLoader();
  const doku = (ad: string, renk = false) => tl.loadAsync(staticFile(`oda3d/${ad}.jpg`)).then(t => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (renk) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
  const model = (ad: string) => new GLTFLoader().loadAsync(staticFile(`oda3d/${ad}/${ad}.gltf`)).then(g => {
    g.scene.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return g.scene;
  });
  yukleme = Promise.all([
    Promise.all([doku("zemin_renk", true), doku("zemin_kabarti"), doku("zemin_parlaklik")]),
    Promise.all([doku("duvar_renk", true), doku("duvar_kabarti"), doku("duvar_parlaklik")]),
    new RGBELoader().loadAsync(staticFile("oda3d/banyo_1k.hdr")),
    model("potted_plant_01"), model("wicker_basket_01"),
  ]).then(([zemin, duvar, hdr, bitki, sepet]) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    return { zemin, duvar, hdr, bitki, sepet };
  });
  return yukleme;
};
const useVarlik = () => {
  const [v, setV] = useState<Varlik | null>(null);
  const [h] = useState(() => delayRender("oda3d varliklari"));
  useEffect(() => { varlikYukle().then(x => { setV(x); continueRender(h); }).catch(e => { console.error(e); continueRender(h); }); }, [h]);
  return v;
};

/* tekrar sayisini ayarlanmis doku kopyasi (ayni resim, ayri olcek) */
const tekrarli = (t: THREE.Texture, rx: number, ry: number, don = 0) => { const k = t.clone(); k.repeat.set(rx, ry); k.center.set(0.5, 0.5); k.rotation = don; k.needsUpdate = true; return k; };

/* Radyator: beyaz boyali havlu radyatoru (iki dikme + yatay borular), isindikca hafif sicak parilti */
const Radyator: React.FC<{ sicaklik: number; f: number }> = ({ sicaklik, f }) => {
  const parilti = sicaklik * (0.85 + 0.15 * Math.sin(f / 9));
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#f4f5f6", roughness: 0.22, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.12, emissive: new THREE.Color("#ff6a10") }), []);
  mat.emissiveIntensity = 0.12 * parilti;
  const krom = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8dde2", roughness: 0.08, metalness: 1 }), []);
  return (
    <group>
      {[-0.28, 0.28].map(x => (
        <mesh key={x} position={[x, 0, 0]} castShadow material={mat}><cylinderGeometry args={[0.032, 0.032, 1.25, 24]} /></mesh>
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const grupBosluk = i >= 6 ? (i >= 11 ? 0.12 : 0.06) : 0;
        return (
          <mesh key={i} position={[0, -0.54 + i * 0.062 + grupBosluk, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={mat}>
            <cylinderGeometry args={[0.016, 0.016, 0.56, 16]} />
          </mesh>
        );
      })}
      {/* duvar baglantilari + vana (krom) */}
      {[[-0.28, 0.5], [0.28, 0.5], [-0.28, -0.5], [0.28, -0.5]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, -0.035]} rotation={[Math.PI / 2, 0, 0]} material={krom}><cylinderGeometry args={[0.012, 0.012, 0.05, 12]} /></mesh>
      ))}
      <mesh position={[0.28, -0.7, 0.0]} material={krom}><cylinderGeometry args={[0.022, 0.022, 0.1, 20]} /></mesh>
      {/* elektrikli isitici termostati */}
      <mesh position={[0.28, -0.8, 0.0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.12, 24]} />
        <meshStandardMaterial color="#f0f1f2" roughness={0.35} />
      </mesh>
    </group>
  );
};

/* Isi titresimi: sicak karonun ustunde yukselen yari saydam halkalar */
const IsiDalgasi: React.FC<{ x: number; z: number; guc: number; f: number; i: number }> = ({ x, z, guc, f, i }) => (
  <group position={[x, 0, z]}>
    {[0, 1, 2].map(k => {
      const t = ((f / 75 + k / 3 + i * 0.13) % 1);
      return (
        <mesh key={k} position={[0, 0.05 + t * 1.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.17 + t * 0.2, 0.19 + t * 0.2, 48]} />
          <meshBasicMaterial color="#ffb066" transparent opacity={guc * (1 - t) * (1 - t) * 0.35} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      );
    })}
  </group>
);

const Sahne: React.FC<{ hdr: THREE.DataTexture; a: number; R: number; h: number; hedef: [number, number, number] }> = ({ hdr, a, R, h, hedef }) => {
  const { camera, scene, gl } = useThree();
  scene.environment = hdr; scene.environmentIntensity = 0.75;
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  camera.position.set(hedef[0] + Math.sin(a) * R, h, hedef[2] + Math.cos(a) * R);
  camera.lookAt(hedef[0], hedef[1], hedef[2]);
  return null;
};

export const Oda3D: React.FC<{ watt: number; isinan: number; oda: number; etiket?: string; bas?: number; sure?: number; wattBas?: number }> =
  ({ watt, isinan, oda, etiket, bas = 0, sure, wattBas }) => {
  const frame = useCurrentFrame(); const { width, height, durationInFrames } = useVideoConfig();
  const v = useVarlik();
  const S = sure ?? durationInFrames;
  const f = frame - bas;
  const { kolon, satir, n } = izgara(oda);
  // karo sirasi: radyatore (sol arka kose) yakindan uzaga
  const karolar = useMemo(() => {
    const L: { x: number; z: number; d: number; kismi: number }[] = [];
    for (let i = 0; i < n; i++) {
      const c = i % kolon, r = Math.floor(i / kolon);
      const kismi = i + 1 > oda ? oda - i : 1;
      L.push({ x: c + 0.5, z: r + 0.5, d: Math.hypot(c + 0.5, r + 0.5), kismi });
    }
    return L.sort((p, q) => p.d - q.d);
  }, [kolon, n, oda]);
  const dokular = useMemo(() => {
    if (!v) return null;
    const [zr, zk, zp] = v.zemin, [dr, dk, dp] = v.duvar;
    const zt = (t: THREE.Texture) => tekrarli(t, kolon * 0.8, satir * 0.8);
    const arkaT = (t: THREE.Texture) => tekrarli(t, kolon * 0.85, DUVAR_Y * 0.85, Math.PI / 4);   // dokudaki capraz fayans duz durur
    const solT = (t: THREE.Texture) => tekrarli(t, satir * 0.85, DUVAR_Y * 0.85, Math.PI / 4);
    return {
      zemin: { map: zt(zr), normalMap: zt(zk), roughnessMap: zt(zp) },
      arka: { map: arkaT(dr), normalMap: arkaT(dk), roughnessMap: arkaT(dp) },
      sol: { map: solT(dr), normalMap: solT(dk), roughnessMap: solT(dp) },
    };
  }, [v, kolon, satir]);
  const bitki = useMemo(() => v?.bitki.clone(), [v]);
  const sepet = useMemo(() => v?.sepet.clone(), [v]);
  if (f < 0 || f > S || !v || !dokular) return null;   // hook'lardan SONRA (React kurali)

  const giris = interpolate(f, [0, 25], [0, 1], { ...kl, easing: Easing.out(Easing.cubic) });
  const w0 = wattBas ?? 0;
  const wSimdi = interpolate(f, [20, S * 0.55], [w0, watt], { ...kl, easing: Easing.inOut(Easing.cubic) });
  const doluM2 = Math.min(oda, (wSimdi / Math.max(watt, 1)) * isinan);
  const radSicak = interpolate(f, [10, 40], [0, 1], kl);

  const merkez: [number, number, number] = [kolon * 0.72, 0.95, satir / 2];   // oda kadrajin sol-ortasina, sayac sagda
  const a = interpolate(f, [0, S], [-0.55, 0.35]);
  const R = Math.max(kolon, satir) * 1.15 + 2.1 - 0.5 * giris;
  const tamam = doluM2 >= oda - 0.01;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 55%, #2a2e33 0%, #0b0d10 75%)", opacity: interpolate(f, [0, 8, S - 8, S], [0, 1, 1, 0], kl) }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 38, position: [0, 3, 6] }}>
        <Sahne hdr={v.hdr} a={a} R={R} h={2.3 + Math.max(kolon, satir) * 0.45} hedef={merkez} />
        <ambientLight intensity={0.15} />
        {/* pencere isigi gibi yumusak ana isik */}
        <directionalLight position={[kolon + 2.5, 5, satir + 3]} intensity={1.6} color="#fff6ea" castShadow
          shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004}
          shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
        {/* radyatorun sicak isigi */}
        <pointLight position={[0.6, 0.9, 0.35]} intensity={6 * radSicak * (doluM2 / Math.max(oda, 1) + 0.3)} color="#ff9a4a" distance={kolon + satir + 2} decay={1.6} />

        {/* zemin: gercek fayans */}
        <mesh position={[kolon / 2, 0, satir / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[kolon, satir]} />
          <meshStandardMaterial {...dokular.zemin} roughness={0.9} />
        </mesh>
        {/* isi katmani: fayansin ustunde m² basina sicak parilti / soguk ton */}
        {karolar.map((k, i) => {
          const c = Math.max(0, Math.min(1, doluM2 - i));
          const renk = SOGUK.clone().lerp(SICAK, c);
          return (
            <group key={i}>
              <mesh position={[k.x - (1 - k.kismi) / 2, 0.004, k.z]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.97 * k.kismi, 0.97]} />
                <meshBasicMaterial color={renk} transparent opacity={c > 0.05 ? 0.12 + 0.26 * c : 0.24} depthWrite={false}
                  blending={c > 0.05 ? THREE.AdditiveBlending : THREE.NormalBlending} toneMapped={false} />
              </mesh>
              {/* m² siniri: ince cerceve */}
              <lineSegments position={[k.x - (1 - k.kismi) / 2, 0.006, k.z]} rotation={[-Math.PI / 2, 0, 0]}>
                <edgesGeometry args={[new THREE.PlaneGeometry(0.97 * k.kismi, 0.97)]} />
                <lineBasicMaterial color={c > 0.5 ? "#ffd2a0" : "#cfe2ff"} transparent opacity={0.35 + 0.35 * c} />
              </lineSegments>
              {c > 0.6 && <IsiDalgasi x={k.x} z={k.z} guc={c} f={f} i={i} />}
            </group>
          );
        })}
        {/* arka ve sol duvar: beyaz fayans */}
        <mesh position={[kolon / 2, DUVAR_Y / 2, -0.04]} receiveShadow castShadow>
          <boxGeometry args={[kolon + 0.08, DUVAR_Y, 0.08]} />
          <meshStandardMaterial {...dokular.arka} />
        </mesh>
        <mesh position={[-0.04, DUVAR_Y / 2, satir / 2]} receiveShadow castShadow>
          <boxGeometry args={[0.08, DUVAR_Y, satir + 0.08]} />
          <meshStandardMaterial {...dokular.sol} />
        </mesh>
        {/* zemin kenari (kesit) */}
        <mesh position={[kolon / 2, -0.06, satir / 2]}>
          <boxGeometry args={[kolon + 0.08, 0.12, satir + 0.08]} />
          <meshStandardMaterial color="#8d8a84" roughness={0.9} />
        </mesh>
        {/* radyator arka duvarda, sol kosede */}
        <group position={[0.6, 1.0, 0.06]}>
          <Radyator sicaklik={radSicak} f={f} />
        </group>
        {/* esyalar: arka sag kosede bitki, sol duvar onunde sepet */}
        {bitki && <primitive object={bitki} position={[kolon - 0.35, 0, 0.35]} scale={1.0} />}
        {sepet && <primitive object={sepet} position={[0.3, 0, satir - 0.45]} rotation={[0, 0.6, 0]} scale={1.0} />}
      </ThreeCanvas>
      {/* 2B sayac (sahnenin ustunde, sag ust) */}
      <div style={{ position: "absolute", right: width * 0.06, top: height * 0.12, textAlign: "right", fontFamily: "Archivo, Arial",
        color: "#fff", opacity: interpolate(f, [14, 26], [0, 1], kl), textShadow: "0 2px 18px rgba(0,0,0,0.7)" }}>
        <div style={{ fontSize: 30, letterSpacing: "0.12em", opacity: 0.85 }}>{Math.round(wSimdi)} W ÷ 100</div>
        <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1, color: "#ff9a4a" }}>
          {doluM2.toFixed(doluM2 % 1 > 0.05 && doluM2 < oda ? 1 : 0).replace(".", ",")} m²
        </div>
        <div style={{ fontSize: 30, letterSpacing: "0.1em", marginTop: 8, color: tamam ? "#5fe39a" : "rgba(255,255,255,0.85)" }}>
          {tamam ? `GANZES BAD · ${oda} m²` : `VON ${oda} m² BAD`}
        </div>
        {etiket && <div style={{ fontSize: 24, letterSpacing: "0.14em", marginTop: 14, opacity: interpolate(f, [S * 0.6, S * 0.7], [0, 1], kl) }}>{etiket}</div>}
      </div>
    </AbsoluteFill>
  );
};

/* DENEME: 10 sn — 0-5 sn 300 W (6 m² banyonun yarisi), 5-10 sn 600 W (tamami) */
export const Oda3DDeneme: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0b0d10" }}>
      {f < 125
        ? <Oda3D watt={300} isinan={3} oda={6} etiket="300 W REICHEN NICHT" bas={0} sure={125} />
        : <Oda3D watt={600} isinan={6} oda={6} wattBas={300} etiket="600 W · DAS GANZE BAD" bas={125} sure={125} />}
    </AbsoluteFill>
  );
};
