# 10 Steckdose — tam ekran animasyon icerigi (hat/iskelet.py sirayla yerlestirir). Koordinatlar resme bakilarak verildi.
U = "urunsahne/"
def A(p, *ks): return ";".join(f"{U}amz_part{p}_{k}.png" for k in ks)

ICERIK = {
"part01": {
  "ad": "Tapo P110",
  "urun": {"resim": U + "part01.png", "oran": 918 / 1200, "nokta": {"huzme": [0.5, 0.15]}},
  "galeri": [f"TAPO P110 · WAS DIE SEITE SAGT|{A('01', 0, 1, 2, 3)}",
             f"ALLE FÜNF · EINE FRAGE|{U}amz_part05_0.png;{U}amz_part04_0.png;{U}amz_part03_0.png;{U}amz_part02_0.png;{U}amz_part01_0.png"],
  "amazonkart": [
    f"{U}amz_part01_0.png|582|557|0.67|0.32|VERBRAUCH LIVE|ECHTZEIT IN DER APP",
    f"{U}amz_part01_3.png|582|553|0.62|0.63|MAX 3680 W · 16 A|SO STEHT ES AUF DEM GEHÄUSE",
    f"{U}amz_part01_0.png|582|557|0.78|0.65|7 TAGE: 0,2 kWh|WISSEN, BEVOR DER BRIEF KOMMT",
  ],
  "urunsahne": [
    {"etiket": {"metin": "OHNE GATEWAY", "alt": "DIREKT INS WLAN"}, "vurgu": "ampererechnung 4,16 | 16|230|3680|IM TEXT: 16 A × 230 V"},
    {"cagrilar": [{"metin": "16 A", "alt": "TEXT · 2 VON 3 STELLEN", "nokta": [0.5, 0.35]},
                  {"metin": "7,5 A", "alt": "TABELLE · NUR 1 STELLE", "nokta": [0.5, 0.7]}], "vurgu": "wattgrenze 4,16 | 3680|2000|HEIZLÜFTER|LAUT TEXT: PASST"},
    {"etiket": {"metin": "AUCH UNTER 3 W", "alt": "DIE KLEINEN WERTE"}, "vurgu": "egik 4,14 | STANDBY IM JAHR|1 GERÄT:26:kWh;5 GERÄTE:130:kWh:*"},
  ],
  "ikili": [
    f"{U}amz_part01_0.png|{U}amz_part01_1.png|LIVE-VERBRAUCH · ZEITPLÄNE|ALLES IN DER TAPO-APP",
    f"{U}amz_part01_2.png|{U}amz_part01_0.png|TIMER · VERLAUF|AUCH FÜR DEN HEIZLÜFTER",
    f"{U}amz_part01_1.png|{U}amz_part01_3.png|EINSTECKEN · APP · MESSEN|OHNE GATEWAY, OHNE BASTELEI",
  ],
  "akis": [
    f"582|553|0.83|0.50|LANGLEBIG|ERSATZTEILE 7 JAHRE LAUT SEITE|0|{A('01', 3, 0, 1, 2)}",
    f"582|557|0.5|0.5|P110 MISST · P100 NICHT|AUF DIE ZEHN AM ENDE ACHTEN|0|{A('01', 0, 1, 2, 3)}",
  ],
  "dokuman": [
    "Tapo P110 WLAN Steckdose mit Energiemessung, Smart Home Steckdose, max. 16 A / 3680 W|Marke: Tapo;Strombelastbarkeit: 7,5 Ampere;"
    "Leistung: 3680 Watt;Spannung: 230 Volt;Steckertyp: Typ F|1|7,5 Ampere|7,5 A|IM TEXT: 16 A|Produktinformationen|urunsahne/part01.png|www.amazon.de|16.855 Bewertungen",
    "Tapo P110 WLAN Steckdose mit Energiemessung, Smart Home Steckdose, max. 16 A / 3680 W|Marke: Tapo;Strombelastbarkeit: 7,5 Ampere;"
    "Leistung: 3680 Watt;Spannung: 230 Volt;Steckertyp: Typ F|2|3680 Watt|3.680 W|ABER 7,5 A × 230 V ≈ 1.725 W|Produktinformationen|urunsahne/part01.png|www.amazon.de|16.855 Bewertungen",
  ],
},
"part02": {
  "ad": "Sonoff Zigbee",
  "urun": {"resim": U + "part02.png", "oran": 766 / 1200, "nokta": {"huzme": [0.5, 0.15]}},
  "galeri": [f"SONOFF ZIGBEE · WAS DIE SEITE SAGT|{A('02', 1, 2, 3, 4)}",
             f"NÄCHSTER PLATZ · TAPO P110|{A('01', 0, 1, 2, 3)}"],
  "amazonkart": [
    f"{U}amz_part02_0.png|563|536|0.32|0.42|ZIGBEE|BRAUCHT EIN GATEWAY",
    f"{U}amz_part02_2.png|626|601|0.22|0.48|ZEITPLAN|UM 5 AN, UM 11 AUS",
    f"{U}amz_part02_4.png|628|607|0.08|0.42|16 A|16 × 230 V = 3.680 W",
  ],
  "urunsahne": [
    {"cagrilar": [{"metin": "ZIGBEE", "alt": "GATEWAY NÖTIG", "nokta": [0.5, 0.35]}, {"metin": "83 g", "alt": "5 × 5 CM", "nokta": [0.5, 0.7]}]},
    {"etiket": {"metin": "FUNKTIONIERT MIT ALEXA", "alt": "OFFIZIELL GEPRÜFT"}},
    {"etiket": {"metin": "ZIGBEE-REPEATER", "alt": "JEDE SONOFF STÄRKT DAS NETZ"}, "vurgu": "wattgrenze 4,16 | 3680|2000|HEIZLÜFTER|3.680 W REICHEN"},
  ],
  "ikili": [
    f"{U}amz_part02_3.png|{U}amz_part02_2.png|LIVE · TAG · WOCHE · MONAT|IN DER EWELINK-APP",
    f"{U}amz_part02_1.png|{U}amz_part02_4.png|KLEIN · 83 G|AMAZONS TIPP",
    f"{U}amz_part02_0.png|{U}amz_part02_3.png|ZIGBEE ODER WLAN?|EHRLICH ZU SICH SEIN",
  ],
  "akis": [
    f"563|536|0.83|0.58|ÜBERLASTSCHUTZ|SCHALTET BEI ZU HOHEM STROM AB|0|{A('02', 0, 1, 2, 3, 4)}",
    f"628|607|0.5|0.5|16 A UND 4.000 W?|DIE TABELLE RUNDET|0|{A('02', 4, 3, 2, 1, 0)}",
  ],
  "dokuman": [
    "SONOFF S60ZBTPF Zigbee Smart Steckdose mit Strommessung, 16 A, Funktioniert mit Alexa|Marke: SONOFF;Stromstärke: 16 A;Leistung: 4000 Watt;"
    "Material der Kontakte: Aluminium;Gewicht: 83 g|2|4000 Watt|4.000 W|16 A × 230 V = 3.680 W|Produktinformationen|urunsahne/part02.png|www.amazon.de|1.362 Bewertungen",
    "SONOFF S60ZBTPF Zigbee Smart Steckdose mit Strommessung, 16 A, Funktioniert mit Alexa|Marke: SONOFF;Stromstärke: 16 A;Leistung: 4000 Watt;"
    "Material der Kontakte: Aluminium;Gewicht: 83 g|3|Aluminium|ALU|BEI DEN ANDEREN: KUPFER|Produktinformationen|urunsahne/part02.png|www.amazon.de|1.362 Bewertungen",
  ],
},
"part03": {
  "ad": "Eightree Mini",
  "urun": {"resim": U + "part03.png", "oran": 1073 / 1200, "nokta": {"huzme": [0.5, 0.15]}},
  "galeri": [f"EIGHTREE MINI · WAS DIE SEITE SAGT|{A('03', 0, 1, 3, 4)}",
             f"NÄCHSTER PLATZ · SONOFF ZIGBEE|{A('02', 1, 2, 3, 4)}"],
  "amazonkart": [
    f"{U}amz_part03_0.png|627|612|0.13|0.83|KOMPAKTES DESIGN|BLOCKIERT KEINE NACHBARN",
    f"{U}amz_part03_4.png|633|603|0.13|0.94|WORKS WITH ALEXA?|AMAZON: NICHT ZERTIFIZIERT",
    f"{U}amz_part03_1.png|631|607|0.29|0.47|1500 W|LIVE PRO GERÄT",
  ],
  "urunsahne": [
    {"cagrilar": [{"metin": "4,4 cm", "alt": "MINI", "nokta": [0.5, 0.35]}, {"metin": "16 A", "alt": "BLOCKIERT NICHTS", "nokta": [0.5, 0.7]}]},
    {"etiket": {"metin": "2,4 GHz", "alt": "NUR DIESES BAND"}},
    {"etiket": {"metin": "FÜR VOLLE LEISTEN", "alt": "JEDER PLATZ ZÄHLT"}},
  ],
  "ikili": [
    f"{U}amz_part03_1.png|{U}amz_part03_3.png|TAGESVERBRAUCH · TRENDS|IN DER SMART-LIFE-APP",
    f"{U}amz_part03_0.png|{U}amz_part03_2.png|4ER-PACK|FAST WIE ANTELA PRO STÜCK",
    f"{U}amz_part03_3.png|{U}amz_part03_1.png|MEHRERE GERÄTE MESSEN|NEBENEINANDER",
  ],
  "akis": [
    f"627|590|0.27|0.6|SMART LIFE|DIESELBE APP WIE PLATZ VIER|0|{A('03', 2, 0, 1, 3, 4)}",
    f"627|612|0.5|0.5|3.680 W|DIE GLEICHE GRENZE WIE PLATZ VIER|0|{A('03', 1, 3, 0, 4, 2)}",
  ],
  "dokuman": [
    "EIGHTREE WLAN Steckdose Mini ET24, TÜV-zertifiziert, 16 A, Smart Life|Marke: EIGHTREE;Maße: 5,1 × 5,2 cm;Stromstärke: 16 A;"
    "Leistung: 3680 Watt;Schutzart: IP00|4|IP00|IP00|NUR TROCKENE RÄUME|Produktinformationen|urunsahne/part03.png|www.amazon.de|9.581 Bewertungen",
    "EIGHTREE WLAN Steckdose Mini ET24, TÜV-zertifiziert, 16 A, Smart Life|Marke: EIGHTREE;Maße: 5,1 × 5,2 cm;Stromstärke: 16 A;"
    "Leistung: 3680 Watt;Schutzart: IP00|1|5,1 × 5,2 cm|5,1 cm|IM TEXT: 4,4 × 4,4 CM|Produktinformationen|urunsahne/part03.png|www.amazon.de|9.581 Bewertungen",
  ],
  "canli": [
    {"cagrilar": [{"metin": "4,4 cm", "alt": "LAUT TEXT"}, {"metin": "5,1 cm", "alt": "LAUT TABELLE"}, {"metin": "1 cm", "alt": "DER UNTERSCHIED"}]},
    {"cagrilar": [{"metin": "", "deger": 16, "birim": " A", "alt": "WIE PLATZ VIER"}, {"metin": "", "deger": 3680, "birim": " W", "alt": "AUCH FÜR DEN HEIZLÜFTER"},
                  {"metin": "MINI", "alt": "BLOCKIERT NICHTS"}], "panel": {"baslik": "VERBRAUCH LIVE", "deger": 1850, "birim": "W"}},
    {"cagrilar": [{"metin": "TÜV", "alt": "LAUT TITEL"}, {"metin": "KEINE NUMMER", "alt": "KEIN PRÜFZEICHEN GENANNT"}]},
    {"cagrilar": [{"metin": "2,4 GHz", "alt": "NUR DIESES BAND"}, {"metin": "IP00", "alt": "NUR TROCKENE RÄUME"}, {"metin": "", "deger": 40, "birim": " °C", "alt": "MAXIMAL"}]},
    {"cagrilar": [{"metin": "3 FARBEN", "alt": "WEISS · SCHWARZ · MATT"}, {"metin": "1 · 2 · 4", "alt": "STÜCK PRO PACK"}, {"metin": "GARANTIE?", "alt": "KEINE ANGABE"}]},
    {"cagrilar": [{"metin": "4,4 cm", "alt": "PASST FAST ÜBERALL"}, {"metin": "5,1 cm", "alt": "WIRD EVTL. ENG"}]},
    {"cagrilar": [{"metin": "SMART LIFE", "alt": "IN EINER MINUTE DRIN"}, {"metin": "4 STÜCK", "alt": "GANZES WOHNZIMMER"},
                  {"metin": "", "deger": 9581, "birim": "", "alt": "BEWERTUNGEN"}], "panel": {"baslik": "VERBRAUCH LIVE", "deger": 640, "birim": "W"}},
  ],
},
"part04": {
  "ad": "Antela WLAN",
  "urun": {"resim": U + "part04.png", "oran": 857 / 1200, "nokta": {"huzme": [0.5, 0.15]}},
  "galeri": [f"ANTELA · WAS DIE SEITE SAGT|{A('04', 0, 1, 3, 4)}",
             f"NÄCHSTER PLATZ · EIGHTREE MINI|{A('03', 0, 1, 3, 4)}"],
  "amazonkart": [
    f"{U}amz_part04_1.png|578|552|0.86|0.62|VERBRAUCH AM HANDY|ABER ERST AB 3 W",
    f"{U}amz_part04_3.png|582|552|0.52|0.48|ZEITPLAN|KAFFEEMASCHINE · TROCKNER",
    f"{U}amz_part04_4.png|576|550|0.38|0.22|NUR 2,4 GHz|STEHT SOGAR AUF DEM BILD",
  ],
  "urunsahne": [
    {"cagrilar": [{"metin": "3 Wh", "alt": "ANZEIGE ERST AB HIER", "nokta": [0.5, 0.35]}, {"metin": "< 3 W", "alt": "UNSICHTBAR", "nokta": [0.5, 0.7]}]},
    {"etiket": {"metin": "NICHT ZERTIFIZIERT", "alt": "FÜR ALEXA"}},
    {"etiket": {"metin": "4ER-PACK", "alt": "GÜNSTIGSTE PRO STÜCK"}},
  ],
  "ikili": [
    f"{U}amz_part04_0.png|{U}amz_part04_1.png|16 A · 3.680 W|AUCH DER GROSSE HEIZLÜFTER",
    f"{U}amz_part04_2.png|{U}amz_part04_0.png|KOMPATIBEL ≠ ZERTIFIZIERT|ALEXA: ZWEITER BLICK",
    f"{U}amz_part04_1.png|{U}amz_part04_3.png|GROSSE VERBRAUCHER|DA ZÄHLEN 3 W NICHT",
  ],
  "akis": [
    f"696|587|0.27|0.58|16 A · 3.680 W|LAUT SEITE|0|{A('04', 0, 1, 2, 3, 4)}",
    f"696|587|0.5|0.5|IP20 · BIS 35 °C|NUR FÜR DRINNEN|0|{A('04', 4, 3, 2, 1, 0)}",
  ],
  "dokuman": [
    "Antela WLAN Steckdose mit Strommessung, 16 A 3680 W, 4er Pack, Smart Life / Tuya|Marke: Antela;Anzeige: ab 3 Wh;Stromstärke: 16 A;"
    "Leistung: 3680 Watt;Schutzart: IP20|1|ab 3 Wh|3 Wh|GEMEINT: 3 WATT|Produktinformationen|urunsahne/part04.png|www.amazon.de|17.232 Bewertungen",
    "Antela WLAN Steckdose mit Strommessung, 16 A 3680 W, 4er Pack, Smart Life / Tuya|Marke: Antela;Anzeige: ab 3 Wh;Stromstärke: 16 A;"
    "Leistung: 3680 Watt;Schutzart: IP20|4|IP20|IP20|NUR FÜR DRINNEN|Produktinformationen|urunsahne/part04.png|www.amazon.de|17.232 Bewertungen",
  ],
  "canli": [
    {"cagrilar": [{"metin": "ROTE LÄMPCHEN", "alt": "STROM, DEN MAN NICHT SIEHT"}, {"metin": "< 3 W", "alt": "ZEIGT DIE ANTELA NICHT"}], "panel": {"baslik": "VERBRAUCH LIVE", "deger": 2, "birim": "W"}},
    {"cagrilar": [{"metin": "", "deger": 16, "birim": " A", "alt": "STÄRKEN ZUERST"}, {"metin": "", "deger": 3680, "birim": " W", "alt": "GROSSER HEIZLÜFTER PASST"}]},
    {"cagrilar": [{"metin": "", "deger": 4000, "birim": "+", "alt": "KÄUFE IM LETZTEN MONAT"}, {"metin": "PLATZ 7", "alt": "IN DER KATEGORIE"}, {"metin": "4,3 ★", "alt": "17.232 BEWERTUNGEN"}]},
    {"cagrilar": [{"metin": "SMART LIFE", "alt": "ODER TUYA SMART"}, {"metin": "ZEITPLÄNE", "alt": "KAFFEE · TROCKNER"}]},
    {"cagrilar": [{"metin": "2 JAHRE", "alt": "HERSTELLERGARANTIE"}, {"metin": "", "deger": 100, "birim": " g", "alt": "PRO STECKDOSE"}, {"metin": "IP20", "alt": "NUR DRINNEN"}]},
    {"cagrilar": [{"metin": "2,4 GHz", "alt": "NUR DIESES BAND"}, {"metin": "1 KLICK", "alt": "IM ROUTER EINSCHALTEN"}]},
    {"cagrilar": [{"metin": "4 STÜCK", "alt": "GÜNSTIG"}, {"metin": "HEIZLÜFTER", "alt": "WASCHMASCHINE · TROCKNER"}], "panel": {"baslik": "VERBRAUCH LIVE", "deger": 2000, "birim": "W"}},
  ],
},
"part05": {
  "ad": "Shelly Plug S Gen3",
  "urun": {"resim": U + "part05.png", "oran": 1481 / 1200, "olcu": [4.4, 7], "nokta": {"huzme": [0.5, 0.15]}},
  "galeri": [f"SHELLY PLUG S GEN3 · WAS DIE SEITE SAGT|{A('05', 0, 1, 2, 3)}",
             f"NÄCHSTER PLATZ · ANTELA|{A('04', 0, 1, 3, 4)}"],
  "amazonkart": [
    f"{U}amz_part05_2.png|647|616|0.5|0.2|12 A · 2.500 W|DIE GRENZE DER SHELLY",
    f"{U}amz_part05_0.png|652|621|0.18|0.64|MATTER|ZERTIFIZIERT",
    f"{U}amz_part05_2.png|647|616|0.3|0.3|MEHRFARBIGE LED|ZEIGT, WAS LOS IST",
  ],
  "urunsahne": [
    {"cagrilar": [{"metin": "2.500 W", "alt": "GRENZE", "nokta": [0.5, 0.35]}, {"metin": "12 A", "alt": "LAUT SEITE", "nokta": [0.5, 0.7]}]},
    {"etiket": {"metin": "SKRIPTE · MQTT", "alt": "FÜR BASTLER"}},
  ],
  "ikili": [
    f"{U}amz_part05_2.png|{U}amz_part05_1.png|MISST MEHR|STROM · SPANNUNG · TEMPERATUR",
    f"{U}amz_part05_0.png|{U}amz_part05_3.png|KLEINSTE DER LISTE|44 × 44 MM",
  ],
  "akis": [
    f"647|621|0.6|0.82|< 1 W|EIGENVERBRAUCH LAUT SEITE|0|{A('05', 3, 0, 1, 2)}",
    f"647|616|0.5|0.5|2.500 W|DIE GRENZE DER SHELLY|0|{A('05', 2, 1, 0, 3)}",
  ],
  "dokuman": [
    "Shelly Plug S Gen3, WLAN & Bluetooth Smart Steckdose mit Strommessung, Matter, Heizen|Marke: Shelly;Max. Strom: 12 A;Max. Leistung: 2500 W;"
    "Eigenverbrauch: < 1 W;Maße: 44 × 44 × 70 mm|3|< 1 W|< 1 W|NUR HIER ANGEGEBEN|Produktinformationen|urunsahne/part05.png|www.amazon.de|1.536 Bewertungen",
    "Shelly Plug S Gen3, WLAN & Bluetooth Smart Steckdose mit Strommessung, Matter, Heizen|Marke: Shelly;Max. Strom: 12 A;Max. Leistung: 2500 W;"
    "Eigenverbrauch: < 1 W;Maße: 44 × 44 × 70 mm|2|2500 W|2.500 W|DARÜBER: AUS|Produktinformationen|urunsahne/part05.png|www.amazon.de|1.536 Bewertungen",
  ],
  "canli": [
    {"cagrilar": [{"metin": "HEIZEN", "alt": "STEHT IM TITEL"}, {"metin": "2.500 W", "alt": "IST DIE GRENZE"}]},
    {"cagrilar": [{"metin": "", "deger": 2000, "birim": " W", "alt": "TYPENSCHILD"}, {"metin": "", "deger": 2500, "birim": " W", "alt": "STECKDOSE"}], "panel": {"baslik": "VERBRAUCH LIVE", "deger": 2000, "birim": "W"}},
    {"cagrilar": [{"metin": "< 1 W", "alt": "EIGENVERBRAUCH"}, {"metin": "ÜBERHITZUNG", "alt": "AUCH DAGEGEN GESCHÜTZT"}]},
    {"cagrilar": [{"metin": "BLUETOOTH", "alt": "SCHNELL EINGERICHTET"}, {"metin": "", "deger": 30, "birim": " m", "alt": "REICHWEITE"}, {"metin": "MATTER", "alt": "ZERTIFIZIERT"}]},
    {"cagrilar": [{"metin": "44 mm", "alt": "DIE KLEINSTE"}, {"metin": "−20 BIS 40 °C", "alt": "BETRIEBSTEMPERATUR"}]},
    {"cagrilar": [{"metin": "4,6 ★", "alt": "1.536 STIMMEN"}, {"metin": "PLATZ 33", "alt": "IN DER KATEGORIE"}, {"metin": "", "deger": 100, "birim": "+", "alt": "BESTELLUNGEN IM MONAT"}]},
  ],
},
"final": {
  "ad": "",
  "urun": {"resim": U + "part01.png", "oran": 918 / 1200, "nokta": {"huzme": [0.5, 0.15]}},
  "galeri": [f"DIE FÜNF · KURZ SORTIERT|{U}amz_part05_0.png;{U}amz_part04_0.png;{U}amz_part03_0.png;{U}amz_part02_0.png;{U}amz_part01_0.png",
             f"LINKS UNTER DEM VIDEO|{U}amz_part01_0.png;{U}amz_part02_1.png;{U}amz_part03_0.png;{U}amz_part04_0.png;{U}amz_part05_0.png"],
  "amazonkart": [f"{U}amz_part05_2.png|647|616|0.5|0.2|12 A · 2.500 W|SHELLY"],
  "urunsahne": [{"cagrilar": [{"metin": "16 A", "alt": "IM TEXT", "nokta": [0.5, 0.35]}, {"metin": "7,5 A", "alt": "IN DER TABELLE", "nokta": [0.5, 0.7]}]}],
  "ikili": [f"{U}amz_part01_0.png|{U}amz_part04_1.png|WAS NACHTS LÄUFT|FLUR · KELLER · HINTERM TV"],
  "akis": [f"652|621|0.5|0.5|KURZ SORTIERT|FÜNF STECKDOSEN · FÜNF ZWECKE|0|{U}amz_part05_0.png;{U}amz_part04_0.png;{U}amz_part03_0.png;{U}amz_part02_0.png;{U}amz_part01_0.png"],
  "karar": ["WELCHE STECKDOSE?|Basteln?:Shelly:simsek;Viele & günstig?:Antela:kutu;Wenig Platz?:Eightree:kutu;Echo mit Zigbee?:Sonoff:lamba;Einfacher Start?:Tapo P110:simsek"],
  "canli": [
    {"resim": U + "part05.png", "oran": 1481 / 1200, "cagrilar": [{"metin": "2.500 W", "alt": "SHELLY"}, {"metin": "3.000 W", "alt": "ZU VIEL FÜR SHELLY"}]},
    {"resim": U + "part04.png", "oran": 857 / 1200, "cagrilar": [{"metin": "FLUR · KELLER", "alt": "WAS NACHTS WEITERLÄUFT"}, {"metin": "< 3 W", "alt": "SIEHT DIE ANTELA NICHT"}]},
    {"resim": U + "part01.png", "oran": 918 / 1200, "cagrilar": [{"metin": "TAPO P110", "alt": "MIT DER ZEHN AM ENDE"}, {"metin": "7 JAHRE", "alt": "ERSATZTEILE"}]},
  ],
},
}
