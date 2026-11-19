/** Teknik cagri ailesinin gosterimi — videoda kullanilmaz.
 *  hangi = 0 cagri · 1 kota · 2 cubuk · 3 detay */
import React from "react";
import {
  AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame,
} from "remotion";
import { FontTanimi } from "./Katmanlar";
import { TeknikCagri } from "./Cagri";
import { DetayKutusu, OlcuKotasi, VeriCubugu } from "./Cagri2";
import { kilit } from "./KameraKilit";

const KAYNAK = "deneme/arka_taban.mp4";

export const CagriDeneme: React.FC<{ hangi?: number }> = ({ hangi = 0 }) => {
  const frame = useCurrentFrame();
  const a = kilit({ x: 26, y: 42 }, "yanlamasina", frame, 100);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FontTanimi />
      <OffthreadVideo src={staticFile(KAYNAK)} muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }} />

      {hangi === 0 && (
        <TeknikCagri hedef={a} kart={{ x: 12, y: 20 }}
          deger="2000" birim="WATT" alt="HEIZLEISTUNG"
          renk="amber" bas={0} sure={95} />
      )}
      {hangi === 1 && (
        <OlcuKotasi a={{ x: 42.5, y: 20 }} b={{ x: 61.6, y: 20 }}
          deger="53" birim="CM" renk="cam" ofset={-70} bas={0} sure={95} />
      )}
      {hangi === 2 && (
        <VeriCubugu yer={{ x: 9, y: 76 }} en={620} oran={0.78}
          deger={2000} birim="WATT" alt="HEIZLEISTUNG"
          renk="amber" bas={0} sure={95} />
      )}
      {hangi === 3 && (
        <DetayKutusu hedef={{ x: 52, y: 39 }} kutu={{ x: 6, y: 14 }}
          kaynak={KAYNAK} olcek={2.8} en={470} boy={310}
          baslik="BEDIENFELD" renk="amber" bas={0} sure={95} />
      )}
    </AbsoluteFill>
  );
};
