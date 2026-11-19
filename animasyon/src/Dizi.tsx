import React from "react";
import { AbsoluteFill, Series, staticFile } from "remotion";
import { Sahne, SahneProps } from "./Sahne";

type Plan = SahneProps & { sure: number };

export const planlar: Plan[] = [
  {
    sure: 600,
    arka: "arkaA.png",
    on: "onplan.png",
    baslik: "Weniger bücken",
    hareket: "sirali",
    kamera: "iceri",
    yer: "solUst",
    renk: "rgba(190,240,255,0.9)",
    derinlik: 1.0,
  },
  {
    sure: 500,
    arka: "arkaB.png",
    on: "onplanB2.png",
    baslik: "Schalter-Stecker-Kombi",
    hareket: "dalga",
    kamera: "disari",
    yer: "solAlt",
    renk: "rgba(150,228,255,0.95)",
    derinlik: 0.45,
  },
  {
    sure: 600,
    arka: "arkaC.png",
    on: "onplanC2.png",
    baslik: "Frisches Hartholz",
    hareket: "nefes",
    kamera: "yanlamasina",
    yer: "sagAlt",
    renk: "rgba(200,245,255,0.95)",
    derinlik: 1.0,
  },
];

export const Dizi: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <style>{`
      @font-face {
        font-family: 'Dancing';
        src: url('${staticFile("DancingScript.ttf")}') format('truetype');
        font-weight: 400 700;
      }
    `}</style>
    <Series>
      {planlar.map((p, i) => (
        <Series.Sequence key={i} durationInFrames={p.sure}>
          <Sahne {...p} />
        </Series.Sequence>
      ))}
    </Series>
  </AbsoluteFill>
);

