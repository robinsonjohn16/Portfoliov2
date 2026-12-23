/**
 * Loaded into the app before anything else while it is being tested.
 * Calls to Razorpay go to the local stand-in, and every other outside address is refused,
 * so a test can never charge, email or fetch anything real.
 */
const http = require("node:http");
const https = require("node:https");

const FAKES_PORT = 3106;
const LOCAL = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
const refused = (host) => Object.assign(new Error(`Blocked in tests: ${host}`), { code: "ECONNREFUSED" });
const plainRequest = http.request;

function hostOf(args) {
  const first = args[0];
  if (typeof first === "string") return new URL(first).hostname;
  if (first instanceof URL) return first.hostname;
  return first?.hostname || String(first?.host || "localhost").split(":")[0];
}

for (const mod of [http, https]) {
  const original = mod.request;
  mod.request = function (...args) {
    const host = hostOf(args);
    if (host === "api.razorpay.com") {
      const { method, path, headers } = args[0];
      const callback = args.find((a) => typeof a === "function");
      return plainRequest({ host: "127.0.0.1", port: FAKES_PORT, method, path, headers }, callback);
    }
    if (LOCAL.has(host)) return original.apply(this, args);
    throw refused(host);
  };
  mod.get = function (...args) {
    const req = mod.request(...args);
    req.end();
    return req;
  };
}

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (/^https?:$/.test(url.protocol) && !LOCAL.has(url.hostname)) throw refused(url.hostname);
  return originalFetch(input, init);
};
