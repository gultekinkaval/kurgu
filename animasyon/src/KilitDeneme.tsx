/**
 * KILIT DENEMESI — yalniz gostermek icin, videoda kullanilmaz.
 *
 * Ayni klip, ayni hedef, iki halka:
 *   KIRMIZI  = eski davranis. Nokta sabit ekran koordinatinda.
 *   YESIL    = KameraKilit.tsx. Nokta her karede kameraya tasiniyor.
 *
 * Klip 'lr' (yanlamasina) hareketiyle uretildi; kayma en buyuk orada.
 * Hedef, govdenin uzerindeki turuncu dugme: t=0 aninda %44, %36.
 */
import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { kilit } from "./KameraKilit";

const HEDEF = { x: 44, y: 36 };

const Halka: React.FC<{
  n: { x: number; y: number };
  renk: string;
  etiket: string;
  ustte: boolean;
}> = ({ n, renk, etiket, ustte }) => {
  const { width: w, height: h } = useVideoConfig();
  const cx = (n.x / 100) * w;
  const cy = (n.y / 100) * h;
  const r = 86;
  const ey = ustte ? cy - r - 34 : cy + r + 46;
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={renk} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={5} fill={renk} />
      <text
        x={cx}
        y={ey}
        fill={renk}
        fontSize={40}
        fontWeight={800}
        fontFamily="Inter, Arial, sans-serif"
        textAnchor="middle"
        style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.85)", strokeWidth: 7 }}
      >
        {etiket}
      </text>
    </svg>
  );
};

export const KilitDeneme: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const kilitli = kilit(HEDEF, "yanlamasina", frame, durationInFrames);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile("deneme/kilit.mp4")}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <Halka n={HEDEF} renk="rgba(255,90,90,0.98)" etiket="ESKI — SABIT" ustte />
      <Halka n={kilitli} renk="rgba(120,245,160,0.98)" etiket="YENI — KILITLI" ustte={false} />
      <div
        style={{
          position: "absolute",
          left: 46,
          top: 38,
          color: "rgba(226,238,255,0.92)",
          fontFamily: "Inter, Arial, sans-serif",
          fontSize: 32,
          fontWeight: 700,
          background: "rgba(0,0,0,0.55)",
          padding: "10px 18px",
          borderRadius: 8,
        }}
      >
        kare {frame} / {durationInFrames - 1}
      </div>
    </AbsoluteFill>
  );
};
