import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const Animasyon: React.FC<{ baslik: string }> = ({ baslik }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const giris = spring({ frame, fps, config: { damping: 200 } });
  const olcek = interpolate(giris, [0, 1], [0.6, 1]);
  const kayma = interpolate(giris, [0, 1], [60, 0]);

  const cikis = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames - 5],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      <div
        style={{
          opacity: giris * cikis,
          transform: `translateY(${kayma}px) scale(${olcek})`,
          color: "white",
          fontSize: 90,
          fontWeight: 700,
          textAlign: "center",
          padding: "0 80px",
        }}
      >
        {baslik}
      </div>
      <div
        style={{
          marginTop: 40,
          width: interpolate(frame, [10, durationInFrames - 20], [0, 600], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          height: 8,
          borderRadius: 4,
          backgroundColor: "#38bdf8",
          opacity: cikis,
        }}
      />
    </AbsoluteFill>
  );
};
