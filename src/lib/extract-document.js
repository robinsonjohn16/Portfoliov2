import { spawn } from "node:child_process";
import fs from "node:fs/promises";

const MAX_RSS_MB = 300;
const MAX_MS = 15_000;
const MAX_CHARS = 100_000; // the caller uses the first 15,000
const MAX_AT_ONCE = 2;
const MAX_WAITING = 10;
const MAX_WAIT_MS = 30_000;

let running = 0;
const waiting = [];
const visitors = new Set(); // one document at a time each, so nobody can fill the queue

// Runs in its own process: a small file can unpack to gigabytes, or keep the parser
// busy for minutes, and either would take every customer's site down with it.
const CHILD = `
const [kind, max] = process.argv.slice(1);
const chunks = [];
process.stdin.on("data", (c) => chunks.push(c)).on("end", async () => {
  try {
    const buffer = Buffer.concat(chunks);
    // pdf-parse misreads a Node Buffer on current Node versions; a plain Uint8Array works.
    const text = kind === "pdf"
      ? (await require("pdf-parse")(new Uint8Array(buffer))).text
      : (await require("mammoth").extractRawText({ buffer })).value;
    process.stdout.write(String(text || "").slice(0, Number(max)), () => process.exit(0));
  } catch (error) {
    process.stderr.write(String(error?.message || error).slice(0, 300), () => process.exit(1));
  }
});`;

async function rssMb(pid) {
  try {
    const pages = Number((await fs.readFile(`/proc/${pid}/statm`, "utf8")).split(" ")[1]);
    return (pages * 4096) / 1024 / 1024;
  } catch {
    return 0; // no /proc (macOS): the time and heap limits still apply
  }
}

export class ExtractorBusyError extends Error {}

async function takeTurn() {
  if (running < MAX_AT_ONCE) {
    running++;
    return;
  }
  if (waiting.length >= MAX_WAITING) throw new ExtractorBusyError("Too many documents are being read.");
  await new Promise((resolve, reject) => {
    const turn = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      waiting.splice(waiting.indexOf(turn), 1);
      reject(new ExtractorBusyError("Too many documents are being read."));
    }, MAX_WAIT_MS);
    waiting.push(turn);
  });
}

function endTurn() {
  const next = waiting.shift();
  if (next) next(); // hands over this place, so `running` stays the same
  else running--;
}

/** @param {"pdf" | "docx"} kind */
export async function extractDocumentText(buffer, kind, visitor) {
  if (visitors.has(visitor)) throw new ExtractorBusyError("This visitor's last document is still being read.");
  visitors.add(visitor);
  try {
    await takeTurn();
    try {
      return await readInChild(buffer, kind);
    } finally {
      endTurn();
    }
  } finally {
    visitors.delete(visitor);
  }
}

async function readInChild(buffer, kind) {
  return new Promise((resolve, reject) => {
    // Empty env: the parser handles strangers' files and needs none of our secrets.
    const child = spawn(
      process.execPath,
      ["--max-old-space-size=192", "-e", CHILD, "--", kind, String(MAX_CHARS)],
      { cwd: process.cwd(), env: {}, stdio: ["pipe", "pipe", "pipe"] }
    );
    const out = [];
    const err = [];
    let stopped = "";
    const stop = (why) => {
      stopped ||= why;
      child.kill("SIGKILL");
    };
    const timer = setTimeout(() => stop("took too long"), MAX_MS);
    const watch = setInterval(async () => {
      if ((await rssMb(child.pid)) > MAX_RSS_MB) stop("used too much memory");
    }, 50);
    const finish = () => {
      clearTimeout(timer);
      clearInterval(watch);
    };
    child.stdout.on("data", (c) => out.push(c));
    child.stderr.on("data", (c) => err.push(c));
    child.stdin.on("error", () => {}); // the child may exit before reading everything
    child.on("error", (error) => {
      finish();
      reject(error);
    });
    child.on("close", (code) => {
      finish();
      if (code === 0) resolve(Buffer.concat(out).toString("utf8"));
      else reject(new Error(stopped || Buffer.concat(err).toString("utf8").slice(0, 300) || `exit ${code}`));
    });
    child.stdin.end(buffer);
  });
}
