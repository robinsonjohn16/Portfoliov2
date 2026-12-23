import sharp from "sharp";
import { isInertSvg } from "@/lib/svg-safety";

const MAX_DIMENSION = 2048;
const WEBP_QUALITY = 88;
const JPEG_QUALITY = 88;

const PASS_THROUGH_TYPES = new Set([
  "image/svg+xml",
  "image/gif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

const EXT_BY_MIME = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

/**
 * Light compression for raster uploads — high visual quality, smaller files.
 * GIF, ICO and drawing-only SVG are stored as-is. Any other SVG is stored as a PNG of itself.
 *
 * @returns {Promise<{ buffer: Buffer, mimeType: string, ext: string }>}
 */
export async function processUploadedImage(buffer, mimeType) {
  const type = String(mimeType || "").toLowerCase();

  if (type === "image/svg+xml" && !isInertSvg(buffer)) {
    // Throws when it isn't a readable picture: refusing beats storing it.
    const png = await sharp(buffer, { density: 192 })
      .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true })
      .png({ compressionLevel: 9 })
      .toBuffer();
    return { buffer: png, mimeType: "image/png", ext: "png" };
  }

  if (PASS_THROUGH_TYPES.has(type)) {
    return {
      buffer,
      mimeType: type,
      ext: EXT_BY_MIME[type] || "bin",
    };
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(type)) {
    return {
      buffer,
      mimeType: type,
      ext: EXT_BY_MIME[type] || "bin",
    };
  }

  try {
    const input = sharp(buffer, { failOn: "none" }).rotate();
    const meta = await input.metadata();

    let pipeline = input;
    if ((meta.width || 0) > MAX_DIMENSION || (meta.height || 0) > MAX_DIMENSION) {
      pipeline = pipeline.resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      });
    }

    let output;
    if (type === "image/png" && meta.hasAlpha) {
      output = await pipeline
        .png({ compressionLevel: 9, adaptiveFiltering: true })
        .toBuffer({ resolveWithObject: true });
    } else if (type === "image/jpeg") {
      output = await pipeline
        .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
        .toBuffer({ resolveWithObject: true });
    } else if (type === "image/png") {
      output = await pipeline
        .webp({ quality: WEBP_QUALITY, effort: 4 })
        .toBuffer({ resolveWithObject: true });
    } else {
      output = await pipeline
        .webp({ quality: WEBP_QUALITY, effort: 4 })
        .toBuffer({ resolveWithObject: true });
    }

    const outBuffer = output.data.length < buffer.length ? output.data : buffer;
    const outMime = outBuffer === buffer ? type : `image/${output.info.format}`;
    const ext = outBuffer === buffer ? EXT_BY_MIME[type] : output.info.format === "jpeg" ? "jpg" : output.info.format;

    return {
      buffer: outBuffer,
      mimeType: outMime,
      ext: ext || EXT_BY_MIME[type] || "webp",
    };
  } catch (error) {
    console.warn("[image-process] Compression skipped:", error?.message || error);
    return {
      buffer,
      mimeType: type,
      ext: EXT_BY_MIME[type] || "bin",
    };
  }
}
