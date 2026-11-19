import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const yumusak = Easing.bezier(0.3, 0, 0.12, 1);

export type IsikYaziProps = {
  arka: string;
  on: string;
  baslik: string;
  /** Isigin cikacagi nokta, kadraj yuzdesi olarak */
  kaynak: { x: number; y: number };
  /** Yazinin oturacagi nokta, kadraj yuzdesi olarak */
  hedef: { x: number; y: number };
  renk: string;
  kaynakRenk: string;
  derinlik: number;
};

const PARCACIK = 26;

export const IsikYazi: React.FC<IsikYaziProps> = ({
  arka, on, baslik, kaynak, hedef, renk, kaynakRenk, derinlik,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  // --- Kamera: yavas ice girme ---
  const ilerle = interpolate(frame / durationInFrames, [0, 1], [0, 1], {
    easing: yumusak,
  });
  const aOlcek = interpolate(ilerle, [0, 1], [1.05, 1.12]);
  const aX = interpolate(ilerle, [0, 1], [0, -22]);
  const oOlcek = aOlcek * (1 + 0.055 * derinlik);
  const oX = aX * (1 + 0.3 * derinlik);

  // --- Zaman cizelgesi ---
  const akisBas = fps * 0.5;          // isik urunden cikmaya baslar
  const akisSure = fps * 1.1;         // yukari akis
  const yaziBas = akisBas + fps * 0.75; // harfler belirmeye baslar
  const harfAra = fps * 0.045;
  const harfler = Array.from(baslik);
  const yaziBitti = yaziBas + harfler.length * harfAra + fps * 0.3;

  const kx = (kaynak.x / 100) * width;
  const ky = (kaynak.y / 100) * height;
  const hx = (hedef.x / 100) * width;
  const hy = (hedef.y / 100) * height;

  // Kaynaktaki parlama: once acilir, akis bitince soner
  const kaynakParlak = interpolate(
    frame,
    [akisBas - fps * 0.2, akisBas + fps * 0.3, yaziBitti, yaziBitti + fps * 0.5],
    [0, 1, 0.8, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Nefes alan isima, yazi yerlestikten sonra
  const nefes = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(((frame - yaziBitti) / fps) * 2.2));
  const nefesli = frame > yaziBitti ? nefes : 1;

  const cikis = interpolate(
    frame,
    [durationInFrames - fps * 0.4, durationInFrames - fps * 0.1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <style>{`
        @font-face {
          font-family: 'PlayfairIt';
          src: url('${staticFile("PlayfairDisplay-Italic.ttf")}') format('truetype');
          font-weight: 400 900;
          font-style: italic;
        }
      `}</style>

      {/* Arka plan */}
      <AbsoluteFill style={{ transform: `scale(${aOlcek}) translateX(${aX}px)` }}>
        <Img src={staticFile(arka)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>

      {/* On plan: ozne + urun */}
      <AbsoluteFill style={{ transform: `scale(${oOlcek}) translateX(${oX}px)` }}>
        <Img src={staticFile(on)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>

      {/* Kaynaktaki sicak parlama */}
      <AbsoluteFill style={{ opacity: kaynakParlak * cikis, mixBlendMode: "screen" }}>
        <div
          style={{
            position: "absolute",
            left: kx - 180,
            top: ky - 180,
            width: 360,
            height: 360,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${kaynakRenk} 0%, rgba(255,170,70,0.22) 32%, rgba(0,0,0,0) 68%)`,
          }}
        />
      </AbsoluteFill>

      {/* Urunden yaziya akan parcaciklar */}
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: cikis }}>
        {new Array(PARCACIK).fill(0).map((_, i) => {
          const gecikme = akisBas + random(`g${i}`) * fps * 0.55;
          const t = interpolate(frame, [gecikme, gecikme + akisSure], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.4, 0, 0.3, 1),
          });
          if (t <= 0 || t >= 1) return null;

          // Hafif yay cizen yol
          const yanSapma = (random(`s${i}`) - 0.5) * 240;
          const egri = Math.sin(t * Math.PI) * yanSapma;
          const x = kx + (hx - kx) * t + egri;
          const y = ky + (hy - ky) * t;

          // Yolun ortasinda en parlak, uclarda sonuk
          const parlak = Math.sin(t * Math.PI);
          const boy = 4 + random(`b${i}`) * 7;

          // Renk sicaktan soguga doner
          const karisim = Math.min(1, t * 1.4);
          const r = Math.round(255 - karisim * 90);
          const g = Math.round(180 + karisim * 55);
          const b = Math.round(90 + karisim * 165);

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - boy / 2,
                top: y - boy / 2,
                width: boy,
                height: boy,
                borderRadius: "50%",
                background: `rgba(${r},${g},${b},${parlak * 0.95})`,
                boxShadow: `0 0 ${10 + parlak * 18}px rgba(${r},${g},${b},${parlak * 0.9})`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Yazi */}
      <AbsoluteFill style={{ opacity: cikis }}>
        <div
          style={{
            position: "absolute",
            left: hx,
            top: hy,
            transform: "translate(-50%, -50%) perspective(1400px) rotateX(-6deg) rotateY(10deg) rotateZ(-1.4deg)",
            fontFamily: "PlayfairIt, Georgia, serif",
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 76,
            letterSpacing: "0.08em",
            color: "#ffffff",
            whiteSpace: "pre",
            display: "flex",
            textShadow: `0 0 ${18 + 22 * nefesli}px ${renk}, 0 0 ${46 + 34 * nefesli}px rgba(90,190,235,0.5), 0 4px 14px rgba(0,0,0,0.85)`,
          }}
        >
          {harfler.map((h, i) => {
            const hb = yaziBas + i * harfAra;
            const g = interpolate(frame, [hb, hb + fps * 0.3], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: yumusak,
            });
            return (
              <span
                key={i}
                style={{
                  opacity: g,
                  filter: `blur(${(1 - g) * 14}px)`,
                  transform: `translateY(${(1 - g) * 18}px) scale(${0.9 + g * 0.1})`,
                  display: "inline-block",
                }}
              >
                {h}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Kenar karartma */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(80% 74% at 50% 48%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.48) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
