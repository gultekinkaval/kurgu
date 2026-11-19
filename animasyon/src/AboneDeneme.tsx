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
import { AboneOl } from "./AboneOl";

const yum = Easing.bezier(0.3, 0, 0.12, 1);

export const AboneDeneme: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const ilerle = interpolate(frame / durationInFrames, [0, 1], [0, 1], { easing: yum });
  const aOlcek = interpolate(ilerle, [0, 1], [1.04, 1.1]);
  const aX = interpolate(ilerle, [0, 1], [0, -16]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${aOlcek}) translateX(${aX}px)` }}>
        <Img src={staticFile("arkaA.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${aOlcek * 1.05}) translateX(${aX * 1.3}px)` }}>
        <Img src={staticFile("onplan.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>

      {/* Sol ust kose rozeti — gercek kadrajda nasil duracagini da gorelim */}
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 46,
          width: 104,
          height: 104,
          opacity: 0.93,
          filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.6))",
        }}
      >
        <Img src={staticFile("logo_kose.png")} style={{ width: "100%", height: "100%" }} />
      </div>

      <AboneOl bas={Math.round(fps * 0.5)} sure={Math.round(fps * 7.6)} />

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(82% 76% at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
