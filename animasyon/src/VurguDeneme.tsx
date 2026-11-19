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
import { AkisOku, IsiAkisi, OlcuCizgi, VurguHalka } from "./Vurgular";

const yum = Easing.bezier(0.3, 0, 0.12, 1);

export const VurguDeneme: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const ilerle = interpolate(frame / durationInFrames, [0, 1], [0, 1], { easing: yum });
  const aOlcek = interpolate(ilerle, [0, 1], [1.04, 1.1]);
  const aX = interpolate(ilerle, [0, 1], [0, -16]);
  const oOlcek = aOlcek * 1.05;
  const oX = aX * 1.3;

  const S = (sn: number) => Math.round(fps * sn);

  const arkaKatman = (
    <AbsoluteFill style={{ transform: `scale(${aOlcek}) translateX(${aX}px)` }}>
      <Img src={staticFile("arkaA.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
  const onKatman = (
    <AbsoluteFill style={{ transform: `scale(${oOlcek}) translateX(${oX}px)` }}>
      <Img src={staticFile("onplan.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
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

      {arkaKatman}

      {/* --- ARKA KATMAN GRAFIKLERI: urun bunlarin onune geciyor --- */}
      <IsiAkisi
        merkez={{ x: 31, y: 70 }}
        genislik={110}
        renk="rgba(255,168,92,0.62)"
        yon="yukari"
        bas={S(1.0)}
        sure={S(6.4)}
        adet={34}
        menzil={260}
      />

      {onKatman}

      {/* --- ON KATMAN GRAFIKLERI --- */}
      <VurguHalka
        merkez={{ x: 30, y: 70 }}
        etiket={{ x: 19, y: 48 }}
        metin="fünfzehnhundert Watt"
        renk="rgba(150,224,255,0.98)"
        bas={S(0.7)}
        sure={S(4.0)}
        cap={112}
        egim={0.33}
        donus={-9}
        punto={44}
      />

      <AkisOku
        nokta={[{ x: 25, y: 63 }, { x: 34, y: 57 }, { x: 45, y: 54 }]}
        renk="rgba(255,178,96,0.98)"
        bas={S(4.2)}
        sure={S(3.6)}
        genislikBas={15}
        genislikSon={4}
        hiz={1.15}
      />

      <OlcuCizgi
        a={{ x: 20, y: 81 }}
        b={{ x: 40, y: 79 }}
        metin="siebenunddreißig Zentimeter"
        renk="rgba(170,226,255,0.96)"
        bas={S(4.6)}
        sure={S(3.2)}
        punto={40}
      />

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(82% 76% at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
