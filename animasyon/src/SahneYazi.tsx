import React from "react";
import { tema } from "./tema";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SAHNE_FONTLARI, SAHNE_RENKLERI } from "./Katmanlar";

/* ==================================================================== *
 *  SAHNE YAZISI — premium_edit_kit/textpass.py'deki kilitli tarz.
 *
 *  Font, renk ve animasyon yazidan yaziya SIRAYLA doner; ayni font,
 *  ayni renk, ayni hareket pes pese gelmez. Yer de doner ve yuze
 *  binmez (kose secimi Python tarafinda, maske + yuz tespitiyle
 *  yapilir; buraya hazir gelir).
 *
 *  Zamanlama: slot basindan 0.4 sn sonra girer, slot bitmeden
 *  0.25 sn once cikar. Giris 1.3 sn, cikis 0.9 sn.
 * ==================================================================== */

export type YaziHareket =
  "daktilo" | "perde" | "kelime" | "bulanik" | "sikisma" | "kayan"
  | "yapisik";

export const YAZI_HAREKETLERI: YaziHareket[] = [
  "daktilo", "perde", "kelime", "bulanik", "sikisma", "kayan",
];

/** 8 kose adayi — textpass.py'deki cands ile ayni. */
const KOSE: Record<string, React.CSSProperties> = {
  TL: { top: 40, left: 40, textAlign: "left" },
  TC: { top: 40, left: 0, right: 0, textAlign: "center" },
  TR: { top: 40, right: 40, textAlign: "right" },
  ML: { top: "50%", left: 40, transform: "translateY(-50%)", textAlign: "left" },
  MR: { top: "50%", right: 40, transform: "translateY(-50%)", textAlign: "right" },
  BL: { bottom: 40, left: 40, textAlign: "left" },
  BC: { bottom: 40, left: 0, right: 0, textAlign: "center" },
  BR: { bottom: 40, right: 40, textAlign: "right" },
};

// Satir genisligi siniri. Kitte 1450'di ama orada yazi kadrajin tek
// basina sahibiydi; bizde sag sutunda teknik etiket, sol altta part
// basligi var. 1100 ile yazi karsi kenardaki katmana girmiyor.
const EN_COK_GENIS = 1050;
// Buyuk harflerin ortalama genisligi (punto carpani).
//
// 0.72 iken dogruydu: o zaman fontlar DISPLAY SERIF'ti (Playfair,
// DMSerif) ve genis harfliydi; "DER VERNÜNFTIGE KOMPROMISS" 0.6 ile
// kadrajin disina tasmisti. Fontlar Roboto'nun SIKISTIRILMIS
// kesimlerine gecince (wdth 75-100) harfler belirgin daraldi ve 0.72
// artik asiri tahmin: yazi sigdigi halde "sigmiyor" sanilip
// kuculuyordu. Elektrokamin part05'te bazi yazilar bu yuzden
// okunmuyordu.
const HARF_ORANI = 0.62;
const yum = (x: number) => {
  const t = Math.min(Math.max(x, 0), 1);
  return t * t * (3 - 2 * t);
};

export const SahneYazi: React.FC<{
  metin: string;
  yer?: string;
  /** Verilirse yazi bu YUZDE noktasina oturur, koseye degil. */
  nokta?: { x: number; y: number };
  /** Yazinin GOSTERDIGI sey (yuzde). Kutudan buraya ince bir cizgi
      cizilir, ucunda nokta olur: "kucuk kutu, cizgiyle geliyor". */
  hedef?: { x: number; y: number };
  fontNo?: number;
  renkNo?: number;
  hareket?: YaziHareket;
  bas: number;          // kare
  sure: number;         // kare
  sira?: number;        // drift yonu icin
}> = ({
  metin, yer = "TL", nokta, hedef, fontNo = 0, renkNo = 0,
  hareket = "float_in", bas, sure, sira = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: kadrajEn, height: kadrajBoy } = useVideoConfig();
  const t = (frame - bas) / fps;
  const d = sure / fps;
  if (t < 0 || t > d) return null;

  /* IKI KUTU TARZI, SIRAYLA (Elektrokamin'deki hali):
       cizgili — sari kalin yazi, koyu kutu, solunda sari cubuk; ince
                 sari cizgiyle bir noktaya baglanir, cizgi kutuyla
                 birlikte hareket eder
       uyari   — koyu kutu, solunda sari-siyah serit, beyaz kalin yazi
     Kullanici bir Elektrokamin karesini gosterip "yazi tarzim bu,
     cesitlendir" dedi. Bu videoda serif/el yazisi fontlari denendi,
     begenilmedi; kutu icinde Archivo dar kalin kullaniliyor. */
  /* 04'TE DORDE CIKTI: kullanici "yazilari cesitlendir" dedi. Sarı-siyah
     tercihinin icinde kalan iki tarz eklendi:
       dolu    — dolu sari kutu, siyah kalin yazi
       koseli  — koyu kutu, dort kosede sari kose cizgisi, beyaz yazi */
  const TARZLAR = ["cizgili", "uyari", "dolu", "koseli"] as const;
  const TARZ: typeof TARZLAR[number] = TARZLAR[sira % 4];
  const KUTU_FONT = { aile: "Archivo", varyasyon: "'wght' 820, 'wdth' 76",
                      agirlik: 800, punto: 112, aralik: 1.5, egik: false,
                      bicim: "buyuk" };
  const font = KUTU_FONT as unknown as typeof SAHNE_FONTLARI[number];
  void fontNo;
  const renk = SAHNE_RENKLERI[renkNo % SAHNE_RENKLERI.length];

  /* El yazisi ve italik fontlar BUYUK HARFTE okunmuyor: Dancing'in
     kapitalleri birbirine giriyor, Playfair italik tas yaziti gibi
     duruyor. Metin verisi hep BUYUK HARF geliyor (plan.json), o
     yuzden donusum burada. 'buyuk' fontlar oldugu gibi kalir. */
  const bicim = (font as { bicim?: string }).bicim ?? "buyuk";
  metin = bicim === "baslik"
    ? metin.toLowerCase().replace(/(^|[\s(.,:;!?—-])([a-zçğıöşü])/g,
                                  (_, a, b) => a + b.toUpperCase())
    : metin;
  const harfler = Array.from(metin);

  // Satir sigmazsa puntoyu kucult (kitteki getfont dongusunun karsiligi)
  const kabaGenislik = harfler.length * font.punto * HARF_ORANI;
  const olcek = Math.min(1, EN_COK_GENIS / Math.max(1, kabaGenislik));
  // Kutulu tarzda yazi daha kucuk: kutu zemini zaten dikkat cekiyor,
  // buyuk punto kadraji kapatiyordu.
  /* HEDEF PUNTO dogrudan verilir, font.punto'ya carpan uygulanmaz.
     Carpanla ugrasirken taban hep 104-126 oldugu icin kisa yazilar
     69 px'te kaliyordu ve "neden kuculmuyor" sorusu dogdu.
     Referans karedeki "alle 36 Sekunden" 1920 genislikte ~50 px.
     Satir sigmazsa ayrica kuculur, 30'un altina inmez. */
  // 50 -> 56: bir tik buyuk. Sikistirilmis grotesk ayni puntoda
  // serif'ten dar gorunuyor, 50 artik kucuk kaliyordu. Taban da
  // 30'dan 40'a cekildi: 30 punto 1080p'de okunmuyor.
  // 56 -> 72. Kullanici part05'i izleyip "en alttaki sari yazi kucuk,
// az buyut" dedi. Yazilar artik 2-3 kelime oldugu icin buyuk punto
// satiri tasirmiyor; asagidaki tasma korumasi zaten 40'a kadar
// kuculterek yakaliyor.
const HEDEF_PUNTO = 80;
  const punto = Math.max(48, Math.min(HEDEF_PUNTO, HEDEF_PUNTO * olcek));

  const girisSure = 1.3;
  const cikisSure = 0.9;
  const pin = yum(t / girisSure);
  const pout = t > d - cikisSure ? yum((t - (d - cikisSure)) / cikisSure) : 0;
  const nabiz = 0.8 + 0.2 * Math.sin(t * 1.8);

  /* YAZI ARTIK HAREKET EDIYOR.
   *
   * Burada `SABIT_YAZI = true` diye bir anahtar vardi ve butun yazi
   * animasyonlarini sonduruyordu: yazi beliriyor, 4-5 saniye kipirdamadan
   * duruyor, kayboluyordu. Hareketi resme ve teknik oka birakmak icin
   * boyle yapilmisti. 03'te ok kalkinca ekranda hicbir sey hareket
   * etmez oldu; kullanici "yazilara animasyon ver, daktilo olabilir,
   * ayni sekilde ciksin" dedi. Anahtar kaldirildi.
   *
   * ALTI BICIM — her biri GIRDIGI GIBI CIKAR (simetrik):
   *   daktilo  harf harf yazilir, harf harf silinir
   *   perde    soldan acilan maske, sagdan kapanir
   *   kelime   kelimeler sirayla duser, sirayla kalkar
   *   bulanik  bulaniktan nete, netten bulaniga
   *   sikisma  harf araligi genisten toplanir, acilarak dagilir
   *   kayan    yandan kayarak girer, ayni yona kayarak cikar
   */
  let dx = 0;
  let dy = 0;
  let gorunurluk = pin * (1 - pout);
  let harfSayisi = harfler.length;
  let harfKaydir: number[] | null = null;
  let harfSolma: number[] | null = null;
  let donus = 0;
  let bulanik = 0;
  let ekAralik = 0;
  let perde: string | undefined;
  let parilti = -1;          // 0..1 arasi: sagdan sola parlama ilerlemesi
  const tabanAci = 0;

  // Harfin kacinci kelimede oldugu — "kelime" bicimi icin
  const kelimeNo: number[] = [];
  let kn = 0;
  for (const h of harfler) {
    kelimeNo.push(kn);
    if (h === " ") kn += 1;
  }
  const kelimeAdet = kn + 1;

  if (hareket === "yapisik") {
    /* Kullanicinin tarifi, birebir: "yazi resimle gelsin ama
       durmasin, resmin asagisina kaysin, sagdan sola parlasin."
       - Resimle gelir: planin donusumunu tasiyor, ilk kareden gorunur.
       - Durmaz: plan boyunca yavasca asagi kayar (dogrusal, ivmesiz;
         ivme olunca "dustu" gibi duruyor).
       - Parlar: itme bittikten sonra bir kez, sagdan sola, 1,3 sn.
       Ilk denemede yazi kipirdamadan geliyordu ("duz, gozume kotu
       geldi"); ikincisinde soldan aciliyordu, o da istenen degildi. */
    /* DUZELTME (kullanici): "resim dursun, YAZI SONRA asagi kaysin".
       Ilk halinde yazi resim daha kayarken asagi inmeye basliyordu:
       resim yukari giderken yazi asagi gidince iki hareket carpisti.
       Simdi itme boyunca yazi resme yapisik ve hareketsiz; resim
       DURDUKTAN sonra (2,6 sn = Video.tsx YAPISIK_SURE) asagi kayar.
       Henuz ornekle dogrulanmadi. */
    const itme = 2.6;
    dy = t < itme ? 0 : ((t - itme) / Math.max(d - itme, 0.1)) * 150;
    const pb = itme, ps = 1.3;
    if (t >= pb && t <= pb + ps) parilti = (t - pb) / ps;
    gorunurluk = 1;
  } else if (hareket === "daktilo") {
    const giren = Math.floor(t / 0.055) + 1;
    const cikan = pout > 0
      ? Math.ceil(harfler.length * (1 - yum(pout))) : harfler.length;
    harfSayisi = Math.max(0, Math.min(harfler.length, giren, cikan));
    gorunurluk = 1;                       // gizleme harf sayisindan
  } else if (hareket === "perde") {
    const sol = Math.max(0, Math.round((1 - pin) * 102));
    const sag = Math.max(0, Math.round(pout * 102));
    perde = `inset(-25% ${sag}% -25% ${sol}%)`;
    gorunurluk = 1;
  } else if (hareket === "kelime") {
    harfSolma = harfler.map((_, i) => {
      const gec = kelimeNo[i] * 0.16;
      const a = yum(Math.min(1, Math.max(0, (t - gec) / 0.45)));
      const cikGec = (kelimeAdet - 1 - kelimeNo[i]) * 0.12;
      const b = pout > 0
        ? yum(Math.min(1, Math.max(0, (t - (d - cikisSure) - cikGec) / 0.4)))
        : 0;
      return a * (1 - b);
    });
    harfKaydir = harfler.map((_, i) => {
      const gec = kelimeNo[i] * 0.16;
      const a = yum(Math.min(1, Math.max(0, (t - gec) / 0.45)));
      return (1 - a) * -26;
    });
    gorunurluk = 1;
  } else if (hareket === "bulanik") {
    bulanik = (1 - pin) * 18 + pout * 18;
    dy = (1 - pin) * 14;
  } else if (hareket === "sikisma") {
    ekAralik = (1 - pin) * 30 + pout * 30;
  } else {
    // "kayan" ve bilinmeyen her sey
    const yon = sira % 2 ? -1 : 1;
    dx = yon * (1 - pin) * 160 + yon * pout * 160;
  }

  /* KUTULU TARZ
     Referans videolarda "akilli" duran bicim bu: koyu yari saydam
     kutu, solunda renkli cubuk, icinde BUYUK HARF yazi. Isiltili
     serif tek basina suslu duruyor ama bilgi gibi okunmuyor.
     Renk sirayla sari ve buz mavisi arasinda doner. */
  const kutuRenk = tema().vurgu;       // sari; cizgi de bu renk
  const kutuYazi = TARZ === "cizgili" ? "#ffffff"
    : TARZ === "dolu" ? (tema().ad === "samsung" ? "#ffffff" : "rgba(14,14,14,0.98)")
    : TARZ === "koseli" && tema().ad === "samsung" ? (tema().koyu ?? "rgb(20,40,160)") : "#ffffff";
  /* SAMSUNG (2026-12-01, kullanici "karisik"): dolu kutu = Samsung koyu mavisi zemin + beyaz yazi;
     koseli kutu = tersi, isiltili beyaz zemin + Samsung mavisi yazi; digerleri koyu kutu + beyaz yazi. */
  const samsung = tema().ad === "samsung";

  /* Bu videoda KAPALI. Part 1 isiltili serif tarziyla render edildi ve
     kabul edildi; final kutulu olsaydi ayni video icinde iki ayri tarz
     olurdu. Yazi bicimi bu video bittikten sonra bastan ele alinacak;
     o zaman bu anahtar acilir. */
  /* Kutulu tarz ACIK: mavi isiltili serif kalkti. Kutu buyurken
     adamin kafasini kapattigi icin punto KUCULTULUR (0.72) ve kutu
     koseye oturur — cizginin ucuna degil. */
  /* Hepsi kutulu olunca da tekduze: kimi kutuda, kimi referanstaki
     gibi kutusuz, cizgisiyle gelir. Sirayla doner. */
  const KUTULU = true;

  /* Kutulu olanlar IKI SIRA olabilir: metinde " · " ya da ", "
     varsa oradan bolunur, ustte kalin baslik altta ince satir. */
  const ayrac = metin.includes(" · ") ? " · " : (metin.includes(", ") ? ", " : null);
  const satirlar = ayrac ? metin.split(ayrac) : [metin];
  const ikiSira = KUTULU && satirlar.length > 1;

  /* Isaret eden cizginin ucuna oturtma. Kart kadrajin genis tarafina
     acilir; dar tarafa acilirsa yazi disari tasar. */
  const kartYeri: React.CSSProperties | null = nokta
    ? (nokta.x < 50
      ? { left: `${nokta.x}%`, top: `${nokta.y}%`, transform: "translateY(-50%)", textAlign: "left" }
      : { right: `${100 - nokta.x}%`, top: `${nokta.y}%`, transform: "translateY(-50%)", textAlign: "right" })
    : null;

  /* KUTUSUZ YAZININ OKUNURLUGU
     Burada eskiden RENKLI ISILTI vardi (hale rengiyle uc kat glow).
     Iki sorunu vardi: kullanici o isiltili mavi yaziyi kaldirtmisti,
     ve isilti acik zeminde okunurluk SAGLAMIYOR — Elektrokamin
     part05'te "METALL UND SICHERHEITSGLAS" alevin uzerinde soluk
     lavanta olarak kayboldu.
     Yerine SERT KOYU KONTUR: her yonde bir piksellik koyu kaydirma
     + altinda yumusak golge. Kontrast ile cozuluyor, parlama ile
     degil — teknik cagri kartlarindaki kuralin aynisi. */
  /* Kontur + GENIS KOYU HALE. Yalniz ince kontur koyu sahnede
     yetiyordu ama part04 AYDINLIK: beyaz somine, beyaz duvar.
     Orada beyaz yazi zemine karisiyordu. Genis ve yumusak koyu hale
     yaziyi her zeminde ayiriyor; kutu gibi gorunmuyor, cunku kenari
     yok — sadece arkasi koyuluyor. */
  const isima = [
    "1px 1px 0 rgba(0,0,0,0.95)", "-1px 1px 0 rgba(0,0,0,0.95)",
    "1px -1px 0 rgba(0,0,0,0.95)", "-1px -1px 0 rgba(0,0,0,0.95)",
    "2px 2px 0 rgba(0,0,0,0.8)", "-2px 2px 0 rgba(0,0,0,0.8)",
    "0 0 10px rgba(0,0,0,0.95)",
    "0 0 22px rgba(0,0,0,0.9)",
    "0 0 40px rgba(0,0,0,0.75)",
    "0 6px 16px rgba(0,0,0,0.85)",
  ].join(", ");

  /* Kutudan hedefe cizgi. Kutunun yeri CSS koselerinden geldigi icin
     cizginin baslangici o kosenin yaklasik tutamak noktasidir. */
  const TUTAMAK: Record<string, { x: number; y: number }> = {
    TL: { x: 16, y: 16 }, TC: { x: 50, y: 14 }, TR: { x: 84, y: 16 },
    ML: { x: 16, y: 50 }, MR: { x: 84, y: 50 },
    BL: { x: 16, y: 84 }, BC: { x: 50, y: 86 }, BR: { x: 84, y: 84 },
  };
  const tut = TUTAMAK[yer] ?? TUTAMAK.TL;
  const cizgiCiz = yum(Math.min(1, t / 0.9));

  /* Hedef kutunun DIBINDEYSE cizgi cizilmez. Vurgunun noktasi
     yazinin oturdugu koseye yakin dustugunde cizgi harflerin
     uzerinden geciyor ve yaziyi cizik gibi gosteriyordu
     (part05 1. plan: kutu solda, hedef %30,%44 — tam yazinin
     ustunden). Uzaktaysa cizgi anlamli, yakindaysa gurultu. */
  /* Nokta kutunun dibine dustuyse cizgiyi silmek yerine AYNI YONDE
     uzatiyoruz: Elektrokamin'de her cizgili kutunun bir cizgisi
     vardi, kullanici "cizgiyle geliyor" diye bu tarzi istedi. Yon
     hic yoksa ozneye dogru (kadraj ortasi) gider. */
  if (hedef) {
    let vx = hedef.x - tut.x, vy = hedef.y - tut.y;
    const boy0 = Math.hypot(vx, vy * 0.56);
    if (boy0 < 26) {
      if (boy0 < 0.5) { vx = 50 - tut.x; vy = 42 - tut.y; }
      const k = 26 / Math.max(0.5, Math.hypot(vx, vy * 0.56));
      hedef = { x: Math.min(92, Math.max(8, tut.x + vx * k)),
                y: Math.min(86, Math.max(10, tut.y + vy * k)) };
    }
  }
  const uzaklik = hedef
    ? Math.hypot(hedef.x - tut.x, (hedef.y - tut.y) * 0.56)
    : 0;
  const cizgiVar = TARZ === "cizgili" && !!hedef && uzaklik > 18;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {cizgiVar && hedef ? (
        <svg width={kadrajEn} height={kadrajBoy}
             style={{ position: "absolute", inset: 0,
                      opacity: Math.max(0, gorunurluk) }}>
          <g style={{ filter: `drop-shadow(0 0 10px ${kutuRenk})` }}>
            <line
              x1={(tut.x / 100) * kadrajEn + dx} y1={(tut.y / 100) * kadrajBoy + dy}
              x2={(tut.x + (hedef.x - tut.x) * cizgiCiz) / 100 * kadrajEn}
              y2={(tut.y + (hedef.y - tut.y) * cizgiCiz) / 100 * kadrajBoy}
              stroke={kutuRenk} strokeWidth={3} strokeLinecap="round" />
            <circle cx={(hedef.x / 100) * kadrajEn}
                    cy={(hedef.y / 100) * kadrajBoy}
                    r={9 * cizgiCiz} fill="none"
                    stroke={kutuRenk} strokeWidth={3} />
          </g>
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          ...(kartYeri ?? KOSE[yer] ?? KOSE.TL),
          // Kutu harflerle birlikte soner: daktilo/perde/kelime cikisinda
          // harfler gidip kutu tam kaliyordu; dolu sari kutuda bos serit
          // olarak goruluyordu (04 part05 "KEINE GARANTIE").
          opacity: Math.max(0, gorunurluk) * (KUTULU ? 1 - pout : 1),
          // Her yandan 70 px bosluk: yazi_yeri.py'deki PAY ile ayni.
          // Ikisi ayni olmazsa Python yaziyi bos sandigi yere koyar
          // ama yazi gercekte katmanin uzerine biner.
          padding: kartYeri ? 0 : 70,
          maxWidth: kartYeri
            ? (nokta!.x < 50 ? `${98 - nokta!.x}%` : `${nokta!.x - 2}%`)
            : undefined,
        }}
      >
        <div
          style={{
            display: ikiSira ? "inline-block" : "inline-flex",
            whiteSpace: "pre",
            transform: `translate(${dx}px, ${dy}px) rotate(${tabanAci + donus}deg)`,
            transformOrigin: "center",
            fontFamily: font.aile,
            fontWeight: font.agirlik,
            // Roboto DEGISKEN font: cesitlilik agirlik ve genislik
            // ekseninden geliyor, ayri yazi tipinden degil.
            fontVariationSettings: (font as { varyasyon?: string }).varyasyon,
            fontStyle: font.egik ? "italic" : "normal",
            fontSize: punto,
            letterSpacing: `${font.aralik + ekAralik}px`,
            filter: bulanik > 0.2 ? `blur(${bulanik.toFixed(1)}px)` : undefined,
            clipPath: perde,
            color: KUTULU ? kutuYazi : renk.yazi,
            // parilti harf harf veriliyor, asagida (span rengi).
            // PARLAK (2026-11-24): saf renk + hale, kullanicinin alt yazisi gibi
            textShadow: KUTULU ? (TARZ === "dolu" || (samsung && TARZ === "koseli") ? "none"
              : `0 0 1px rgba(0,0,0,0.95), 0 1px 3px rgba(0,0,0,0.9), 0 0 6px rgba(${tema().bantIsilti},0.75), 0 0 14px rgba(${tema().bantIsilti},0.35)`) : isima,
            lineHeight: 1.08,
            // kutu: koyu zemin + solda renkli cubuk
            ...(KUTULU ? {
              background: "rgba(8,12,18,0.80)",
              // Kutu bicimi de cesitlensin: hep ayni sol cubuk
              // sikici oluyor. Uc bicim sirayla doner.
              ...(TARZ === "cizgili"
                ? { borderLeft: `6px solid ${kutuRenk}`,
                    padding: `${Math.round(punto * 0.17)}px ${Math.round(punto * 0.3)}px` }
                : TARZ === "dolu"
                ? { background: samsung ? (tema().koyu ?? kutuRenk) : kutuRenk,
                    ...(samsung ? { borderLeft: `6px solid ${kutuRenk}` } : {}),
                    padding: `${Math.round(punto * 0.15)}px ${Math.round(punto * 0.32)}px` }
                : TARZ === "koseli"
                ? (() => {
                    const L = Math.round(punto * 0.34), K = 5, c = kutuRenk;
                    const g = (x: string, y: string, w: string, h: string) =>
                      `linear-gradient(${c},${c}) ${x} ${y} / ${w} ${h} no-repeat`;
                    return {
                      background: [
                        g("left", "top", `${L}px`, `${K}px`), g("left", "top", `${K}px`, `${L}px`),
                        g("right", "top", `${L}px`, `${K}px`), g("right", "top", `${K}px`, `${L}px`),
                        g("left", "bottom", `${L}px`, `${K}px`), g("left", "bottom", `${K}px`, `${L}px`),
                        g("right", "bottom", `${L}px`, `${K}px`), g("right", "bottom", `${K}px`, `${L}px`),
                        samsung ? "rgba(250,252,255,0.95)" : "rgba(10,12,16,0.86)",
                      ].join(", "),
                      ...(samsung ? { boxShadow: `0 0 ${Math.round(punto * 0.35)}px rgba(${tema().parilti},0.55)` } : {}),
                      padding: `${Math.round(punto * 0.2)}px ${Math.round(punto * 0.36)}px`,
                    };
                  })()
                : (() => {
                    // solda sari-siyah uyari seridi, sonra yazi
                    const sw = Math.round(punto * 0.78);
                    return {
                      background:
                        `repeating-linear-gradient(135deg, ${tema().ad === "vital" ? "rgb(60,235,150)" : tema().ad === "samsung" ? "rgb(33,137,255)" : tema().ad === "pfote" ? "rgb(242,140,40)" : "rgb(245,196,0)"} 0 ${Math.round(sw * 0.22)}px, ` +
                        `rgb(14,14,14) ${Math.round(sw * 0.22)}px ${Math.round(sw * 0.44)}px) ` +
                        `left center / ${sw}px 100% no-repeat, rgba(10,12,16,0.88)`,
                      padding: `${Math.round(punto * 0.17)}px ${Math.round(punto * 0.34)}px ` +
                               `${Math.round(punto * 0.17)}px ${sw + Math.round(punto * 0.3)}px`,
                    };
                  })()),
              boxShadow: `0 ${Math.round(punto * 0.08)}px ${Math.round(punto * 0.22)}px rgba(0,0,0,0.45)`,
              backdropFilter: "blur(3px)",
            } : {}),
          }}
        >
          {ikiSira ? (
            <>
              <div>{satirlar[0]}</div>
              <div style={{
                fontSize: Math.round(punto * 0.62),
                letterSpacing: `${font.aralik * 0.8}px`,
                opacity: 0.72, marginTop: Math.round(punto * 0.06),
              }}>{satirlar.slice(1).join(ayrac ?? " ")}</div>
            </>
          ) : harfler.slice(0, harfSayisi).map((h, i) => (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform: harfKaydir ? `translateY(${harfKaydir[i]}px)` : undefined,
                opacity: harfSolma ? Math.max(0, Math.min(1, harfSolma[i])) : 1,
                /* PARILTI — harf harf, sagdan sola gecen isik.
                   Once background-clip:text denendi: harfler ayri
                   katman (inline-block + transform) oldugu icin arka
                   plan onlara kirpilmadi, dolgu saydam kaldi ve koyu
                   golge gorundu — yazi parlayacagina KARARDI. */
                ...(parilti >= 0 ? (() => {
                  const n = Math.max(1, harfler.length - 1);
                  const on = 1 - parilti;               // 1 -> 0: sagdan sola
                  const b = Math.max(0, 1 - Math.abs(i / n - on) / 0.2);
                  if (b <= 0) return {};
                  // Yazinin o anki rengi: kutuda kutuYazi (sari ya da
                  // beyaz). Eskiden hep altin baz aliniyordu; beyaz
                  // yazi parlarken sariya donuyordu.
                  const taban = KUTULU ? kutuYazi : renk.yazi;
                  const m = (taban.match(/\d+/g) || ["255","196","74"]).map(Number);
                  const k = b * 0.85;
                  const r = Math.round(m[0] + (255 - m[0]) * k);
                  const gg = Math.round(m[1] + (250 - m[1]) * k);
                  const bl = Math.round(m[2] + (232 - m[2]) * k);
                  return {
                    color: `rgb(${r},${gg},${bl})`,
                    textShadow: `0 0 ${Math.round(18 * b)}px rgba(${tema().parilti},${(0.9 * b).toFixed(2)})`,
                  };
                })() : {}),
              }}
            >
              {h}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
