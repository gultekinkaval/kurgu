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

const yumusak = Easing.bezier(0.3, 0, 0.1, 1);

export type IsikSeritProps = {
  arka: string;
  on: string;
  baslik: string;
  /** Isigin ciktigi nokta (kadraj yuzdesi) */
  kaynak: { x: number; y: number };
  /** Seridin gectigi iki kontrol noktasi ve cikis noktasi (yuzde) */
  k1: { x: number; y: number };
  k2: { x: number; y: number };
  bitis: { x: number; y: number };
  /** Yazinin serit uzerinde nereden baslayacagi (0-1) */
  yaziBasi: number;
  yaziBoyu: number;
  derinlik: number;
};

const PIRILTI = 42;

export const IsikSerit: React.FC<IsikSeritProps> = ({
  arka, on, baslik, kaynak, k1, k2, bitis, yaziBasi, yaziBoyu, derinlik,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  // --- Kamera ---
  const ilerle = interpolate(frame / durationInFrames, [0, 1], [0, 1], { easing: yumusak });
  const aOlcek = interpolate(ilerle, [0, 1], [1.05, 1.11]);
  const aX = interpolate(ilerle, [0, 1], [0, -18]);
  const oOlcek = aOlcek * (1 + 0.05 * derinlik);
  const oX = aX * (1 + 0.3 * derinlik);

  const P = (p: { x: number; y: number }) => ({
    x: (p.x / 100) * width,
    y: (p.y / 100) * height,
  });
  const a = P(kaynak), b = P(k1), c = P(k2), d = P(bitis);
  const yol = `M ${a.x} ${a.y} C ${b.x} ${b.y}, ${c.x} ${c.y}, ${d.x} ${d.y}`;

  // --- Zaman cizelgesi ---
  const bas = fps * 0.45;
  const cizSure = fps * 1.9;          // serit bastan sona cizilir
  const ciz = interpolate(frame, [bas, bas + cizSure], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.35, 0, 0.2, 1),
  });

  const yerlesti = bas + cizSure;
  const nefes = 0.75 + 0.25 * (0.5 + 0.5 * Math.sin(((frame - yerlesti) / fps) * 2.0));
  const nefesli = frame > yerlesti ? nefes : 1;

  // Kaynaktaki parlama
  const kaynakParlak = interpolate(
    frame,
    [bas - fps * 0.25, bas + fps * 0.25, yerlesti + fps * 0.6, yerlesti + fps * 1.2],
    [0, 1, 0.65, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const cikis = interpolate(
    frame,
    [durationInFrames - fps * 0.45, durationInFrames - fps * 0.1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Maske icin yol uzunlugu tahmini (kaba ama yeterli)
  const uzunluk = Math.hypot(b.x - a.x, b.y - a.y) +
                  Math.hypot(c.x - b.x, c.y - b.y) +
                  Math.hypot(d.x - c.x, d.y - c.y);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", opacity: 1 }}>
      <style>{`
        @font-face {
          font-family: 'Dancing';
          src: url('${staticFile("DancingScript.ttf")}') format('truetype');
          font-weight: 400 700;
        }
      `}</style>

      <AbsoluteFill style={{ transform: `scale(${aOlcek}) translateX(${aX}px)` }}>
        <Img src={staticFile(arka)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${oOlcek}) translateX(${oX}px)` }}>
        <Img src={staticFile(on)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>

      {/* Kaynaktaki parlama */}
      <AbsoluteFill style={{ opacity: kaynakParlak * cikis, mixBlendMode: "screen" }}>
        <div
          style={{
            position: "absolute",
            left: a.x - 150,
            top: a.y - 150,
            width: 300,
            height: 300,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(190,240,255,0.75) 0%, rgba(120,200,255,0.28) 30%, rgba(0,0,0,0) 66%)",
          }}
        />
      </AbsoluteFill>

      {/* Isik seridi ve uzerindeki yazi */}
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: cikis }}>
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="seritRenk" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(120,210,255,0.15)" />
              <stop offset="22%" stopColor="rgba(170,235,255,0.95)" />
              <stop offset="70%" stopColor="rgba(205,245,255,0.95)" />
              <stop offset="100%" stopColor="rgba(140,215,255,0.12)" />
            </linearGradient>

            <filter id="yumusakIsima" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={14} result="b1" />
              <feMerge>
                <feMergeNode in="b1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <path id="akis" d={yol} fill="none" />

            {/* Seridi ve yaziyi birlikte ortaya cikaran maske */}
            <mask id="acilim">
              <path
                d={yol}
                stroke="#fff"
                strokeWidth={360}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={uzunluk}
                strokeDashoffset={uzunluk * (1 - ciz)}
              />
            </mask>
          </defs>

          <g mask="url(#acilim)">
            {/* Genis yumusak hale */}
            <path
              d={yol}
              stroke="rgba(130,205,255,0.33)"
              strokeWidth={34}
              strokeLinecap="round"
              fill="none"
              filter="url(#yumusakIsima)"
              opacity={nefesli}
            />
            {/* Ana serit */}
            <path
              d={yol}
              stroke="url(#seritRenk)"
              strokeWidth={9}
              strokeLinecap="round"
              fill="none"
              filter="url(#yumusakIsima)"
            />
            {/* Ince parlak cekirdek */}
            <path
              d={yol}
              stroke="rgba(245,253,255,0.9)"
              strokeWidth={2.4}
              strokeLinecap="round"
              fill="none"
            />

            {/* Yazi seridin uzerinde, egriyi takip ederek */}
            <text
              fill="#eafaff"
              fontFamily="Dancing, cursive"
              fontSize={yaziBoyu}
              fontWeight={600}
              style={{
                filter: `drop-shadow(0 0 ${12 + 16 * nefesli}px rgba(170,235,255,0.95)) drop-shadow(0 0 ${34 + 24 * nefesli}px rgba(110,190,255,0.6)) drop-shadow(0 3px 10px rgba(0,0,0,0.75))`,
              }}
            >
              <textPath href="#akis" startOffset={`${yaziBasi * 100}%`}>
                {baslik}
              </textPath>
            </text>
          </g>

          {/* Serit boyunca piriltilar */}
          {new Array(PIRILTI).fill(0).map((_, i) => {
            const yer = random(`y${i}`);
            const gorun = ciz > yer ? 1 : 0;
            if (!gorun) return null;
            const t = yer;
            const mt = 1 - t;
            const x = mt * mt * mt * a.x + 3 * mt * mt * t * b.x + 3 * mt * t * t * c.x + t * t * t * d.x;
            const y = mt * mt * mt * a.y + 3 * mt * mt * t * b.y + 3 * mt * t * t * c.y + t * t * t * d.y;
            const sap = (random(`s${i}`) - 0.5) * 90;
            const r = 1.4 + random(`r${i}`) * 3.4;
            const yanip = 0.45 + 0.55 * Math.abs(Math.sin((frame / fps) * (1.4 + random(`f${i}`) * 3) + i));
            return (
              <circle
                key={i}
                cx={x + sap * 0.4}
                cy={y + sap}
                r={r}
                fill={`rgba(235,250,255,${yanip * 0.95})`}
                style={{ filter: "drop-shadow(0 0 7px rgba(190,240,255,0.95))" }}
              />
            );
          })}
        </svg>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(82% 76% at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
