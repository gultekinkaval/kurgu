/**
 * PREMIUM TECH INTRO — 4 sn (100 kare, 25 fps), tamamen kodla cizilir (hazir video yok).
 * Akis:
 *  0,0-1,4 sn  karanlik, mavi isik cizgileri ve parcaciklar merkeze akar, iki halka cizilir (riser)
 *  1,4-1,6 sn  logo derinlikten carparak oturur: beyaz flas, sok dalgasi, kamera sarsintisi (impact+boom)
 *  1,6-3,4 sn  arkada donen isik huzmeleri, logonun uzerinden metal parilti, anamorfik flare, slogan acilir
 *  3,4-4,0 sn  logo hafif yaklasir, isik patlamasiyla karartiya gecer
 * Logo: public/tech_logo.png (kanal/premium_tech_logo.png kopyasi, seffaf kose).
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const MAVI = "#2f9bff";
const ACIK = "#9fe3ff";
const CARPMA = 36; // logonun oturdugu kare (1,44 sn)
const LOGO = 600; // logo capi (px)
const MX = 960;
const MY = 470; // logo merkezi

const sinir = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const yum = Easing.bezier(0.22, 1, 0.36, 1);

/** Merkeze akan, carpmada disari sacilan parcaciklar */
const Parcaciklar: React.FC<{ f: number }> = ({ f }) => {
  const n = 90;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }).map((_, i) => {
        const aci = random(`a${i}`) * Math.PI * 2;
        const uzak = 700 + random(`u${i}`) * 700;
        const hiz = 0.6 + random(`h${i}`) * 0.6;
        const boy = 1.5 + random(`b${i}`) * 3.5;
        let r: number;
        let op: number;
        if (f < CARPMA) {
          const t = interpolate(f, [0, CARPMA], [0, 1], sinir);
          r = uzak * (1 - Math.pow(t, 1.6) * 0.82 * hiz);
          op = interpolate(f, [0, 8, CARPMA - 4, CARPMA], [0, 0.9, 0.9, 0.3], sinir);
        } else {
          const t = (f - CARPMA) / 64;
          r = 330 + t * (900 + random(`s${i}`) * 900) * hiz;
          op = interpolate(f, [CARPMA, CARPMA + 4, 100], [1, 0.85, 0], sinir);
        }
        const x = MX + Math.cos(aci) * r;
        const y = MY + Math.sin(aci) * r * 0.75;
        // hareket yonunde iz
        const iz = f < CARPMA ? 22 * hiz : 40 * hiz * interpolate(f, [CARPMA, CARPMA + 30], [1, 0.2], sinir);
        const yon = f < CARPMA ? -1 : 1;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - Math.cos(aci) * iz * yon}
            y2={y - Math.sin(aci) * iz * 0.75 * yon}
            stroke={i % 3 === 0 ? "#ffffff" : ACIK}
            strokeWidth={boy}
            strokeLinecap="round"
            opacity={op}
          />
        );
      })}
    </svg>
  );
};

/** Ekrani yatay gecen anamorfik isik cizgileri */
const IsikCizgileri: React.FC<{ f: number }> = ({ f }) => (
  <>
    {Array.from({ length: 7 }).map((_, i) => {
      const y = 120 + random(`cy${i}`) * 840;
      const bas = random(`cb${i}`) * 18;
      const sure = 20 + random(`cs${i}`) * 14;
      const t = interpolate(f, [bas, bas + sure], [0, 1], sinir);
      const sag = i % 2 === 0;
      const x = sag ? interpolate(t, [0, 1], [-900, 2100]) : interpolate(t, [0, 1], [2100, -900]);
      const op = Math.sin(t * Math.PI) * (0.35 + random(`co${i}`) * 0.5);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - 450,
            top: y,
            width: 900,
            height: 2 + random(`ch${i}`) * 3,
            background: `linear-gradient(90deg, transparent, ${ACIK}, #fff, ${ACIK}, transparent)`,
            opacity: op,
            filter: "blur(1px)",
            boxShadow: `0 0 18px ${MAVI}`,
          }}
        />
      );
    })}
  </>
);

/** Logo etrafinda cizilen, ters yonlere donen iki halka */
const Halkalar: React.FC<{ f: number }> = ({ f }) => {
  const ciz = interpolate(f, [4, CARPMA], [0, 1], { ...sinir, easing: yum });
  const sonra = interpolate(f, [CARPMA, CARPMA + 12], [1, 0.55], sinir);
  const halka = (r: number, kalin: number, donus: number, tire: string, renk: string) => {
    const cevre = 2 * Math.PI * r;
    return (
      <circle
        cx={MX}
        cy={MY}
        r={r}
        fill="none"
        stroke={renk}
        strokeWidth={kalin}
        strokeDasharray={tire === "duz" ? `${cevre * ciz} ${cevre}` : tire}
        strokeLinecap="round"
        transform={`rotate(${donus} ${MX} ${MY})`}
        opacity={(tire === "duz" ? 1 : ciz) * sonra}
        style={{ filter: `drop-shadow(0 0 10px ${MAVI})` }}
      />
    );
  };
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {halka(LOGO / 2 + 40, 3, -90 + f * 3.2, "duz", ACIK)}
      {halka(LOGO / 2 + 70, 2, 90 - f * 2.4, "duz", MAVI)}
      {halka(LOGO / 2 + 105, 6, f * 1.5, "4 26", ACIK)}
    </svg>
  );
};

/** Carpmada genisleyen sok dalgasi */
const SokDalgasi: React.FC<{ f: number; gecikme: number; renk: string }> = ({ f, gecikme, renk }) => {
  const t = interpolate(f, [CARPMA + gecikme, CARPMA + gecikme + 22], [0, 1], { ...sinir, easing: Easing.out(Easing.cubic) });
  if (t <= 0 || t >= 1) return null;
  const r = 300 + t * 1100;
  return (
    <div
      style={{
        position: "absolute",
        left: MX - r,
        top: MY - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        border: `${interpolate(t, [0, 1], [14, 1])}px solid ${renk}`,
        boxShadow: `0 0 40px ${MAVI}, inset 0 0 40px ${MAVI}`,
        opacity: 1 - t,
      }}
    />
  );
};

export const TechIntro: React.FC<{ slogan: string; ses: boolean }> = ({ slogan, ses }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();

  // Logo derinlikten gelir, carpar, hafif yaylanir
  const gelis = interpolate(f, [8, CARPMA], [0, 1], { ...sinir, easing: Easing.in(Easing.cubic) });
  const yay = spring({ frame: f - CARPMA, fps, config: { damping: 9, stiffness: 160, mass: 0.6 } });
  const olcek =
    f < CARPMA ? interpolate(gelis, [0, 1], [0.05, 1.12]) : interpolate(yay, [0, 1], [1.12, 1]) + (f > 84 ? (f - 84) * 0.009 : 0);
  const logoOp = interpolate(f, [8, 16], [0, 1], sinir);
  const bulan = f < CARPMA ? interpolate(gelis, [0, 1], [18, 0]) : 0;
  const donus = f < CARPMA ? interpolate(gelis, [0, 1], [-28, 0]) : 0;

  // Kamera sarsintisi
  const sars = f >= CARPMA && f < CARPMA + 9 ? (1 - (f - CARPMA) / 9) * 14 : 0;
  const sx = sars * (random(`sx${f}`) - 0.5) * 2;
  const sy = sars * (random(`sy${f}`) - 0.5) * 2;

  // Flaslar
  const flas = interpolate(f, [CARPMA - 1, CARPMA, CARPMA + 7], [0, 0.85, 0], sinir);
  const sonFlas = interpolate(f, [88, 93, 100], [0, 0.55, 0], sinir);
  const karar = interpolate(f, [93, D - 1], [0, 1], sinir);

  // Arka isik huzmeleri ve parilti
  const huzme = interpolate(f, [CARPMA, CARPMA + 14], [0, 1], sinir) * interpolate(f, [90, 99], [1, 0.4], sinir);
  const parilti = interpolate(f, [48, 66], [-0.4, 1.4], { ...sinir, easing: Easing.inOut(Easing.cubic) });
  const flare = interpolate(f, [CARPMA, CARPMA + 4, CARPMA + 30], [0, 1, 0.25], sinir);

  // Slogan
  const sl = interpolate(f, [56, 74], [0, 1], { ...sinir, easing: yum });
  const cizgi = interpolate(f, [52, 70], [0, 1], { ...sinir, easing: yum });

  const maske = {
    WebkitMaskImage: `url(${staticFile("tech_logo.png")})`,
    WebkitMaskSize: "100% 100%",
    maskImage: `url(${staticFile("tech_logo.png")})`,
    maskSize: "100% 100%",
  } as React.CSSProperties;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {ses && (
        <>
          <Audio src={staticFile("sfx/riser.wav")} volume={0.7} />
          <Sequence from={CARPMA - 2}>
            <Audio src={staticFile("sfx/impact.wav")} volume={1} />
          </Sequence>
          <Sequence from={CARPMA}>
            <Audio src={staticFile("sfx/boom.wav")} volume={0.85} />
          </Sequence>
          <Sequence from={50}>
            <Audio src={staticFile("sfx/tick.wav")} volume={0.5} />
          </Sequence>
          <Sequence from={58}>
            <Audio src={staticFile("sfx/tok.wav")} volume={0.35} />
          </Sequence>
        </>
      )}

      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        {/* Derin lacivert zemin, merkezden nefes alan isik */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at ${MX}px ${MY}px, rgba(20,90,200,${0.25 + huzme * 0.35}) 0%, rgba(5,20,60,0.9) 35%, #01040c 75%)`,
          }}
        />
        {/* Zemin izgarasi (perspektif) */}
        <div
          style={{
            position: "absolute",
            left: -400,
            right: -400,
            top: 640,
            height: 700,
            backgroundImage: `linear-gradient(${MAVI}55 1px, transparent 1px), linear-gradient(90deg, ${MAVI}55 1px, transparent 1px)`,
            backgroundSize: "80px 80px",
            backgroundPosition: `0 ${f * 3}px`,
            transform: "perspective(500px) rotateX(70deg)",
            transformOrigin: "50% 0%",
            opacity: interpolate(f, [10, 40], [0, 0.55], sinir),
            WebkitMaskImage: "linear-gradient(transparent, #000 30%, transparent 95%)",
          }}
        />

        {/* Donen isik huzmeleri */}
        <div
          style={{
            position: "absolute",
            left: MX - 1100,
            top: MY - 1100,
            width: 2200,
            height: 2200,
            borderRadius: "50%",
            background: `repeating-conic-gradient(from ${f * 0.9}deg, rgba(120,200,255,0.18) 0deg 5deg, transparent 5deg 18deg)`,
            WebkitMaskImage: "radial-gradient(circle, #000 18%, transparent 62%)",
            opacity: huzme,
          }}
        />

        <IsikCizgileri f={f} />
        <Parcaciklar f={f} />
        <Halkalar f={f} />
        <SokDalgasi f={f} gecikme={0} renk="#ffffff" />
        <SokDalgasi f={f} gecikme={4} renk={ACIK} />

        {/* Logonun arkasindaki parlama */}
        <div
          style={{
            position: "absolute",
            left: MX - LOGO * 0.75,
            top: MY - LOGO * 0.75,
            width: LOGO * 1.5,
            height: LOGO * 1.5,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(90,180,255,0.75) 0%, rgba(40,120,255,0.25) 45%, transparent 70%)`,
            opacity: logoOp * (0.5 + huzme * 0.5),
            transform: `scale(${olcek})`,
          }}
        />

        {/* LOGO */}
        <div
          style={{
            position: "absolute",
            left: MX - LOGO / 2,
            top: MY - LOGO / 2,
            width: LOGO,
            height: LOGO,
            transform: `scale(${olcek}) rotate(${donus}deg)`,
            opacity: logoOp,
            filter: `blur(${bulan}px) drop-shadow(0 20px 40px rgba(0,0,0,0.7)) drop-shadow(0 0 30px rgba(60,160,255,0.6))`,
          }}
        >
          <Img src={staticFile("tech_logo.png")} style={{ width: "100%", height: "100%" }} />
          {/* Metal parilti: logonun kendi seklinde gecen capraz isik */}
          <div
            style={{
              ...maske,
              position: "absolute",
              inset: 0,
              background: `linear-gradient(115deg, transparent ${parilti * 100 - 14}%, rgba(255,255,255,0.85) ${parilti * 100}%, transparent ${parilti * 100 + 14}%)`,
              mixBlendMode: "screen",
            }}
          />
        </div>

        {/* Anamorfik flare (logonun sag ust parlak noktasindan) */}
        <div
          style={{
            position: "absolute",
            left: MX - 900,
            top: MY - 140,
            width: 1800,
            height: 6,
            background: `linear-gradient(90deg, transparent, ${MAVI}, #fff, ${MAVI}, transparent)`,
            filter: "blur(2px)",
            opacity: flare,
            boxShadow: `0 0 30px ${ACIK}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: MX + 150 - 60,
            top: MY - 140 - 60,
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "radial-gradient(circle, #fff 0%, rgba(160,220,255,0.6) 25%, transparent 70%)",
            opacity: flare,
          }}
        />

        {/* Slogan */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: MY + LOGO / 2 + 70,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              width: 760 * cizgi,
              height: 3,
              background: `linear-gradient(90deg, transparent, ${ACIK}, #fff, ${ACIK}, transparent)`,
              boxShadow: `0 0 16px ${MAVI}`,
            }}
          />
          <div
            style={{
              fontFamily: "Archivo, 'Arial Black', Arial, sans-serif",
              fontWeight: 800,
              fontSize: 46,
              color: "#eaf6ff",
              letterSpacing: interpolate(sl, [0, 1], [40, 16]),
              opacity: sl,
              transform: `translateY(${(1 - sl) * 24}px)`,
              textShadow: `0 0 18px ${MAVI}, 0 2px 4px #000`,
              whiteSpace: "nowrap",
            }}
          >
            {slogan}
          </div>
        </div>
      </AbsoluteFill>

      {/* Vinyet */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.75) 100%)" }} />
      {/* Flaslar ve cikis */}
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flas }} />
      <AbsoluteFill style={{ backgroundColor: "#cfeaff", opacity: sonFlas }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: karar }} />
    </AbsoluteFill>
  );
};
