import React from "react";
import { dil } from "./dil";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const KIRMIZI = "#FF0033";
const GRI = "#e9e9e9";
const KOYU = "#2b2b2b";
const yum = Easing.bezier(0.33, 0, 0.12, 1);

/**
 * Altta ortada beliren abone satiri: begeni - abone - zil.
 * El imleci gelip sirayla tiklar; begeni kirmiziya doner,
 * dugme "abonelik yapildi"ya gecer, zil calar.
 */
export const AboneOl: React.FC<{
  bas?: number;
  sure?: number;
  metinOnce?: string;
  metinSonra?: string;
  olcek?: number;
}> = ({
  bas = 0,
  sure = 420,
  metinOnce = dil() === "en" ? "SUBSCRIBE" : "ABONNIEREN",
  metinSonra = dil() === "en" ? "SUBSCRIBED" : "ABONNIERT",
  olcek = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame - bas;
  if (t < -fps * 0.2 || t > sure + fps * 0.5) return null;

  const S = (sn: number) => fps * sn;

  // --- Satirin girisi ve cikisi ---
  const giris = spring({ frame: t, fps, config: { damping: 16, stiffness: 110, mass: 0.7 } });
  const cikis = interpolate(t, [sure - S(0.5), sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // --- Zaman cizelgesi (yavas: her tikin arasinda nefes var) ---
  const imlecGir = S(0.7);
  const begeniTik = S(1.7);
  const aboneTik = S(3.0);
  const zilTik = S(4.3);
  const imlecCik = S(5.1);

  const begenildi = t >= begeniTik;
  const abonelendi = t >= aboneTik;
  const zilAcik = t >= zilTik;

  // Olculer
  const o = olcek;
  const daire = 78 * o;
  const dugmeG = 268 * o;
  const dugmeY = 74 * o;
  const bosluk = 24 * o;
  const toplam = daire + bosluk + dugmeG + bosluk + daire;

  const merkezX = width / 2;
  const satirY = height * 0.865;
  const solX = merkezX - toplam / 2;

  const begeniX = solX + daire / 2;
  const dugmeX = solX + daire + bosluk + dugmeG / 2;
  const zilX = solX + daire + bosluk + dugmeG + bosluk + daire / 2;

  // Basma sicramasi
  const bas1 = interpolate(t, [begeniTik - S(0.08), begeniTik, begeniTik + S(0.18)], [1, 0.88, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const bas2 = interpolate(t, [aboneTik - S(0.08), aboneTik, aboneTik + S(0.18)], [1, 0.9, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const bas3 = interpolate(t, [zilTik - S(0.08), zilTik, zilTik + S(0.18)], [1, 0.88, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Imlec yolu: sagdan gelir, begeni -> dugme -> zil, sonra cikar.
  // Her duraga varip bir an durur, sonra yola devam eder.
  const imlecG = interpolate(t, [imlecGir, imlecGir + S(0.35)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }) * interpolate(t, [imlecCik, imlecCik + S(0.45)], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const imlecX = interpolate(
    t,
    [
      imlecGir,                 // sagdan girer
      begeniTik - S(0.15),      // begeniye varir
      begeniTik + S(0.35),      // bir an bekler
      aboneTik - S(0.15),       // dugmeye varir
      aboneTik + S(0.35),       // bekler
      zilTik - S(0.15),         // zile varir
      zilTik + S(0.4),          // bekler
      imlecCik + S(0.45),       // sagdan cikar
    ],
    [
      zilX + daire * 1.6,
      begeniX + 9 * o,
      begeniX + 9 * o,
      dugmeX - 16 * o,
      dugmeX - 16 * o,
      zilX + 9 * o,
      zilX + 9 * o,
      zilX + daire * 1.8,
    ],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum },
  );
  const bastir = (an: number) =>
    interpolate(t, [an - S(0.12), an, an + S(0.18)], [0, 8 * o, 0], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    });
  const imlecY = satirY + 30 * o + bastir(begeniTik) + bastir(aboneTik) + bastir(zilTik);

  // Zil calma — zile basildiginda
  const zilT = (t - zilTik) / fps;
  const zilAci = zilT > 0 && zilT < 1.1 ? Math.sin(zilT * 36) * Math.exp(-zilT * 3.8) * 20 : 0;
  const zilCizgi = zilT > 0 && zilT < 1.1 ? Math.max(0, 1 - zilT * 1.1) : 0;

  const g = giris * cikis;

  const daireStil = (dolu: boolean): React.CSSProperties => ({
    width: daire,
    height: daire,
    borderRadius: "50%",
    background: dolu ? KIRMIZI : GRI,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 5px 18px rgba(0,0,0,0.45)",
    transition: "none",
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g }}>
      <style>{`
        @font-face {
          font-family: 'Roboto';
          src: url('${staticFile("Roboto.ttf")}') format('truetype');
          font-weight: 100 900;
        }
      `}</style>

      <div
        style={{
          position: "absolute",
          left: solX,
          top: satirY - daire / 2,
          display: "flex",
          alignItems: "center",
          gap: bosluk,
          transform: `translateY(${(1 - giris) * 50 * o}px)`,
        }}
      >
        {/* Begeni */}
        <div style={{ ...daireStil(begenildi), transform: `scale(${bas1})` }}>
          <svg width={daire * 0.52} height={daire * 0.52} viewBox="0 0 24 24"
               fill={begenildi ? "#fff" : KOYU}>
            <path d="M2 21h3V9H2v12zm19.3-10.7c0-.9-.7-1.6-1.6-1.6h-5.1l.8-3.7v-.3c0-.4-.2-.7-.4-1L14.2 3 8.6 8.6c-.3.3-.5.7-.5 1.2v9.4c0 .9.7 1.6 1.6 1.6h7.2c.7 0 1.3-.4 1.5-1l2.5-5.8c.1-.2.1-.4.1-.6v-2.1z" />
          </svg>
        </div>

        {/* Abone dugmesi */}
        <div
          style={{
            width: dugmeG,
            height: dugmeY,
            borderRadius: 9 * o,
            background: abonelendi ? GRI : KIRMIZI,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Roboto, Arial, sans-serif",
            fontWeight: 900,
            fontSize: 33 * o,
            letterSpacing: "0.045em",
            color: abonelendi ? KOYU : "#fff",
            boxShadow: abonelendi
              ? "0 5px 18px rgba(0,0,0,0.45)"
              : `0 0 26px ${KIRMIZI}66, 0 5px 18px rgba(0,0,0,0.45)`,
            transform: `scale(${bas2})`,
            whiteSpace: "nowrap",
          }}
        >
          {abonelendi ? metinSonra : metinOnce}
        </div>

        {/* Zil */}
        <div style={{ ...daireStil(zilAcik), transform: `scale(${bas3})` }}>
          <svg width={daire * 0.5} height={daire * 0.5} viewBox="0 0 24 24"
               fill={zilAcik ? "#fff" : KOYU}>
            <g transform={`rotate(${zilAci} 12 4)`}>
              <path d="M12 22a2.2 2.2 0 0 0 2.2-2.2H9.8A2.2 2.2 0 0 0 12 22zm6.5-5.2v-5.3c0-3.2-1.7-5.9-4.7-6.6v-.7A1.8 1.8 0 0 0 12 2.4a1.8 1.8 0 0 0-1.8 1.8v.7c-3 .7-4.7 3.4-4.7 6.6v5.3L3.6 18.6v.9h16.8v-.9l-1.9-1.8z" />
            </g>
            {zilCizgi > 0 && (
              <g stroke={zilAcik ? "#fff" : KOYU} strokeWidth={1.5} fill="none" opacity={zilCizgi}>
                <path d="M3.4 8.6a7 7 0 0 1 1.8-3.4" />
                <path d="M20.6 8.6a7 7 0 0 0-1.8-3.4" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* El imleci */}
      <svg
        width={62 * o}
        height={78 * o}
        viewBox="0 0 24 30"
        style={{
          position: "absolute",
          left: imlecX,
          top: imlecY,
          opacity: imlecG,
          filter: "drop-shadow(0 3px 7px rgba(0,0,0,0.6))",
        }}
      >
        <path
          d="M8.6 1.6c-1 0-1.8.8-1.8 1.8v9.1l-1.5-1.6a1.9 1.9 0 0 0-2.7 2.7l5.3 6.6c.9 1.1 2.2 1.8 3.7 1.8h4.3a4.6 4.6 0 0 0 4.6-4.6v-5.2c0-1-.8-1.8-1.8-1.8-.4 0-.7.1-1 .3a1.8 1.8 0 0 0-2.7-1 1.8 1.8 0 0 0-2.6-.9V3.4c0-1-.8-1.8-1.8-1.8z"
          fill="#fff"
          stroke="#1a1a1a"
          strokeWidth="1.1"
        />
      </svg>
    </AbsoluteFill>
  );
};
