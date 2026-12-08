/* Receipt: every card is a long till receipt on thermal paper, lying on a saturated ground that changes from card to card.
   Torn zigzag ends, a soft shadow, faint grey thermal streaks. Titles and big numbers are printed in our own round-dot
   capitals (5×7 dots on a grid, drawn here with paths, like an impact receipt printer; small ones double-struck the way a
   printer does bold); everything else, and all user data, is IBM Plex Mono. Devices: a store header, line items with dotted
   leaders and right-aligned amounts, SUBTOTAL and TOTAL lines, a seeded barcode, "THANK YOU FOR READING", "CUSTOMER COPY",
   a tear-off coupon for the reader type. Generic pastiche of shop receipts: no real store's name, logo or receipt layout. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, C } = K, H = K.H;
  const root = typeof self !== "undefined" ? self : window;
  const MONO = "'IBM Plex Mono', 'Bricolage Grotesque', monospace";
  const INK = "#232228", GREY = "#5e5d65", RED = "#c3132f", PAPER = "#fbfaf6";
  // the strip: 824 of the card's 1080 px, text 44 px in from its edges
  const X0 = 128, X1 = 952, L = 172, R = 908, TW = R - L, CX = W / 2;
  // the ground under the strip, one per palette slot: saturated, mid to dark in grayscale so the paper stands out
  const GROUND = { violet: "#2a4bd0", ink: "#1f2547", paper: "#d6336f", sun: "#d9700c", coral: "#dc3a2c", mint: "#11906a", lilac: "#6f40d4" };
  // the last line of each receipt
  const FOOT = {
    cover: "* CUSTOMER COPY *", numbers: "PLEASE COME AGAIN", fandoms: "* KEEP THIS RECEIPT *", ships: "ALL SHIPS ARE FINAL SALE",
    characters: "NO RETURNS ON FAVORITES", tags: "TAGS INCLUDED AT NO EXTRA COST", ratings: "SPICE LEVEL AS ORDERED", reread: "FREE REFILLS",
    longhaul: "BACKORDERS SHIP WHEN THE AUTHOR UPDATES", months: "OPEN ALL NIGHT", type: "CLIP AND SAVE", summary: "* CUSTOMER COPY *",
    wcover: "* MERCHANT COPY *", wwords: "PLEASE COME AGAIN", wreach: "TIPS APPRECIATED", wtop: "BESTSELLER", wloved: "CUSTOMER FAVORITE",
    wfandoms: "* KEEP THIS RECEIPT *", wships: "ALL SHIPS ARE FINAL SALE", wchars: "NO RETURNS ON FAVORITES", wsummary: "* MERCHANT COPY *"
  };

  // ── printer lettering: our own 5×7 dot capitals (a comma drops one row below the line) ──
  const GL = {
    A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.", C: ".###.|#...#|#....|#....|#....|#...#|.###.",
    D: "####.|#...#|#...#|#...#|#...#|#...#|####.", E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
    G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#", I: ".###.|..#..|..#..|..#..|..#..|..#..|.###.",
    J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..", K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
    M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#", O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
    P: "####.|#...#|#...#|####.|#....|#....|#....", Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
    S: ".####|#....|#....|.###.|....#|....#|####.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..", U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
    V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..", W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
    Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
    0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.", 2: ".###.|#...#|....#|...#.|..#..|.#...|#####",
    3: "#####|...#.|..#..|...#.|....#|#...#|.###.", 4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
    6: "..##.|.#...|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...", 8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
    9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
    " ": ".....", ".": ".....|.....|.....|.....|.....|.....|.#...", ",": ".....|.....|.....|.....|.....|.....|.#...|#....",
    "'": "..#..|..#..|.#...", "-": ".....|.....|.....|#####", ":": ".....|.##..|.##..|.....|.##..|.##..", "/": ".....|....#|...#.|..#..|.#...|#....",
    "%": "##...|##..#|...#.|..#..|.#...|#..##|...##", "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.", "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
    "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..", "&": ".##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#", "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..",
    "+": ".....|..#..|..#..|#####|..#..|..#..", "=": ".....|.....|#####|.....|#####", "×": ".....|#...#|.#.#.|..#..|.#.#.|#...#",
    "≈": ".....|.##.#|#..#.|.....|.##.#|#..#.", "<": "...#.|..#..|.#...|#....|.#...|..#..|...#.", ">": ".#...|..#..|...#.|....#|...#.|..#..|.#...",
    "(": "...#.|..#..|.#...|.#...|.#...|..#..|...#.", ")": ".#...|..#..|...#.|...#.|...#.|..#..|.#..."
  };
  const GLY = {}; Object.keys(GL).forEach(ch => { GLY[ch] = GL[ch].split("|"); });
  const up = s => String(s).toUpperCase();
  const dmOK = s => [...up(s)].every(ch => GLY[ch]);
  // every capital is 5 dots wide with 1 dot between, like a fixed-pitch printer
  const dmW = (s, p) => { const n = [...up(s)].length; return n ? (n * 6 - 1) * p : 0; };
  // y is the baseline (bottom of the capitals); p the dot pitch. Below 14 px the dots are double-struck sideways (a printer's
  // bold), so small lettering keeps its weight. One path per line, filled once.
  function dm(ctx, s, x, y, p, o) {
    o = o || {}; const str = up(s);
    ctx.fillStyle = o.col || INK;
    if (!dmOK(str)) { // no dots for this character: print the line in the mono face at the same height instead
      ctx.font = `600 ${Math.round(p * 9.6)}px ${MONO}`; ctx.textAlign = o.align || "left"; ctx.fillText(s, x, y); ctx.textAlign = "left"; return ctx.measureText(s).width;
    }
    const w = dmW(str, p), bold = o.bold == null ? p < 14 : o.bold, r = p * 0.42, e = bold ? p * 0.2 : 0, top = y - 7 * p;
    let cx = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
    ctx.beginPath();
    for (const ch of str) {
      const g = GLY[ch];
      for (let ry = 0; ry < g.length; ry++) for (let i = 0; i < 5; i++) if (g[ry][i] === "#") {
        const px = cx + (i + 0.5) * p, py = top + (ry + 0.5) * p;
        if (e) { ctx.moveTo(px - e, py - r); ctx.arc(px + e, py, r, -Math.PI / 2, Math.PI / 2); ctx.arc(px - e, py, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); }
        else { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, Math.PI * 2); }
      }
      cx += 6 * p;
    }
    ctx.fill();
    return w;
  }
  // wrap at spaces, and after a hyphen inside a word ("ENEMIES-TO-LOVERS")
  function dmLines(s, p, maxW) {
    const toks = [];
    up(s).split(/\s+/).filter(Boolean).forEach(wd => {
      let cur = ""; for (const ch of wd) { cur += ch; if (ch === "-") { toks.push([cur, false]); cur = ""; } }
      if (cur) toks.push([cur, true]); else if (toks.length) toks[toks.length - 1][1] = true;
    });
    const out = []; let line = "", sp = false;
    toks.forEach(([t, space]) => { const cand = line ? line + (sp ? " " : "") + t : t; if (!line || dmW(cand, p) <= maxW) line = cand; else { out.push(line); line = t; } sp = space; });
    if (line) out.push(line); return out;
  }
  // the biggest pitch, from pMax down, at which s fits in `max` lines of maxW
  function dmFit(s, maxW, max, pMax, pMin) {
    for (let p = pMax; ; p -= 0.25) { const ls = dmLines(s, p, maxW); if ((ls.length <= max && ls.every(l => dmW(l, p) <= maxW)) || p <= pMin) return p; }
  }

  // ── mono type ──
  const mono = (ctx, size, wt) => { ctx.font = `${wt || 400} ${size}px ${MONO}`; };
  function say(ctx, s, x, y, size, wt, col, align) { mono(ctx, size, wt); ctx.fillStyle = col || INK; ctx.textAlign = align || "left"; ctx.fillText(s, x, y); ctx.textAlign = "left"; }
  // one line, shrunk to fit down to min (then squeezed, never clipped)
  function fitSay(ctx, s, x, y, size, wt, col, align, maxW, min) {
    let z = size; mono(ctx, z, wt); while (ctx.measureText(s).width > maxW && z > (min || 18)) mono(ctx, --z, wt);
    ctx.fillStyle = col || INK; ctx.textAlign = align || "left"; ctx.fillText(s, x, y, maxW); ctx.textAlign = "left"; return z;
  }
  // printed rules: dashes, or the double line
  function rule(ctx, y, ch) { mono(ctx, 26, 400); const cw = ctx.measureText("-").width, n = Math.floor(TW / cw); ctx.fillStyle = INK; ctx.fillText((ch || "-").repeat(n), CX - n * cw / 2, y); }
  function leader(ctx, x0, x1, y, size) {
    mono(ctx, size, 400); const dw = ctx.measureText(".").width, n = Math.floor((x1 - x0) / dw) - 1;
    if (n >= 2) { ctx.fillStyle = GREY; ctx.fillText(".".repeat(n), x1 - (n + 0.6) * dw, y); }
  }
  // a line item: label at the left (wraps), the amount at the right on its last line, dotted leaders between.
  // y is the first baseline; returns the last.
  function item(ctx, label, amt, y, o) {
    o = o || {}; const size = o.size || 34, lh = Math.round(size * 1.28), x = o.x || L;
    mono(ctx, size, 600); const aw = amt ? ctx.measureText(amt).width : 0;
    mono(ctx, size, o.lw || 400); const ls = K.lines(ctx, label, R - x - aw - size * 1.4, o.lines || 2);
    ctx.fillStyle = o.col || INK; ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    const by = y + (ls.length - 1) * lh, end = x + ctx.measureText(ls[ls.length - 1]).width;
    if (amt) { leader(ctx, end, R - aw, by, size); mono(ctx, size, 600); ctx.fillStyle = o.acol || o.col || INK; ctx.textAlign = "right"; ctx.fillText(amt, R, by); ctx.textAlign = "left"; }
    return by;
  }
  function dotsRow(ctx, x, y, n, step, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < n; i++) { ctx.moveTo(x + i * step + r, y); ctx.arc(x + i * step, y, r, 0, Math.PI * 2); } ctx.fill(); }
  // white type on a black band, the way a till prints a heading in reverse
  function inverse(ctx, s, y, size) {
    mono(ctx, size, 600); const w = ctx.measureText(s).width + size * 1.4;
    ctx.fillStyle = INK; ctx.fillRect(CX - w / 2, y - size * 1.08, w, size * 1.5);
    ctx.fillStyle = PAPER; ctx.textAlign = "center"; ctx.fillText(s, CX, y); ctx.textAlign = "left";
  }
  // seeded bars, with taller guard bars at both ends
  function barcode(ctx, cx, y, w, h, seed) {
    const r = K.rng("bar:" + seed), bars = [[0, 1, 1], [2, 1, 1]]; let u = 4;
    while (u < 90) { const b = 1 + Math.floor(r() * 3.3), s = 1 + Math.floor(r() * 2.4); bars.push([u, b, 0]); u += b + s; }
    bars.push([u, 1, 1], [u + 2, 1, 1]); u += 3;
    const k = w / u, x0 = Math.round(cx - w / 2);
    ctx.fillStyle = INK; ctx.beginPath();
    bars.forEach(([x, b, g]) => ctx.rect(Math.round(x0 + x * k), y, Math.max(2, Math.round(b * k)), h + (g ? 12 : 0)));
    ctx.fill();
  }
  // letter-spaced, one character at a time (ctx.letterSpacing isn't on every phone)
  function spaced(ctx, s, x, y, gap) {
    const cs = [...s], ws = cs.map(c => ctx.measureText(c).width), w = ws.reduce((a, b) => a + b, 0) + gap * (cs.length - 1);
    let cx = x - w / 2; ctx.textAlign = "left"; cs.forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + gap; });
  }

  // ── layout: blocks stacked down the strip. Each block has a height, a gap above it and a flex weight: the room left
  // over goes into the gaps by weight (at most `cap` per unit of weight), so a short receipt doesn't end in a blank stretch ──
  const blk = (h, draw, gap, flex) => ({ h, draw, gap: gap || 0, flex: flex == null ? 1 : flex });
  function stack(y0, y1, blocks, cap) {
    blocks = blocks.filter(Boolean);
    const used = blocks.reduce((a, b) => a + b.h + b.gap, 0), fl = blocks.reduce((a, b) => a + b.flex, 0);
    const per = fl ? Math.min(cap || 90, Math.max(0, (y1 - y0 - used) / fl)) : 0;
    let y = y0; blocks.forEach(b => { y += b.gap + per * b.flex; b.draw(y); y += b.h; });
    return y;
  }
  function bTitle(ctx, s, o) {
    o = o || {}; const mw = o.maxW || TW, max = o.max || 2, p = dmFit(s, mw, max, o.p || 9, o.pMin || 4), ls = dmLines(s, p, mw).slice(0, max), lh = p * 10.5;
    return blk(7 * p + (ls.length - 1) * lh, y => ls.forEach((l, i) => dm(ctx, l, CX, y + 7 * p + i * lh, p, { align: "center", col: o.col })), o.gap, o.flex);
  }
  function bBig(ctx, s, o) {
    const p = Math.min(o.p || 30, (o.maxW || TW) / Math.max(1, dmW(s, 1)));
    return blk(7 * p, y => dm(ctx, s, CX, y + 7 * p, p, { align: "center", col: o.col || RED }), o.gap, o.flex);
  }
  function bText(ctx, s, o) {
    const size = o.size || 30, wt = o.wt || 400; mono(ctx, size, wt);
    const ls = K.lines(ctx, s, o.maxW || TW, o.max || 3), lh = Math.round(size * (o.lh || 1.32)), asc = Math.round(size * 0.74);
    return blk(asc + (ls.length - 1) * lh + Math.round(size * 0.2), y => {
      mono(ctx, size, wt); ctx.fillStyle = o.col || INK; const al = o.align || "left", x = al === "center" ? CX : al === "right" ? R : L;
      ctx.textAlign = al; ls.forEach((l, i) => ctx.fillText(l, x, y + asc + i * lh)); ctx.textAlign = "left";
    }, o.gap, o.flex);
  }
  const bRule = (ctx, ch, gap, flex) => blk(14, y => rule(ctx, y + 12, ch), gap, flex);
  function bItem(ctx, label, amt, o) {
    const size = o.size || 34, asc = Math.round(size * 0.74), lh = Math.round(size * 1.28);
    mono(ctx, size, 600); const aw = amt ? ctx.measureText(amt).width : 0; mono(ctx, size, o.lw || 400);
    const n = K.lines(ctx, label, R - (o.x || L) - aw - size * 1.4, o.lines || 2).length;
    return blk(asc + (n - 1) * lh + Math.round(size * 0.2), y => item(ctx, label, amt, y + asc, o), o.gap, o.flex);
  }
  // a total: the label printed small at the left, the amount printed big and red at the right, on one baseline
  function bTotal(ctx, label, amt, o) {
    const lp = o.lp || 5.5, lw = dmW(label, lp), p = Math.min(o.p || 8, (TW - lw - 30) / Math.max(1, dmW(amt, 1))), h = 7 * Math.max(p, lp);
    return blk(h, y => { dm(ctx, label, L, y + h, lp); dm(ctx, amt, R, y + h, p, { align: "right", col: RED }); }, o.gap, o.flex);
  }

  // ── the strip ──
  const isCover = id => id === "cover" || id === "wcover";
  // k.rc (set by a card's content, which draws before the frame): a shorter receipt for a short list, centred on the ground
  function chrome(k) {
    const cover = isCover(k.id), top = k.rc ? k.rc.top : 100, bot = k.rc ? k.rc.bot : 1838;
    return { cover, top, bot, y0: top + (cover ? 236 : 226), y1: bot - 312 };
  }
  function stripPath(ctx, top, bot, seed) {
    const r = K.rng("tear:" + seed), n = 34, pw = (X1 - X0) / n, d = 14, j = () => (r() - 0.5) * 4;
    ctx.beginPath(); ctx.moveTo(X0, top + d);
    for (let i = 0; i < n; i++) { ctx.lineTo(X0 + (i + 0.5) * pw + j(), top + j()); ctx.lineTo(X0 + (i + 1) * pw, top + d + j()); }
    ctx.lineTo(X1, bot - d);
    for (let i = n - 1; i >= 0; i--) { ctx.lineTo(X0 + (i + 0.5) * pw + j(), bot + j()); ctx.lineTo(X0 + i * pw, bot - d + j()); }
    ctx.closePath();
  }
  // progress: one printed dash (three dots) per card on the ground above the strip
  function progress(ctx, k) {
    const n = k.total, step = Math.min(62, 820 / Math.max(1, n)), x0 = CX - (n - 1) * step / 2, y = 52;
    for (let i = 0; i < n; i++) {
      const cur = i === k.idx; ctx.fillStyle = "#ffffff"; ctx.globalAlpha = i <= k.idx ? 1 : 0.4;
      ctx.beginPath(); for (let j = -1; j <= 1; j++) { const x = x0 + i * step + j * 12, rr = cur ? 5.5 : 4.2; ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, Math.PI * 2); } ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // the headline, centred: one line if it fits at 22px, otherwise two (a 40-character username stays whole)
  function headline(ctx, s, y) {
    let z = 28; mono(ctx, z, 600);
    while (ctx.measureText(s).width > TW && z > 22) mono(ctx, --z, 600);
    ctx.fillStyle = INK; ctx.textAlign = "center";
    if (ctx.measureText(s).width <= TW) { ctx.fillText(s, CX, y); ctx.textAlign = "left"; return [y, 1]; }
    z = 26; mono(ctx, z, 600);
    const tooWide = () => s.split(" ").some(w => ctx.measureText(w).width > TW);
    while ((K.lines(ctx, s, TW, 9).length > 2 || tooWide()) && z > 15) mono(ctx, --z, 600);
    const ls = K.lines(ctx, s, TW, 2); ls.forEach((l, i) => ctx.fillText(l, CX, y - 12 + i * (z + 6), TW)); ctx.textAlign = "left";
    return [y - 12 + (ls.length - 1) * (z + 6), ls.length];
  }
  function header(ctx, k, ch) {
    const t = ch.top, st = k.st, yr = st.year === "all" ? "ALL" : String(st.year);
    let y;
    if (ch.cover) { dm(ctx, "FICWRAPPED", CX, t + 96, 8.5, { align: "center" }); y = t + 146; }
    else { dm(ctx, "FICWRAPPED", CX, t + 74, 5.5, { align: "center" }); y = t + 122; }
    const [hy, n] = headline(ctx, k.head, y);
    const meta = `STORE #${yr}   REG 01` + (k.idx >= 0 ? `   CARD ${k.idx + 1} OF ${k.total}` : "");
    if (n === 1) fitSay(ctx, meta, CX, hy + 38, 22, 400, GREY, "center", TW, 16);
    rule(ctx, hy + (n === 1 ? 72 : 44), "=");
  }
  function footer(ctx, k, ch) {
    const b = ch.bot, st = k.st, clean = k.opts.clean;
    rule(ctx, b - 266, "-");
    barcode(ctx, CX, b - 242, 520, clean ? 86 : 70, k.id + ":" + k.head);
    const digits = `${st.year === "all" ? "0000" : st.year} ${String(st.works || 0).padStart(6, "0")} ${String(st.words || 0).padStart(9, "0")}`;
    mono(ctx, 22, 400); ctx.fillStyle = INK; spaced(ctx, digits, CX, clean ? b - 124 : b - 140, 5);
    if (!clean) say(ctx, "ficwrapped.yansquared.com", CX, b - 88, 32, 600, INK, "center");
    say(ctx, FOOT[k.id] || "* CUSTOMER COPY *", CX, clean ? b - 64 : b - 44, 24, 600, INK, "center");
  }

  // ── cards ──
  const unitOf = (n, one, many) => n === 1 ? one : (many || one + "s");
  const shortF = f => root.FW ? root.FW.shortFandom(f) : f;
  function cover(ctx, st, o, k) {
    const ch = chrome(k), writer = st.kind === "writer", yr = st.year === "all" ? "EVER" : String(st.year);
    const rows = writer
      ? [[st.year === "all" ? "WORKS POSTED" : "WORKS POSTED OR UPDATED", K.fmt(st.works)], ["WORDS WRITTEN", K.fmt(st.words)], [up(unitOf(st.fandoms.length, "fandom")), K.fmt(st.fandoms.length)]]
      : [[K.lx("FICS OPENED"), K.fmt(st.works)], ["WORDS READ", K.fmt(st.words)], [K.lx("VERY FULL HISTORY PAGE"), "1"]];
    stack(ch.y0, ch.y1, [
      blk(30, y => fitSay(ctx, `CASHIER: ${o.user || "SELF-CHECKOUT"}`, L, y + 24, 30, 600, INK, "left", TW, 16), 0, 0),
      bBig(ctx, yr, { p: 32, gap: 48, flex: 1.2 }),
      bTitle(ctx, writer ? "ON AO3, WRITTEN." : "ON AO3, WRAPPED.", { max: 1, p: 7.5, gap: 40, flex: 0.6 }),
      bRule(ctx, "-", 40, 1),
      ...rows.map(([a, b], i) => bItem(ctx, a, b, { size: 34, gap: i ? 28 : 44, flex: 0.35 })),
      bRule(ctx, "-", 24, 0.35),
      bItem(ctx, "SUBTOTAL", `${K.fmt(st.works)} ${up(unitOf(st.works, writer ? "work" : "fic"))}`, { size: 34, lw: 600, gap: 40, flex: 0.5 }),
      bTotal(ctx, "TOTAL WORDS", K.fmt(st.words), { p: 8.5, gap: 44, flex: 0.6 }),
      bItem(ctx, "PAID IN", "LATE NIGHTS", { size: 30, gap: 40, flex: 0.5 }),
      bRule(ctx, "=", 28, 0.5),
      bTitle(ctx, writer ? "THANK YOU FOR WRITING" : "THANK YOU FOR READING", { max: 1, p: 6, gap: 44, flex: 1 })
    ], 70);
    return C.violet;
  }

  // the big-number cards: a hero number, then line items
  function hero(ctx, k, lead, big, after, rows, note) {
    const ch = chrome(k);
    stack(ch.y0, ch.y1, [
      bTitle(ctx, lead, { max: 1, p: 8.5, gap: 6, flex: 0 }),
      bBig(ctx, big, { p: 34, gap: 48, flex: 1 }),
      bTitle(ctx, after, { max: 1, p: 6.5, gap: 44, flex: 0.6 }),
      bRule(ctx, "-", 44, 1),
      ...rows.map(([a, b], i) => bItem(ctx, b, a, { size: 34, gap: i ? 30 : 48, flex: 0.5 })),
      bRule(ctx, "=", 30, 0.6),
      bText(ctx, note, { size: 24, col: GREY, max: 3, gap: 40, flex: 1 })
    ], 70);
  }
  function numbers(ctx, st, o, k) {
    const rows = [[K.fmt(st.words), "WORDS, GIVE OR TAKE"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "NOVEL'S WORTH" : "NOVELS' WORTH"], [K.fmt(st.hours), st.hours === 1 ? "HOUR OF READING" : "HOURS OF READING"], [K.fmt(st.visits), K.lx("VISITS IN TOTAL")]];
    hero(ctx, k, K.lx("YOU OPENED"), K.fmt(st.works), st.works === 1 ? "FIC" : "DIFFERENT FICS", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
    return C.coral;
  }
  function wwords(ctx, st, o, k) {
    const rows = [[K.fmt(st.works), st.year === "all" ? up(unitOf(st.works, "work")) : up(unitOf(st.works, "work posted or updated", "works posted or updated"))],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "NOVEL'S WORTH" : "NOVELS' WORTH"], [K.fmt(st.fandoms.length), up(unitOf(st.fandoms.length, "fandom"))], [K.fmt(st.avgWords), "WORDS PER WORK"]];
    hero(ctx, k, "YOU WROTE", K.fmt(st.words), st.year === "all" ? "WORDS ON AO3" : `WORDS IN ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
    return C.coral;
  }

  // ranked lists: a numbered line item per entry, the count at the right, a row of printed dots as long as the count.
  // o.limit (ours): the list spreads its rows to fill down to there
  const COLHEAD = { fandoms: "FANDOM", wfandoms: "FANDOM", ships: "SHIP", wships: "SHIP", characters: "CHARACTER", wchars: "CHARACTER" };
  // the rows of a ranked list and the height they need before any spreading
  function rankRows(ctx, list, o) {
    const size = Math.round((o.size || 54) * 0.76), lh = Math.round(size * 1.24), nameX = L + 84;
    const rows = list.slice(0, o.n).map((x, i) => {
      const amt = K.fmt(x.n); mono(ctx, size, 600); const aw = ctx.measureText(amt).width;
      return { x, i, amt, aw, ls: K.lines(ctx, o.label(x), R - nameX - aw - size * 1.3, 2) };
    });
    return { rows, size, lh, nameX, used: rows.reduce((a, r) => a + size + 18 + (r.ls.length - 1) * lh + 46, 0) };
  }
  function rank(ctx, list, y, fg, accent, o, k) {
    const { rows, size, lh, nameX, used } = rankRows(ctx, list, o), max = Math.max(1, rows[0] ? rows[0].x.n : 1);
    say(ctx, "NO.", L, y, 22, 600, GREY); say(ctx, COLHEAD[k && k.id] || "ITEM", nameX, y, 22, 600, GREY); say(ctx, up(o.unit || "fic") + "S", R, y, 22, 600, GREY, "right");
    y += 22;
    const extra = o.limit ? Math.max(0, Math.min(64, (o.limit - y - used) / Math.max(1, rows.length))) : 0;
    rows.forEach(({ x, i, amt, aw, ls }) => {
      const col = i ? INK : RED, b1 = y + size + 18 + extra * 0.55;
      dm(ctx, String(i + 1).padStart(2, "0"), L, b1, 5, { col });
      mono(ctx, size, 600); ctx.fillStyle = INK; ls.forEach((l, j) => ctx.fillText(l, nameX, b1 + j * lh));
      const bl = b1 + (ls.length - 1) * lh, end = nameX + ctx.measureText(ls[ls.length - 1]).width;
      leader(ctx, end, R - aw, bl, size);
      mono(ctx, size, 600); ctx.fillStyle = col; ctx.textAlign = "right"; ctx.fillText(amt, R, bl); ctx.textAlign = "left";
      const by = bl + 30 + extra * 0.1, n = Math.max(1, Math.round((R - nameX - 10) / 15 * x.n / max));
      dotsRow(ctx, nameX + 5, by, n, 15, 4.8, col);
      y = by + 16 + extra * 0.35;
    });
    return y;
  }
  // a receipt shorter by `slack` less a little, centred on the ground (only when the slack is big enough to show)
  function shorten(k, slack) { if (slack > 160) { const cut = slack - 60; k.rc = { top: 100 + cut / 2, bot: 1838 - cut / 2 }; } }
  function ranked(ctx, st, k, ttl, sub, list, o, totalLabel) {
    const opts = Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54 }, o);
    const t = bTitle(ctx, ttl, { max: 2, p: 8.5 }), m = rankRows(ctx, list, opts), full = chrome(k);
    shorten(k, full.y1 - full.y0 - (6 + t.h + (sub ? 44 : 0) + 106 + m.used + m.rows.length * 36 + 150));
    const ch = chrome(k); let y = ch.y0 + 6;
    t.draw(y); y += t.h;
    if (sub) { say(ctx, up(sub), CX, y + 56, 26, 400, GREY, "center"); y += 44; }
    // the total sits at the foot; the list spreads to fill the room above it
    const ty = ch.y1 - 14;
    rank(ctx, list, y + 84, INK, PAPER, Object.assign(opts, { limit: ty - 110 }), k);
    rule(ctx, ty - 62, "-");
    item(ctx, "TOTAL ITEMS", totalLabel, ty, { size: 32, lw: 600 });
  }
  const yearWord = st => st.year === "all" ? "so far" : "this year";
  function fandoms(ctx, st, o, k) {
    const n = st.fandoms.length; ranked(ctx, st, k, "WHERE YOU LIVED", `${K.plural(n, "fandom")} ${yearWord(st)}`, st.fandoms, { label: x => x.short }, `${K.fmt(n)} ${up(unitOf(n, "fandom"))}`);
    return C.mint;
  }
  function ships(ctx, st, o, k) { const n = st.ships.length; ranked(ctx, st, k, "THE SHIPS YOU SAILED", "", st.ships, { size: 50 }, `${K.fmt(n)} ${up(unitOf(n, "ship"))}`); return C.paper; }
  function characters(ctx, st, o, k) { const n = st.chars.length; ranked(ctx, st, k, "WHO YOU KEPT COMING BACK TO", "", st.chars, {}, `${K.fmt(n)} ${up(unitOf(n, "character"))}`); return C.sun; }
  function wfandoms(ctx, st, o, k) {
    const n = st.fandoms.length; ranked(ctx, st, k, "WHERE YOU WROTE", `${K.plural(n, "fandom")} ${yearWord(st)}`, st.fandoms, { label: x => x.short, unit: "work" }, `${K.fmt(n)} ${up(unitOf(n, "fandom"))}`);
    return C.mint;
  }
  function wships(ctx, st, o, k) { const n = st.ships.length; ranked(ctx, st, k, "THE SHIPS YOU WROTE", "", st.ships, { size: 50, unit: "work" }, `${K.fmt(n)} ${up(unitOf(n, "ship"))}`); return C.paper; }
  function wchars(ctx, st, o, k) { const n = st.chars.length; ranked(ctx, st, k, "WHO YOU WROTE ABOUT", "", st.chars, { unit: "work" }, `${K.fmt(n)} ${up(unitOf(n, "character"))}`); return C.sun; }

  // tags: quantity first, the way a till prints "3 x MILK"
  function tags(ctx, st, o, k) {
    const t = bTitle(ctx, "YOUR TAGS, WRANGLED", { max: 1, p: 8.5 }), qx = L + 112, nx = L + 168, full = chrome(k), head = 6 + t.h + 126;
    // as many rows as fit; a short list gets a shorter receipt, then the rows spread
    const rows = []; let used = 0;
    for (const [i, tg] of st.tags.slice(0, 12).entries()) {
      const top3 = i < 3, size = top3 ? 40 : 33; mono(ctx, size, top3 ? 600 : 400);
      const ls = K.lines(ctx, tg.name, R - nx, top3 ? 2 : 1), h = size + (top3 ? 30 : 24) + (ls.length - 1) * Math.round(size * 1.24);
      if (full.y0 + head + used + h > full.y1 - 4) break;
      rows.push({ tg, i, top3, size, ls, h }); used += h;
    }
    shorten(k, full.y1 - 4 - full.y0 - head - used - rows.length * 14);
    const ch = chrome(k); let y = ch.y0 + 6;
    t.draw(y); y += t.h;
    say(ctx, st.kind === "writer" ? "THE ADDITIONAL TAGS YOU USED MOST" : "THE ADDITIONAL TAGS YOU READ MOST", CX, y + 54, 24, 400, GREY, "center");
    y += 116;
    say(ctx, "QTY", qx, y, 22, 600, GREY, "right"); say(ctx, "TAG", nx, y, 22, 600, GREY); y += 10;
    const extra = rows.length ? Math.max(0, Math.min(26, (ch.y1 - 4 - y - used) / rows.length)) : 0;
    rows.forEach(({ tg, i, top3, size, ls, h }) => {
      const b1 = y + size + (top3 ? 30 : 24) + extra * 0.6, col = i ? INK : RED, lh = Math.round(size * 1.24);
      dm(ctx, K.fmt(tg.n), qx, b1, top3 ? 5.5 : 4.6, { align: "right", col });
      say(ctx, "x", qx + 28, b1, size * 0.8, 400, GREY);
      mono(ctx, size, top3 ? 600 : 400); ctx.fillStyle = col; ls.forEach((l, j) => ctx.fillText(l, nx, b1 + j * lh));
      y += h + extra;
    });
    return C.lilac;
  }

  // ratings: line items with a reverse-printed code, the count, and a row of dots for the share
  const CODE = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  function ratings(ctx, st, o, k) {
    const ch = chrome(k), base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(r => r.n));
    let y = ch.y0 + 6; const t = bTitle(ctx, "HOW SPICY WAS YOUR YEAR?", { max: 2, p: 8.5 }); t.draw(y); y += t.h;
    // categories: "F/F 29% · Gen 25%", wrapping only between whole entries
    mono(ctx, 32, 600); const catRows = [];
    st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).forEach(t => {
      const last = catRows.length - 1, cand = last >= 0 ? catRows[last] + " · " + t : t;
      if (last >= 0 && ctx.measureText(cand).width <= TW) catRows[last] = cand; else catRows.push(t);
    });
    const cl = Math.min(2, catRows.length), catTop = ch.y1 - (cl ? 118 + cl * 44 : 0);
    y += 78; say(ctx, "CODE", L, y, 22, 600, GREY); say(ctx, "RATING", L + 136, y, 22, 600, GREY); say(ctx, "QTY", R, y, 22, 600, GREY, "right");
    const n = st.ratings.length, rh = Math.max(118, Math.min(168, (catTop - y - 10) / Math.max(1, n)));
    const top = st.ratings.reduce((a, b) => (b.n > a.n ? b : a), st.ratings[0] || { n: 0 });
    st.ratings.forEach((r, i) => {
      const ry = y + 22 + i * rh + (rh - 118) * 0.4, code = CODE[r.name] || "?", pct = base ? Math.round(r.n / base * 100) : 0, hot = r === top && r.n > 0, col = hot ? RED : INK;
      ctx.fillStyle = col; ctx.fillRect(L, ry + 8, 108, 80);
      dm(ctx, code, L + 54, ry + 8 + 40 + 21, 6, { align: "center", col: PAPER });
      const b1 = ry + 44; item(ctx, up(K.RSHORT[r.name] || r.name), K.fmt(r.n), b1, { size: 36, lw: 600, x: L + 136, acol: col });
      const dn = r.n ? Math.max(1, Math.round((R - L - 136 - 120) / 15 * r.n / max)) : 0;
      if (dn) dotsRow(ctx, L + 141, b1 + 36, dn, 15, 4.8, col);
      say(ctx, `${pct}%`, R, b1 + 46, 30, 600, hot ? RED : GREY, "right");
    });
    if (cl) { rule(ctx, catTop + 10, "-"); say(ctx, "CATEGORIES", L, catTop + 62, 22, 600, GREY); mono(ctx, 32, 600); ctx.fillStyle = INK; catRows.slice(0, 2).forEach((l, i) => ctx.fillText(l, L, catTop + 112 + i * 44, TW)); }
    return C.ink;
  }

  function reread(ctx, st, o, k) {
    const ch = chrome(k), w = st.reread;
    if (!w) { bTitle(ctx, "THE ONE YOU COULDN'T PUT DOWN", { max: 2, p: 8.5 }).draw(ch.y0 + 6); return C.violet; }
    const fl = (w.f || []).map(shortF).join(", ");
    stack(ch.y0, ch.y1, [
      bTitle(ctx, "THE ONE YOU COULDN'T PUT DOWN", { max: 2, p: 8.5, gap: 6, flex: 0 }),
      bText(ctx, "ITEM", { size: 22, wt: 600, col: GREY, gap: 50, flex: 1 }),
      bText(ctx, w.t, { size: 44, wt: 600, max: 4, gap: 14, flex: 0, lh: 1.24 }),
      w.a && w.a.length ? bText(ctx, "by " + w.a.join(", "), { size: 30, col: GREY, max: 1, gap: 14, flex: 0 }) : null,
      fl ? bText(ctx, fl, { size: 30, wt: 600, col: RED, max: 1, gap: 10, flex: 0 }) : null,
      bItem(ctx, "WORDS", K.fmt(w.w), { size: 32, gap: 30, flex: 0.4 }),
      bRule(ctx, "-", 36, 1),
      bText(ctx, "QTY", { size: 22, wt: 600, col: GREY, gap: 40, flex: 0.6, align: "center" }),
      bBig(ctx, `${K.fmt(w.v)}×`, { p: 48, gap: 26, flex: 0.6 }),
      bText(ctx, w.v > 1 ? "VISITS. YOU KEPT COMING BACK." : "EVERY FIC GOT ONE VISIT. RESTRAINT!", { size: 32, wt: 600, align: "center", max: 2, gap: 44, flex: 0.8 })
    ], 90);
    return C.violet;
  }
  function longhaul(ctx, st, o, k) {
    const ch = chrome(k), w = st.longest;
    if (!w) { bTitle(ctx, "THE LONG HAUL", { max: 1, p: 8.5 }).draw(ch.y0 + 6); return C.mint; }
    stack(ch.y0, ch.y1, [
      bTitle(ctx, "THE LONG HAUL", { max: 1, p: 8.5, gap: 6, flex: 0 }),
      bText(ctx, st.year === "all" ? "YOUR LONGEST FIC" : "YOUR LONGEST FIC THIS YEAR", { size: 26, col: GREY, align: "center", max: 1, gap: 24, flex: 0.3 }),
      bBig(ctx, K.fmt(w.w), { p: 28, gap: 48, flex: 1 }),
      bTitle(ctx, w.w === 1 ? "WORD" : "WORDS", { max: 1, p: 6.5, gap: 32, flex: 0.4 }),
      bText(ctx, w.t, { size: 40, wt: 600, max: 3, gap: 50, flex: 1, lh: 1.24 }),
      w.a && w.a.length ? bText(ctx, "by " + w.a.join(", "), { size: 28, col: GREY, max: 1, gap: 14, flex: 0 }) : null,
      bRule(ctx, "-", 40, 1),
      bTotal(ctx, "ON BACKORDER", `${Math.round(st.wipShare * 100)}%`, { p: 10, gap: 44, flex: 0.8 }),
      bText(ctx, "of your fics were still works in progress. Brave.", { size: 30, max: 2, gap: 26, flex: 0.3 }),
      bText(ctx, `${K.plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, { size: 26, col: GREY, max: 2, gap: 22, flex: 0.3 })
    ], 80);
    return C.mint;
  }

  // the months: an itemized log, a bar of asterisks per month and the count; empty months ring up NO SALE
  function months(ctx, st, o, k) {
    const ch = chrome(k), ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0);
    const b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0, max = Math.max(1, ...ms), sum = ms.reduce((a, c) => a + c, 0);
    let y = ch.y0 + 6; const t = bTitle(ctx, st.year === "all" ? "YOUR READING MONTHS" : "YOUR READING YEAR", { max: 1, p: 8.5 }); t.draw(y); y += t.h;
    const sub = `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`;
    let sz = 28; mono(ctx, sz, 400); while (ctx.measureText(sub).width > TW && sz > 22) mono(ctx, --sz, 400);
    const one = ctx.measureText(sub).width <= TW;
    if (one) say(ctx, sub, CX, y + 58, sz, 400, INK, "center");
    else { const sb = bText(ctx, sub, { size: 28, max: 2, align: "center" }); sb.draw(y + 36); y += sb.h - 22; }
    const note = String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.");
    const nb = bText(ctx, note, { size: 22, col: GREY, max: 3 }), noteTop = ch.y1 - nb.h, totY = noteTop - 46;
    y += 118; say(ctx, "MONTH", L, y, 22, 600, GREY); say(ctx, "FICS", R, y, 22, 600, GREY, "right");
    const rh = Math.min(70, (totY - 116 - y) / 12), barX = L + 104, cw = 19.2, cells = Math.floor((R - 116 - barX) / cw);
    ms.forEach((n, i) => {
      const ry = y + (i + 1) * rh, top = i === b && n > 0, col = top ? RED : INK;
      say(ctx, up(K.MONTHS[i]), L, ry, 32, 600, col);
      if (n) { mono(ctx, 32, 600); ctx.fillStyle = col; ctx.fillText("*".repeat(Math.max(1, Math.round(cells * n / max))), barX, ry + 5); }
      else say(ctx, "-- NO SALE --", barX, ry, 24, 400, GREY);
      say(ctx, K.fmt(n), R, ry, 32, 600, col, "right");
    });
    rule(ctx, totY - 64, "=");
    item(ctx, "TOTAL", `${K.fmt(sum)} ${up(unitOf(sum, "fic"))}`, totY, { size: 32, lw: 600 });
    nb.draw(noteTop);
    return C.sun;
  }

  // the reader type: a tear-off coupon with a dashed cut line and scissors
  function scissors(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 40, s / 40); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-12, -9, 7, 0, Math.PI * 2); ctx.moveTo(-5, 9); ctx.arc(-12, 9, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(20, 8); ctx.lineTo(22, 5); ctx.lineTo(-4, -8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, 5); ctx.lineTo(20, -8); ctx.lineTo(22, -5); ctx.lineTo(-4, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function dashedBox(ctx, x, y, w, h) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.setLineDash([18, 12]); ctx.strokeRect(x, y, w, h); ctx.restore(); }
  function type(ctx, st, o, k) {
    const ch = chrome(k), t = st.type, name = t.name.replace(/^The /, ""), writer = st.kind === "writer";
    let y = ch.y0 + 6; const tt = bTitle(ctx, writer ? "YOUR WRITER TYPE" : "YOUR READER TYPE", { max: 1, p: 7.5 }); tt.draw(y); y += tt.h;
    const bx = L - 16, bw = TW + 32, by = y + 56, bh = ch.y1 - by, iw = bw - 80;
    dashedBox(ctx, bx, by, bw, bh);
    ctx.fillStyle = PAPER; ctx.fillRect(bx + 40, by - 24, 66, 48); scissors(ctx, bx + 73, by, 48, INK);
    stack(by + 34, by + bh - 34, [
      blk(52, yy => inverse(ctx, "COUPON", yy + 40, 34), 0, 0),
      bText(ctx, "THE", { size: 30, wt: 600, col: GREY, align: "center", gap: 40, flex: 1 }),
      bTitle(ctx, name, { max: dmFit(name, iw, 2, 13, 5) >= 9.5 ? 2 : 3, p: 13, pMin: 5, maxW: iw, col: RED, gap: 22, flex: 0.3 }),
      bText(ctx, t.line, { size: 32, align: "center", max: 4, maxW: iw, gap: 50, flex: 1 }),
      t.traits.length ? bText(ctx, "WITH A SIDE OF", { size: 22, wt: 600, col: GREY, align: "center", gap: 46, flex: 0.8 }) : null,
      t.traits.length ? bText(ctx, t.traits.join(" · "), { size: 30, wt: 600, align: "center", max: 2, maxW: iw, gap: 14, flex: 0 }) : null,
      bRule(ctx, "-", 44, 1),
      bTitle(ctx, "GOOD FOR ONE MORE CHAPTER", { max: 1, p: 5.5, maxW: iw, gap: 40, flex: 0.6 }),
      bText(ctx, "NO CASH VALUE. VALID ALL NIGHT.", { size: 22, col: GREY, align: "center", gap: 22, flex: 0.2 })
    ], 80);
    return C.paper;
  }

  // the summary: the whole year itemized, then the totals
  function summary(ctx, st, o, k) {
    const ch = chrome(k), writer = st.kind === "writer", yr = st.year;
    const head = yr === "all" ? (writer ? "A WRITING LIFE IN ONE WORK" : "A READING HISTORY IN ONE WORK") : (writer ? `A ${yr} OF WRITING IN ONE WORK` : `A ${yr} IN ONE WORK`);
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    const rows = [["RATING", topR && topR.n ? topR.name : ""], ["FANDOMS", st.fandoms.slice(0, 4).map(f => f.short).join(", ")], ["SHIPS", st.ships.slice(0, 3).map(s => s.name).join(", ")],
      ["CHARACTERS", st.chars.slice(0, 4).map(s => s.name).join(", ")], ["TAGS", st.tags.slice(0, 6).map(s => s.name).join(", ")]].filter(r => r[1]);
    const vx = L + 214, kv = ([a, v], i) => {
      mono(ctx, 29, 400); const ls = K.lines(ctx, v, R - vx, a === "RATING" ? 1 : 2), lh = 38;
      return blk(22 + (ls.length - 1) * lh + 8, y => { say(ctx, a, L, y + 22, 22, 600, GREY); mono(ctx, 29, 400); ctx.fillStyle = INK; ls.forEach((l, j) => ctx.fillText(l, vx, y + 22 + j * lh)); }, i ? 30 : 46, 0.35);
    };
    const stats = writer ? [["WORKS", K.fmt(st.works)], ["WORDS", K.fmt(st.words)], [yr === "all" ? "HITS" : "HITS, ALL-TIME", K.fmt(st.hits)], [yr === "all" ? "KUDOS" : "KUDOS, ALL-TIME", K.fmt(st.kudos)]]
      : [["WORKS", K.fmt(st.works)], ["WORDS", K.fmt(st.words)], [K.lx("VISITS"), K.fmt(st.visits)], ["FANDOMS", K.fmt(st.fandoms.length)]];
    stack(ch.y0, ch.y1, [
      bTitle(ctx, head, { max: 2, p: 7, gap: 6, flex: 0 }),
      ...rows.map(kv),
      bRule(ctx, "-", 36, 1),
      ...stats.map(([a, v], i) => bItem(ctx, a, v, { size: 30, gap: i ? 20 : 40, flex: 0.25 })),
      bRule(ctx, "=", 24, 0.6),
      bTotal(ctx, "TOTAL WORDS", K.fmt(st.words), { p: 7.5, gap: 40, flex: 0.6 }),
      blk(30, y => fitSay(ctx, `${writer ? "WRITER" : "READER"} TYPE: ${up(st.type.name.replace(/^The /, ""))}`, CX, y + 24, 28, 600, INK, "center", TW, 18), 34, 0.5),
      bTitle(ctx, writer ? "THANK YOU FOR WRITING" : "THANK YOU FOR READING", { max: 1, p: 5.5, gap: 44, flex: 1 })
    ], 70);
    return C.ink;
  }

  // writer cards
  function wreach(ctx, st, o, k) {
    const ch = chrome(k);
    const rows = [[st.hits, up(unitOf(st.hits, "hit"))], [st.kudos, "KUDOS"], [st.comments, up(unitOf(st.comments, "comment thread"))], [st.bookmarks, up(unitOf(st.bookmarks, "bookmark"))]];
    if (st.subs) rows.push([st.subs, up(unitOf(st.subs, "subscription"))]);
    const row = ([n, label], i) => {
      const amt = K.fmt(n), p = Math.min(8, 380 / Math.max(1, dmW(amt, 1)));
      return blk(7 * p, y => { const bl = y + 7 * p; mono(ctx, 32, 600); ctx.fillStyle = INK; ctx.fillText(label, L, bl); leader(ctx, L + ctx.measureText(label).width, R - dmW(amt, p) - 6, bl, 32); dm(ctx, amt, R, bl, p, { align: "right", col: i ? INK : RED }); }, i ? 44 : 60, 0.5);
    };
    stack(ch.y0, ch.y1, [
      bTitle(ctx, "YOUR READERS SHOWED UP", { max: 2, p: 8.5, gap: 6, flex: 0 }),
      ...rows.map(row),
      bRule(ctx, "-", 44, 1),
      st.userSubs ? bText(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, { size: 32, wt: 600, align: "center", max: 2, gap: 44, flex: 1 }) : null,
      bText(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, { size: 22, col: GREY, max: 3, gap: 44, flex: 1 })
    ], 80);
    return C.sun;
  }
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
  // the most-read and the best-loved work: the work as an item, then one big number
  function workCard(ctx, k, ttl, w, big, unit, line, note) {
    const ch = chrome(k), fl = fandomLine(w);
    stack(ch.y0, ch.y1, [
      bTitle(ctx, ttl, { max: 2, p: 8.5, gap: 6, flex: 0 }),
      bText(ctx, "ITEM", { size: 22, wt: 600, col: GREY, gap: 50, flex: 1 }),
      bText(ctx, w.t, { size: 42, wt: 600, max: 3, gap: 14, flex: 0, lh: 1.24 }),
      fl ? bText(ctx, fl, { size: 30, wt: 600, col: RED, max: 1, gap: 14, flex: 0 }) : null,
      bRule(ctx, "-", 40, 1),
      bBig(ctx, big, { p: 28, gap: 48, flex: 1 }),
      bTitle(ctx, unit, { max: 1, p: 6.5, gap: 32, flex: 0.4 }),
      bText(ctx, line, { size: 30, wt: 600, align: "center", max: 2, gap: 40, flex: 0.8 }),
      bText(ctx, note, { size: 22, col: GREY, max: 3, gap: 40, flex: 1 })
    ], 90);
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits; if (!w) return C.mint;
    workCard(ctx, k, "YOUR MOST-READ WORK", w, K.fmt(w.h), w.h === 1 ? "HIT" : "HITS", `${K.fmt(w.k)} kudos · ${K.plural(w.cm, "comment thread")} · ${K.plural(w.b, "bookmark")}`,
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`);
    return C.mint;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved; if (!w) return C.paper;
    workCard(ctx, k, "THE ONE THEY LOVED MOST", w, String(Math.round(w.k / w.h * 1000) / 10), "KUDOS PER 100 HITS", `Across all the works on these cards, it was ${st.kph}.`, "Works with fewer than 100 hits are left out.");
    return C.paper;
  }

  F.addStyle("receipt", {
    label: "Receipt",
    files: [["IBM Plex Mono", "IBMPlexMono-Regular.ttf", { weight: "400" }], ["IBM Plex Mono", "IBMPlexMono-SemiBold.ttf", { weight: "600" }]],
    // ink and violet are dark; the light slots are tints. Each slot also names the ground under the receipt (GROUND).
    c: { ink: "#232228", violet: "#33298a", paper: "#fbfaf6", sun: "#ffe07a", coral: "#ffc2b3", mint: "#c2eedb", lilac: "#e5defd", hot: "#c3132f" },
    // IBM Plex Mono (the full font) has the Vietnamese letters, so a Vietnamese line keeps it
    safe: f => /Plex Mono/.test(f.split(",")[0]) ? f : null,
    font(size, weight, role) {
      if (role === "serif") return `400 ${Math.round(size * 0.8)}px ${MONO}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.8)}px ${MONO}`;
      return `400 ${Math.round(size * 0.84)}px ${MONO}`;
    },
    heading(ctx, str, y, k, one) {
      const p = dmFit(str, TW, one ? 1 : 2, 8, 4), ls = dmLines(str, p, TW).slice(0, one ? 1 : 2);
      ls.forEach((l, i) => dm(ctx, l, CX, y + i * p * 10.5, p, { align: "center" }));
      return y + ls.length * p * 10.5;
    },
    frame(ctx, k) {
      const ch = chrome(k), g = GROUND[k.slot] || GROUND.violet;
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const lg = ctx.createLinearGradient(0, 0, W, H); lg.addColorStop(0, "rgba(255,255,255,0.10)"); lg.addColorStop(0.55, "rgba(255,255,255,0)"); lg.addColorStop(1, "rgba(0,0,0,0.16)");
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
      progress(ctx, k);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 18; stripPath(ctx, ch.top, ch.bot, k.id); ctx.fillStyle = PAPER; ctx.fill(); ctx.restore();
      ctx.save(); stripPath(ctx, ch.top, ch.bot, k.id); ctx.clip();
      // the long edges curl a little; thermal streaks run down the paper
      const eg = ctx.createLinearGradient(X0, 0, X1, 0); eg.addColorStop(0, "rgba(70,65,60,0.13)"); eg.addColorStop(0.05, "rgba(70,65,60,0)"); eg.addColorStop(0.95, "rgba(70,65,60,0)"); eg.addColorStop(1, "rgba(70,65,60,0.15)");
      ctx.fillStyle = eg; ctx.fillRect(X0, ch.top - 20, X1 - X0, ch.bot - ch.top + 40);
      const r = K.rng("streak:" + k.id);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = `rgba(90,90,100,${0.02 + r() * 0.035})`; ctx.fillRect(X0 + 20 + r() * (X1 - X0 - 40), ch.top, 1 + r() * 12, ch.bot - ch.top); }
      // the last receipt in the stack reaches the coloured stripe that warns the roll is running out
      if (k.id === "summary" || k.id === "wsummary") { const sg = ctx.createLinearGradient(0, ch.top + 700, 0, ch.bot); sg.addColorStop(0, "rgba(226,64,120,0)"); sg.addColorStop(0.35, "rgba(226,64,120,0.26)"); sg.addColorStop(1, "rgba(226,64,120,0.3)"); ctx.fillStyle = sg; ctx.fillRect(X1 - 30, ch.top + 700, 14, ch.bot - ch.top - 700); }
      ctx.restore();
      header(ctx, k, ch); footer(ctx, k, ch);
    },
    // a dirty print head leaves a few pale lines through the printing
    over(ctx, k) {
      const ch = chrome(k), r = K.rng("fade:" + k.id); ctx.fillStyle = PAPER;
      for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.28 + r() * 0.12; ctx.fillRect(L + r() * TW, ch.top + 20, 1.5 + r() * 1.5, ch.bot - ch.top - 40); }
      ctx.globalAlpha = 1;
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, rr, shadow) { ctx.fillStyle = PAPER; ctx.fillRect(x, y, w, h); dashedBox(ctx, x, y, w, h); if (shadow) scissors(ctx, x + 40, y, 40, INK); },
    rank,
    cards: { cover, numbers, fandoms, ships, characters, tags, ratings, reread, longhaul, months, type, summary,
      wcover: cover, wwords, wreach, wtop, wloved, wfandoms, wships, wchars, wsummary: summary }
  });
})();
