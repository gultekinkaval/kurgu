import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* ==================================================================== *
 *  ANLATAN KATMAN
 *
 *  Kullanicinin verdigi uc referans videodan cikarilan dil
 *  (ANIMASYON_TARZI.md'de gerekceleriyle duruyor):
 *
 *    1. Parcadan cikan cizgi, ucunda IKI KADEMELI yazi karti
 *    2. Parcanin kendisi etiketin renginde parlar
 *    3. Renk anlam tasir: mavi az/soguk, turuncu cok/sicak,
 *       sari su an konusulan parca, yesil onaylanan
 *    4. Akis oklari nesnenin gercek egrisini takip eder, kalin ve coktur
 *    5. Birden fazla parca adlandirilirken numaralanip SIRAYLA girer
 *
 *  Bunlar AI videosunun icinde uretilemez: Flow yazi yazamiyor,
 *  etiketi parcanin ustune koyamiyor. O yuzden arka plan Flow'dan,
 *  anlatan katman buradan gelir.
 * ==================================================================== */

export const ANLATIM_RENK = {
  az: "rgba(96,186,255,0.98)",       // mavi  — dusuk deger, soguk
  cok: "rgba(255,138,64,0.98)",      // turuncu — yuksek deger, sicak
  konu: "rgba(255,206,84,0.98)",     // sari  — su an konusulan parca
  onay: "rgba(126,235,170,0.98)",    // yesil — kazanan, onaylanan
  notr: "rgba(214,232,255,0.96)",    // acik gri-mavi
};

const yum = Easing.bezier(0.3, 0, 0.12, 1);
const olcek = (w: number) => w / 1920;

/** Yuzde -> piksel. */
const N = (p: { x: number; y: number }, w: number, h: number) => ({
  x: (p.x / 100) * w,
  y: (p.y / 100) * h,
});

/* ==================================================================== *
 *  1. ETIKET KART
 *  Hedeften cikan ince cizgi, ucunda koyu yari saydam kart.
 *  Kartta ustte KALIN BUYUK baslik, altinda soluk ince alt satir.
 *  Referanstaki "MEDIUM-TEMPERATURE, HIGH-PRESSURE / LIQUID" ile ayni
 *  kurgu.
 * ==================================================================== */
export const EtiketKart: React.FC<{
  hedef: { x: number; y: number };      // yuzde
  kart: { x: number; y: number };       // yuzde — kartin oturacagi yer
  baslik: string;
  alt?: string;
  renk?: string;
  bas: number;                          // kare
  sure: number;                         // kare
}> = ({ hedef, kart, baslik, alt, renk = ANLATIM_RENK.konu, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = (frame - bas) / fps;
  const d = sure / fps;
  if (t < 0 || t > d) return null;

  const k = olcek(w);
  const a = N(hedef, w, h);
  const b = N(kart, w, h);

  // giris: once nokta, sonra cizgi uzar, sonra kart acilir
  const nokta = interpolate(t, [0, 0.22], [0, 1], { easing: yum, extrapolateRight: "clamp" });
  const cizgi = interpolate(t, [0.18, 0.62], [0, 1], { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kartAc = interpolate(t, [0.55, 0.95], [0, 1], { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cik = t > d - 0.5 ? interpolate(t, [d - 0.5, d], [1, 0], { extrapolateRight: "clamp" }) : 1;

  const ux = a.x + (b.x - a.x) * cizgi;
  const uy = a.y + (b.y - a.y) * cizgi;

  // Kart hangi yone acilacak: yonu hedefe gore DEGIL, bos yere gore sec.
  // Yoksa sol kenara yakin bir kart disari tasar ve yazi kirpilir
  // (ilk denemede "ELEKTROMOTOR" ekranda "TROMOTOR" olarak cikti).
  const pay = 28 * k;
  const saga = b.x < w / 2;
  const enCokGenis = (saga ? w - b.x : b.x) - 2 * pay;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="ekIsik" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={5 * k} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* hedef noktasi: ici bos halka + merkez nokta */}
        <circle cx={a.x} cy={a.y} r={13 * k * nokta} fill="none"
          stroke={renk} strokeWidth={3.2 * k} filter="url(#ekIsik)" />
        <circle cx={a.x} cy={a.y} r={4 * k * nokta} fill={renk} />
        {/* cizgi */}
        <line x1={a.x} y1={a.y} x2={ux} y2={uy}
          stroke={renk} strokeWidth={2.6 * k} strokeLinecap="round"
          filter="url(#ekIsik)" />
      </svg>

      {/* Baslik bossa kart cizilmez: isaret eden cizgi tek basina kalir,
          yaziyi sahne yazisi katmani kartin ucuna koyar. */}
      {!baslik ? null : (
      <div
        style={{
          position: "absolute",
          left: saga ? b.x + 14 * k : undefined,
          right: saga ? undefined : w - b.x + 14 * k,
          maxWidth: enCokGenis,
          top: b.y - 34 * k,
          transform: `scaleX(${kartAc})`,
          transformOrigin: saga ? "left center" : "right center",
          opacity: kartAc,
          background: "rgba(10,16,24,0.74)",
          borderLeft: saga ? `${4 * k}px solid ${renk}` : undefined,
          borderRight: saga ? undefined : `${4 * k}px solid ${renk}`,
          padding: `${11 * k}px ${18 * k}px`,
          backdropFilter: "blur(3px)",
          whiteSpace: "normal",
          textAlign: saga ? "left" : "right",
        }}
      >
        <div style={{
          fontFamily: "Cinzel, Georgia, serif",
          fontWeight: 700,
          fontSize: 40 * k,
          letterSpacing: 2.5 * k,
          color: renk,
          lineHeight: 1.12,
        }}>
          {baslik}
        </div>
        {alt ? (
          <div style={{
            fontFamily: "Cinzel, Georgia, serif",
            fontWeight: 400,
            fontSize: 27 * k,
            letterSpacing: 2 * k,
            color: "rgba(226,238,255,0.68)",
            lineHeight: 1.2,
            marginTop: 3 * k,
          }}>
            {alt}
          </div>
        ) : null}
      </div>
      )}
    </AbsoluteFill>
  );
};

/* ==================================================================== *
 *  2. PARCA VURGU
 *  Hedef bolgeyi etiketin renginde parlatir: goz etiketle nesneyi
 *  ayni renkten eslestirir. Dikdortgen degil, yumusak elips kutle.
 * ==================================================================== */
export const ParcaVurgu: React.FC<{
  merkez: { x: number; y: number };
  yaricap: { x: number; y: number };    // yuzde
  renk?: string;
  bas: number;
  sure: number;
}> = ({ merkez, yaricap, renk = ANLATIM_RENK.konu, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = (frame - bas) / fps;
  const d = sure / fps;
  if (t < 0 || t > d) return null;

  const c = N(merkez, w, h);
  const rx = (yaricap.x / 100) * w;
  const ry = (yaricap.y / 100) * h;
  const gir = interpolate(t, [0, 0.5], [0, 1], { easing: yum, extrapolateRight: "clamp" });
  const cik = t > d - 0.6 ? interpolate(t, [d - 0.6, d], [1, 0], { extrapolateRight: "clamp" }) : 1;
  const nabiz = 0.82 + 0.18 * Math.sin(t * 2.1);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: gir * cik }}>
      <svg width={w} height={h}>
        <defs>
          <radialGradient id="pvGrad">
            <stop offset="0%" stopColor={renk} stopOpacity={0.78 * nabiz} />
            <stop offset="55%" stopColor={renk} stopOpacity={0.34 * nabiz} />
            <stop offset="100%" stopColor={renk} stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={c.x} cy={c.y} rx={rx} ry={ry} fill="url(#pvGrad)" />
      </svg>
    </AbsoluteFill>
  );
};

/* ==================================================================== *
 *  3. SAYAC
 *  Sifirdan hedefe sayan rakam. "759 Bewertungen", "2.200 Watt" gibi
 *  degerler yaziyla degil, sayarak girer — referansta rakam hep canli.
 * ==================================================================== */
export const Sayac: React.FC<{
  yer: { x: number; y: number };
  hedef: number;
  birim?: string;
  ondalik?: number;
  renk?: string;
  bas: number;
  sure: number;
}> = ({ yer, hedef, birim = "", ondalik = 0, renk = ANLATIM_RENK.notr, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = (frame - bas) / fps;
  const d = sure / fps;
  if (t < 0 || t > d) return null;

  const k = olcek(w);
  const p = N(yer, w, h);
  const say = interpolate(t, [0.15, Math.min(1.6, d * 0.55)], [0, hedef],
    { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const gir = interpolate(t, [0, 0.3], [0, 1], { easing: yum, extrapolateRight: "clamp" });
  const cik = t > d - 0.5 ? interpolate(t, [d - 0.5, d], [1, 0], { extrapolateRight: "clamp" }) : 1;

  const metin = say.toLocaleString("de-DE", {
    minimumFractionDigits: ondalik, maximumFractionDigits: ondalik,
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: gir * cik }}>
      <div style={{
        position: "absolute",
        left: p.x, top: p.y,
        transform: "translate(-50%,-50%)",
        fontFamily: "Cinzel, Georgia, serif",
        fontWeight: 700,
        fontSize: 86 * k,
        letterSpacing: 3 * k,
        color: renk,
        textShadow: `0 0 ${26 * k}px ${renk}, 0 ${4 * k}px ${8 * k}px rgba(0,0,0,0.6)`,
        whiteSpace: "pre",
      }}>
        {metin}{birim ? ` ${birim}` : ""}
      </div>
    </AbsoluteFill>
  );
};

/* ==================================================================== *
 *  4. KARSILASTIRMA CUBUGU
 *  Iki veya daha cok urunun ayni olcudeki degeri yan yana dolar.
 *  Kazanan yesile, asiri olan turuncuya doner — renk yine anlam tasir.
 * ==================================================================== */
export type CubukSatir = {
  ad: string;
  deger: number;
  etiket: string;
  renk?: string;
};

export const KarsilastirmaCubugu: React.FC<{
  satirlar: CubukSatir[];
  enBuyuk: number;
  sol: number;                 // yuzde — cubuklarin sol kenari
  ust: number;                 // yuzde — ilk satirin ustu
  genislik: number;            // yuzde
  bas: number;
  sure: number;
}> = ({ satirlar, enBuyuk, sol, ust, genislik, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const t = (frame - bas) / fps;
  const d = sure / fps;
  if (t < 0 || t > d) return null;

  const k = olcek(w);
  const x0 = (sol / 100) * w;
  const tam = (genislik / 100) * w;
  const satirY = (i: number) => (ust / 100) * h + i * 74 * k;
  const cik = t > d - 0.6 ? interpolate(t, [d - 0.6, d], [1, 0], { extrapolateRight: "clamp" }) : 1;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      {satirlar.map((s, i) => {
        const gecikme = 0.18 * i;
        const dol = interpolate(t, [gecikme, gecikme + 0.85], [0, s.deger / enBuyuk],
          { easing: yum, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const renk = s.renk ?? ANLATIM_RENK.notr;
        const y = satirY(i);
        return (
          <React.Fragment key={i}>
            <div style={{
              position: "absolute", left: x0 - 18 * k, top: y - 6 * k,
              transform: "translateX(-100%)",
              fontFamily: "Cinzel, Georgia, serif", fontWeight: 600,
              fontSize: 30 * k, letterSpacing: 1.6 * k,
              color: "rgba(226,238,255,0.86)", whiteSpace: "pre",
            }}>{s.ad}</div>
            {/* yatak */}
            <div style={{
              position: "absolute", left: x0, top: y,
              width: tam, height: 26 * k,
              background: "rgba(255,255,255,0.08)",
            }} />
            {/* dolan kisim */}
            <div style={{
              position: "absolute", left: x0, top: y,
              width: tam * dol, height: 26 * k,
              background: renk,
              boxShadow: `0 0 ${20 * k}px ${renk}`,
            }} />
            <div style={{
              position: "absolute", left: x0 + tam * dol + 16 * k, top: y - 4 * k,
              fontFamily: "Cinzel, Georgia, serif", fontWeight: 700,
              fontSize: 28 * k, letterSpacing: 1.4 * k,
              color: renk, whiteSpace: "pre",
              opacity: interpolate(t, [gecikme + 0.6, gecikme + 0.95], [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}>{s.etiket}</div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/* ==================================================================== *
 *  5. NUMARALI LISTE
 *  Birden fazla parca ayni anda adlandirilirken sirayla giren
 *  numarali cagri etiketleri ("1. COMPRESSOR, 2. CONDENSOR...").
 * ==================================================================== */
export const NumaraliListe: React.FC<{
  ogeler: { hedef: { x: number; y: number }; kart: { x: number; y: number }; metin: string }[];
  renk?: string;
  bas: number;
  sure: number;
  arayla?: number;    // saniye — ogeler arasi gecikme
}> = ({ ogeler, renk = ANLATIM_RENK.notr, bas, sure, arayla = 0.55 }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {ogeler.map((o, i) => (
        <EtiketKart
          key={i}
          hedef={o.hedef}
          kart={o.kart}
          baslik={`${i + 1}. ${o.metin}`}
          renk={renk}
          bas={bas + Math.round(i * arayla * fps)}
          sure={sure - Math.round(i * arayla * fps)}
        />
      ))}
    </>
  );
};
