// KARE PAFTASI (render'dan ONCE): Video kompozisyonunu BIR KEZ paketler, verilen karelerin sabit resmini cikarir.
// Kullanim: node pafta.mjs <kaydir_sn> <cikti_klasoru> <kare1,kare2,...>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [kaydir, dizin, kareler] = process.argv.slice(2);
fs.mkdirSync(dizin, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { kaydir: Number(kaydir) };
const composition = await selectComposition({ serveUrl, id: "Video", inputProps });
const liste = kareler.split(",").map(Number);
for (const [i, frame] of liste.entries()) {
  await renderStill({ composition, serveUrl, inputProps, frame, output: path.join(dizin, `k${String(i).padStart(3, "0")}.jpg`),
    imageFormat: "jpeg", jpegQuality: 80, scale: 0.5, chromiumOptions: { gl: "angle" } });
  process.stdout.write(".");
}
console.log(`\n${liste.length} kare`);
