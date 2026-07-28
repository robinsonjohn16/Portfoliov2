/**
 * Resize master logo PNG into favicon / app icon sizes.
 * Usage: node scripts/generate-brand-icons.mjs
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";

const root = process.cwd();
const brandDir = path.join(root, "public", "brand");
const publicDir = path.join(root, "public");
const appDir = path.join(root, "src", "app");

const masterSvg = path.join(brandDir, "portfolify-logo.svg");
const masterPng = path.join(brandDir, "portfolify-logo.png");

const sizes = [
  { file: path.join(brandDir, "favicon-16.png"), size: 16 },
  { file: path.join(brandDir, "favicon-32.png"), size: 32 },
  { file: path.join(brandDir, "favicon-48.png"), size: 48 },
  { file: path.join(brandDir, "apple-touch-icon.png"), size: 180 },
  { file: path.join(brandDir, "icon-192.png"), size: 192 },
  { file: path.join(brandDir, "icon-512.png"), size: 512 },
  { file: path.join(appDir, "icon.png"), size: 512 },
  { file: path.join(appDir, "apple-icon.png"), size: 180 },
  { file: path.join(publicDir, "favicon-32x32.png"), size: 32 },
  { file: path.join(publicDir, "apple-touch-icon.png"), size: 180 },
];

async function main() {
  const svg = fs.readFileSync(masterSvg);
  // Master PNG (high-res from SVG)
  await sharp(svg).resize(1024, 1024).png().toFile(masterPng);

  for (const { file, size } of sizes) {
    await sharp(svg).resize(size, size).png().toFile(file);
    console.log(`✓ ${path.relative(root, file)} (${size}x${size})`);
  }

  // Also keep a mark alias
  await sharp(svg)
    .resize(1024, 1024)
    .png()
    .toFile(path.join(brandDir, "portfolify-logo-mark.png"));

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
