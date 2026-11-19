import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useVideoConfig } from "remotion";
import {
  ANLATIM_RENK,
  EtiketKart,
  KarsilastirmaCubugu,
  NumaraliListe,
  ParcaVurgu,
  Sayac,
} from "./Anlatim";

/* Anlatan katmanin denemesi: gercek bir plan uzerinde bes parca da
   sirayla calisir. Arka plan part01'in motor klibi (p10). */
export const AnlatimDeneme: React.FC = () => {
  const { fps } = useVideoConfig();
  const S = (sn: number) => Math.round(sn * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05080c" }}>
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile("efekt/part01/p10.mp4")}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* 1-2. parcayi boya + etiket kartini bagla */}
      <ParcaVurgu
        merkez={{ x: 47, y: 60 }} yaricap={{ x: 16, y: 22 }}
        renk={ANLATIM_RENK.konu} bas={S(0.4)} sure={S(5.2)}
      />
      <EtiketKart
        hedef={{ x: 47, y: 60 }} kart={{ x: 24, y: 24 }}
        baslik="ELEKTROMOTOR" alt="230 V · EINPHASIG"
        renk={ANLATIM_RENK.konu} bas={S(0.6)} sure={S(5.0)}
      />

      {/* 3. sayac */}
      <Sayac
        yer={{ x: 74, y: 22 }} hedef={2200} birim="WATT"
        renk={ANLATIM_RENK.cok} bas={S(2.2)} sure={S(3.6)}
      />

      {/* 4. karsilastirma cubugu */}
      <KarsilastirmaCubugu
        satirlar={[
          { ad: "SCHEPPACH HL460", deger: 4, etiket: "4 t", renk: ANLATIM_RENK.az },
          { ad: "AL-KO LSH", deger: 5, etiket: "5 t", renk: ANLATIM_RENK.notr },
          { ad: "SCHEPPACH HL760L", deger: 7, etiket: "7 t", renk: ANLATIM_RENK.onay },
          { ad: "GÜDE GHS 500", deger: 8, etiket: "8 t", renk: ANLATIM_RENK.cok },
          { ad: "TEXAS 820V", deger: 8, etiket: "8 t", renk: ANLATIM_RENK.cok },
        ]}
        enBuyuk={8}
        sol={34} ust={30} genislik={44}
        bas={S(6.2)} sure={S(6.4)}
      />

      {/* 5. numarali liste */}
      <NumaraliListe
        ogeler={[
          { hedef: { x: 47, y: 60 }, kart: { x: 26, y: 26 }, metin: "MOTOR" },
          { hedef: { x: 72, y: 72 }, kart: { x: 74, y: 40 }, metin: "SCHALTER" },
          { hedef: { x: 30, y: 78 }, kart: { x: 24, y: 86 }, metin: "RAHMEN" },
        ]}
        renk={ANLATIM_RENK.az}
        bas={S(13.2)} sure={S(5.4)}
      />
    </AbsoluteFill>
  );
};
