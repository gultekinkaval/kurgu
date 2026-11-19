import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const yumusak = Easing.bezier(0.25, 0, 0.1, 1);

export const Intro: React.FC<{ slogan: string }> = ({ slogan }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Rozet ~1,8. saniyede oturuyor. Yazi ondan sonra gelir.
  const bas = Math.round(fps * 2.1);
  const sure = Math.round(fps * 0.7);

  const g = interpolate(frame, [bas, bas + sure], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: yumusak,
  });

  // Alt cizgi yazidan hemen sonra acilir
  const cBas = bas + Math.round(fps * 0.25);
  const cizgi = interpolate(frame, [cBas, cBas + Math.round(fps * 0.6)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: yumusak,
  });

  // Sonda hepsi birlikte suzulur
  const cikis = interpolate(
    frame,
    [durationInFrames - Math.round(fps * 0.3), durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <style>{`
        @font-face {
          font-family: 'Playfair';
          src: url('${staticFile("PlayfairDisplay.ttf")}') format('truetype');
          font-weight: 400 900;
          font-style: normal;
        }
      `}</style>

      <OffthreadVideo
        src={staticFile("intro_4sn.mp4")}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />

      {/* Yazinin oturdugu bolgeye cok hafif karartma */}
      <AbsoluteFill
        style={{
          opacity: g * cikis * 0.9,
          background:
            "linear-gradient(to top, rgba(2,8,20,0.55) 0%, rgba(2,8,20,0.18) 14%, rgba(0,0,0,0) 26%)",
        }}
      />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: 54,
          opacity: cikis,
        }}
      >
        <div style={{ textAlign: "center" }}>
          {/* Ince altin cizgi */}
          <div
            style={{
              height: 2,
              width: cizgi * 420,
              margin: "0 auto 20px",
              background:
                "linear-gradient(90deg, rgba(212,175,86,0) 0%, rgba(240,214,150,0.95) 50%, rgba(212,175,86,0) 100%)",
              boxShadow: "0 0 14px rgba(240,214,150,0.7)",
            }}
          />
          <div
            style={{
              fontFamily: "Playfair, Georgia, serif",
              fontWeight: 500,
              fontSize: 40,
              letterSpacing: "0.46em",
              paddingLeft: "0.46em",
              color: "#f6efdd",
              opacity: g,
              transform: `translateY(${(1 - g) * 14}px)`,
              textShadow:
                "0 0 22px rgba(255,236,186,0.55), 0 0 54px rgba(190,220,255,0.35), 0 3px 12px rgba(0,0,0,0.85)",
              whiteSpace: "nowrap",
            }}
          >
            {slogan}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
