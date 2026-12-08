/* FicWrapped collector. The FicWrapped bookmark loads this file on archiveofourown.org.
   Reader Wrapped: it reads YOUR History pages (/users/you/readings) in this tab, slowly, the same way you
   would by clicking "Next".
   Writer's Edition (only if you click it): it reads YOUR Statistics page (/users/you/stats) and your own
   works list (/users/you/works), pages AO3 already shows you as their author.
   Bookmarks Wrapped (only if you click it): it reads YOUR Bookmarks pages (/users/you/bookmarks) instead of History.
   It hands the result to ficwrapped.yansquared.com in a new tab. It never reads or sends your password or
   cookies, reads nothing beyond those pages of your own account, and sends nothing to any server: the data
   goes straight from this tab to the FicWrapped tab you open. */
(function () {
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
  root.querySelector(".x").onclick = function () { stop = true; host.remove(); window.__ficwrapped = null; };
  window.__ficwrapped = { show: function () { host.style.display = ""; } };

  var stop = false, items = [], user = null, year = (new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear()), mode = "year", withMfl = false, done = false;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function view(html) { box.innerHTML = html; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function loadCore() {
    if (window.FW && window.FW.parseReadingsDoc && window.FW.parseStatsDoc && window.FW.parseBookmarksDoc && window.FW.pageKind) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = SITE + "core.js?v=8494b31b";
      s.onload = res; s.onerror = function () { rej(new Error("core")); };
      document.head.appendChild(s);
    });
  }

  var onAO3 = /(^|\.)archiveofourown\.org$|(^|\.)ao3\.org$/.test(location.hostname);
  if (!onAO3) {
    view('<h2>Open AO3 first</h2><p>This bookmark works on the Archive of Our Own. Open AO3, log in, then tap the FicWrapped bookmark again.</p><a class="go" href="https://archiveofourown.org/">Go to AO3</a>');
    return;
  }
  var g = document.querySelector('#greeting a[href^="/users/"]') || document.querySelector('#header a[href^="/users/"][href$="/readings"]');
  if (g) { var m = /\/users\/([^/?#]+)/.exec(g.getAttribute("href")); if (m) user = decodeURIComponent(m[1]); }
  if (!user) {
    view('<h2>Log in to AO3 first</h2><p>FicWrapped reads your AO3 History, which only you can see while you\'re logged in. Log in here as usual, then tap the bookmark again.</p><p><small>FicWrapped never sees your password.</small></p><a class="go" href="/users/login">Log in to AO3</a>');
    return;
  }

  var thisYear = year; // January defaults to last year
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
  function oops(e) { view('<h2>Something went wrong</h2><p class="err">' + esc(e.message || e) + '</p><p>Reload AO3 and tap the bookmark again. If it keeps happening, email hello@yansquared.com.</p>'); }

  // A page failed (connection, AO3 error, logged out, not the page we asked for). What's loaded is kept: say where it
  // stopped and why, and let the user try that page again or carry on. Resolves true for "try again", false for "use
  // what's loaded". have: what is loaded so far, as a sentence; "" if nothing is, and then retrying is the only choice.
  var partial = "", LOGGED_OUT = "AO3 logged you out. Log in to AO3 again in another tab, then try again.";
  function ask(where, e, have) {
    return new Promise(function (res) {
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
    view('<h2>Stopped</h2><p>Nothing was read yet.</p><button class="go" id="again">Try again</button>');
    root.getElementById("again").onclick = function () { stop = false; again().catch(oops); };
  }

  var progTitle = "Reading your History…";
  function progress(text, frac, extra) {
    view('<h2>' + progTitle + '</h2><div class="bar"><i style="width:' + Math.round(Math.min(1, frac) * 100) + '%"></i></div><p>' + text + '</p>' +
      (extra || "") + '<button class="go alt" id="halt">Stop and use what\'s loaded</button>');
    var h = root.getElementById("halt"); if (h) h.onclick = function () { stop = true; };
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
    var page = 1, last = 1, out = [];
    function next() {
      if (stop) return Promise.resolve(out);
      var frac = last > 1 ? (page - 1) / last : 0;
      progress(label + " page " + page + (last > 1 ? " of " + last : "") + " · " + out.length + " fics so far", frac);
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
        var older = cutoff && p.items.length && p.items.every(function (it) { return it.lv && it.lv < cutoff; });
        if (!p.next || older || stop) return out;
        page++;
        return sleep(1100).then(next);
      }).catch(function (e) {
        var n = before + out.length;
        return ask(label + " page " + page + (last > 1 ? " of " + last : ""), e, n ? n + " fic" + (n === 1 ? " is" : "s are") + " loaded." : "").then(function (again) {
          if (again) return next();
          stop = true; // same as "Stop and use what's loaded"
          return out;
        });
      });
    }
    return next();
  }

  var read = 0; // History pages read so far
  function run() {
    src = "history"; items = []; read = 0; partial = "";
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
  var src = "history";
  function runBookmarks() {
    src = "bookmarks"; items = []; read = 0; partial = ""; progTitle = "Reading your Bookmarks…";
    var base = "/users/" + encodeURIComponent(user) + "/bookmarks?page=", cutoff = mode === "year" ? year + "-01-01" : null;
    var page = 1, last = 1, out = [];
    function next() {
      if (stop) return Promise.resolve(out);
      var frac = last > 1 ? (page - 1) / last : 0;
      progress("Bookmarks page " + page + (last > 1 ? " of " + last : "") + " · " + out.length + " fics so far", frac);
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
        var older = cutoff && p.dates.length && p.dates.every(function (d) { return d && d < cutoff; });
        if (!p.next || older || stop) return out;
        page++;
        return sleep(1100).then(next);
      }).catch(function (e) {
        return ask("Bookmarks page " + page + (last > 1 ? " of " + last : ""), e, out.length ? out.length + " fic" + (out.length === 1 ? " is" : "s are") + " loaded." : "").then(function (again) {
          if (again) return next();
          stop = true;
          return out;
        });
      });
    }
    return loadCore().then(function () {
      if (!window.FW.parseBookmarksDoc) throw new Error("FicWrapped is updating. Reload AO3 and try again in a minute.");
      return next();
    }).then(function (list) { items = window.FW.merge([list]); stop = false; finish(); });
  }

  // ── Writer's Edition: your Statistics page, then your works list for tags (optional, capped) ──
  function runWriter() {
    progTitle = "Reading your Statistics…";
    partial = "";
    var u = "/users/" + encodeURIComponent(user);
    // null if stopped by hand; if the page fails or isn't the Statistics page, nothing is loaded yet, so the only choice is to try again
    function stats() {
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
      if (!sp) { nothing(runWriter); return; }
      if (sp.noStats) { view('<h2>No works yet</h2><p>AO3\'s Statistics page says you haven\'t posted any works, so there\'s nothing for a Writer\'s Edition yet. Close this box and use Read my History for your reading year.</p>'); return; }
      var want = year === "all" ? "All Years" : String(year);
      if (sp.current !== want) {
        var ys = sp.years.filter(function (y) { return /^\d{4}$/.test(y); }).reverse();
        view('<h2>Nothing posted in ' + esc(want) + '</h2><p>AO3 has no chapters from you dated ' + esc(want) + '.' + (ys.length ? ' Pick a year you did post in:' : '') + '</p>' +
          ys.map(function (y) { return '<button class="go alt" data-y="' + esc(y) + '">' + esc(y) + '</button>'; }).join("") + '<button class="go alt" data-y="all">All time</button>');
        Array.prototype.forEach.call(root.querySelectorAll("button[data-y]"), function (b) {
          b.onclick = function () { year = b.getAttribute("data-y") === "all" ? "all" : Number(b.getAttribute("data-y")); stop = false; runWriter().catch(function (e) { view('<h2>Something went wrong</h2><p class="err">' + esc(e.message || e) + '</p>'); }); };
        });
        return;
      }
      if (!sp.works.length) throw new Error("FicWrapped couldn't read your Statistics page. AO3 may have changed it. Please email hello@yansquared.com.");
      var cutoff = year === "all" ? null : year + "-01-01", page = 1, works = [], complete = false, MAX = 25;
      function next() {
        if (stop) return Promise.resolve();
        progTitle = "Reading your works list…";
        var frac = 0.1 + 0.9 * Math.min(1, works.length / sp.works.length);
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
          // a works page failed: the Statistics numbers are loaded, so offer to retry it or to carry on without the rest of the list
          return ask("Works page " + page, e, "Your Statistics numbers are loaded, with tags for " + works.length + " work" + (works.length === 1 ? "" : "s") + ".").then(function (again) {
            if (again) return next();
          });
        });
      }
      // the works list only adds tags, ratings and status: if it fails, keep the Statistics numbers
      return next().catch(function () {}).then(function () {
        stop = false;
        finishWriter({ v: 1, kind: "writer", user: user, year: year, at: new Date().toISOString(), stats: sp, works: works, listComplete: complete });
      });
    });
  }

  function finishWriter(p) {
    done = true; payload = p;
    var n = p.stats.works.length, words = p.stats.works.reduce(function (s, w) { return s + (w.w || 0); }, 0);
    view('<h2>Done: ' + n + ' work' + (n === 1 ? "" : "s") + (year === "all" ? "" : " in " + year) + '</h2><p>' + words.toLocaleString("en-US") + ' words. Open your Writer\'s Edition in a new tab, and keep this tab open until it loads. You can leave works off the cards there, such as anonymous gifts.</p>' +
      (partial ? '<p class="err">' + esc(partial) + ' Tags and ratings only cover the works that loaded.</p>' : '') +
      '<button class="go" id="open">Open my Wrapped</button><button class="go alt" id="dl">Save data file</button><p><small>If the new tab can\'t get your data, use "Save data file" and drop the file onto FicWrapped.</small></p>');
    root.getElementById("open").onclick = function () { window.open(SITE + "#from-ao3", "_blank"); };
    root.getElementById("dl").onclick = function () {
      var blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ficwrapped-writer-" + user + "-" + year + ".json";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };
  }

  var payload = null;
  function finish() {
    done = true;
    var n = items.filter(function (it) { return !it.del && (year === "all" || (it.lv || "").slice(0, 4) === String(year)); }).length;
    var bm = src === "bookmarks";
    payload = { v: 1, user: user, year: year, at: new Date().toISOString(), items: items };
    if (bm) payload.src = "bookmarks";
    if (!items.length) {
      if (!read) { nothing(bm ? runBookmarks : run); return; }
      if (bm) { view('<h2>No bookmarked fics found</h2><p>Your Bookmarks pages have no works on them' + (year === "all" ? "" : " bookmarked in " + year) + '. Bookmarked series and external works aren\'t counted. Close this box and use Read my History instead.</p>'); return; }
      view('<h2>Your History looks empty</h2><p>AO3 only keeps History if it\'s switched on. Check <a href="/users/' + encodeURIComponent(user) + '/preferences" style="color:#5b3cff">Preferences</a> → "Turn on History", read a few fics, then try again.</p>');
      return;
    }
    if (bm && !n) { view('<h2>No fics bookmarked in ' + esc(year) + '</h2><p>Your Bookmarks pages have no works bookmarked in ' + esc(year) + '. Close this box and pick another year, or use Read my History instead.</p>'); return; }
    view('<h2>Done: ' + n + ' ' + (bm ? "bookmarked " : "") + 'fic' + (n === 1 ? "" : "s") + (year === "all" ? "" : " in " + year) + '</h2><p>Open your Wrapped in a new tab. Keep this tab open until it loads.</p>' +
      (partial ? '<p class="err">' + esc(partial) + ' Your Wrapped only covers what loaded before that.</p>' : '') +
      '<button class="go" id="open">Open my Wrapped</button><button class="go alt" id="dl">Save data file</button><p><small>If the new tab can\'t get your data, use "Save data file" and drop the file onto FicWrapped.</small></p>');
    root.getElementById("open").onclick = function () { window.open(SITE + "#from-ao3", "_blank"); };
    root.getElementById("dl").onclick = function () {
      var blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ficwrapped-" + (bm ? "bookmarks-" : "") + user + "-" + year + ".json";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };
  }

  window.addEventListener("message", function (e) {
    if (e.origin !== SITE_ORIGIN || !e.data || e.data.type !== "fw-ready" || !payload) return;
    e.source.postMessage({ type: "fw-data", payload: payload }, SITE_ORIGIN);
    view('<h2>Sent to your Wrapped tab</h2><p>Your Wrapped is open in the other tab. You can close this box.</p>');
  });
})();
