// ==UserScript==
// @name         AO3 Wrapped by FicWrapped (no password)
// @namespace    https://ficwrapped.yansquared.com/
// @version      1.1.202612120
// @description  Make a Spotify-Wrapped-style year in review of your AO3 reading. Reads your own History pages in this tab, never asks for your password, and opens your cards on FicWrapped.
// @author       yesyanyan (YanSquared)
// @license      MIT
// @homepageURL  https://ficwrapped.yansquared.com/
// @supportURL   https://github.com/helloyansquared/ficwrapped/issues
// @match        https://archiveofourown.org/*
// @match        https://www.archiveofourown.org/*
// @match        https://ao3.org/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

/* What this script does
   - Adds a "Make my AO3 Wrapped" link to your AO3 user menu and to your History page.
   - When you click it, it reads your own History pages (/users/YOU/readings) in this tab, about one page a second,
     and pauses if AO3 asks it to slow down. If you pick Writer's Edition instead, it reads your own Statistics page
     (/users/YOU/stats) and works list (/users/YOU/works) the same way; if you pick Use my Bookmarks, your own
     Bookmarks pages (/users/YOU/bookmarks).
   - When it's done, "Open my Wrapped" opens https://ficwrapped.yansquared.com/ in a new tab and hands the list to that tab with postMessage.
     Nothing is sent to any server, and it never reads your password or cookies.
   The same code runs as the FicWrapped bookmark: https://ficwrapped.yansquared.com/c.js and https://ficwrapped.yansquared.com/core.js. Source: https://github.com/helloyansquared/ficwrapped */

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


/* FicWrapped collector. The FicWrapped bookmark loads this file on archiveofourown.org.
   Reader Wrapped: it reads YOUR History pages (/users/you/readings) in this tab, slowly, the same way you
   would by clicking "Next".
   Writer's Edition (only if you click it): it reads YOUR Statistics page (/users/you/stats) and your own
   works list (/users/you/works), pages AO3 already shows you as their author.
   Bookmarks Wrapped (only if you click it): it reads YOUR Bookmarks pages (/users/you/bookmarks) instead of History.
   It hands the result to ficwrapped.yansquared.com in a new tab. It never reads or sends your password or
   cookies, reads nothing beyond those pages of your own account, and sends nothing to any server: the data
   goes straight from this tab to the FicWrapped tab you open. */
function ficwrappedStart() {
  "use strict";
  var SITE = "https://ficwrapped.yansquared.com/";
  var SITE_ORIGIN = new URL(SITE).origin;
  if (window.__ficwrapped) { window.__ficwrapped.show(); return; }

  var host = document.createElement("div");
  host.id = "ficwrapped-panel";
  host.style.cssText = "position:fixed;z-index:2147483647;right:12px;bottom:12px;left:auto;max-width:min(380px,calc(100vw - 24px));";
  var root = host.attachShadow({ mode: "open" });
  root.innerHTML = '<style>' +
    ':host{all:initial}*{box-sizing:border-box}' +
    '.p{font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d1b36;background:#fffefa;border:2px solid #1d1b36;border-radius:14px;box-shadow:6px 6px 0 #1d1b36;padding:16px 16px 14px;width:100%}' +
    'h2{font:800 19px/1.2 system-ui,sans-serif;margin:0 22px 8px 0}p{margin:6px 0}small{color:#5d5873}' +
    '.x{position:absolute;top:8px;right:10px;border:0;background:none;font-size:22px;cursor:pointer;color:#1d1b36;min-width:36px;min-height:36px}' +
    'button.go,a.go{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:10px;border:2px solid #1d1b36;background:#ffd23f;color:#1d1b36;font:700 15px system-ui,sans-serif;cursor:pointer;text-decoration:none;margin:8px 8px 0 0}' +
    'button.alt{background:#fff}button:disabled{opacity:.5;cursor:default}' +
    'label{display:flex;gap:8px;align-items:center;margin:6px 0;min-height:32px}select{font:inherit;padding:6px;border-radius:8px;border:1px solid #1d1b36;background:#fff;color:#1d1b36}' +
    '.bar{height:10px;border:2px solid #1d1b36;border-radius:6px;overflow:hidden;margin:10px 0 4px;background:#fff}.bar i{display:block;height:100%;width:0;background:#7b5cff;transition:width .3s}' +
    '.err{color:#a1122a;font-weight:600}' +
    '</style><div class="p" role="dialog" aria-label="FicWrapped"><button class="x" aria-label="Close" title="Close">×</button><div id="b"></div></div>';
  document.body.appendChild(host);
  var box = root.getElementById("b");
  // × closes the box for good: a scan still running stops, nothing is handed over afterwards, and nothing is left listening
  // in this tab (a closed box used to keep answering the next Wrapped tab with what it had read before it was closed).
  root.querySelector(".x").onclick = cleanup;
  function cleanup() { closed = true; stop = true; running = false; payload = null; window.removeEventListener("message", onMessage); host.remove(); window.__ficwrapped = null; }
  // The bookmark clicked again while the box is open: during a scan, just show it; on Done, Sent, Stopped or an error,
  // start over (it used to do nothing, so there was no way to redo it without reloading AO3).
  window.__ficwrapped = { show: function () { host.style.display = ""; if (!running && user) showStart(); } };

  var stop = false, items = [], user = null, year = (new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear()), mode = "year", withMfl = false, done = false;
  var running = false, closed = false, payload = null, src = "history", read = 0; // read: History or Bookmarks pages read so far
  var partial = "", lastWhere = "", progTitle = "Reading your History…"; // lastWhere: the page being read, for "Stopped early at …"
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // Any screen with a "Start over" button (id redo) gets it wired here.
  var REDO = '<button class="go alt" id="redo">Start over</button>';
  function view(html) {
    if (closed) return;
    box.innerHTML = html;
    var r = root.getElementById("redo"); if (r) r.onclick = function () { showStart(); };
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function loadCore() {
    if (window.FW && window.FW.parseReadingsDoc && window.FW.parseStatsDoc && window.FW.parseBookmarksDoc && window.FW.pageKind) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = SITE + "core.js?v=1a5de07c";
      s.onload = res; s.onerror = function () { rej(new Error("core")); };
      document.head.appendChild(s);
    });
  }

  var onAO3 = /(^|\.)archiveofourown\.org$|(^|\.)ao3\.org$/.test(location.hostname);
  if (!onAO3) {
    view('<h2>Open AO3 first</h2><p>This bookmark works on the Archive of Our Own. Open AO3, log in, then click “Make my AO3 Wrapped” again.</p><a class="go" href="https://archiveofourown.org/">Go to AO3</a>');
    return;
  }
  var g = document.querySelector('#greeting a[href^="/users/"]') || document.querySelector('#header a[href^="/users/"][href$="/readings"]');
  if (g) { var m = /\/users\/([^/?#]+)/.exec(g.getAttribute("href")); if (m) user = decodeURIComponent(m[1]); }
  if (!user) {
    view('<h2>Log in to AO3 first</h2><p>FicWrapped reads your AO3 History, which only you can see while you\'re logged in. Log in here as usual, then click "Make my AO3 Wrapped" again.</p><p><small>FicWrapped never sees your password.</small></p><a class="go" href="/users/login">Log in to AO3</a>');
    return;
  }

  var thisYear = year; // January defaults to last year
  // The first screen, also after "Start over": everything from the last run is forgotten, so nothing old can be handed over.
  function showStart() {
    if (closed) return;
    stop = false; done = false; running = false; payload = null; items = []; read = 0; partial = ""; progTitle = "Reading your History…"; lastWhere = "";
    view('<h2>Your AO3 Wrapped</h2><p>Hi, ' + esc(user) + '. FicWrapped will read your History pages here, one every second or so, then open your Wrapped in a new tab.</p>' +
      '<label>Year <select id="yr"><option value="' + thisYear + '">' + thisYear + '</option><option value="' + (thisYear - 1) + '">' + (thisYear - 1) + '</option><option value="all">All time (slower)</option></select></label>' +
      '<label><input type="checkbox" id="mfl"> Also save my Marked for Later list</label>' +
      '<button class="go" id="start">Read my History</button><button class="go alt" id="bmk">Use my Bookmarks</button><button class="go alt" id="writer">Writer\'s Edition</button>' +
      '<p><small>Use my Bookmarks counts the fics you bookmarked that year instead of everything you opened. Writer\'s Edition reads your own Statistics page and works list, for a Wrapped of what you wrote. Nothing is sent to FicWrapped\'s server. Your password and cookies are never touched.</small></p>');
    root.getElementById("bmk").onclick = function () {
      var v = root.getElementById("yr").value;
      mode = v === "all" ? "all" : "year"; year = v === "all" ? "all" : Number(v);
      runBookmarks().catch(oops);
    };
    root.getElementById("writer").onclick = function () {
      var v = root.getElementById("yr").value;
      year = v === "all" ? "all" : Number(v);
      runWriter().catch(oops);
    };
    root.getElementById("start").onclick = function () {
      var v = root.getElementById("yr").value;
      mode = v === "all" ? "all" : "year"; year = v === "all" ? "all" : Number(v);
      withMfl = root.getElementById("mfl").checked;
      run().catch(oops);
    };
  }
  showStart();
  function oops(e) { if (closed) return; running = false; view('<h2>Something went wrong</h2><p class="err">' + esc(e.message || e) + '</p><p>Start over, or reload AO3 and click "Make my AO3 Wrapped" again. If it keeps happening, email hello@yansquared.com.</p>' + REDO); }

  // A page failed (connection, AO3 error, logged out, not the page we asked for). What's loaded is kept: say where it
  // stopped and why, and let the user try that page again or carry on. Resolves true for "try again", false for "use
  // what's loaded". have: what is loaded so far, as a sentence; "" if nothing is, and then retrying is the only choice.
  // Never resolves once the box is closed, so the scan ends there.
  var LOGGED_OUT = "AO3 logged you out. Log in to AO3 again in another tab, then try again.";
  function ask(where, e, have) {
    return new Promise(function (res) {
      if (closed) return;
      view('<h2>Stopped at ' + where + '</h2><p class="err">' + esc((e && e.message) || e) + '</p>' +
        (e && e.pref ? '<p>If History is switched off, turn it on in <a href="/users/' + encodeURIComponent(user) + '/preferences" style="color:#5b3cff">Preferences</a> → "Turn on History".</p>' : '') +
        '<p>' + (have ? have + ' Try this page again, or carry on with what\'s loaded.' : 'Nothing was read yet.') + '</p>' +
        '<button class="go" id="again">Try again</button>' + (have ? '<button class="go alt" id="use">Use what\'s loaded</button>' : ''));
      root.getElementById("again").onclick = function () { res(true); };
      var u = root.getElementById("use"); if (u) u.onclick = function () { partial = "Stopped at " + where + "."; res(false); };
    });
  }
  // Stopped by hand before any page was read: that is not an empty History.
  function nothing(again) {
    if (closed) return;
    running = false;
    view('<h2>Stopped</h2><p>Nothing was read yet.</p><button class="go" id="again">Try again</button>' + REDO);
    root.getElementById("again").onclick = function () { stop = false; again().catch(oops); };
  }

  function progress(text, frac, extra) {
    if (closed) return;
    view('<h2>' + progTitle + '</h2><div class="bar"><i style="width:' + Math.round(Math.min(1, frac) * 100) + '%"></i></div><p>' + text + '</p>' +
      (extra || "") + '<button class="go alt" id="halt"' + (stop ? ' disabled>Stopping…' : '>Stop and use what\'s loaded') + '</button>');
    var h = root.getElementById("halt");
    if (h) h.onclick = function () {
      stop = true; if (lastWhere) partial = "Stopped early at " + lastWhere + ".";
      h.disabled = true; h.textContent = "Stopping…"; // the page being read still finishes first
    };
  }

  // Progress while reading History or Bookmarks pages; returns the bar's fraction. All time: "History page 3 of 40".
  // One year: AO3's page count is for the whole list, and the scan stops by itself at the start of the year, usually long
  // before the last page, so "page 20 of 340" looked like it gave up early. It says how far back it has got instead.
  // oldest: the oldest date read so far (YYYY-MM-DD); whole: "your History has" or "your Bookmarks have".
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function scan(label, page, last, n, cutoff, oldest, whole) {
    lastWhere = label + " page " + page + (!cutoff && last > 1 ? " of " + last : "");
    var frac = last > 1 ? (page - 1) / last : 0, note = "";
    if (cutoff) {
      var y = Number(cutoff.slice(0, 4)), start = Date.UTC(y, 0, 1), end = Math.min(Date.now(), Date.UTC(y + 1, 0, 1));
      if (oldest && oldest < cutoff) oldest = cutoff;
      var t = oldest ? Date.parse(oldest) : NaN;
      // how much of the year is behind it; before it reaches that year (2025 is read through 2026), just keep moving
      frac = t < end && end > start ? Math.max(0.05, Math.min(0.95, (end - t) / (end - start))) : Math.min(0.9, (page - 1) / Math.max(page + 2, 10));
      note = '<p><small>' + (oldest ? "Back to " + MONTHS[Number(oldest.slice(5, 7)) - 1] + " " + oldest.slice(0, 4) + ". " : "") +
        "It stops by itself when it reaches the start of " + y + (last > 1 ? " (" + whole + " " + last + " pages in all)" : "") + ".</small></p>";
    }
    progress(lastWhere + " · " + n + " fics so far", frac, note);
    return frac;
  }

  function fetchPage(url, label, frac) {
    var tries = 0;
    function attempt() {
      return fetch(url, { credentials: "same-origin", headers: { "Accept": "text/html" } }).then(function (r) {
        return r.text().then(function (t) { return { r: r, t: t }; });
      }).catch(function () {
        throw new Error("The connection to AO3 dropped.");
      }).then(function (x) {
        var doc = new DOMParser().parseFromString(x.t, "text/html");
        // AO3's rate limit is a 429, or a bare "Retry later" body. A page with History entries, works or Statistics
        // on it is never that, whatever its titles and summaries say (FW.pageKind looks at the parsed page).
        var limited = x.r.status === 429 || x.r.status === 503 || window.FW.pageKind(doc) === "limited";
        if (limited) {
          if (++tries > 6) throw new Error("AO3 is asking us to slow down. Wait a few minutes, then try again.");
          var wait = Math.min(180, parseInt(x.r.headers.get("Retry-After") || "", 10) || 30 * tries);
          var left = wait;
          return new Promise(function (res) {
            var iv = setInterval(function () {
              if (stop) { clearInterval(iv); res(null); return; }
              progress(label + "<br>AO3 asked for a short break. Carrying on in " + left + "s.", frac);
              if (--left < 0) { clearInterval(iv); res(attempt()); }
            }, 1000);
          });
        }
        if (!x.r.ok) throw new Error("AO3 answered with an error (" + x.r.status + ").");
        return doc;
      });
    }
    return attempt();
  }

  // before: how many fics were already loaded before this list (History, when this is Marked for Later)
  function collect(show, cutoff, label, before) {
    var base = "/users/" + encodeURIComponent(user) + "/readings" + (show ? "?show=" + show + "&" : "?");
    var page = 1, last = 1, out = [], oldest = "";
    function next() {
      if (stop) return Promise.resolve(out);
      var frac = scan(label, page, last, out.length, cutoff, oldest, "your History has"), where = lastWhere;
      return fetchPage(base + "page=" + page, label + " page " + page, frac).then(function (doc) {
        if (!doc) return out;
        var kind = window.FW.pageKind(doc);
        if (kind !== "history") {
          // a page that isn't History (login, maintenance, a redirect) is an error, not the end of the list or an empty History
          var e = new Error(kind === "login" ? LOGGED_OUT : "AO3 showed a different page instead of your History. It may be busy.");
          e.pref = page === 1 && !show && kind !== "login"; // AO3 sends you elsewhere when History is switched off
          throw e;
        }
        var p = window.FW.parseReadingsDoc(doc);
        read++;
        if (page === 1 && !p.items.length) return out;
        last = Math.max(last, p.last);
        out = out.concat(p.items);
        p.items.forEach(function (it) { if (it.lv && (!oldest || it.lv < oldest)) oldest = it.lv; });
        var older = cutoff && p.items.length && p.items.every(function (it) { return it.lv && it.lv < cutoff; });
        if (!p.next || older || stop) return out;
        page++;
        return sleep(1100).then(next);
      }).catch(function (e) {
        if (stop) return out; // already stopping ("Stop and use what's loaded", or the box was closed): don't ask about this page
        var n = before + out.length;
        return ask(where, e, n ? n + " fic" + (n === 1 ? " is" : "s are") + " loaded." : "").then(function (again) {
          if (again) return next();
          stop = true; // same as "Stop and use what's loaded"
          return out;
        });
      });
    }
    return next();
  }

  function run() {
    running = true; stop = false; done = false; payload = null;
    src = "history"; items = []; read = 0; partial = ""; lastWhere = ""; progTitle = "Reading your History…";
    return loadCore().then(function () {
      var cutoff = mode === "year" ? year + "-01-01" : null;
      return collect("", cutoff, "History", 0);
    }).then(function (hist) {
      items = hist;
      if (!withMfl || stop) return;
      stop = false;
      return sleep(1100).then(function () { return collect("to-read", null, "Marked for Later", items.length); }).then(function (m) {
        m.forEach(function (it) { it.mfl = 1; });
        items = window.FW.merge([items, m]);
      });
    }).then(finish);
  }

  // ── Bookmarks Wrapped: your Bookmarks pages, newest bookmark first, until the start of the year ──
  function runBookmarks() {
    running = true; stop = false; done = false; payload = null;
    src = "bookmarks"; items = []; read = 0; partial = ""; lastWhere = ""; progTitle = "Reading your Bookmarks…";
    var base = "/users/" + encodeURIComponent(user) + "/bookmarks?page=", cutoff = mode === "year" ? year + "-01-01" : null;
    var page = 1, last = 1, out = [], oldest = "";
    function next() {
      if (stop) return Promise.resolve(out);
      var frac = scan("Bookmarks", page, last, out.length, cutoff, oldest, "your Bookmarks have"), where = lastWhere;
      return fetchPage(base + page, "Bookmarks page " + page, frac).then(function (doc) {
        if (!doc) return out;
        var kind = window.FW.pageKind(doc);
        if (kind !== "bookmarks") throw new Error(kind === "login" ? LOGGED_OUT : "AO3 showed a different page instead of your Bookmarks. It may be busy.");
        // logged out, AO3 still shows your public bookmarks: stop rather than quietly leave out the private ones
        if (!doc.querySelector('#greeting a[href^="/users/"]')) throw new Error(LOGGED_OUT);
        var p = window.FW.parseBookmarksDoc(doc);
        read++;
        if (page === 1 && !p.all) return out;
        last = Math.max(last, p.last);
        out = out.concat(p.items);
        p.dates.forEach(function (d) { if (d && (!oldest || d < oldest)) oldest = d; });
        var older = cutoff && p.dates.length && p.dates.every(function (d) { return d && d < cutoff; });
        if (!p.next || older || stop) return out;
        page++;
        return sleep(1100).then(next);
      }).catch(function (e) {
        if (stop) return out; // already stopping: don't ask about this page
        return ask(where, e, out.length ? out.length + " fic" + (out.length === 1 ? " is" : "s are") + " loaded." : "").then(function (again) {
          if (again) return next();
          stop = true;
          return out;
        });
      });
    }
    return loadCore().then(function () {
      if (!window.FW.parseBookmarksDoc) throw new Error("FicWrapped is updating. Reload AO3 and try again in a minute.");
      return next();
    }).then(function (list) { if (closed) return; items = window.FW.merge([list]); stop = false; finish(); });
  }

  // ── Writer's Edition: your Statistics page, then your works list for tags (optional, capped) ──
  function runWriter() {
    running = true; stop = false; done = false; payload = null;
    progTitle = "Reading your Statistics…";
    partial = ""; lastWhere = "";
    var u = "/users/" + encodeURIComponent(user);
    // null if stopped by hand; if the page fails or isn't the Statistics page, nothing is loaded yet, so the only choice is to try again
    function stats() {
      lastWhere = "the Statistics page";
      progress("Statistics page", 0.05);
      return fetchPage(u + "/stats?flat_view=true" + (year === "all" ? "" : "&year=" + year), "Statistics page", 0.05).then(function (doc) {
        if (!doc) return null;
        var sp = window.FW.parseStatsDoc(doc), kind = window.FW.pageKind(doc);
        if (!sp.noStats && kind !== "stats") throw new Error(kind === "login" ? LOGGED_OUT : "AO3 showed a different page instead of your Statistics. It may be busy.");
        return sp;
      }).catch(function (e) {
        return ask("the Statistics page", e, "").then(stats);
      });
    }
    return loadCore().then(function () {
      if (!window.FW.parseStatsDoc) throw new Error("FicWrapped is updating. Reload AO3 and try again in a minute.");
      return stats();
    }).then(function (sp) {
      if (closed) return;
      if (!sp) { nothing(runWriter); return; }
      if (sp.noStats) { running = false; view('<h2>No works yet</h2><p>AO3\'s Statistics page says you haven\'t posted any works, so there\'s nothing for a Writer\'s Edition yet. Start over and use Read my History for your reading year.</p>' + REDO); return; }
      var want = year === "all" ? "All Years" : String(year);
      if (sp.current !== want) {
        running = false;
        var ys = sp.years.filter(function (y) { return /^\d{4}$/.test(y); }).reverse();
        view('<h2>Nothing posted in ' + esc(want) + '</h2><p>AO3 has no chapters from you dated ' + esc(want) + '.' + (ys.length ? ' Pick a year you did post in:' : '') + '</p>' +
          ys.map(function (y) { return '<button class="go alt" data-y="' + esc(y) + '">' + esc(y) + '</button>'; }).join("") + '<button class="go alt" data-y="all">All time</button>' + REDO);
        Array.prototype.forEach.call(root.querySelectorAll("button[data-y]"), function (b) {
          b.onclick = function () { year = b.getAttribute("data-y") === "all" ? "all" : Number(b.getAttribute("data-y")); stop = false; runWriter().catch(oops); };
        });
        return;
      }
      if (!sp.works.length) throw new Error("FicWrapped couldn't read your Statistics page. AO3 may have changed it. Please email hello@yansquared.com.");
      var cutoff = year === "all" ? null : year + "-01-01", page = 1, works = [], complete = false, MAX = 25;
      function next() {
        if (stop) return Promise.resolve();
        progTitle = "Reading your works list…";
        var frac = 0.1 + 0.9 * Math.min(1, works.length / sp.works.length);
        lastWhere = "Works page " + page;
        progress("Works page " + page + " · " + works.length + " works so far", frac);
        return sleep(1100).then(function () { return fetchPage(u + "/works?page=" + page, "Works page " + page, frac); }).then(function (wd) {
          if (!wd) return;
          var kind = window.FW.pageKind(wd);
          if (kind !== "works") throw new Error(kind === "login" ? LOGGED_OUT : "AO3 showed a different page instead of your works list. It may be busy.");
          var p = window.FW.parseWorksDoc(wd);
          works = works.concat(p.items);
          var older = cutoff && p.items.length && p.items.every(function (it) { return it.upd && it.upd < cutoff; });
          if (!p.items.length) return; // not a works page we can read: leave the list marked incomplete
          if (!p.next || older) { complete = true; return; }
          if (++page > MAX || stop) return;
          return next();
        }).catch(function (e) {
          if (stop) return; // already stopping: keep what's loaded
          // a works page failed: the Statistics numbers are loaded, so offer to retry it or to carry on without the rest of the list
          return ask("Works page " + page, e, "Your Statistics numbers are loaded, with tags for " + works.length + " work" + (works.length === 1 ? "" : "s") + ".").then(function (again) {
            if (again) return next();
          });
        });
      }
      // the works list only adds tags, ratings and status: if it fails, keep the Statistics numbers
      return next().catch(function () {}).then(function () {
        if (closed) return;
        stop = false;
        finishWriter({ v: 1, kind: "writer", user: user, year: year, at: new Date().toISOString(), stats: sp, works: works, listComplete: complete });
      });
    });
  }

  function finishWriter(p) {
    if (closed) return;
    done = true; running = false; payload = p;
    var n = p.stats.works.length, words = p.stats.works.reduce(function (s, w) { return s + (w.w || 0); }, 0);
    view('<h2>Done: ' + n + ' work' + (n === 1 ? "" : "s") + (year === "all" ? "" : " in " + year) + '</h2><p>' + words.toLocaleString("en-US") + ' words. Open your Writer\'s Edition in a new tab, and keep this tab open until it loads. You can leave works off the cards there, such as anonymous gifts.</p>' +
      (partial ? '<p class="err">' + esc(partial) + ' Tags and ratings only cover the works that loaded.</p>' : '') +
      '<button class="go" id="open">Open my Wrapped</button><button class="go alt" id="dl">Save data file</button>' + REDO + '<p><small>If the new tab can\'t get your data, use "Save data file" and drop the file onto FicWrapped.</small></p>');
    root.getElementById("open").onclick = function () { window.open(SITE + "#from-ao3", "_blank"); };
    root.getElementById("dl").onclick = function () {
      var blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ficwrapped-writer-" + user + "-" + year + ".json";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };
  }

  function finish() {
    if (closed) return;
    done = true; running = false;
    var n = items.filter(function (it) { return !it.del && (year === "all" || (it.lv || "").slice(0, 4) === String(year)); }).length;
    var bm = src === "bookmarks";
    payload = { v: 1, user: user, year: year, at: new Date().toISOString(), items: items };
    if (bm) payload.src = "bookmarks";
    if (!items.length) {
      if (!read) { nothing(bm ? runBookmarks : run); return; }
      if (bm) { view('<h2>No bookmarked fics found</h2><p>Your Bookmarks pages have no works on them' + (year === "all" ? "" : " bookmarked in " + year) + '. Bookmarked series and external works aren\'t counted. Start over and use Read my History instead.</p>' + REDO); return; }
      view('<h2>Your History looks empty</h2><p>AO3 only keeps History if it\'s switched on. Check <a href="/users/' + encodeURIComponent(user) + '/preferences" style="color:#5b3cff">Preferences</a> → "Turn on History", read a few fics, then try again.</p>' + REDO);
      return;
    }
    if (bm && !n) { view('<h2>No fics bookmarked in ' + esc(year) + '</h2><p>Your Bookmarks pages have no works bookmarked in ' + esc(year) + '. Start over to pick another year, or to use Read my History instead.</p>' + REDO); return; }
    view('<h2>Done: ' + n + ' ' + (bm ? "bookmarked " : "") + 'fic' + (n === 1 ? "" : "s") + (year === "all" ? "" : " in " + year) + '</h2><p>Open your Wrapped in a new tab. Keep this tab open until it loads.</p>' +
      (partial ? '<p class="err">' + esc(partial) + ' Your Wrapped only covers what loaded before that.</p>' : '') +
      '<button class="go" id="open">Open my Wrapped</button><button class="go alt" id="dl">Save data file</button>' + REDO + '<p><small>If the new tab can\'t get your data, use "Save data file" and drop the file onto FicWrapped.</small></p>');
    root.getElementById("open").onclick = function () { window.open(SITE + "#from-ao3", "_blank"); };
    root.getElementById("dl").onclick = function () {
      var blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ficwrapped-" + (bm ? "bookmarks-" : "") + user + "-" + year + ".json";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };
  }

  // The Wrapped tab asks for the data ("fw-ready"); answered only while a finished run's data is here and the box is open.
  function onMessage(e) {
    if (closed || e.origin !== SITE_ORIGIN || !e.data || e.data.type !== "fw-ready" || !payload) return;
    e.source.postMessage({ type: "fw-data", payload: payload }, SITE_ORIGIN);
    view('<h2>Sent to your Wrapped tab</h2><p>Your Wrapped is open in the other tab. You can close this box, or start over to make another one.</p>' + REDO);
  }
  window.addEventListener("message", onMessage);
}

(function () {
  var g = document.querySelector('#greeting a[href^="/users/"]');
  if (!g) return; // logged out: AO3 History is only visible to you while logged in
  function link(text) {
    var a = document.createElement("a"); a.href = "#"; a.textContent = text;
    a.addEventListener("click", function (e) { e.preventDefault(); ficwrappedStart(); });
    return a;
  }
  var menu = document.querySelector('#greeting ul.menu, #greeting .dropdown-menu');
  if (menu) { var li = document.createElement("li"); li.appendChild(link("Make my AO3 Wrapped")); menu.appendChild(li); }
  if (/^\/users\/[^/]+\/readings/.test(location.pathname)) {
    var h = document.querySelector('#main h2.heading, #main h2');
    if (h) { var p = document.createElement("p"); p.appendChild(link("✦ Make my AO3 Wrapped")); h.insertAdjacentElement("afterend", p); }
  }
})();
