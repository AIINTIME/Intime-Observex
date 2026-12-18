/**
 * Pulls the module photographs out of the design mockups in media-src/ so the page uses the exact pictures.
 * Run: node scripts/crop-module-photos.mjs
 * Each entry is a rectangle (left, top, width, height) in the mockup's own pixels. The page clips the picture to the
 * frame shape, so the rectangle is cut a little wider than the frame's inner edge.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const JOBS = [
  {
    source: "media-src/ai-farming-mockup.png",
    out: "public/modules/ai-farming.jpg",
    rect: { left: 22, top: 204, width: 798, height: 550 },
  },
  {
    source: "media-src/ai-construction-mockup.png",
    out: "public/modules/ai-construction.jpg",
    rect: { left: 22, top: 204, width: 798, height: 550 },
  },
  {
    source: "media-src/ai-warehouse-mockup.png",
    out: "public/modules/ai-inventory.jpg",
    rect: { left: 22, top: 204, width: 798, height: 550 },
  },
  {
    source: "media-src/ai-food-mockup.png",
    out: "public/modules/ai-food.jpg",
    rect: { left: 22, top: 204, width: 798, height: 550 },
  },
  {
    source: "media-src/ai-road-mockup.png",
    out: "public/modules/ai-road.jpg",
    rect: { left: 22, top: 204, width: 798, height: 550 },
  },
];

await mkdir(path.join(root, "public/modules"), { recursive: true });
for (const job of JOBS) {
  const info = await sharp(path.join(root, job.source))
    .extract(job.rect)
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(path.join(root, job.out));
  console.log(`${job.out}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
}
