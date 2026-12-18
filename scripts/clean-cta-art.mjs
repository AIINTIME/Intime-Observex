/**
 * Lifts the picture out of the "Bring AI Vision to Your Operations" mockup (media-src/cta-mockup.png) so the page uses the exact
 * artwork. The copy, icons and buttons on the left of the mockup are live HTML on the page, so they are painted out here: each
 * rectangle below is refilled from the pixels just above and below it (the area behind the text is a smooth dark gradient), then
 * its edges are feathered into the surrounding picture. Everything to the right of x = 892 (camera, robot arm, bottles, the
 * monitoring card and the four tiles) is left exactly as designed.
 * Run: node scripts/clean-cta-art.mjs
 */
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(root, "media-src/cta-mockup.png");
const OUT = path.join(root, "public/cta/ai-vision-bg.webp");

/** [left, top, right, bottom] in mockup pixels. */
const RECTS = [
  [90, 66, 720, 120], // eyebrow and its glowing rule
  [92, 136, 892, 338], // heading
  [92, 346, 892, 428], // strap line
  [92, 456, 892, 560], // three feature items
  [92, 588, 892, 690], // buttons
];
const FEATHER = 14;

const { data, info } = await sharp(SOURCE).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const out = Buffer.from(data);
const at = (x, y, c) => (y * W + x) * 3 + c;

/** Mean of a few rows above/below to ignore stray pixels. */
const band = (x, y0, y1, c) => {
  let sum = 0;
  let n = 0;
  for (let y = y0; y < y1; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      sum += data[at(Math.min(W - 1, Math.max(0, x + dx)), y, c)];
      n++;
    }
  }
  return sum / n;
};

for (const [l, t, r, b] of RECTS) {
  const pad = FEATHER;
  for (let y = t - pad; y < b + pad; y++) {
    for (let x = l - pad; x < r + pad; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      // 1 inside the rectangle, ramping to 0 over FEATHER pixels outside it.
      const dx = Math.max(l - x, 0, x - (r - 1));
      const dy = Math.max(t - y, 0, y - (b - 1));
      const k = Math.max(0, 1 - Math.hypot(dx, dy) / pad);
      if (k === 0) continue;
      const f = Math.min(1, Math.max(0, (y - t) / Math.max(1, b - t)));
      for (let c = 0; c < 3; c++) {
        const above = band(x, Math.max(0, t - 8), Math.max(1, t - 2), c);
        const below = band(x, Math.min(H - 2, b + 2), Math.min(H - 1, b + 8), c);
        const fill = above * (1 - f) + below * f;
        out[at(x, y, c)] = Math.round(data[at(x, y, c)] * (1 - k) + fill * k);
      }
    }
  }
}

const cleaned = sharp(out, { raw: { width: W, height: H, channels: 3 } });
await cleaned.webp({ quality: 90, effort: 6 }).toFile(OUT);
const meta = await sharp(OUT).metadata();
console.log("wrote", path.relative(root, OUT), meta.width, "x", meta.height);
