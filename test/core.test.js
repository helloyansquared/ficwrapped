const assert = require("assert");
const { parseHTML } = require("linkedom");
const FW = require("../public/core.js");
const { page, SAMPLE, bookmarksPage } = require("./fixture.js");

const doc = parseHTML(page(SAMPLE, { pageNo: 1, last: 3 })).document;
const r = FW.parseReadingsDoc(doc);
assert.strictEqual(r.items.length, 5);
assert.strictEqual(r.next, true);
assert.strictEqual(r.last, 3);
const [a, b, c, d, e] = r.items;
assert.deepStrictEqual([a.id, a.t, a.a[0], a.f[0], a.rt, a.done, a.w, a.chp, a.cht, a.k, a.h, a.lv, a.v, a.lang], [101, "The Long Way Home", "inkwell", "Harry Potter - J. K. Rowling", "Teen And Up Audiences", 1, 120345, 30, 30, 5012, 90233, "2026-11-24", 4, "English"]);
assert.deepStrictEqual(a.r, ["Draco Malfoy/Harry Potter"]);
assert.deepStrictEqual(a.g, ["Slow Burn", "Enemies to Lovers", "Fluff"]);
assert.deepStrictEqual(b.a, ["kestrel", "moth"]);
assert.deepStrictEqual(b.cat, ["F/M", "M/M"]);
assert.strictEqual(b.done, 0); assert.strictEqual(b.cht, 0); assert.strictEqual(b.mfl, 1);
assert.strictEqual(c.t, "<script>alert(1)</script>"); assert.deepStrictEqual(c.a, ["Anonymous"]);
assert.strictEqual(d.del, 1); assert.strictEqual(d.lv, "2026-02-03");
assert.strictEqual(e.lv, "2025-12-30");
const last = FW.parseReadingsDoc(parseHTML(page(SAMPLE.slice(0, 1), { pageNo: 3, last: 3 })).document);
assert.strictEqual(last.next, false);

// stats
const st = FW.computeStats(r.items, 2026);
assert.strictEqual(st.works, 3);
assert.strictEqual(st.deleted, 1);
assert.strictEqual(st.words, 120345 + 45001 + 1500);
assert.strictEqual(st.visits, 7);
assert.strictEqual(st.fandoms[0].name, "Harry Potter - J. K. Rowling");
assert.strictEqual(st.fandoms[0].n, 2);
assert.strictEqual(st.fandoms[0].short, "Harry Potter");
assert.strictEqual(st.reread.id, 101);
assert.strictEqual(st.longest.id, 101);
assert.strictEqual(st.months[10], 1); assert.strictEqual(st.months[0], 1); assert.strictEqual(st.months[2], 1);
assert.ok(!st.tags.some(t => /No Beta/.test(t.name)), "boring tags removed");
assert.strictEqual(st.tags[0].name, "Fluff");
assert.ok(st.type && st.type.name, "personality");
assert.strictEqual(FW.computeStats(r.items, "all").works, 4);
assert.strictEqual(FW.computeStats(r.items, 2025).works, 1);

// fandom tags that shorten to the same label on the cards are one entry, and a work tagged with both counts once
const fw = (id, f) => ({ id, t: "Work " + id, a: ["someone"], f, w: 1000, v: 1, done: 1, lv: "2026-05-01" });
const dup = FW.computeStats([
  fw(1, ["Good Omens (TV)"]), fw(2, ["Good Omens (TV)"]),
  fw(3, ["Good Omens - Neil Gaiman & Terry Pratchett"]),
  fw(4, ["Good Omens - Neil Gaiman & Terry Pratchett", "Good Omens (TV)"]),
  fw(5, ["Hades (Video Game)"])], 2026);
assert.deepStrictEqual(dup.fandoms.map(f => [f.short, f.n]), [["Good Omens", 4], ["Hades", 1]]);
assert.strictEqual(dup.fandoms[0].name, "Good Omens (TV)"); // the full tag used most
assert.strictEqual(dup.type.id, "loyal"); // 4 of 5 works, not 3 of 5

// text paste (copy of a History page as plain text)
const txt = `History
1 2 3 Next →
The Long Way Home by inkwell
Fandoms: Harry Potter - J. K. Rowling
Teen And Up Audiences
No Archive Warnings Apply
M/M
Complete Work
25 Nov 2026
Tags
No Archive Warnings Apply
Draco Malfoy/Harry Potter
Harry Potter
Slow Burn
Summary
A summary.
Language:
English
Words:
120,345
Chapters:
30/30
Kudos:
5,012
Hits:
90,233
Last visited: 24 Nov 2026 (Latest version.) Visited 4 times
Delete from History
Salt & Ash by kestrel, moth
Fandoms: Hades (Video Game), Greek and Roman Mythology
Explicit
F/M, M/M
Work in Progress
Words: 45,001
Chapters: 7/?
Last visited: 2 Mar 2026 (Update available.) Visited once (Marked for Later.)
Delete from History
(Deleted work, last visited 3 Feb 2026)
Delete from History`;
const t = FW.parseText(txt);
assert.strictEqual(t.length, 3);
assert.deepStrictEqual([t[0].t, t[0].a[0], t[0].f[0], t[0].rt, t[0].w, t[0].chp, t[0].cht, t[0].lv, t[0].v, t[0].done], ["The Long Way Home", "inkwell", "Harry Potter - J. K. Rowling", "Teen And Up Audiences", 120345, 30, 30, "2026-11-24", 4, 1]);
assert.deepStrictEqual(t[0].r, ["Draco Malfoy/Harry Potter"]);
assert.deepStrictEqual([t[1].t, t[1].a, t[1].f, t[1].rt, t[1].cat, t[1].done, t[1].mfl, t[1].lv], ["Salt & Ash", ["kestrel", "moth"], ["Hades (Video Game)", "Greek and Roman Mythology"], "Explicit", ["F/M", "M/M"], 0, 1, "2026-03-02"]);
assert.strictEqual(t[2].del, 1);

// merge prefers full HTML data over text-only and dedupes
const m = FW.merge([t, r.items]);
assert.strictEqual(m.filter(x => x.t === "The Long Way Home").length, 1);
assert.ok(!m.find(x => x.t === "The Long Way Home").textOnly);

// CSV
const csv = FW.toCSV(r.items);
assert.ok(csv.startsWith("﻿Last visited,Visits,Title"));
assert.ok(csv.includes("https://archiveofourown.org/works/101"));
assert.ok(csv.includes('"Zagreus/Thanatos (Hades)"') === false && csv.includes("Zagreus/Thanatos (Hades)"));
assert.ok(FW.validItems(r.items));
assert.ok(!FW.validItems([{ t: 3 }]));

// ── Writer's Edition: Statistics page ──
const { statsPage, noStatsPage, worksPage, WSAMPLE } = require("./stats-fixture.js");
const sp = FW.parseStatsDoc(parseHTML(statsPage(WSAMPLE)).document);
assert.strictEqual(sp.current, "2026");
assert.deepStrictEqual(sp.years, ["All Years", "2025", "2026"]);
assert.deepStrictEqual(sp.totals, { words: 56300, hits: 20690, kudos: 2340, comments: 349, bookmarks: 462, subs: 260, userSubs: 12 });
assert.strictEqual(sp.works.length, 3);
assert.deepStrictEqual(sp.works[0], { id: 201, t: "Lanterns Over the Lake", fs: "Hades (Video Game)", fg: [], w: 52000, h: 18400, k: 1900, cm: 310, b: 420, sub: 260 });
assert.strictEqual(sp.works[1].sub, 0); // AO3 leaves the subscriptions pair out when it's 0
assert.strictEqual(sp.works[2].t, "Yuletide Treat <3");
// fandom view repeats multi-fandom works; they must be counted once
const spF = FW.parseStatsDoc(parseHTML(statsPage(WSAMPLE, { flat: false })).document);
assert.strictEqual(spF.works.length, 3);
assert.deepStrictEqual(spF.works.find(w => w.id === 202).fg.sort(), ["Greek and Roman Mythology", "Hades (Video Game)"]);
// AO3 falls back to All Years when nothing was posted in the asked year
assert.strictEqual(FW.parseStatsDoc(parseHTML(statsPage(WSAMPLE, { current: "All Years" })).document).current, "All Years");
const ns = FW.parseStatsDoc(parseHTML(noStatsPage()).document);
assert.ok(ns.noStats); assert.strictEqual(ns.works.length, 0);

// works list
const wl = FW.parseWorksDoc(parseHTML(worksPage([
  { ...SAMPLE[1], id: 201, t: "Lanterns Over the Lake", a: ["me"], f: ["Hades (Video Game)"], upd: "20 Nov 2026" },
  { ...SAMPLE[2], id: 202, t: "A Small Kindness", a: ["me"], anon: 0, f: ["Hades (Video Game)", "Greek and Roman Mythology"], upd: "3 Feb 2026" }], { pageNo: 1, last: 2 })).document);
assert.strictEqual(wl.items.length, 2); assert.strictEqual(wl.next, true);
assert.deepStrictEqual([wl.items[0].id, wl.items[0].upd, wl.items[0].rt, wl.items[0].done, wl.items[0].lv], [201, "2026-11-20", "Explicit", 0, undefined]);
assert.deepStrictEqual(wl.items[0].r, ["Zagreus/Thanatos (Hades)"]);

// writer stats
const ws = FW.computeWriterStats({ stats: sp, works: wl.items, year: 2026 });
assert.strictEqual(ws.kind, "writer");
assert.deepStrictEqual([ws.works, ws.words, ws.hits, ws.kudos, ws.comments, ws.bookmarks, ws.subs, ws.userSubs, ws.matched], [3, 56300, 20690, 2340, 349, 462, 260, 12, 2]);
assert.strictEqual(ws.topHits.id, 201); assert.strictEqual(ws.biggest.id, 201);
assert.strictEqual(ws.loved.id, 202); // 410/2200 beats 1900/18400; 203 has under 100 hits
assert.strictEqual(ws.kph, 11.3); // 2340 / 20690
// poster panel "Most-read works": most hits first, and the first one is the same work as the most-read card
assert.deepStrictEqual(ws.topWorks, [{ id: 201, name: "Lanterns Over the Lake", n: 18400 }, { id: 202, name: "A Small Kindness", n: 2200 }, { id: 203, name: "Yuletide Treat <3", n: 90 }]);
assert.strictEqual(ws.topWorks[0].id, ws.topHits.id);
assert.strictEqual(ws.fandoms[0].name, "Hades (Video Game)"); assert.strictEqual(ws.fandoms[0].n, 2);
assert.ok(ws.fandoms.some(f => f.name === "Good Omens (TV)")); // unmatched work falls back to the Stats page's fandom string
assert.deepStrictEqual(ws.ships.map(s => s.name), ["Zagreus/Thanatos (Hades)"]);
assert.strictEqual(ws.ratings.find(r => r.name === "Explicit").n, 1);
assert.ok(ws.type && ws.type.name && ws.type.line);
// hiding a work (e.g. an anonymous gift) takes it out of every number
const wh = FW.computeWriterStats({ stats: sp, works: wl.items, year: 2026 }, [203]);
assert.deepStrictEqual([wh.works, wh.words, wh.hidden], [2, 55100, 1]);
assert.ok(!wh.fandoms.some(f => f.name === "Good Omens (TV)"));
assert.deepStrictEqual(wh.topWorks.map(w => w.id), [201, 202]); // a hidden work is off the poster too
// at most five works, none with zero hits, ties keep the Statistics page's order
const wmany = FW.computeWriterStats({ year: "all", works: [], stats: { works: [5, 0, 40, 40, 7, 300, 12, 1].map((h, i) => ({ id: 400 + i, t: "W" + i, fs: "Hades (Video Game)", fg: [], w: 100, h, k: 0 })) } });
assert.deepStrictEqual(wmany.topWorks.map(w => [w.name, w.n]), [["W5", 300], ["W2", 40], ["W3", 40], ["W6", 12], ["W4", 7]]);
assert.strictEqual(wmany.topWorks[0].id, wmany.topHits.id);
// same merge for the writer's fandoms: two works, one of them tagged with both forms of the fandom
const wdup = FW.computeWriterStats({ year: 2026, works: [], stats: { works: [
  { id: 301, t: "One", fs: "Good Omens (TV)", fg: [], w: 100, h: 10, k: 1 },
  { id: 302, t: "Two", fs: "Good Omens - Neil Gaiman & Terry Pratchett, Good Omens (TV)", fg: [], w: 100, h: 10, k: 1 }] } });
assert.deepStrictEqual(wdup.fandoms.map(f => [f.short, f.n]), [["Good Omens", 2]]);
assert.strictEqual(wdup.fandoms[0].name, "Good Omens (TV)");
assert.strictEqual(wdup.type.id, "loyal"); // one fandom, not two
assert.ok(FW.validWriter({ kind: "writer", stats: sp, works: wl.items }));
assert.ok(!FW.validWriter({ kind: "writer", stats: { works: [{ t: 1 }] } }));
assert.ok(!FW.validWriter({ v: 1, items: [] }));

// ── Which page did AO3 answer with? The collector must tell History / works / Statistics apart from the rate-limit
//    body, the login page and anything else, and must not be fooled by words inside a fic's title or summary. ──
const { loginPage, retryLaterPage, otherPage } = require("./fixture.js");
const kind = html => FW.pageKind(parseHTML(html).document);
const RL = { ...SAMPLE[0], id: 777, t: "Retry Later", sum: "AO3 said Retry later, so they did." };
// a normal History page whose fic is called "Retry Later"
const rlHistory = page([RL, SAMPLE[1]], { pageNo: 2, last: 3 });
assert.ok(/Retry later/i.test(rlHistory));
// the check c.js used to tell such a page from the rate limit: it never matches, because AO3 writes id before class
assert.ok(!/li class="[^"]*(reading|work blurb)|dl class="statistics/.test(rlHistory), "old check relied on attribute order");
assert.strictEqual(kind(rlHistory), "history");
assert.strictEqual(FW.parseReadingsDoc(parseHTML(rlHistory).document).items[0].t, "Retry Later");
assert.strictEqual(kind(page(SAMPLE, { pageNo: 1, last: 3 })), "history");
assert.strictEqual(kind(page([{ deleted: 1, lv: "3 Feb 2026" }])), "history"); // only a deleted work on the page
// the same for the author's works list and Statistics page
assert.strictEqual(kind(worksPage([{ ...RL, upd: "20 Nov 2026" }])), "works");
assert.strictEqual(kind(statsPage([{ ...WSAMPLE[0], t: "Retry Later" }])), "stats");
assert.strictEqual(kind(statsPage(WSAMPLE, { current: "All Years" })), "stats");
// AO3's real rate-limit answer
assert.strictEqual(kind(retryLaterPage()), "limited");
// status 200 but not History: these must never read as "the end of your History" or "your History is empty"
assert.strictEqual(kind(loginPage()), "login");
assert.strictEqual(kind(otherPage()), "unknown");
assert.strictEqual(kind(noStatsPage()), "unknown"); // parseStatsDoc's noStats covers this one
assert.strictEqual(kind(worksPage([])), "unknown");
assert.strictEqual(kind(worksPage([]).replace('<div id="main">', '<div id="main" class="works-index dashboard region">')), "works"); // a works list with nothing on it
// a History page with nothing on it is still History (that one really is empty)
const emptyHistory = page([], { pageNo: 1, last: 1 });
assert.strictEqual(kind(emptyHistory), "history");
assert.strictEqual(FW.parseReadingsDoc(parseHTML(emptyHistory).document).items.length, 0);
assert.strictEqual(kind(emptyHistory.replace(' class="readings-index dashboard region"', "")), "history"); // either marker is enough
assert.strictEqual(kind(emptyHistory.replace('<ol class="reading work index group">', "<ol>")), "history");
// ── poster (cards.js) ── Node has no canvas, so this only checks that both posters draw without an error and what text
// goes on them, with a stand-in context that records fillText / strokeText. How it looks still has to be checked in a browser.
const cardsMod = require("../public/cards.js");
const FWCards = cardsMod.FWCards || globalThis.FWCards;
function fakeCanvas() {
  const drawn = [], nop = () => {};
  const ctx = { font: "10px x", fillText: s => drawn.push(String(s)), strokeText: s => drawn.push(String(s)),
    measureText: s => ({ width: String(s).length * Number(/(\d+)px/.exec(ctx.font)[1]) * 0.5 }),
    setTransform: nop, fillRect: nop, strokeRect: nop, beginPath: nop, roundRect: nop, fill: nop, stroke: nop, save: nop, restore: nop, translate: nop, rotate: nop };
  return { drawn, width: 0, height: 0, getContext: () => ctx };
}
const pr = fakeCanvas(); FWCards.poster(pr, st, { user: "me", theme: "ink" });
assert.deepStrictEqual([pr.width, pr.height], [2480, 3508]); // A4 at 300 dpi
["me's AO3 year", "2026", "fics", "hours", "Characters", "Reader type", "Made with FicWrapped from my AO3 History"].forEach(t => assert.ok(pr.drawn.includes(t), "reader poster: " + t));
assert.ok(!pr.drawn.includes("PREVIEW") && !pr.drawn.includes("Most-read works"));
// Writer's Edition poster, as the on-page preview: half size, stamped PREVIEW, hits and kudos marked all-time for a single year
const pw = fakeCanvas(); FWCards.poster(pw, ws, { user: "me", scale: 0.5, watermark: true });
assert.deepStrictEqual([pw.width, pw.height], [1240, 1754]);
["me's AO3 writing year", "works", "56,300", "hits, all-time", "kudos, all-time", "Most-read works", "Lanterns Over the Lake", "18,400", "Writer type", "Made with FicWrapped from my AO3 Statistics"].forEach(t => assert.ok(pw.drawn.includes(t), "writer poster: " + t));
assert.strictEqual(pw.drawn.filter(t => t === "hits, all-time").length, 2); // under the big number and on the Most-read works panel
assert.ok(pw.drawn.some(t => /^Words count the chapters posted in 2026\. Hits and kudos are all-time totals/.test(t)));
assert.strictEqual(pw.drawn.filter(t => t === "PREVIEW").length, 6); // three rows, each filled and outlined
assert.ok(!pw.drawn.includes("Characters") && !pw.drawn.includes("Reader type") && !pw.drawn.includes("hours"));
// all-time Writer's Edition: every number is all-time, so nothing is singled out; an unlocked poster has no stamp
const pa = fakeCanvas(); FWCards.poster(pa, wmany, { theme: "paper" });
["My AO3 writing", "All time", "hits", "kudos", "W5", "Nothing tagged here"].forEach(t => assert.ok(pa.drawn.includes(t), "all-time writer poster: " + t));
assert.ok(!pa.drawn.some(t => /all-time|PREVIEW|Words count/.test(t)));
// card colours (Supporter Pack): a Pack colour previewed is stamped PREVIEW, the palette is put back after every draw,
// and every palette keeps each slot's job readable (light text on ink / violet, ink text on the light slots).
{
  // patterns draw Path2D shapes: the stand-in records which paths were filled or stroked, and where each shape was moved to
  globalThis.Path2D = class { constructor(d) { this.d = d; } };
  const mk = () => { const c = fakeCanvas(); const ctx = c.getContext(); ctx.drawImage = () => {}; ctx.scale = () => {}; ctx.shapes = []; ctx.moves = [];
    ctx.fill = p => { if (p) ctx.shapes.push(p.d); }; ctx.stroke = p => { if (p) ctx.shapes.push(p.d); }; ctx.translate = (x, y) => ctx.moves.push([x, y]); return c; };
  globalThis.document = { createElement: () => mk() };
  const base = Object.assign({}, FWCards.C);
  const a = mk(); FWCards.draw(a, "tags", st, { palette: "midnight", preview: true });
  const drawnA = a.drawn; assert.strictEqual(drawnA.filter(t => t === "PREVIEW").length, 6);
  assert.deepStrictEqual(FWCards.C, base, "palette restored after a draw");
  const b = mk(); FWCards.draw(b, "tags", st, { palette: "rose", clean: true });
  assert.ok(!b.drawn.includes("PREVIEW") && b.drawn.includes("FicWrapped") && !b.drawn.includes("ficwrapped.yansquared.com"));
  const o = mk(); FWCards.draw(o, "cover", st, {});
  assert.ok(!o.drawn.includes("PREVIEW") && o.drawn.includes("ficwrapped.yansquared.com"));
  // a pattern is decoration: if the browser can't make the shapes, the card still draws (Lovestruck's heart isn't cached yet here)
  const NoPath = globalThis.Path2D; delete globalThis.Path2D;
  const lv = mk(); FWCards.draw(lv, "cover", st, { palette: "lovestruck", preview: true });
  assert.ok(lv.drawn.includes("ficwrapped.yansquared.com") && lv.drawn.includes("PREVIEW"));
  globalThis.Path2D = NoPath;
  // the free colours draw no pattern; a patterned colour draws the same shapes in the same places every time (preview = saved image)
  ["cover", "fandoms", "tags", "months"].forEach(id => { const c = mk(); FWCards.draw(c, id, st, {}); assert.strictEqual(c.getContext().shapes.length, 0, "original: " + id); });
  const m = mk(); FWCards.draw(m, "fandoms", st, { palette: "midnight" }); assert.strictEqual(m.getContext().shapes.length, 0);
  const s1 = mk(), s2 = mk(), s3 = mk();
  FWCards.draw(s1, "fandoms", st, { palette: "starlit" }); FWCards.draw(s2, "fandoms", st, { palette: "starlit", preview: true }); FWCards.draw(s3, "ships", st, { palette: "starlit" });
  assert.ok(s1.getContext().shapes.length > 100);
  assert.deepStrictEqual(s1.getContext().moves, s2.getContext().moves.slice(0, s1.getContext().moves.length));
  assert.notDeepStrictEqual(s1.getContext().moves, s3.getContext().moves.slice(0, s1.getContext().moves.length));
  // the bold shapes come after the texture (13 rows of 8 at Starlit's 150 px step) and stay in the side margins, clear of the content (96 to 984)
  const edge = s1.getContext().moves.slice(13 * 8);
  assert.ok(edge.length > 20 && edge.every(([x, y]) => (x >= 30 && x <= 50 || x >= 1030 && x <= 1050) && y > 150 && y < 1800), "edge shapes in the margins");
  for (const name of ["firstsnow", "lovestruck", "peppermint", "gingerbread", "cosmic", "blossom", "butterfly", "daisy", "confetti", "holly", "giftwrap", "bows", "snowman"]) for (const id of FWCards.plan(st).concat(FWCards.plan(ws))) { const c = mk(); FWCards.draw(c, id, id[0] === "w" ? ws : st, { palette: name }); assert.ok(c.getContext().shapes.length > 50, name + " " + id); }
  delete globalThis.document;
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (x, y) => { const p = lum(x), q = lum(y); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); };
  assert.ok(FWCards.THEMES.original.free && Object.values(FWCards.THEMES).filter(t => !t.free).length === 19);
  for (const [name, t] of Object.entries(FWCards.THEMES)) {
    if (t.free) continue;
    const p = Object.assign({}, base, t.c);
    assert.strictEqual(new Set(["ink", "paper", "violet", "sun", "coral", "mint", "lilac"].map(k => p[k])).size, 7, name + ": slots must differ (draw tells dark cards by colour)");
    assert.ok(cr(p.paper, p.ink) >= 7 && cr(p.paper, p.violet) >= 4.5, name + ": light text on dark cards");
    ["paper", "sun", "coral", "mint", "lilac"].forEach(k => assert.ok(cr(p.ink, p[k]) >= 4.5, name + ": ink on " + k));
    assert.ok(cr(p.hot, p.lilac) >= 3 && cr(p.violet, p.lilac) >= 3, name + ": tag colours on lilac");
  }
}
// share caption: one line with the address, suggested tags on the next line
assert.strictEqual(FW.caption(2026), "my ao3 wrapped 2026 ✦ made with ficwrapped.yansquared.com (no password)\n#ao3 wrapped #ao3 wrapped 2026");
assert.strictEqual(FW.caption(2026, true), "my ao3 wrapped 2026: writer's edition ✦ made with ficwrapped.yansquared.com (no password)\n#ao3 wrapped #ao3 wrapped 2026 #ao3 writer's edition");
// the page passes its own address ("https://host/"); the caption shows the bare host
assert.strictEqual(FW.caption(2025, false, "https://ficwrapped.yansquared.com/"), FW.caption(2025));
assert.ok(FW.caption(2026, false, "http://localhost:8000/").includes("made with localhost:8000 (no password)"));
// an all-time Wrapped has no year to put in the line or the tags
assert.strictEqual(FW.caption("all"), "my all-time ao3 wrapped ✦ made with ficwrapped.yansquared.com (no password)\n#ao3 wrapped");
assert.strictEqual(FW.caption("all", true), "my all-time ao3 wrapped: writer's edition ✦ made with ficwrapped.yansquared.com (no password)\n#ao3 wrapped #ao3 writer's edition");
// the card picker on wider screens (WIDE in src/index.html): every look exactly once, the styles first, then Original and the colours
{
  const html = require("fs").readFileSync(require("path").join(__dirname, "../src/index.html"), "utf8");
  const s0 = html.indexOf("const STYLES = {"), styles = [...html.slice(s0, html.indexOf("\n};\n", s0)).matchAll(/^  (\w+): \{ label/gm)].map(m => m[1]);
  const wide = JSON.parse(html.match(/const WIDE = (\[[^\]]+\]);/)[1]), themes = Object.keys(FWCards.THEMES);
  assert.strictEqual(styles.length, 30);
  assert.deepStrictEqual([...wide].sort(), styles.concat(themes).sort());
  assert.strictEqual(new Set(wide).size, wide.length);
  assert.deepStrictEqual(new Set(wide.slice(0, styles.length)), new Set(styles));
  assert.strictEqual(wide[styles.length], "original");
}
// the bookmark code has no space or other whitespace (some browsers refuse to save it, see BOOKMARKLET in src/index.html)
{
  const html = require("fs").readFileSync(require("path").join(__dirname, "../src/index.html"), "utf8");
  const bm = html.match(/const BOOKMARKLET = `([^`]+)`;/)[1], site = html.match(/const SITE = "([^"]+)";/)[1];
  assert.ok(bm.startsWith("javascript:(function(s){s=document.createElement('script');"), bm);
  assert.ok(!/[\s%]/.test(bm + site), "bookmark code has whitespace or %: " + bm);
}
// Bookmarks: bookmark date (not the work's update date), works only, deleted kept as deleted, no most-visited card
{
  const bd = parseHTML(bookmarksPage([{ ...SAMPLE[0], bd: "05 Dec 2026" }, { series: 1, bd: "01 Dec 2026" }, { deleted: 1, bd: "03 Feb 2026" }, { ...SAMPLE[1], bd: "12 Oct 2026" }], { pageNo: 1, last: 2 })).document;
  assert.strictEqual(FW.pageKind(bd), "bookmarks");
  const p = FW.parseBookmarksDoc(bd);
  assert.strictEqual(p.all, 4); assert.strictEqual(p.items.length, 3); assert.strictEqual(p.next, true); assert.strictEqual(p.last, 2);
  assert.deepStrictEqual(p.dates, ["2026-12-05", "2026-12-01", "2026-02-03", "2026-10-12"]);
  const [x, del, y] = p.items;
  assert.deepStrictEqual([x.id, x.t, x.lv, x.v, x.bm, x.r[0]], [101, "The Long Way Home", "2026-12-05", 1, 1, "Draco Malfoy/Harry Potter"]);
  assert.deepStrictEqual([del.del, del.lv], [1, "2026-02-03"]);
  assert.strictEqual(y.lv, "2026-10-12");
  const st = FW.computeStats(p.items, 2026, { src: "bookmarks" });
  assert.strictEqual(st.works, 2); assert.strictEqual(st.reread, null); assert.strictEqual(st.src, "bookmarks");
  assert.strictEqual(st.visits, 3); // different authors: inkwell, kestrel, moth
  assert.strictEqual(st.months[11], 1); assert.strictEqual(st.months[9], 1);
  assert.ok(FW.toCSV(p.items, "bookmarks").startsWith("﻿Bookmarked,Title,"));
  assert.ok(/bookmarks edition/.test(FW.caption(2026, false, "https://x.test/", "bookmarks")));
  const empty = parseHTML('<html><body><div id="header"><li id="greeting"><a href="/users/me">me</a></li></div><div id="main" class="bookmarks-index dashboard region"><h2>Bookmarks</h2></div></body></html>').document;
  assert.strictEqual(FW.pageKind(empty), "bookmarks");
}
console.log("core tests passed");
