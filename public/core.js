/* FicWrapped core: reads AO3 History pages and turns them into year-in-review stats.
   Runs in the browser (on AO3 via the bookmark, or on ficwrapped.yansquared.com) and in Node tests.
   Nothing here talks to any server. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FW = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const pad = n => String(n).padStart(2, "0");
  const clean = s => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  const num = s => { const n = parseInt(String(s == null ? "" : s).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; };

  // "23 Nov 2026" -> "2026-11-23"
  function parseDate(s) {
    const m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(String(s || ""));
    if (!m || !MON[m[2].toLowerCase()]) return null;
    return `${m[3]}-${pad(MON[m[2].toLowerCase()])}-${pad(m[1])}`;
  }

  function parseViewed(t) {
    t = clean(t);
    const out = { lv: null, v: 1, mfl: /Marked for Later/i.test(t), up: /Update available/i.test(t) };
    const after = t.split(/last visited:?/i)[1];
    out.lv = parseDate(after != null ? after : t);
    const m = /Visited (\d[\d,]*) times/i.exec(t);
    out.v = m ? num(m[1]) : (/Visited once/i.test(t) ? 1 : 1);
    return out;
  }

  const texts = (el, sel) => el ? Array.from(el.querySelectorAll(sel)).map(a => clean(a.textContent)).filter(Boolean) : [];
  const attr = (el, sel, a) => { const x = el && el.querySelector(sel); return x ? clean(x.getAttribute(a) || x.textContent) : ""; };

  // One <li class="reading work blurb"> from /users/NAME/readings
  function parseLi(li) {
    const viewedEl = li.querySelector("h4.viewed, .viewed.heading");
    const viewed = parseViewed(viewedEl ? viewedEl.textContent : li.textContent);
    const deleted = (li.className || "").split(/\s+/).includes("deleted") || !li.querySelector(".header h4.heading, .header .heading");
    if (deleted) return { del: 1, lv: viewed.lv, v: viewed.v, mfl: viewed.mfl };
    const h4 = li.querySelector(".header h4.heading");
    const workLink = Array.from(h4.querySelectorAll("a")).find(a => /\/works\/\d+/.test(a.getAttribute("href") || ""));
    const idm = /work_(\d+)/.exec(li.id || "") || (workLink && /\/works\/(\d+)/.exec(workLink.getAttribute("href")));
    let authors = texts(h4, 'a[rel="author"]');
    if (!authors.length) authors = /\bby\s+Anonymous\b/i.test(clean(h4.textContent)) ? ["Anonymous"] : ["Unknown"];
    const req = li.querySelector(".required-tags");
    const cat = attr(req, ".category", "title");
    const iswip = attr(req, ".iswip", "title");
    const ch = clean((li.querySelector("dd.chapters") || {}).textContent || "");
    const chm = /(\d+)\s*\/\s*(\d+|\?)/.exec(ch);
    return {
      id: idm ? Number(idm[1]) : 0,
      t: workLink ? clean(workLink.textContent) : clean(h4.textContent).split(/\s+by\s+/)[0],
      a: authors,
      f: texts(li, ".fandoms a.tag"),
      rt: attr(req, ".rating", "title") || "Not Rated",
      cat: cat && cat !== "No category" ? cat.split(/\s*,\s*/) : [],
      done: /^Complete/i.test(iswip) ? 1 : 0,
      wa: texts(li, "ul.tags li.warnings a.tag"),
      r: texts(li, "ul.tags li.relationships a.tag"),
      c: texts(li, "ul.tags li.characters a.tag"),
      g: texts(li, "ul.tags li.freeforms a.tag"),
      w: num((li.querySelector("dd.words") || {}).textContent),
      chp: chm ? num(chm[1]) : 0,
      cht: chm ? (chm[2] === "?" ? 0 : num(chm[2])) : 0,
      k: num((li.querySelector("dd.kudos") || {}).textContent),
      h: num((li.querySelector("dd.hits") || {}).textContent),
      lang: clean((li.querySelector("dd.language") || {}).textContent),
      lv: viewed.lv, v: viewed.v, mfl: viewed.mfl ? 1 : 0, up: viewed.up ? 1 : 0,
      own: (li.className || "").split(/\s+/).includes("own") ? 1 : 0
    };
  }

  // Whole History page (a Document). Returns items plus paging info.
  function parseReadingsDoc(doc) {
    const items = Array.from(doc.querySelectorAll("li.reading")).map(parseLi);
    const pag = doc.querySelector("ol.pagination, .pagination");
    let last = 1;
    if (pag) Array.from(pag.querySelectorAll("a, span, em")).forEach(a => { const n = parseInt(clean(a.textContent), 10); if (n > last) last = n; });
    const next = !!(pag && (pag.querySelector('a[rel="next"]') || Array.from(pag.querySelectorAll("li.next a")).length));
    const greet = doc.querySelector('#greeting a[href^="/users/"]');
    return { items, next, last, loggedIn: !!greet || !!doc.querySelector("li.reading") };
  }

  // ── Bookmarks: /users/NAME/bookmarks. Each <li class="bookmark blurb"> carries the same work blurb as a History
  // entry, plus the date it was bookmarked (in the bookmarker's module, not the work header, which has the work's
  // own update date). Only works count: series and external works have no work page to read tags from.
  // lv holds the bookmark date, so the year filter and the months card use it; v is always 1.
  function parseBookmarkLi(li) {
    const head = li.querySelector(".header h4.heading");
    const isWork = /(^|\s)work-\d+(\s|$)/.test(li.className || "") || !!(head && head.querySelector('a[href*="/works/"]'));
    if (!isWork) return null;
    const bdEl = li.querySelector(".user.module p.datetime, div.user p.datetime");
    const bd = parseDate(bdEl ? bdEl.textContent : "");
    const deleted = !head || !head.querySelector('a[href*="/works/"]');
    if (deleted) return { del: 1, lv: bd, v: 1, mfl: 0, bm: 1 };
    const it = parseLi(li);
    if (!it.id) { const m = /(?:^|\s)work-(\d+)/.exec(li.className || ""); if (m) it.id = Number(m[1]); }
    it.lv = bd; it.v = 1; it.mfl = 0; it.up = 0; it.own = 0; it.bm = 1;
    return it;
  }
  function parseBookmarksDoc(doc) {
    const items = Array.from(doc.querySelectorAll("li.bookmark.blurb")).map(parseBookmarkLi).filter(Boolean);
    const all = doc.querySelectorAll("li.bookmark.blurb").length;
    const pag = doc.querySelector("ol.pagination, .pagination");
    let last = 1;
    if (pag) Array.from(pag.querySelectorAll("a, span, em")).forEach(a => { const n = parseInt(clean(a.textContent), 10); if (n > last) last = n; });
    const next = !!(pag && (pag.querySelector('a[rel="next"]') || Array.from(pag.querySelectorAll("li.next a")).length));
    // dates of every bookmark on the page, series included, so the collector can stop at the start of the year
    const dates = Array.from(doc.querySelectorAll("li.bookmark.blurb")).map(li => { const e = li.querySelector(".user.module p.datetime, div.user p.datetime"); return parseDate(e ? e.textContent : ""); });
    return { items, next, last, all, dates };
  }

  // Which page did AO3 answer with? The collector asks for History, works-list and Statistics pages, but AO3 can
  // answer 200 with its login page (the session ended), an error or maintenance page, or a bare "Retry later".
  // Decided from the parsed elements the parsers above and below read, never from how the HTML is written or from
  // words inside a fic's title or summary: a page with History entries, works or Statistics on it is that page.
  // Returns "history" | "works" | "stats" | "login" | "limited" | "unknown".
  function pageKind(doc) {
    if (doc.querySelector("li.reading")) return "history";
    if (doc.querySelector("li.bookmark.blurb")) return "bookmarks";
    if (doc.querySelector("dl.statistics, ul.statistics.index")) return "stats";
    if (doc.querySelector("li.work.blurb, li.blurb[id^='work_']")) return "works";
    if (!doc.querySelector('#greeting a[href^="/users/"]') && doc.querySelector("#new_user, #loginform, #login")) return "login";
    if (doc.querySelector("#main.readings-index, ol.reading.index")) return "history"; // a History page with nothing on it
    if (doc.querySelector("#main.works-index")) return "works"; // a works list with nothing on it
    if (doc.querySelector("#main.bookmarks-index")) return "bookmarks"; // a bookmarks list with nothing on it
    if (/Retry later/i.test((doc.body && doc.body.textContent) || "")) return "limited";
    return "unknown";
  }

  // Plain text copied from a History page (phones, or browsers that drop HTML on paste).
  // Tag types can't be told apart in plain text, so only ships (with / or &) are kept.
  const RATINGS = ["General Audiences", "Teen And Up Audiences", "Mature", "Explicit", "Not Rated"];
  const CATS = ["F/F", "F/M", "Gen", "M/M", "Multi", "Other"];
  function parseText(text) {
    const s = String(text || "").replace(/\r/g, "");
    const parts = s.split(/(Last visited:[^\n]*|\(Deleted work, last visited[^\n)]*\))/i);
    const items = [];
    for (let i = 1; i < parts.length; i += 2) {
      const viewedLine = parts[i];
      const body = parts[i - 1];
      const viewed = parseViewed(viewedLine + " " + (parts[i + 1] || "").split("\n").slice(0, 2).join(" "));
      if (/Deleted work/i.test(viewedLine)) { items.push({ del: 1, lv: viewed.lv, v: viewed.v, mfl: viewed.mfl ? 1 : 0 }); continue; }
      const lines = body.split("\n").map(clean).filter(l => l && !/^(Delete from History|Tags|Summary|Series|Fandoms?:?)$/i.test(l));
      // the heading is the last "X by Y" line before "Fandoms:"
      const fIdx = lines.findIndex(l => /^Fandoms?:/i.test(l));
      const headIdx = (() => { for (let j = (fIdx > 0 ? fIdx : lines.length) - 1; j >= 0; j--) if (/\sby\s/.test(lines[j])) return j; return -1; })();
      if (headIdx < 0) continue;
      const head = lines[headIdx];
      const bi = head.lastIndexOf(" by ");
      const title = head.slice(0, bi).trim();
      const authors = head.slice(bi + 4).replace(/\s+for\s+.*$/, "").split(/\s*,\s*/).filter(Boolean);
      const rest = lines.slice(headIdx + 1);
      let fandoms = [];
      const fl = rest.find(l => /^Fandoms?:/i.test(l));
      if (fl) fandoms = fl.replace(/^Fandoms?:\s*/i, "").split(/\s*,\s*/).filter(Boolean);
      else if (fIdx >= 0 && lines[fIdx + 1]) fandoms = lines[fIdx + 1].split(/\s*,\s*/);
      const joined = rest.join("\n");
      const rt = RATINGS.find(r => rest.includes(r)) || "Not Rated";
      const cat = CATS.filter(c => rest.some(l => l === c || l.split(/\s*,\s*/).includes(c)));
      const words = /Words:\s*([\d,]+)/i.exec(joined);
      const chm = /Chapters:\s*(\d+)\s*\/\s*(\d+|\?)/i.exec(joined);
      const rels = [];
      rest.forEach(l => { if (/(Words|Chapters|Kudos|Hits|Language|Comments|Bookmarks|Collections):/i.test(l)) return; l.split(/\s*,\s*/).forEach(x => { if (/\S\s*[/&]\s*\S/.test(x) && x.length < 120 && !CATS.includes(x) && !/^\d/.test(x)) rels.push(x); }); });
      items.push({
        id: 0, t: title, a: authors.length ? authors : ["Unknown"], f: fandoms, rt, cat,
        done: /Complete Work/.test(joined) ? 1 : (chm ? (chm[2] !== "?" && chm[1] === chm[2] ? 1 : 0) : 0),
        wa: [], r: Array.from(new Set(rels)), c: [], g: [], textOnly: 1,
        w: words ? num(words[1]) : 0, chp: chm ? num(chm[1]) : 0, cht: chm && chm[2] !== "?" ? num(chm[2]) : 0,
        k: num((/Kudos:\s*([\d,]+)/i.exec(joined) || [])[1]), h: num((/Hits:\s*([\d,]+)/i.exec(joined) || [])[1]),
        lang: "", lv: viewed.lv, v: viewed.v, mfl: viewed.mfl ? 1 : 0, up: viewed.up ? 1 : 0, own: 0
      });
    }
    return items;
  }

  // Merge lists from several pages / pastes, newest visit wins.
  function merge(lists) {
    const map = new Map(); let anon = 0;
    lists.flat().forEach(it => {
      const key = it.del ? "del" + (anon++) : ("t" + it.t + "|" + (it.a || []).join(",")).toLowerCase();
      const old = map.get(key);
      if (!old || (it.lv || "") > (old.lv || "") || (old.textOnly && !it.textOnly)) map.set(key, it);
    });
    return Array.from(map.values()).sort((a, b) => (b.lv || "").localeCompare(a.lv || ""));
  }

  function count(arr) { const m = new Map(); arr.forEach(x => { if (x) m.set(x, (m.get(x) || 0) + 1); }); return Array.from(m, ([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)); }

  // Tags so common on AO3 that they say nothing about a reader.
  const BORING = /^(no archive warnings apply|creator chose not to use archive warnings|other additional tags to be added|additional tags to be added|not beta read|no beta we die like.*|tags to be added|i don'?t know how to tag|.*tags will be added.*)$/i;

  const TYPES = [
    { id: "angst", name: "The Angst Connoisseur", line: "You read through the pain on purpose. Happy endings are a bonus.", re: /angst|whump|major character death|tragedy|heavy angst/i },
    { id: "fluff", name: "The Fluff Collector", line: "Soft, warm, low stakes. You came here to feel nice and you did.", re: /fluff|domestic|cuddling|soft|wholesome|tooth-rotting/i },
    { id: "slowburn", name: "The Slow Burn Devotee", line: "Fifty thousand words before the first kiss? Worth it every time.", re: /slow burn|pining|mutual pining|friends to lovers|idiots in love/i },
    { id: "hc", name: "The Hurt/Comfort Specialist", line: "Someone gets hurt, someone shows up. You need both halves.", re: /hurt\/comfort|comfort|caretaking|protective/i },
    { id: "au", name: "The AU Explorer", line: "Canon is a suggestion. Coffee shops, soulmates, space: you went everywhere.", re: /alternate universe|\bau\b|canon divergence|modern setting|soulmate/i },
    { id: "enemies", name: "The Enemies-to-Lovers Loyalist", line: "If they don't start out hating each other, what's even the point?", re: /enemies to lovers|rivals to lovers|enemies to friends to lovers|hate to love/i },
    { id: "smut", name: "The Mature Audiences Regular", line: "You know exactly what you came for and you aren't sorry.", re: /smut|porn with(out)? plot|explicit sexual content|first time/i },
    { id: "fix", name: "The Fix-It Fixer", line: "Canon broke your heart, so you went looking for repairs.", re: /fix-it|everyone lives|nobody dies|canon what canon/i }
  ];

  function personality(st) {
    const tagCounts = new Map(st.tags.map(t => [t.name, t.n]));
    const scores = TYPES.map(t => {
      let s = 0; tagCounts.forEach((n, name) => { if (t.re.test(name)) s += n; });
      if (t.id === "smut") s += (st.ratings.find(r => r.name === "Explicit") || { n: 0 }).n * 0.6;
      return { t, s: s / Math.max(1, st.works) };
    }).sort((a, b) => b.s - a.s);
    let type;
    if (st.avgWords >= 60000) type = { id: "long", name: "The Longfic Marathoner", line: `Your average fic ran ${Math.round(st.avgWords / 1000)}k words. Short stories are for other people.` };
    else if (st.works >= 20 && st.avgWords > 0 && st.avgWords < 6000) type = { id: "oneshot", name: "The Oneshot Snacker", line: "Quick, perfect, done. You read the way other people eat crisps." };
    else if (st.works >= 20 && st.wipShare >= 0.55) type = { id: "wip", name: "The WIP Daredevil", line: `${Math.round(st.wipShare * 100)}% of your fics weren't finished. You live on hope and update alerts.` };
    else if (scores[0].s >= 0.12) type = scores[0].t;
    else if (st.fandoms.length >= 15) type = { id: "multi", name: "The Multifandom Nomad", line: `${st.fandoms.length} fandoms in one year. You don't settle, you visit.` };
    else if (st.fandoms[0] && st.fandoms[0].n / Math.max(1, st.works) >= 0.7) type = { id: "loyal", name: "The One-Fandom Loyalist", line: `${Math.round(st.fandoms[0].n / st.works * 100)}% ${st.fandoms[0].name}. You know what you like.` };
    else type = scores[0].s > 0 ? scores[0].t : { id: "explorer", name: "The Open-Tab Explorer", line: "A little of everything, a lot of tabs." };
    const extra = scores.filter(x => x.t.id !== type.id && x.s >= 0.08).slice(0, 2).map(x => x.t.name.replace(/^The /, ""));
    return { id: type.id, name: type.name, line: type.line, traits: extra };
  }

  const shortFandom = f => f.replace(/\s+-\s+[^-]+$/, "").replace(/\s*\((?:TV|Movies?|Video Games?|Anime|Comics|Cartoon)[^)]*\)\s*$/i, "").trim() || f;

  // lists: one array of fandom tags per work. Tags that shorten to the same label on the cards ("Good Omens (TV)" and
  // "Good Omens - Neil Gaiman & Terry Pratchett") are one entry, and a work tagged with both counts once.
  // name is the full tag used most in that group.
  function countFandoms(lists) {
    lists = lists.map(l => (l || []).filter(Boolean));
    const full = new Map();
    count(lists.flatMap(l => Array.from(new Set(l)))).forEach(x => { const s = shortFandom(x.name); if (!full.has(s)) full.set(s, x.name); });
    return count(lists.flatMap(l => Array.from(new Set(l.map(shortFandom))))).map(x => ({ name: full.get(x.name), n: x.n, short: x.name }));
  }

  // year: a number (e.g. 2026) or "all"
  // opts.src "bookmarks": the dates are bookmark dates and every work counts once, so there is no most-visited work.
  function computeStats(allItems, year, opts) {
    const src = opts && opts.src === "bookmarks" ? "bookmarks" : "history";
    const inYear = it => year === "all" || (it.lv && it.lv.slice(0, 4) === String(year));
    const items = allItems.filter(it => !it.del && inYear(it));
    const deleted = allItems.filter(it => it.del && inYear(it)).length;
    const works = items.length;
    const words = items.reduce((s, it) => s + (it.w || 0), 0);
    const visitsSum = items.reduce((s, it) => s + (it.v || 1), 0);
    const fandoms = countFandoms(items.map(it => it.f));
    const ships = count(items.flatMap(it => it.r || []).filter(r => !/^(Gen|No Relationship|Other Relationship.*|Background Relationships?)$/i.test(r)));
    const chars = count(items.flatMap(it => it.c || []).filter(c => !/^(Original Characters?|Original Female Character\(s\)|Original Male Character\(s\)|Reader|You|Other Character Tags to Be Added)$/i.test(c)));
    const tags = count(items.flatMap(it => (it.g || []).filter(g => !BORING.test(g))));
    const ratings = ["General Audiences", "Teen And Up Audiences", "Mature", "Explicit", "Not Rated"].map(name => ({ name, n: items.filter(it => it.rt === name).length }));
    const cats = count(items.flatMap(it => it.cat || []));
    const authors = count(items.flatMap(it => it.a || []).filter(a => !/^(Anonymous|orphan_account|Unknown)$/i.test(a)));
    // Bookmarks Edition: every work counts once, so the "visits" slot on the cards shows how many different authors you saved
    const visits = src === "bookmarks" ? authors.length : visitsSum;
    const months = Array.from({ length: 12 }, (_, i) => items.filter(it => it.lv && +it.lv.slice(5, 7) === i + 1).length);
    const reread = src === "bookmarks" ? null : items.slice().sort((a, b) => (b.v || 1) - (a.v || 1) || (b.w || 0) - (a.w || 0))[0] || null;
    const longest = items.slice().sort((a, b) => (b.w || 0) - (a.w || 0))[0] || null;
    const wips = items.filter(it => !it.done).length;
    const oneshots = items.filter(it => it.cht === 1).length;
    const mfl = allItems.filter(it => it.mfl && !it.del).length;
    const st = {
      src, year, works, words, visits, deleted, fandoms, ships, chars, tags, ratings, cats, authors, months,
      reread, longest, wips, oneshots, mfl,
      avgWords: works ? Math.round(words / works) : 0,
      wipShare: works ? wips / works : 0,
      hours: Math.round(words / 250 / 60),
      novels: Math.round(words / 90000 * 10) / 10,
      busiest: months.indexOf(Math.max(...months)),
      textOnly: items.length > 0 && items.every(it => it.textOnly)
    };
    st.type = personality(st);
    return st;
  }

  // CSV of the reading history (Supporter Pack)
  function toCSV(items, src) {
    const bm = src === "bookmarks";
    const cols = [[bm ? "Bookmarked" : "Last visited", it => it.lv], ...(bm ? [] : [["Visits", it => it.v]]), ["Title", it => it.del ? "(Deleted work)" : it.t], ["Authors", it => (it.a || []).join(", ")],
      ["Fandoms", it => (it.f || []).join(", ")], ["Rating", it => it.rt], ["Categories", it => (it.cat || []).join(", ")], ["Warnings", it => (it.wa || []).join(", ")],
      ["Relationships", it => (it.r || []).join(", ")], ["Characters", it => (it.c || []).join(", ")], ["Additional tags", it => (it.g || []).join(", ")],
      ["Words", it => it.w], ["Chapters", it => it.del ? "" : `${it.chp || ""}/${it.cht || "?"}`], ["Complete", it => it.del ? "" : (it.done ? "yes" : "no")],
      ["Kudos", it => it.k], ["Hits", it => it.h], ["Language", it => it.lang], ...(bm ? [] : [["Marked for later", it => it.mfl ? "yes" : ""], ["Update available", it => it.up ? "yes" : ""]]),
      ["Link", it => it.id ? `https://archiveofourown.org/works/${it.id}` : ""]];
    const q = v => { v = v == null ? "" : String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return "﻿" + [cols.map(c => c[0]).join(","), ...items.map(it => cols.map(c => q(c[1](it))).join(","))].join("\r\n") + "\r\n";
  }

  function validItems(x) {
    return Array.isArray(x) && x.length < 200000 && x.every(it => it && typeof it === "object" && (it.del || typeof it.t === "string"));
  }

  // ── Writer's Edition: the author's own Statistics page (/users/NAME/stats) ──
  // AO3 shows it only to the logged-in owner. With ?year=YYYY, "words" counts only the chapters posted that year;
  // hits, kudos, comment threads, bookmarks and subscriptions are all-time totals for the works that had a chapter
  // posted that year. If the owner posted nothing that year AO3 silently falls back to "All Years", so check `current`.
  function parseStatsDoc(doc) {
    const totalsEl = doc.querySelector("dl.statistics");
    const list = doc.querySelector("ul.statistics.index");
    const current = clean((doc.querySelector("ol.year .current") || {}).textContent || "");
    const years = Array.from(doc.querySelectorAll("ol.year li")).map(li => clean(li.textContent)).filter(Boolean);
    const dd = (el, sel) => { const x = el && el.querySelector(sel); return x ? num(x.textContent) : 0; };
    const totals = totalsEl ? {
      words: dd(totalsEl, "dd.words"), hits: dd(totalsEl, "dd.hits"), kudos: dd(totalsEl, "dd.kudos"),
      comments: dd(totalsEl, "dd.comment.thread.count"), bookmarks: dd(totalsEl, "dd.bookmarks"),
      subs: dd(totalsEl, "dd.subscriptions:not(.user)"), userSubs: dd(totalsEl, "dd.user.subscriptions")
    } : null;
    const byId = new Map();
    if (list) Array.from(list.querySelectorAll("li.fandom")).forEach(fli => {
      const groupFandom = clean((fli.querySelector("h5.heading") || {}).textContent || "");
      Array.from(fli.querySelectorAll("ul.index > li")).forEach(li => {
        const a = li.querySelector('dt a[href*="/works/"]'); if (!a) return;
        const m = /\/works\/(\d+)/.exec(a.getAttribute("href") || ""); if (!m) return;
        const id = Number(m[1]);
        const st = li.querySelector("dl.stats");
        const fs = clean((li.querySelector("dt span.fandom") || {}).textContent || "").replace(/^\(|\)$/g, "");
        const old = byId.get(id);
        if (old) { if (groupFandom && !old.fg.includes(groupFandom)) old.fg.push(groupFandom); return; }
        byId.set(id, {
          id, t: clean(a.textContent), fs, fg: groupFandom && groupFandom !== "All Fandoms" ? [groupFandom] : [],
          w: num((li.querySelector("dt span.words") || {}).textContent),
          h: dd(st, "dd.hits"), k: dd(st, "dd.kudos"), cm: dd(st, "dd.comments"), b: dd(st, "dd.bookmarks"), sub: dd(st, "dd.subscriptions")
        });
      });
    });
    const noStats = !totalsEl && !list && /no works posted/i.test((doc.body && doc.body.textContent) || "");
    return { current, years, totals, works: Array.from(byId.values()), noStats };
  }

  // One page of the author's own works list (/users/NAME/works): tags, rating and status for each work.
  function parseWorksDoc(doc) {
    const items = Array.from(doc.querySelectorAll("li.work.blurb, li.blurb[id^='work_']")).filter(li => li.querySelector(".header h4.heading a")).map(li => {
      const it = parseLi(li);
      delete it.lv; delete it.v; delete it.mfl; delete it.up;
      it.upd = parseDate((li.querySelector("p.datetime") || {}).textContent || "");
      return it;
    });
    const pag = doc.querySelector("ol.pagination, .pagination");
    const next = !!(pag && (pag.querySelector('a[rel="next"]') || pag.querySelector("li.next a")));
    return { items, next };
  }

  const WTYPES = {
    longfic: ["The Longfic Architect", (n, y) => `${n}k words per work${y}. You don't write stories, you build them.`],
    oneshot: ["The Oneshot Machine", n => `${n} works, nearly all of them done in one chapter. Quick, complete, gone.`],
    wip: ["The WIP Juggler", n => `${n} works in progress kept spinning at once. Your readers are on the edge of their seats.`],
    multi: ["The Multifandom Menace", (n, y) => `${n} fandoms${y}. No fandom is safe from you.`],
    loved: ["The Kudos Magnet", n => `${n} kudos for every 100 hits. When people read you, they love you.`],
    talk: ["The Comment Section Host", n => `${n} comment threads per work. Your readers have things to say.`],
    loyal: ["The One-Fandom Devotee", (n, y) => `Everything you wrote${y} was for ${n}. You know where home is.`],
    steady: ["The Steady Hand", (n, y) => `${n} words${y}, one chapter at a time. That's how books get written.`]
  };

  // data: { stats: parseStatsDoc result, works: parseWorksDoc items, year }; hidden: work ids to leave off the cards
  function computeWriterStats(data, hidden) {
    const hide = new Set((hidden || []).map(Number));
    const meta = new Map((data.works || []).map(w => [w.id, w]));
    const rows = (data.stats.works || []).filter(w => !hide.has(w.id)).map(w => ({ ...w, m: meta.get(w.id) || null }));
    const sum = k => rows.reduce((s, w) => s + (w[k] || 0), 0);
    const fandomsOf = w => w.m && w.m.f && w.m.f.length ? w.m.f : ((w.fg || []).length ? w.fg : (w.fs ? w.fs.split(/,\s+/) : []));
    const matched = rows.filter(w => w.m);
    const words = sum("w"), hits = sum("h"), kudos = sum("k");
    const fandoms = countFandoms(rows.map(fandomsOf));
    const ships = count(matched.flatMap(w => w.m.r || []).filter(r => !/^(Gen|No Relationship|Other Relationship.*|Background Relationships?)$/i.test(r)));
    const chars = count(matched.flatMap(w => w.m.c || []).filter(c => !/^(Original Characters?|Original Female Character\(s\)|Original Male Character\(s\)|Reader|You|Other Character Tags to Be Added)$/i.test(c)));
    const tags = count(matched.flatMap(w => (w.m.g || []).filter(g => !BORING.test(g))));
    const ratings = ["General Audiences", "Teen And Up Audiences", "Mature", "Explicit", "Not Rated"].map(name => ({ name, n: matched.filter(w => w.m.rt === name).length }));
    const cats = count(matched.flatMap(w => w.m.cat || []));
    const by = k => rows.slice().sort((a, b) => (b[k] || 0) - (a[k] || 0) || (b.h || 0) - (a.h || 0))[0] || null;
    const loved = rows.filter(w => w.h >= 100 && w.k).sort((a, b) => b.k / b.h - a.k / a.h)[0] || null;
    // the poster's "Most-read works" panel: up to five works with at least one hit, most hits first (all-time, like every hit count here)
    const topWorks = rows.filter(w => w.h > 0).sort((a, b) => b.h - a.h).slice(0, 5).map(w => ({ id: w.id, name: w.t, n: w.h }));
    const st = {
      kind: "writer", year: data.year, works: rows.length, words, hits, kudos,
      comments: sum("cm"), bookmarks: sum("b"), subs: sum("sub"), userSubs: (data.stats.totals || {}).userSubs || 0,
      fandoms, ships, chars, tags, ratings, cats, matched: matched.length,
      wips: matched.filter(w => !w.m.done).length, oneshots: matched.filter(w => w.m.cht === 1).length,
      topHits: by("h"), topKudos: by("k"), biggest: by("w"), loved, topWorks,
      kph: hits ? Math.round(kudos / hits * 1000) / 10 : 0,
      avgWords: rows.length ? Math.round(words / rows.length) : 0,
      novels: Math.round(words / 90000 * 10) / 10,
      hidden: hide.size
    };
    st.type = writerType(st);
    return st;
  }

  function writerType(st) {
    const yr = st.year === "all" ? "" : ` in ${st.year}`;
    const pick = (id, v) => ({ id, name: WTYPES[id][0], line: WTYPES[id][1](v, yr), traits: [] });
    const cpw = st.works ? st.comments / st.works : 0;
    if (st.works >= 2 && st.avgWords >= 30000) return pick("longfic", Math.round(st.avgWords / 1000));
    if (st.matched >= 6 && st.oneshots / st.matched >= 0.75) return pick("oneshot", st.works);
    if (st.wips >= 3) return pick("wip", st.wips);
    if (st.fandoms.length >= 4) return pick("multi", st.fandoms.length);
    if (st.hits >= 500 && st.kph >= 8) return pick("loved", st.kph);
    if (st.works && cpw >= 25) return pick("talk", Math.round(cpw));
    if (st.fandoms.length === 1 && st.works >= 2) return pick("loyal", st.fandoms[0].short);
    return pick("steady", st.words.toLocaleString("en-US"));
  }

  function validWriter(p) {
    return !!(p && p.kind === "writer" && p.stats && Array.isArray(p.stats.works) && p.stats.works.length < 20000 &&
      p.stats.works.every(w => w && typeof w.t === "string" && typeof w.id === "number") && (!p.works || Array.isArray(p.works)));
  }

  // The caption that goes with a shared card: one line with the site's address, then suggested tags on the next line.
  // caption(2026) -> "my ao3 wrapped 2026 ✦ made with ficwrapped.yansquared.com (no password)\n#ao3 wrapped #ao3 wrapped 2026"
  function caption(year, writer, site, src) {
    const host = String(site || "ficwrapped.yansquared.com").replace(/^https?:\/\//, "").replace(/\/+$/, "");
    const all = year === "all" || !year;
    const what = (all ? "my all-time ao3 wrapped" : `my ao3 wrapped ${year}`) + (writer ? ": writer's edition" : src === "bookmarks" ? ": bookmarks edition" : "");
    const tags = ["#ao3 wrapped"].concat(all ? [] : [`#ao3 wrapped ${year}`], writer ? ["#ao3 writer's edition"] : []);
    return `${what} ✦ made with ${host} (no password)\n${tags.join(" ")}`;
  }

  return { parseDate, parseViewed, parseLi, parseReadingsDoc, parseBookmarkLi, parseBookmarksDoc, pageKind, parseText, merge, computeStats, personality, toCSV, validItems, shortFandom, clean, num,
    parseStatsDoc, parseWorksDoc, computeWriterStats, writerType, validWriter, caption };
});
