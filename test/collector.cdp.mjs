// End-to-end test of the real bookmark collector (public/c.js + public/core.js) on a mocked archiveofourown.org,
// using headless Chrome over the DevTools protocol only (no Playwright needed; Node 22+ for the global WebSocket).
// Every request to archiveofourown.org and to the FicWrapped site is answered from the fixtures and public/.
//   node test/collector.cdp.mjs            (CHROME=path/to/chrome to override the browser)
// Checks: the reader flow reads History until the year's start; Writer's Edition reads Statistics, then the works list
// until works older than the year; asking for a year with no chapters offers the years AO3 has.
// Then the "it stopped after 20 of my 300-something pages" report (12-12): closing the box mid-scan leaves nothing behind
// that answers the next Wrapped tab; Stop says it stopped early and offers Start over; the bookmark clicked again on a
// finished box starts over; one year doesn't say "of 340"; Clear & start over on FicWrapped; a Wrapped too big to keep.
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
  "/": '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><div id="header"><ul><li id="greeting"><a href="/users/me">Hi, me!</a></li></ul></div><div id="main">home</div></body></html>',
  stats: { "2026": statsPage(WSAMPLE), other: statsPage(WSAMPLE, { years: ["All Years", "2026"], current: "All Years" }) },
  works: { "1": worksPage([w({ id: 201, t: "Lanterns Over the Lake", upd: "20 Nov 2026" }), w({ id: 202, t: "A Small Kindness", upd: "3 Feb 2026" })], { pageNo: 1, last: 2 }),
           "2": worksPage([w({ id: 150, t: "Old", upd: "1 Jun 2025" })], { pageNo: 2, last: 2 }) },
  readings: { "1": historyPage(SAMPLE.slice(0, 3), { pageNo: 1, last: 2 }), "2": historyPage(SAMPLE.slice(3), { pageNo: 2, last: 2 }) },
  // page 1: two 2026 works and a series; page 2: a 2026 work, a deleted one and a 2025 work; page 3 is all 2025, so it stops there
  bookmarks: { "1": bookmarksPage([{ ...SAMPLE[0], bd: "05 Dec 2026" }, { series: 1, bd: "01 Dec 2026" }, { ...SAMPLE[1], bd: "12 Oct 2026" }], { pageNo: 1, last: 3 }),
               "2": bookmarksPage([{ ...SAMPLE[2], bd: "02 Feb 2026" }, { deleted: 1, bd: "01 Feb 2026" }, { ...SAMPLE[4], bd: "20 Dec 2025" }], { pageNo: 2, last: 3 }),
               "3": bookmarksPage([{ ...SAMPLE[4], id: 98, t: "Older", bd: "01 Jan 2025" }], { pageNo: 3, last: 3 }) }
};
// A long History: AO3 lists 340 pages, page 1 is 2026 and page 2 is all 2025, so one year stops at page 2.
const BIG = { "1": historyPage(SAMPLE.slice(0, 3), { pageNo: 1, last: 340 }), "2": historyPage([SAMPLE[4]], { pageNo: 2, last: 340 }) };
let big = null, slow = {};   // big: answer History from BIG; slow: delay (ms) before answering these paths
const hits = [];             // every POST to /api/hit (found.js), with the tab (CDP session) that sent it
// The FicWrapped home page, as served here, records each fw-data message it gets, before its own script runs.
const RECORD = `window.__fwmsgs = []; addEventListener("message", function (e) { if (e.data && e.data.type === "fw-data") window.__fwmsgs.push({ n: e.data.payload.items.length, at: e.data.payload.at }); });`;
const mime = f => ({ ".js": "application/javascript", ".html": "text/html", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp" })[path.extname(f)] || "text/plain";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fwcdp-"));
const port = 9300 + Math.floor(Math.random() * 600);
// host-resolver-rules: a request that somehow isn't answered below fails instead of reaching the live site (and its stats)
const ch = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "--no-first-run", "--host-resolver-rules=MAP * ~NOTFOUND", "about:blank"], { stdio: "ignore" });
let ws, id = 0; const pend = new Map(); const calls = []; const sessions = [];
const send = (method, params = {}, sessionId) => new Promise(res => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
async function answer(m) {
  const u = new URL(m.params.request.url); let body = "not found", ct = "text/html", status = 404;
  if (u.hostname === "archiveofourown.org") {
    calls.push(u.pathname + u.search); status = 200;
    if (slow[u.pathname + u.search]) await sleep(slow[u.pathname + u.search]);
    if (u.pathname === "/") body = AO3["/"];
    else if (u.pathname === "/users/me/readings" && big) body = big[u.searchParams.get("page") || "1"] || big["2"];
    else if (u.pathname === "/users/me/stats") body = u.searchParams.get("year") === "2026" ? AO3.stats["2026"] : AO3.stats.other;
    else if (u.pathname === "/users/me/works") body = AO3.works[u.searchParams.get("page") || "1"] || AO3.works["2"];
    else if (u.pathname === "/users/me/bookmarks") body = AO3.bookmarks[u.searchParams.get("page") || "1"];
    else if (u.pathname === "/users/me/readings") body = AO3.readings[u.searchParams.get("page") || "1"] || AO3.readings["2"];
    else status = 404;
  } else if (u.hostname === "ficwrapped.yansquared.com" && u.pathname === "/api/hit" && m.params.request.method === "POST") {
    const r = m.params.request;
    const d = r.postData != null ? r.postData : (r.postDataEntries || []).map(e => Buffer.from(e.bytes || "", "base64").toString()).join("");
    try { hits.push({ sid: m.sessionId, ...JSON.parse(d) }); } catch { hits.push({ sid: m.sessionId, t: "?unparsed", raw: d }); }
    return send("Fetch.fulfillRequest", { requestId: m.params.requestId, responseCode: 204, responseHeaders: [] }, m.sessionId);
  } else if (u.hostname === "ficwrapped.yansquared.com") {
    let f = path.join(PUB, decodeURIComponent(u.pathname)); if (u.pathname.endsWith("/")) f = path.join(f, "index.html");
    if (fs.existsSync(f) && f.startsWith(PUB)) { body = fs.readFileSync(f); ct = mime(f); status = 200; }
    if (u.pathname === "/") body = body.toString().replace("<head>", "<head><script>" + RECORD + "</script>");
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
    if (m.method === "Target.attachedToTarget") { const sid = m.params.sessionId; await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] }, sid); if (m.params.targetInfo.type === "page") sessions.push(sid); await send("Runtime.runIfWaitingForDebugger", {}, sid); }
    if (m.method === "Fetch.requestPaused") await answer(m);
  };
  await send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
  await send("Target.createTarget", { url: "about:blank" }); await sleep(800);
  const s0 = sessions[0];
  const evIn = async (sid, expr, userGesture = false) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture }, sid); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const ev = (expr, userGesture) => evIn(s0, expr, userGesture);
  const panel = () => ev(`(function(){var p=document.getElementById('ficwrapped-panel'); return p ? p.shadowRoot.getElementById('b').innerText : "";})()`);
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

  const R = `document.getElementById('ficwrapped-panel').shadowRoot`;
  const has = id => ev(`!!(document.getElementById('ficwrapped-panel') && ${R}.getElementById('${id}'))`);
  const startRun = yr => ev(`(function(){var r=${R}; r.getElementById('yr').value='${yr}'; r.getElementById('start').click();})()`);
  // the bookmark clicked again in the same AO3 tab, without reloading it
  const inject = () => ev(`(function(){var s=document.createElement('script');s.src='https://ficwrapped.yansquared.com/c.js?t='+Date.now();document.body.appendChild(s);})()`);
  async function poll(sid, expr, ms, what) { for (let i = 0; i < ms / 250; i++) { if (await evIn(sid, expr).catch(() => false)) return; await sleep(250); } throw new Error("timed out: " + what); }

  // 5. closed with × while page 2 is loading, then run again in the same tab: the Wrapped tab gets only the new run's
  //    data. Before the fix the closed box's message listener stayed behind and also answered, with what it had read.
  big = BIG; slow = { "/users/me/readings?page=2": 2000 };
  await open(); await startRun("2026");
  await until(/History page 2/, 8000);
  await ev(`${R}.querySelector('.x').click()`);
  assert.strictEqual(await ev(`!!document.getElementById('ficwrapped-panel') || !!window.__ficwrapped`), false, "box closed");
  await sleep(2600); // page 2 arrives after the box closed
  big = null; slow = {};
  await inject(); await until(/Read my History/, 5000);
  await startRun("2026");
  t = await until(/^Done:/m, 15000);
  assert.match(t, /Done: 3 fics in 2026/);
  const before = sessions.length;
  hits.length = 0;
  await ev(`${R}.getElementById('open').click()`, true);
  for (let i = 0; i < 40 && sessions.length === before; i++) await sleep(250);
  const s1 = sessions[sessions.length - 1];
  assert.notStrictEqual(s1, s0, "Open my Wrapped opened a tab");
  await poll(s1, `document.getElementById('wrapped').classList.contains('on')`, 15000, "Wrapped shown in the new tab");
  await sleep(1500); // room for any late answer
  const msgs = await evIn(s1, `window.__fwmsgs`);
  assert.ok(msgs.length >= 1, "got the data");
  assert.deepStrictEqual(msgs.filter(m => m.n !== 5), [], "only the new run's 5 entries were sent: " + JSON.stringify(msgs));
  assert.strictEqual(await evIn(s1, `JSON.parse(localStorage.getItem('fw-data')).items.length`), 5);
  assert.deepStrictEqual(hits.filter(h => h.sid === s1 && h.t === "made").length, 1, "a real Wrapped from AO3 is counted as made once: " + JSON.stringify(hits));
  t = await until(/Sent to your Wrapped tab/, 5000);
  assert.ok(await has("redo"), "Start over on the Sent screen");
  // 6. the bookmark clicked again while the box says Sent: back to the start screen
  await inject(); await until(/Read my History/, 5000);
  assert.ok(await has("start")); assert.ok(!(await has("open")));

  // 7. one year of a long History: it stops at the start of the year, so the box doesn't say "page 2 of 340"
  //    (that read as "it gave up after 20 of my 300-something pages")
  big = BIG; slow = { "/users/me/readings?page=2": 2000 };
  await open(); await startRun("2026");
  t = await until(/History page 2/, 8000);
  assert.doesNotMatch(t, /of 340/); assert.match(t, /3 fics so far/); assert.match(t, /Back to Jan 2026/); assert.match(t, /start of 2026/); assert.match(t, /340 pages in all/);
  t = await until(/^Done:/m, 15000);
  assert.match(t, /Done: 3 fics in 2026/); assert.doesNotMatch(t, /Stopped early/);
  // 8. the bookmark clicked again while the box says Done: back to the start screen, not the old result
  await inject(); await until(/Read my History/, 5000);
  assert.ok(await has("start")); assert.ok(!(await has("open")));

  // 9. all time on the same History does count against AO3's 340 pages; "Stop and use what's loaded" answers at once,
  //    the Done screen says it stopped early and offers Start over, and Start over runs a full new scan
  await startRun("all");
  t = await until(/History page 2 of 340/, 8000);
  assert.strictEqual(await ev(`(function(){var h=${R}.getElementById('halt'); h.click(); return h.disabled + ' ' + h.textContent;})()`), "true Stopping…");
  t = await until(/^Done:/m, 10000);
  assert.match(t, /Done: 4 fics/); assert.match(t, /Stopped early at History page 2 of 340/);
  assert.ok(await has("redo"), "Start over on the Done screen");
  big = null; slow = {};
  await ev(`${R}.getElementById('redo').click()`);
  await until(/Read my History/, 3000);
  calls.length = 0;
  await startRun("2026");
  t = await until(/^Done:/m, 15000);
  assert.match(t, /Done: 3 fics in 2026/); assert.doesNotMatch(t, /Stopped early/);
  assert.deepStrictEqual(calls.filter(c => c.startsWith("/users")), ["/users/me/readings?page=1", "/users/me/readings?page=2"]);

  // 10. FicWrapped, "Clear & start over": forgets the saved Wrapped (not the Supporter Pack key), here and in another open tab
  await send("Page.navigate", { url: "https://ficwrapped.yansquared.com/" }, s0);
  await poll(s0, `document.getElementById('wrapped').classList.contains('on')`, 10000, "saved Wrapped restored in a second tab");
  await evIn(s1, `localStorage.setItem('fw-license', JSON.stringify({ key: 'TEST-KEY', id: 'i1' })); document.getElementById('clearWrapped').click();`);
  let st = await evIn(s1, `[localStorage.getItem('fw-data'), localStorage.getItem('fw-license'), document.getElementById('wrapped').classList.contains('on'), document.getElementById('tnote').hidden, document.getElementById('tstat').textContent]`);
  assert.strictEqual(st[0], null, "fw-data removed"); assert.strictEqual(JSON.parse(st[1]).key, "TEST-KEY", "license kept");
  assert.strictEqual(st[2], false, "Wrapped hidden"); assert.strictEqual(st[3], false, "note at the top"); assert.match(st[4], /cleared/i);
  await poll(s0, `!document.getElementById('wrapped').classList.contains('on')`, 5000, "the other tab hid its copy");
  // a Wrapped made in one tab shows in the other
  await evIn(s1, `document.getElementById('sample').click()`);
  await poll(s0, `document.getElementById('wTitle').textContent.includes('example_reader')`, 8000, "the other tab shows the new Wrapped");
  await send("Page.reload", {}, s1);
  await sleep(1500); await poll(s1, `document.readyState === 'complete'`, 8000, "reload");
  assert.strictEqual(await evIn(s1, `document.getElementById('wrapped').classList.contains('on')`), true, "saved Wrapped restored after reload");

  // 11. too big for the browser's storage: the older saved Wrapped is dropped, not brought back on reload, and the note
  //     under the title stays after the cards are drawn
  await evIn(s1, `localStorage.setItem('fw-data', JSON.stringify({ user: 'stale', year: ${new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear()}, items: sampleItems().slice(0, 5), at: '2026-12-01T00:00:00.000Z' }))`);
  await evIn(s1, `(function(){ var o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'fw-data') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; setData({ user: 'big_reader', year: thisYear, items: sampleItems() }, 'file'); })()`);
  await poll(s1, `document.getElementById('wTitle').textContent.includes('big_reader')`, 8000, "big Wrapped drawn");
  await sleep(300);
  st = await evIn(s1, `[localStorage.getItem('fw-data'), document.getElementById('unsavedNote').hidden, getComputedStyle(document.getElementById('unsavedNote')).display, document.getElementById('unsavedNote').textContent]`);
  assert.strictEqual(st[0], null, "stale fw-data removed"); assert.strictEqual(st[1], false); assert.notStrictEqual(st[2], "none"); assert.match(st[3], /too big/);
  await send("Page.reload", {}, s1);
  await sleep(1500); await poll(s1, `document.readyState === 'complete'`, 8000, "reload");
  assert.strictEqual(await evIn(s1, `document.getElementById('wrapped').classList.contains('on')`), false, "nothing brought back");

  // 12. Bringing back a saved Wrapped is not making one (12-12: 3942788 moved the counting after the font wait, so
  //     found.js was loaded by then and every returning visitor in a new tab counted "made" again, plus s:bookmarks /
  //     s:writer). Each check opens a fresh tab (empty sessionStorage, so found.js would send again) with fw-data saved.
  const saveData = expr => evIn(s1, `localStorage.setItem('fw-data', JSON.stringify(${expr})); true`);
  const tabs = [];
  async function fresh(url) {
    const n = sessions.length;
    const { targetId } = await send("Target.createTarget", { url }); tabs.push(targetId);
    for (let i = 0; i < 40 && sessions.length === n; i++) await sleep(250);
    const sid = sessions[sessions.length - 1];
    await poll(sid, `location.host === 'ficwrapped.yansquared.com' && document.readyState === 'complete'`, 10000, "fresh tab loaded");
    await poll(sid, `document.getElementById('wrapped').classList.contains('on')`, 10000, "saved Wrapped restored in a fresh tab");
    await sleep(1500); // room for any late beacon
    return sid;
  }
  const sent = (sid, t) => hits.filter(h => h.sid === sid && h.t === t).length;
  const READER = `{ user: 'saved_reader', year: thisYear, items: sampleItems(), at: new Date().toISOString() }`;
  // a) saved Reader Wrapped
  hits.length = 0; await saveData(READER);
  let sx = await fresh("https://ficwrapped.yansquared.com/");
  assert.strictEqual(sent(sx, "land"), 1, "the fresh tab's landing is counted (so hits are seen): " + JSON.stringify(hits));
  assert.strictEqual(sent(sx, "made"), 0, "restored Reader Wrapped not counted as made: " + JSON.stringify(hits));
  // b) saved Bookmarks Wrapped
  hits.length = 0; await saveData(`Object.assign(${READER}, { src: 'bookmarks' })`);
  sx = await fresh("https://ficwrapped.yansquared.com/");
  assert.match(await evIn(sx, `document.getElementById('wTitle').textContent`), /Bookmarks Edition/);
  assert.strictEqual(sent(sx, "made"), 0, "restored Bookmarks Wrapped not counted as made: " + JSON.stringify(hits));
  assert.strictEqual(sent(sx, "s:bookmarks"), 0, "restored Bookmarks Wrapped not counted as s:bookmarks: " + JSON.stringify(hits));
  // c) saved Writer's Edition; ticking a work off redraws the cards but still isn't a new Wrapped
  hits.length = 0; await saveData(`Object.assign(sampleWriter(), { user: 'saved_writer', hidden: [], at: new Date().toISOString() })`);
  sx = await fresh("https://ficwrapped.yansquared.com/");
  assert.match(await evIn(sx, `document.getElementById('wTitle').textContent`), /Writer's Edition/);
  const lede0 = await evIn(sx, `document.getElementById('wLede').textContent`);
  await evIn(sx, `document.querySelector('#wlistBox input[type=checkbox]').click(); true`);
  await poll(sx, `document.getElementById('wLede').textContent !== ${JSON.stringify(lede0)}`, 5000, "cards redrawn after unticking a work");
  assert.match(await evIn(sx, `document.getElementById('wLede').textContent`), /1 work is left off/);
  await sleep(1500);
  assert.strictEqual(sent(sx, "made"), 0, "restored / re-ticked Writer's Edition not counted as made: " + JSON.stringify(hits));
  assert.strictEqual(sent(sx, "s:writer"), 0, "restored / re-ticked Writer's Edition not counted as s:writer: " + JSON.stringify(hits));
  // d) back from checkout (?license_key=) with a Wrapped saved (/api/license isn't mocked: the key check just fails)
  hits.length = 0; await saveData(READER);
  sx = await fresh("https://ficwrapped.yansquared.com/?unlock=1&license_key=TEST-KEY");
  assert.strictEqual(sent(sx, "made"), 0, "Wrapped restored after checkout not counted as made: " + JSON.stringify(hits));
  // e) in that same tab, a new Wrapped still counts: the example as s:sample, a real one as made
  await evIn(sx, `document.getElementById('sample').click(); true`);
  await poll(sx, `document.getElementById('wTitle').textContent.includes('example_reader')`, 8000, "example drawn");
  await sleep(1500);
  assert.strictEqual(sent(sx, "s:sample"), 1, "example data counted as s:sample: " + JSON.stringify(hits));
  assert.strictEqual(sent(sx, "made"), 0, "example data not counted as made");
  await evIn(sx, `setData({ user: 'new_reader', year: thisYear, items: sampleItems() }, 'file'); true`);
  await poll(sx, `document.getElementById('wTitle').textContent.includes('new_reader')`, 8000, "real Wrapped drawn");
  await sleep(1500);
  assert.strictEqual(sent(sx, "made"), 1, "a real new Wrapped is still counted as made: " + JSON.stringify(hits));
  for (const t of tabs) await send("Target.closeTarget", { targetId: t });
  console.log("collector e2e passed");
}
main().then(() => { ch.kill(); process.exit(0); }, e => { console.error(e); ch.kill(); process.exit(1); });
