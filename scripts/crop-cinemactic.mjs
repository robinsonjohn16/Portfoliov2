import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(__dirname, "../public/cinemactic");

async function run() {
  // Portrait from slide1 — right-side subject
  await sharp(path.join(dir, "slide1.png"))
    .extract({ left: 720, top: 40, width: 440, height: 600 })
    .png()
    .toFile(path.join(dir, "portrait.png"));
  console.log("portrait ok");

  // Slide4 stills — top row 3, bottom row 2
  const s4 = path.join(dir, "slide4.png");
  const w4 = 340;
  const h4 = 190;
  const y4t = 280;
  const y4b = 500;
  const xs4t = [80, 530, 980];
  const xs4b = [305, 755];
  for (let i = 0; i < 3; i++) {
    await sharp(s4)
      .extract({ left: xs4t[i], top: y4t, width: w4, height: h4 })
      .jpeg({ quality: 90 })
      .toFile(path.join(dir, `g1-${i + 1}.jpg`));
  }
  for (let i = 0; i < 2; i++) {
    await sharp(s4)
      .extract({ left: xs4b[i], top: y4b, width: w4, height: h4 })
      .jpeg({ quality: 90 })
      .toFile(path.join(dir, `g1-${i + 4}.jpg`));
  }
  console.log("g1 ok");

  // Slide5 — 2×3 grid
  const s5 = path.join(dir, "slide5.png");
  const w5 = 360;
  const h5 = 200;
  const y5t = 270;
  const y5b = 500;
  const xs5 = [100, 520, 940];
  for (let i = 0; i < 3; i++) {
    await sharp(s5)
      .extract({ left: xs5[i], top: y5t, width: w5, height: h5 })
      .jpeg({ quality: 90 })
      .toFile(path.join(dir, `g2-${i + 1}.jpg`));
  }
  for (let i = 0; i < 3; i++) {
    await sharp(s5)
      .extract({ left: xs5[i], top: y5b, width: w5, height: h5 })
      .jpeg({ quality: 90 })
      .toFile(path.join(dir, `g2-${i + 4}.jpg`));
  }
  console.log("g2 ok");

  // Slide6 — 2×2
  const s6 = path.join(dir, "slide6.png");
  const w6 = 480;
  const h6 = 220;
  const xs6 = [120, 780];
  const ys6 = [260, 510];
  let n = 1;
  for (const y of ys6) {
    for (const x of xs6) {
      await sharp(s6)
        .extract({ left: x, top: y, width: w6, height: h6 })
        .jpeg({ quality: 90 })
        .toFile(path.join(dir, `g3-${n}.jpg`));
      n++;
    }
  }
  console.log("g3 ok");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
