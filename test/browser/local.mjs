/** Answers every outside address with a tiny picture or nothing, so tests never depend on other websites. */
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

export const stayLocal = (context) =>
  context.route(
    (url) => /^https?:$/.test(url.protocol) && url.hostname !== "localhost" && !url.hostname.endsWith(".localhost"),
    (route) => (route.request().resourceType() === "image" ? route.fulfill({ contentType: "image/png", body: PIXEL }) : route.abort())
  );
