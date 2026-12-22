/** Answers every outside address with a tiny picture, tiny 3D lighting or nothing, so tests never depend on other websites. */
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
/** A 4 by 2 gray .hdr file. Some 3D templates load their lighting from another website. */
export const LIGHTING = Buffer.concat([Buffer.from("#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 2 +X 4\n"), Buffer.alloc(4 * 2 * 4, 128)]);

/** Returns the list of addresses that were refused, filled while the page runs. */
export async function stayLocal(context) {
  const blocked = [];
  await context.route(
    (url) => /^https?:$/.test(url.protocol) && url.hostname !== "localhost" && !url.hostname.endsWith(".localhost"),
    (route) => {
      if (route.request().resourceType() === "image") return route.fulfill({ contentType: "image/png", body: PIXEL });
      if (new URL(route.request().url()).pathname.endsWith(".hdr")) return route.fulfill({ headers: { "access-control-allow-origin": "*" }, contentType: "application/octet-stream", body: LIGHTING });
      blocked.push(route.request().url().slice(0, 200));
      return route.abort();
    }
  );
  return blocked;
}
