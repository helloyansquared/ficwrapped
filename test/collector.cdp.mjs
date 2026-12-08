// End-to-end test of the real bookmark collector (public/c.js + public/core.js) on a mocked archiveofourown.org,
// using headless Chrome over the DevTools protocol only (no Playwright needed; Node 22+ for the global WebSocket).
// Every request to archiveofourown.org and to the FicWrapped site is answered from the fixtures and public/.
//   node test/collector.cdp.mjs            (CHROME=path/to/chrome to override the browser)
// Checks: the reader flow reads History until the year's start; Writer's Edition reads Statistics, then the works list
// until works older than the year; asking for a year with no chapters offers the years AO3 has.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import assert from "node:assert";
const require = createRequire(import.meta.url);
const { page: historyPage, SAMPLE, bookmarksPage } = require("./fixture.js");
const { statsPage, worksPage, WSAMPLE } = require("./stats-fixture.js");
const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const CHROME = process.env.CHROME || (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
  : process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const w = o => ({ ...SAMPLE[0], a: ["me"], ...o });
const AO3 = {
  "/": '<!DOCTYPE html><html><body><div id="header"><ul><li id="greeting"><a href="/users/me">Hi, me!</a></li></ul></div><div id="main">home</div></body></html>',
  stats: { "2026": statsPage(WSAMPLE), other: statsPage(WSAMPLE, { years: ["All Years", "2026"], current: "All Years" }) },
  works: { "1": worksPage([w({ id: 201, t: "Lanterns Over the Lake", upd: "20 Nov 2026" }), w({ id: 202, t: "A Small Kindness", upd: "3 Feb 2026" })], { pageNo: 1, last: 2 }),
           "2": worksPage([w({ id: 150, t: "Old", upd: "1 Jun 2025" })], { pageNo: 2, last: 2 }) },
  readings: { "1": historyPage(SAMPLE.slice(0, 3), { pageNo: 1, last: 2 }), "2": historyPage(SAMPLE.slice(3), { pageNo: 2, last: 2 }) },
  // page 1: two 2026 works and a series; page 2: a 2026 work, a deleted one and a 2025 work; page 3 is all 2025, so it stops there
  bookmarks: { "1": bookmarksPage([{ ...SAMPLE[0], bd: "05 Dec 2026" }, { series: 1, bd: "01 Dec 2026" }, { ...SAMPLE[1], bd: "12 Oct 2026" }], { pageNo: 1, last: 3 }),
               "2": bookmarksPage([{ ...SAMPLE[2], bd: "02 Feb 2026" }, { deleted: 1, bd: "01 Feb 2026" }, { ...SAMPLE[4], bd: "20 Dec 2025" }], { pageNo: 2, last: 3 }),
               "3": bookmarksPage([{ ...SAMPLE[4], id: 98, t: "Older", bd: "01 Jan 2025" }], { pageNo: 3, last: 3 }) }
};
const mime = f => ({ ".js": "application/javascript", ".html": "text/html", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp" })[path.extname(f)] || "text/plain";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fwcdp-"));
const port = 9300 + Math.floor(Math.random() * 600);
const ch = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
let ws, id = 0; const pend = new Map(); const calls = []; const sessions = [];
const send = (method, params = {}, sessionId) => new Promise(res => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
async function answer(m) {
  const u = new URL(m.params.request.url); let body = "not found", ct = "text/html", status = 404;
  if (u.hostname === "archiveofourown.org") {
    calls.push(u.pathname + u.search); status = 200;
    if (u.pathname === "/") body = AO3["/"];
    else if (u.pathname === "/users/me/stats") body = u.searchParams.get("year") === "2026" ? AO3.stats["2026"] : AO3.stats.other;
    else if (u.pathname === "/users/me/works") body = AO3.works[u.searchParams.get("page") || "1"] || AO3.works["2"];
    else if (u.pathname === "/users/me/bookmarks") body = AO3.bookmarks[u.searchParams.get("page") || "1"];
    else if (u.pathname === "/users/me/readings") body = AO3.readings[u.searchParams.get("page") || "1"] || AO3.readings["2"];
    else status = 404;
  } else if (u.hostname === "ficwrapped.yansquared.com") {
    let f = path.join(PUB, decodeURIComponent(u.pathname)); if (u.pathname.endsWith("/")) f = path.join(f, "index.html");
    if (fs.existsSync(f) && f.startsWith(PUB)) { body = fs.readFileSync(f); ct = mime(f); status = 200; }
  } else return send("Fetch.failRequest", { requestId: m.params.requestId, errorReason: "BlockedByClient" }, m.sessionId);
  return send("Fetch.fulfillRequest", { requestId: m.params.requestId, responseCode: status, responseHeaders: [{ name: "Content-Type", value: ct }], body: Buffer.from(body).toString("base64") }, m.sessionId);
}
async function main() {
  let ver; for (let i = 0; i < 60 && !ver; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await sleep(200); } }
  assert.ok(ver, "Chrome did not start: " + CHROME);
  ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = async ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result || m); pend.delete(m.id); return; }
    if (m.method === "Target.attachedToTarget") { const sid = m.params.sessionId; sessions.push(sid); await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] }, sid); await send("Runtime.runIfWaitingForDebugger", {}, sid); }
    if (m.method === "Fetch.requestPaused") await answer(m);
  };
  await send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
  await send("Target.createTarget", { url: "about:blank" }); await sleep(800);
  const s0 = sessions[0];
  const ev = async expr => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, s0); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const panel = () => ev(`document.getElementById('ficwrapped-panel').shadowRoot.getElementById('b').innerText`);
  async function open() {
    calls.length = 0;
    await send("Page.navigate", { url: "https://archiveofourown.org/" }, s0); await sleep(1200);
    await ev(`(function(){var s=document.createElement('script');s.src='https://ficwrapped.yansquared.com/c.js?t='+Date.now();document.body.appendChild(s);})()`);
    for (let i = 0; i < 30; i++) { await sleep(200); if (await ev(`!!document.getElementById('ficwrapped-panel')`)) return; }
    throw new Error("panel did not open");
  }
  async function until(re, ms) { let t = ""; for (let i = 0; i < ms / 250; i++) { t = await panel(); if (re.test(t)) return t; await sleep(250); } throw new Error("panel never matched " + re + ":\n" + t); }

  // 1. reader: History pages until the year's start (page 2 holds a 2025 entry)
  await open();
  await ev(`(function(){var r=document.getElementById('ficwrapped-panel').shadowRoot; r.getElementById('yr').value='2026'; r.getElementById('start').click();})()`);
  let t = await until(/^Done:/m, 15000);
  assert.deepStrictEqual(calls.filter(c => c.startsWith("/users")), ["/users/me/readings?page=1", "/users/me/readings?page=2"]);
  assert.match(t, /Done: 3 fics in 2026/);

  // 2. writer: Statistics, then works pages 1-2 (page 2 is older than 2026, so it stops)
  await open();
  await ev(`(function(){var r=document.getElementById('ficwrapped-panel').shadowRoot; r.getElementById('yr').value='2026'; r.getElementById('writer').click();})()`);
  t = await until(/^Done:/m, 15000);
  assert.deepStrictEqual(calls.filter(c => c.startsWith("/users")), ["/users/me/stats?flat_view=true&year=2026", "/users/me/works?page=1", "/users/me/works?page=2"]);
  assert.match(t, /Done: 3 works in 2026/); assert.match(t, /56,300 words/);

  // 3. writer, a year with no chapters: AO3 falls back to All Years; the panel offers the real years
  await open();
  await ev(`(function(){var r=document.getElementById('ficwrapped-panel').shadowRoot; r.getElementById('yr').value='2025'; r.getElementById('writer').click();})()`);
  t = await until(/Nothing posted in 2025/, 10000);
  assert.ok(await ev(`!!document.getElementById('ficwrapped-panel').shadowRoot.querySelector('button[data-y="2026"]')`), "offers 2026");
  // 4. bookmarks: Bookmarks pages until one is all older than the year (same rule as History); series don't count, the deleted one isn't a fic
  await open();
  await ev(`(function(){var r=document.getElementById('ficwrapped-panel').shadowRoot; r.getElementById('yr').value='2026'; r.getElementById('bmk').click();})()`);
  t = await until(/^Done:/m, 15000);
  assert.deepStrictEqual(calls.filter(c => c.startsWith("/users")), ["/users/me/bookmarks?page=1", "/users/me/bookmarks?page=2", "/users/me/bookmarks?page=3"]);
  assert.match(t, /Done: 3 bookmarked fics in 2026/);
  console.log("collector e2e passed");
}
main().then(() => { ch.kill(); process.exit(0); }, e => { console.error(e); ch.kill(); process.exit(1); });
