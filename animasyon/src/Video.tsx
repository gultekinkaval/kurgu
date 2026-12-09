import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AltBant, FontTanimi, PartBasligi, TeknikEtiket } from "./Katmanlar";
import { SahneYazi, YaziHareket } from "./SahneYazi";
import { AboneOl } from "./AboneOl";
import { dilAyarla, sayiOku } from "./dil";
import { temaAyarla } from "./tema";
import { heizAnimasyon } from "./Heiz";
import { vitalAnimasyon } from "./Vital";
import { rohrAnimasyon } from "./Rohr";
import { pulsoxAnimasyon } from "./Pulsox";
import { starthilfeAnimasyon, UrunAdi } from "./Starthilfe";
import { steckdoseAnimasyon } from "./Steckdose";
import { inhalatorAnimasyon } from "./Inhalator";
import { budsAnimasyon } from "./Buds";
import { badAnimasyon } from "./Bad";
import { blutdruckAnimasyon } from "./Blutdruck";
import { gasAnimasyon } from "./Gas";
import { ladeAnimasyon } from "./Lade";
import { waageAnimasyon } from "./Waage";
import { streuAnimasyon } from "./Streu";
import { feuchtAnimasyon } from "./Feucht";
import { watchAnimasyon } from "./Watch";
import { BolumKarti, FilmDokusu2, GORUNUM, Renklendirme, renkFiltre } from "./Gorunum";
import { UrunCanli, UrunCanliOz } from "./UrunCanli";
import { BantSarici, belgeselAnimasyon, BolumSesleri, sesListesi } from "./Belgesel2";
import { Buyutec, FilmDokusu, punch as punchOlcek } from "./Belgesel";
import { UrunSahne, UrunSahneOz } from "./UrunSahne";
import {
  AkisOku, Elektrik, Isaret, IsiAkisi, IsikSisi, Kor,
  OlcuCizgi, SesDalgasi, VurguHalka,
} from "./Vurgular";
import { ANLATIM_RENK, EtiketKart, ParcaVurgu, Sayac } from "./Anlatim";
import {
  Damga, Gosterge, Kontur, NabizHalka, Odak, OlcuTeknik, Tarama,
} from "./Anlatim2";
import { kilitHepsi } from "./KameraKilit";
import { TeknikCagri } from "./Cagri";
import { DetayKutusu, OlcuKotasi, VeriCubugu } from "./Cagri2";
import {
  Cerceve, EksenNisan, Karsilastirma, NumaraliListe, PuanYildiz,
  SureHalkasi, UyariSeridi,
} from "./Cagri3";

/** Arka katmanda, urunun ARKASINDA duran hacimli isik turleri. */
const ARKA_TUR = ["isi", "kor"];

/* OZNE KATMANININ USTUNDE cizilecek vurgular.
 *
 * Ozne katmani (adam, koltuk) vurgularin ustune biniyor — bu sahneye
 * ait cizgi ve halkalar icin DOGRU, etiket borunun arkasina girmeli.
 * Ama KOSE KARTLARI sahneye ait degil, arayuz: liste, puan, veri
 * cubugu, karsilastirma, sure halkasi, uyari seridi, damga. Onlar
 * oznenin arkasinda kalinca okunmuyordu — Elektrokamin part04'te
 * birkac kart adamin ve koltugun arkasinda kayboldu.
 * Bunlar oznenin USTUNDE cizilir; geri kalan her sey altinda kalir. */
const UST_TUR = ["liste", "puan", "cubuk", "karsilastirma", "sure",
                 "uyari", "damga", "sayac", "gosterge",
                 // 04_heizjacke_de: videoya ozel animasyonlar (Heiz.tsx)
                 "akku", "laufzeit", "thermo", "zonen", "mah",
                 // 05 Premium Vital (Vital.tsx)
                 "fieber", "messzeit", "speicher", "datenblatt", "abstand", "modus", "vielseitig", "rohrspanne", "tiefe", "karton", "spannung", "drehzahl",
                 // 07 Pulsoximeter (Pulsox.tsx)
                 "spo2", "pulswelle", "perfusion", "toleranz", "messdauer",
                 "fehlerliste", "helligkeit", "drehen", "rang", "unruhe", "garantie", "bewertung",
                 // belgesel (Belgesel2.tsx)
                 "egik", "dokuman", "karar", "galeri", "amazonkart", "ikili", "akis",
                 // 08 Starthilfe (Starthilfe.tsx)
                 "strichliste", "amperesalat", "hubraum", "ampvhub", "lumen", "ladestand", "kaelte", "whrechnung", "gewicht", "kabel", "zwoelfvolt", "fahrzeugschein",
                 // 10 Steckdose (Steckdose.tsx) — 2026-11-29: listede olmadigi icin part01'de HIC CIZILMEDI
                 "wattgrenze", "standbyluecke", "appzaehler", "doppeldose", "ampererechnung", "typenschild", "carpma",
                 // 11 Inhalator (Inhalator.tsx)
                 "maskenzaehler", "rangleiter", "schlauch", "ausatemstopp", "nebelrate", "widerspruch",
                 // 12 Galaxy Buds (Buds.tsx)
                 "zincir", "paket", "servis", "bescodec", "odatavani",
                 "gridugme", "menutasindi", "adimlar", "varsayilan", "rozet", "budsliste", "kapilar", "dipnot", "ikicihaz", "surumcizgisi", "taban", "ikisatir", "denklem", "uyarlamali", "merdiven", "hepacik", "ikiyollu", "donusum",
                 // 13 Badheizkoerper (Bad.tsx)
                 "wattflaeche", "bohrliste", "stromuhr", "wandlast", "badzonen", "massrechnung",
                 // 14 Blutdruck (Blutdruck.tsx)
                 "manschette", "zeitstempel", "mittelwert3", "gruppenliste", "displayvergleich", "papierzaehler", "ampelskala", "speicherfrage", "appgeneration", "testurteil", "garantiejahre", "preisfaktor", "zettelapp", "scanskala", "kaufzaehler", "messtipps",
                 // 15 Gasheizung (Gas.tsx)
                 "gaskippen", "gasschutzschild", "gasueberhitzung", "gasflaeche", "gasbestseller", "gasflaschenuhr", "gaslueften", "gaskeller", "gassauerstoff", "gasraumcheck", "gasraumwuerfel",
                 // 16 Galaxy Watch (Watch.tsx)
                 "wsekme", "wsira", "wrollout", "wdepo", "wsurum", "wboy", "wliste", "wpil40", "wpil44", "wtuketim", "wyuzde", "wyuk", "wcip", "wfiyat", "wtuzak", "wcerceve", "wbiryil",
                 // 17 Batterieladegeraet (Lade.tsx)
                 "ladekalender", "ladetypen", "ladeleiter", "ladeforce", "ladetemperatur", "ladezeit", "ladeschild", "laderuhe", "ladeeingang", "ladecheck",
                 // 18 Koerperwaage (Waage.tsx)
                 "waagekalender", "waagebia", "waagelast", "waageapps", "waagevarianten", "waagenote", "waageboden", "waagekurve", "waagekaeufe", "waagepunkte",
                 // 19 Klumpstreu (Streu.tsx)
                 "streuuhr", "streuklumpen", "streustaub", "streugeruch", "streusack", "streuschicht", "streukatzen", "streupfoten", "streukipp", "streuwahl", "streurang", "streuwohnung",
                 // 20 Luftbefeuchter (Feucht.tsx)
                 "feuchtsensor", "feuchtmlh", "feuchttitel", "feuchttasten", "feuchtmass", "feuchtknopf", "feuchtflaeche", "feuchttechnik", "feuchtwasserhahn", "feuchtsiegel", "feuchtwaage", "feuchthygro", "feuchtwatt",
                 // 3B sablon (Oda3D.tsx): tam ekran oda isinma haritasi
                 "oda3d"];

/** Her vurgu tipinin varsayilan rengi. Planda "renk" verilirse o kullanilir. */
const VARSAYILAN_RENK: Record<string, string> = {
  halka: "rgba(150,224,255,0.98)",      // celik mavisi
  olcu: "rgba(170,226,255,0.96)",       // acik mavi
  akis: "rgba(88,224,255,0.98)",        // kanalin camgobegi — ana yonlendirme
  sis: "rgba(150,230,255,0.95)",        // soguk hava / akis kutlesi
  isi: "rgba(255,168,92,0.62)",         // sicak turuncu
  kor: "rgba(255,146,40,0.95)",         // yanma / guc merkezi
  ses: "rgba(190,205,255,0.95)",        // soguk mor-mavi
  elektrik: "rgba(255,226,120,0.98)",   // sari
  tik: "rgba(126,235,170,0.98)",        // yesil
  carpi: "rgba(255,120,120,0.98)",      // kirmizi
  unlem: "rgba(255,196,86,0.98)",       // amber
  soru: "rgba(150,224,255,0.98)",       // buz mavisi — merak/soru
  olcuT: "rgba(170,226,255,0.96)",      // teknik olcu
  tarama: "rgba(120,235,255,0.98)",     // tarama cizgisi
  kontur: "rgba(255,206,84,0.96)",      // sari kontur
  gosterge: "rgba(255,138,64,0.98)",    // gosterge — yuksek deger
  nabiz: "rgba(96,186,255,0.98)",       // yayilan nabiz
  damga: "rgba(255,120,120,0.98)",      // muhur — kirmizi
  odak: "rgba(255,206,84,0.90)",        // odak lekesi
  // anlatan katman — renk anlam tasir, sus degil
  etiket: ANLATIM_RENK.konu,            // sari  — su an konusulan parca
  parca: ANLATIM_RENK.onay,             // yesil — kazanan / onaylanan
  sayac: ANLATIM_RENK.cok,              // turuncu — yuksek deger
};

const yum = Easing.bezier(0.3, 0, 0.12, 1);

/* ---------------- plan.json bicimi ---------------- */

export type Vurgu = {
  tip: string; noktalar: number[][]; metin: string;
  bas?: number; sure?: number;   // saniye; verilmezse sirayla kaydirilir
  renk?: string;                 // verilmezse tipin varsayilani
};
export type Yazi = {
  metin: string;
  /** float_in | type_diag | wave | drift | type */
  hareket: string;
  /** TL TC TR ML MR BL BC BR — Python tarafinda yuze binmeyecek sekilde secilir */
  yer: string;
  fontNo?: number;
  renkNo?: number;
  sira?: number;
  /** Planin basindan kac saniye sonra girecek. hat\yazi_senkron.py
   *  bunu kelime kelime zaman damgasindan hesaplar: yazi, o sozcuk
   *  agizdan cikarken girsin. Yoksa eski davranis gecerli. */
  bas?: number;
};
export type Plan = {
  gorsel?: string | null;
  /** efekt asamasinda uretilmis hareketli klip: "<bolum>/pNN.mp4" */
  efekt?: string | null;
  /**
   * Yalniz ozneyi iceren, alfali WEBP DIZISI. Vurgularin USTUNE konur;
   * etiket ve cizgi oznenin arkasina girer. Saydam video denendi ve
   * olmadi (bkz. efekt.py klip_yap). Dizi uretilmemisse efekt.py bu
   * alani null'a cekiyor ve eski davranis suruyor.
   */
  onKlip?: {
    dizin: string;        // "<bolum>/pNN_on"
    x: number; y: number; // kirpma kutusunun kadrajdaki yeri (piksel)
    en: number; boy: number;
    kare: number;
    kadrajEn?: number; kadrajBoy?: number;
  } | null;
  klip?: string | null;
  bas: number; bit: number;
  kamera: string; derinlik: number;
  yazi?: Yazi | null;
  vurgu: Vurgu[];
};
export type Katman = {
  tip: string; bas: number; sure: number;
  metin?: string; ikinci?: boolean;
};
export type Bolum = {
  tur: string; ad: string;
  no?: string; urun?: string; rol?: string;
  bas: number; bit: number;
  etiket?: string[];
  planlar: Plan[];
  katmanlar: Katman[];
  /** Sahne yazilari — plandan BAGIMSIZ, kendi mutlak saniyeleriyle.
   *  hat\yazi_senkron.py uretir: her yazi, anlattigi soz agizdan
   *  cikarken girer, hangi plan ekrandaysa onun ustune biner. */
  yazilar?: BolumYazi[];
  dosya?: string;
};
export type BolumYazi = {
  metin: string;
  /** MUTLAK saniye (videonun basindan) */
  bas: number;
  /** kac saniye ekranda kalacak */
  sure: number;
  yer: string;
  /** Kutudan cekilen ince cizginin ucu (yuzde koordinat) */
  hedef?: { x: number; y: number } | null;
  fontNo?: number;
  renkNo?: number;
  hareket?: string;
  sira?: number;
};
export type PlanDosyasi = {
  video: { ad: string; fps: number; en: number; boy: number; sure: number; dil?: string };
  bolumler: Bolum[];
};

/* ---------------- tek plan: gorsel + kamera + yazi + vurgu ---------------- */

// 5 saniyelik planda fark edilir olmasi icin genlik yuksek tutuldu.
// Daha uzun planlarda hareket otomatik yayilir, bu yuzden plan suresi
// 5-6 sn'yi gecmemeli.
const KAMERA: Record<string, { a0: number; a1: number; dx: number; dy: number }> = {
  // 04'TE GUCLENDI: duz resimde hareket 3 sn'de %5'ti, kullanici
  // "resimler kaymiyor" dedi. Kural: (olcek-1)/2*kenar >= |kayma|*olcek,
  // yani hicbir an resmin kenari acilmaz.
  iceri:       { a0: 1.00, a1: 1.25, dx: -50, dy: 15 },
  disari:      { a0: 1.25, a1: 1.04, dx: 18, dy: -6 },
  yanlamasina: { a0: 1.14, a1: 1.20, dx: 150, dy: 6 },
  yukari:      { a0: 1.10, a1: 1.24, dx: -12, dy: 90 },
  soldan:      { a0: 1.18, a1: 1.20, dx: 130, dy: 0 },
  sagdan:      { a0: 1.18, a1: 1.20, dx: -130, dy: 0 },
};

const YAZI_RENK: Record<string, string> = {
  solUst: "rgba(190,240,255,0.92)",
  solAlt: "rgba(150,228,255,0.95)",
  sagAlt: "rgba(200,245,255,0.95)",
};

/** Gecis uzunlugu (kare). 25 fps'te 9 kare = 0,36 sn. */
// 9 -> 13. 9 kare (0,36 sn) kaydirma hareketini goz yakalamiyordu,
// yalniz bir kirpisma oluyordu. 13 kare (0,52 sn) kaydirmayi
// okunur yapiyor, uzun da degil.
export const GECIS_KARE = 13;

/* PLAN GECIS YONLERI — her plan BIR ONCEKININ uzerine KAYARAK gelir
 * ve kendi sirasi gelince ters yone kayarak cikar. Kullanicinin
 * istedigi bu: "yazi soldan hareketli gelsin, resim yukari ciksin,
 * asagidan video gelsin". Eskiden planlar yalniz solarak giriyordu;
 * ekranda hicbir sey hareket etmiyordu, o yuzden teknik ok koyup
 * hareket uretmeye calisiyorduk — yanlis yerden.
 * Son eleman olcek: her gecis kaydirma olursa tempo tekduze oluyor. */
/* GECIS — IKI BICIM, SIRAYLA, IKISI DE YAVAS.
 *
 * Once bes yon ve uc hiz karistirdim: resim yukari giderken bir
 * sonraki soldan geliyordu, kullanici "karman corman" dedi, hakliydi.
 * Yon degisimi her planda olunca goz yonu takip edemiyor.
 *
 * Simdi:
 *   yapisik — iki goruntu BIRLIKTE kayar (push). Giden tamamen cikar,
 *             gelen tam arkasindan girer; aralarinda bosluk yok.
 *             YON CESITLENIR: yukari, asagi, sola, saga — sirayla.
 *             Kritik olan, BIR GECIS ICINDE ikisinin AYNI yone
 *             gitmesi. Eski kodda giden baska yone, gelen baska yone
 *             gidiyordu; "karman corman" gorunen oydu.
 *   yumusak — kaydirma yok; onceki yavasca solarken yeni hafifce
 *             olcekten oturur.
 * Ikisi sirayla doner: bir yapisik, bir yumusak.
 * Sure ikisinde de YAVAS — kullanicinin alti cizili sarti.
 */
/* 0,95 -> 1,8 -> 2,6 sn ("daha yavas"). Kullanici: "gozle takip edilecek kadar yavas,
 * bir resim digerini getirmeli". 0,95'te itme okunuyordu ama goz
 * gelen resmi ve ustundeki yaziyi izleyemiyordu. */
const YAPISIK_SURE = 0.8;   // 09: kullanici "yan ve capraz akisi biraz hizlandir" (2,6 -> 1,5 -> 1,0 -> 0,8)
const YUMUSAK_SURE = 0.80;

/* Gecis yonleri: yukari, asagi, sola, saga — sirayla doner.
 * Bir gecisin yonu, O GECISE giren planin sirasindan okunur; hem
 * giden hem gelen plan ayni vektoru kullanir, boylece yapisik kalir. */
// 09: kullanici "hem capraz hem yan, ikisini de kullan": yan ve capraz sirayla
const YON: [number, number][] = [
  [-100, 0], [-100, -100], [100, 0], [100, 100],   // iskelet (2026-11-28): itme bir YAN bir CAPRAZ, sirayla (hat/iskelet.py)
];

/* YAPISIK = CIFT SIRALI PLAN. Yazi da cift sirali planlarda
 * (plan_kur.yazi_vurgu_ayir). Eskiden yapisik tek siradaydi ve yazi
 * hicbir zaman itilen resimle birlikte gelmiyordu — kullanicinin
 * "resim gelirken yazi da beraberinde gelmeli" istegi bu yuzden
 * hic olmuyordu.
 *
 * HER YAZILI PLANDA DEGIL, IKISINDE BIR. Kullanici: "hep ayni
 * degil, bazi gecisleri boyle yap, cesitlerden biri". Yazili planlar
 * cift sirada; bunlarin yarisi (2, 6, 10...) yavas itmeyle gelir ve
 * yazi resmin ustunde tasinir, digerleri (4, 8, 12...) yumusak gelir
 * ve yazi kendi animasyonunu oynatir (daktilo, perde, kelime...).
 * Yazisiz planlar hep yumusak. Sonuc: dort gecisten biri yavas itme. */
// 08: KISA PLAN ITILMEZ. 2,6 sn itme 2,6 sn planin tamamini yiyordu (hook imza resmi):
// suresi 4,2 sn altindaki planlar "yum" kumesine girer ve yumusak gecis alir.
export const kisaPlan = (pl: { bas: number; bit: number }[]) =>
  new Set(pl.map((p, i) => (p.bit - p.bas < 4.2 ? i : -1)).filter(i => i >= 0));
export const planYapisikMi = (sira: number, yum?: Set<number>) => sira % 4 === 2 && !(yum?.has(sira));
/* Yon, kacinci YAPISIK gecis oldugundan okunur — plan sirasindan
 * degil. Yapisik dort planda bir oldugu icin sira/2 kullanilirsa
 * hep ayni iki yon geliyordu. */
export const planYon = (sira: number): [number, number] =>
  YON[Math.floor(sira / 4) % YON.length];

/* YAZI–GORUNTU BAGI — dort kalip, sirayla:
 *  0 birlikte  : yazi goruntuyle AYNI ANDA girer (gecikme yok)
 *  1 yaziOnce  : yazi once duser, goruntu altindan gelir
 *  2 goruntuOnce: goruntu oturur, yazi sonra girer
 *  3 gec       : goruntu iyice otursun, yazi geç girsin  */
const YAZI_KALIP = [0, 1, 2, 3];

/* 09: takas (3B panel) gecisi yavas: kullanici "cok hizli, belli olmuyor" dedi */
export const TAKAS_SURE = 1.8;
export const planGecisKare = (sira: number, fps: number, yum?: Set<number>) =>
  Math.round(fps * (planYapisikMi(sira, yum) ? YAPISIK_SURE : YUMUSAK_SURE));

export const PlanSahne: React.FC<{
  p: Plan; ilk?: boolean; sira?: number; sonMu?: boolean; yum?: Set<number>; sonrakiGiris?: string;
}> = ({ p, ilk, sira = 0, sonMu, yum, sonrakiGiris }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const k = KAMERA[p.kamera] ?? KAMERA.iceri;

  // HAREKET PLANIN KENDI SURESINE GORE (04). useVideoConfig().durationInFrames
  // burada BUTUN kompozisyonun boyuydu; t ~0 kaliyor, duz resim hic
  // kaymiyordu (efekt klibinde hareket klibin icinde oldugu icin
  // gorunmuyordu). Kullanici: "resimler kaymiyor hareket etmiyor".
  const planKare = Math.max(1, Math.round((p.bit - p.bas) * fps));
  // SABIT HIZ (04): yum egrisiyle hareketin %85'i planin ilk yarisinda
  // bitiyor, son %40'ta resim 7 px kayiyordu; baslangic da gecise denk
  // geldigi icin kullanici "resimler hareket etmiyor, sabit" dedi.
  // Olculdu (part05 p13: %75 -> %95 arasi +7 px). Dogrusal: plan boyunca
  // ayni hizda kayar.
  const t = interpolate(frame / planKare, [0, 1], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const aOlcek = interpolate(t, [0, 1], [k.a0, k.a1]);
  const aX = interpolate(t, [0, 1], [0, k.dx]);
  const aY = interpolate(t, [0, 1], [0, k.dy]);
  // KATMAN AYRIMI YOK.
  // Once ozneyi kesip arka plandan farkli hizda kaydiriyorduk; sahte
  // derinlik veriyordu ama silinen bolgenin bulanik dolgusu oznenin
  // cevresinden sizip halka yapiyordu. Resim artik TEK PARCA hareket
  // eder. Derinlik fotografin kendi perspektifinden ve alan
  // derinliginden gelir; gercek derinlik gereken yere Flow videosu konur.

  const kok = p.gorsel ? p.gorsel.replace(/\.(png|jpg|jpeg)$/i, "") : null;
  const S = (sn: number) => Math.round(fps * sn);

  /* Vurgu noktalarini klibin o karedeki kamera durumuna tasir.
     YALNIZ efekt klibinde: hareketin parametresi bizde oldugu icin
     yeniden kurulabiliyor. Flow videosunun (p.klip) kamera hareketi
     Flow'un kendi uretiminden geliyor, parametresi bilinmiyor; orada
     nokta oldugu yerde kalir. */
  const kilitli = (noktalar: [number, number][]): [number, number][] =>
    p.efekt && !p.klip
      ? kilitHepsi(noktalar, p.kamera, frame, durationInFrames)
      : !p.klip && kok
        // Duz resim: CSS scale(s) translate(t) merkezden. Nokta resmin
        // uzerindeki yere bagli kalsin diye ayni donusum uygulanir.
        ? noktalar.map(([x, y]) => [
            50 + aOlcek * (x - 50 + (aX / 1920) * 100),
            50 + aOlcek * (y - 50 + (aY / 1080) * 100),
          ] as [number, number])
        : noktalar;

  /* GECIS — plan bir ONCEKININ uzerine acilir.
     Onceki plan GECIS_KARE kadar daha mount kalir (bkz. Video
     bileseni), bu plan onun ustunde hem solarak hem de hafifce
     olcekten gelerek girer. Olcek, sert bir carpismayi yumusatiyor:
     yalniz opaklik degistiginde gecis "bulanik" degil "kararsiz"
     duruyor.
     Ilk planda yapacak bir sey yok, altinda siyahtan baska bir sey
     yok — orada sadece solarak acilir. */
  /* ILK PLAN HEMEN GORUNUR.
     Gecis bir ONCEKI planin uzerine acilmak icin var. Bolumun ilk
     planinda altta bir sey yok, siyah var; orada solarak acilmak
     "resim geriden geliyor" hissi veriyordu — bolum siyahla basliyor
     gibi duruyordu. Ilk planda opaklik rampasi yok. */
  const kaydirir = planYapisikMi(sira, yum);
  const [yonX, yonY] = planYon(sira);
  const GECIS_KARE = planGecisKare(sira, fps, yum);

  // GIRIS: kendi gecisinin yonunden kayarak gelir. Kaydiran gecis
  // SOLMAZ — solunca kayma okunmuyor, "bulanik bir sey oldu" oluyor.
  const g = ilk ? 1 : interpolate(frame, [0, GECIS_KARE], [0, 1],
    { easing: Easing.bezier(0.42, 0, 0.58, 1),
      extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // CIKIS: plan kendi suresinin sonunda, BIR SONRAKI plan ustune
  // gelirken ters yone dogru hafifce kayar. Tam ekran disina
  // cikmaz (0,35 kat): altindan yeni plan aciliyor, ikisi birlikte
  // gorunuyor; tam cikis "kesme" gibi oluyordu.
  /* CIKIS: bu plan, BIR SONRAKI gecisin yonunde cikar — cunku o
     gecis gelen plani o yonden getiriyor. Ikisi birlikte kayar,
     aralarinda bosluk kalmaz: "yapisik" olan bu.
     Sonraki gecis yumusaksa bu plan kaymaz, altinda solar. */
  const sonrakiYapisik = planYapisikMi(sira + 1, yum);
  const [cikisX, cikisY] = planYon(sira + 1);
  const cikisKare = sonrakiGiris === "takas" ? Math.round(fps * TAKAS_SURE) : planGecisKare(sira + 1, fps, yum);
  const cikisBas = Math.max(0, durationInFrames - cikisKare);
  // TAKAS cikisi: sonraki plan "takas" ile geliyorsa bu plan kuculup sola cekilir (kullanicinin istedigi: biri kuculur, biri buyur)
  const takasCik = !sonMu && sonrakiGiris === "takas"
    ? interpolate(frame, [cikisBas, durationInFrames], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const c = sonMu || !sonrakiYapisik || sonrakiGiris ? 0
    : interpolate(frame, [cikisBas, durationInFrames], [0, 1],
        { easing: Easing.bezier(0.42, 0, 0.58, 1),
          extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Giren: -yon'dan 0'a. Cikan: 0'dan +yon'a. Ayni vektor, yapisik.
  const tx = -(1 - g) * yonX * (kaydirir ? 1 : 0) + c * cikisX;
  const ty = -(1 - g) * yonY * (kaydirir ? 1 : 0) + c * cikisY;
  /* 09: KOPUP GELME — kullanici "kayarken bir resim kopup gelsin": gelen resim itme sirasinda
     kucuk bir kart gibi ayrilip egik gelir, yerine oturunca tam ekran olur (arada studyo zemini gorunur) */
  const kop = kaydirir && !ilk ? 1 - g : 0;
  const olcek0 = kaydirir ? interpolate(g, [0, 0.7, 1], [0.8, 0.93, 1]) : interpolate(g, [0, 1], [1.06, 1]);
  const kopRz = kop * (sira % 8 < 4 ? 4 : -4);
  // belgesel: ANI YAKINLASMA (plan.punch saniye) — ritim kirici
  const pz = (p as { punch?: number }).punch;
  const olcek = olcek0 * (pz != null ? punchOlcek(frame, S(pz)) : 1);
  let gecisOp = ilk || kaydirir ? 1 : g;
  /* 09 (kullanici: "ani gecisi goremedim, kucululp buyumeyi goremedim"): GORUNUR GIRISLER, plan.giris
     zoom  — buyuk gelir (1,5 -> 1), hizli; kucul — kucuk gelir, buyur, hafif tasar (0,55 -> 1,04 -> 1);
     yan   — yandan hizla kayar, hareket bulanikligiyla. Onceki plan kaymaz, altinda kalir. */
  const giris = (p as { giris?: string }).giris;
  let gTx = tx, gOlcek = olcek, gBlur = 0, gRy = 0, gYansima = false;
  if (giris && !ilk) {
    const GK = 14;
    const k = interpolate(frame, [0, GK], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    gecisOp = Math.min(1, frame / 4);
    if (giris === "zoom") { gOlcek = olcek * (1.5 - 0.5 * k); gTx = 0; gBlur = (1 - k) * 8; }
    else if (giris === "kucul") { gOlcek = olcek * interpolate(frame, [0, GK * 0.7, GK + 4], [0.55, 1.04, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); gTx = 0; }
    else if (giris === "yan") { gTx = (1 - k) * (sira % 2 ? -100 : 100); gBlur = (1 - k) * 14; gecisOp = 1; }
    else if (giris === "takas") {   // 3B PANEL: sagdan egik panel olarak gelir, duzlesip buyur (Clore videosundaki gecis)
      const kt = interpolate(frame, [0, Math.round(fps * TAKAS_SURE)], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      // carousel: once kucuk panel olarak sagdan kayar (yarisina kadar kucuk kalir), sonra duzlesip buyur
      gOlcek = olcek * interpolate(kt, [0, 0.55, 1], [0.56, 0.56, 1]); gTx = (1 - kt) * 60; gRy = -38 * Math.min(1, (1 - kt) * 1.6); gecisOp = 1; gYansima = kt < 0.999;
    }
  }
  // onceki plan: egik panel olup kuculerek sola ucar
  if (takasCik > 0) { gOlcek = gOlcek * interpolate(takasCik, [0, 0.45, 1], [1, 0.56, 0.56]); gTx = gTx - 60 * takasCik; gRy = 38 * Math.min(1, takasCik * 1.6); gYansima = true; }

  return (
    <AbsoluteFill style={{
      backgroundColor: "#000",
      opacity: gecisOp,
      transform: (gRy ? "perspective(1700px) " : "") + `translate(${gTx.toFixed(2)}%, ${(giris && !ilk ? 0 : ty).toFixed(2)}%)`
        + (gOlcek === 1 ? "" : ` scale(${gOlcek.toFixed(4)})`) + (gRy ? ` rotateY(${gRy.toFixed(2)}deg)` : "") + (kopRz ? ` rotate(${kopRz.toFixed(2)}deg)` : ""),
      WebkitBoxReflect: gYansima ? "below 6px linear-gradient(transparent 62%, rgba(255,255,255,0.28))" : undefined,
      boxShadow: gYansima || kop > 0.01 ? "0 30px 80px rgba(0,0,0,0.6)" : undefined,
      filter: gBlur > 0.3 ? `blur(${gBlur.toFixed(1)}px)` : undefined,
      transformOrigin: pz != null ? "55% 35%" : undefined,
      willChange: "transform",
    }}>
      {/* Klip (Flow videosu veya urun videosu): kendisi hareket ettigi
          icin kamera hareketi uygulanmaz, derinlik ayrimi da yapilmaz. */}
      {/* URUN SAHNESI (06): Flow yerine gercek urun fotografi, dekupe;
          arka plan partin kendi resmi, bulanik. Kamera/derinlik yok. */}
      {/* 10 FLOWSUZ (kullanici 2026-11-29): Flow yerine CANLI sahne — tip "urun": cok hareketli urun sahnesi (gercek dekupe urun),
          tip "ikinci": onceki resmin derinlik klibinden YAKIN PLAN ikinci aci (yaklasarak kayar) */}
      {(p as { canli?: { tip: string } }).canli && (() => {
        const cv = (p as { canli: { tip: string; klip?: string; nx?: number; ny?: number; z?: number } & Partial<UrunCanliOz> }).canli;
        if (cv.tip === "urun") return <AbsoluteFill><UrunCanli urun={cv.urun!} arka={cv.arka!} oran={cv.oran ?? 1} cagrilar={cv.cagrilar ?? []} panel={cv.panel} mod={cv.mod} olcu={cv.olcu} aydinlik={cv.aydinlik} /></AbsoluteFill>;
        const t = frame / Math.max(1, durationInFrames), z = (cv.z ?? 1.7) + 0.18 * t;
        const ox = (cv.nx ?? 0.5) * 100, oy = (cv.ny ?? 0.6) * 100;
        const kayX = (sira % 2 ? 1 : -1) * (t - 0.5) * 3;
        return <AbsoluteFill style={{ overflow: "hidden" }}>
          {cv.klip ? <OffthreadVideo src={staticFile(cv.klip)} muted style={{ width: "100%", height: "100%", objectFit: "cover",
            transform: `translateX(${kayX}%) scale(${z})`, transformOrigin: `${ox}% ${oy}%` }} /> : null}
        </AbsoluteFill>;
      })()}
      {(p as { urunSahne?: UrunSahneOz }).urunSahne && !(p as { canli?: unknown }).canli && (() => {
        const u = (p as { urunSahne: UrunSahneOz }).urunSahne;
        return <AbsoluteFill><UrunSahne {...u} yon={u.yon ?? 1} boy={u.boy ?? 0.55}
          x={u.x ?? 50} sure={durationInFrames} /></AbsoluteFill>;
      })()}
      {p.klip && (() => {
        /* 07: animasyonlu URUN VIDEOSU planinda video kuculur ve SAGA kayar, arkasi ayni videonun
           bulanik hali; panel soldaki bos alana girer (kullanici: "animasyon urunu kapatmis").
           Eller/urun kadraji doldurdugunda kose secimi yetmiyordu. */
        const panelli = (p as { klipTuru?: string }).klipTuru === "klip"
          && p.vurgu.some(v => UST_TUR.includes(v.tip));
        /* 10 (kullanici: "kamera duruyor, videolar resimden farksiz"): Flow klibine SABIT HIZDA dijital kamera
           hareketi — yaklasma + yana kayma, yon plandan plana doner. Flow kendi hareketini verse de ustune biner. */
        const flowMu = (p as { klipTuru?: string }).klipTuru === "flow";
        const kt = frame / Math.max(1, durationInFrames);
        const ky = [[1, 0], [-1, 0], [0, 1], [1, -1]][sira % 4];
        const kTr = flowMu ? `scale(${(1.06 + 0.14 * kt).toFixed(4)}) translate(${(ky[0] * (kt - 0.5) * 4).toFixed(3)}%, ${(ky[1] * (kt - 0.5) * 2.5).toFixed(3)}%)` : undefined;
        if (!panelli) return (
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <OffthreadVideo src={staticFile(p.klip!)} muted
              style={{ width: "100%", height: "100%", objectFit: "cover", transform: kTr }} />
          </AbsoluteFill>);
        const G = 0.6;
        return (
          <AbsoluteFill>
            <OffthreadVideo src={staticFile(p.klip!)} muted
              style={{ width: "100%", height: "100%", objectFit: "cover",
                       transform: "scale(1.12)", filter: "blur(26px) brightness(0.62) saturate(0.9)" }} />
            <div style={{ position: "absolute", width: `${G * 100}%`, height: `${G * 100}%`,
              left: `${(1 - G) * 100 - 2.5}%`, top: `${(1 - G) * 50}%`, borderRadius: 18, overflow: "hidden",
              boxShadow: "0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.18)" }}>
              <OffthreadVideo src={staticFile(p.klip!)} muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </AbsoluteFill>);
      })()}

      {/* Resim plani: efekt asamasinda uretilmis hareketli klip.
          Kamera hareketi, derinlik, isik huzmesi ve vinyet klibin
          icinde pismis durumda — burada ustune hicbir donusum
          uygulanmaz. Efekt klibi yoksa duz resme geri donulur. */}
      {(p as { buyutec?: { nx: number; ny: number; etiket: string; alt?: string; taraf?: number } }).buyutec && kok ? (() => {
        const bz = (p as { buyutec: { nx: number; ny: number; etiket: string; alt?: string; taraf?: number } }).buyutec;
        const src = (p as { dizin?: string }).dizin ? `hazir/${(p as { dizin?: string }).dizin}/${p.gorsel}` : `hazir/tam_${kok}.png`;
        return <Buyutec src={src} nx={bz.nx} ny={bz.ny} etiket={bz.etiket} alt={bz.alt} taraf={bz.taraf ?? 1} dur={durationInFrames} iw={2752} ih={1536} />;
      })() : p.efekt ? (
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile(`efekt/${p.efekt}`)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : kok ? (
        <AbsoluteFill style={{ transform: `scale(${aOlcek}) translate(${aX}px, ${aY}px)` }}>
          <Img src={staticFile(
                 (p as { dizin?: string }).dizin ? `hazir/${(p as { dizin?: string }).dizin}/${p.gorsel}`
                 : p.gorsel && p.gorsel.includes("/") ? `hazir/${p.gorsel}`
                 : `hazir/tam_${kok}.png`)}
               style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      ) : null}

      {/* ISIK HUZMESI + VINYET (duz resim planlari). Derinlik efektiyle
          birlikte gitmisti; kullanici "isik huzmesi nerde" dedi. Resim
          kesilmez: huzme butun karenin uzerinden capraz suzulur. */}
      {!p.efekt && !p.klip && kok ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <AbsoluteFill style={{
            mixBlendMode: "screen",
            opacity: 0.45,
            // Bant genisligi YARIYA indi (52 -> 26 birim): kullanici "onden
            // gecen isilti cok buyuk, yarisi olmali" dedi.
            // Bir kez daha kisildi (26 -> 18 birim, opaklik 0.9 -> 0.75):
            // kullanici part04'ten sonra "biraz daha kisalim" dedi.
            // Ucuncu kez (18 -> 12 birim, opaklik 0.75 -> 0.45): "isik
            // huzmesi hala cok fazla, onu da kis" (2026-11-21).
            background: `linear-gradient(115deg, rgba(255,190,110,0) ${(-7 + t * 90).toFixed(1)}%, ` +
              `rgba(255,190,110,0.45) ${(-3 + t * 90).toFixed(1)}%, rgba(255,214,150,0.6) ${(-1 + t * 90).toFixed(1)}%, ` +
              `rgba(255,190,110,0.42) ${(1 + t * 90).toFixed(1)}%, rgba(255,190,110,0) ${(5 + t * 90).toFixed(1)}%)`,
          }} />
          <AbsoluteFill style={{
            background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)",
          }} />
        </AbsoluteFill>
      ) : null}

      {/* URUN ISILTISI.
          Once isi dalgasi (ic ice elipsler) vardi — kullanici
          "ortaya koydugun yuvarlaklar, cikar" dedi, kaldirildi.
          Flas da dort karelikti, hic belli olmuyordu: "oyle flas
          istemedim, URUN ETRAFINI ISILDAT" dedi.
          Simdi: govde hizasinda genis, sicak bir isilti bir buçuk
          saniyede acilip sonuyor. Kisa parlama degil, nefes alan
          bir aydinlanma. Her dorduncu planda. */}
      {sira % 4 === 2 && (() => {
        const basla = planGecisKare(sira, fps, yum) + Math.round(fps * 0.25);
        const boy = Math.round(fps * 1.5);
        const f = frame - basla;
        if (f < 0 || f > boy) return null;
        const op = Math.sin(Math.PI * (f / boy)) * 0.5;
        return (
          <AbsoluteFill style={{
            mixBlendMode: "screen", pointerEvents: "none",
            background:
              "radial-gradient(44% 42% at 50% 46%, " +
              `rgba(255,208,150,${op.toFixed(3)}) 0%, ` +
              `rgba(255,170,90,${(op * 0.45).toFixed(3)}) 42%, ` +
              "rgba(255,150,70,0) 78%)",
          }} />
        );
      })()}

      {/* Hacimli isik (kor, isi): resmin uzerine ekleme kipinde biner,
          sahnenin icinden geliyormus gibi okunur */}
      {p.vurgu.filter(v => ARKA_TUR.includes(v.tip)).map((v, i) => {
        const ham: [number, number] = [
          v.noktalar[0]?.[0] ?? 50, v.noktalar[0]?.[1] ?? 60,
        ];
        const [mx, my] = kilitli([ham])[0];
        const m = { x: mx, y: my };
        const bas = S(v.bas ?? 0.8);
        const sure = Math.max(S(0.6), S(v.sure ?? 0) || durationInFrames - bas - S(0.4));
        if (v.tip === "kor") {
          return <Kor key={`ak${i}`} merkez={m}
            renk={v.renk ?? VARSAYILAN_RENK.kor} bas={bas} sure={sure} />;
        }
        return <IsiAkisi key={`ai${i}`} merkez={m}
          genislik={180} renk={v.renk ?? VARSAYILAN_RENK.isi} yon="yukari"
          bas={bas} sure={sure} />;
      })}

      {/* Vurgular — sirayla girip cikarlar, hepsi bir anda degil.
          KOSE KARTLARI burada DEGIL: onlar ozne katmaninin ustunde,
          asagida ciziliyor (bkz. UST_TUR). */}
      {p.vurgu.filter(v => !ARKA_TUR.includes(v.tip)
                        && !UST_TUR.includes(v.tip)).map((v, i, hepsi) => {
        // Noktalar KAMERAYA KILITLI: efekt klibinin icine pismis kamera
        // hareketi burada yeniden hesaplanip vurguya uygulanir, yoksa
        // makine kayarken halka yerinde duruyor ve cama yapistirilmis
        // cikartma gibi okunuyordu. Bkz. KameraKilit.tsx
        const n = kilitli(v.noktalar);
        /* TEK vurgu: planin SONUNA kadar durur. Sabit 2,9 sn
           verildiginde 8 saniyelik flow klibinin yarisindan sonrasi
           etiketsiz kaliyordu, video "ne oldugu belli olmayan parlak
           sekil"e donuyordu.

           IKI (ya da daha fazla) vurgu: plan esit paylara bolunur,
           vurgular SIRAYLA girer. Ikisini de sona kadar birakmak
           uzun planda ekrani dolduruyor; kullanicinin istedigi
           ust uste iki grafik degil, plan boyunca IKI AYRI HAREKET
           (03'un hook'unda 11 saniyelik planda tek animasyon kalinca
           "ikişer koysan ölür müydün" dedi). Paylar arasinda yarim
           saniye bindirme var ki ekran bir an bos kalmasin. */
        const cok = hepsi.length > 1;
        const pay = Math.max(S(1.4),
          Math.floor((durationInFrames - S(0.6)) / hepsi.length));
        const bas = v.bas != null ? S(v.bas)
          : (cok ? S(0.3) + i * pay : S(0.5));
        const sure = v.sure != null ? S(v.sure)
          : (cok ? pay + S(0.5)
                 : Math.max(S(1.8), durationInFrames - bas - S(0.35)));
        const sinir = Math.max(S(0.6), durationInFrames - bas - S(0.2));
        const s = Math.min(sure, sinir);
        const renk = v.renk ?? VARSAYILAN_RENK[v.tip] ?? "rgba(170,226,255,0.96)";

        /* --- YENI TEKNIK CAGRI AILESI ---------------------------------
           Eski vurgular ince, parlayan, italik serifli cizimlerdi;
           amator duruyordu. Bunlar sikistirilmis grotesk, dik aci,
           kademeli giris kurallarina gore yazildi (Cagri.tsx).
           Deger plandaki 'metin' alanindan '|' ile ayrilarak gelir:
               "2000|WATT|HEIZLEISTUNG"                               */
        const parca = (v.metin ?? "").split("|").map(s => s.trim());
        const cRenk = (v.renk as string) ?? "amber";

        if (v.tip === "cagri" && n.length >= 2) {
          // Yalniz halka + cizgi. Panel ozne katmaninin USTUNDE,
          // asagida ayrica ciziliyor.
          return <TeknikCagri key={i} katman="alt"
            hedef={{ x: n[0][0], y: n[0][1] }}
            kart={{ x: n[1][0], y: n[1][1] }}
            deger={parca[0] || "—"} birim={parca[1]} alt={parca[2]}
            renk={cRenk as never} bas={bas} sure={s} />;
        }
        if (v.tip === "kota" && n.length >= 2) {
          return <OlcuKotasi key={i}
            a={{ x: n[0][0], y: n[0][1] }}
            b={{ x: n[1][0], y: n[1][1] }}
            deger={parca[0] || "—"} birim={parca[1]}
            renk={cRenk} ofset={Number(parca[2]) || -70}
            bas={bas} sure={s} />;
        }
        if (v.tip === "cubuk" && n.length >= 1) {
          return <VeriCubugu key={i}
            yer={{ x: n[0][0], y: n[0][1] }}
            oran={Math.min(1, Math.max(0, Number(parca[3] ?? 0.75)))}
            deger={sayiOku(parca[0]).deger} ondalik={sayiOku(parca[0]).ondalik} birim={parca[1]} alt={parca[2]}
            renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "detay" && n.length >= 2 && p.efekt) {
          return <DetayKutusu key={i}
            hedef={{ x: n[0][0], y: n[0][1] }}
            kutu={{ x: n[1][0], y: n[1][1] }}
            kaynak={`efekt/${p.efekt}`} video
            olcek={Number(parca[1]) || 2.8} baslik={parca[0] || undefined}
            renk={cRenk} bas={bas} sure={s} />;
        }

        if (v.tip === "karsilastirma" && n.length >= 1) {
          // "BIZIM|2000|RAKIP|1200|WATT"
          return <Karsilastirma key={i}
            yer={{ x: n[0][0], y: n[0][1] }}
            solAd={parca[0] || "A"} solDeger={sayiOku(parca[1]).deger}
            sagAd={parca[2] || "B"} sagDeger={sayiOku(parca[3]).deger}
            ondalik={Math.max(sayiOku(parca[1]).ondalik, sayiOku(parca[3]).ondalik)}
            birim={parca[4]} renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "liste" && n.length >= 1) {
          return <NumaraliListe key={i}
            yer={{ x: n[0][0], y: n[0][1] }}
            maddeler={parca.filter(Boolean)}
            renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "sure" && n.length >= 1) {
          // "10|MIN|AUFHEIZZEIT|0.8"
          return <SureHalkasi key={i}
            yer={{ x: n[0][0], y: n[0][1] }}
            deger={parca[0] || "—"} birim={parca[1]} alt={parca[2]}
            oran={parca[3] ? Number(parca[3]) : 1}
            renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "uyari" && n.length >= 1) {
          return <UyariSeridi key={i}
            yer={{ x: n[0][0], y: n[0][1] }}
            metin={parca[0] || ""} renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "puan" && n.length >= 1) {
          // "4.6|5|KUNDENBEWERTUNG"
          return <PuanYildiz key={i}
            yer={{ x: n[0][0], y: n[0][1] }}
            puan={sayiOku(parca[0]).deger} enCok={Number(parca[1]) || 5}
            alt={parca[2]} renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "cerceve" && n.length >= 1) {
          // "ETIKET|en|boy" — olculer yuzde, bos birakilirsa varsayilan
          return <Cerceve key={i}
            merkez={{ x: n[0][0], y: n[0][1] }}
            en={Number(parca[1]) || 24} boy={Number(parca[2]) || 26}
            etiket={parca[0] || undefined}
            renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "nisan" && n.length >= 1) {
          return <EksenNisan key={i}
            hedef={{ x: n[0][0], y: n[0][1] }}
            etiket={parca[0] || undefined}
            renk={cRenk} bas={bas} sure={s} />;
        }

        if (v.tip === "halka" && n.length >= 2) {
          return <VurguHalka key={i}
            merkez={{ x: n[0][0], y: n[0][1] }}
            etiket={{ x: n[1][0], y: n[1][1] }}
            metin={v.metin} renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "olcu" && n.length >= 2) {
          return <OlcuCizgi key={i}
            a={{ x: n[0][0], y: n[0][1] }} b={{ x: n[1][0], y: n[1][1] }}
            metin={v.metin} renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "akis" && n.length >= 3) {
          return <AkisOku key={i}
            nokta={n.slice(0, 4).map(([x, y]) => ({ x, y }))}
            renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "sis" && n.length >= 3) {
          return <IsikSisi key={i}
            nokta={n.slice(0, 3).map(([x, y]) => ({ x, y }))}
            renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "ses" && n.length >= 1) {
          return <SesDalgasi key={i}
            merkez={{ x: n[0][0], y: n[0][1] }}
            renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "elektrik" && n.length >= 2) {
          return <Elektrik key={i}
            a={{ x: n[0][0], y: n[0][1] }} b={{ x: n[1][0], y: n[1][1] }}
            renk={renk} bas={bas} sure={s} />;
        }
        /* --- anlatan katman (Anlatim.tsx) ---
           Referans videolardaki dil: etiket karti + parcanin kendi
           renginde parlamasi + sayan rakam. Bunlar AI videosunun
           icinde uretilemiyordu; bkz. ANIMASYON_TARZI.md */
        if (v.tip === "etiket" && n.length >= 2) {
          // Yazi artik sahne yazisindan geliyor; kart METINSIZ cizilir,
          // yani sadece nokta + cizgi. Ayni karede tek yazi kalsin.
          return <EtiketKart key={i}
            hedef={{ x: n[0][0], y: n[0][1] }}
            kart={{ x: n[1][0], y: n[1][1] }}
            baslik="" renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "parca" && n.length >= 2) {
          return <ParcaVurgu key={i}
            merkez={{ x: n[0][0], y: n[0][1] }}
            yaricap={{ x: n[1][0], y: n[1][1] }}
            renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "sayac" && n.length >= 1) {
          // metin "2200 Watt" gibi: bastaki sayi hedef, kalani birim
          const m = /^\s*([\d.,]+)\s*(.*)$/.exec(v.metin || "");
          const hedefSayi = m ? parseFloat(m[1].replace(/\./g, "").replace(",", ".")) : 0;
          return <Sayac key={i}
            yer={{ x: n[0][0], y: n[0][1] }}
            hedef={hedefSayi} birim={m ? m[2] : ""}
            renk={renk} bas={bas} sure={s} />;
        }
        /* --- dagarcik 2: teknik olcu, tarama, kontur, gosterge,
               nabiz, damga, odak (bkz. Anlatim2.tsx) --- */
        if (v.tip === "olcuT" && n.length >= 2) {
          return <OlcuTeknik key={i}
            a={{ x: n[0][0], y: n[0][1] }} b={{ x: n[1][0], y: n[1][1] }}
            metin={v.metin} renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "tarama" && n.length >= 2) {
          return <Tarama key={i}
            a={{ x: n[0][0], y: n[0][1] }} b={{ x: n[1][0], y: n[1][1] }}
            renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "kontur" && n.length >= 2) {
          return <Kontur key={i}
            merkez={{ x: n[0][0], y: n[0][1] }}
            yaricap={{ x: n[1][0], y: n[1][1] }}
            renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "gosterge" && n.length >= 1) {
          const m = /^\s*([\d.,]+)/.exec(v.metin || "");
          const oran = m ? parseFloat(m[1].replace(",", ".")) / 100 : 0.7;
          return <Gosterge key={i}
            merkez={{ x: n[0][0], y: n[0][1] }} oran={oran}
            metin={v.metin} renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "nabiz" && n.length >= 1) {
          return <NabizHalka key={i}
            merkez={{ x: n[0][0], y: n[0][1] }}
            renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "damga" && n.length >= 1) {
          return <Damga key={i}
            merkez={{ x: n[0][0], y: n[0][1] }} metin={v.metin || ""}
            renk={renk} bas={bas} sure={s} />;
        }
        if (v.tip === "odak" && n.length >= 2) {
          return <Odak key={i}
            merkez={{ x: n[0][0], y: n[0][1] }}
            yaricap={{ x: n[1][0], y: n[1][1] }}
            renk={renk} bas={bas} sure={s} />;
        }
        if (["tik", "carpi", "unlem", "soru"].includes(v.tip) && n.length >= 1) {
          return <Isaret key={i}
            merkez={{ x: n[0][0], y: n[0][1] }}
            sekil={v.tip as "tik" | "carpi" | "unlem" | "soru"}
            renk={renk} bas={bas} sure={s} />;
        }
        return null;
      })}

      {/* OZNE KATMANI — vurgularin USTUNDE.
          Taban klip ozneyi zaten gosteriyor; burada ayni ozne alfali
          olarak bir kez daha, vurgularin uzerine biniyor. Sonuc:
          etiket ve cizgi oznenin ARKASINA giriyor (referans
          videolardaki gibi — etiket borunun arkasina gecer). Renk
          taban klip ile birebir ayni hesaplandigi icin kenarda ton
          farki olmuyor; bkz. efekt.py klip_yap.
          Yazi katmani bunun USTUNDE kalir: yazi bir alt yazi, sahnenin
          icinde bir nesne degil. */}
      {/* plan.json'daki onKlip, plan kurulurken METIN olarak yaziliyor
          ("part05/p01_on"); efekt.py bitince kutu bilgisiyle NESNEYE
          cevriliyor. Arada render edilirse o.dizin undefined, o.kare
          NaN oluyor ve Remotion "efekt/undefined/0NaN.webp" istiyor,
          render dusuyordu. Nesne degilse katman cizilmez. */}
      {p.onKlip && typeof p.onKlip === "object" && p.onKlip.dizin
       && p.onKlip.kare > 0 && (() => {
        const o = p.onKlip;
        const no = Math.min(Math.max(0, frame), o.kare - 1);
        const ad = String(no).padStart(4, "0");
        return (
          <Img
            src={staticFile(`efekt/${o.dizin}/${ad}.webp`)}
            style={{
              position: "absolute",
              // Yuzde: kadraj olcusu degisse de yeri kaymasin
              // 2026-11-29: 1440p efektte kadraj 2560x1440 — sabit 1920/1080'e bolununce ozne katmani kayip adam CIFT gorundu
              left: `${(o.x / (o.kadrajEn ?? 1920)) * 100}%`,
              top: `${(o.y / (o.kadrajBoy ?? 1080)) * 100}%`,
              width: `${(o.en / (o.kadrajEn ?? 1920)) * 100}%`,
              height: `${(o.boy / (o.kadrajBoy ?? 1080)) * 100}%`,
            }}
          />
        );
      })()}

      {/* KOSE KARTLARI — ozne katmaninin USTUNDE.
          Bunlar sahneye ait degil, arayuz; oznenin arkasinda kalirlarsa
          okunmuyorlar. Zamanlama ve renk kurallari yukaridakiyle ayni. */}
      {p.vurgu.filter(v => UST_TUR.includes(v.tip) || v.tip === "cagri")
              .map((v, i) => {
        const n = kilitli(v.noktalar);
        const bas = S(v.bas ?? (0.5 + i * 1.15));
        const sure = S(v.sure ?? 0)
          || Math.max(S(1.8), durationInFrames - bas - S(0.35));
        // 09: tam ekran ust sahneler (galeri/kart/sayfa) planin SONUNA kadar kalir; erken kapaninca alttaki sahne bir an gorunuyordu
        const tamEkran = ["galeri", "amazonkart", "dokuman", "ikili", "akis"].includes(v.tip);
        const s = tamEkran ? Math.max(S(0.6), durationInFrames - bas)
          : Math.min(sure, Math.max(S(0.6), durationInFrames - bas - S(0.2)));
        const parca = (v.metin ?? "").split("|").map(x => x.trim());
        const cRenk = (v.renk as string) ?? "amber";
        if (!n.length) return null;
        const yer = { x: n[0][0], y: n[0][1] };

        // Cagri'nin yalniz PANELI; halka ve cizgi yukarida, oznenin
        // altinda cizildi. Kart bitkinin/adamin arkasinda kalmasin.
        {
          const hz = heizAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? vitalAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? rohrAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            // 07: beyaz zeminli urun videosu / urun sahnesinde ince tarzin golgesi gri leke
            // gibi duruyordu -> orada koyu zeminli 05 Vital kutusu
            // urun videosu artik kuculup saga kayiyor, arkasi koyu bulanik -> ince tarz orada da okunuyor
            ?? pulsoxAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? starthilfeAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? steckdoseAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? inhalatorAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? budsAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? badAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? blutdruckAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? gasAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? watchAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? ladeAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? waageAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? streuAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? feuchtAnimasyon(v.tip, `u${i}`, yer, parca, bas, s)
            ?? belgeselAnimasyon(v.tip, `u${i}`, parca, bas, s);
          if (hz) return hz;
        }
        if (v.tip === "cagri") {
          if (n.length < 2) return null;
          return <TeknikCagri key={`u${i}`} katman="ust"
            hedef={{ x: n[0][0], y: n[0][1] }}
            kart={{ x: n[1][0], y: n[1][1] }}
            deger={parca[0] || "—"} birim={parca[1]} alt={parca[2]}
            renk={cRenk as never} bas={bas} sure={s} />;
        }
        if (v.tip === "liste") {
          return <NumaraliListe key={`u${i}`} yer={yer}
            maddeler={parca.filter(Boolean)}
            renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "puan") {
          return <PuanYildiz key={`u${i}`} yer={yer}
            puan={sayiOku(parca[0]).deger} enCok={Number(parca[1]) || 5}
            alt={parca[2]} renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "cubuk") {
          return <VeriCubugu key={`u${i}`} yer={yer}
            oran={Math.min(1, Math.max(0, Number(parca[3] ?? 0.75)))}
            deger={sayiOku(parca[0]).deger} ondalik={sayiOku(parca[0]).ondalik} birim={parca[1]} alt={parca[2]}
            renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "karsilastirma") {
          return <Karsilastirma key={`u${i}`} yer={yer}
            solAd={parca[0] || "A"} solDeger={sayiOku(parca[1]).deger}
            sagAd={parca[2] || "B"} sagDeger={sayiOku(parca[3]).deger}
            ondalik={Math.max(sayiOku(parca[1]).ondalik, sayiOku(parca[3]).ondalik)}
            birim={parca[4]} renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "sure") {
          return <SureHalkasi key={`u${i}`} yer={yer}
            deger={parca[0] || "—"} birim={parca[1]} alt={parca[2]}
            oran={parca[3] ? Number(parca[3]) : 1}
            renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "uyari") {
          return <UyariSeridi key={`u${i}`} yer={yer}
            metin={parca[0] || ""} renk={cRenk} bas={bas} sure={s} />;
        }
        if (v.tip === "damga") {
          return <Damga key={`u${i}`} merkez={yer} metin={v.metin}
            renk={VARSAYILAN_RENK.damga ?? "rgba(255,186,64,0.98)"}
            bas={bas} sure={s} />;
        }
        if (v.tip === "sayac" ) {
          return <Sayac key={`u${i}`} yer={yer} hedef={Number(parca[0]) || 0}
            birim={parca[1] ?? ""} renk={ANLATIM_RENK.notr}
            bas={bas} sure={s} />;
        }
        if (v.tip === "gosterge") {
          return <Gosterge key={`u${i}`} merkez={yer} metin={v.metin}
            renk={VARSAYILAN_RENK.gosterge ?? "rgba(255,186,64,0.98)"}
            bas={bas} sure={s} />;
        }
        return null;
      })}

      {/* Sahne yazisi
          Planda isaret eden bir vurgu varsa yazi ONUN ucuna oturur ve
          vurgu cizilip bittikten SONRA girer: once animasyon, sonra
          yazi. Boylece ayni karede iki ayri yazi olmaz — eskiden
          sahne yazisi bir kosede, vurgunun etiketi baska bir kosede
          ayni seyi soyluyordu. */}
      {p.yazi && (() => {
        // Yalniz 'etiket': onun 2. noktasi KARTIN YERIDIR. 'olcu'nun
        // 2. noktasi okun diger ucudur, yazi oraya oturtulursa kadrajin
        // disina tasiyor.
        const isaret = p.vurgu.find(
          v => v.tip === "etiket" && (v.noktalar?.length ?? 0) > 1);
        // Kutu KOSEDE durur (yuz tespitli secim, guvenli), ama
        // gosterdigi seye kendi ince cizgisini cizer: "kucuk kutu,
        // cizgiyle geliyor". Hedef, plandaki ilk vurgunun noktasi.
        const kartNoktasi = undefined;
        const ilkVurgu = p.vurgu.find(v => (v.noktalar?.length ?? 0) > 0);
        /* Cizginin ucu once YAZININ KENDI noktasi (plan_kur.yazi.hedef,
           silinen grafigin noktasindan gelir), yoksa plandaki ilk
           grafigin noktasi. Eskiden yalniz grafige bakiliyordu; yazili
           planlarda grafik olmadigi icin cizgi hic cizilmiyordu. */
        const yh = (p.yazi as { hedef?: { x: number; y: number } }).hedef;
        // Cizgi resimle birlikte hareket etsin (duz resimde kilitli donusum)
        const yhK = yh ? kilitli([[yh.x, yh.y]])[0] : undefined;
        const hedefNokta = (yhK ? { x: yhK[0], y: yhK[1] } : undefined) ?? (ilkVurgu
          ? { x: ilkVurgu.noktalar[0][0], y: ilkVurgu.noktalar[0][1] }
          : undefined);
        /* KELIME SENKRONU — yazi, o sozcuk agizdan cikarken girsin.
           plan.json'daki yazi.bas, planin BASINDAN kac saniye sonra
           girecegini soyler; hat\yazi_senkron.py onu kelime kelime
           zaman damgasindan hesapliyor. Yoksa eski davranis: isaret
           eden bir vurgu varsa 1,5 sn (once animasyon, sonra yazi),
           yoksa 0,4 sn.

           Capa bulunamayan planda yazi.bas yazilmaz; orada yazinin
           plan basinda girmesi, yanlis saniyede girmesinden iyidir. */
        /* YAZI–GORUNTU BAGI. Kullanici: "yazi gelen resimle gelsin,
           resim durunca yazi kayarak gitsin — bunu cesitlendir."
           Dort kalip sirayla donuyor; yazi.bas (soze oturan uc yazi)
           varsa o oncelikli, capa zamani kalibi ezmez. */
        const kalip = YAZI_KALIP[sira % YAZI_KALIP.length];
        const kalipGecikme = [0, 0, planGecisKare(sira, fps, yum) + S(0.15),
                              S(1.1)][kalip];
        /* YAPISIK PLANDA YAZI RESMIN USTUNDE GELIR. Kullanici:
           "resim gelirken yazi da beraberinde gelmeli". Yazi bu
           AbsoluteFill'in icinde cizildigi icin planin kayma
           donusumunu zaten tasiyor; yeter ki ilk kareden gorunur
           olsun ve kendi giris animasyonunu oynatmasin — yoksa iki
           hareket ust uste biner. Soze oturan yazida (yazi.bas)
           capa onceliklidir. */
        const yapisikPlan = planYapisikMi(sira, yum) && !ilk;
        const gecikme = p.yazi.bas != null
          ? Math.min(S(p.yazi.bas), Math.max(0, durationInFrames - S(1.5)))
          : yapisikPlan ? 0
          : Math.min(kalipGecikme, Math.max(0, durationInFrames - S(1.6)));
        const yaziHareket = (yapisikPlan && p.yazi.bas == null)
          ? "yapisik" : ((p.yazi.hareket as YaziHareket) ?? "kayan");
        return (
          <SahneYazi
            metin={p.yazi.metin}
            yer={p.yazi.yer}
            nokta={kartNoktasi}
            hedef={hedefNokta}
            fontNo={p.yazi.fontNo ?? 0}
            renkNo={p.yazi.renkNo ?? 0}
            hareket={yaziHareket as YaziHareket}
            sira={p.yazi.sira ?? 0}
            bas={gecikme}
            sure={Math.max(S(1.2), durationInFrames - gecikme - S(0.3))}
          />
        );
      })()}

      <AbsoluteFill style={{
        background: "radial-gradient(84% 78% at 50% 48%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.42) 100%)",
      }} />
    </AbsoluteFill>
  );
};

/* Eski sahne yazisi bileseni kaldirildi: artik SahneYazi.tsx
   kullaniliyor (5 font, 5 renk, 5 animasyon, 8 kose). */

/* ---------------- katmanlar ---------------- */

const KatmanCiz: React.FC<{ k: Katman; b: Bolum; fps: number }> = ({ k, b, fps }) => {
  const bas = Math.round((k.bas - b.bas) * fps);
  const sure = Math.round(k.sure * fps);
  if (k.tip === "baslik" && b.no) {
    return <PartBasligi numara={b.no} urun={b.urun ?? ""} rol={b.rol ?? ""}
                        bas={bas} sure={sure} ikinciGelis={!!k.ikinci} />;
  }
  if (k.tip === "etiket") {
    return <TeknikEtiket maddeler={b.etiket ?? []} bas={bas} sure={sure} />;
  }
  if (k.tip === "altbant") {
    return <AltBant metin={k.metin ?? ""} bas={bas} sure={sure} />;
  }
  if (k.tip === "abone") {
    return <AboneOl bas={bas} sure={sure} olcek={0.82} />;
  }
  // 08: part basi buyuk urun adi girisi (kullanici: "afilli ama abartisiz")
  if (k.tip === "urunadi" && (k as { kart?: boolean }).kart && b.no) {
    // TV belgeseli bolum acilisi (2026-12-01): "05" + ad + rol/alt baslik; 2,6 sn sonra sahneye acilir
    return <Sequence from={bas} durationInFrames={Math.round(2.6 * fps)}>
      <BolumKarti no={String(b.no)} baslik={k.metin ?? b.urun ?? ""} alt={k.metin && b.urun && k.metin.toUpperCase() !== String(b.urun).toUpperCase() ? String(b.urun) : b.rol} sure={Math.round(2.6 * fps)} /></Sequence>;
  }
  if (k.tip === "urunadi") {
    return <UrunAdi ad={k.metin ?? b.urun ?? ""} alt={(k as { alt?: string }).alt ?? b.rol} ust={(k as { ust?: number }).ust} bas={bas} sure={sure} />;   // alt: imza cumlesinin 2. satiri (10)
  }
  return null;
};

/* plan.video.gorunum: "hafif" (varsayilan, 2026-12-01 secildi) | "guclu" | "yok" */
const gorunum = (plan: PlanDosyasi) => GORUNUM[(plan.video as { gorunum?: string }).gorunum ?? "hafif"] ?? GORUNUM.hafif;

/* ---------------- koku ---------------- */

export const Video: React.FC<{ plan: PlanDosyasi; kaydir: number }> = ({ plan, kaydir }) => {
  const { fps } = useVideoConfig();
  dilAyarla(plan.video.dil);
  temaAyarla((plan.video as { tema?: string }).tema);
  const F = (sn: number) => Math.round((sn - kaydir) * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FontTanimi />
      <style>{`
        @font-face {
          font-family: 'Dancing';
          src: url('${staticFile("DancingScript.ttf")}') format('truetype');
          font-weight: 400 700;
        }
      `}</style>

      {plan.bolumler.map((b, bi) => (
        <Sequence key={bi} from={F(b.bas)}
                  durationInFrames={Math.max(1, Math.round((b.bit - b.bas) * fps))}>
          {/* GECIS — her plan bir SONRAKININ uzerine BINER.
              Plan kendi suresinden GECIS kare FAZLA mount kalir;
              sonraki plan onun ustunde acilir. Boylece iki goruntu
              bir an birlikte gorunur: capraz gecis.
              Eskiden plan tam suresinde bitiyor ve araya karartma
              konuyordu — o gecis degil, gecis yoklugunun ortulmesiydi. */}
          {/* 3B panel gecisinde (takas) panellerin arkasi: koyu studyo zemini, yansima bunun ustunde gorunur */}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2b2f36 0%, #111317 55%, #050607 100%)" }} />
          {/* PROFESYONEL GORUNUM (2026-12-01, kullanici "2"): ortak film tonu sahnelerin USTUNE, yazilarin ALTINA */}
          <AbsoluteFill style={{ filter: b.tur !== "intro" ? renkFiltre(gorunum(plan).renk) : undefined }}>
          <BantSarici b={b}>
          {b.planlar.map((p, pi) => (
            <Sequence key={pi} from={Math.round((p.bas - b.bas) * fps)}
                      durationInFrames={Math.max(
                        1,
                        Math.round((p.bit - p.bas) * fps)
                        + (pi < b.planlar.length - 1
                           ? ((b.planlar[pi + 1] as { giris?: string }).giris === "takas" ? Math.round(fps * TAKAS_SURE)
                              : planGecisKare(pi + 1, fps, kisaPlan(b.planlar))) : 0))}>
              <PlanSahne p={p} ilk={pi === 0} sira={pi} yum={kisaPlan(b.planlar)}
                         sonMu={pi === b.planlar.length - 1}
                         sonrakiGiris={(b.planlar[pi + 1] as { giris?: string } | undefined)?.giris} />
            </Sequence>
          ))}
          </BantSarici>
          {b.tur !== "intro" && <Renklendirme g={gorunum(plan).renk} />}
          </AbsoluteFill>
          {/* film dokusu: gren, vinyet, plan kesimlerinde gecen sicak isik. gorunum "yok" ise eski hafif doku */}
          {b.tur !== "intro" && (gorunum(plan).doku > 0
            ? <FilmDokusu2 doz={gorunum(plan).doku} bant={gorunum(plan).bant}
                           kesimler={b.planlar.slice(1).map(p => Math.round((p.bas - b.bas) * fps))} />
            : <FilmDokusu bant={0} sizma={0.6} />)}
          <BolumSesleri liste={sesListesi(b as never, UST_TUR)} fps={fps} />
          {/* SAHNE YAZILARI — PLANDAN BAGIMSIZ KATMAN.
              Eskiden yazi planin icinde cizilirdi: her planin bir
              yazisi vardi ve yazi plan basladiginda girerdi. Partta
              41 plan, 41 yazi; konusma ise plan izgarasina uymuyor,
              o yuzden yazi anlattigi sozden bir plan geri/ileri
              kaliyordu. Artik yazinin kendi MUTLAK saniyesi var
              (hat\yazi_senkron.py kelime zaman damgasindan buluyor)
              ve hangi plan ekrandaysa onun uzerine biniyor. */}
          {(b.yazilar ?? []).map((y, yi) => (
            <Sequence key={`y${yi}`}
                      from={Math.max(0, Math.round((y.bas - b.bas) * fps))}
                      durationInFrames={Math.max(1, Math.round(y.sure * fps))}>
              <SahneYazi
                metin={y.metin}
                yer={y.yer}
                hedef={y.hedef}
                fontNo={y.fontNo ?? 0}
                renkNo={y.renkNo ?? 0}
                hareket={(y.hareket as YaziHareket) ?? "float_in"}
                sira={y.sira ?? 0}
                bas={0}
                sure={Math.max(1, Math.round(y.sure * fps))}
              />
            </Sequence>
          ))}
          {b.katmanlar.map((k, ki) => (
            <KatmanCiz key={`k${ki}`} k={k} b={b} fps={fps} />
          ))}
        </Sequence>
      ))}

      {/* Kose rozeti — bastan sona */}
      <div style={{
        position: "absolute", left: 28, top: 24, width: 104, height: 104,
        opacity: 0.93, filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.6))",
      }}>
        <Img src={staticFile("logo_kose.png")} style={{ width: "100%", height: "100%" }} />
      </div>
    </AbsoluteFill>
  );
};
