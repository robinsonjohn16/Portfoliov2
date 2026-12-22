/**
 * node test/support/stack.mjs build   builds the app with test settings
 * node test/support/stack.mjs start   starts it, with a stand-in for Razorpay and a local mailbox
 */
import { spawn } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { appEnv, FAKES_PORT, SMTP_PORT } from "./env.mjs";

const mails = [];
const razorpay = new Map();
let made = 0;

const next = path.resolve("node_modules/next/dist/bin/next");
const run = (args, extra = {}) =>
  spawn(process.execPath, [next, ...args], { stdio: "inherit", env: { ...process.env, ...appEnv, ...extra } });

if (process.argv[2] === "build") {
  // The build carries test settings, so it never replaces a normal build without asking.
  const marker = ".next/test-build";
  if (existsSync(".next/BUILD_ID") && !existsSync(marker)) {
    console.error("A normal build is in .next. Delete that folder first: the tests put their own build there.");
    process.exit(1);
  }
  run(["build"]).on("exit", (code) => {
    if (code === 0) writeFileSync(marker, "Made by npm run test:build. Run npm run build before npm start.\n");
    process.exit(code ?? 1);
  });
} else {
  startMailbox();
  startFakes();
  // "-H localhost": with another name, subdomain requests take a different path inside Next.
  const app = run(["start", "-H", "localhost"], {
    NODE_OPTIONS: `--require ${JSON.stringify(path.resolve("test/support/offline.cjs"))}`,
  });
  app.on("exit", (code) => process.exit(code ?? 1));
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => app.kill(signal));
}

/** Just enough SMTP to receive the app's emails and keep them in memory. */
function startMailbox() {
  net
    .createServer((socket) => {
      let buffer = "";
      let mail = null; // set while a message body is being received
      let to = [];
      const say = (line) => socket.write(line + "\r\n");
      say("220 test");
      socket.on("error", () => {});
      socket.on("data", (chunk) => {
        buffer += chunk.toString("utf8");
        for (let end; (end = buffer.indexOf("\r\n")) >= 0; ) {
          const line = buffer.slice(0, end);
          buffer = buffer.slice(end + 2);
          if (mail !== null) {
            if (line === ".") {
              mails.push({ to, text: decode(mail) });
              mail = null;
              to = [];
              say("250 ok");
            } else mail += line.replace(/^\.\./, ".") + "\r\n";
          } else if (/^EHLO/i.test(line)) socket.write("250-test\r\n250 AUTH PLAIN\r\n");
          else if (/^AUTH/i.test(line)) say("235 ok");
          else if (/^RCPT TO/i.test(line)) {
            to.push(line.match(/<([^>]*)>/)[1].toLowerCase());
            say("250 ok");
          } else if (/^DATA/i.test(line)) {
            mail = "";
            say("354 go");
          } else if (/^QUIT/i.test(line)) {
            say("221 bye");
            socket.end();
          } else say("250 ok");
        }
      });
    })
    .listen(SMTP_PORT, "127.0.0.1");
}

function decode(raw) {
  const [head, ...rest] = raw.split("\r\n\r\n");
  const body = rest.join("\r\n\r\n");
  if (/base64/i.test(head)) return head + "\n\n" + Buffer.from(body, "base64").toString("utf8");
  const bytes = body.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  return head + "\n\n" + Buffer.from(bytes, "latin1").toString("utf8");
}

/** Razorpay's API under /v1, plus /mail and /razorpay for the tests to read and prepare. */
function startFakes() {
  http
    .createServer(async (req, res) => {
      let text = "";
      for await (const chunk of req) text += chunk;
      const url = new URL(req.url, "http://fakes");
      const send = (status, body) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(body));
      };
      const notFound = () => send(400, { error: { code: "BAD_REQUEST_ERROR", description: "The id provided does not exist" } });

      if (url.pathname === "/mail") return send(200, mails.filter((m) => m.to.includes(url.searchParams.get("to"))));
      if (url.pathname === "/razorpay" && req.method === "POST") {
        const entity = JSON.parse(text);
        razorpay.set(entity.id, entity);
        return send(200, entity);
      }
      if (url.pathname === "/razorpay") return razorpay.has(url.searchParams.get("id")) ? send(200, razorpay.get(url.searchParams.get("id"))) : notFound();

      const [, , kind, id, action] = url.pathname.split("/");
      if (req.method === "POST" && !id) {
        const prefix = { orders: "order", subscriptions: "sub" }[kind];
        if (!prefix) return notFound();
        const entity = { ...JSON.parse(text), id: `${prefix}_made${++made}`, status: "created", created_at: Math.floor(Date.now() / 1000) };
        razorpay.set(entity.id, entity);
        return send(200, entity);
      }
      const entity = razorpay.get(id);
      if (!entity || entity.broken) return entity ? send(500, { error: { description: "down" } }) : notFound();
      if (action === "cancel") Object.assign(entity, { status: "cancelled", cancelRequest: text ? JSON.parse(text) : {} });
      return send(200, entity);
    })
    .listen(FAKES_PORT, "127.0.0.1");
}
