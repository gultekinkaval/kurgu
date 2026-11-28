import React from "react";
import { Sequence } from "remotion";
import { AmazonAkisBuyutec } from "./AmazonSahne";

/* Amazon akisi demosu: once yan akis, sonra capraz akis (5'er sn) */
const R = ["arkaA.png", "arkaB.png", "arkaC.png", "onplan.png", "plaka.png"];
export const AkisDemo: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={125}>
      <AmazonAkisBuyutec resimler={R} sec={2} iw={1} ih={1} nx={0.5} ny={0.5} etiket="YAN AKIŞ" alt="ÖRNEK" dur={125} />
    </Sequence>
    <Sequence from={125} durationInFrames={125}>
      <AmazonAkisBuyutec resimler={R} sec={2} iw={1} ih={1} nx={0.5} ny={0.5} etiket="ÇAPRAZ AKIŞ" alt="ÖRNEK" dur={125} capraz />
    </Sequence>
  </>
);
