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
import { AltBant, FontTanimi, PartBasligi, TeknikEtiket } from "./Katmanlar";
import { AboneOl } from "./AboneOl";

const yum = Easing.bezier(0.3, 0, 0.12, 1);

/**
 * PART 05 koreografisinin kisaltilmis provasi:
 * baslik -> etiket -> amazon -> abone -> baslik geri
 * Gercekte bu 3 dakikaya yayilir; burada 26 saniyeye sikistirildi.
 */
export const KatmanDeneme: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const S = (sn: number) => Math.round(fps * sn);

  const ilerle = interpolate(frame / durationInFrames, [0, 1], [0, 1], { easing: yum });
  const aOlcek = interpolate(ilerle, [0, 1], [1.03, 1.1]);
  const aX = interpolate(ilerle, [0, 1], [0, -20]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FontTanimi />

      <AbsoluteFill style={{ transform: `scale(${aOlcek}) translateX(${aX}px)` }}>
        <Img src={staticFile("arkaA.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${aOlcek * 1.05}) translateX(${aX * 1.3}px)` }}>
        <Img src={staticFile("onplan.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>

      {/* Kose rozeti — hep acik */}
      <div style={{
        position: "absolute", left: 28, top: 24, width: 104, height: 104,
        opacity: 0.93, filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.6))",
      }}>
        <Img src={staticFile("logo_kose.png")} style={{ width: "100%", height: "100%" }} />
      </div>

      {/* 1) Baslik girer */}
      <PartBasligi
        numara="05" urun="Scheppach HL460" rol="BUDGET"
        bas={S(0.4)} sure={S(5.2)}
      />

      {/* 2) Baslik cikar, etiket girer */}
      <TeknikEtiket
        bas={S(6.2)}
        sure={S(7.0)}
        maddeler={[
          "* 4 t Spaltkraft · liegend",
          "* 1.500 W · 230 V",
          "* Holz bis 37 cm · Ø 5–25 cm",
          "* Hub stufenlos einstellbar",
          "* Zwei-Hand-Bedienung + Schutzkäfig",
          "* 49 kg · Transporträder",
        ]}
      />

      {/* 3) Amazon linkleri */}
      <AltBant
        metin="👇 PRODUKTLINKS IN DER BESCHREIBUNG 👇"
        bas={S(13.8)}
        sure={S(4.6)}
      />

      {/* 4) Abone ol */}
      <AboneOl bas={S(18.9)} sure={S(5.6)} olcek={0.82} />

      {/* 5) Baslik geri gelir — daha sakin */}
      <PartBasligi
        numara="05" urun="Scheppach HL460" rol="BUDGET"
        bas={S(25.0)} sure={S(5.0)} ikinciGelis
      />

      <AbsoluteFill style={{
        background: "radial-gradient(84% 78% at 50% 48%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.42) 100%)",
      }} />
    </AbsoluteFill>
  );
};
