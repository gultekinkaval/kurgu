import React from "react";
import { Composition } from "remotion";
import { Animasyon } from "./Animasyon";
import { Derinlik } from "./Derinlik";
import { Dizi } from "./Dizi";
import { Intro } from "./Intro";
import { TechIntro } from "./TechIntro";
import { PfoteIntro } from "./PfoteIntro";
import { Kahraman } from "./Kahraman";
import { IsikYazi } from "./IsikYazi";
import { IsikSerit } from "./IsikSerit";
import { VurguDeneme } from "./VurguDeneme";
import { AnlatimDeneme } from "./AnlatimDeneme";
import { AboneDeneme } from "./AboneDeneme";
import { KatmanDeneme } from "./KatmanDeneme";
import { KilitDeneme } from "./KilitDeneme";
import { ArkaDeneme } from "./ArkaDeneme";
import { CagriDeneme } from "./CagriDeneme";
import { Video, PlanDosyasi } from "./Video";
import { UrunSahne } from "./UrunSahne";
import { RohrStilDeneme } from "./RohrStil";
import { PulsoxDeneme } from "./Pulsox";
import { StarthilfeDeneme } from "./Starthilfe";
import { SteckdoseDeneme } from "./Steckdose";
import { BadDeneme } from "./Bad";
import { BlutdruckDeneme } from "./Blutdruck";
import { GasDeneme } from "./Gas";
import { LadeDeneme } from "./Lade";
import { WaageDeneme } from "./Waage";
import { StreuDeneme } from "./Streu";
import { FeuchtDeneme } from "./Feucht";
import { WatchDeneme } from "./Watch";
import { Oda3DDeneme } from "./Oda3D";
import { InhalatorDeneme } from "./Inhalator";
import { BudsDeneme } from "./Buds";
import { GorunumDeneme } from "./Gorunum";
import { Steckdose3D } from "./Steckdose3D";
import { Sahne3BDeneme, EvIci3B } from "./Sahne3B";
import { UrunCanliDeneme, UrunCanliModlar } from "./UrunCanli";
import { CanliDemo } from "./CanliDemo";
import { YenilikDemo } from "./Yenilik";
import { BelgeselDemo } from "./Belgesel";
import { BelgeselDemo2 } from "./Belgesel2";
import { Demo09 } from "./Demo09";
import { Demo09b } from "./Demo09b";
import { AkisDemo } from "./AkisDemo";
import { staticFile, delayRender, continueRender } from "remotion";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="AkisDemo" component={AkisDemo} durationInFrames={250} fps={25} width={1920} height={1080} />
      <Composition id="Demo09b" component={Demo09b} durationInFrames={935} fps={25} width={1920} height={1080} />
      <Composition id="Demo09" component={Demo09} durationInFrames={810} fps={25} width={1920} height={1080} />
      <Composition id="BelgeselDemo2" component={BelgeselDemo2} durationInFrames={770} fps={25} width={1920} height={1080} />
      <Composition id="BelgeselDemo" component={BelgeselDemo} durationInFrames={980} fps={25} width={1920} height={1080} />
      <Composition id="YenilikDemo" component={YenilikDemo} durationInFrames={835} fps={25} width={1920} height={1080} />
      <Composition id="CanliDemo" component={CanliDemo} durationInFrames={500} fps={25} width={1920} height={1080} />
      <Composition id="UrunCanliModlar" component={UrunCanliModlar} durationInFrames={600} fps={25} width={1920} height={1080} />
      <Composition id="UrunCanliDeneme" component={UrunCanliDeneme} durationInFrames={250} fps={25} width={1920} height={1080} />
      <Composition id="EvIci3B" component={EvIci3B} durationInFrames={250} fps={25} width={1920} height={1080} />
      <Composition id="Sahne3BDeneme" component={Sahne3BDeneme} durationInFrames={500} fps={25} width={1920} height={1080} />
      <Composition id="Steckdose3D" component={Steckdose3D} durationInFrames={250} fps={25} width={1920} height={1080} />
      <Composition id="Oda3DDeneme" component={Oda3DDeneme} durationInFrames={250} fps={25} width={1920} height={1080} />
      <Composition id="BadDeneme" component={BadDeneme} durationInFrames={770} fps={25} width={1920} height={1080} />
      <Composition id="BlutdruckDeneme" component={BlutdruckDeneme} durationInFrames={2125} fps={25} width={1920} height={1080} />
      <Composition id="WatchDeneme" component={WatchDeneme} durationInFrames={2220} fps={25} width={1920} height={1080} />
      <Composition id="GasDeneme" component={GasDeneme} durationInFrames={1750} fps={25} width={1920} height={1080} />
      <Composition id="LadeDeneme" component={LadeDeneme} durationInFrames={1750} fps={25} width={1920} height={1080} />
      <Composition id="WaageDeneme" component={WaageDeneme} durationInFrames={1250} fps={25} width={1920} height={1080} />
      <Composition id="StreuDeneme" component={StreuDeneme} durationInFrames={1750} fps={25} width={1920} height={1080} />
      <Composition id="FeuchtDeneme" component={FeuchtDeneme} durationInFrames={1750} fps={25} width={1920} height={1080} />
      <Composition id="SteckdoseDeneme" component={SteckdoseDeneme} durationInFrames={600} fps={25} width={1920} height={1080} />
      <Composition id="GorunumDeneme" component={GorunumDeneme} durationInFrames={375} fps={25} width={1920} height={1080} defaultProps={{ varyant: 1 }} />
      <Composition id="BudsDeneme" component={BudsDeneme} durationInFrames={3120} fps={25} width={1920} height={1080} />
      <Composition id="InhalatorDeneme" component={InhalatorDeneme} durationInFrames={660} fps={25} width={1920} height={1080} />
      <Composition id="StarthilfeDeneme" component={StarthilfeDeneme} durationInFrames={1750} fps={25} width={1920} height={1080}
        defaultProps={{ arka: "deneme08_arka.jpg" }} />
      <Composition id="PulsoxDeneme" component={PulsoxDeneme} durationInFrames={1440} fps={25} width={1920} height={1080} />
      <Composition id="RohrStilDeneme" component={RohrStilDeneme} durationInFrames={450} fps={25} width={1920} height={1080}
        defaultProps={{ arka: "urunsahne/stil_arka.png" }} />
      <Composition id="UrunSahneDeneme" component={UrunSahne} durationInFrames={125} fps={25} width={1920} height={1080}
        defaultProps={{ urun: "urunsahne/part03.png", arka: "urunsahne/arka_deneme.jpg", yon: 1, boy: 0.55, x: 50 }} />
      <Composition
        id="Video"
        component={Video}
        durationInFrames={1000}
        fps={25}
        width={1920}
        height={1080}
        defaultProps={{ plan: null as unknown as PlanDosyasi, kaydir: 0 }}
        calculateMetadata={async ({ props }) => {
          const r = await fetch(staticFile("plan.json"));
          const plan = (await r.json()) as PlanDosyasi;
          return {
            props: { ...props, plan },
            durationInFrames: Math.max(
              1,
              Math.round(plan.video.sure * plan.video.fps),
            ),
            fps: plan.video.fps,
            width: plan.video.en,
            height: plan.video.boy,
          };
        }}
      />
      <Composition
        id="AnlatimDeneme"
        component={AnlatimDeneme}
        durationInFrames={475}
        fps={25}
        width={1920}
        height={1080}
      />
      <Composition
        id="KatmanDeneme"
        component={KatmanDeneme}
        durationInFrames={3100}
        fps={100}
        width={1920}
        height={1080}
      />
      <Composition
        id="AboneDeneme"
        component={AboneDeneme}
        durationInFrames={900}
        fps={100}
        width={1920}
        height={1080}
      />
      {/* Yeni teknik cagri; videoda kullanilmaz. */}
      <Composition
        id="CagriDeneme"
        component={CagriDeneme}
        durationInFrames={100}
        fps={25}
        width={1920}
        height={1080}
      />
      {/* Ozne katmanini gostermek icin; videoda kullanilmaz. */}
      <Composition
        id="ArkaDeneme"
        component={ArkaDeneme}
        durationInFrames={100}
        fps={25}
        width={1920}
        height={1080}
        defaultProps={{ onKatman: true }}
      />
      {/* Kamera kilidini gostermek icin; videoda kullanilmaz. */}
      <Composition
        id="KilitDeneme"
        component={KilitDeneme}
        durationInFrames={100}
        fps={25}
        width={1920}
        height={1080}
      />
      <Composition
        id="VurguDeneme"
        component={VurguDeneme}
        durationInFrames={800}
        fps={100}
        width={1920}
        height={1080}
      />
      <Composition
        id="IsikSerit"
        component={IsikSerit}
        durationInFrames={550}
        fps={100}
        width={1920}
        height={1080}
        defaultProps={{
          arka: "arkaA.png",
          on: "onplan.png",
          baslik: "Neunundsiebzig Komma fünf",
          kaynak: { x: 45, y: 62 },
          k1: { x: 30, y: 38 },
          k2: { x: 72, y: 46 },
          bitis: { x: 99, y: 6 },
          yaziBasi: 0.3,
          yaziBoyu: 86,
          derinlik: 1.0,
        }}
      />
      <Composition
        id="IsikYazi"
        component={IsikYazi}
        durationInFrames={500}
        fps={100}
        width={1920}
        height={1080}
        defaultProps={{
          arka: "arkaA.png",
          on: "onplan.png",
          baslik: "WENIGER BÜCKEN",
          kaynak: { x: 46, y: 58 },
          hedef: { x: 30, y: 20 },
          renk: "rgba(190,240,255,0.92)",
          kaynakRenk: "rgba(255,190,110,0.55)",
          derinlik: 1.0,
        }}
      />
      <Composition id="Kahraman" component={Kahraman} durationInFrames={500} fps={25} width={1920} height={1080} defaultProps={{ ses: true }} />
      <Composition id="PfoteIntro" component={PfoteIntro} durationInFrames={100} fps={25} width={1920} height={1080} defaultProps={{ slogan: "EHRLICH VERGLICHEN · FÜR DEIN TIER", ses: true }} />
      <Composition id="TechIntro" component={TechIntro} durationInFrames={100} fps={25} width={1920} height={1080} defaultProps={{ slogan: "TESTED · COMPARED · RANKED", ses: true }} />
      <Composition
        id="Intro"
        component={Intro}
        durationInFrames={99}
        fps={25}
        width={1920}
        height={1080}
        defaultProps={{ slogan: "DATEN STATT WERBUNG" }}
      />
      <Composition
        id="Dizi"
        component={Dizi}
        durationInFrames={1700}
        fps={100}
        width={1920}
        height={1080}
      />
      <Composition
        id="Derinlik"
        component={Derinlik}
        durationInFrames={800}
        fps={100}
        width={1920}
        height={1080}
        defaultProps={{ baslik: "WENIGER BÜCKEN" }}
      />
      <Composition
        id="Animasyon"
        component={Animasyon}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ baslik: "Kurgu araclari hazir" }}
      />
    </>
  );
};
