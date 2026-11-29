const assert = require("assert");
const { parseHTML } = require("linkedom");
const FW = require("../public/core.js");
const { page, SAMPLE } = require("./fixture.js");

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
assert.strictEqual(ws.fandoms[0].name, "Hades (Video Game)"); assert.strictEqual(ws.fandoms[0].n, 2);
assert.ok(ws.fandoms.some(f => f.name === "Good Omens (TV)")); // unmatched work falls back to the Stats page's fandom string
assert.deepStrictEqual(ws.ships.map(s => s.name), ["Zagreus/Thanatos (Hades)"]);
assert.strictEqual(ws.ratings.find(r => r.name === "Explicit").n, 1);
assert.ok(ws.type && ws.type.name && ws.type.line);
// hiding a work (e.g. an anonymous gift) takes it out of every number
const wh = FW.computeWriterStats({ stats: sp, works: wl.items, year: 2026 }, [203]);
assert.deepStrictEqual([wh.works, wh.words, wh.hidden], [2, 55100, 1]);
assert.ok(!wh.fandoms.some(f => f.name === "Good Omens (TV)"));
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
console.log("core tests passed");
