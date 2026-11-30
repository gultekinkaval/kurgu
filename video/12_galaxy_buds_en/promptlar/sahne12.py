"""12 Galaxy Buds4 Pro (EN, Premium Tech, tek urun): resim sahnelerini promptlar/<bolum>.txt'ye yazar.
Kullanim: sahne12.py   (taslaklar FLOWSUZ=1 prompt_taslak.py ile uretilmis olmali)
Renk partlara gore: part05/03/01/final BEYAZ (referans/beyaz.png), part04/02 SIYAH (referans/siyah.png).
Marka adi yazilmaz; telefon/tablet ekrani yalniz bulanik isik, okunur arayuz yok. Diger insanlar yalniz bulanik arka planda.
Kiyafet mekana gore: ev = gri triko, dis (sokak/araba/tren/merdiven/ucak) = haki ceket, spor = siyah spor tisort."""
import re
from pathlib import Path

K = Path(__file__).resolve().parent

URUN = {
    "beyaz": dict(
        E="the white wireless earbuds (each with a rounded white body, a soft white silicone ear tip and a flat, straight, brushed-silver metal stem shaped like a blade with a small round mesh grille at its top)",
        C="the white earbuds charging case (a rounded rectangular white case with a clear, slightly smoky transparent lid and a small round status light on its front)",
        I="a white wireless earbud in his ear, its flat brushed-silver metal blade stem pointing down along his jaw",
        renk="white",
    ),
    "siyah": dict(
        E="the black wireless earbuds (each with a rounded matte black body, a soft black silicone ear tip and a flat, straight, brushed gunmetal-silver metal stem shaped like a blade with a small round mesh grille at its top)",
        C="the dark charcoal earbuds charging case (a rounded rectangular dark charcoal case with a clear, smoky transparent lid and a small round status light on its front)",
        I="a black wireless earbud in his ear, its flat gunmetal-silver metal blade stem pointing down along his jaw",
        renk="black",
    ),
}
RENK = {"part05": "beyaz", "part04": "siyah", "part03": "beyaz", "part02": "siyah", "part01": "beyaz", "final": "beyaz"}

KIYAFET_EV = "The man wears a dark grey knitted sweater over a white T-shirt and dark blue jeans."
KIYAFET = {
    "ev": KIYAFET_EV,
    "dis": "The man wears an olive-green casual jacket over a grey T-shirt and dark blue jeans.",
    "spor": "The man wears a plain black athletic T-shirt and dark grey jogger trousers.",
}
DERINLIK = ("Cinematic photograph with strong depth: wide-angle 24 mm lens, low camera angle, clear foreground, midground and background layers "
            "with a softly out-of-focus object in the foreground, strong leading lines, warm practical lights glowing against cool blue ambient light, "
            "an evening atmosphere, deep shadows, high contrast, volumetric light. ")
BIREBIR = ("The earbuds and the case must be an exact replica of the product in the second reference image: identical silhouette, proportions, "
           "colours, metal blade stems, mesh grilles, transparent lid and status light; do not redesign, simplify or invent any feature. "
           "Any phone, tablet or laptop screen shows only a soft blurred glow of colour, no readable interface. Any other people are only blurred shapes far in the background.")

# (kiyafet, sahne)  {E} kulakliklar · {C} kutu · {I} kulakta kulaklik
R = {
"part05": [
("ev", "In a living room in the evening, the man sits on the sofa holding a smartphone in one hand and scrolling with his thumb; {C} stands open on the coffee table in front of him with the earbuds inside; he frowns at the phone, puzzled"),
("ev", "At a desk in the evening, the man watches a laptop playing a blurred video review, with {I}; {C} stands open next to the keyboard; he raises one eyebrow, sceptical"),
("ev", "In a kitchen, the man stands holding a smartphone close in one hand and {C}, open, in the other, glancing from one to the other, confused"),
("ev", "Over-the-shoulder shot at a dining table: the man holds a smartphone at eye level, its screen glowing softly, his face in three-quarter profile, focused; {C} stands open on the table in the foreground"),
("ev", "At a dining table, the man taps the screen of a smartphone with his index finger, concentrating hard; {C} stands open beside the phone with the earbuds inside"),
("ev", "In a kitchen, a tablet propped on the counter plays a blurred video; the man holds a smartphone up next to it, comparing the two, frustrated; {C} lies on the counter"),
("ev", "On the sofa, the man leans back with the smartphone lowered to his lap and stares at the ceiling with an exasperated half-laugh, holding {C} in his other hand"),
("dis", "Inside a parked car at night with blurred city lights outside, the man sits behind the wheel with {I}, holding a smartphone against the steering wheel and smiling wryly at himself"),
("ev", "In a living room, the man leans over the coffee table where {C} stands open next to a smartphone with a glowing screen; his finger hovers just above the phone, about to tap, his face lit by the screen, curious"),
("dis", "On an evening city street with blurred shop lights, the man walks towards the camera with {I}, hands in his jacket pockets, content and relaxed"),
("ev", "At home by a window in the evening, the man holds a smartphone in one hand and raises the index finger of his other hand as if making an important point, serious look into the camera"),
("ev", "At a table, the man reads the side of a small plain dark retail box, turning it in his hands with a suspicious frown; {C} stands open beside a smartphone on the table"),
("ev", "At a desk, the man holds a pen over a short handwritten list on a sheet of paper, the lines unreadable; {C} and a smartphone lie next to it; he looks up into the camera with raised eyebrows"),
],
"part04": [
("ev", "In a living room, the man sits on the sofa holding {C} in one open hand and a smartphone in the other, weighing them, curious"),
("ev", "At a desk in the evening, the man leans towards a laptop and reads the screen intently; {C} stands next to the keyboard"),
("ev", "At a long table, several different smartphones lie in a neat row, among them a half-open folding phone and a small flip phone, with {C} at the end of the row; the man stands behind the table and points along the row"),
("ev", "The man holds a smartphone and turns it in his hand, studying it thoughtfully, with {I}"),
("ev", "At a kitchen counter, the man holds a plain mid-range smartphone and shakes his head slightly, disappointed; {C} stands on the counter"),
("dis", "On a busy evening train platform, the man stands with {I}, holding a smartphone; around him blurred commuters are all looking at their own phones"),
("ev", "At home, the man turns his head to the side with {I} clearly visible, while the smartphone in his hand rings with a glowing screen; he looks amused"),
("ev", "In a home office, the man opens a cardboard delivery parcel and lifts out a small plain dark retail box, eager; {C} stands on the desk"),
("ev", "In an armchair, the man raises one open palm as if conceding a fair point and looks into the camera with a half-smile; {C} rests on the armrest"),
("ev", "The man lies back on the sofa holding a smartphone above his face, tapping it with his thumb, confused; {C} rests on his chest"),
("ev", "At a kitchen table, a tablet stands in front of the man with a soft glowing screen; he wears {I} and looks pleasantly surprised"),
("ev", "On the sofa, the man has a tablet on his lap glowing with the green of a football match, with {I}; a smartphone lies face down on the cushion beside him, ignored"),
("ev", "At a desk, the man holds a smartphone with his finger hovering over it and shakes his head seriously; {C} stands closed in front of him"),
("ev", "By a window at night, the man holds a smartphone that casts a faint soft blue glow up onto his face; he looks intrigued"),
("ev", "At a laptop late at night, the man reads a long forum page on the blurred screen and rolls his eyes, annoyed; {C} stands beside the laptop"),
("ev", "In a living room, the man holds {C} open in one palm and raises his other hand towards the camera in a calm stop gesture, firm and friendly"),
],
"part03": [
("ev", "At a desk, the man holds a smartphone and gives a sceptical smirk; {C} stands next to an open notebook"),
("ev", "The man holds a smartphone in front of him at eye level, its screen glowing with a soft horizontal band of light; he looks focused; {C} stands open on the table"),
("ev", "At a desk, an older smartphone and a newer smartphone lie side by side; the man picks up the older one and inspects it closely; {C} stands beside them"),
("ev", "At a desk, the man reads a printed spec sheet, its lines unreadable, holding it next to a smartphone; {C} stands on the desk"),
("ev", "On the sofa, the man sits with {I}, eyes closed, listening carefully, a smartphone resting on his knee"),
("ev", "At a laptop on a dining table, the man looks at the softly glowing screen with a puzzled expression, chin in his hand; {C} stands next to the laptop"),
("ev", "At a table, the man holds a smartphone in each hand, weighing them and looking from one to the other; {C} stands open between them"),
("ev", "In a kitchen, the man shrugs with both palms open, an honest, slightly helpless expression; {C} stands on the counter"),
("ev", "The man holds {C} open close to his face and lifts one earbud out between two fingers, examining it with a doubtful frown"),
("ev", "In an armchair, the man sits relaxed with {I}, a smartphone in his hand and a quiet satisfied smile"),
("ev", "At a desk, the man holds a smartphone to his ear with {I} in the other ear, a notepad in front of him, laughing in exasperation"),
("ev", "The man lies on the sofa scrolling a smartphone, a soft notification glow on the screen; he ignores it with a guilty, amused face; {C} lies on the cushion"),
("ev", "The man sits upright at a table and taps a smartphone decisively with his thumb; {C} stands open beside him; determined expression"),
("ev", "In a living room, the man holds up a smartphone slightly towards the camera, one eyebrow raised, a meaningful look"),
("ev", "At a kitchen counter, a smartphone lies connected to a charging cable; the man waits beside it with a coffee mug in his hand; {C} stands next to the phone"),
("ev", "The man smiles as he puts one earbud into his ear, holding a smartphone in his other hand; {C} stands open on the table in front of him"),
],
"part02": [
("ev", "On the sofa, the man sits with {I}, holding a smartphone and looking at it doubtfully, a little worried"),
("ev", "At a desk, three different devices lie in front of the man: an older smartphone, a newer smartphone and a tablet, with {C} in the middle; he looks across them"),
("dis", "On a crowded evening train, the man stands holding a pole with {I}, calm, the other passengers only blurred shapes"),
("ev", "At home, the man holds {C} in one hand and a smartphone in the other at chest height and gives a confident nod"),
("dis", "On a busy city street at night with blurred traffic lights, the man walks with {I}, relaxed, a smartphone in his hand"),
("ev", "At a table, two different smartphones lie side by side, one black and one plain white; the man points at the black one; {C} stands next to them"),
("ev", "The man holds a plain smartphone of a different brand with a blank back in one hand and {C} in the other, contemplating them"),
("ev", "In a living room, the man looks into the camera with a reassuring, warm smile, one hand on his chest; {C} stands on the table beside him"),
("dis", "In an apartment building stairwell, the man stands on the steps with {I}, looking up the stairs, one hand on the railing"),
("ev", "Close shot: the man holds one single earbud up between thumb and index finger against the light, studying its metal blade stem, impressed; {C} stands open on the table"),
("ev", "At a desk, the man leans back in his chair with {I}, nodding gently to music, content"),
("ev", "On the sofa, the man reads a blurred review on a tablet with {I}, frowning sceptically"),
("ev", "By a window in the evening, the man looks out thoughtfully with {I}, a smartphone in his hand"),
("ev", "At a table, {C} stands next to a different plain white earbuds case; the man's hand hovers between them, choosing"),
("ev", "On the sofa, the man sits with {I}, eyes closed, happily enjoying music, completely relaxed"),
],
"part01": [
("ev", "On the sofa, the man sits with {I}, listening hard with his head tilted and eyes narrowed"),
("ev", "At a desk, a short heavy metal chain lies next to a smartphone and {C}; the man holds one link of the chain between his fingers, thoughtful"),
("ev", "The man holds a smartphone and frowns at it with {I}; {C} stands on the table in front of him"),
("ev", "The man looks closely at a smartphone screen, hopeful but disappointed, holding {C} in his other hand"),
("ev", "At a kitchen counter, the man scrolls a smartphone with a coffee mug beside him, deciding; {C} stands on the counter"),
("ev", "At a desk, the man gently wags his index finger towards the camera with an honest expression; {C} stands on the desk"),
("dis", "Inside a parked car in the evening, the man sits with {I}, a smartphone in a dashboard holder with a softly glowing screen"),
("ev", "The man holds up a short, thick metal chain of four links in front of him and examines it; {C} stands on the table"),
("ev", "At a desk, the man looks at a laptop with a blurred music app on the screen and gives a cynical smile; {C} stands beside the laptop"),
("ev", "The man polishes {C} with a small grey microfiber cloth, an ironic smile"),
("ev", "The man holds {C} open towards the camera, presenting it proudly, the earbuds inside clearly visible"),
("ev", "At a table, the man holds a smartphone and looks into the camera with one eyebrow raised; {C} stands open on the table"),
("spor", "In a gym with blurred equipment behind, the man lifts a dumbbell with {I}, focused"),
("dis", "On an airplane, the man sits in a window seat with {I}, the window showing an evening sky, calm"),
("ev", "On the sofa, the man sits with {I}, a smartphone in his hand, laughing in embarrassment with his palm on his forehead"),
("ev", "The man holds a small plain cardboard parcel in one hand and {C}, open, in the other, amused, looking from one to the other"),
],
"final": [
("ev", "At a desk, the man ticks a box on a paper checklist with a pen, the lines unreadable; a smartphone and {C} lie next to it"),
("dis", "The man steps out of the front door of a building in the evening with {I}, relaxed, a slight smile"),
("ev", "The man taps a smartphone with his thumb and breaks into a small triumphant smile; {C} stands open on the table in front of him"),
("ev", "Close shot: in his open palm the man holds one earbud and a few spare silicone ear tips in different sizes, picking one with his other hand"),
("ev", "In a living room, the man holds {C} open on his palm and looks into the camera with a friendly, confident expression"),
("ev", "At home, the man smiles and touches the metal stem of {I} with one finger, as if using the touch control"),
],
}


def doldur(bolum: str) -> None:
    p = K / f"{bolum}.txt"
    s = p.read_text(encoding="utf-8")
    rl = list(R.get(bolum, []))
    u = URUN[RENK[bolum]]
    nr = 0
    out = []
    for satir in s.split("\n"):
        if satir.startswith("prompt: <<SAHNE"):
            kiy, sahne = rl.pop(0)
            metin = sahne.replace("{E}", u["E"]).replace("{C}", u["C"]).replace("{I}", u["I"])
            # KULAKLIK SAYISI (kullanici 2026-12-01, part01): kulaktaysa kutu BOS; tek kulaklik eldeyse kutuda yalniz OBURU.
            if "{C}" in sahne and "{I}" in sahne:
                metin += "; the charging case is open and completely empty, with no earbuds inside it, because both earbuds are in his ears"
            elif "{C}" in sahne and ("one earbud" in sahne or "single earbud" in sahne):
                metin += "; there are only two earbuds in total: one is in his fingers and the case holds just the other single earbud, never two earbuds in the case"
            satir = re.sub(r"<<SAHNE[^>]*>>", metin[0].upper() + metin[1:], satir)
            satir = satir.replace("prompt: ", "prompt: " + DERINLIK, 1)
            satir = satir.replace(KIYAFET_EV, KIYAFET[kiy])
            satir = satir.replace("The product matches the second reference image.", BIREBIR)
            satir = satir.replace("and no logos, badges, seals, emblems or stickers anywhere, on the product or in the frame.",
                                  "and no added logos or stickers; the product keeps only its own printing exactly as in the reference.")
            nr += 1
        out.append(satir)
    p.write_text("\n".join(out), encoding="utf-8")
    print(f"  {bolum}: {nr} resim ({RENK[bolum]}); artan sahne {len(rl)}")


if __name__ == "__main__":
    for b in ("part05", "part04", "part03", "part02", "part01", "final"):
        doldur(b)
