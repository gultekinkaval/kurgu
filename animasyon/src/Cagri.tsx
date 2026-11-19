/**
 * TEKNIK CAGRI — resmin uzerindeki profesyonel grafik katmani.
 *
 * NEDEN YENIDEN YAZILDI
 * Eski vurgular amator duruyordu ve sebebi sekil azligi degildi:
 *   - tek piksel ince cizgiler, her seyin ustunde ayni camgobegi parlama
 *   - rakamlar ITALIK SERIF fontla (Playfair) ciziliyordu — teknik bir
 *     deger italik serifle yazilmaz
 *   - kartlar rastgele acilarda, izgaraya oturmuyordu
 *   - butun giris hareketi tek bir solma egrisiydi
 *
 * BURADAKI KURALLAR
 * 1. TIPOGRAFI. Roboto DEGISKEN font; wght ve wdth eksenleri var.
 *    Deger: wght 800 / wdth 75 (agir, sikistirilmis), tabular rakam.
 *    Birim: wght 500, daha kucuk, ayni taban cizgisinde.
 *    Alt satir: wght 600, harf arasi acik, sonuk. Serif YOK.
 * 2. IZGARA. Cizgi tek bir 45 derece dirsek yapar, sonra YATAY gider.
 *    Rastgele aci yok. Kart dik acili, kosesi 2 px.
 * 3. AGIRLIK SIRASI. Dolu panel > kalin rakam > ince sac cizgi.
 *    Her sey ayni kalinlikta olunca goz nereye bakacagini bilmiyor.
 * 4. KONTRAST. Halka beyaz, DISINDA ince koyu hat var; boylece hem
 *    acik hem koyu zeminde okunuyor. Parlama ile cozulmuyor.
 * 5. VURGU RENGI tek yerde: panelin ust cizgisi ve halka ici. Her
 *    yeri boyamak amatorun isareti.
 * 6. KADEMELI HAREKET. Hepsi birlikte solmaz; nokta -> cizgi -> panel
 *    -> rakam -> alt satir, aralarinda birkac kare var. Giris bittikten
 *    sonra YAZI HAREKET ETMEZ.
 */
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const SIKI = "'wght' 800, 'wdth' 68";
const ORTA = "'wght' 500, 'wdth' 88";
const ALT = "'wght' 600, 'wdth' 72";

/** Giris egrisi: hizli baslar, yumusak oturur. */
const E = Easing.bezier(0.16, 1, 0.3, 1);

export type CagriRenk = "beyaz" | "amber" | "cam" | "yesil" | "kirmizi";

const VURGU: Record<CagriRenk, string> = {
  beyaz: "rgba(255,255,255,0.95)",
  amber: "rgba(255,186,64,0.98)",
  cam: "rgba(120,206,255,0.98)",
  yesil: "rgba(126,235,170,0.98)",
  kirmizi: "rgba(255,110,110,0.98)",
};

type Nokta = { x: number; y: number };

export const TeknikCagri: React.FC<{
  /** Anlatilan sey (yuzde). */
  hedef: Nokta;
  /** Kartin oturacagi kose (yuzde). Cizgi buraya yatay girer. */
  kart: Nokta;
  deger: string;            // "2000"
  birim?: string;           // "WATT"
  alt?: string;             // "HEIZLEISTUNG"
  renk?: CagriRenk;
  bas: number;              // kare
  sure: number;             // kare
  /** Hangi parcasi cizilsin.
   *  "alt" : hedef halkasi + sac cizgi — ozne katmaninin ALTINDA,
   *          boylece cizgi oznenin arkasina girer.
   *  "ust" : panel — ozne katmaninin USTUNDE.
   *  Ikisi birden (varsayilan) eski davranis.
   *
   *  Neden bolundu: panel de altta kaliyordu ve bir sahnede kartin
   *  yarisi saksi bitkisinin arkasinda kayboldu. Cizginin arkaya
   *  girmesi dogru, DEGERIN kaybolmasi degil. */
  katman?: "alt" | "ust" | "hepsi";
}> = ({ hedef, kart, deger, birim, alt, renk = "amber", bas, sure,
        katman = "hepsi" }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const f = frame - bas;
  if (f < 0 || f > sure) return null;

  const v = VURGU[renk];
  const ax = (hedef.x / 100) * w;
  const ay = (hedef.y / 100) * h;

  const panelEn = Math.max(
    220,
    deger.length * 36 + (birim ? birim.length * 15 + 18 : 0) + 56,
    (alt?.length ?? 0) * 13 + 56,
  );
  const panelBoy = alt ? 128 : 92;

  // Kart hedefin solunda mi saginda mi
  const solda = (kart.x / 100) * w < ax;

  /* Panel KADRAJIN ICINDE kalsin. Eskiden kart.x kucukse panel sol
     kenardan tasiyordu ve "2000" yarim gorunuyordu. */
  const KENAR = 56;
  const panelX = Math.min(
    w - KENAR - panelEn,
    Math.max(KENAR, (kart.x / 100) * w - (solda ? panelEn : 0)),
  );
  const panelY = Math.min(
    h - KENAR - panelBoy,
    Math.max(KENAR, (kart.y / 100) * h - panelBoy / 2),
  );
  // Cizgi panelin IC kenarinin ortasindan cikar
  const kx = solda ? panelX + panelEn : panelX;
  const ky = panelY + panelBoy / 2;

  /* Izgara: panelden once SABIT bir yatay sap, sonra hedefe duz.
     Once "dikey farki 45 derecede kapat" diye hesapliyordum; hedef
     yakin oldugunda sap 36 piksele dusuyor ve dirsek hic gorunmuyordu.
     Sabit sap her zaman okunuyor. */
  const SAP = 64;
  const sapX = kx + (solda ? SAP : -SAP);
  const d = `M ${kx} ${ky} L ${sapX} ${ky} L ${ax} ${ay}`;
  const uzunluk = SAP + Math.hypot(ax - sapX, ay - ky);

  // --- kademeler (25 fps'e gore kare sayilari) ---
  const A = (a: number, b: number, c: number, dd: number) =>
    interpolate(f, [a, b], [c, dd], {
      easing: E, extrapolateLeft: "clamp", extrapolateRight: "clamp",
    });

  const cik = f > sure - 8
    ? interpolate(f, [sure - 8, sure], [1, 0], { extrapolateRight: "clamp" })
    : 1;

  const noktaOl = A(0, 4, 1.8, 1);
  const noktaOp = A(0, 3, 0, 1);
  const ciz = A(3, 12, 0, 1);
  const panel = A(10, 17, 0, 1);
  const degerY = A(14, 20, 100, 0);
  const altY = A(17, 23, 100, 0);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: cik }}>
      {katman !== "ust" && (
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {/* Sac cizgi. Once koyu bir alt hat ciziliyor ki acik zeminde
            de okunsun — parlama ile degil, kontrastla cozuluyor. */}
        <path d={d} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={3.5}
              strokeDasharray={uzunluk} strokeDashoffset={uzunluk * (1 - ciz)} />
        <path d={d} fill="none" stroke="rgba(255,255,255,0.82)" strokeWidth={1.5}
              strokeDasharray={uzunluk} strokeDashoffset={uzunluk * (1 - ciz)} />

        {/* Hedef halkasi: beyaz, disinda koyu hat, ortasi vurgu rengi */}
        <g transform={`translate(${ax} ${ay}) scale(${noktaOl})`}
           opacity={noktaOp}>
          <circle r={19} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth={5} />
          <circle r={19} fill="none" stroke="rgba(255,255,255,0.95)"
                  strokeWidth={2.5} />
          <circle r={4.5} fill={v} />
        </g>
      </svg>
      )}

      {/* Panel: dik acili, koyu, ustunde tek vurgu cizgisi.
          Yatay olarak cizginin geldigi kenardan acilir. */}
      {katman !== "alt" && (
      <div style={{
        position: "absolute",
        left: panelX, top: panelY, width: panelEn, height: panelBoy,
        clipPath: solda
          ? `inset(0 0 0 ${(1 - panel) * 100}%)`
          : `inset(0 ${(1 - panel) * 100}% 0 0)`,
      }}>
        <div style={{
          width: "100%", height: "100%",
          background: "rgba(9,12,16,0.82)",
          backdropFilter: "blur(8px)",
          borderTop: `2px solid ${v}`,
          boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
          padding: "16px 24px",
          boxSizing: "border-box",
          display: "flex", flexDirection: "column", justifyContent: "center",
          gap: 6,
        }}>
          {/* Her satir kendi penceresinden YUKARI siyriliyor; solma degil */}
          <div style={{ overflow: "hidden", height: alt ? 58 : 56 }}>
            <div style={{
              transform: `translateY(${degerY}%)`,
              display: "flex", alignItems: "baseline", gap: 10,
            }}>
              <span style={{
                fontFamily: "Archivo, Arial, sans-serif",
                fontVariationSettings: SIKI,
                fontVariantNumeric: "tabular-nums",
                fontSize: 54, lineHeight: "56px",
                letterSpacing: "0.01em",
                color: "rgba(255,255,255,0.98)",
              }}>{deger}</span>
              {birim && (
                <span style={{
                  fontFamily: "Archivo, Arial, sans-serif",
                  fontVariationSettings: ORTA,
                  fontSize: 24, lineHeight: "26px",
                  letterSpacing: "0.06em",
                  color: "rgba(255,255,255,0.72)",
                }}>{birim}</span>
              )}
            </div>
          </div>
          {alt && (
            <div style={{ overflow: "hidden", height: 22 }}>
              <div style={{
                transform: `translateY(${altY}%)`,
                fontFamily: "Archivo, Arial, sans-serif",
                fontVariationSettings: ALT,
                fontSize: 17, lineHeight: "22px",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.52)",
                whiteSpace: "nowrap",
              }}>{alt}</div>
            </div>
          )}
        </div>
      </div>
      )}
    </AbsoluteFill>
  );
};
