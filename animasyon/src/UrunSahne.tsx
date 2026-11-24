/**
 * URUN SAHNESI — Flow yerine (Flow urunu bozuyordu, kullanici iptal etti,
 * 2026-11-23). Gercek urun fotografi dekupe edilir (hat/dekupe.py), partin
 * kendi resmi bulanik/karartilmis arka plan olur; urun onunde yavasca
 * yaklasir ve hafifce yana kayar, altinda yumusak golge, govdesinden isik
 * suzmesi gecer, havada parcaciklar suzulur. Urun hic degismez.
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema } from "./tema";

export type UrunSahneOz = {
  urun: string;          // public icindeki dekupe PNG (seffaf)
  arka: string;          // public icindeki arka plan resmi
  yon?: number;          // +1 sagdan sola kayar, -1 soldan saga
  boy?: number;          // urun yuksekligi, kadraj oraninda (0.55)
  x?: number;            // urun merkezi, kadraj yuzdesi (50)
  sure?: number;         // kare
};

const parcaciklar = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37.7) % 100, y: (i * 61.3) % 100, r: 1.5 + ((i * 7) % 4), h: 0.25 + ((i * 13) % 10) / 20,
}));

export const UrunSahne: React.FC<UrunSahneOz> = ({ urun, arka, yon = 1, boy = 0.55, x = 50, sure }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, durationInFrames } = useVideoConfig();
  const D = sure ?? durationInFrames;
  const t = Math.min(1, frame / D);
  const giris = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const olcek = 0.94 + 0.1 * t;                 // yavas yaklasma
  const kay = yon * (18 - 36 * t);              // hafif yana kayma (px)
  const egim = yon * (2.2 - 4.4 * t);           // hafif yatma (derece)
  const arkaKay = -yon * (24 - 48 * t);         // arka plan ters yone: derinlik
  const sweep = interpolate(frame, [D * 0.25, D * 0.7], [-0.4, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const UH = H * boy;
  const parilti = tema().parilti;
  return (
    <AbsoluteFill style={{ background: "#0b0d10", overflow: "hidden" }}>
      <Img src={staticFile(arka)} style={{
        position: "absolute", width: W * 1.15, height: H * 1.15, left: -W * 0.075 + arkaKay, top: -H * 0.075,
        objectFit: "cover", filter: "blur(22px) brightness(0.55) saturate(0.85)",
        transform: `scale(${1.04 + 0.04 * t})`,
      }} />
      {/* vinyet + urune dusen sicak isik */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 55% at ${x}% 55%, rgba(${parilti},0.20), rgba(0,0,0,0) 60%), radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)` }} />
      {parcaciklar.map((p, i) => {
        const yy = (p.y - t * 18 * p.h * 2 + 100) % 100;
        return <div key={i} style={{ position: "absolute", left: `${(p.x + t * 4) % 100}%`, top: `${yy}%`,
          width: p.r * 2, height: p.r * 2, borderRadius: p.r, background: `rgba(${parilti},${0.35 * giris})`,
          boxShadow: `0 0 ${p.r * 4}px rgba(${parilti},0.6)` }} />;
      })}
      {/* golge */}
      <div style={{ position: "absolute", left: `${x}%`, top: H * 0.55 + UH * 0.47, width: UH * 1.1, height: UH * 0.12,
        transform: `translate(-50%, 0) translateX(${kay}px) scale(${olcek})`, borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(0,0,0,0.75), rgba(0,0,0,0) 70%)", opacity: giris }} />
      {/* urun + isik suzmesi (maske: urunun kendi seffafligi) */}
      <div style={{ position: "absolute", left: `${x}%`, top: H * 0.55, height: UH,
        transform: `translate(-50%, -50%) translateX(${kay}px) scale(${olcek}) rotate(${egim}deg)`, opacity: giris }}>
        <Img src={staticFile(urun)} style={{ height: UH, display: "block", filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.55))" }} />
        <div style={{ position: "absolute", inset: 0,
          WebkitMaskImage: `url(${staticFile(urun)})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile(urun)})`, maskSize: "100% 100%",
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep * 100 - 18}%, rgba(255,250,235,0.55) ${sweep * 100}%, rgba(255,255,255,0) ${sweep * 100 + 18}%)`,
          mixBlendMode: "screen" }} />
      </div>
    </AbsoluteFill>
  );
};
