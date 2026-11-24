/**
 * RohrStil — "daha profesyonel animasyon" denemesi (06, kullanici: "cok sonuk,
 * cizgi film gibi"). Ayni bilgi (boru capi 40–70 mm) uc tarzda:
 *   A cam    buzlu cam panel, metal boru kesiti, cap oku, buyuk rakam
 *   B hud    teknik/muhendislik ekrani: ince cizgi, kose isaretleri, tarama
 *   C yayin  TV alt-ucgen: dolu renk blogu, kayarak gelen net tipografi
 */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const SARI = "#F5C400";
const FONT = "Archivo, Arial, sans-serif";
const E = Easing.bezier(0.16, 1, 0.3, 1);

const A = (f: number, a: number, b: number, c: number, d: number) =>
  interpolate(f, [a, b], [c, d], { easing: E, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/* Metal boru kesiti + cap oku (SVG) */
const BoruKesit: React.FC<{ f: number; r: number; renk: string; ince?: boolean }> = ({ f, r, renk, ince }) => {
  const ac = A(f, 4, 26, 0, 1);
  const ok = A(f, 18, 34, 0, 1);
  const R = r, cx = R + 10, cy = R + 10;
  return (
    <svg width={2 * R + 20} height={2 * R + 20} style={{ display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id="metal" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f2f4f6" /><stop offset="45%" stopColor="#9aa3ab" />
          <stop offset="80%" stopColor="#4a5158" /><stop offset="100%" stopColor="#2a2f34" />
        </radialGradient>
        <radialGradient id="ic" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#05070a" /><stop offset="100%" stopColor="#1a1f25" />
        </radialGradient>
      </defs>
      {!ince && <circle cx={cx} cy={cy} r={R} fill="url(#metal)" opacity={ac} />}
      {!ince && <circle cx={cx} cy={cy} r={R * 0.78 * ac} fill="url(#ic)" />}
      {ince && <circle cx={cx} cy={cy} r={R} fill="none" stroke={renk} strokeWidth={1.5}
        strokeDasharray={`${2 * Math.PI * R * ac} 9999`} transform={`rotate(-90 ${cx} ${cy})`} />}
      {ince && <circle cx={cx} cy={cy} r={R * 0.78} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1}
        strokeDasharray="4 6" opacity={ac} />}
      {/* cap oku */}
      <line x1={cx - R * 0.74 * ok} y1={cy} x2={cx + R * 0.74 * ok} y2={cy} stroke={renk} strokeWidth={ince ? 2 : 3} />
      <polygon points={`${cx - R * 0.74 * ok},${cy} ${cx - R * 0.74 * ok + 10},${cy - 6} ${cx - R * 0.74 * ok + 10},${cy + 6}`} fill={renk} opacity={ok} />
      <polygon points={`${cx + R * 0.74 * ok},${cy} ${cx + R * 0.74 * ok - 10},${cy - 6} ${cx + R * 0.74 * ok - 10},${cy + 6}`} fill={renk} opacity={ok} />
      <circle cx={cx} cy={cy} r={3} fill={renk} opacity={ok} />
    </svg>
  );
};

/* A — CAM PANEL */
const Cam: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const sp = spring({ frame: f, fps, config: { damping: 16, mass: 0.7 } });
  const say = (a: number) => Math.round(A(f, 14, 40, 0, a));
  const sweep = A(f, 30, 60, -0.3, 1.3);
  const bar = A(f, 26, 50, 0, 1);
  return (
    <div style={{ position: "absolute", left: 90, top: 120, width: 620, height: 300,
      transform: `translateY(${(1 - sp) * 40}px)`, opacity: sp,
      borderRadius: 22, overflow: "hidden",
      background: "linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))",
      backdropFilter: "blur(18px) saturate(1.3)", WebkitBackdropFilter: "blur(18px) saturate(1.3)",
      border: "1px solid rgba(255,255,255,0.28)",
      boxShadow: "0 30px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.35)" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, transparent ${sweep * 100 - 12}%, rgba(255,255,255,0.22) ${sweep * 100}%, transparent ${sweep * 100 + 12}%)` }} />
      <div style={{ position: "absolute", left: 30, top: 34 }}><BoruKesit f={f} r={100} renk={SARI} /></div>
      <div style={{ position: "absolute", left: 270, top: 40, fontFamily: FONT }}>
        <div style={{ fontSize: 16, letterSpacing: "0.28em", color: "rgba(255,255,255,0.75)", fontWeight: 600 }}>ROHRDURCHMESSER</div>
        <div style={{ fontSize: 80, fontWeight: 800, color: "#fff", lineHeight: 1, marginTop: 10, whiteSpace: "nowrap", fontVariationSettings: "'wdth' 75",
          textShadow: "0 6px 24px rgba(0,0,0,0.45)" }}>
          {say(40)}<span style={{ color: SARI }}>–</span>{say(70)}<span style={{ fontSize: 34, color: "rgba(255,255,255,0.8)", marginLeft: 8 }}>mm</span>
        </div>
        <div style={{ position: "relative", width: 300, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.18)", marginTop: 26 }}>
          <div style={{ position: "absolute", left: 300 * 40 / 90, width: 300 * 30 / 90 * bar, height: 8, borderRadius: 4,
            background: `linear-gradient(90deg, ${SARI}, #ffe27a)`, boxShadow: `0 0 16px ${SARI}` }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", width: 300, marginTop: 8, fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
          <span>0</span><span>45</span><span>90 mm</span></div>
        <div style={{ marginTop: 14, fontSize: 18, color: "rgba(255,255,255,0.9)", fontWeight: 600, opacity: A(f, 40, 52, 0, 1) }}>Nur für diese Rohre</div>
      </div>
    </div>
  );
};

/* B — TEKNIK HUD */
const Hud: React.FC<{ f: number }> = ({ f }) => {
  const ac = A(f, 0, 14, 0, 1);
  const kose = (x: number, y: number, rx: number, ry: number) => (
    <div style={{ position: "absolute", left: x, top: y, width: 26, height: 26,
      borderLeft: rx ? "none" : `2px solid ${SARI}`, borderRight: rx ? `2px solid ${SARI}` : "none",
      borderTop: ry ? "none" : `2px solid ${SARI}`, borderBottom: ry ? `2px solid ${SARI}` : "none", opacity: ac }} />);
  const tara = A(f, 10, 50, 0, 1);
  const say = (a: number) => String(Math.round(A(f, 16, 42, 0, a))).padStart(2, "0");
  return (
    <div style={{ position: "absolute", left: 90, top: 120, width: 620, height: 300, background: "rgba(4,8,12,0.55)" , opacity: ac }}>
      {kose(0, 0, 0, 0)}{kose(594, 0, 1, 0)}{kose(0, 274, 0, 1)}{kose(594, 274, 1, 1)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300 * tara, height: 2, background: `linear-gradient(90deg, transparent, ${SARI}, transparent)`, opacity: tara < 1 ? 0.8 : 0 }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
      <div style={{ position: "absolute", left: 34, top: 40 }}><BoruKesit f={f} r={100} renk={SARI} ince /></div>
      <div style={{ position: "absolute", left: 280, top: 36, fontFamily: "'JetBrains Mono', Consolas, monospace", color: "#e8f0f8" }}>
        <div style={{ fontSize: 14, letterSpacing: "0.3em", color: SARI }}>// ROHR Ø  SPEC</div>
        <div style={{ fontSize: 78, fontWeight: 700, marginTop: 8, letterSpacing: "-0.02em" }}>{say(40)}—{say(70)}<span style={{ fontSize: 26, color: SARI }}> MM</span></div>
        {[["MIN", "40 mm"], ["MAX", "70 mm"], ["QUELLE", "PRODUKTSEITE"]].map(([a, b], i) => (
          <div key={a} style={{ display: "flex", gap: 18, fontSize: 15, marginTop: i ? 6 : 14, opacity: A(f, 36 + i * 5, 44 + i * 5, 0, 1) }}>
            <span style={{ width: 80, color: "rgba(232,240,248,0.55)" }}>{a}</span><span>{b}</span></div>))}
      </div>
    </div>
  );
};

/* C — TV YAYINI */
const Yayin: React.FC<{ f: number }> = ({ f }) => {
  const blok = A(f, 0, 14, 0, 1);
  const yazi = A(f, 8, 22, 0, 1);
  const say = (a: number) => Math.round(A(f, 12, 36, 0, a));
  return (
    <div style={{ position: "absolute", left: 90, top: 150, fontFamily: FONT }}>
      <div style={{ display: "flex", alignItems: "stretch", clipPath: `inset(0 ${100 - blok * 100}% 0 0)` }}>
        <div style={{ background: SARI, padding: "18px 26px", display: "flex", alignItems: "center" }}>
          <BoruKesit f={f + 10} r={46} renk="#111" ince />
        </div>
        <div style={{ background: "rgba(10,12,16,0.92)", padding: "16px 34px 18px", minWidth: 380 }}>
          <div style={{ fontSize: 16, letterSpacing: "0.3em", color: SARI, fontWeight: 700, opacity: yazi }}>ROHRDURCHMESSER</div>
          <div style={{ fontSize: 84, fontWeight: 800, color: "#fff", lineHeight: 1.02, fontVariationSettings: "'wdth' 72",
            transform: `translateX(${(1 - yazi) * 30}px)`, opacity: yazi }}>{say(40)}–{say(70)} MM</div>
        </div>
      </div>
      <div style={{ background: "#fff", color: "#111", display: "inline-block", padding: "8px 18px", fontSize: 20, fontWeight: 800,
        letterSpacing: "0.06em", marginTop: 0, clipPath: `inset(0 ${100 - A(f, 24, 36, 0, 100)}% 0 0)` }}>NUR FÜR DIESE ROHRE</div>
    </div>
  );
};

export const RohrStilDeneme: React.FC<{ arka: string }> = ({ arka }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const D = 150;
  const k = Math.floor(frame / D), f = frame % D;
  const ad = ["A — CAM PANEL", "B — TEKNIK HUD", "C — TV YAYINI"][k] ?? "";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile(arka)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + f / D * 0.04})` }} />
      {k === 0 && <Cam f={f} fps={fps} />}
      {k === 1 && <Hud f={f} />}
      {k === 2 && <Yayin f={f} />}
      <div style={{ position: "absolute", right: 40, bottom: 34, fontFamily: FONT, fontSize: 34, fontWeight: 800, color: "#fff",
        background: "rgba(0,0,0,0.6)", padding: "6px 16px" }}>{ad}</div>
    </AbsoluteFill>
  );
};
