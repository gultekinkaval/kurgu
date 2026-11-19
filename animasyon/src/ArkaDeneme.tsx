/**
 * OZNE KATMANI DENEMESI — yalniz gostermek icin, videoda kullanilmaz.
 *
 * Ayni sahne iki kere: solda ozne katmani KAPALI (etiket cizgisi
 * govdenin onunden geciyor, cikartma gibi), sagda ACIK (cizgi
 * govdenin arkasina giriyor).
 *
 * Ozne govdesi kadrajda yaklasik x %42,5-61,6 arasinda.
 */
import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { kilit } from "./KameraKilit";

const HEDEF = { x: 52, y: 40 };     // govdenin uzerindeki mavi dugme
const KART = { x: 16, y: 22 };      // etiket kartinin yeri (solda)
// efekt.py'nin yazdigi kutu.json ile ayni
const KUTU = { x: 720, y: 211, en: 562, boy: 802, kare: 100 };

const Etiket: React.FC<{ a: { x: number; y: number }; w: number; h: number }> = ({
  a, w, h,
}) => {
  const ax = (a.x / 100) * w;
  const ay = (a.y / 100) * h;
  const bx = (KART.x / 100) * w;
  const by = (KART.y / 100) * h;
  const renk = "rgba(255,206,84,0.98)";
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <line x1={bx} y1={by} x2={ax} y2={ay} stroke={renk} strokeWidth={6} />
      <circle cx={ax} cy={ay} r={60} fill="none" stroke={renk} strokeWidth={6} />
      <circle cx={ax} cy={ay} r={7} fill={renk} />
      <rect x={bx - 196} y={by - 46} width={392} height={78} rx={10}
            fill="rgba(10,14,20,0.9)" stroke={renk} strokeWidth={4} />
      <text x={bx} y={by + 12} fill={renk} fontSize={40} fontWeight={800}
            fontFamily="Inter, Arial, sans-serif" textAnchor="middle">
        2000 WATT
      </text>
    </svg>
  );
};

const Yarim: React.FC<{ onKatman: boolean; baslik: string }> = ({
  onKatman, baslik,
}) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, durationInFrames } = useVideoConfig();
  const a = kilit(HEDEF, "yanlamasina", frame, durationInFrames);
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile("deneme/arka_taban.mp4")}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <Etiket a={a} w={w} h={h} />
      {onKatman && (
        <Img
          src={staticFile(
            `deneme/arka_on/${String(Math.min(frame, KUTU.kare - 1))
              .padStart(4, "0")}.webp`)}
          style={{
            position: "absolute",
            left: `${(KUTU.x / 1920) * 100}%`,
            top: `${(KUTU.y / 1080) * 100}%`,
            width: `${(KUTU.en / 1920) * 100}%`,
            height: `${(KUTU.boy / 1080) * 100}%`,
          }}
        />
      )}
      <div style={{
        position: "absolute", left: 40, bottom: 34,
        color: "rgba(230,240,255,0.95)", background: "rgba(0,0,0,0.6)",
        padding: "10px 20px", borderRadius: 8, fontSize: 34, fontWeight: 800,
        fontFamily: "Inter, Arial, sans-serif",
      }}>{baslik}</div>
    </AbsoluteFill>
  );
};

export const ArkaDeneme: React.FC<{
  onKatman: boolean;
  /** Alfa denetimi: webm'i KIRMIZI zemin uzerine tek basina koyar.
      Saydamlik calisiyorsa yalniz ozne gorunur, gerisi kirmizi kalir.
      Calismiyorsa kirmizi tamamen ortulur. */
  alfaDenetimi?: boolean;
}> = ({ onKatman, alfaDenetimi }) => {
  if (alfaDenetimi) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#e01020" }}>
        <Img src={staticFile("deneme/arka_on/0050.webp")}
             style={{
               position: "absolute",
               left: `${(KUTU.x / 1920) * 100}%`,
               top: `${(KUTU.y / 1080) * 100}%`,
               width: `${(KUTU.en / 1920) * 100}%`,
               height: `${(KUTU.boy / 1080) * 100}%`,
             }} />
      </AbsoluteFill>
    );
  }
  return (
    <Yarim onKatman={onKatman}
           baslik={onKatman ? "YENI — cizgi oznenin ARKASINDA"
                            : "ESKI — cizgi oznenin ONUNDE"} />
  );
};
