import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const yumusak = Easing.bezier(0.33, 0, 0.15, 1);

export type YaziHareket = "sirali" | "dalga" | "nefes";
export type KameraYon = "iceri" | "disari" | "yanlamasina";
export type YaziYer = "solUst" | "solAlt" | "sagAlt";

export type SahneProps = {
  arka: string;
  on: string;
  baslik: string;
  hareket: YaziHareket;
  kamera: KameraYon;
  yer: YaziYer;
  renk: string;
  /** On plan ne kadar one cikacak: 1 = arka planla ayni, 2 = belirgin derinlik */
  derinlik: number;
};

const yerStili: Record<YaziYer, React.CSSProperties> = {
  solUst: { alignItems: "flex-start", justifyContent: "flex-start", padding: "126px 0 0 112px" },
  solAlt: { alignItems: "flex-start", justifyContent: "flex-end", padding: "0 0 132px 112px" },
  sagAlt: { alignItems: "flex-end", justifyContent: "flex-end", padding: "0 112px 132px 0" },
};

// El yazisi fontta sert perspektif harfleri bozuyor, egimler hafif tutuldu.
const egim: Record<YaziYer, string> = {
  solUst: "rotateX(5deg) rotateY(-7deg) rotateZ(-1.6deg)",
  solAlt: "rotateX(-4deg) rotateY(-6deg) rotateZ(1.2deg)",
  sagAlt: "rotateX(-3.5deg) rotateY(7deg) rotateZ(-1deg)",
};

export const Sahne: React.FC<SahneProps> = ({
  arka, on, baslik, hareket, kamera, yer, renk, derinlik,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const ilerle = interpolate(frame / durationInFrames, [0, 1], [0, 1], { easing: yumusak });

  // --- Kamera ---
  // Kirpilip buyutulmus plakalarda olcegi dusuk tutuyorum: ust uste binen
  // buyutme detayi eritiyor.
  let arkaOlcek = 1.06, sonOlcek = 1.13, dx = -26, dy = 8;
  if (kamera === "disari") { arkaOlcek = 1.10; sonOlcek = 1.02; dx = 20; dy = -6; }
  if (kamera === "yanlamasina") { arkaOlcek = 1.05; sonOlcek = 1.11; dx = 54; dy = 2; }

  const aOlcek = interpolate(ilerle, [0, 1], [arkaOlcek, sonOlcek]);
  const aX = interpolate(ilerle, [0, 1], [0, dx]);
  const aY = interpolate(ilerle, [0, 1], [0, dy]);
  // On plan daima biraz daha buyuk. Kayma farki bilerek dusuk tutuluyor:
  // fazla kayinca kesim kendi siluetinin disina cikip arkada ikinci bir
  // kopya gorunuyor. Arka plandaki ozne ayrica maskeyle silindi.
  const oOlcek = aOlcek * (1 + 0.055 * derinlik);
  const oX = aX * (1 + 0.3 * derinlik);
  const oY = aY * (1 + 0.25 * derinlik);

  // --- Yazi ---
  const harfler = Array.from(baslik);
  const basla = fps * 0.45;
  const bitti = basla + harfler.length * fps * 0.022 + fps * 0.4;
  const cikis = interpolate(frame, [durationInFrames - fps * 0.42, durationInFrames - fps * 0.1], [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const nefes = hareket === "nefes"
    ? 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(((frame - bitti) / fps) * 2.4))
    : 1;

  const cizgiBas = bitti + fps * 0.1;
  const cizgi = interpolate(frame, [cizgiBas, cizgiBas + fps * 0.5], [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yumusak });

  const isima = hareket === "nefes"
    ? `0 0 ${20 + 26 * nefes}px ${renk}, 0 0 ${48 + 40 * nefes}px rgba(90,190,235,0.55), 0 5px 16px rgba(0,0,0,0.8)`
    : `0 0 26px ${renk}, 0 0 58px rgba(90,190,235,0.5), 0 5px 16px rgba(0,0,0,0.8)`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${aOlcek}) translate(${aX}px, ${aY}px)` }}>
        <Img src={staticFile(arka)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>

      <AbsoluteFill style={{
        background: "radial-gradient(60% 55% at 52% 52%, rgba(0,0,0,0) 40%, rgba(5,12,20,0.36) 100%)",
      }} />

      <AbsoluteFill style={{ transform: `scale(${oOlcek}) translate(${oX}px, ${oY}px)` }}>
        <Img src={staticFile(on)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>

      {/* Yazinin arkasina yumusak karartma */}
      <AbsoluteFill style={{
        opacity: cikis,
        background: yer === "sagAlt"
          ? "linear-gradient(255deg, rgba(4,10,18,0.6) 0%, rgba(4,10,18,0.3) 26%, rgba(0,0,0,0) 52%)"
          : "linear-gradient(105deg, rgba(4,10,18,0.6) 0%, rgba(4,10,18,0.3) 26%, rgba(0,0,0,0) 52%)",
      }} />

      <AbsoluteFill style={{ perspective: 1400, opacity: cikis, ...yerStili[yer] }}>
        <div style={{ transform: egim[yer], transformOrigin: yer === "sagAlt" ? "right center" : "left center" }}>
          <div style={{
            fontFamily: "Dancing, cursive",
            fontWeight: 650,
            fontSize: 104,
            letterSpacing: "0.015em",
            color: "#ffffff",
            textShadow: isima,
            whiteSpace: "pre",
            display: "flex",
          }}>
            {harfler.map((h, i) => {
              const hBas = basla + i * fps * 0.022;
              const g = interpolate(frame, [hBas, hBas + fps * 0.34], [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yumusak });
              const dalga = hareket === "dalga"
                ? Math.sin(((frame - bitti) / fps) * 3.1 + i * 0.42) * 7
                : 0;
              return (
                <span key={i} style={{
                  opacity: g,
                  filter: hareket === "sirali" ? `blur(${(1 - g) * 12}px)` : undefined,
                  transform: `translateY(${(1 - g) * 20 + dalga}px)`,
                  display: "inline-block",
                }}>{h}</span>
              );
            })}
          </div>
          <div style={{
            marginTop: 20,
            height: 3,
            width: `${cizgi * 100}%`,
            maxWidth: 520,
            marginLeft: yer === "sagAlt" ? "auto" : 0,
            background: yer === "sagAlt"
              ? `linear-gradient(270deg, ${renk} 0%, rgba(150,228,255,0.12) 100%)`
              : `linear-gradient(90deg, ${renk} 0%, rgba(150,228,255,0.12) 100%)`,
            boxShadow: `0 0 18px ${renk}`,
          }} />
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{
        background: "radial-gradient(78% 72% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)",
      }} />
    </AbsoluteFill>
  );
};
