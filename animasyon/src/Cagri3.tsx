/**
 * TEKNIK CAGRI AILESI — ikinci parti. Cagri.tsx ile ayni kurallar:
 * sikistirilmis grotesk + tablo rakami, dik aci, koyu alt hatli
 * cizgi, tek vurgu rengi, kademeli giris, girdikten sonra sabit.
 *
 *   Karsilastirma — iki deger yan yana, kazanan vurgulu
 *   NumaraliListe — maddeler sirayla girer
 *   SureHalkasi   — dairesel ilerleme, ortasinda sure
 *   UyariSeridi   — capraz tarali ikaz bandi
 *   PuanYildiz    — yildizli puan, sayarak dolar
 *   EksenNisan    — teknik nisangah: arti, koseler, koordinat
 */
import React from "react";
import { tema } from "./tema";
import { sayiYaz, yuvarla } from "./dil";
import {
  AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig,
} from "remotion";

const SIKI = "'wght' 800, 'wdth' 68";
const ORTA = "'wght' 500, 'wdth' 88";
const ALT = "'wght' 600, 'wdth' 72";
const E = Easing.bezier(0.16, 1, 0.3, 1);
const FONT = "Archivo, Arial, sans-serif";

const VURGU: Record<string, string> = {
  beyaz: "rgba(255,255,255,0.95)",
  amber: "rgba(255,186,64,0.98)",
  cam: "rgba(120,206,255,0.98)",
  yesil: "rgba(126,235,170,0.98)",
  kirmizi: "rgba(255,110,110,0.98)",
};
const golge = "0 2px 10px rgba(0,0,0,0.9)";

type Nokta = { x: number; y: number };

/** Ortak zamanlama kancasi: f, A(), cik. */
const kademe = (frame: number, bas: number, sure: number) => {
  const f = frame - bas;
  const A = (p: number, q: number, c: number, d: number) =>
    interpolate(f, [p, q], [c, d],
      { easing: E, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cik = f > sure - 8
    ? interpolate(f, [sure - 8, sure], [1, 0], { extrapolateRight: "clamp" })
    : 1;
  return { f, A, cik };
};

/* ---------------- 1. KARSILASTIRMA ---------------- */
export const Karsilastirma: React.FC<{
  yer: Nokta; en?: number;
  solAd: string; solDeger: number;
  sagAd: string; sagDeger: number;
  birim?: string; renk?: string; ondalik?: number;
  bas: number; sure: number;
}> = ({ yer, en = 560, solAd, solDeger, sagAd, sagDeger, birim,
        renk = "amber", ondalik = 0, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const v = renk === "amber" || !VURGU[renk] ? tema().amber : VURGU[renk];
  const vy = renk === "amber" || !VURGU[renk] ? (tema().yazi ?? v) : v;
  const x = (yer.x / 100) * w, y = (yer.y / 100) * h;
  const enBuyuk = Math.max(solDeger, sagDeger) || 1;

  const satir = (ad: string, deger: number, i: number, kazanan: boolean) => {
    const g = A(4 + i * 5, 22 + i * 5, 0, deger / enBuyuk);
    const sayi = yuvarla(deger * A(4 + i * 5, 22 + i * 5, 0, 1), ondalik);
    const adY = A(i * 5, 6 + i * 5, 100, 0);
    return (
      <div key={i} style={{ marginBottom: 20 }}>
        <div style={{ overflow: "hidden", height: 20, marginBottom: 7 }}>
          <div style={{
            transform: `translateY(${adY}%)`, fontFamily: FONT,
            fontVariationSettings: ALT, fontSize: 15,
            letterSpacing: "0.2em", textShadow: golge,
            color: kazanan ? v : "rgba(255,255,255,0.5)",
          }}>{ad}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: en, height: 14, background: "rgba(0,0,0,0.55)",
            border: "1px solid rgba(255,255,255,0.22)",
          }}>
            <div style={{
              width: `${g * 100}%`, height: "100%",
              background: kazanan ? v : "rgba(255,255,255,0.34)",
            }} />
          </div>
          <div style={{
            display: "flex", alignItems: "baseline", gap: 6,
            textShadow: golge,
          }}>
            <span style={{
              fontFamily: FONT, fontVariationSettings: SIKI,
              fontVariantNumeric: "tabular-nums", fontSize: 34,
              color: kazanan ? "rgba(255,255,255,0.98)" : "rgba(255,255,255,0.6)",
            }}>{sayiYaz(sayi, ondalik)}</span>
            {birim && <span style={{
              fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 16,
              letterSpacing: "0.08em",
              color: kazanan ? v : "rgba(255,255,255,0.45)",
            }}>{birim}</span>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <div style={{ position: "absolute", left: x, top: y }}>
        {satir(solAd, solDeger, 0, solDeger >= sagDeger)}
        {satir(sagAd, sagDeger, 1, sagDeger > solDeger)}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 2. NUMARALI LISTE ---------------- */
export const NumaraliListe: React.FC<{
  yer: Nokta; maddeler: string[]; renk?: string;
  bas: number; sure: number;
}> = ({ yer, maddeler, renk = "amber", bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const v = renk === "amber" || !VURGU[renk] ? tema().amber : VURGU[renk];
  const vy = renk === "amber" || !VURGU[renk] ? (tema().yazi ?? v) : v;
  const x = (yer.x / 100) * w, y = (yer.y / 100) * h;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <div style={{ position: "absolute", left: x, top: y }}>
        {maddeler.slice(0, 4).map((m, i) => {
          const g = A(i * 6, 8 + i * 6, 0, 1);
          const kay = A(i * 6, 8 + i * 6, -26, 0);
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 16,
              marginBottom: 14, opacity: g,
              transform: `translateX(${kay}px)`,
            }}>
              <div style={{
                width: 42, height: 42, flexShrink: 0,
                background: v, display: "flex",
                alignItems: "center", justifyContent: "center",
                fontFamily: FONT, fontVariationSettings: SIKI,
                fontSize: 24, color: "#0a0d12",
              }}>{i + 1}</div>
              <div style={{
                background: "rgba(9,12,16,0.82)", backdropFilter: "blur(8px)",
                padding: "11px 20px", fontFamily: FONT,
                fontVariationSettings: "'wght' 700, 'wdth' 76",
                fontSize: 25, letterSpacing: "0.04em",
                color: "rgba(255,255,255,0.95)", whiteSpace: "nowrap",
              }}>{m}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 3. SURE HALKASI ---------------- */
export const SureHalkasi: React.FC<{
  yer: Nokta; deger: string; birim?: string; alt?: string;
  oran?: number; renk?: string; bas: number; sure: number;
}> = ({ yer, deger, birim, alt, oran = 1, renk = "cam", bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const v = VURGU[renk] ?? VURGU.cam;
  const x = (yer.x / 100) * w, y = (yer.y / 100) * h;
  const R = 78, C = 2 * Math.PI * R;
  const dolu = A(2, 26, 0, oran);
  const yaziY = A(10, 17, 100, 0);
  const altY = A(14, 21, 100, 0);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <circle cx={x} cy={y} r={R} fill="rgba(9,12,16,0.62)"
                stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
        <circle cx={x} cy={y} r={R} fill="none" stroke={v} strokeWidth={6}
                strokeDasharray={C} strokeDashoffset={C * (1 - dolu)}
                strokeLinecap="butt"
                transform={`rotate(-90 ${x} ${y})`} />
      </svg>
      <div style={{
        position: "absolute", left: x, top: y,
        transform: "translate(-50%,-50%)", textAlign: "center",
      }}>
        <div style={{ overflow: "hidden", height: 52 }}>
          <div style={{
            transform: `translateY(${yaziY}%)`,
            display: "flex", alignItems: "baseline", justifyContent: "center",
            gap: 5,
          }}>
            <span style={{
              fontFamily: FONT, fontVariationSettings: SIKI,
              fontVariantNumeric: "tabular-nums", fontSize: 48,
              lineHeight: "52px", color: "rgba(255,255,255,0.98)",
            }}>{deger}</span>
            {birim && <span style={{
              fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 19,
              color: v,
            }}>{birim}</span>}
          </div>
        </div>
        {alt && (
          <div style={{ overflow: "hidden", height: 20, marginTop: 2 }}>
            <div style={{
              transform: `translateY(${altY}%)`, fontFamily: FONT,
              fontVariationSettings: ALT, fontSize: 14,
              letterSpacing: "0.2em", color: "rgba(255,255,255,0.55)",
              whiteSpace: "nowrap",
            }}>{alt}</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 4. UYARI SERIDI ---------------- */
export const UyariSeridi: React.FC<{
  yer: Nokta; metin: string; renk?: string; bas: number; sure: number;
}> = ({ yer, metin, renk = "amber", bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const v = renk === "amber" || !VURGU[renk] ? tema().amber : VURGU[renk];
  const vy = renk === "amber" || !VURGU[renk] ? (tema().yazi ?? v) : v;
  const x = (yer.x / 100) * w, y = (yer.y / 100) * h;
  const ac = A(0, 10, 0, 1);
  const yaziY = A(8, 15, 100, 0);
  const en = Math.max(300, metin.length * 17 + 130);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <div style={{
        position: "absolute", left: x, top: y, width: en, height: 74,
        clipPath: `inset(0 ${(1 - ac) * 100}% 0 0)`,
        display: "flex", alignItems: "stretch",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
      }}>
        {/* capraz tarali ikaz ucu */}
        <div style={{
          width: 58,
          background: `repeating-linear-gradient(135deg, ${v} 0 12px, ` +
            `rgba(10,13,18,0.95) 12px 24px)`,
        }} />
        <div style={{
          flex: 1, background: "rgba(9,12,16,0.88)",
          backdropFilter: "blur(8px)", display: "flex", alignItems: "center",
          padding: "0 22px", overflow: "hidden",
        }}>
          <div style={{
            transform: `translateY(${yaziY}%)`, fontFamily: FONT,
            fontVariationSettings: "'wght' 750, 'wdth' 74",
            fontSize: 25, letterSpacing: "0.1em",
            color: "rgba(255,255,255,0.96)", whiteSpace: "nowrap",
          }}>{metin}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 5. PUAN ---------------- */
export const PuanYildiz: React.FC<{
  yer: Nokta; puan: number; enCok?: number; alt?: string;
  renk?: string; bas: number; sure: number;
}> = ({ yer, puan, enCok = 5, alt, renk = "amber", bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const v = renk === "amber" || !VURGU[renk] ? tema().amber : VURGU[renk];
  const vy = renk === "amber" || !VURGU[renk] ? (tema().yazi ?? v) : v;
  const x = (yer.x / 100) * w, y = (yer.y / 100) * h;
  const sayi = (puan * A(2, 22, 0, 1));

  const yildiz = (cx: number, cy: number, r: number) => {
    const p: string[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.44 : r;
      p.push(`${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`);
    }
    return p.join(" ");
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: enCok }).map((_, i) => {
          const g = Math.min(1, Math.max(0, sayi - i));
          const cx = x + i * 56, cy = y;
          return (
            <g key={i}>
              <polygon points={yildiz(cx, cy, 23)} fill="rgba(0,0,0,0.5)"
                       stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />
              <clipPath id={`y${i}-${bas}`}>
                <rect x={cx - 24} y={cy - 24} width={48 * g} height={48} />
              </clipPath>
              <polygon points={yildiz(cx, cy, 23)} fill={v}
                       clipPath={`url(#y${i}-${bas})`} />
            </g>
          );
        })}
      </svg>
      <div style={{
        position: "absolute", left: x + enCok * 56 + 6, top: y - 28,
        display: "flex", alignItems: "baseline", gap: 7, textShadow: golge,
      }}>
        <span style={{
          fontFamily: FONT, fontVariationSettings: SIKI,
          fontVariantNumeric: "tabular-nums", fontSize: 46,
          lineHeight: "52px", color: "rgba(255,255,255,0.98)",
        }}>{sayiYaz(sayi, 1)}</span>
        <span style={{
          fontFamily: FONT, fontVariationSettings: ORTA, fontSize: 19,
          color: "rgba(255,255,255,0.55)",
        }}>/ {enCok}</span>
      </div>
      {alt && (
        <div style={{
          position: "absolute", left: x, top: y + 34, fontFamily: FONT,
          fontVariationSettings: ALT, fontSize: 15, letterSpacing: "0.2em",
          color: "rgba(255,255,255,0.55)", textShadow: golge,
          opacity: A(14, 20, 0, 1),
        }}>{alt}</div>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- 7. CERCEVE ----------------
 * Dort INCE kose ayraci. Bir bolgeyi isaret eder ama ustunu
 * ORTMEZ — ne elips, ne cubuk, ne dolgu.
 *
 * Neden var: aksan olarak once 'kontur'/'odak' (buyuk sari elips) ve
 * 'tarama' (mavi dikey serit) kullanilmisti. Ikisi de goruntunun
 * uzerine yatiyor, oznenin arkasinda kalinca yarim gorunuyor ve her
 * planda tekrarlaninca goz yoruyordu. Kose ayraci ince, kenarda ve
 * bolgenin icini bos birakiyor.
 */
export const Cerceve: React.FC<{
  merkez: Nokta; en?: number; boy?: number; etiket?: string;
  renk?: string; bas: number; sure: number;
}> = ({ merkez, en = 24, boy = 26, etiket, renk = "beyaz", bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const v = VURGU[renk] ?? VURGU.beyaz;

  const cx = (merkez.x / 100) * w;
  const cy = (merkez.y / 100) * h;
  const yw = (en / 100) * w / 2;
  const yh = (boy / 100) * h / 2;

  // Koseler disaridan ICERI kapanir, sonra yerinde durur
  const kapan = A(0, 10, 56, 0);
  const uzunluk = A(3, 13, 0, 1);
  const etiketG = A(11, 17, 0, 1);
  const L = 34;

  const kose = (sx: number, sy: number) => {
    const px = cx + sx * (yw + kapan);
    const py = cy + sy * (yh + kapan);
    const l = L * uzunluk;
    return `M ${px - sx * l} ${py} L ${px} ${py} L ${px} ${py - sy * l}`;
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
          <g key={i}>
            <path d={kose(sx, sy)} fill="none" stroke="rgba(0,0,0,0.55)"
                  strokeWidth={5} strokeLinecap="square" />
            <path d={kose(sx, sy)} fill="none" stroke={v}
                  strokeWidth={2.5} strokeLinecap="square" />
          </g>
        ))}
      </svg>
      {etiket && (
        <div style={{
          position: "absolute",
          left: cx - yw, top: cy + yh + 10,
          opacity: etiketG, fontFamily: FONT,
          fontVariationSettings: ALT, fontSize: 16,
          letterSpacing: "0.2em", color: v, textShadow: golge,
          whiteSpace: "nowrap",
        }}>{etiket}</div>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- 6. EKSEN NISANI ---------------- */
export const EksenNisan: React.FC<{
  hedef: Nokta; etiket?: string; renk?: string; bas: number; sure: number;
}> = ({ hedef, etiket, renk = "cam", bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const { f, A, cik } = kademe(frame, bas, sure);
  if (f < 0 || f > sure) return null;
  const v = VURGU[renk] ?? VURGU.cam;
  const x = (hedef.x / 100) * w, y = (hedef.y / 100) * h;

  const uza = A(0, 9, 0, 1);      // eksen cizgileri kadrajdan gelir
  const kapan = A(7, 16, 170, 62); // koseler ic ice kapanir
  const etiketG = A(15, 21, 0, 1);

  const kose = (sx: number, sy: number) => {
    const L = 20, px = x + sx * kapan, py = y + sy * kapan;
    return `M ${px + -sx * L} ${py} L ${px} ${py} L ${px} ${py + -sy * L}`;
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {/* eksenler: kadraj kenarindan hedefe */}
        <line x1={x} y1={0} x2={x} y2={h} stroke="rgba(255,255,255,0.14)"
              strokeWidth={1} opacity={uza} />
        <line x1={0} y1={y} x2={w} y2={y} stroke="rgba(255,255,255,0.14)"
              strokeWidth={1} opacity={uza} />
        {/* orta arti */}
        <g opacity={uza}>
          <line x1={x - 16} y1={y} x2={x + 16} y2={y} stroke="rgba(0,0,0,0.6)"
                strokeWidth={4} />
          <line x1={x} y1={y - 16} x2={x} y2={y + 16} stroke="rgba(0,0,0,0.6)"
                strokeWidth={4} />
          <line x1={x - 16} y1={y} x2={x + 16} y2={y} stroke={v} strokeWidth={2} />
          <line x1={x} y1={y - 16} x2={x} y2={y + 16} stroke={v} strokeWidth={2} />
        </g>
        {/* kapanan koseler */}
        <g>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
            <g key={i}>
              <path d={kose(sx, sy)} fill="none" stroke="rgba(0,0,0,0.55)"
                    strokeWidth={5} />
              <path d={kose(sx, sy)} fill="none" stroke={v} strokeWidth={2.5} />
            </g>
          ))}
        </g>
      </svg>
      {etiket && (
        <div style={{
          position: "absolute", left: x + kapan + 14, top: y - kapan - 6,
          opacity: etiketG, fontFamily: FONT,
          fontVariationSettings: ALT, fontSize: 16, letterSpacing: "0.22em",
          color: v, textShadow: golge, whiteSpace: "nowrap",
        }}>{etiket}</div>
      )}
    </AbsoluteFill>
  );
};
