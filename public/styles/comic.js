/* Comic: every card is a page of a full-colour comic book printed on newsprint. White gutters and thick black panel
   borders (some gutters slanted), flat process colours (cyan, magenta, yellow, black) with Ben-Day dot fields, speed
   lines, jagged bursts for the big numbers, oval speech balloons with tails, yellow caption boxes for the narration,
   sound-effect lettering on the cover, a strip of tiny panels for the progress and "TO BE CONTINUED…" at the foot.
   Generic comic conventions only: no hero, character, publisher logo or any real book's cover layout. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const DISP = "'Big Shoulders Display', 'Bricolage Grotesque', system-ui, sans-serif";
  const LET = "'Bricolage Grotesque', system-ui, sans-serif";
  const BK = "#16141c", WH = "#ffffff", NEWS = "#fbf6e7", CY = "#1fb5ea", MG = "#e8178a", YE = "#ffe53d", OFF = "#ece5cf";
  const X0 = 40, X1 = 1040, Y0 = 206, Y1 = 1772, G = 18, G2 = 9, TB = 488; // the page's panel area, gutter, foot of a title panel
  const TAU = Math.PI * 2;
  // Big Shoulders is a Latin subset: only fixed English and digits go in it. User data is always in Bricolage.
  const D = s => `800 ${Math.round(s)}px ${DISP}`, L = (s, wt) => `${wt || 800} ${Math.round(s)}px ${LET}`;
  // the slot each card's own code returns (hooks run before a card returns its colour, so they look it up here)
  const BG = { cover: "mint", wcover: "mint", numbers: "violet", wwords: "violet", fandoms: "sun", wfandoms: "sun", ships: "coral", wships: "coral",
    characters: "mint", wchars: "mint", tags: "lilac", ratings: "ink", reread: "violet", longhaul: "sun", months: "paper", type: "coral",
    summary: "lilac", wsummary: "lilac", wreach: "sun", wtop: "violet", wloved: "coral" };
  // cards that draw their own panel grid (the frame leaves the page bare) and cards drawn in one big panel; the rest get a title panel over a content panel
  const PAGE = { cover: 1, wcover: 1, numbers: 1, wwords: 1, ratings: 1, months: 1, type: 1, reread: 1, longhaul: 1, wtop: 1, wloved: 1 };
  const SINGLE = { summary: 1, wsummary: 1 };
  const DOT = { paper: "#bfe6f5", sun: "#ffbf1f", coral: "#ff4aa3", mint: "#1aa6dc", lilac: "#9fd9f1", ink: "#2e2b40", violet: "#3553b8" };
  const shortF = f => (typeof FW !== "undefined" && FW.shortFandom ? FW.shortFandom(f) : f);

  // ── Ben-Day dots: one small tile canvas, made once, redrawn in the colour asked for; the pattern keeps its own copy ──
  let TILE = null; const TP = 26;
  function dots(ctx, col, r) {
    if (!TILE) { TILE = document.createElement("canvas"); TILE.width = TILE.height = TP; }
    const g = TILE.getContext("2d"), rr = Math.min(r || 5, TP / 4 - 0.3);
    g.clearRect(0, 0, TP, TP); g.fillStyle = col; g.beginPath();
    [[TP / 4, TP / 4], [TP * 3 / 4, TP * 3 / 4]].forEach(([x, y]) => { g.moveTo(x + rr, y); g.arc(x, y, rr, 0, TAU); });
    g.fill();
    return ctx.createPattern(TILE, "repeat");
  }

  // ── panels ──
  function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  // a panel: flat colour, Ben-Day dots and any art clipped inside it, then the thick black border
  function pane(ctx, pts, fill, o) {
    o = o || {};
    ctx.save(); poly(ctx, pts); ctx.fillStyle = fill; ctx.fill();
    if (o.dot || o.art) {
      ctx.save(); poly(ctx, pts); ctx.clip(); const [a, b, c, d] = bbox(pts);
      if (o.dot) { ctx.fillStyle = dots(ctx, o.dot, o.r); ctx.fillRect(a, b, c - a, d - b); }
      if (o.art) o.art(a, b, c, d);
      ctx.restore();
    }
    poly(ctx, pts); ctx.lineJoin = "miter"; ctx.lineWidth = o.bw || 7; ctx.strokeStyle = BK; ctx.stroke(); ctx.restore();
  }
  // the usable inside of a four-cornered panel (corners in order: top left, top right, bottom right, bottom left)
  const inner = (q, p) => ({ l: Math.max(q[0][0], q[3][0]) + p, r: Math.min(q[1][0], q[2][0]) - p, t: Math.max(q[0][1], q[1][1]) + p, b: Math.min(q[2][1], q[3][1]) - p });
  function inter(a, b, c, d) { const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]); const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den; return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; }
  function inset(pts, d) {
    const n = pts.length; let ar = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; });
    const s = ar > 0 ? 1 : -1;
    const ls = pts.map((p, i) => { const q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * s * d, ny = dx / l * s * d; return [[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny]]; });
    return ls.map((l, i) => { const m = ls[(i + n - 1) % n]; return inter(m[0], m[1], l[0], l[1]); });
  }
  // cut a block of the page into panels with gutters on slanted lines. rows: [yAtLeft, yAtRight] for each cut, the block's
  // top and bottom included; cols[t]: [xAtTop, xAtBottom] for each cut inside row t. Returns rows of panels.
  function cut(rows, cols) {
    rows = rows.map((r, i) => i === 0 ? [r[0] - G2, r[1] - G2] : i === rows.length - 1 ? [r[0] + G2, r[1] + G2] : r);
    const out = [];
    for (let t = 0; t < rows.length - 1; t++) {
      const top = [[X0 - G2, rows[t][0]], [X1 + G2, rows[t][1]]], bot = [[X0 - G2, rows[t + 1][0]], [X1 + G2, rows[t + 1][1]]];
      const yt = (rows[t][0] + rows[t][1]) / 2, yb = (rows[t + 1][0] + rows[t + 1][1]) / 2;
      const vs = [[X0 - G2, X0 - G2]].concat(cols[t] || [], [[X1 + G2, X1 + G2]]).map(([a, b]) => [[a, yt], [b, yb]]);
      const row = [];
      for (let j = 0; j < vs.length - 1; j++) row.push(inset([inter(vs[j][0], vs[j][1], top[0], top[1]), inter(vs[j + 1][0], vs[j + 1][1], top[0], top[1]), inter(vs[j + 1][0], vs[j + 1][1], bot[0], bot[1]), inter(vs[j][0], vs[j][1], bot[0], bot[1])], G2));
      out.push(row);
    }
    return out;
  }

  // ── comic devices ──
  // speed lines: wedges from near a focus out past the panel, all in one path
  function speed(ctx, cx, cy, n, col, r0, seed, alpha) {
    const r = K.rng("speed" + seed); ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i + r() * 0.7) / n * TAU, w = (0.2 + r() * 0.5) * Math.PI / n, q = r0 * (0.85 + r() * 0.6);
      ctx.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); ctx.lineTo(cx + Math.cos(a - w) * 2400, cy + Math.sin(a - w) * 2400); ctx.lineTo(cx + Math.cos(a + w) * 2400, cy + Math.sin(a + w) * 2400); ctx.closePath();
    }
    ctx.fill(); ctx.restore();
  }
  function burstPts(cx, cy, rx, ry, n, seed, dip, rot) {
    const r = K.rng("burst" + seed), pts = [];
    for (let i = 0; i < 2 * n; i++) {
      const a = (rot || 0) + i / (2 * n) * TAU + (r() - 0.5) * 0.5 / n, k = i % 2 ? 1 - dip + (r() - 0.5) * dip * 0.4 : 1 + (r() - 0.5) * 0.14;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return pts;
  }
  // a jagged explosion burst, with a second one knocked out behind it as a shadow
  function burst(ctx, cx, cy, rx, ry, o) {
    o = o || {}; const pts = burstPts(cx, cy, rx, ry, o.n || 16, o.seed || "b", o.dip || 0.27, o.rot);
    ctx.save(); ctx.lineJoin = "miter"; ctx.miterLimit = 8;
    if (o.shadow) { ctx.save(); ctx.translate(o.sx || 16, o.sy || 16); poly(ctx, pts); ctx.fillStyle = o.shadow; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = BK; ctx.stroke(); ctx.restore(); }
    poly(ctx, pts); ctx.fillStyle = o.fill || YE; ctx.fill(); ctx.lineWidth = o.bw || 7; ctx.strokeStyle = BK; ctx.stroke(); ctx.restore();
  }
  // an oval speech balloon with its tail pointing at (tx, ty)
  function balloon(ctx, cx, cy, rx, ry, tx, ty, o) {
    o = o || {}; const a = Math.atan2((ty - cy) / ry, (tx - cx) / rx), g = o.gap || 0.16;
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, a + g, a - g + TAU); ctx.lineTo(tx, ty); ctx.closePath();
    ctx.fillStyle = o.fill || WH; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = o.bw || 6; ctx.strokeStyle = BK; ctx.stroke(); ctx.restore();
  }
  function capBox(ctx, x, y, w, h, fill) { ctx.save(); ctx.fillStyle = fill || YE; ctx.fillRect(x, y, w, h); ctx.lineWidth = 5; ctx.strokeStyle = BK; ctx.strokeRect(x, y, w, h); ctx.restore(); }
  // a caption box: narration in capitals (o.keep keeps the case, for user data). x/y is the top left unless o.right / o.bottom
  function caption(ctx, str, x, y, o) {
    o = o || {}; const pad = o.pad || 16, maxW = o.maxW || 620, txt = o.keep ? str : str.toUpperCase(), n = o.lines || 3;
    let s = o.size || 36; ctx.font = L(s, o.wt);
    // too big: more lines than allowed, or a single word (a long username) wider than the box
    const over = () => K.lines(ctx, txt, maxW - 2 * pad, 9).length > n || txt.split(/\s+/).some(wd => ctx.measureText(wd).width > maxW - 2 * pad);
    if (o.fit) while (over() && s > (o.min || 20)) { s -= 2; ctx.font = L(s, o.wt); }
    const ls = K.lines(ctx, txt, maxW - 2 * pad, n), lh = Math.round(s * 1.2);
    const tw = Math.max(0, ...ls.map(l => ctx.measureText(l).width)), w = Math.min(maxW, tw + 2 * pad), h = 2 * pad + s + (ls.length - 1) * lh;
    const bx = o.right ? x - w : x, by = o.bottom ? y - h : y;
    ctx.save();
    if (o.rot) { ctx.translate(bx + w / 2, by + h / 2); ctx.rotate(o.rot); ctx.translate(-(bx + w / 2), -(by + h / 2)); }
    capBox(ctx, bx, by, w, h, o.bg || YE);
    ctx.fillStyle = o.col || BK; ctx.textAlign = "left"; ls.forEach((l, i) => ctx.fillText(l, bx + pad, by + pad + s * 0.84 + i * lh, maxW - 2 * pad));
    ctx.restore(); return { x: bx, y: by, w, h };
  }
  // display lettering: leaning, with an optional black outline and a solid 3D drop in a second colour
  function letter(ctx, str, x, y, size, o) {
    o = o || {}; const fam = o.font || D, sk = o.skew == null ? -0.1 : o.skew, dep = o.depth || 0; let s = size;
    ctx.font = fam(s);
    const wOf = () => ctx.measureText(str).width + dep * 0.8 + Math.abs(sk) * s * 0.75 + (o.ow || 0) * 2;
    if (o.maxW) while (wOf() > o.maxW && s > (o.min || 24)) { s -= 2; ctx.font = fam(s); }
    const w = ctx.measureText(str).width + dep * 0.8, x0 = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
    ctx.save(); ctx.translate(x0, y); ctx.transform(1, 0, sk, 1, 0, 0); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
    const st = []; for (let i = dep; i > 0; i -= 2) st.push(i);
    if (o.ow) { ctx.strokeStyle = BK; ctx.lineWidth = o.ow * 2; st.forEach(i => ctx.strokeText(str, i * 0.8, i)); ctx.strokeText(str, 0, 0); }
    if (dep) { ctx.fillStyle = o.ext || MG; st.forEach(i => ctx.fillText(str, i * 0.8, i)); }
    if (o.ow && dep) { ctx.strokeStyle = BK; ctx.lineWidth = Math.max(2, o.ow * 0.7); ctx.strokeText(str, 0, 0); }
    ctx.fillStyle = o.fill || BK; ctx.fillText(str, 0, 0);
    ctx.restore(); return { w, s };
  }
  // a big number; "≈ 106.3" and "< 1" get their sign smaller, in the text face (the display face has no ≈)
  function bigNum(ctx, str, x, y, size, maxW, o) {
    const m = /^([≈<]) (.*)$/.exec(str), sign = m ? m[1] : "", num = m ? m[2] : str; let s = size;
    const sw = sz => { if (!sign) return 0; ctx.font = L(sz * 0.6); return ctx.measureText(sign).width + sz * 0.12; };
    for (;;) { const a = sw(s); ctx.font = D(s); if (ctx.measureText(num).width + a + s * 0.1 + (o.depth || 0) <= maxW || s <= 48) break; s -= 4; }
    let cx = x;
    if (sign) { cx += letter(ctx, sign, cx, y - s * 0.1, s * 0.6, Object.assign({}, o, { font: L, depth: 0 })).w + s * 0.12; }
    letter(ctx, num, cx, y, s, o);
    return s;
  }
  // sound-effect lettering: each letter bigger than the last, on a slight arc, outlined, with a 3D drop
  function sfx(ctx, str, x, y, s0, s1, maxW, o) {
    const ch = [...str], n = ch.length; let k = 1, ws, total;
    const size = i => (s0 + (s1 - s0) * i / Math.max(1, n - 1)) * k;
    for (;;) { ws = ch.map((c, i) => { ctx.font = D(size(i)); return ctx.measureText(c).width; }); total = ws.reduce((a, b) => a + b, 0) + (n - 1) * 6 * k + 30; if (total <= maxW || k < 0.4) break; k *= 0.94; }
    let cx = x - total / 2; const pos = ch.map((c, i) => { const p = [cx, y - Math.sin(i / Math.max(1, n - 1) * Math.PI) * 26 * k, (i - (n - 1) / 2) * 0.035]; cx += ws[i] + 6 * k; return p; });
    const dep = Math.round(16 * k), each = (fn) => ch.forEach((c, i) => { const [px, py, rot] = pos[i]; ctx.save(); ctx.translate(px, py); ctx.rotate(rot - 0.05); ctx.transform(1, 0, -0.14, 1, 0, 0); ctx.font = D(size(i)); fn(c); ctx.restore(); });
    ctx.save(); ctx.lineJoin = "round";
    each(c => { ctx.strokeStyle = BK; ctx.lineWidth = 16 * k; for (let d = dep; d >= 0; d -= 2) ctx.strokeText(c, d * 0.8, d); });
    each(c => { ctx.fillStyle = o.ext; for (let d = dep; d > 0; d -= 2) ctx.fillText(c, d * 0.8, d); });
    each(c => { ctx.strokeStyle = BK; ctx.lineWidth = 5 * k; ctx.strokeText(c, 0, 0); ctx.fillStyle = o.fill; ctx.fillText(c, 0, 0); });
    ctx.restore();
  }

  // a card title: big leaning capitals with a 3D drop; at most two lines (one when asked)
  function title(ctx, str, y, one, o) {
    const up = str.toUpperCase(), max = one ? 1 : 2, mw = W - 2 * M - 20; let s = 116, ls;
    for (;;) { ctx.font = D(s); ls = K.lines(ctx, up, mw, 9); if ((ls.length <= max && ls.every(l => ctx.measureText(l).width <= mw)) || s <= 56) break; s -= 4; }
    ls = K.lines(ctx, up, mw, max); const lh = Math.round(s * 0.96);
    ls.forEach((l, i) => letter(ctx, l, M, y + i * lh, s, { fill: o.fill, ext: o.ext, depth: Math.round(s / 13), ow: o.ow || 0, maxW: mw + 20, min: 40 }));
    return y + ls.length * lh;
  }
  function heading(ctx, str, y, k, one) {
    const keep = ctx.fillStyle, slot = BG[k && k.id], d = slot ? slot === "ink" || slot === "violet" : keep === C.paper;
    const out = title(ctx, str, y, one, d ? { fill: YE, ext: MG, ow: 3 } : { fill: BK, ext: slot === "coral" ? YE : slot === "paper" ? CY : MG });
    ctx.fillStyle = keep; return out;
  }

  // the card's headline in a caption box at the top of the page: one line if it fits at a readable size, else two
  function headline(ctx, str) {
    const mw = X1 - X0 - 44; let s = 38, ls;
    const wide = () => str.split(" ").some(w => ctx.measureText(w).width > mw);
    for (;;) { ctx.font = L(s); ls = K.lines(ctx, str, mw, 9); if ((ls.length === 1 && !wide()) || s <= 30) break; s -= 2; }
    if (ls.length > 1 || wide()) for (;;) { ctx.font = L(s); ls = K.lines(ctx, str, mw, 9); if ((ls.length <= 2 && !wide()) || s <= 18) break; s -= 2; }
    ls = K.lines(ctx, str, mw, 2); const lh = Math.round(s * 1.2), tw = Math.max(...ls.map(l => ctx.measureText(l).width));
    const h = 28 + s + (ls.length - 1) * lh; capBox(ctx, X0, 66, Math.min(X1 - X0, tw + 44), h, YE);
    ctx.fillStyle = BK; ls.forEach((l, i) => ctx.fillText(l, X0 + 22, 66 + 14 + s * 0.84 + i * lh, mw));
  }
  const noteText = st => String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.");
  // small print in a full-width yellow box at the foot of the page
  function footnote(ctx, str, top) {
    capBox(ctx, X0, top, X1 - X0, Y1 - top, YE);
    ctx.fillStyle = BK; ctx.font = L(29, 600); const ls = K.lines(ctx, str, X1 - X0 - 56, 3), lh = 38;
    const y0 = top + (Y1 - top) / 2 - (ls.length - 1) * lh / 2 + 10; ls.forEach((l, i) => ctx.fillText(l, X0 + 28, y0 + i * lh));
  }

  // ── cards ──
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer";
    pane(ctx, rect(X0, Y0, X1 - X0, Y1 - Y0), CY, { dot: "#0c9ed6", r: 5, art: () => speed(ctx, 540, 640, 46, WH, 330, "cover", 0.6) });
    // whose issue: user data, kept in its own case and shrunk to fit one line
    caption(ctx, o.user ? `${o.user}'s` : "Your", X0 + 40, Y0 + 44, { keep: true, size: 60, fit: true, lines: 1, maxW: 880, min: 24, rot: -0.025 });
    const yr = st.year === "all" ? "EVER" : String(st.year);
    letter(ctx, yr, 540, 780, 440, { fill: YE, ow: 10, ext: MG, depth: 24, align: "center", maxW: 900, min: 200, skew: -0.08 });
    letter(ctx, "ON AO3,", 540, 920, 96, { fill: WH, ow: 5, ext: BK, depth: 6, align: "center" });
    sfx(ctx, writer ? "WRITTEN!" : "WRAPPED!", 540, 1130, 150, 236, 900, { fill: MG, ext: YE });
    // the totals, said by someone just out of the panel
    const line = (writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`).toUpperCase();
    ctx.font = L(42); const ls = K.lines(ctx, line, 620, 4), lh = 52, tw = Math.max(...ls.map(l => ctx.measureText(l).width));
    const rx = tw / 2 / 0.78 + 18, ry = ls.length * lh / 2 / 0.64 + 14, cy = 1270 + ry;
    balloon(ctx, 566, cy, rx, ry, 150, Math.min(1745, cy + ry + 150));
    ctx.fillStyle = BK; ctx.textAlign = "center"; ls.forEach((l, i) => ctx.fillText(l, 566, cy - (ls.length - 1) * lh / 2 + 15 + i * lh)); ctx.textAlign = "left";
    caption(ctx, `${k.total}-page special`, X1 - 30, Y1 - 30, { size: 30, right: true, bottom: true, bg: WH, rot: 0.04 });
    return C.mint;
  }

  // the numbers page: the big total in a burst, then four panels
  function numbersPage(ctx, st, k, lead, big, after, rows, note) {
    pane(ctx, rect(X0, Y0, X1 - X0, 862 - Y0), C.violet, { dot: DOT.violet, r: 4, art: () => speed(ctx, 560, 560, 54, WH, 250, k.id, 0.32) });
    caption(ctx, lead, X0 + 30, Y0 + 30, { size: 46 });
    burst(ctx, 560, 586, 440, 246, { n: 18, seed: k.id, fill: YE, shadow: MG });
    letter(ctx, big, 556, 650, 250, { fill: MG, ow: 6, ext: BK, depth: 12, align: "center", maxW: 560, min: 90 });
    letter(ctx, after.toUpperCase(), 552, 728, 58, { fill: BK, align: "center", maxW: 560, min: 30 });
    const g = cut([[880, 880], [1230, 1210], [1560, 1560]], [[[574, 548]], [[548, 522]]]);
    const FILL = [C.coral, C.mint, C.sun, WH], DOTS = [DOT.coral, DOT.mint, DOT.sun, DOT.paper];
    [g[0][0], g[0][1], g[1][0], g[1][1]].forEach((q, i) => {
      const [num, lab] = rows[i], ii = inner(q, 24);
      pane(ctx, q, FILL[i], { dot: DOTS[i], r: 3.6 });
      caption(ctx, lab, ii.l, ii.b, { size: 30, bottom: true, bg: FILL[i] === WH ? YE : WH, maxW: ii.r - ii.l, lines: 2 });
      bigNum(ctx, num, ii.l + 4, ii.t + 124, 140, ii.r - ii.l - 8, { fill: BK, ext: FILL[i] === WH ? CY : WH, depth: 7 });
    });
    footnote(ctx, note, 1578);
    return C.violet;
  }
  function numbers(ctx, st, o, k) {
    const rows = [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]];
    return numbersPage(ctx, st, k, K.lx("You opened…"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const rows = [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
      [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]];
    return numbersPage(ctx, st, k, "You wrote…", K.fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // ratings: five tiers down the page, each as tall as its share (with a floor), in the AO3 rating colours
  function ratings(ctx, st, o, k) {
    const base = st.kind === "writer" ? st.matched : st.works, rs = st.ratings.slice(0, 5), tot = rs.reduce((a, x) => a + x.n, 0), unit = st.kind === "writer" ? "work" : "fic";
    pane(ctx, rect(X0, Y0, X1 - X0, TB - Y0), C.ink, { dot: DOT.ink });
    title(ctx, "How spicy was your year?", 330, false, { fill: YE, ext: MG, ow: 3 });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    const top = TB + G, bot = cats ? 1584 : Y1, n = rs.length, minH = 132, avail = bot - top - (n - 1) * G;
    const hs = rs.map(x => minH + (avail - n * minH) * (tot ? x.n / tot : 1 / n));
    const rows = [[top, top]]; let y = top;
    hs.forEach((h, i) => { y += h; if (i < n - 1) { const s = i % 2 ? 12 : -12; rows.push([y + G / 2 + s, y + G / 2 - s]); y += G; } });
    rows.push([bot, bot]);
    const big = rs.reduce((a, x, i) => x.n > rs[a].n ? i : a, 0);
    cut(rows, []).forEach(([q], i) => {
      const x = rs[i], col = K.RCOL[x.name] || C.NR, ii = inner(q, 14), cy = (ii.t + ii.b) / 2, pct = base ? Math.round(x.n / base * 100) : 0;
      pane(ctx, q, col, { dot: K.mix(col, WH, 0.4), r: 4.5 });
      const ps = Math.min(170, (ii.b - ii.t) * 0.95), hero = i === big && x.n && ii.b - ii.t > 190, px = ii.r - (hero ? 70 : 10);
      if (hero) { ctx.font = D(ps); const tw = ctx.measureText(`${pct}%`).width, bcx = px - tw / 2;
        ctx.save(); poly(ctx, q); ctx.clip(); burst(ctx, bcx, cy, tw / 2 + 90, Math.min(170, (ii.b - ii.t) / 2 + 30), { n: 14, seed: "rt", fill: WH }); ctx.restore(); }
      letter(ctx, `${pct}%`, px, cy + ps * 0.36, ps, { fill: BK, ext: hero ? YE : WH, depth: 6, align: "right", maxW: 360, min: 60 });
      const cb = caption(ctx, K.RSHORT[x.name] || x.name, ii.l + 8, cy - 30, { size: 34, bg: WH, lines: 1 });
      ctx.fillStyle = BK; ctx.font = L(34); ctx.fillText(`${K.fmt(x.n)} ${unit}${x.n === 1 ? "" : "s"}`, cb.x + cb.w + 22, cy + 13, 300);
    });
    if (cats) {
      capBox(ctx, X0, 1602, X1 - X0, Y1 - 1602, YE);
      ctx.fillStyle = BK; ctx.font = L(26); ctx.fillText("CATEGORIES", X0 + 28, 1646);
      ctx.font = L(40); K.text(ctx, cats, X0 + 28, 1702, X1 - X0 - 56, 50, 2);
    }
    return C.ink;
  }

  // the reading year: the busiest month as a splash panel, then the twelve months in three tiers of slanted panels,
  // each panel as wide as its count allows within its tier
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), max = Math.max(0, ...ms), b = max ? ms.indexOf(max) : -1;
    pane(ctx, rect(X0, Y0, X1 - X0, 398 - Y0), C.paper, { dot: DOT.paper });
    title(ctx, "Your reading year", 338, true, { fill: BK, ext: CY });
    const S0 = 416, S1 = 932, bx = 726, by = 690;
    pane(ctx, rect(X0, S0, X1 - X0, S1 - S0), YE, { dot: "#ffc21f", r: 4.5, art: () => speed(ctx, bx, by, 46, WH, 210, "months", 0.85) });
    burst(ctx, bx, by, 276, 208, { n: 16, seed: "mb", fill: MG, shadow: BK, sx: 12, sy: 12 });
    letter(ctx, K.fmt(max), bx - 6, by + 48, 200, { fill: YE, ow: 6, ext: BK, depth: 10, align: "center", maxW: 380, min: 80 });
    letter(ctx, max === 1 ? "FIC" : "FICS", bx, by + 116, 58, { fill: WH, ow: 4, align: "center" });
    caption(ctx, b >= 0 ? `Meanwhile, in ${K.MONTHS_LONG[b]}…` : "A quiet year…", X0 + 28, S0 + 28, { size: 40, bg: WH, maxW: 470, lines: 2 });
    caption(ctx, b >= 0 ? "Your biggest month" : K.lx("Nothing opened"), X0 + 28, S1 - 28, { size: 34, bg: WH, bottom: true, maxW: 400 });
    // three tiers of four; inside a tier the widths follow the counts, with a floor so every month keeps a readable panel
    const T0 = 950, T1 = 1592, th = (T1 - T0 - 2 * G) / 3, rows = [[T0, T0]];
    for (let t = 1; t < 3; t++) { const yc = T0 + t * th + (t - 0.5) * G, s = t % 2 ? 10 : -10; rows.push([yc + s, yc - s]); }
    rows.push([T1, T1]);
    const cols = [0, 1, 2].map(t => {
      const n4 = ms.slice(t * 4, t * 4 + 4), sum = n4.reduce((a, c) => a + c, 0), minW = 168, extra = (X1 - X0) - 3 * G - 4 * minW;
      const ws = n4.map(c => minW + extra * (sum ? (c + sum * 0.04) / (sum * 1.16) : 0.25));
      let x = X0; return ws.slice(0, 3).map((w, j) => { x += w + (j ? G : 0); const s = (t + j) % 2 ? 16 : -16; return [x + G / 2 + s, x + G / 2 - s]; });
    });
    const FILL = [C.mint, C.sun, C.coral, WH], DOTS = [DOT.mint, DOT.sun, DOT.coral, DOT.paper];
    cut(rows, cols).forEach((row, t) => row.forEach((q, j) => {
      const i = t * 4 + j, n = ms[i], busy = i === b, fill = busy ? MG : n ? FILL[i % 4] : OFF, ii = inner(q, 16);
      pane(ctx, q, fill, n ? { dot: busy ? "#c70f74" : DOTS[i % 4], r: 3.6 } : {});
      caption(ctx, K.MONTHS[i], ii.l, ii.t, { size: 28, pad: 10, bg: busy ? YE : fill === C.sun ? WH : YE });
      const sz = Math.min(116, ii.b - ii.t - 46);
      letter(ctx, K.fmt(n), ii.r - 2, ii.b - 4, sz, busy ? { fill: WH, ow: 4, ext: BK, depth: 6, align: "right", maxW: ii.r - ii.l, min: 40 } : { fill: BK, ext: n ? WH : OFF, depth: n ? 5 : 0, align: "right", maxW: ii.r - ii.l, min: 40 });
    }));
    footnote(ctx, noteText(st), 1610);
    return C.paper;
  }

  // tags: a crowd of speech balloons, the most used one shouting
  function tags(ctx, st, o, k) {
    ctx.fillStyle = C.ink; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.fillStyle = C.ink; ctx.font = L(38, 600); ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 420, W - 2 * M);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1);
    const items = list.map((t, i) => {
      let size = Math.round(34 + 30 * Math.sqrt(t.n / max)); const wt = i < 3 ? 800 : 600; ctx.font = L(size, wt);
      // the shout balloon's spikes reach further out, so its label gets less room: smaller type first, then cut
      const shout = i === 0, room = shout ? 560 : 680;
      let lab = t.name.length > 34 ? t.name.slice(0, 33) + "…" : t.name;
      if (shout) while (ctx.measureText(lab).width > room && size > 44) { size -= 2; ctx.font = L(size, wt); }
      while (ctx.measureText(lab).width > room && lab.length > 4) lab = lab.slice(0, -2) + "…";
      const tw = ctx.measureText(lab).width;
      return { lab, size, wt, shout, rx: tw / 2 / (shout ? 0.7 : 0.8) + 16, ry: size * 0.42 / (shout ? 0.5 : 0.6) + 14 };
    });
    const L0 = X0 + 28, R0 = X1 - 28, gap = 20; let y = 530, i = 0;
    while (i < items.length) {
      const row = []; let w = 0;
      while (i < items.length && (!row.length || w + gap + 2 * items[i].rx <= R0 - L0)) { w += (row.length ? gap : 0) + 2 * items[i].rx; row.push(items[i++]); }
      const rh = Math.max(...row.map(it => 2 * it.ry));
      if (y + rh + 30 > 1748) break;
      let x = L0 + (R0 - L0 - w) / 2;
      row.forEach((it, j) => {
        const cx = x + it.rx, cy = y + rh / 2;
        if (it.shout) { const pts = burstPts(cx, cy, it.rx + 10, it.ry + 10, 20, "shout", 0.16); ctx.save(); poly(ctx, pts); ctx.fillStyle = YE; ctx.fill(); ctx.lineJoin = "miter"; ctx.lineWidth = 6; ctx.strokeStyle = BK; ctx.stroke(); ctx.restore(); }
        else balloon(ctx, cx, cy, it.rx, it.ry, cx + ((i + j) % 2 ? 1 : -1) * it.rx * 0.42, cy + it.ry + 28, { bw: 5 });
        ctx.fillStyle = BK; ctx.font = L(it.size, it.wt); ctx.textAlign = "center"; ctx.fillText(it.lab, cx, cy + it.size * 0.34); ctx.textAlign = "left";
        x += 2 * it.rx + gap;
      });
      y += rh + 42;
    }
    return C.lilac;
  }

  // reader / writer type: a hero-introduction splash, then the type's line in a speech balloon
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, "").toUpperCase(), hb = 1110;
    pane(ctx, rect(X0, Y0, X1 - X0, hb - Y0), C.coral, { dot: DOT.coral, r: 4, art: () => speed(ctx, 540, 700, 52, WH, 250, "type", 0.75) });
    caption(ctx, st.kind === "writer" ? "Introducing your writer type…" : "Introducing your reader type…", X0 + 30, Y0 + 30, { size: 40, maxW: 900 });
    let s = 210, ls;
    for (;;) { ctx.font = D(s); ls = K.lines(ctx, name, 840, 9); if ((ls.length <= 3 && ls.every(l => ctx.measureText(l).width <= 840)) || s <= 80) break; s -= 8; }
    ls = K.lines(ctx, name, 840, 3); const lh = s * 0.94, y0 = 720 - (ls.length - 1) * lh / 2 + s * 0.36;
    letter(ctx, "THE", 540, y0 - s * 0.76 - 22, 86, { fill: WH, ow: 4, align: "center" });
    ls.forEach((l, i) => letter(ctx, l, 540, y0 + i * lh, s, { fill: YE, ow: 7, ext: BK, depth: 16, align: "center", maxW: 940, min: 60 }));
    const top = hb + G;
    pane(ctx, rect(X0, top, X1 - X0, Y1 - top), C.mint, { dot: DOT.mint, r: 4 });
    const tr = t.traits.slice(0, 4);
    // traits: on one row after "With a side of:" when they fit, else the traits get their own row underneath
    ctx.font = L(30); const capW = ctx.measureText("WITH A SIDE OF:").width + 32, trW = tr.map(tt => ctx.measureText(tt.toUpperCase()).width + 32);
    const oneRow = capW + 16 + trW.reduce((a, b) => a + b + 14, 0) <= X1 - X0 - 52, trTop = tr.length ? (oneRow ? 1690 : 1610) : Y1;
    let bs = 50; ctx.font = L(bs); while (K.lines(ctx, t.line, 700, 9).length > (tr.length ? 4 : 5) && bs > 34) { bs -= 2; ctx.font = L(bs); }
    const bl = K.lines(ctx, t.line, 700, tr.length ? 4 : 5), blh = Math.round(bs * 1.24), tw = Math.max(...bl.map(l => ctx.measureText(l).width));
    const rx = Math.min(470, tw / 2 / 0.78 + 18), ry = bl.length * blh / 2 / 0.64 + 12, room = trTop - 30 - top, cy = top + Math.max(ry + 30, room / 2 + 10);
    balloon(ctx, 540, cy, rx, ry, 330, hb - 50);
    ctx.fillStyle = BK; ctx.textAlign = "center"; bl.forEach((l, i) => ctx.fillText(l, 540, cy - (bl.length - 1) * blh / 2 + bs * 0.35 + i * blh)); ctx.textAlign = "left";
    if (tr.length) {
      const c = caption(ctx, "With a side of:", X0 + 26, oneRow ? Y1 - 26 : Y1 - 26 - 74, { size: 30, bottom: true, bg: WH });
      let x = oneRow ? c.x + c.w + 16 : X0 + 26;
      tr.forEach(tt => { const r = caption(ctx, tt, x, Y1 - 26, { size: 30, bottom: true, lines: 1, maxW: Math.max(120, X1 - 26 - x) }); x += r.w + 14; });
    }
    return C.coral;
  }

  // the most-visited fic in a panel, the visit count in a burst
  function reread(ctx, st, o, k) {
    const w = st.reread, v = w.v;
    pane(ctx, rect(X0, Y0, X1 - X0, TB - Y0), C.violet, { dot: DOT.violet });
    title(ctx, "The one you couldn't put down", 330, false, { fill: YE, ext: MG, ow: 3 });
    ctx.font = L(56); const tl = K.lines(ctx, w.t, X1 - X0 - 120, 4).length, fl = (w.f || []).map(shortF).join(", ");
    const top = TB + G, fh = 110 + tl * 66 + 50 + (fl ? 48 : 0) + 64;
    pane(ctx, rect(X0, top, X1 - X0, fh), WH, {});
    caption(ctx, "Featuring", X0 - 2, top - 2, { size: 28, pad: 12 });
    ctx.fillStyle = BK; ctx.font = L(56); let y = K.text(ctx, w.t, X0 + 60, top + 128, X1 - X0 - 120, 66, 4);
    ctx.font = L(36, 600); y = K.text(ctx, "by " + w.a.join(", "), X0 + 60, y + 6, X1 - X0 - 120, 46, 1);
    if (fl) { ctx.fillStyle = C.violet; y = K.text(ctx, fl, X0 + 60, y + 2, X1 - X0 - 120, 46, 1); }
    ctx.fillStyle = BK; ctx.font = L(32, 400); ctx.fillText(`${K.fmt(w.w)} words`, X0 + 60, y + 4);
    const c0 = top + fh + G, ch = Y1 - c0, bcx = 540, bcy = c0 + (ch - 110) / 2 + 10;
    pane(ctx, rect(X0, c0, X1 - X0, ch), C.violet, { dot: DOT.violet, r: 4, art: () => speed(ctx, bcx, bcy, 50, WH, 200, "reread", 0.3) });
    const ry = Math.max(120, Math.min(250, (ch - 150) / 2));
    burst(ctx, bcx, bcy, Math.min(430, ry * 1.8), ry, { n: 18, seed: "rr", fill: YE, shadow: MG });
    letter(ctx, `${K.fmt(v)}×`, bcx - 4, bcy + ry * 0.36, ry * 1.02, { fill: BK, ext: WH, depth: 8, align: "center", maxW: Math.min(560, ry * 2.4), min: 60 });
    letter(ctx, v === 1 ? K.lx("VISIT") : K.lx("VISITS"), bcx, bcy + ry * 0.66, Math.max(34, ry * 0.26), { fill: BK, align: "center" });
    caption(ctx, v > 1 ? "You kept coming back." : "Every fic got one visit. Restraint.", X1 - 26, Y1 - 26, { size: 36, right: true, bottom: true, maxW: 900 });
    return C.violet;
  }

  // the long haul: the word count in a burst, the fic in a panel, two panels of small print below
  function longhaul(ctx, st, o, k) {
    const w = st.longest;
    pane(ctx, rect(X0, Y0, X1 - X0, TB - Y0), C.sun, { dot: DOT.sun });
    title(ctx, "The long haul", 330, true, { fill: BK, ext: MG });
    ctx.fillStyle = BK; ctx.font = L(38, 600); ctx.fillText(st.year === "all" ? "Your longest fic" : "Your longest fic this year", M, 420);
    const b0 = TB + G, b1 = 960, bcx = 540, bcy = (b0 + b1) / 2;
    pane(ctx, rect(X0, b0, X1 - X0, b1 - b0), C.mint, { dot: DOT.mint, r: 4, art: () => speed(ctx, bcx, bcy, 50, WH, 180, "long", 0.6) });
    burst(ctx, bcx, bcy, 450, 200, { n: 20, seed: "lh", fill: YE, shadow: MG });
    letter(ctx, K.fmt(w.w), bcx - 4, bcy + 28, 170, { fill: MG, ow: 6, ext: BK, depth: 10, align: "center", maxW: 600, min: 80 });
    letter(ctx, w.w === 1 ? "WORD" : "WORDS", bcx, bcy + 112, 54, { fill: BK, align: "center" });
    ctx.font = L(50); const tl = K.lines(ctx, w.t, X1 - X0 - 120, 3).length;
    const c0 = b1 + G, ch = 70 + tl * 60 + 56;
    pane(ctx, rect(X0, c0, X1 - X0, ch), WH, {});
    ctx.fillStyle = BK; ctx.font = L(50); const y = K.text(ctx, w.t, X0 + 60, c0 + 84, X1 - X0 - 120, 60, 3);
    ctx.font = L(34, 600); K.text(ctx, "by " + w.a.join(", "), X0 + 60, y + 4, X1 - X0 - 120, 44, 1);
    const d0 = c0 + ch + G, [[lq, rq]] = cut([[d0, d0], [Y1, Y1]], [[[640, 600]]]);
    pane(ctx, lq, C.coral, { dot: DOT.coral, r: 3.6 }); pane(ctx, rq, C.sun, { dot: DOT.sun, r: 3.6 });
    const li = inner(lq, 24), ri = inner(rq, 24);
    const wc = caption(ctx, "of your fics were still works in progress. Brave.", li.l, li.b, { size: 32, bottom: true, bg: WH, maxW: li.r - li.l, lines: 3 });
    const ps = Math.min(250, (wc.y - li.t - 30) * 1.15);
    letter(ctx, `${Math.round(st.wipShare * 100)}%`, li.l + 4, li.t + 8 + ps * 0.8, ps, { fill: BK, ext: WH, depth: 9, maxW: li.r - li.l - 10, min: 60 });
    const half = (ri.b - ri.t) / 2, ns = Math.min(124, half * 0.6);
    letter(ctx, K.fmt(st.oneshots), ri.l + 4, ri.t + 8 + ns * 0.8, ns, { fill: BK, ext: WH, depth: 5, maxW: ri.r - ri.l });
    ctx.fillStyle = BK; ctx.font = L(28); ctx.fillText(st.oneshots === 1 ? "ONESHOT" : "ONESHOTS", ri.l + 4, ri.t + 8 + ns * 0.8 + 44, ri.r - ri.l);
    letter(ctx, K.fmt(st.avgWords), ri.l + 4, ri.t + half + 8 + ns * 0.8, ns, { fill: BK, ext: WH, depth: 5, maxW: ri.r - ri.l });
    ctx.fillStyle = BK; ctx.font = L(28); ctx.fillText("WORDS IN AN AVERAGE FIC", ri.l + 4, ri.t + half + 8 + ns * 0.8 + 44, ri.r - ri.l);
    return C.sun;
  }

  // the writer's top works: the work in a panel, its number in a burst, the detail in a caption, the small print at the foot
  function workPage(ctx, st, k, head, w, big, unit, line, note, slot) {
    const bg = C[slot], d = slot === "violet";
    pane(ctx, rect(X0, Y0, X1 - X0, TB - Y0), bg, { dot: DOT[slot] });
    title(ctx, head, 330, false, d ? { fill: YE, ext: MG, ow: 3 } : { fill: BK, ext: YE });
    const fl = (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
    ctx.font = L(54); const tl = K.lines(ctx, w.t, X1 - X0 - 120, 3).length, top = TB + G, fh = 100 + tl * 64 + (fl ? 52 : 0) + 30;
    pane(ctx, rect(X0, top, X1 - X0, fh), WH, {});
    caption(ctx, "Featuring", X0 - 2, top - 2, { size: 28, pad: 12 });
    ctx.fillStyle = BK; ctx.font = L(54); let y = K.text(ctx, w.t, X0 + 60, top + 118, X1 - X0 - 120, 64, 3);
    if (fl) { ctx.fillStyle = C.violet; ctx.font = L(36, 600); K.text(ctx, fl, X0 + 60, y + 4, X1 - X0 - 120, 46, 1); }
    const nt = 1606, c0 = top + fh + G, ch = nt - G - c0, bcx = 540, bcy = c0 + (ch - 120) / 2 + 6;
    pane(ctx, rect(X0, c0, X1 - X0, ch), bg, { dot: DOT[slot], r: 4, art: () => speed(ctx, bcx, bcy, 50, WH, 200, k.id, d ? 0.3 : 0.6) });
    const ry = Math.max(120, Math.min(230, (ch - 170) / 2));
    burst(ctx, bcx, bcy, Math.min(440, ry * 2), ry, { n: 18, seed: k.id, fill: YE, shadow: d ? MG : C.violet });
    letter(ctx, big, bcx - 4, bcy + ry * 0.3, ry * 0.95, { fill: MG, ow: 5, ext: BK, depth: 9, align: "center", maxW: Math.min(600, ry * 2.4), min: 60 });
    letter(ctx, unit.toUpperCase(), bcx, bcy + ry * 0.62, Math.max(32, ry * 0.22), { fill: BK, align: "center", maxW: ry * 2.6 });
    caption(ctx, line, X1 - 26, c0 + ch - 26, { size: 32, right: true, bottom: true, maxW: X1 - X0 - 52, lines: 2, keep: true, bg: WH });
    footnote(ctx, note, nt);
    return bg;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    return workPage(ctx, st, k, "Your most-read work", w, K.fmt(w.h), w.h === 1 ? "hit" : "hits", `${K.fmt(w.k)} kudos · ${K.plural(w.cm, "comment thread")} · ${K.plural(w.b, "bookmark")}`,
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, "violet");
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, r = Math.round(w.k / w.h * 1000) / 10;
    return workPage(ctx, st, k, "The one they loved most", w, String(r), "kudos per 100 hits", `Across all the works on these cards, it was ${st.kph}.`, "Works with fewer than 100 hits are left out.", "coral");
  }

  F.addStyle("comic", {
    label: "Comic",
    files: [["Big Shoulders Display", "big-shoulders-display-latin-800-normal.woff2", { weight: "800" }]],
    // ink and violet are black and a deep cyan-on-magenta overprint blue; the light slots are newsprint and process tints
    c: { ink: "#16141c", violet: "#1f3a93", paper: "#fbf6e7", sun: "#ffe53d", coral: "#ff7cbd", mint: "#4cc9f0", lilac: "#d8f0fa", hot: "#d1006b" },
    font(size, weight, role) {
      if (role === "serif") return `600 ${Math.round(size * 0.9)}px ${LET}`;
      if (weight >= 800 && size >= 100) return `800 ${Math.round(size * 1.06)}px ${DISP}`; // big numbers and fixed titles only
      if (weight >= 700) return `800 ${Math.round(size * 0.94)}px ${LET}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.96)}px ${LET}`;
      return `400 ${size}px ${LET}`;
    },
    heading,
    frame(ctx, k) {
      ctx.fillStyle = NEWS; ctx.fillRect(0, 0, W, H);
      // progress: a strip of tiny panels, inked up to this page
      const n = Math.max(1, k.total), gp = 8, tw = (X1 - X0 - (n - 1) * gp) / n;
      for (let i = 0; i < n; i++) { const x = X0 + i * (tw + gp); ctx.fillStyle = i < k.idx ? BK : i === k.idx ? MG : WH; ctx.fillRect(x, 24, tw, 22); ctx.lineWidth = 3; ctx.strokeStyle = BK; ctx.strokeRect(x, 24, tw, 22); }
      headline(ctx, k.head);
      const slot = k.slot || BG[k.id] || "paper";
      if (SINGLE[k.id]) pane(ctx, rect(X0, Y0, X1 - X0, Y1 - Y0), k.bg, { dot: DOT[slot], r: 3.2 });
      else if (!PAGE[k.id]) {
        pane(ctx, rect(X0, Y0, X1 - X0, TB - Y0), k.bg, { dot: DOT[slot] });
        pane(ctx, rect(X0, TB + G, X1 - X0, Y1 - TB - G), k.bg);
      }
      // foot of the page: the address, and the next-issue caption
      let cw = 0;
      if (k.id !== "cover" && k.id !== "wcover") {
        const cap = k.idx >= 0 && k.idx === k.total - 1 ? "THE END" : "TO BE CONTINUED…";
        ctx.font = L(28); cw = ctx.measureText(cap).width + 36; capBox(ctx, X1 - cw, 1800, cw, 56, YE); ctx.fillStyle = BK; ctx.fillText(cap, X1 - cw + 18, 1838);
      }
      ctx.fillStyle = BK;
      if (!k.opts.clean) { ctx.font = L(38); ctx.fillText("ficwrapped.yansquared.com", X0, 1842, X1 - X0 - cw - 30); }
      else { ctx.globalAlpha = 0.7; ctx.font = L(28, 600); ctx.fillText("FicWrapped", X0, 1840); ctx.globalAlpha = 1; }
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, r, shadow) {
      ctx.save();
      if (shadow) { ctx.fillStyle = dots(ctx, MG, 6); ctx.fillRect(x + 18, y + 18, w, h); } // a misregistered magenta halftone shadow
      ctx.fillStyle = fill === C.paper ? WH : fill; ctx.fillRect(x, y, w, h); ctx.lineWidth = 6; ctx.strokeStyle = BK; ctx.strokeRect(x, y, w, h);
      ctx.restore();
    },
    // ranked lists as caption boxes: a black tab with the rank, the name, the count; a Ben-Day tint across the box shows the share of the top one
    rank(ctx, list, y, fg, accent, o, k) {
      const items = list.slice(0, o.n), max = Math.max(1, items[0] ? items[0].n : 1), slot = BG[k && k.id];
      const box = fg === C.paper ? YE : slot === "sun" ? WH : YE, tint = box === YE ? "#ffb21e" : "#a9e2f6";
      const x = M - 34, w = W - 2 * M + 68, tab = 96, cw = 190, nx = x + tab + 28, nw = w - tab - cw - 44;
      // short lists are drawn bigger so the page doesn't look empty
      let f = 1.6, lay;
      for (;;) {
        const ns = Math.round(o.size * 0.84 * f), lh = Math.round(ns * 1.12); ctx.font = L(ns);
        lay = items.map(it => { const ls = K.lines(ctx, o.label(it), nw, 2); return { ls, h: Math.max(Math.round(132 * f), Math.round(56 * f) + ls.length * lh) }; });
        lay.ns = ns; lay.lh = lh; lay.gap = Math.round(22 * f);
        if (f <= 1 || lay.reduce((a, b) => a + b.h, 0) + (items.length - 1) * lay.gap <= 1730 - y) break;
        f = Math.max(1, f - 0.04);
      }
      const left = 1730 - y - lay.reduce((a, b) => a + b.h, 0) - (items.length - 1) * lay.gap;
      if (left > 0 && items.length > 1) lay.gap += Math.min(60, left / items.length);
      items.forEach((it, i) => {
        const { ls, h } = lay[i], ns = lay.ns, lh = lay.lh;
        ctx.save();
        ctx.fillStyle = box; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = dots(ctx, tint, 6.2); ctx.fillRect(x + tab, y, (w - tab) * it.n / max, h);
        ctx.fillStyle = BK; ctx.fillRect(x, y, tab, h); ctx.lineWidth = 6; ctx.strokeStyle = BK; ctx.strokeRect(x, y, w, h);
        letter(ctx, String(i + 1), x + tab / 2, y + h / 2 + 30 * f, 84 * f, { fill: YE, align: "center", maxW: tab - 8, min: 40 });
        ctx.fillStyle = BK; ctx.font = L(ns); const ty = y + h / 2 - (ls.length - 1) * lh / 2 + ns * 0.36;
        ls.forEach((l, j) => ctx.fillText(l, nx, ty + j * lh));
        letter(ctx, K.fmt(it.n), x + w - 24, y + h / 2 + 16 * f, 80 * f, { fill: BK, align: "right", maxW: cw - 16, min: 40 });
        ctx.fillStyle = BK; ctx.font = L(24 * Math.min(f, 1.15)); ctx.textAlign = "right"; ctx.fillText(`${o.unit}${it.n === 1 ? "" : "s"}`.toUpperCase(), x + w - 26, y + h / 2 + 50 * f); ctx.textAlign = "left";
        ctx.restore();
        y += h + lay.gap;
      });
      return y;
    },
    cards: { cover, numbers, wwords, ratings, months, tags, type, reread, longhaul, wtop, wloved }
  });
  F.STYLES.comic.cards.wcover = cover;
})();
