"""10 Steckdose (DE, Auslese): resim ve Flow sahnelerini promptlar/<bolum>.txt'ye yazar. Kullanim: sahne10.py
Resim: <<SAHNE>> yerine sahne; Flow: iki asama + kiyafet. {P} = o sahnenin urun tarifi. Marka adi YAZILMAZ.
Flow'da adam VAR (kullanici 2026-11-28): govde az hareket, kamera hareket eder, yuzde konuya uygun ABARTISIZ duygu."""
import re
from pathlib import Path

K = Path(__file__).resolve().parent
GIYIM = "He wears a charcoal grey knitted wool sweater over a white collared shirt and dark blue jeans."
URUN = {   # 2026-11-29: urun BIREBIR cikmasi icin ayrintili tarif (sekil, oran, malzeme, dugme, isik, pim)
    "p01": "the white rectangular smart plug, about 7 cm tall and 5 cm wide with softly rounded corners, a matte white flat front with a round recessed German Schuko socket, a small round button on its left side and a tiny green status light above the socket",
    "p02": "the round white cylindrical smart plug, about 5 cm across and 6 cm deep, with a light grey ring around the top of its socket opening, a small dark oval status window near its base and two silver pins at the back",
    "p03": "the compact matte black cylindrical mini smart plug, about 4.4 cm across, with a round black German Schuko socket on its front, a small embossed house-shaped logo above the socket, a thin vertical blue status light on its side and two silver pins at the back",
    "p04": "the compact glossy white smart plug with a rounded cylindrical body, a round light-blue power button with a power symbol on its front face, a round German Schuko socket on its top face and two silver pins at the bottom",
    "p05": "the small matte black round smart plug, about 4.4 cm across and 7 cm deep, with a transparent clear plastic ring around its front socket face, a black Schuko socket inside and two silver pins at the back",
    "5": "five different smart plugs standing in a neat row on the table: a white rectangular one, a round white one with a grey ring, a small black cylindrical one, a white one with a blue power button and a small black one with a clear ring",
}
# Kullanici 2026-11-29: "bizim resimler neden bu sekilde derin degil" -> sinematik ic mekan derinligi (onaylanan ornek prompt)
DERINLIK = ("Cinematic interior photograph with strong depth: wide-angle 24 mm lens, low camera angle, clear foreground, midground and background layers "
            "with a softly out-of-focus object in the foreground, leading lines from the ceiling, floor and window frames, warm practical lamps glowing "
            "against cool blue ambient light from the window, glowing lamps or city lights in the soft-focus background, deep shadows, high contrast, volumetric light. ")
BIREBIR = ("The smart plug must be an exact replica of the product in the reference image: identical silhouette, proportions, colours, materials, button, "
           "status light and every printed detail; do not redesign, simplify or invent any feature. ")
HEIZ = "a small white fan heater"
# 2026-11-28 kullanici: Flow prizi BOS DUVARA takti, elindeki priz SEKIL DEGISTIRDI. Flow'da takma/cikarma hareketi yok;
# priz zaten takili, duvar prizi acikca tarif edilir, urun katidir.
FLOW_KURAL = ("The smart plug is NOT plugged into anything: no wall socket, no power strip; it simply lies or stands on the surface described. "
              "It always shows its round socket face with the two holes towards the camera or upwards, and its two metal pins point away from the camera or down onto the surface; it is never turned backwards. "
              "Nobody plugs in or unplugs anything during the shot. The smart plug is a rigid object: its shape, size, colour and details stay exactly "
              "the same from the first to the last frame and never morph. ")

R = {
"part05": [
("p05", "In a cosy home office on a December afternoon, the man kneels under his desk and plugs {H} into {P}, which sits in the wall socket; calm, focused expression"),
("p05", "At his desk in the evening, the man glances at his phone, whose screen only glows, with mild curiosity; {H} glows warm under the desk"),
("p05", "The man holds {P} close to the camera between two fingers, its ring glowing softly, an interested look on his face"),
("p05", "The man crouches beside a wall socket in which {P} glows with a soft coloured light and studies it with a slight smile"),
("p05", "On the living-room sofa, the man holds his phone, its screen only glowing, close to {P} on the coffee table, relaxed"),
("p05", "At a desk with an open laptop whose screen only glows, the man rubs his chin, thinking, {P} beside the laptop"),
("p05", "The man holds up one finger as if counting, a dry, amused half-smile, {P} in his other hand"),
("p05", "The man holds {P} next to an ordinary bulky plug adapter, showing how much smaller it is, quietly impressed"),
("p05", "The man reaches behind a grey sofa to plug {P} into a socket near the floor, a small knowing smile"),
("p05", "At the kitchen table, three black and one white {P} lie side by side; the man weighs the choice, thoughtful"),
("p05", "In a tiled bathroom in the morning, the man stands beside a large fan heater, arms crossed, slightly cold, sceptical"),
("p05", "At his desk, the man turns {H} upside down and looks at the plate on its underside, nothing readable, thoughtful"),
("p05", "In the living room, the man looks into the camera with a calm, confident expression, {P} in his open palm"),
],
"part04": [
("p04", "At night in a dark living room, the TV, soundbar and games console are switched off but three small red standby lights glow; the man stands in the doorway looking at them, puzzled"),
("p04", "On the sofa in the dark, the man's face is lit by his phone, whose screen only glows; {P} sits in the wall socket beside the TV cabinet; slight frown"),
("p04", "The man crouches at the TV cabinet and plugs the soundbar's cable into {P}, concentrated"),
("p04", "At the kitchen table, four {P} from an opened plain cardboard box stand in a row; the man picks one up, pleased"),
("p04", "The man carries a large fan heater into the living room, {P} in his other hand, purposeful"),
("p04", "In the hallway, the man looks at a home Wi-Fi router on a shelf, its small lights glowing, and scratches the back of his head"),
("p04", "In a bright kitchen in the morning, the man plugs a coffee machine into {P}, content"),
("p04", "In a basement laundry room, the man plugs a tumble dryer into {P}, matter-of-fact"),
("p04", "On a kitchen counter, a round smart speaker with a glowing ring stands next to {P}; the man looks at it with one raised eyebrow, sceptical"),
("p04", "At a desk, the man turns {P} over and peers at the tiny print on its back, nothing readable, puzzled"),
("p04", "The man weighs {P} in his open palm, neutral and attentive"),
("p04", "In the hallway, the man presses a small button on the Wi-Fi router and nods, satisfied"),
("p04", "In the dark living room, the man points at a red standby light on the TV, a wry smile"),
("p04", "In the basement laundry room, the man leans on the washing machine beside the dryer, {P} in the socket, confident"),
("p04", "In the living room, the man looks at a double wall socket and measures the gap with two fingers, curious"),
],
"part03": [
("p03", "Behind a desk, the man looks down at a crowded power strip full of chunky plugs and tangled cables, an exasperated sigh"),
("p03", "The man holds two black {P} side by side in front of a double wall socket, comparing, curious"),
("p03", "Behind the TV, one thick plug blocks two places on a power strip; the man kneels and frowns at it"),
("p03", "The man pulls an extension cable out of a tangle of cables behind the TV, a resigned smile"),
("p03", "The man squeezes {P} into a gap on a power strip between other plugs and gives a small, satisfied nod"),
("p03", "In the kitchen, the man opens the fridge, {P} in the socket beside it, glancing at his phone, whose screen only glows"),
("p03", "The man holds his phone, screen only glowing, in one hand and {P} in the other, a relieved smile"),
("p03", "At a desk, the man examines {P} closely between his fingers, one eyebrow raised, sceptical"),
("p03", "In the hallway, the man looks at the Wi-Fi router on a shelf, {P} in his hand, thoughtful"),
("p03", "On a shelf, three {P} stand in white, black and matte grey; the man reaches for one, deciding"),
("p03", "The man holds a wooden folding ruler against a double wall socket, measuring the gap, concentrated"),
("p03", "The man holds {P} up against the double wall socket, checking the space, thinking"),
("p03", "In the living room, a power strip with four {P} in a neat row lies on the floor; the man looks at it, pleased"),
("p03", "The man looks into the camera with a calm expression, {P} in his hand"),
],
"part02": [
("p02", "In the kitchen, the man holds {P} in one hand and looks at it, puzzled, as if it refuses to start"),
("p02", "On a kitchen counter, a round smart speaker with a glowing blue ring; the man sets {P} beside it, thoughtful"),
("p02", "The man turns the round smart speaker over and looks at its base, curious"),
("p02", "At the kitchen table, the man works something out with a pencil on a notepad, nothing readable, sceptical, {P} beside the notepad"),
("p02", "In the kitchen in the morning, a coffee machine is plugged into {P}; the man holds a fresh cup, content"),
("p02", "In a bedroom at night, the bedside lamp has just switched off; the man lies in bed with a faint, satisfied smile"),
("p02", "In the hallway, several phone chargers are plugged into a power strip behind {P}; the man unplugs his phone, unhurried"),
("p02", "In a living room with a small motion sensor on the wall and a smart lamp, the man looks around, interested, {P} in his hand"),
("p02", "On the basement stairs, the man carries {P} down, curious"),
("p02", "At a living-room window on a December evening, warm fairy lights hang in the window; the man plugs them into {P}, cosy"),
("p02", "Late at night, the fairy lights in the window are still glowing; the man shakes his head with a small smile"),
("p02", "The man holds {P} in his open palm, showing how small and light it is"),
("p02", "In the kitchen, the man looks from the round smart speaker to {P} with an honest, thoughtful expression"),
("p02", "The man looks into the camera with a calm expression, {P} on the counter beside him"),
],
"part01": [
("p01", "The man holds {P} up towards the camera with a calm, confident look"),
("p01", "At the kitchen table, two almost identical white smart plugs lie side by side, one of them {P}; the man compares them, slightly puzzled"),
("p01", "At a desk, a desk lamp is plugged into {P}; the man looks at his phone, screen only glowing, interested"),
("p01", "In the evening, the man leaves through the front door with a small suitcase while a lamp in the empty living room is on behind him"),
("p01", "On the sofa, the man sets up {P} on his phone, screen only glowing, relaxed"),
("p01", "At the kitchen table, the man rests his hand on {P} next to its plain cardboard box, reassured"),
("p01", "At a desk, the man reads a small instruction booklet, nothing readable, {P} beside it, concentrated"),
("p01", "The man stands beside {H}, which is plugged into {P}, and looks at the heater with a thoughtful expression"),
("p01", "The man holds one white smart plug in each hand and compares them carefully"),
("p01", "On a spring morning at the mailbox, the man opens a letter and frowns at it; nothing on the paper is readable"),
("p01", "At the kitchen table, the man sits with the opened letter and his phone, thoughtful"),
("p01", "In a dark hallway at night, several small devices glow with standby lights; the man looks at them"),
("p01", "The man plugs {P} into a wall socket and smiles slightly"),
("p01", "{P} fills a double wall socket so that the second socket is hard to reach; the man shrugs with a half-smile"),
("p01", "The man looks into the camera, {P} in his hand, calm and friendly"),
],
"final": [
("p05", "At his desk, the man turns {H} upside down and looks closely at the plate on its underside, nothing readable, focused"),
("p01", "The man holds {P} next to {H}, comparing them, thoughtful"),
("5", "At night in the basement, an old freezer and a few devices glow with small standby lights; the man looks at them, curious"),
("p03", "The man holds his phone, screen only glowing, and shakes his head with an amused smile"),
("5", "At the kitchen table, {P}; the man looks along the row"),
("p01", "In the hallway beside an open electricity meter cabinet, the man looks into the camera, satisfied"),
],
}

# 2026-11-28 kullanici: Flow'da adam tutmadi -> BUTUN Flow videolari INSANSIZ. Hareketi kamera, isik ve cihazlar yapar.
F = {
"part05": [
("p05", "the camera glides steadily under a desk in a cosy home office past {H} glowing orange on the floor, and rises to {P} lying on the desk next to a laptop",
        "the camera rises above the empty desk where a cup of tea steams beside a laptop whose screen only glows, warm winter light in the window"),
("p05", "a steady, close orbit around {P} standing on a wooden shelf, its ring glowing softly",
        "the ring light changes colour gently from white to green while the camera drifts back"),
("p05", "on a living-room coffee table, a phone whose screen only glows lies next to {P} while the camera pushes in steadily",
        "the plug's light blinks and turns steady, soft lamp light fills the room"),
("p05", "the camera slides along a desk past a laptop whose screen only glows to {P}",
        "it rises steadily to reveal a tidy home office at dusk with fairy lights in the window"),
("p05", "in a tiled bathroom, a large fan heater glows and runs while the camera pushes steadily towards it",
        "the heater's glow fades and it stops; steam on the mirror steadily clears"),
("p05", "the camera orbits a living-room coffee table on which {P} lies",
        "it settles on a low hero view of the plug with warm lamp light behind it"),
],
"part04": [
("p04", "in a dark living room, the camera glides along the TV cabinet past small glowing red standby lights",
        "it pulls back to show the whole dark room with the switched-off TV, soundbar and console, their red lights glowing"),
("p04", "a steady push towards {P} lying on the TV cabinet in a dark living room",
        "its button glows blue in the dark while a red standby light blinks nearby"),
("p04", "the camera orbits a kitchen table where four {P} stand next to an opened plain cardboard box",
        "morning light spreads across the table as the camera settles"),
("p04", "the camera pans steadily across a home Wi-Fi router on a hallway shelf, its lights blinking",
        "it drifts along the shelf to {P} lying next to the router, its button glowing blue"),
("p04", "in a bright morning kitchen, the camera slides along the counter past {P} lying beside a coffee machine that starts brewing, steam rising",
        "coffee flows into a cup while the camera slides along the counter"),
("p04", "in a basement laundry room, the camera slides past {P} lying on top of a running tumble dryer",
        "the drum turns behind the glass door, warm light from a small window"),
("p04", "in the living room, the camera slides steadily from {P} lying on a side table to a large fan heater on the floor as it starts glowing",
        "warm air makes the curtains move gently as the camera rises"),
],
"part03": [
("p03", "the camera glides behind a desk along tangled cables and a crowded power strip",
        "it stops on one thick plug that blocks two places on the strip"),
("p03", "a steady, close orbit around two {P} lying side by side on a wooden desk",
        "their thin blue status lights glow as the camera pulls back across the desk"),
("p03", "behind the TV, the camera rises steadily over a tangle of cables and an extension cord",
        "it reveals {P} lying on the TV cabinet next to a neatly coiled cable, its blue light glowing"),
("p03", "in a kitchen, the camera pushes steadily along the worktop towards {P} lying next to a kettle and a fruit bowl",
        "the camera arcs around it while the fridge stays out of focus far in the background"),
("p03", "the camera circles a desk on which {P} lies",
        "it ends on a close macro view of the plug's thin blue status light"),
("p03", "a wooden folding ruler lies on a desk while the camera slides steadily along it",
        "at the end of the ruler the camera reaches {P} lying on the desk"),
("p03", "the camera slides steadily along a desk where four {P} lie in a neat row",
        "their blue lights glow one after another as the camera rises over the living room"),
],
"part02": [
("p02", "the camera orbits {P} lying on a kitchen counter",
        "its small status light stays dark until a round smart speaker beside it glows blue"),
("p02", "a steady push towards a round smart speaker whose ring glows blue on the kitchen counter",
        "{P} in the socket beside it blinks once and lights up"),
("p02", "in the morning kitchen, a coffee machine plugged into {P} switches on and starts brewing",
        "steam rises from the cup in soft morning light"),
("p02", "in a dim bedroom, the bedside lamp switches off by itself while the camera drifts closer",
        "moonlight through the curtains is the only light left"),
("p02", "at a living-room window at dusk, warm fairy lights switch on while the camera glides closer",
        "snow falls softly outside, the lights reflect in the glass"),
("p02", "the camera glides down the basement stairs towards {P} in a wall socket",
        "its light blinks as a small lamp on the shelf beside it switches on"),
("p02", "the camera glides across the kitchen past the round smart speaker to {P}",
        "it settles on a hero view of the plug with the speaker's blue glow behind it"),
],
"part01": [
("p01", "a steady orbit around {P} on a wooden table in warm light",
        "the camera settles on a low hero view of the plug"),
("p01", "the camera slides across two almost identical white smart plugs on the kitchen table",
        "it stops on the one on the right, {P}, as soft light falls on it"),
("p01", "at a desk, a desk lamp plugged into {P}; the camera pushes in steadily",
        "the lamp switches on and lights the desk"),
("p01", "in an empty living room in the evening, a lamp switches on by itself while the camera glides through the room",
        "another lamp in the hallway switches on, as if someone were home"),
("p01", "the camera pushes steadily towards a small instruction booklet lying open on a desk, nothing readable, {P} beside it",
        "it rises to show the tidy desk in warm lamp light"),
("p01", "on a spring morning, the camera drifts towards a letter sticking out of a mailbox at a front door",
        "the letter flutters slightly in the breeze, nothing on it readable"),
("p01", "{H} stands on the floor, its cable already plugged into {P} in the wall socket; the camera pushes steadily in as the heater starts glowing",
        "an empty armchair beside it is bathed in warm light"),
],
"final": [
("p05", "a steady push towards {H} turned upside down on a desk",
        "the camera moves close to the plain plate on its underside, nothing readable"),
("5", "at night, the camera glides through a dark hallway and basement past small glowing standby lights",
        "it ends at an old freezer whose small light glows in the dark"),
("p01", "the camera drifts towards an open electricity meter cabinet in the hallway",
        "the cabinet door steadily swings closed by itself and warm hallway light remains"),
],
}

INSANSIZ = ("No people at all: no person, no hands, no faces, no body parts anywhere. "
            "The camera is always clearly moving: one continuous, steady dolly, orbit or crane move that travels a visible distance through the scene from the first to the last frame; it never stops and never holds still, and the view at the end is clearly different from the start. The whole frame stays in crisp focus. "
            "Lived-in German home with depth, strong directional light, atmosphere in the air. Photoreal, cinematic, high production value, 16:9, 8 seconds. "
            "No text, no letters, no numbers anywhere, and no logos, badges, seals, emblems or stickers anywhere, on the product or in the frame.")


def doldur(bolum: str) -> None:
    p = K / f"{bolum}.txt"
    s = p.read_text(encoding="utf-8")
    rl, fl = list(R.get(bolum, [])), list(F.get(bolum, []))
    nr = nf = 0
    out = []
    for satir in s.split("\n"):
        if satir.startswith("prompt: <<SAHNE"):
            u, sahne = rl.pop(0)
            metin = sahne.replace("{P}", URUN[u]).replace("{H}", HEIZ)
            if re.search(r"socket|plugs? |plugged", sahne):   # resimde de bos duvar olmasin
                metin += ". The smart plug sits in a clearly visible standard German wall socket or power strip, never against a bare wall"
            satir = re.sub(r"<<SAHNE[^>]*>>", metin[0].upper() + metin[1:], satir)
            satir = satir.replace("prompt: ", "prompt: " + DERINLIK, 1)
            satir = satir.replace("The product matches the second reference image.", BIREBIR.strip())
            satir = satir.replace("and no logos, badges, seals, emblems or stickers anywhere, on the product or in the frame.",
                                  "and no added logos or stickers; the product keeps only its own printing exactly as in the reference."); nr += 1
        elif "<<BIRINCI ASAMA>>" in satir:
            u, a1, a2 = fl.pop(0)
            a1 = a1.replace("{P}", URUN[u]).replace("{H}", HEIZ); a2 = a2.replace("{P}", URUN[u]).replace("{H}", HEIZ)
            for sayi in ("two", "three", "four"):
                a1 = a1.replace(f"{sayi} the ", f"{sayi} identical units of the "); a2 = a2.replace(f"{sayi} the ", f"{sayi} identical units of the ")
            satir = ("prompt: The smart plug from the reference image. The shot has two distinct halves, both of them moving. "
                     f"First four seconds: {a1}. Second four seconds: {a2}. " + FLOW_KURAL
                     + BIREBIR + "The plug stays completely still and large enough in the frame to see every detail; only the camera and the light move. "
                     + INSANSIZ.replace("and no logos, badges, seals, emblems or stickers anywhere, on the product or in the frame.",
                                        "and no added logos or stickers; the product keeps only its own printing exactly as in the reference.")); nf += 1
        out.append(satir)
    p.write_text("\n".join(out), encoding="utf-8")
    print(f"  {bolum}: {nr} resim, {nf} Flow; artan resim {len(rl)}, Flow {len(fl)}")


if __name__ == "__main__":
    for b in ("part05", "part04", "part03", "part02", "part01", "final"):
        doldur(b)
