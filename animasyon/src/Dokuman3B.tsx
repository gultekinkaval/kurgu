/* DOKUMAN SAHNESI 3B
 * 2026-11-27 kullanici: kagit belge "uydurma oldugu belli" -> GERCEK URUN SAYFASI: tarayici penceresi, adres cubugu,
 * urun resmi, baslik, yildiz, iki sutunlu bilgi tablosu (gri sol sutun). Fare imleci satiri SECER (mavi secim),
 * kamera o satira yaklasir, ekran dokusu + yansima; buyuk rakam ve kutu iddiasi sayfanin DISINDA konturlu yazi. */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { tema } from "./tema";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const F = "Archivo, Arial, sans-serif";
const SF = "Arial, Helvetica, sans-serif";

export const DokumanSahne3B: React.FC<{ baslik: string; satirlar: string[]; vurgu: { satir: number; metin: string }; buyuk: string; kase?: string; ust?: string; dur: number;
  resim?: string; adres?: string; yildiz?: string }> =
  ({ baslik, satirlar, vurgu, buyuk, kase = "LAUT SEITE", ust = "Produktinformationen", resim, adres = "", yildiz = "", dur }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const c = tema().vurgu;
  const PW = 1500, PH = 880, L = (W - PW) / 2, T = (H - PH) / 2 + 20;
  const CHROME = 86, TAB0 = CHROME + 300, RH = 54;
  const rowY = TAB0 + vurgu.satir * RH + RH / 2;
  const gir = interpolate(f, [0, 22], [0, 1], { ...kl, easing: eo });
  const yak = interpolate(f, [26, 78], [0, 1], { ...kl, easing: Easing.inOut(Easing.cubic) });
  const sec = interpolate(f, [40, 60], [0, 1], { ...kl, easing: Easing.inOut(Easing.quad) });
  const cik = interpolate(f, [66, 86], [0, 1], { ...kl, easing: eo });
  const kaseU = interpolate(f, [84, 100], [0, 1], { ...kl, easing: eo });
  const z = 0.8 + 0.55 * yak + f * 0.0006;
  const px = 780, py = rowY;
  const tx = (W * 0.38 - (L + px)) * yak, ty = (H * 0.5 - (T + py)) * yak;
  const ry = -16 + 9 * yak + f * 0.01, rx = 6 - 3 * yak;
  const satir = satirlar.map(s => { const i = s.indexOf(":"); return i > 0 ? [s.slice(0, i).trim(), s.slice(i + 1).trim()] : ["", s.trim()]; });
  const VF = 21, vx = 270 + 22;
  const deger = satir[vurgu.satir]?.[1] || "", vi = Math.max(0, deger.indexOf(vurgu.metin));
  const selX = vx + vi * VF * 0.565, selW = vurgu.metin.length * VF * 0.565 * sec;
  const yer = { position: "absolute" as const, pointerEvents: "none" as const };
  return (
    <AbsoluteFill style={{ perspective: 1800, opacity: interpolate(f, [dur - 12, dur], [1, 0], kl) }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 50%, rgba(10,14,20,${0.35 * gir}), rgba(0,0,0,${0.8 * gir}))` }} />
      <div style={{ position: "absolute", left: L, top: T, width: PW, height: PH, opacity: gir, transformOrigin: `${px}px ${py}px`,
        transform: `translate(${tx}px, ${ty + (1 - gir) * 60}px) scale(${z}) rotateY(${ry}deg) rotateX(${rx}deg)`,
        borderRadius: 12, overflow: "hidden", background: "#fff", boxShadow: "0 50px 120px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.12), 0 0 80px rgba(120,170,255,0.12)" }}>
        {/* tarayici ust cubugu */}
        <div style={{ height: 40, background: "#dee1e6", display: "flex", alignItems: "flex-end", paddingLeft: 16 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map(r => <div key={r} style={{ width: 13, height: 13, borderRadius: 7, marginRight: 8, marginBottom: 14, background: r }} />)}
          <div style={{ marginLeft: 20, height: 32, width: 300, background: "#fff", borderRadius: "9px 9px 0 0", fontFamily: SF, fontSize: 14, color: "#333",
            display: "flex", alignItems: "center", padding: "0 14px", overflow: "hidden", whiteSpace: "nowrap" }}>{baslik}</div>
        </div>
        <div style={{ height: CHROME - 40, background: "#fff", borderBottom: "1px solid #dadce0", display: "flex", alignItems: "center", padding: "0 14px" }}>
          <svg width={96} height={24} viewBox="0 0 96 24" style={{ flex: "none" }}>
            <path d="M14 5 L7 12 L14 19 M7 12 H22" fill="none" stroke="#5f6368" strokeWidth={2} />
            <path d="M42 5 L49 12 L42 19 M49 12 H34" fill="none" stroke="#c4c7c5" strokeWidth={2} />
            <path d="M84 7 A7 7 0 1 0 85 14 M84 3 V8 H79" fill="none" stroke="#5f6368" strokeWidth={2} />
          </svg>
          <div style={{ marginLeft: 14, flex: 1, height: 32, borderRadius: 16, background: "#f1f3f4", fontFamily: SF, fontSize: 15, color: "#202124", display: "flex", alignItems: "center", padding: "0 16px" }}>
            <svg width={14} height={16} viewBox="0 0 14 16" style={{ marginRight: 10 }}><rect x={1} y={7} width={12} height={8} rx={1.5} fill="#5f6368" /><path d="M4 7 V5 a3 3 0 0 1 6 0 V7" fill="none" stroke="#5f6368" strokeWidth={1.6} /></svg>
            {adres}</div>
        </div>
        {/* sayfa */}
        <div style={{ position: "absolute", left: 40, top: CHROME + 30, width: 440, height: 520, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {resim && <Img src={staticFile(resim)} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />}
        </div>
        <div style={{ position: "absolute", left: 540, top: CHROME + 30, width: PW - 600, fontFamily: SF, color: "#0f1111" }}>
          <div style={{ fontSize: 30, lineHeight: 1.25, fontWeight: 400, height: 76, overflow: "hidden" }}>{baslik}</div>
          {yildiz && <div style={{ marginTop: 8, fontSize: 17, color: "#007185" }}><span style={{ color: "#de7921", fontSize: 20, letterSpacing: 2, marginRight: 10 }}>★★★★☆</span>{yildiz}</div>}
          <div style={{ marginTop: 18, height: 1, background: "#e7e7e7" }} />
          <div style={{ marginTop: 26, fontSize: 26, fontWeight: 700 }}>{ust}</div>
        </div>
        <div style={{ position: "absolute", left: 540, top: TAB0, width: PW - 600, fontFamily: SF }}>
          {satir.map(([a, b], i) => (
            <div key={i} style={{ display: "flex", height: RH, borderTop: "1px solid #e7e7e7", borderBottom: i === satir.length - 1 ? "1px solid #e7e7e7" : undefined }}>
              <div style={{ width: 270, background: "#f3f3f3", fontSize: VF - 1, fontWeight: 700, color: "#333", display: "flex", alignItems: "center", padding: "0 16px", boxSizing: "border-box" }}>{a}</div>
              <div style={{ flex: 1, fontSize: VF, color: "#0f1111", display: "flex", alignItems: "center", padding: "0 22px", whiteSpace: "pre" }}>{b}</div>
            </div>))}
          {sec > 0 && <div style={{ ...yer, left: selX - 1, top: vurgu.satir * RH + 13, width: selW + 2, height: RH - 24, background: "rgba(51,144,255,0.35)" }} />}
          <div style={{ ...yer, left: selX + selW - 4 + interpolate(f, [20, 40], [-120, 0], kl), top: vurgu.satir * RH + 8 + interpolate(f, [20, 40], [70, 0], kl),
            fontFamily: "Georgia, serif", fontSize: 36, color: "#111", opacity: interpolate(f, [18, 24, 70, 78], [0, 1, 1, 0], kl), textShadow: "0 0 2px #fff" }}>I</div>
          <div style={{ ...yer, left: -10, top: vurgu.satir * RH - 4, width: (PW - 600 + 20) * cik, height: RH + 8, border: `3px solid ${c}`, borderRadius: 6,
            opacity: cik > 0 ? 1 : 0, boxShadow: `0 0 18px ${c}` }} />
        </div>
        {/* ekran dokusu + yansima */}
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.035) 0 1px, rgba(0,0,0,0) 1px 3px)", pointerEvents: "none" }} />
        <AbsoluteFill style={{ background: `linear-gradient(${115 + f * 0.05}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.16) 42%, rgba(255,255,255,0) 54%)`, pointerEvents: "none" }} />
        <AbsoluteFill style={{ boxShadow: "inset 0 0 140px rgba(0,0,0,0.25)", pointerEvents: "none" }} />
      </div>
      {/* sayfa disinda konturlu buyuk rakam + kutu iddiasi */}
      {/* yakinlasmadan sonra zemin beyaz sayfa: koyu yazi, satirin ALTINDA bos beyaz alanda (satiri kesmez) */}
      <div style={{ position: "absolute", left: W * 0.66, top: H * 0.585, opacity: cik, transform: `translateY(${(1 - cik) * 24}px)`,
        borderLeft: `8px solid ${c}`, paddingLeft: 24 }}>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 650, 'wdth' 78", fontSize: 24, letterSpacing: "0.2em", color: "#6b6b6b" }}>{(satir[vurgu.satir]?.[0] || "").toUpperCase()}</div>
        <div style={{ fontFamily: F, fontVariationSettings: "'wght' 850, 'wdth' 66", fontSize: 128, color: "#111", lineHeight: 1 }}>{buyuk}</div>
        <div style={{ marginTop: 10, opacity: kaseU, transform: `translateY(${(1 - kaseU) * 14}px)`, fontFamily: F, fontVariationSettings: "'wght' 800, 'wdth' 70", fontSize: 38, color: "#d42020" }}>{kase}</div>
      </div>
    </AbsoluteFill>);
};
