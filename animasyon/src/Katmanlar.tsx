import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const yum = Easing.bezier(0.3, 0, 0.1, 1);
const SANS = "Roboto, Arial, sans-serif";

/**
 * Sahne yazilari icin kilitli serif takimi (premium_edit_kit/fonts).
 * Sira yazidan yaziya doner; ayni font pes pese gelmez.
 * Punto ve harf araligi kitteki FONTS listesinden alindi.
 */
/* Sahne yazisi fontlari.
 *
 * Eskiden bes AYRI DISPLAY SERIF vardi (Playfair, Cormorant, Cinzel,
 * DMSerif, biri de ITALIK). Teknik cagri kartlari sikistirilmis
 * grotesk kullaniyor; ayni karede ikisi carpisiyordu ve "2000 WATT"
 * gibi bir deger italik serifle yaziliyordu. Render'da en gozе batan
 * kusur buydu.
 *
 * Cesitlilik artik AYRI YAZI TIPINDEN degil, Roboto'nun AGIRLIK ve
 * GENISLIK eksenlerinden geliyor — Cagri.tsx ile ayni dil.
 * Hepsi Roboto, 'egik' hicbirinde yok. */
/* Sahne yazisi fontlari.
 *
 * ESKIDEN BESI DE ARCHIVO'YDU — ayni yazi tipinin bes agirligi.
 * "Cesitlilik agirlik ve genislik ekseninden gelir" diye yazilmisti
 * ama ekranda hepsi ayni kaliyordu: kalin, dar, sikistirilmis bir
 * grotesk. Kullanici 19 Kasim'da "yazi karakterleri kotu, daha sik
 * olsun, el yazisina benzeyen" dedi.
 *
 * Klasorde zaten duran ve HIC KULLANILMAYAN fontlara gecildi
 * (hepsinin @font-face tanimi asagida hazirdi):
 *   Cinzel      — klasik Roma kapitali, BUYUK HARFTE cok sik
 *   PlayfairIt  — yuksek kontrastli italik, el yazisina yakin
 *   DMSerif     — kalin display serif, basligi tasiyor
 *   Cormorant   — ince, zarif, nefes alan serif
 *   Dancing     — gercek el yazisi
 *
 * `bicim`: el yazisi ve italik fontlar BUYUK HARFTE okunmuyor,
 * onlar Baslik Bicimine cevriliyor (SahneYazi.tsx). Metin verisi
 * hep BUYUK HARF yazilir, donusum burada secilir.
 */
export const SAHNE_FONTLARI = [
  { aile: "Cinzel", varyasyon: "'wght' 700",
    agirlik: 700, punto: 104, aralik: 3, egik: false, bicim: "buyuk" },
  { aile: "PlayfairIt", varyasyon: "'wght' 600",
    agirlik: 600, punto: 112, aralik: 1, egik: true, bicim: "baslik" },
  { aile: "DMSerif", varyasyon: undefined,
    agirlik: 400, punto: 112, aralik: 1, egik: false, bicim: "buyuk" },
  { aile: "Dancing", varyasyon: undefined,
    agirlik: 700, punto: 124, aralik: 0, egik: false, bicim: "baslik" },
  { aile: "Cormorant", varyasyon: "'wght' 600",
    agirlik: 600, punto: 116, aralik: 2, egik: false, bicim: "buyuk" },
] as const;

/** Yazi rengi + hale rengi ciftleri; bunlar da sirayla doner. */
/* Sahne yazisi renkleri.
 *
 * Eskiden soluk lavanta ve acik camgobegi tonlari vardi; kutusuz
 * yazida alev gibi parlak bir zemine denk gelince OKUNMUYORDU.
 * Teknik cagri kartlarinin kurali burada da gecerli: beyaz, yaninda
 * TEK vurgu rengi. 'hale' alani duruyor ama artik kullanilmiyor —
 * kutusuz yazi renkli isilti yerine sert koyu kontur kullaniyor
 * (bkz. SahneYazi.tsx). */
/* BEYAZ KALDIRILDI (19 Kasim). Besin ucu beyaz/kirik beyazdi;
 * kullanici "beyaz yazi kullanma, sari siyah klas duruyor" dedi.
 * Hepsi altin-sari ailesinden, tonlari farkli: soguk kadrajda acik
 * olan, sicak kadrajda koyu olan okunuyor. Zemin kutusu zaten
 * koyu (SahneYazi.tsx), yani sari-siyah ikilisi korunuyor. */
export const SAHNE_RENKLERI = [
  { yazi: "rgb(255,196,74)",  hale: "rgb(255,196,74)"  },
  { yazi: "rgb(240,178,58)",  hale: "rgb(240,178,58)"  },
  { yazi: "rgb(255,210,120)", hale: "rgb(255,210,120)" },
  { yazi: "rgb(230,165,40)",  hale: "rgb(230,165,40)"  },
  { yazi: "rgb(255,186,60)",  hale: "rgb(255,186,60)"  },
] as const;

export const FontTanimi: React.FC = () => (
  <style>{`
    /* Archivo (Omnibus-Type, OFL). Degisken: wght 100-900,
       wdth 62-125. Roboto'nun yerine gecti — Roboto 2011 tasarimi ve
       ekranda tarih kokuyor; Archivo daha dar kesim verebiliyor
       (62'ye kadar) ve bugunun editoryal/teknik dilinde duruyor. */
    @font-face {
      font-family: 'Archivo';
      src: url('${staticFile("fonts/Archivo-VF.ttf")}') format('truetype');
      font-weight: 100 900;
      font-stretch: 62% 125%;
    }
    @font-face {
      font-family: 'Roboto';
      src: url('${staticFile("Roboto.ttf")}') format('truetype');
      font-weight: 100 900;
    }
    @font-face {
      font-family: 'Playfair';
      src: url('${staticFile("fonts/PlayfairDisplay-VF.ttf")}') format('truetype');
      font-weight: 400 900;
    }
    @font-face {
      font-family: 'PlayfairIt';
      src: url('${staticFile("fonts/PlayfairDisplay-Italic-VF.ttf")}') format('truetype');
      font-weight: 400 900;
      font-style: italic;
    }
    @font-face {
      font-family: 'Cormorant';
      src: url('${staticFile("fonts/CormorantGaramond-VF.ttf")}') format('truetype');
      font-weight: 300 700;
    }
    @font-face {
      font-family: 'Cinzel';
      src: url('${staticFile("fonts/Cinzel-VF.ttf")}') format('truetype');
      font-weight: 400 900;
    }
    @font-face {
      font-family: 'DMSerif';
      src: url('${staticFile("fonts/DMSerifDisplay-Regular.ttf")}') format('truetype');
      font-weight: 400;
    }
  `}</style>
);

/* ================================================================== *
 *  PART BASLIGI — sol alt. Arkasinda mavi isik seridi.
 *  ikinciGelis: part icinde geri donerken daha sakin belirir.
 * ================================================================== */
export const PartBasligi: React.FC<{
  numara: string;
  urun: string;
  rol: string;
  bas: number;
  sure: number;
  ikinciGelis?: boolean;
}> = ({ numara, urun, rol, bas, sure, ikinciGelis = false }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  const S = (sn: number) => fps * sn;
  const girisSure = ikinciGelis ? S(0.5) : S(0.85);

  // Isik seridi soldan hizla acilir, hafifce asip yerine oturur
  const seritHam = interpolate(t, [0, girisSure], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1.02, 0.3, 1),
  });
  const serit = seritHam;

  // Yazi, seridin acilan ucunu takip ederek ortaya cikar (silme)
  const silme = interpolate(
    t,
    [girisSure * 0.18, girisSure * 1.02],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum },
  );
  const yazi = silme > 0 ? 1 : 0;

  // Yerlestikten sonra yazinin uzerinden bir kez parlama gecer
  const parlaBas = girisSure + S(ikinciGelis ? 0.1 : 0.22);
  const parla = interpolate(t, [parlaBas, parlaBas + S(0.55)], [-0.3, 1.35], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const parlaGorunur = t > parlaBas && t < parlaBas + S(0.6);

  const cikis = interpolate(t, [sure - S(0.4), sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const punto = Math.round(height * 0.038);
  const sol = width * 0.028;
  const alt = height * 0.058;

  return (
    <AbsoluteFill style={{ opacity: cikis, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: sol,
          bottom: alt,
          display: "flex",
          alignItems: "baseline",
          gap: punto * 0.38,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: punto,
          color: "#ffffff",
          whiteSpace: "nowrap",
        }}
      >
        {/* Arkadaki mavi isik seridi */}
        <div
          style={{
            position: "absolute",
            left: -punto * 0.5,
            top: punto * 0.06,
            height: punto * 0.95,
            width: `calc(${serit * 100}% + ${punto * 1.6}px)`,
            maxWidth: width * 0.62,
            background:
              "linear-gradient(90deg, rgba(40,150,230,0) 0%, rgba(58,170,245,0.85) 12%, rgba(80,195,255,0.95) 44%, rgba(120,215,255,1) 92%, rgba(190,240,255,0.9) 100%)",
            filter: `blur(${punto * 0.1}px)`,
            opacity: 0.94,
            boxShadow: serit < 1 ? `${punto * 0.5}px 0 ${punto * 1.1}px rgba(130,215,255,0.75)` : "none",
          }}
        />

        {/* Yazi, seridi takip eden bir silmeyle ortaya cikar */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "baseline",
            gap: punto * 0.38,
            clipPath: `inset(-40% ${(1 - silme) * 100}% -40% -8%)`,
            textShadow: "0 0 10px rgba(0,0,0,0.9), 0 2px 5px rgba(0,0,0,0.95)",
            opacity: yazi,
          }}
        >
          <span>{numara}</span>
          <span style={{ opacity: 0.75, fontWeight: 400 }}>|</span>
          <span>{urun}</span>
          <span style={{ opacity: 0.8, fontWeight: 400 }}>—</span>
          <span style={{ letterSpacing: "0.04em" }}>{rol}</span>

          {/* Bir kez gecen parlama */}
          {parlaGorunur && (
            <div
              style={{
                position: "absolute",
                inset: `-20% -10%`,
                background: `linear-gradient(105deg, rgba(255,255,255,0) ${(parla - 0.16) * 100}%, rgba(255,255,255,0.72) ${parla * 100}%, rgba(255,255,255,0) ${(parla + 0.16) * 100}%)`,
                mixBlendMode: "overlay",
                pointerEvents: "none",
              }}
            />
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================== *
 *  TEKNIK ETIKET — sag taraf. Satirlar daktilo gibi sirayla yazilir.
 * ================================================================== */
export const TeknikEtiket: React.FC<{
  maddeler: string[];
  bas: number;
  sure: number;
}> = ({ maddeler, bas, sure }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  const S = (sn: number) => fps * sn;
  const satirAra = S(0.28);      // satirlar arasi gecikme
  const harfHiz = S(0.016);      // harf basina sure

  const cikis = interpolate(t, [sure - S(0.5), sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const punto = Math.round(height * 0.031);

  return (
    <AbsoluteFill style={{ opacity: cikis, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          right: width * 0.03,
          bottom: height * 0.055,
          maxWidth: width * 0.52,
          textAlign: "right",
          // Arkada yari saydam koyu zemin (04): urun videosunun beyaz
          // studyo karelerinde beyaz satirlar okunmuyordu (part03).
          background: "linear-gradient(270deg, rgba(8,10,14,0.62), rgba(8,10,14,0.38))",
          padding: `${Math.round(height * 0.012)}px ${Math.round(width * 0.012)}px`,
          borderRadius: 4,
          fontFamily: SANS,
          fontWeight: 400,
          fontSize: punto,
          lineHeight: 1.44,
          color: "#ffffff",
          textShadow: "0 0 11px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.9)",
        }}
      >
        {maddeler.map((m, i) => {
          const satirBas = i * satirAra;
          const harfSayisi = Math.max(
            0,
            Math.floor((t - satirBas) / harfHiz),
          );
          if (harfSayisi <= 0) return <div key={i} style={{ opacity: 0 }}>&nbsp;</div>;
          const gosterilen = m.slice(0, harfSayisi);
          const bitti = harfSayisi >= m.length;
          // Satir yazilirken hafifce sagdan suzulur
          const kay = interpolate(
            t, [satirBas, satirBas + S(0.3)], [punto * 0.7, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum },
          );
          const sol = interpolate(
            t, [satirBas, satirBas + S(0.22)], [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          return (
            <div key={i} style={{
              whiteSpace: "nowrap",
              transform: `translateX(${kay}px)`,
              opacity: sol,
            }}>
              {gosterilen}
              {!bitti && (
                <span style={{ opacity: Math.round(t / (fps * 0.25)) % 2 ? 0.2 : 0.85 }}>
                  |
                </span>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================== *
 *  ALT BANT — altta ortada, koyu seritli, mavi isimali yazi.
 * ================================================================== */
export const AltBant: React.FC<{
  metin: string;
  bas: number;
  sure: number;
}> = ({ metin, bas, sure }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame - bas;
  if (t < 0 || t > sure) return null;

  const S = (sn: number) => fps * sn;
  const g = interpolate(t, [0, S(0.5)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yum,
  });
  const cikis = interpolate(t, [sure - S(0.45), sure], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const nefes = 0.8 + 0.2 * (0.5 + 0.5 * Math.sin((t / fps) * 2.1));

  const punto = Math.round(height * 0.036);

  return (
    <AbsoluteFill style={{ opacity: g * cikis, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: height * 0.055,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(${(1 - g) * punto * 0.6}px)`,
        }}
      >
        <div
          style={{
            position: "relative",
            padding: `${punto * 0.32}px ${punto * 1.1}px`,
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: punto,
            letterSpacing: "0.035em",
            color: "#ffffff",
            whiteSpace: "nowrap",
            background:
              "linear-gradient(90deg, rgba(4,10,20,0) 0%, rgba(4,10,20,0.72) 16%, rgba(4,10,20,0.82) 50%, rgba(4,10,20,0.72) 84%, rgba(4,10,20,0) 100%)",
            textShadow: `0 0 ${12 + 14 * nefes}px rgba(90,190,255,0.95), 0 0 ${34 + 20 * nefes}px rgba(50,150,235,0.6), 0 2px 7px rgba(0,0,0,0.95)`,
          }}
        >
          {metin}
        </div>
      </div>
    </AbsoluteFill>
  );
};
