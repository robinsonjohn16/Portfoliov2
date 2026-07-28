import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(__dirname, "../public/modern");

async function crop(src, out, region, opts = {}) {
  let pipeline = sharp(path.join(dir, src)).extract(region);
  if (opts.width) {
    pipeline = pipeline.resize(opts.width, opts.height, {
      fit: "cover",
      position: "centre",
    });
  }
  await pipeline.jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(dir, out));
  console.log("ok", out);
}

async function run() {
  // ── Hero (ref3 5760×3592) ──────────────────────────────────────────
  // Main model — right 55%
  await crop(
    "ref3.jpg",
    "hero-model.jpg",
    { left: 2100, top: 180, width: 3400, height: 3300 },
    { width: 1200, height: 1400 }
  );
  // Small video card thumb — left mid
  await crop(
    "ref3.jpg",
    "hero-thumb.jpg",
    { left: 280, top: 1380, width: 980, height: 900 },
    { width: 640, height: 600 }
  );

  // ── About + Showcase (ref2 5760×5580) ──────────────────────────────
  // About featured image top-right
  await crop(
    "ref2.jpg",
    "about-feature.jpg",
    { left: 3100, top: 520, width: 2200, height: 1400 },
    { width: 900, height: 560 }
  );
  // Showcase cards — bottom row of 3
  await crop(
    "ref2.jpg",
    "show-1.jpg",
    { left: 280, top: 3000, width: 1600, height: 1600 },
    { width: 720, height: 720 }
  );
  await crop(
    "ref2.jpg",
    "show-2.jpg",
    { left: 2050, top: 2750, width: 1650, height: 1850 },
    { width: 720, height: 860 }
  );
  await crop(
    "ref2.jpg",
    "show-3.jpg",
    { left: 3850, top: 3000, width: 1600, height: 1600 },
    { width: 720, height: 720 }
  );

  // ── Work + Articles (ref1 4320×9087) ───────────────────────────────
  // Work rows — estimate vertical bands
  // Row 01 image (left of first row)
  await crop(
    "ref1.jpg",
    "work-1.jpg",
    { left: 700, top: 480, width: 1400, height: 900 },
    { width: 720, height: 460 }
  );
  // Row 02 image (right)
  await crop(
    "ref1.jpg",
    "work-2.jpg",
    { left: 2700, top: 1450, width: 1300, height: 850 },
    { width: 720, height: 460 }
  );
  // Row 03 image (left)
  await crop(
    "ref1.jpg",
    "work-3.jpg",
    { left: 700, top: 2450, width: 1400, height: 900 },
    { width: 720, height: 460 }
  );

  // Articles row — lower third of ref1
  // Roughly after testimonials; articles around y 6200-7400
  await crop(
    "ref1.jpg",
    "article-1.jpg",
    { left: 200, top: 6200, width: 1250, height: 900 },
    { width: 640, height: 460 }
  );
  await crop(
    "ref1.jpg",
    "article-2.jpg",
    { left: 1550, top: 6200, width: 1250, height: 900 },
    { width: 640, height: 460 }
  );
  await crop(
    "ref1.jpg",
    "article-3.jpg",
    { left: 2900, top: 6200, width: 1250, height: 900 },
    { width: 640, height: 460 }
  );

  // Testimonial avatar
  await crop(
    "ref1.jpg",
    "avatar.jpg",
    { left: 1850, top: 5400, width: 220, height: 220 },
    { width: 120, height: 120 }
  );

  console.log("done");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
