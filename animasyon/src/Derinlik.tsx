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

export const Derinlik: React.FC<{ baslik: string }> = ({ baslik }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const t = frame / durationInFrames;

  // --- Kamera: yavas ice girme + hafif saga kayma, yumusak ivmeli ---
  const ilerle = interpolate(t, [0, 1], [0, 1], { easing: yumusak });

  // On plan arka plandan daha cok buyur: boylece kendi eski silüetini
  // her zaman ortuyor ve arkada delik gorunmuyor.
  const arkaOlcek = interpolate(ilerle, [0, 1], [1.06, 1.13]);
  const onOlcek = interpolate(ilerle, [0, 1], [1.11, 1.21]);
  const arkaX = interpolate(ilerle, [0, 1], [0, -26]);
  const onX = interpolate(ilerle, [0, 1], [0, -46]);
  const arkaY = interpolate(ilerle, [0, 1], [0, 8]);
  const onY = interpolate(ilerle, [0, 1], [0, 14]);

  // --- Yazi: kelime kelime, bulaniktan nete ---
  const kelimeler = baslik.split(" ");
  const yaziBasla = fps * 0.55;
  const kelimeAra = fps * 0.16;

  // Alt cizgi, yazi bittikten sonra cizilir
  const cizgiBasla = yaziBasla + kelimeler.length * kelimeAra + fps * 0.2;
  const cizgi = interpolate(frame, [cizgiBasla, cizgiBasla + fps * 0.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: yumusak,
  });

  // Yazi sonda hafifce suzulur
  const yaziCikis = interpolate(
    frame,
    [durationInFrames - fps * 0.5, durationInFrames - fps * 0.12],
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
      <AbsoluteFill
        style={{
          transform: `scale(${arkaOlcek}) translate(${arkaX}px, ${arkaY}px)`,
        }}
      >
        <Img
          src={staticFile("plaka.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Arka plani hafifce geri it: derinlik hissi */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(60% 55% at 52% 52%, rgba(0,0,0,0) 40%, rgba(5,12,20,0.38) 100%)",
        }}
      />

      {/* On plan: adam + urun */}
      <AbsoluteFill
        style={{
          transform: `scale(${onOlcek}) translate(${onX}px, ${onY}px)`,
        }}
      >
        <Img
          src={staticFile("onplan.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Yazinin oturdugu yere yumusak karartma: okunabilirlik */}
      <AbsoluteFill
        style={{
          opacity: yaziCikis,
          background:
            "linear-gradient(105deg, rgba(4,10,18,0.62) 0%, rgba(4,10,18,0.34) 26%, rgba(0,0,0,0) 52%)",
        }}
      />

      {/* Yazi blogu, sahneye yatirilmis gibi perspektifli */}
      <AbsoluteFill
        style={{
          perspective: 1400,
          alignItems: "flex-start",
          justifyContent: "flex-start",
          padding: "132px 0 0 118px",
          opacity: yaziCikis,
        }}
      >
        <div
          style={{
            transform: "rotateX(9deg) rotateY(-13deg) rotateZ(-2.2deg)",
            transformOrigin: "left center",
          }}
        >
          <div
            style={{
              fontFamily: "PlayfairIt, Georgia, serif",
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: 82,
              letterSpacing: "0.075em",
              color: "#ffffff",
              textShadow:
                "0 0 26px rgba(150,228,255,0.85), 0 0 60px rgba(90,190,235,0.5), 0 5px 16px rgba(0,0,0,0.8)",
              display: "flex",
              gap: "0.34em",
              whiteSpace: "nowrap",
            }}
          >
            {kelimeler.map((k, i) => {
              const bas = yaziBasla + i * kelimeAra;
              const g = interpolate(frame, [bas, bas + fps * 0.42], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: yumusak,
              });
              return (
                <span
                  key={i}
                  style={{
                    opacity: g,
                    filter: `blur(${(1 - g) * 13}px)`,
                    transform: `translateY(${(1 - g) * 22}px)`,
                    display: "inline-block",
                  }}
                >
                  {k}
                </span>
              );
            })}
          </div>

          {/* Ince camgobegi alt cizgi */}
          <div
            style={{
              marginTop: 22,
              height: 3,
              width: `${cizgi * 100}%`,
              maxWidth: 560,
              background:
                "linear-gradient(90deg, rgba(150,228,255,1) 0%, rgba(150,228,255,0.15) 100%)",
              boxShadow: "0 0 18px rgba(150,228,255,0.9)",
            }}
          />
        </div>
      </AbsoluteFill>

      {/* Kenar karartma */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(78% 72% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
