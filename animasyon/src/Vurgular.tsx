import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* ==================================================================== *
 *  OLCEK NOTU
 *  Referans videolardan olculen degerler (1920 px genislige gore):
 *    ok govdesi      ~46 px   (kadraj genisliginin %2.4'u)
 *    ok ucu yarigen  govdenin 1.6 kati  (~150 px tam genislik)
 *    okun kapladigi  kadrajin %25-40'i
 *    okun ustunde    YAZI YOK — ok saf harekettir, yazi ayri katmandir
 *    isi/akis        kontur degil, hacimli dolu isik kutlesi
 *  Buradaki her varsayilan bu olculere gore secildi; kucultmeyin.
 * ==================================================================== */

const yum = Easing.bezier(0.3, 0, 0.12, 1);
const N = (p: { x: number; y: number }, w: number, h: number) => ({
  x: (p.x / 100) * w,
  y: (p.y / 100) * h,
});

/** Kadraj 1920'den farkliysa tum kalinliklari oranla olcekle. */
const olcek = (w: number) => w / 1920;

/**
 * Etiket kutusu. Genisligi tahmin etmek yerine kutunun sinirlarini
 * kadrajin icine sabitliyoruz; yazi fiziksel olarak disari tasamaz.
 */
const etiketKutusu = (
  x: number, y: number, w: number, saga: boolean,
): React.CSSProperties => {
  const pay = w * 0.035;
  return saga
    ? { left: x + 10, right: pay, top: y, textAlign: "left" }
    : { left: pay, right: w - x + 10, top: y, textAlign: "right" };
};

const YAZI = {
  fontFamily: "PlayfairIt, Georgia, serif",
  fontStyle: "italic" as const,
  fontWeight: 600,
};

/** Bezier: 3 veya 4 kontrol noktasi. */
const egri = (p: { x: number; y: number }[], t: number) => {
  const mt = 1 - t;
  if (p.length <= 2) {
    return { x: p[0].x + (p[1].x - p[0].x) * t, y: p[0].y + (p[1].y - p[0].y) * t };
  }
  if (p.length === 3) {
    return {
      x: mt * mt * p[0].x + 2 * mt * t * p[1].x + t * t * p[2].x,
      y: mt * mt * p[0].y + 2 * mt * t * p[1].y + t * t * p[2].y,
    };
  }
  return {
    x: mt ** 3 * p[0].x + 3 * mt * mt * t * p[1].x + 3 * mt * t * t * p[2].x + t ** 3 * p[3].x,
    y: mt ** 3 * p[0].y + 3 * mt * mt * t * p[1].y + 3 * mt * t * t * p[2].y + t ** 3 * p[3].y,
  };
};

/* ==================================================================== *
 *  AKIS OKU — kalin, dolu, parlayan yonlendirme oku.
 *  Referanstaki ana ogeyle ayni olcekte: govde ~46 px, dolu ok ucu.
 *  Kendini cizerek girer, ucu onde ilerler, sonra govdede isik gecer.
 *  Uzerinde yazi TASIMAZ.
 * ==================================================================== */
export const AkisOku: React.FC<{
  nokta: { x: number; y: number }[];
  renk: string;
  bas: number;
  sure: number;
  genislikBas?: number;
  genislikSon?: number;
  hiz?: number;
  parca?: number;
}> = ({
  nokta, renk, bas, sure,
  genislikBas = 46, genislikSon = 38, hiz = 1, parca = 54,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const p = nokta.map((n) => N(n, width, height));
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  // Ok kendini cizer: uc onde, govde arkasindan yetisir
  const ciz = interpolate(t, [0, fps * 0.58], [0.04, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const s = interpolate(t, [sure - fps * 0.42, sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const gB = genislikBas * k;
  const gS = genislikSon * k;
  const kal = (u: number) => gB + (gS - gB) * u;

  // Ok ucu icin yolun sonundan yer ac
  const ucKal = kal(ciz);
  const ucBoy = ucKal * 2.1;
  const govdeSon = Math.max(0.02, ciz - ucBoy / 900);

  // Govde: incelen seritler
  const seritler: React.ReactNode[] = [];
  const adim = govdeSon / parca;
  // Govdede ilerleyen isik bandi (ok yerlestikten sonra)
  const bant = ((t / fps) * 0.55 * hiz) % 1.45;

  for (let i = 0; i < parca; i++) {
    const u0 = i * adim;
    const u1 = (i + 1) * adim;
    const a = egri(p, u0);
    const b = egri(p, u1);
    const w = kal(u0);
    const d = Math.abs(u0 - bant);
    const parlak = Math.max(0, 1 - d / 0.18);
    seritler.push(
      <line
        key={i}
        x1={a.x} y1={a.y} x2={b.x} y2={b.y}
        stroke={renk} strokeWidth={w} strokeLinecap="round"
        opacity={0.88 + parlak * 0.12}
      />,
    );
    if (parlak > 0.02) {
      seritler.push(
        <line
          key={`p${i}`}
          x1={a.x} y1={a.y} x2={b.x} y2={b.y}
          stroke="#ffffff" strokeWidth={w * 0.5} strokeLinecap="round"
          opacity={parlak * 0.5}
        />,
      );
    }
  }

  const uc = egri(p, ciz);
  const once = egri(p, Math.max(0, ciz - 0.03));
  const aci = (Math.atan2(uc.y - once.y, uc.x - once.x) * 180) / Math.PI;
  const yy = ucKal * 1.6; // ok ucu yari genislik

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      <g opacity={s}>
        {/* Genis yumusak hale — hacim hissi */}
        <g opacity={0.3} style={{ filter: `blur(${26 * k}px)` }}>
          {seritler}
          <polygon
            points={`${ucBoy},0 ${-ucBoy * 0.35},${-yy} ${-ucBoy * 0.35},${yy}`}
            transform={`translate(${uc.x} ${uc.y}) rotate(${aci})`}
            fill={renk}
          />
        </g>
        {/* Govde + dolu ok ucu */}
        <g style={{ filter: `drop-shadow(0 0 ${16 * k}px ${renk})` }}>
          {seritler}
          <polygon
            points={`${ucBoy},0 ${-ucBoy * 0.35},${-yy} ${-ucBoy * 0.35},${yy}`}
            transform={`translate(${uc.x} ${uc.y}) rotate(${aci})`}
            fill={renk}
          />
        </g>
      </g>
    </svg>
  );
};

/* ==================================================================== *
 *  ISIK SISI — hacimli, yumusak akis kutlesi.
 *  Klimadan cikan hava gibi: kontur yok, genis translucent seritler.
 *  Urunun onunden akar, kadrajin genis bir bolumunu kaplar.
 * ==================================================================== */
export const IsikSisi: React.FC<{
  nokta: { x: number; y: number }[];
  renk: string;
  bas: number;
  sure: number;
  yayilim?: number;   // seritlerin birbirinden ayrilma miktari (px @1920)
  serit?: number;
  kalinlik?: number;  // tek bir seridin kalinligi (px @1920)
  hiz?: number;
}> = ({
  nokta, renk, bas, sure,
  yayilim = 140, serit = 5, kalinlik = 52, hiz = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const p = nokta.map((n) => N(n, width, height));
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  const g = interpolate(t, [0, fps * 0.7], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const s = interpolate(t, [sure - fps * 0.6, sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const sn = t / fps;

  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: g * s }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {new Array(serit).fill(0).map((_, i) => {
          const u = (i / Math.max(1, serit - 1)) - 0.5;      // -0.5 .. 0.5
          const faz = i * 0.9;
          // Serit, yola dik yonde kayar ve zamanla salinir
          const son = p[p.length - 1];
          const ilk = p[0];
          const dx = son.x - ilk.x;
          const dy = son.y - ilk.y;
          const boy = Math.hypot(dx, dy) || 1;
          const nx = -dy / boy;
          const ny = dx / boy;

          const sal = Math.sin(sn * 1.1 * hiz + faz) * 18 * k;
          const ay = (u * yayilim + sal) * k;

          // Seridi olustururken kaynaga yakin uc dar, uzak uc genis
          const d = p
            .map((q, j) => {
              const f = j / (p.length - 1);
              const g2 = 0.25 + f * 1.35;     // uzaklastikca acilir
              const x = q.x + nx * ay * g2;
              const y = q.y + ny * ay * g2;
              return `${j === 0 ? "M" : j === 1 ? "Q" : ""} ${x} ${y}`;
            })
            .join(" ");

          // Akisi hissettiren dalgali opaklik
          const nb = 0.15 + 0.10 * (0.5 + 0.5 * Math.sin(sn * 2.0 * hiz + faz * 1.6));

          return (
            <g key={i}>
              <path
                d={d} stroke={renk} strokeWidth={kalinlik * k * 2.4}
                fill="none" strokeLinecap="round"
                opacity={nb * 0.55}
                style={{ filter: `blur(${34 * k}px)` }}
              />
              <path
                d={d} stroke={renk} strokeWidth={kalinlik * k}
                fill="none" strokeLinecap="round"
                opacity={nb}
                style={{ filter: `blur(${13 * k}px)` }}
              />
              <path
                d={d} stroke="#ffffff" strokeWidth={kalinlik * k * 0.22}
                fill="none" strokeLinecap="round"
                opacity={nb * 0.75}
                style={{ filter: `blur(${5 * k}px)` }}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ==================================================================== *
 *  KOR — hacimli isik kutlesi. Yanma, sicaklik, guc merkezi.
 *  Referanstaki kompresor kor topu gibi: dolu, nefes alan, cevresine
 *  isik sacan bir kutle. Kontur degil.
 * ==================================================================== */
export const Kor: React.FC<{
  merkez: { x: number; y: number };
  renk: string;
  bas: number;
  sure: number;
  cap?: number;        // px @1920
  ic?: string;         // cekirdek rengi
  dilim?: number;      // yanan dil sayisi
}> = ({
  merkez, renk, bas, sure, cap = 380, ic = "#fff3d0", dilim = 9,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const m = N(merkez, width, height);
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  const g = interpolate(t, [0, fps * 0.65], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const s = interpolate(t, [sure - fps * 0.5, sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const sn = t / fps;
  const nefes = 1 + 0.055 * Math.sin(sn * 2.3) + 0.03 * Math.sin(sn * 5.7);
  const r = (cap / 2) * k * g * nefes;
  const kimlik = `kor${Math.round(m.x)}_${Math.round(m.y)}`;

  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: s }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id={kimlik}>
            <stop offset="0%" stopColor={ic} stopOpacity="0.98" />
            <stop offset="32%" stopColor={renk} stopOpacity="0.92" />
            <stop offset="68%" stopColor={renk} stopOpacity="0.38" />
            <stop offset="100%" stopColor={renk} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Cevreye vuran genis isik */}
        <circle cx={m.x} cy={m.y} r={r * 2.4} fill={`url(#${kimlik})`}
                opacity={0.55} style={{ filter: `blur(${34 * k}px)` }} />
        {/* Kutle */}
        <circle cx={m.x} cy={m.y} r={r} fill={`url(#${kimlik})`}
                style={{ filter: `blur(${7 * k}px)` }} />
        {/* Cekirdek — gozun yakalayacagi parlak merkez */}
        <circle cx={m.x} cy={m.y} r={r * 0.46} fill={ic}
                opacity={0.9 * g} style={{ filter: `blur(${12 * k}px)` }} />
        <circle cx={m.x} cy={m.y} r={r * 0.2} fill="#ffffff"
                opacity={0.75 * g} style={{ filter: `blur(${9 * k}px)` }} />
        {/* Yukari dogru kivrilan yanma dilleri */}
        {new Array(dilim).fill(0).map((_, i) => {
          const dongu = fps * (1.5 + random(`kd${i}`) * 1.1);
          const f = (((t + random(`ko${i}`) * dongu) % dongu) / dongu);
          const ax = (random(`kx${i}`) - 0.5) * r * 1.25;
          const y = m.y - f * r * 1.9;
          const kiv = Math.sin(f * 6.2 + i) * 11 * k;
          const rr = r * 0.2 * (1 - f * 0.75);
          return (
            <circle
              key={i}
              cx={m.x + ax + kiv} cy={y} r={Math.max(0.5, rr)}
              fill={ic} opacity={(1 - f) * 0.5 * g}
              style={{ filter: `blur(${(5 + f * 16) * k}px)` }}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ==================================================================== *
 *  VURGU HALKASI — sahnenin uzayina yatan elips + etiket.
 *  Yazi tasiyan tek vurgu budur; bu yuzden kalin ve net.
 * ==================================================================== */
export const VurguHalka: React.FC<{
  merkez: { x: number; y: number };
  etiket: { x: number; y: number };
  metin: string;
  renk: string;
  bas: number;
  sure: number;
  cap?: number;
  egim?: number;
  donus?: number;
  punto?: number;
}> = ({
  merkez, etiket, metin, renk, bas, sure,
  cap = 190, egim = 0.34, donus = -8, punto = 50,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const m = N(merkez, width, height);
  const e = N(etiket, width, height);

  const halka = interpolate(frame, [bas, bas + fps * 0.55], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const cizgi = interpolate(frame, [bas + fps * 0.3, bas + fps * 0.85], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const yazi = interpolate(frame, [bas + fps * 0.7, bas + fps * 1.1], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const s = interpolate(frame, [bas + sure - fps * 0.45, bas + sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (halka <= 0) return null;

  const at = 1 + 0.07 * Math.sin(((frame - bas) / fps) * 3.1);
  const rx = (cap / 2) * k * halka * at;
  const ry = rx * egim;
  const sag = e.x > m.x;

  const cx = m.x + (sag ? rx : -rx) * Math.cos((donus * Math.PI) / 180);
  const cy = m.y + (sag ? rx : -rx) * Math.sin((donus * Math.PI) / 180);
  const ex = e.x;

  return (
    <AbsoluteFill style={{ opacity: s }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <g style={{ filter: `drop-shadow(0 0 ${18 * k}px ${renk})` }}>
          {/* Zemine dusen isik — temas hissi */}
          <ellipse
            cx={m.x} cy={m.y} rx={rx * 1.5} ry={ry * 1.5}
            transform={`rotate(${donus} ${m.x} ${m.y})`}
            fill={renk} opacity={0.1 * halka}
            style={{ filter: `blur(${22 * k}px)` }}
          />
          <ellipse
            cx={m.x} cy={m.y} rx={rx} ry={ry}
            transform={`rotate(${donus} ${m.x} ${m.y})`}
            stroke={renk} strokeWidth={11 * k} fill="none"
          />
          <ellipse
            cx={m.x} cy={m.y} rx={rx * 1.28} ry={ry * 1.28}
            transform={`rotate(${donus} ${m.x} ${m.y})`}
            stroke={renk} strokeWidth={4 * k} fill="none" opacity={0.45}
          />
          <line
            x1={cx} y1={cy}
            x2={cx + (ex - cx) * cizgi} y2={cy + (e.y - cy) * cizgi}
            stroke={renk} strokeWidth={7 * k} opacity={0.95} strokeLinecap="round"
          />
          <circle cx={ex} cy={e.y} r={11 * k * cizgi} fill={renk} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          ...etiketKutusu(ex, e.y, width, sag),
          transform: "translateY(-50%)",
          opacity: yazi,
          ...YAZI,
          fontSize: punto * k,
          letterSpacing: "0.04em",
          lineHeight: 1.15,
          color: "#f4fbff",
          textShadow: `0 0 20px ${renk}, 0 0 46px ${renk}, 0 2px 10px rgba(0,0,0,0.92)`,
          filter: `blur(${(1 - yazi) * 8}px)`,
        }}
      >
        {metin}
      </div>
    </AbsoluteFill>
  );
};

/* ==================================================================== *
 *  OLCU CIZGISI — yuzeye yatan, perspektifli braket.
 * ==================================================================== */
export const OlcuCizgi: React.FC<{
  a: { x: number; y: number };
  b: { x: number; y: number };
  metin: string;
  renk: string;
  bas: number;
  sure: number;
  punto?: number;
  ucBoyu?: number;
}> = ({ a, b, metin, renk, bas, sure, punto = 46, ucBoyu = 30 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const A = N(a, width, height);
  const B = N(b, width, height);

  const ciz = interpolate(frame, [bas, bas + fps * 0.6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const yazi = interpolate(frame, [bas + fps * 0.5, bas + fps * 0.9], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const s = interpolate(frame, [bas + sure - fps * 0.45, bas + sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (ciz <= 0) return null;

  const ox = A.x + (B.x - A.x) * ciz;
  const oy = A.y + (B.y - A.y) * ciz;
  const aci = Math.atan2(B.y - A.y, B.x - A.x);
  const u = ucBoyu * k;
  const d = { x: Math.sin(aci) * u, y: -Math.cos(aci) * u * 0.55 };
  const orta = (A.x + B.x) / 2;

  return (
    <AbsoluteFill style={{ opacity: s }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <g stroke={renk} strokeWidth={8 * k} strokeLinecap="round"
           style={{ filter: `drop-shadow(0 0 ${16 * k}px ${renk})` }}>
          <line x1={A.x - d.x} y1={A.y - d.y} x2={A.x + d.x} y2={A.y + d.y} />
          <line x1={A.x} y1={A.y} x2={ox} y2={oy} />
          <line x1={B.x - d.x} y1={B.y - d.y} x2={B.x + d.x} y2={B.y + d.y}
                opacity={ciz > 0.95 ? 1 : 0} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: width * 0.035,
          right: width * 0.035,
          top: (A.y + B.y) / 2 - 46 * k,
          transform: "translateY(-50%)",
          textAlign: "center",
          paddingLeft: Math.max(0, (orta - width / 2) * 2),
          paddingRight: Math.max(0, (width / 2 - orta) * 2),
          opacity: yazi,
          ...YAZI,
          fontSize: punto * k,
          letterSpacing: "0.04em",
          lineHeight: 1.15,
          color: "#f4fbff",
          textShadow: `0 0 18px ${renk}, 0 0 42px ${renk}, 0 2px 10px rgba(0,0,0,0.92)`,
        }}
      >
        {metin}
      </div>
    </AbsoluteFill>
  );
};

/* ==================================================================== *
 *  SES DALGASI — bir noktadan yayilan, kalin es merkezli yaylar.
 * ==================================================================== */
export const SesDalgasi: React.FC<{
  merkez: { x: number; y: number };
  renk: string;
  bas: number;
  sure: number;
  menzil?: number;
  adet?: number;
}> = ({ merkez, renk, bas, sure, menzil = 400, adet = 4 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const m = N(merkez, width, height);
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  const g = interpolate(t, [0, fps * 0.4], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const s = interpolate(t, [sure - fps * 0.4, sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      <g opacity={g * s} style={{ filter: `drop-shadow(0 0 ${18 * k}px ${renk})` }}>
        {new Array(adet).fill(0).map((_, i) => {
          const dongu = fps * 1.5;
          const f = (((t + (i / adet) * dongu) % dongu) / dongu);
          const r = (50 + f * menzil) * k;
          const kal = (16 - f * 9) * k;
          return (
            <g key={i} opacity={(1 - f) * 0.95}>
              <path
                d={`M ${m.x + r * 0.42} ${m.y - r * 0.78} A ${r} ${r} 0 0 1 ${m.x + r * 0.42} ${m.y + r * 0.78}`}
                stroke={renk} strokeWidth={kal} fill="none" strokeLinecap="round"
              />
              <path
                d={`M ${m.x - r * 0.42} ${m.y - r * 0.78} A ${r} ${r} 0 0 0 ${m.x - r * 0.42} ${m.y + r * 0.78}`}
                stroke={renk} strokeWidth={kal} fill="none" strokeLinecap="round"
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/* ==================================================================== *
 *  ELEKTRIK — kalin, titreyen akim yolu, beyaz cekirdekli.
 * ==================================================================== */
export const Elektrik: React.FC<{
  a: { x: number; y: number };
  b: { x: number; y: number };
  renk: string;
  bas: number;
  sure: number;
}> = ({ a, b, renk, bas, sure }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const A = N(a, width, height);
  const B = N(b, width, height);
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  const ciz = interpolate(t, [0, fps * 0.45], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const s = interpolate(t, [sure - fps * 0.4, sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const tohum = Math.floor(t / 3);
  const n = 7;
  const noktalar = [[A.x, A.y]];
  for (let i = 1; i < n; i++) {
    const f = i / n;
    const x = A.x + (B.x - A.x) * f;
    const y = A.y + (B.y - A.y) * f;
    const dik = { x: -(B.y - A.y), y: B.x - A.x };
    const boy = Math.hypot(dik.x, dik.y) || 1;
    const sap = (random(`e${tohum}-${i}`) - 0.5) * 70 * k * Math.sin(f * Math.PI);
    noktalar.push([x + (dik.x / boy) * sap, y + (dik.y / boy) * sap]);
  }
  noktalar.push([B.x, B.y]);

  const kesim = Math.max(2, Math.round(noktalar.length * ciz));
  const d = noktalar.slice(0, kesim).map((p, i) =>
    `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");

  const parlak = 0.72 + 0.28 * Math.abs(Math.sin(t * 0.55));

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      <g opacity={s} style={{ filter: `drop-shadow(0 0 ${26 * parlak * k}px ${renk})` }}>
        <path d={d} stroke={renk} strokeWidth={40 * k} fill="none"
              strokeLinecap="round" strokeLinejoin="round" opacity={0.2 * parlak}
              style={{ filter: `blur(${14 * k}px)` }} />
        <path d={d} stroke={renk} strokeWidth={15 * k} fill="none"
              strokeLinecap="round" strokeLinejoin="round" opacity={parlak} />
        <path d={d} stroke="#ffffff" strokeWidth={5 * k} fill="none"
              strokeLinecap="round" strokeLinejoin="round" opacity={0.9 * parlak} />
      </g>
    </svg>
  );
};

/* ==================================================================== *
 *  ISARET — daire icinde tik, carpi veya unlem. Buyuk ve dolu.
 * ==================================================================== */
export const Isaret: React.FC<{
  merkez: { x: number; y: number };
  sekil: "tik" | "carpi" | "unlem" | "soru";
  renk: string;
  bas: number;
  sure: number;
  cap?: number;
}> = ({ merkez, sekil, renk, bas, sure, cap = 190 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const m = N(merkez, width, height);
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  const gir = spring({ frame: t, fps, config: { damping: 13, stiffness: 150, mass: 0.6 } });
  const s = interpolate(t, [sure - fps * 0.35, sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ciz = interpolate(t, [fps * 0.2, fps * 0.6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const halka = interpolate(t, [0, fps * 0.9], [1, 1.55], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const halkaSol = interpolate(t, [0, fps * 0.9], [0.55, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const r = (cap / 2) * k * gir;
  const yol = {
    tik: `M ${m.x - r * 0.42} ${m.y + r * 0.04} L ${m.x - r * 0.1} ${m.y + r * 0.38} L ${m.x + r * 0.46} ${m.y - r * 0.34}`,
    carpi: `M ${m.x - r * 0.34} ${m.y - r * 0.34} L ${m.x + r * 0.34} ${m.y + r * 0.34} M ${m.x + r * 0.34} ${m.y - r * 0.34} L ${m.x - r * 0.34} ${m.y + r * 0.34}`,
    unlem: `M ${m.x} ${m.y - r * 0.44} L ${m.x} ${m.y + r * 0.1} M ${m.x} ${m.y + r * 0.34} L ${m.x} ${m.y + r * 0.36}`,
    // soru isareti: ust kavis + govde + nokta
    soru: `M ${m.x - r * 0.26} ${m.y - r * 0.24} A ${r * 0.27} ${r * 0.27} 0 1 1 ${m.x} ${m.y + r * 0.02} L ${m.x} ${m.y + r * 0.14} M ${m.x} ${m.y + r * 0.34} L ${m.x} ${m.y + r * 0.36}`,
  }[sekil];

  const uzunluk = cap * k * 2.4;

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      <g opacity={s} style={{ filter: `drop-shadow(0 0 ${24 * k}px ${renk})` }}>
        <circle cx={m.x} cy={m.y} r={r * halka} stroke={renk}
                strokeWidth={6 * k} fill="none" opacity={halkaSol} />
        <circle cx={m.x} cy={m.y} r={r} stroke={renk} strokeWidth={12 * k}
                fill="rgba(6,12,20,0.45)" />
        <path d={yol} stroke={renk} strokeWidth={17 * k} fill="none"
              strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={uzunluk} strokeDashoffset={uzunluk * (1 - ciz)} />
      </g>
    </svg>
  );
};

/* ==================================================================== *
 *  ISI AKISI — turbulansli, hacimli yukselen sicaklik.
 * ==================================================================== */
export const IsiAkisi: React.FC<{
  merkez: { x: number; y: number };
  genislik: number;
  renk: string;
  yon: "yukari" | "asagi";
  bas: number;
  sure: number;
  adet?: number;
  menzil?: number;
}> = ({ merkez, genislik, renk, yon, bas, sure, adet = 34, menzil = 420 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = olcek(width);
  const m = N(merkez, width, height);
  const g = interpolate(frame, [bas, bas + fps * 0.6], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const s = interpolate(frame, [bas + sure - fps * 0.55, bas + sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (g <= 0) return null;

  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: g * s }}>
      {new Array(adet).fill(0).map((_, i) => {
        const dongu = fps * (2.1 + random(`d${i}`) * 1.8);
        const t = (((frame - bas) + random(`o${i}`) * dongu) % dongu) / dongu;
        const yol = menzil * k * (yon === "yukari" ? -1 : 1);
        const tur =
          Math.sin(t * 5.1 + i * 1.7) * 26 * k + Math.sin(t * 11.3 + i * 0.6) * 12 * k;
        const x = m.x + (random(`x${i}`) - 0.5) * genislik * k + tur;
        const y = m.y + yol * t;
        const r = (9 + random(`r${i}`) * 17) * k * (1 + t * 1.5);
        const o = Math.sin(t * Math.PI) * (0.3 + random(`p${i}`) * 0.4);
        return (
          <div key={i} style={{
            position: "absolute", left: x - r, top: y - r,
            width: r * 2, height: r * 2, borderRadius: "50%",
            background: renk, opacity: o,
            filter: `blur(${(5 + t * 20) * k}px)`,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};
