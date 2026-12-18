// Crops photo assets (event thumbnails) out of the dashboard mockup screenshot.
// Usage: node scripts/crop-dashboard-assets.mjs <mockup.png>
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/crop-dashboard-assets.mjs <mockup.png>");
mkdirSync("public/dashboard-img", { recursive: true });

const crops = {
  "event-ppe": { left: 325, top: 675, width: 91, height: 47 },
  "event-zone": { left: 325, top: 734, width: 91, height: 47 },
  "event-inventory": { left: 325, top: 792, width: 91, height: 46 },
};
for (const [name, r] of Object.entries(crops)) {
  await sharp(src).extract(r).resize({ width: r.width * 4, kernel: "lanczos3" }).webp({ quality: 92 }).toFile(`public/dashboard-img/${name}.webp`);
  console.log("wrote", name);
}
