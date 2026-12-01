/**
 * GALAXY BUDS ANIMASYONLARI 2 — part05/04/03/02/final (12_galaxy_buds_en, promptlar/ANIMASYON_PLANI.md).
 * Renk kurali Buds.tsx ile ayni: cizgi/dolgu Samsung mavisi (vurgu), yazi isiltili beyaz, "yok/kapali" sonuk gri. Arkasi bos, koyu kontur.
 * Metin bicimleri ('|' parcalar, ';' liste):
 *   gridugme        "SATIR|DURUM|alt"                     ayar satiri, dugme gri ve basilmaz
 *   menutasindi     "ESKI YER|YENI YER|SATIR|alt"         satir eski kutudan yeni kutuya ucar
 *   adimlar         "a;b;c;d|BASLIK|alt"                  dokunus/islem adimlari sirayla, sayac
 *   varsayilan      "ONCE|SONRA|alt"                      dugme KAPALI -> elle ACIK
 *   rozet           "BUYUK1|BUYUK2|BASLIK|alt"            yuvarlak rozet, iki deger sayarak
 *   budsliste       "a;b;c|BASLIK|mod|alt"                mod: tik | carpi | sira   (sira = 1..n numarali, sonda tik)
 *   kapilar         "AD:sart;AD:sart;AD:sart|BASLIK|alt"  uc kilitli kapi
 *   dipnot          "DIPNOT METNI|BASLIK|alt"             sayfa satirlari, buyutec kucuk dipnota yaklasir
 *   ikicihaz        "SOL AD|SOL DURUM|SAG AD|SAG DURUM|alt"  tablet (mavi, tam kalite) - telefon (gri)
 *   surumcizgisi    "4.0;5.0;6.0;6.1.1;7;8|6.1.1|BASLIK|alt"  eksen, esikten sonrasi mavi
 *   taban           "BLOK1|BLOK2|BASLIK|alt"              taban plakasi
 *   ikisatir        "AD1:sart1;AD2:sart2|BASLIK|alt"      ayni sayfada iki satir, aralarinda ?
 *   denklem         "a;b;c|SONUC|alt"                     a + b + c = SONUC
 *   uyarlamali      "88|512|BIRIM|alt"                    ibre iki deger arasinda gezer, parazit cubuklari
 *   merdiven        "alt basamak;orta;ust|2|ISARET|alt"   basamaklar, isaret 2. basamakta
 *   hepacik         "ANA|ALT YAZI|alt"                    dugmesiz, kendiliginden yanan gosterge
 *   ikiyollu        "WOOFER|TWEETER|+20%|alt"             patlatilmis surucu, alan halkasi buyur
 *   donusum         "ESKI|YENI|alt"                       ESKI yazisi cizilir, YENI belirir
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Alt, FONT, isilti, kademe, konum, Ozellik, Sar, vurgu } from "./Vital";
import { Baslik, Buyuk, Panel } from "./Rohr";

const kl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const GRI = "rgba(150,160,175,0.6)";
const GRIYAZI = "rgba(205,212,222,0.92)";
const KONTUR = "rgba(0,0,0,0.85)";
const parla = (r: string, g = 6) => `drop-shadow(0 0 ${g}px ${r})`;
const Sat: React.FC<{ t: string; boy?: number; renk?: string; op?: number; kalin?: boolean; ciz?: number }> = ({ t, boy = 16, renk = "#fff", op = 1, kalin, ciz = 0 }) => (
  <div style={{ position: "relative", display: "inline-block", fontFamily: FONT, fontVariationSettings: kalin ? "'wght' 800, 'wdth' 70" : "'wght' 650, 'wdth' 75",
    fontSize: boy, letterSpacing: "0.08em", color: renk, textShadow: isilti(), opacity: op, whiteSpace: "nowrap" }}>{t}
    {ciz > 0 && <div style={{ position: "absolute", left: 0, top: "52%", height: Math.max(3, boy / 9), width: `${ciz * 100}%`, background: GRIYAZI, boxShadow: `0 0 0 2px ${KONTUR}` }} />}
  </div>);
const KYol: React.FC<{ d: string; renk: string; en?: number; op?: number; parlak?: boolean; dash?: string; dolgu?: string }> = ({ d, renk, en = 4, op = 1, parlak, dash, dolgu }) => (
  <g opacity={op}>
    <path d={d} fill={dolgu ?? "none"} stroke={KONTUR} strokeWidth={en + 4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
    <path d={d} fill="none" stroke={renk} strokeWidth={en} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash}
      style={{ filter: parlak ? parla(renk, 7) : undefined }} />
  </g>);
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
const Tik: React.FC<{ renk?: string }> = ({ renk }) => <svg width={26} height={26}><KYol d="M 4 14 L 11 21 L 23 6" renk={renk ?? vurgu()} en={4} parlak /></svg>;
const Carpi: React.FC = () => <svg width={26} height={26}><KYol d="M 5 5 L 21 21 M 21 5 L 5 21" renk={GRI} en={4} /></svg>;

/* acik/kapali dugme: ac 0..1, gri = basilamaz */
const Dugme: React.FC<{ ac: number; gri?: boolean; s?: number }> = ({ ac, gri, s = 1 }) => {
  const W = 74 * s, H = 40 * s, r = H / 2, x = r + ac * (W - H);
  const ray = gri ? "rgba(120,128,140,0.55)" : ac > 0.5 ? vurgu() : "rgba(200,206,215,0.55)";
  return <svg width={W + 8} height={H + 8} style={{ overflow: "visible" }}>
    <path d={rr(4, 4, W, H, r)} fill={ray} stroke={KONTUR} strokeWidth={3} style={{ filter: !gri && ac > 0.5 ? parla(vurgu(), 8) : undefined }} />
    <circle cx={4 + x} cy={4 + r} r={r - 5 * s} fill={gri ? "rgba(185,190,198,0.8)" : "#fff"} stroke={KONTUR} strokeWidth={2} />
  </svg>;
};

const Kabuk: React.FC<{ yer: Ozellik["yer"]; en: number; boy: number; op: number; cik: number; children: React.ReactNode }> = ({ yer, en, boy, op, cik, children }) => {
  const { width: w, height: h } = useVideoConfig(); const p = konum(yer, w, h, en, boy);
  return <Sar cik={cik}><Panel en={en} boy={boy} op={op} left={p.left} top={p.top}>{children}</Panel></Sar>;
};

/* 1. GRI DUGME */
export const GriDugme: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const titre = f > 30 && f < 46 ? Math.sin(f * 2.2) * 4 : 0;
  return <Kabuk yer={yer} en={600} boy={210} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t="SOUND QUALITY · ADVANCED" />
    <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "10px 0", borderTop: `2px solid ${GRI}`, borderBottom: `2px solid ${GRI}` }}>
      <div style={{ flex: 1 }}><Sat t={parca[0] || "ULTRA HIGH QUALITY AUDIO"} boy={26} kalin renk={GRIYAZI} op={A(6, 14, 0, 1)} /></div>
      <div style={{ transform: `translateX(${titre}px)`, opacity: A(8, 16, 0, 1) }}><Dugme ac={0} gri /></div>
    </div>
    <div style={{ marginTop: 10 }}><Sat t={parca[1] || "GRAYED OUT"} boy={18} op={A(34, 44, 0, 1)} /></div>
    <Alt t={parca[2]} op={A(50, 60, 0, 1)} />
  </Kabuk>;
};

/* 2. MENU TASINDI */
export const MenuTasindi: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const u = interpolate(f, [26, 56], [0, 1], { ...kl });
  const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const x = 30 + e * 330, y = 70 - Math.sin(e * Math.PI) * 60;
  const Kutu: React.FC<{ x: number; ad: string; ac: boolean }> = ({ x: kx, ad, ac }) => (
    <g><KYol d={rr(kx, 40, 220, 120, 14)} renk={ac ? vurgu() : GRI} en={4} parlak={ac} />
      <foreignObject x={kx - 30} y={170} width={280} height={40}><div style={{ textAlign: "center" }}><Sat t={ad} boy={14} renk={ac ? "#fff" : GRIYAZI} /></div></foreignObject></g>);
  return <Kabuk yer={yer} en={640} boy={270} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t="IT MOVED" />
    <svg width={600} height={215} style={{ overflow: "visible" }}>
      <Kutu x={0} ad={parca[0] || "GALAXY WEARABLE APP · ONE UI 7"} ac={u < 0.5} />
      <Kutu x={360} ad={parca[1] || "PHONE SETTINGS · ONE UI 8"} ac={u >= 0.5} />
      <KYol d={`M 140 70 Q 300 ${-10} 440 70`} renk={vurgu()} en={2} dash="8 8" op={A(20, 28, 0, 0.7)} />
      <foreignObject x={x} y={y} width={170} height={44}>
        <div style={{ border: `3px solid ${vurgu()}`, borderRadius: 10, padding: "4px 10px", outline: `2px solid ${KONTUR}`, boxShadow: `0 0 12px ${vurgu()}`, display: "inline-block" }}>
          <Sat t={parca[2] || "UHQ"} boy={20} kalin /></div>
      </foreignObject>
    </svg>
    <Alt t={parca[3]} op={A(58, 68, 0, 1)} />
  </Kabuk>;
};

/* 3. ADIMLAR */
export const Adimlar: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ad = (parca[0] || "").split(";").filter(Boolean); const ADIM = 12;
  const say = Math.min(ad.length, Math.floor(Math.max(0, f - 8) / ADIM) + (f >= 8 ? 1 : 0));
  return <Kabuk yer={yer} en={680} boy={250} op={A(0, 10, 0, 1)} cik={cik}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
      <Buyuk t={String(say)} boy={60} /><Baslik t={parca[1] || "TAPS DEEP"} />
    </div>
    <div style={{ display: "flex", alignItems: "center", flexWrap: "nowrap", gap: 6, marginTop: 4 }}>
      {ad.map((a, i) => {
        const t0 = 8 + i * ADIM, g = A(t0, t0 + 8, 0, 1), dal = interpolate(f, [t0, t0 + 10], [0, 1], kl);
        return <React.Fragment key={i}>
          {i > 0 && <Sat t="›" boy={26} op={g} />}
          <div style={{ position: "relative", padding: "6px 10px", border: `3px solid ${i === say - 1 ? vurgu() : "rgba(225,232,240,0.8)"}`, borderRadius: 8,
            outline: `2px solid ${KONTUR}`, opacity: g, transform: `translateY(${(1 - g) * 12}px)` }}>
            <Sat t={a} boy={17} kalin />
            {dal > 0 && dal < 1 && <div style={{ position: "absolute", left: "50%", top: "50%", width: 70 * dal, height: 70 * dal, marginLeft: -35 * dal, marginTop: -35 * dal,
              borderRadius: "50%", border: `3px solid ${vurgu()}`, opacity: 1 - dal }} />}
          </div>
        </React.Fragment>;
      })}
    </div>
    <Alt t={parca[2]} op={A(8 + ad.length * ADIM, 18 + ad.length * ADIM, 0, 1)} />
  </Kabuk>;
};

/* 4. VARSAYILAN KAPALI */
export const Varsayilan: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ac = interpolate(f, [44, 52], [0, 1], kl);
  return <Kabuk yer={yer} en={560} boy={220} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t="UHQ" />
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <Dugme ac={ac} s={1.6} />
      <div>
        <Sat t={parca[0] || "OUT OF THE BOX: OFF"} boy={22} kalin renk={ac > 0.5 ? GRIYAZI : "#fff"} ciz={interpolate(f, [52, 60], [0, 1], kl)} />
        <div style={{ height: 8 }} />
        <Sat t={parca[1] || "SWITCH IT ON YOURSELF"} boy={22} kalin op={A(54, 62, 0, 1)} />
      </div>
    </div>
    <Alt t={parca[2]} op={A(62, 72, 0, 1)} />
  </Kabuk>;
};

/* 5. ROZET */
export const Rozet: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const n1 = parseFloat((parca[0] || "24").replace(",", ".")), n2 = parseFloat((parca[1] || "96").replace(",", "."));
  const s1 = Math.round(interpolate(f, [10, 34], [0, n1], kl)), s2 = Math.round(interpolate(f, [16, 40], [0, n2], kl));
  const birim1 = (parca[0] || "").replace(/[\d.,\s]/g, ""), birim2 = (parca[1] || "").replace(/[\d.,\s]/g, "");
  const yay = interpolate(f, [6, 40], [0, 1], kl);
  return <Kabuk yer={yer} en={520} boy={240} op={A(0, 10, 0, 1)} cik={cik}>
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={180} height={180} style={{ overflow: "visible" }}>
        <circle cx={90} cy={90} r={78} fill="none" stroke={KONTUR} strokeWidth={12} />
        <circle cx={90} cy={90} r={78} fill="none" stroke={vurgu()} strokeWidth={8} strokeDasharray={`${490 * yay} 490`} transform="rotate(-90 90 90)" style={{ filter: parla(vurgu(), 8) }} />
        <foreignObject x={0} y={52} width={180} height={80}><div style={{ textAlign: "center" }}><Sat t={parca[2] || "UHQ"} boy={34} kalin /></div></foreignObject>
      </svg>
      <div>
        <Buyuk t={`${s1}${birim1 ? " " + birim1 : ""}`} boy={48} />
        <Buyuk t={`${s2}${birim2 ? " " + birim2 : ""}`} boy={48} />
      </div>
    </div>
    <Alt t={parca[3]} op={A(44, 54, 0, 1)} />
  </Kabuk>;
};

/* 6. LISTE (tik / carpi / sira) */
export const Liste: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ad = (parca[0] || "").split(";").filter(Boolean); const mod = parca[2] || "tik"; const ADIM = Math.max(5, Math.min(9, 54 / Math.max(1, ad.length)));
  const iki = ad.length > 5; const sutun = iki ? Math.ceil(ad.length / 2) : ad.length;
  return <Kabuk yer={yer} en={iki ? 680 : 560} boy={60 + sutun * 40} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t={parca[1] || ""} />
    <div style={{ display: "grid", gridTemplateColumns: iki ? "1fr 1fr" : "1fr", gridAutoFlow: "column", gridTemplateRows: `repeat(${sutun}, auto)`, columnGap: 26, rowGap: 6 }}>
      {ad.map((a, i) => {
        const t0 = 8 + i * ADIM, g = A(t0, t0 + 7, 0, 1), isaret = A(t0 + 4, t0 + 10, 0, 1);
        return <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, opacity: g, transform: `translateX(${(1 - g) * -14}px)` }}>
          <div style={{ opacity: isaret, width: 28 }}>{mod === "carpi" ? <Carpi /> : mod === "sira" ? <Sat t={`${i + 1}`} boy={22} kalin renk={vurgu()} /> : <Tik />}</div>
          <Sat t={a} boy={22} kalin renk={mod === "carpi" ? GRIYAZI : "#fff"} ciz={mod === "carpi" ? interpolate(f, [t0 + 8, t0 + 16], [0, 1], kl) : 0} />
        </div>;
      })}
    </div>
    {mod === "carpi" && <div style={{ position: "absolute", right: 30, bottom: 40, transform: `rotate(-10deg) scale(${A(8 + ad.length * ADIM + 6, 8 + ad.length * ADIM + 14, 1.6, 1)})`,
      opacity: A(8 + ad.length * ADIM + 6, 8 + ad.length * ADIM + 14, 0, 1), border: `4px solid ${GRIYAZI}`, padding: "4px 12px", outline: `2px solid ${KONTUR}` }}>
      <Sat t="NOT LISTED" boy={24} kalin renk={GRIYAZI} /></div>}
    <Alt t={parca[3]} op={A(8 + ad.length * ADIM + 4, 18 + ad.length * ADIM, 0, 1)} />
  </Kabuk>;
};

/* 7. KAPILAR */
export const Kapilar: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const k = (parca[0] || "").split(";").filter(Boolean).map(x => { const i = x.indexOf(":"); return i > 0 ? [x.slice(0, i), x.slice(i + 1)] : [x, ""]; });
  return <Kabuk yer={yer} en={660} boy={260} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t={parca[1] || "SAME EARBUDS · THREE GATES"} />
    <div style={{ display: "flex", gap: 22 }}>
      {k.map(([ad, sart], i) => {
        const t0 = 8 + i * 12, g = A(t0, t0 + 8, 0, 1);
        return <div key={i} style={{ width: 190, textAlign: "center", opacity: g, transform: `translateY(${(1 - g) * 14}px)` }}>
          <svg width={90} height={96} style={{ overflow: "visible" }}>
            <KYol d="M 26 44 V 30 A 19 19 0 0 1 64 30 V 44" renk={vurgu()} en={6} parlak />
            <KYol d={rr(14, 44, 62, 46, 8)} renk={vurgu()} en={5} dolgu="rgba(20,40,160,0.35)" />
            <circle cx={45} cy={64} r={6} fill="#fff" />
          </svg>
          <div><Sat t={ad} boy={20} kalin /></div>
          <div style={{ marginTop: 4 }}><Sat t={sart} boy={15} op={A(t0 + 6, t0 + 14, 0, 1)} /></div>
        </div>;
      })}
    </div>
    <Alt t={parca[2]} op={A(48, 58, 0, 1)} />
  </Kabuk>;
};

/* 8. DIPNOT */
export const Dipnot: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const z = interpolate(f, [24, 46], [0, 1], kl);
  return <Kabuk yer={yer} en={600} boy={280} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t={parca[1] || "SPEC PAGE"} />
    <svg width={560} height={200} style={{ overflow: "visible" }}>
      {[0, 1, 2, 3, 4].map(i => <KYol key={i} d={`M 10 ${18 + i * 26} H ${330 - (i % 2) * 70}`} renk="rgba(225,232,240,0.7)" en={6} op={A(4 + i * 3, 10 + i * 3, 0, 1)} />)}
      <KYol d="M 10 170 H 200" renk="rgba(225,232,240,0.55)" en={2} op={A(18, 24, 0, 1)} />
      <circle cx={105 + z * 300} cy={170 - z * 70} r={18 + z * 62} fill="rgba(10,14,24,0.55)" stroke={KONTUR} strokeWidth={9} opacity={A(22, 28, 0, 1)} />
      <circle cx={105 + z * 300} cy={170 - z * 70} r={18 + z * 62} fill="none" stroke={vurgu()} strokeWidth={5} opacity={A(22, 28, 0, 1)} style={{ filter: parla(vurgu(), 8) }} />
      <KYol d={`M ${105 + z * 300 + (18 + z * 62) * 0.7} ${170 - z * 70 + (18 + z * 62) * 0.7} l 34 34`} renk={vurgu()} en={8} op={A(22, 28, 0, 1)} />
      <foreignObject x={105 + z * 300 - 110} y={170 - z * 70 - 14} width={220} height={40}>
        <div style={{ textAlign: "center", opacity: interpolate(f, [40, 50], [0, 1], kl) }}><Sat t={parca[0] || "* FOOTNOTE"} boy={13} kalin /></div>
      </foreignObject>
    </svg>
    <Alt t={parca[2]} op={A(52, 62, 0, 1)} />
  </Kabuk>;
};

/* 9. IKI CIHAZ (tablet tam kalite, telefon gri) */
export const IkiCihaz: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const yan = interpolate(f, [26, 40], [0, 1], kl), nab = 0.6 + 0.4 * Math.sin(f / 5);
  return <Kabuk yer={yer} en={620} boy={290} op={A(0, 10, 0, 1)} cik={cik}>
    <div style={{ display: "flex", gap: 40, alignItems: "flex-end" }}>
      <div style={{ textAlign: "center" }}>
        <svg width={260} height={180} style={{ overflow: "visible" }}>
          <KYol d={rr(10, 10, 240, 160, 16)} renk={vurgu()} en={5} parlak={yan > 0.5} dolgu={`rgba(33,137,255,${0.18 * yan * nab})`} />
          {[0, 1, 2].map(i => <path key={i} d={`M ${110 - i * 14} ${90 - 30 - i * 10} a ${40 + i * 14} ${40 + i * 14} 0 0 1 0 ${60 + i * 20}`} transform={`translate(${30 + i * 12} 0)`}
            fill="none" stroke={vurgu()} strokeWidth={3} opacity={yan * (1 - i * 0.25)} />)}
        </svg>
        <Sat t={parca[0] || "TAB S9"} boy={20} kalin /><div /><Sat t={parca[1] || "FULL QUALITY"} boy={15} op={yan} />
      </div>
      <div style={{ textAlign: "center" }}>
        <svg width={110} height={180} style={{ overflow: "visible" }}>
          <KYol d={rr(14, 10, 82, 160, 14)} renk={GRI} en={5} />
          <KYol d="M 36 70 L 74 108 M 74 70 L 36 108" renk={GRI} en={4} op={yan} />
        </svg>
        <Sat t={parca[2] || "YOUR PHONE"} boy={20} kalin renk={GRIYAZI} /><div /><Sat t={parca[3] || "NOT ON THE LIST"} boy={15} renk={GRIYAZI} op={yan} />
      </div>
    </div>
    <Alt t={parca[4]} op={A(46, 56, 0, 1)} />
  </Kabuk>;
};

/* 10. SURUM CIZGISI */
export const SurumCizgisi: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const v = (parca[0] || "4.0;5.0;6.0;6.1.1;7;8").split(";"); const esik = Math.max(0, v.indexOf(parca[1] || "6.1.1"));
  const X0 = 20, W = 540, adim = W / (v.length - 1), ex = X0 + esik * adim;
  const ciz = interpolate(f, [6, 30], [0, 1], kl), dikey = interpolate(f, [30, 40], [0, 1], kl), mavi = interpolate(f, [40, 56], [0, 1], kl);
  return <Kabuk yer={yer} en={640} boy={250} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t={parca[2] || "ONE UI · THE LINE"} />
    <svg width={600} height={150} style={{ overflow: "visible" }}>
      <KYol d={`M ${X0} 80 H ${X0 + W * ciz}`} renk={GRI} en={6} />
      <KYol d={`M ${ex} 80 H ${ex + (X0 + W - ex) * mavi}`} renk={vurgu()} en={6} parlak />
      {v.map((s, i) => <g key={i} opacity={interpolate(f, [6 + i * 4, 12 + i * 4], [0, 1], kl)}>
        <circle cx={X0 + i * adim} cy={80} r={7} fill={i >= esik && mavi > 0.5 ? vurgu() : "rgba(200,206,215,0.85)"} stroke={KONTUR} strokeWidth={3} />
        <foreignObject x={X0 + i * adim - 40} y={96} width={80} height={30}><div style={{ textAlign: "center" }}><Sat t={s} boy={16} kalin={i === esik} renk={i === esik ? "#fff" : GRIYAZI} /></div></foreignObject>
      </g>)}
      <KYol d={`M ${ex} ${80 - 60 * dikey} V ${80 + 10 * dikey}`} renk="#fff" en={3} parlak />
      <foreignObject x={ex + 12} y={6} width={200} height={50}><div style={{ opacity: mavi }}><Dugme ac={0} s={0.7} /></div></foreignObject>
      <foreignObject x={ex + 80} y={14} width={200} height={30}><div style={{ opacity: mavi }}><Sat t="STILL OFF" boy={14} /></div></foreignObject>
    </svg>
    <Alt t={parca[3]} op={A(54, 64, 0, 1)} />
  </Kabuk>;
};

/* 11. TABAN */
export const Taban: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const B = [parca[0] || "ANDROID 12+", parca[1] || "1.5 GB+ RAM"];
  return <Kabuk yer={yer} en={560} boy={230} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t={parca[2] || "THE FLOOR"} />
    <div style={{ display: "flex", gap: 18, marginBottom: 8 }}>
      {B.map((b, i) => { const g = A(14 + i * 10, 24 + i * 10, 0, 1);
        return <div key={i} style={{ flex: 1, textAlign: "center", padding: "14px 6px", border: `3px solid ${vurgu()}`, outline: `2px solid ${KONTUR}`, borderRadius: 6,
          background: "rgba(20,40,160,0.35)", opacity: g, transform: `translateY(${(1 - g) * -40}px)` }}><Sat t={b} boy={24} kalin /></div>; })}
    </div>
    <div style={{ height: 8, width: `${100 * A(4, 16, 0, 1)}%`, background: "rgba(225,232,240,0.85)", outline: `2px solid ${KONTUR}` }} />
    <Alt t={parca[3]} op={A(40, 50, 0, 1)} />
  </Kabuk>;
};

/* 12. IKI SATIR */
export const IkiSatir: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const s = (parca[0] || "").split(";").filter(Boolean).map(x => { const i = x.indexOf(":"); return i > 0 ? [x.slice(0, i), x.slice(i + 1)] : [x, ""]; });
  const soru = A(34, 44, 0, 1);
  return <Kabuk yer={yer} en={640} boy={250} op={A(0, 10, 0, 1)} cik={cik}>
    <Baslik t={parca[1] || "SAME PAGE · TWO ROWS"} />
    {s.map(([ad, sart], i) => { const g = A(8 + i * 12, 16 + i * 12, 0, 1);
      return <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 4px", borderBottom: `2px solid ${GRI}`, opacity: g }}>
        <Sat t={ad} boy={26} kalin /><Sat t={sart} boy={18} op={A(14 + i * 12, 22 + i * 12, 0, 1)} />
      </div>; })}
    <div style={{ position: "absolute", left: "48%", top: 58, opacity: soru, transform: `scale(${1 + 0.06 * Math.sin(f / 4)})` }}><Buyuk t="?" boy={80} /></div>
    <Alt t={parca[2]} op={A(46, 56, 0, 1)} />
  </Kabuk>;
};

/* 13. DENKLEM */
export const Denklem: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ad = (parca[0] || "").split(";").filter(Boolean);
  const Cip: React.FC<{ t: string; g: number; son?: boolean }> = ({ t, g, son }) => (
    <div style={{ padding: "8px 12px", border: `3px solid ${son ? vurgu() : "rgba(225,232,240,0.85)"}`, borderRadius: 10, outline: `2px solid ${KONTUR}`, opacity: g,
      transform: `scale(${0.7 + 0.3 * g})`, background: son ? "rgba(20,40,160,0.55)" : undefined, boxShadow: son ? `0 0 ${16 * g}px ${vurgu()}` : undefined }}>
      <Sat t={t} boy={20} kalin /></div>);
  return <Kabuk yer={yer} en={700} boy={190} op={A(0, 10, 0, 1)} cik={cik}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "nowrap", marginTop: 6 }}>
      {ad.map((a, i) => <React.Fragment key={i}>{i > 0 && <Sat t="+" boy={30} op={A(8 + i * 12, 12 + i * 12, 0, 1)} />}<Cip t={a} g={A(8 + i * 12, 16 + i * 12, 0, 1)} /></React.Fragment>)}
      <Sat t="=" boy={30} op={A(8 + ad.length * 12, 12 + ad.length * 12, 0, 1)} />
      <Cip t={parca[1] || "LIVE"} g={A(12 + ad.length * 12, 22 + ad.length * 12, 0, 1)} son />
    </div>
    <Alt t={parca[2]} op={A(26 + ad.length * 12, 36 + ad.length * 12, 0, 1)} />
  </Kabuk>;
};

/* 14. UYARLAMALI (ibre) */
export const Uyarlamali: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const lo = Number(parca[0] || 88), hi = Number(parca[1] || 512);
  const parazit = 0.5 + 0.5 * Math.sin(f / 9) * Math.cos(f / 17);
  const deg = interpolate(f, [8, 30], [0, 1], kl) * (1 - parazit * 0.85);
  const ang = -120 + 240 * deg, v = Math.round(lo + (hi - lo) * deg);
  const R = 92, cx = 110, cy = 110;
  const nokta = (a: number, r: number) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  const [x1, y1] = nokta(-120, R), [x2, y2] = nokta(120, R), [nx, ny] = nokta(ang, R - 14);
  return <Kabuk yer={yer} en={600} boy={260} op={A(0, 10, 0, 1)} cik={cik}>
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={220} height={190} style={{ overflow: "visible" }}>
        <KYol d={`M ${x1} ${y1} A ${R} ${R} 0 1 1 ${x2} ${y2}`} renk="rgba(200,206,215,0.6)" en={8} />
        <KYol d={`M ${cx} ${cy} L ${nx} ${ny}`} renk={vurgu()} en={6} parlak />
        <circle cx={cx} cy={cy} r={9} fill="#fff" stroke={KONTUR} strokeWidth={3} />
        <foreignObject x={0} y={150} width={60} height={30}><Sat t={String(lo)} boy={15} renk={GRIYAZI} /></foreignObject>
        <foreignObject x={170} y={150} width={60} height={30}><Sat t={String(hi)} boy={15} renk={GRIYAZI} /></foreignObject>
      </svg>
      <div>
        <Buyuk t={String(v)} boy={56} /><Sat t={parca[2] || "KBPS · SSC"} boy={16} />
        <div style={{ display: "flex", gap: 5, marginTop: 14, alignItems: "flex-end", height: 40 }}>
          {[0, 1, 2, 3, 4, 5].map(i => <div key={i} style={{ width: 10, height: 8 + 30 * Math.abs(Math.sin(f / 4 + i)) * parazit, background: GRI, outline: `1px solid ${KONTUR}` }} />)}
          <Sat t="INTERFERENCE" boy={12} renk={GRIYAZI} />
        </div>
      </div>
    </div>
    <Alt t={parca[3]} op={A(30, 40, 0, 1)} />
  </Kabuk>;
};

/* 15. MERDIVEN */
export const Merdiven: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const b = (parca[0] || "").split(";").filter(Boolean); const sen = Math.max(1, Math.min(b.length, Number(parca[1] || 2)));
  const SW = 180, SH = 46;
  return <Kabuk yer={yer} en={640} boy={270} op={A(0, 10, 0, 1)} cik={cik}>
    <svg width={600} height={232} style={{ overflow: "visible" }}><g transform="translate(0 32)">
      {b.map((ad, i) => { const g = interpolate(f, [8 + i * 10, 16 + i * 10], [0, 1], kl), x = 10 + i * SW, y = 170 - (i + 1) * SH, buSen = i + 1 === sen;
        return <g key={i} opacity={g}>
          <KYol d={`M ${x} ${170} V ${y} H ${x + SW}`} renk={buSen ? vurgu() : "rgba(225,232,240,0.8)"} en={5} parlak={buSen} />
          <foreignObject x={x + 4} y={y - 26} width={SW - 6} height={26}><Sat t={ad} boy={13} kalin renk={buSen ? "#fff" : GRIYAZI} /></foreignObject>
        </g>; })}
      <g opacity={A(8 + b.length * 10, 16 + b.length * 10, 0, 1)} transform={`translate(${10 + (sen - 1) * SW + SW / 2} ${170 - sen * SH - 62 + Math.sin(f / 5) * 4})`}>
        <KYol d="M 0 22 L -10 8 H 10 Z" renk={vurgu()} en={3} dolgu={vurgu()} parlak />
        <foreignObject x={-90} y={-26} width={180} height={30}><div style={{ textAlign: "center" }}><Sat t={parca[2] || "YOU ARE HERE"} boy={16} kalin /></div></foreignObject>
      </g>
    </g></svg>
    <Alt t={parca[3]} op={A(20 + b.length * 10, 30 + b.length * 10, 0, 1)} />
  </Kabuk>;
};

/* 16. HEP ACIK */
export const HepAcik: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const nab = 0.55 + 0.45 * Math.sin(f / 6);
  return <Kabuk yer={yer} en={560} boy={220} op={A(0, 10, 0, 1)} cik={cik}>
    <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
      <svg width={120} height={120} style={{ overflow: "visible" }}>
        {[0, 1, 2].map(i => { const r = 20 + ((f * 1.4 + i * 22) % 60); return <circle key={i} cx={60} cy={60} r={r} fill="none" stroke={vurgu()} strokeWidth={3} opacity={(1 - (r - 20) / 60) * A(6, 14, 0, 1)} />; })}
        <circle cx={60} cy={60} r={20} fill={vurgu()} stroke={KONTUR} strokeWidth={3} opacity={0.6 + 0.4 * nab} style={{ filter: parla(vurgu(), 12) }} />
      </svg>
      <div>
        <Sat t={parca[0] || "ALWAYS ON"} boy={34} kalin op={A(10, 18, 0, 1)} />
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10, opacity: A(24, 32, 0, 1) }}>
          <div style={{ position: "relative" }}><Dugme ac={0} gri s={0.7} />
            <svg width={60} height={40} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><KYol d="M 2 2 L 58 34" renk={GRIYAZI} en={3} /></svg></div>
          <Sat t={parca[1] || "NOTHING TO SWITCH ON"} boy={17} />
        </div>
      </div>
    </div>
    <Alt t={parca[2]} op={A(36, 46, 0, 1)} />
  </Kabuk>;
};

/* 17. IKI YOLLU SURUCU */
export const IkiYollu: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ayril = interpolate(f, [10, 28], [0, 1], kl), buyu = interpolate(f, [36, 52], [1, 1.2], kl);
  const tit = Math.sin(f / 2.2) * 2 * ayril;
  return <Kabuk yer={yer} en={620} boy={270} op={A(0, 10, 0, 1)} cik={cik}>
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={300} height={200} style={{ overflow: "visible" }}>
        <circle cx={110} cy={100} r={70 * buyu} fill="none" stroke={vurgu()} strokeWidth={2} strokeDasharray="6 6" opacity={interpolate(f, [36, 44], [0, 0.9], kl)} />
        <circle cx={110} cy={100} r={70} fill="rgba(20,40,160,0.35)" stroke={KONTUR} strokeWidth={9} />
        <circle cx={110} cy={100} r={70} fill="none" stroke={vurgu()} strokeWidth={5} style={{ filter: parla(vurgu(), 6) }} />
        {[52, 36, 20].map((r, i) => <circle key={i} cx={110} cy={100} r={r + (i === 0 ? tit : 0)} fill="none" stroke="rgba(225,232,240,0.7)" strokeWidth={2} />)}
        <g transform={`translate(${110 + ayril * 120} ${100 - ayril * 40})`}>
          <circle r={28} fill="rgba(20,40,160,0.45)" stroke={KONTUR} strokeWidth={7} />
          <circle r={28} fill="none" stroke={vurgu()} strokeWidth={4} style={{ filter: parla(vurgu(), 6) }} />
          <circle r={10} fill="#fff" />
        </g>
      </svg>
      <div>
        <Sat t={parca[0] || "11 MM WOOFER"} boy={24} kalin op={A(12, 20, 0, 1)} />
        <div style={{ height: 6 }} />
        <Sat t={parca[1] || "+ TWEETER"} boy={24} kalin op={A(24, 32, 0, 1)} />
        <div style={{ marginTop: 10 }}><Buyuk t={parca[2] || "+20%"} boy={48} /></div>
        <Sat t="SPEAKER AREA" boy={14} op={A(44, 52, 0, 1)} />
      </div>
    </div>
    <Alt t={parca[3]} op={A(52, 62, 0, 1)} />
  </Kabuk>;
};

/* 18. DONUSUM (DEFECT? -> MENU) */
export const Donusum: React.FC<Ozellik> = ({ yer, parca, bas, sure }) => {
  const frame = useCurrentFrame(); const { f, A, cik } = kademe(frame, bas, sure); if (f < 0 || f > sure) return null;
  const ciz = interpolate(f, [26, 36], [0, 1], kl);
  return <Kabuk yer={yer} en={520} boy={210} op={A(0, 10, 0, 1)} cik={cik}>
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <Sat t={parca[0] || "DEFECT?"} boy={44} kalin renk={ciz > 0.5 ? GRIYAZI : "#fff"} ciz={ciz} op={A(4, 12, 0, 1)} />
      <Sat t="›" boy={44} op={A(34, 40, 0, 1)} />
      <div style={{ padding: "4px 14px", border: `4px solid ${vurgu()}`, outline: `2px solid ${KONTUR}`, borderRadius: 8, background: "rgba(20,40,160,0.5)",
        opacity: A(38, 46, 0, 1), transform: `scale(${A(38, 46, 1.3, 1)})`, boxShadow: `0 0 16px ${vurgu()}` }}><Sat t={parca[1] || "MENU"} boy={44} kalin /></div>
    </div>
    <Alt t={parca[2]} op={A(48, 58, 0, 1)} />
  </Kabuk>;
};

export const BUDS2: Record<string, React.FC<Ozellik>> = {
  gridugme: GriDugme, menutasindi: MenuTasindi, adimlar: Adimlar, varsayilan: Varsayilan, rozet: Rozet, budsliste: Liste, kapilar: Kapilar,
  dipnot: Dipnot, ikicihaz: IkiCihaz, surumcizgisi: SurumCizgisi, taban: Taban, ikisatir: IkiSatir, denklem: Denklem, uyarlamali: Uyarlamali,
  merdiven: Merdiven, hepacik: HepAcik, ikiyollu: IkiYollu, donusum: Donusum,
};
