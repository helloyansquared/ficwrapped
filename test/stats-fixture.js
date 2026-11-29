// Builds an AO3 Statistics page (/users/NAME/stats) the way otwarchive's app/views/stats/index.html.erb does
// (checked against otwcode/otwarchive master, template last changed 2025-11-29), and a /users/NAME/works page.
const { blurb } = require("./fixture.js");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const n = x => Number(x).toLocaleString("en-US");

function statsPage(works, { years = ["All Years", "2025", "2026"], current = "2026", flat = true, userSubs = 12 } = {}) {
  const yrs = years.map(y => y === current ? `<li><span class="current">${y}</span></li>` : `<li><a href="/users/me/stats?year=${encodeURIComponent(y)}">${y}</a></li>`).join("\n");
  const tot = k => works.reduce((s, w) => s + (w[k] || 0), 0);
  const totals = [["user subscriptions", "User Subscriptions:", userSubs], ["kudos", "Kudos:", tot("k")], ["comment thread count", "Comment Threads:", tot("cm")],
    ["bookmarks", "Bookmarks:", tot("b")], ["subscriptions", "Subscriptions:", tot("sub")], ["words", "Word Count:", tot("w")]]
    .map(([c, l, v]) => `      <dt class="${c}">${l}</dt>\n      <dd class="${c}">${n(v)}</dd>`).join("\n");
  const row = w => `          <li>
            <dl>
              <dt>
                <a href="/works/${w.id}">${esc(w.t)}</a>
                ${flat ? `<span class="fandom">(${esc(w.f.join(", "))})</span>` : ""}
                <span class="words">(${n(w.w)} words)</span>
              </dt>
              <dd>
                <dl class="stats">
                  ${w.sub ? `<dt class="subscriptions">Subscriptions:</dt>\n                    <dd class="subscriptions">${n(w.sub)}</dd>` : ""}
                  <dt class="hits">Hits:</dt>
                  <dd class="hits">${n(w.h)}</dd>
                  <dt class="kudos">Kudos:</dt>
                  <dd class="kudos">${n(w.k)}</dd>
                  <dt class="comments">Comment Threads:</dt>
                  <dd class="comments">${n(w.cm)}</dd>
                  <dt class="bookmarks">Bookmarks:</dt>
                  <dd class="bookmarks">${n(w.b)}</dd>
                </dl>
              </dd>
            </dl>
          </li>`;
  const groups = flat ? [["All Fandoms", works]] : Array.from(new Set(works.flatMap(w => w.f))).sort().map(f => [f, works.filter(w => w.f.includes(f))]);
  const list = groups.map(([f, ws]) => `    <li class="fandom listbox group">
      <h5 class="heading">
        ${esc(f)}
      </h5>
      <ul class="index group">
${ws.map(row).join("\n")}
      </ul>
    </li>`).join("\n");
  return `<!DOCTYPE html><html><body><div id="header"><ul class="primary navigation actions"><li id="greeting"><a href="/users/me">Hi, me!</a></li></ul></div>
<div id="main" class="stats-index dashboard region">
<h2 class="heading">Statistics</h2>
<h3 class="landmark heading">Navigation and Sorting</h3>
<ul class="navigation actions" role="navigation"><li><span class="current">Statistics</span></li><li><a href="/users/me/works/show_multiple">Edit Works</a></li></ul>
<ol class="year actions">
${yrs}
</ol>
<h3 class="heading">Totals</h3>
<div class="wrapper">
  <dl class="statistics meta group" role="complementary">
${totals}
    <dt class="hits">Hits:</dt>
    <dd class="hits">${n(tot("h"))}</dd>
  </dl>
</div>
<h3 class="landmark heading">Listing Statistics</h3>
<ul class="statistics index group">
${list}
</ul>
</div></body></html>`;
}

function noStatsPage() {
  return `<!DOCTYPE html><html><body><div id="header"><ul class="primary navigation actions"><li id="greeting"><a href="/users/me">Hi, me!</a></li></ul></div>
<div id="main"><h2 class="heading">Statistics</h2><p>You currently have no works posted to the Archive. If you add some, you'll find information on this page.</p></div></body></html>`;
}

// /users/NAME/works: the same work blurb as History, without the "Last visited" box
function worksPage(works, { pageNo = 1, last = 1 } = {}) {
  const pag = last > 1 ? `<ol class="pagination actions pagy" role="navigation"><li class="next">${pageNo < last ? `<a rel="next" href="?page=${pageNo + 1}">Next →</a>` : `<span class="disabled">Next →</span>`}</li></ol>` : "";
  const items = works.map(w => blurb({ ...w, lv: "", v: 1 }).replace("reading work blurb", "work blurb").replace(/<div class="user module group">[\s\S]*?<\/div>\s*<\/li>$/, "</li>")
    .replace(/<p class="datetime">[^<]*<\/p>/, `<p class="datetime">${w.upd || "25 Nov 2026"}</p>`));
  return `<!DOCTYPE html><html><body><div id="main"><h2 class="heading">Works by me</h2>${pag}<ol class="work index group">
${items.join("\n")}
</ol>${pag}</div></body></html>`;
}

const WSAMPLE = [
  { id: 201, t: "Lanterns Over the Lake", f: ["Hades (Video Game)"], w: 52000, h: 18400, k: 1900, cm: 310, b: 420, sub: 260 },
  { id: 202, t: "A Small Kindness", f: ["Hades (Video Game)", "Greek and Roman Mythology"], w: 3100, h: 2200, k: 410, cm: 35, b: 40, sub: 0 },
  { id: 203, t: "Yuletide Treat <3", f: ["Good Omens (TV)"], w: 1200, h: 90, k: 30, cm: 4, b: 2, sub: 0 }
];
module.exports = { statsPage, noStatsPage, worksPage, WSAMPLE };
