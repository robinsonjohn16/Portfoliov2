const BLOCKED_ELEMENTS =
  /<\s*(?:[\w.-]+:)?(?:script|foreignobject|iframe|object|embed|handler|listener)(?![\w-])/i;
const EVENT_ATTRIBUTE = /[\s/"']on[\w:.-]*\s*=/i;
const XHTML = /xmlns(?::[\w.-]+)?\s*=\s*(?:"[^"]*(?:xhtml|&)|'[^']*(?:xhtml|&))/i;
const SCRIPT_URL = /(?:javascript|vbscript):|data:(?!(?:image\/(?!svg)|font\/|application\/(?:x-)?font))/i;

const decodeCharRefs = (text) =>
  text
    .replace(/&#(?:x([0-9a-f]+)|(\d+));?/gi, (_, hex, dec) => {
      const code = hex ? parseInt(hex, 16) : parseInt(dec, 10);
      return code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&colon;/gi, ":")
    .replace(/&(?:tab|newline);/gi, "");

/**
 * True when an SVG only draws. An uploaded file is served from our own domain, so one
 * that can run code, load another document or hide its text must not be stored as is.
 * Errs towards false: the caller then keeps the picture and drops the file format.
 */
export function isInertSvg(buffer) {
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return false;
  }
  if (text.includes("\0")) return false;

  const encoding = /^\s*<\?xml[^>]*\bencoding\s*=\s*["']([^"']*)["']/i.exec(text);
  if (encoding && !/^(?:utf-?8|us-ascii|iso-8859-1)$/i.test(encoding[1])) return false;
  // Any processing instruction other than the XML declaration (stylesheets, for one).
  if (/<\?/.test(text.replace(/^\s*<\?xml\s[^>]*\?>/i, ""))) return false;
  if (/<!ENTITY/i.test(text)) return false;
  const [, doctype, second] = text.split(/<!DOCTYPE/i, 3);
  if (second !== undefined || doctype?.split(">", 1)[0].includes("[")) return false;
  if (BLOCKED_ELEMENTS.test(text) || EVENT_ATTRIBUTE.test(text) || XHTML.test(text)) return false;

  // Browsers skip white space and control characters inside a scheme.
  return !SCRIPT_URL.test(decodeCharRefs(text).replace(/[\u0000-\u0020]+/g, ""));
}
