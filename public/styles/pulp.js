/* Pulp Paperback: every card is the cover (or back cover) of a lurid mid-century paperback lying on a dark desk. Worn,
   rounded corners with the yellowed page block showing through, a creased spine fold on the left, scuffs, a series number
   and a price roundel, huge condensed titles printed in two inks with a solid block shadow, flat cover art in three inks
   (moon, skyline, rain, a lamppost, a heart, lightning). Ranked lists are a pile of spines ("Also in this series"), the
   year is a shelf of twelve paperbacks, the ratings are five little covers on a rack, the numbers card is the back cover.
   Generic genre pastiche only: no publisher's name, mark, cover layout or artwork. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2;
  const ANTON = "Anton, 'Bricolage Grotesque', sans-serif", BEBAS = "'Bebas Neue', 'Bricolage Grotesque', sans-serif";
  const ABRIL = "'Abril Fatface', Literata, Georgia, serif", LIT = "Literata, Georgia, serif";
  // the inks
  const BLACK = "#16120f", RED = "#a8161b", YEL = "#f5c518", CREAM = "#f2e3bf", TEAL = "#2a9d95", ORANGE = "#ee7f2d", PINK = "#f4a7a3";
  const DEEP = "#7d0f13", DESK = "#261e1a", PAGES = "#e3cf9c";
  // the book on the desk (its spine is on the left); content stays inside x 96..984
  const BX = 30, BY = 26, BW = W - 62, BH = H - 54, BB = BY + BH, BRX = BX + BW;
  const dark = c => c === C.ink || c === C.violet;
  // the card's background slot, needed before the frame knows it: draw() runs the content first
  const DEF = { cover: "violet", wcover: "violet", numbers: "mint", wwords: "mint", fandoms: "sun", wfandoms: "sun", ships: "lilac", wships: "lilac",
    characters: "coral", wchars: "coral", tags: "ink", ratings: "paper", reread: "violet", longhaul: "sun", months: "mint", type: "ink",
    summary: "coral", wsummary: "coral", wreach: "sun", wtop: "violet", wloved: "mint" };
  const slotOf = k => (k && (k.hint || DEF[k.id])) || "paper";
  // title inks for each background: [first fill, its shadow, second fill, its shadow]
  const TITLE = { violet: [YEL, BLACK, CREAM, BLACK], ink: [YEL, RED, CREAM, RED], sun: [RED, BLACK, BLACK, RED], coral: [BLACK, CREAM, DEEP, CREAM],
    mint: [BLACK, CREAM, BLACK, YEL], lilac: [RED, BLACK, BLACK, RED], paper: [RED, BLACK, BLACK, RED] };
  let cur = null; // the card being drawn (for panel(), which isn't given it)
  // The guard redraws a line in the phone's font when it holds a letter outside Latin-1 (same test as cards.js), so a
  // wrapped name could change face line by line ("Tuyết rơi" plain, "không" in Abril). Each word of such a name gets an
  // invisible combining grapheme joiner (U+034F, default-ignorable, outside that range) so all its lines fall back together.
  const LATIN = /^[\u0000-\u00ff\u0131\u0152\u0153\u02bb\u02bc\u02c6\u02da\u02dc\u0304\u0308\u2000-\u206f\u20ac\u2122\u2190-\u22ff\ufeff]*$/;
  const uni = v => { const t = String(v == null ? "" : v); return LATIN.test(t) ? t : t.split(/\s+/).filter(Boolean).map(x => x + "\u034F").join(" "); };

  // letter-spaced capitals for fixed English text only (user data is always drawn whole, so the fallback font applies)
  function spaced(ctx, str, x, y, gap, align) {
    const cs = [...str], ws = cs.map(ch => ctx.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, cs.length - 1);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x; const al = ctx.textAlign; ctx.textAlign = "left";
    cs.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + gap; });
    ctx.textAlign = al; return total;
  }
  // a title printed in two inks: the letters, and a solid block shadow stepped out down and to the right
  function blockText(ctx, str, x, y, fill, shade, depth, maxW) {
    const put = (a, b) => maxW ? ctx.fillText(str, a, b, maxW) : ctx.fillText(str, a, b);
    ctx.fillStyle = shade; for (let d = depth; d > 0.5; d -= 1.5) put(x + d, y + d);
    ctx.fillStyle = fill; put(x, y);
  }
  // shrink a font until str fits maxW (user data is never chopped mid-word)
  function fitFont(ctx, str, maxW, size, min, face, pre) {
    let s = size; ctx.font = `${pre || ""}${s}px ${face}`;
    while (ctx.measureText(str).width > maxW && s > min) { s -= 2; ctx.font = `${pre || ""}${s}px ${face}`; }
    return s;
  }

  // ── cover art: flat shapes in two or three inks ──
  function moon(ctx, x, y, rad, col, pit) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    if (pit) { ctx.fillStyle = pit; [[-0.3, -0.25, 0.2], [0.28, 0.1, 0.14], [-0.05, 0.4, 0.1]].forEach(([a, b, s]) => { ctx.beginPath(); ctx.arc(x + a * rad, y + b * rad, s * rad, 0, TAU); ctx.fill(); }); }
  }
  function cloud(ctx, x, y, w, col) { // a flat streak of cloud
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, w * 0.13, w * 0.065); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + w * 0.18, y - w * 0.09, w * 0.55, w * 0.13, w * 0.065); ctx.fill();
  }
  function rain(ctx, x0, y0, x1, y1, n, col, alpha, r) {
    ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = alpha; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = 30 + r() * 50; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.28, y + l); }
    ctx.stroke(); ctx.restore();
  }
  // a skyline standing on base, up to top; a few windows lit
  function skyline(ctx, x0, x1, base, top, col, win, r) {
    let x = x0; const hh = base - top;
    ctx.fillStyle = col;
    const blds = [];
    while (x < x1) { const w = 60 + r() * 90, h = hh * (0.35 + r() * 0.65); blds.push([x, w, h]); ctx.fillRect(x, base - h, w + 1, h);
      if (r() < 0.3) { ctx.fillRect(x + w / 2 - 3, base - h - hh * 0.12, 6, hh * 0.12); } // a mast
      else if (r() < 0.3) { ctx.beginPath(); ctx.moveTo(x + w * 0.2, base - h); ctx.lineTo(x + w * 0.5, base - h - hh * 0.1); ctx.lineTo(x + w * 0.8, base - h); ctx.fill(); }
      x += w; }
    if (!win) return;
    ctx.fillStyle = win;
    blds.forEach(([bx, w, h]) => { for (let wy = base - h + 22; wy < base - 26; wy += 34) for (let wx = bx + 14; wx < bx + w - 20; wx += 24) if (r() < 0.22) ctx.fillRect(wx, wy, 10, 15); });
  }
  function heart(ctx, x, y, s, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.42);
    ctx.bezierCurveTo(x - s * 0.15, y + s * 0.3, x - s * 0.55, y + s * 0.05, x - s * 0.5, y - s * 0.2);
    ctx.bezierCurveTo(x - s * 0.45, y - s * 0.48, x - s * 0.08, y - s * 0.5, x, y - s * 0.24);
    ctx.bezierCurveTo(x + s * 0.08, y - s * 0.5, x + s * 0.45, y - s * 0.48, x + s * 0.5, y - s * 0.2);
    ctx.bezierCurveTo(x + s * 0.55, y + s * 0.05, x + s * 0.15, y + s * 0.3, x, y + s * 0.42); ctx.fill();
  }
  function bolt(ctx, x, y, s, col, rot) { // a lightning bolt, about s tall, its tip at the bottom
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = col; ctx.beginPath();
    [[0.08, -0.5], [0.3, -0.5], [0.12, -0.08], [0.3, -0.08], [-0.12, 0.5], [0.0, 0.04], [-0.18, 0.04]].forEach(([a, b], i) => i ? ctx.lineTo(a * s, b * s) : ctx.moveTo(a * s, b * s));
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // a street lamp: pole, arm, lantern, and the cone of light it throws on the wet street
  function lamp(ctx, x, top, base, col, glow) {
    const lx = x - 104, ly = top + 26;
    ctx.save(); ctx.globalAlpha = 0.24; ctx.fillStyle = glow; ctx.beginPath(); ctx.moveTo(lx - 18, ly + 66); ctx.lineTo(lx + 18, ly + 66); ctx.lineTo(lx + 230, base); ctx.lineTo(lx - 300, base); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = col; ctx.fillRect(x - 9, top + 40, 18, base - top - 40);
    ctx.beginPath(); ctx.moveTo(x - 30, base); ctx.lineTo(x - 13, base - 90); ctx.lineTo(x + 13, base - 90); ctx.lineTo(x + 30, base); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x, top + 60); ctx.quadraticCurveTo(x, top - 6, lx + 4, top + 4); ctx.stroke();
    ctx.fillRect(lx - 2, top, 8, 26);
    ctx.beginPath(); ctx.moveTo(lx - 34, ly + 4); ctx.lineTo(lx + 34, ly + 4); ctx.lineTo(lx + 16, ly - 14); ctx.lineTo(lx - 16, ly - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = glow; ctx.beginPath(); ctx.moveTo(lx - 26, ly + 4); ctx.lineTo(lx + 26, ly + 4); ctx.lineTo(lx + 17, ly + 64); ctx.lineTo(lx - 17, ly + 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(lx - 20, ly + 62, 40, 9);
  }

  // ── the book ──
  function coverPath(ctx, x, y, w, h, s) { ctx.beginPath(); ctx.roundRect(x, y, w, h, [6 * s, 30 * s, 36 * s, 8 * s]); }
  // a paperback cover at any size: page block, cover ink, fold, worn corners and edges. s scales the wear.
  function book(ctx, x, y, w, h, ink, s, r, shadow) {
    const d = ink === BLACK || ink === RED || ink === DEEP;
    ctx.save(); if (shadow) { ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 26 * s; ctx.shadowOffsetX = 8 * s; ctx.shadowOffsetY = 12 * s; }
    ctx.fillStyle = PAGES; ctx.fillRect(x + 2, y + 2, w - 2, h - 2); ctx.restore();
    // page edges where the corners have worn away
    ctx.strokeStyle = "rgba(120,86,30,0.45)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < 6; i++) { const o = 4 + i * 4 * s; ctx.moveTo(x + w - 46 * s, y + o); ctx.lineTo(x + w - o * 0.4, y + o); ctx.moveTo(x + w - 46 * s, y + h - o); ctx.lineTo(x + w - o * 0.4, y + h - o); }
    ctx.stroke();
    ctx.save(); coverPath(ctx, x, y, w, h, s); ctx.fillStyle = ink; ctx.fill(); ctx.clip();
    // uneven ink on cheap stock: broad faint blotches
    for (let i = 0; i < 5; i++) { const px = x + r() * w, py = y + r() * h, rad = (160 + r() * 260) * s, g = ctx.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, r() < 0.5 ? "rgba(255,248,230,0.07)" : "rgba(40,20,0,0.07)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
    ctx.restore();
    return d;
  }
  // wear drawn over a cover: the spine fold, rubbed corners and edges, scuffs (x, y, w, h: the cover)
  function wear(ctx, x, y, w, h, ink, s, r, full) {
    const d = ink === BLACK || ink === RED || ink === DEEP, rub = d ? "246,234,206" : "110,78,30";
    ctx.save(); coverPath(ctx, x, y, w, h, s); ctx.clip();
    // the fold where the cover bends round the spine
    const fx = x + 36 * s;
    ctx.fillStyle = d ? "rgba(0,0,0,0.22)" : "rgba(70,40,0,0.08)"; ctx.fillRect(x, y, fx - x, h);
    ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.fillRect(fx, y, 3 * s, h); ctx.fillStyle = "rgba(255,250,235,0.22)"; ctx.fillRect(fx + 3 * s, y, 2 * s, h);
    // corners rubbed down to the board
    [[x + w, y, 1], [x + w, y + h, 1.15], [x, y + h, 0.6], [x, y, 0.5]].forEach(([cx, cy, k]) => {
      const rad = 70 * s * k, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(${rub},${d ? 0.75 : 0.32})`); g.addColorStop(0.5, `rgba(${rub},${d ? 0.25 : 0.12})`); g.addColorStop(1, `rgba(${rub},0)`);
      ctx.fillStyle = g; ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    });
    // rubbed edges, broken and uneven
    const dash = []; for (let i = 0; i < 14; i++) dash.push((8 + r() * 70) * s, (6 + r() * 40) * s);
    ctx.setLineDash(dash); ctx.strokeStyle = `rgba(${rub},${d ? 0.5 : 0.28})`; ctx.lineWidth = 7 * s; coverPath(ctx, x, y, w, h, s); ctx.stroke(); ctx.setLineDash([]);
    if (full) { // scuffs across the cover
      ctx.strokeStyle = `rgba(${rub},1)`; ctx.lineCap = "round";
      for (let i = 0; i < 7; i++) { const px = x + 80 + r() * (w - 160), py = y + 200 + r() * (h - 400), l = 50 + r() * 120, a = (r() - 0.5) * 0.8;
        ctx.globalAlpha = d ? 0.1 + r() * 0.08 : 0.07 + r() * 0.05; ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + l / 2, py + Math.sin(a) * l * 0.3 + 8, px + l * Math.cos(a), py + l * Math.sin(a)); ctx.stroke(); }
      ctx.globalAlpha = 1;
      if (!d) { ctx.fillStyle = "rgba(120,80,20,0.22)"; for (let i = 0; i < 16; i++) { const e = r() < 0.5, px = e ? x + 40 + r() * 70 : x + w - 20 - r() * 90, py = y + r() * h; ctx.beginPath(); ctx.arc(px, py, 1.2 + r() * 2.6, 0, TAU); ctx.fill(); } }
    }
    ctx.restore();
  }
  // reading creases where the cover was bent back at the spine: pale broken lines from the left edge
  function creases(ctx, x, y, h, s, n, r) {
    ctx.save(); ctx.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const py = y + 60 * s + r() * (h - 120 * s), l = (14 + r() * 34) * s, j = (r() - 0.5) * 10 * s;
      ctx.strokeStyle = "rgba(255,248,228,0.55)"; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + l * 0.5, py + j * 0.4); ctx.lineTo(x + l, py + j); ctx.stroke();
      ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(x, py + 2.5 * s); ctx.lineTo(x + l * 0.5, py + 2.5 * s + j * 0.4); ctx.lineTo(x + l, py + 2.5 * s + j); ctx.stroke();
    }
    ctx.restore();
  }
  function roundel(ctx, cx, cy, rad, fill, ring, inner) {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
    ctx.strokeStyle = ring; ctx.lineWidth = Math.max(3, rad * 0.07); ctx.stroke();
    ctx.strokeStyle = inner || ring; ctx.lineWidth = Math.max(1.5, rad * 0.03); ctx.beginPath(); ctx.arc(cx, cy, rad * 0.86, 0, TAU); ctx.stroke();
  }
  // the imprint mark: an open book in a ring (abstract, no animal)
  function emblem(ctx, cx, cy, s, col) {
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, s, 0, TAU); ctx.stroke();
    ctx.fillStyle = col; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(cx + sd * 3, cy + s * 0.34); ctx.quadraticCurveTo(cx + sd * s * 0.3, cy + s * 0.16, cx + sd * s * 0.62, cy + s * 0.3);
      ctx.lineTo(cx + sd * s * 0.62, cy - s * 0.28); ctx.quadraticCurveTo(cx + sd * s * 0.3, cy - s * 0.42, cx + sd * 3, cy - s * 0.24); ctx.closePath(); ctx.fill(); });
  }

  // ── title ──
  function heading(ctx, str, y, k, one) {
    cur = k || cur;
    const [a, sa, b, sb] = TITLE[slotOf(k)] || TITLE.paper, s = str.toUpperCase(), maxW = W - 2 * M - 40;
    let size = one ? 104 : 98, ls;
    for (;;) { ctx.font = `${size}px ${ANTON}`; ls = K.lines(ctx, s, maxW, 9); if (ls.length <= (one ? 1 : 2) || size <= 56) break; size -= 4; }
    ls = K.lines(ctx, s, maxW, one ? 1 : 2);
    const depth = Math.max(4, Math.round(size * 0.07));
    ctx.save(); ctx.translate(M, y); ctx.rotate(-0.03); ctx.textAlign = "left";
    if (ls.length === 1) { // one line: the last word in the second ink
      const ws = ls[0].split(" "), last = ws.length > 1 ? ws.pop() : "", first = ws.join(" ");
      blockText(ctx, first, 0, 0, a, sa, depth);
      if (last) blockText(ctx, last, ctx.measureText(first + " ").width, 0, b, sb, depth);
    } else ls.forEach((l, i) => blockText(ctx, l, 0, i * 100, i ? b : a, i ? sb : sa, depth));
    ctx.restore();
    return y + ls.length * 100;
  }

  // ── frame: desk, book, header (series number, progress, whose Wrapped, price), footer ──
  function frame(ctx, k) {
    const r = K.rng("frame:" + k.id), st = k.st, fg = k.fg, slot = k.slot || "paper";
    ctx.fillStyle = DESK; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,230,190,0.06)"; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 24; i++) { const yy = r() * H, xx = r() * W; ctx.moveTo(xx - 320, yy); ctx.bezierCurveTo(xx - 100, yy + 7, xx + 100, yy - 7, xx + 320, yy + 3); }
    ctx.stroke();
    book(ctx, BX, BY, BW, BH, k.bg, 1, r, true);
    ctx.save(); coverPath(ctx, BX, BY, BW, BH, 1); ctx.clip(); art(ctx, k, r); ctx.restore();
    wear(ctx, BX, BY, BW, BH, k.bg, 1, r, true);
    // series number and progress: a row of little spines on a shelf, the cards seen so far filled in
    ctx.fillStyle = fg; ctx.font = `40px ${BEBAS}`;
    const sw = spaced(ctx, st.year === "all" ? "ALL-TIME EDITION" : `NO. ${st.year}`, M, 100, 3);
    const n = k.total, x0 = M + sw + 30; let x = x0; const pr = K.rng("progress");
    for (let i = 0; i < n; i++) { const h = 24 + Math.floor(pr() * 4) * 4;
      if (i <= k.idx) { ctx.globalAlpha = 1; ctx.fillRect(x, 100 - h, 11, h); } else { ctx.globalAlpha = 0.5; ctx.strokeStyle = fg; ctx.lineWidth = 2; ctx.strokeRect(x + 1, 101 - h, 9, h - 2); }
      x += 16; }
    ctx.globalAlpha = 1; ctx.fillRect(x0 - 5, 101, x - x0 + 5, 3);
    // whose Wrapped: user data, so drawn whole and shrunk to fit
    const hw = W - M - 250; fitFont(ctx, k.head, hw, 40, 20, BEBAS); ctx.fillText(k.head, M, 164, hw);
    // the price
    const onY = slot === "sun", pf = onY ? RED : YEL, pi = onY ? CREAM : BLACK;
    ctx.save(); ctx.translate(W - 154, 122); ctx.rotate(-0.12); roundel(ctx, 0, 0, 66, pf, BLACK, pi);
    ctx.fillStyle = pi; ctx.textAlign = "center"; ctx.font = `66px ${ANTON}`; ctx.fillText("25¢", 0, 25); ctx.restore();
    // footer
    ctx.fillStyle = fg; ctx.font = `30px ${BEBAS}`; spaced(ctx, "COMPLETE AND UNABRIDGED", M, k.opts.clean ? 1848 : 1794, 5);
    if (!k.opts.clean) { ctx.font = `50px ${BEBAS}`; spaced(ctx, "FICWRAPPED.YANSQUARED.COM", M, 1852, 2); }
    emblem(ctx, W - 146, 1814, 38, fg);
  }
  // cover art behind the cards that keep the original layout; the ranked lists say where they ended
  function art(ctx, k, r) {
    const id = k.id, top = Math.max(900, (k.listEnd || 1400) + 40), base = 1746;
    if (id === "fandoms" || id === "wfandoms") {
      const hh = Math.min(520, base - top); if (hh < 90) return;
      moon(ctx, W - 300, base - hh * 0.72, Math.min(130, hh * 0.38), CREAM, "rgba(0,0,0,0.06)");
      skyline(ctx, BX + 38, BRX, base, base - hh, BLACK, YEL, K.rng("sky" + id));
    } else if (id === "ships" || id === "wships") {
      const hh = Math.min(460, base - top); if (hh < 90) return;
      const s = hh * 0.95, cx = W / 2 + 120, cy = base - hh / 2 + 10;
      heart(ctx, cx + 14, cy + 14, s, BLACK); heart(ctx, cx, cy, s, RED);
      bolt(ctx, cx + s * 0.04, cy - s * 0.02, s * 0.9, CREAM, 0.12);
      heart(ctx, cx - s * 0.62, cy + s * 0.12, s * 0.3, RED);
    } else if (id === "characters" || id === "wchars") {
      ctx.save(); ctx.globalAlpha = 0.26; ctx.fillStyle = CREAM;
      [[320, -0.3], [800, 0.3]].forEach(([bx, a]) => { ctx.save(); ctx.translate(bx, base); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(150, -1900); ctx.lineTo(-150, -1900); ctx.closePath(); ctx.fill(); ctx.restore(); });
      ctx.restore();
      const hh = Math.min(300, base - top); if (hh >= 90) skyline(ctx, BX + 38, BRX, base, base - hh, BLACK, null, K.rng("sky" + id));
    } else if (id === "type") { // searchlights over the city
      ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = CREAM;
      [[260, -0.42], [820, 0.42]].forEach(([bx, a]) => { ctx.save(); ctx.translate(bx, 1760); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(170, -1900); ctx.lineTo(-170, -1900); ctx.closePath(); ctx.fill(); ctx.restore(); });
      ctx.restore();
      const hh = Math.min(320, base - top); if (hh >= 120) skyline(ctx, BX + 38, BRX, base, base - hh, DEEP, YEL, K.rng("sky" + id));
    } else if (id === "longhaul") { // a road novel: the road runs off to the sun, telephone poles along it
      const hh = base - top; if (hh < 200) return;
      const hz = top + Math.round(hh * 0.42), vx = W / 2 + 70, sr = Math.min(180, hz - top - 10), gb = base + 8;
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(vx, hz, sr, Math.PI, 0); ctx.fill();
      ctx.fillStyle = BLACK; ctx.fillRect(BX, hz, BW, gb - hz);
      ctx.beginPath(); ctx.moveTo(vx + 196, hz + 1); ctx.lineTo(vx + 236, hz - 44); ctx.lineTo(vx + 352, hz - 44); ctx.lineTo(vx + 380, hz - 20); ctx.lineTo(vx + 420, hz - 20); ctx.lineTo(vx + 446, hz + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = CREAM; ctx.beginPath(); ctx.moveTo(vx - 5, hz); ctx.lineTo(vx + 5, hz); ctx.lineTo(vx + 340, gb); ctx.lineTo(vx - 340, gb); ctx.closePath(); ctx.fill();
      ctx.fillStyle = BLACK; let t = 0.06; // the centre line: dashes that grow as they come near
      while (t < 1) { const t2 = Math.min(1, t + 0.05 + 0.16 * t), y1 = hz + (gb - hz) * t, y2 = hz + (gb - hz) * t2, w1 = 1 + 9 * t, w2 = 1 + 9 * t2;
        ctx.beginPath(); ctx.moveTo(vx - w1, y1); ctx.lineTo(vx + w1, y1); ctx.lineTo(vx + w2, y2); ctx.lineTo(vx - w2, y2); ctx.closePath(); ctx.fill(); t = t2 + 0.04 + 0.12 * t2; }
      const nx = BX + 150, nb = base - 20, H0 = nb - top - 16, fx = vx - 60;
      const ps = [1, 0.62, 0.4, 0.26, 0.17, 0.11].map(s => [fx + (nx - fx) * s, hz + (nb - hz) * s, H0 * s, s]);
      ps.forEach(([px, pb, ph, s]) => { const lw = Math.max(2, 13 * s); ctx.fillRect(px - lw / 2, pb - ph, lw, ph); ctx.fillRect(px - 46 * s, pb - ph + 22 * s, 92 * s, Math.max(2, 9 * s)); });
      ctx.strokeStyle = BLACK; ctx.lineWidth = 2;
      [-40, 40].forEach(off => { ctx.beginPath(); ps.forEach(([px, pb, ph, s], i) => { const x = px + off * s, y = pb - ph + 26 * s;
        if (!i) ctx.moveTo(x, y); else { const [qx, qb, qh, qs] = ps[i - 1], x0 = qx + off * qs, y0 = qb - qh + 26 * qs; ctx.quadraticCurveTo((x0 + x) / 2, Math.max(y0, y) + 18 * qs, x, y); } }); ctx.stroke(); });
    }
  }

  F.addStyle("pulp", {
    label: "Pulp Paperback",
    files: [["Anton", "Anton-Regular.ttf"], ["Bebas Neue", "BebasNeue-Regular.ttf"], ["Abril Fatface", "AbrilFatface-Regular.ttf"]],
    // ink: black, violet: blood red (the dark covers); paper: aged stock, sun: pulp yellow, coral: sunset orange, mint: teal, lilac: romance pink
    c: { ink: BLACK, violet: RED, paper: CREAM, sun: YEL, coral: ORANGE, mint: TEAL, lilac: PINK, hot: "#9e1519" },
    // the display faces are Latin only: a line in another script is drawn whole in the phone's own font, in bold (as Zine does)
    safe: (f, d) => /^\d+px (Anton|["']?Bebas|["']?Abril)/.test(f) ? "700 " + d(f) : null, // the browser hands the font back with "double" quotes
    font(size, weight, role, italic) {
      if (role === "serif") return `italic ${Math.round(size * 0.94)}px ${LIT}`;
      if (weight >= 800) return `${Math.round(size * 0.88)}px ${ANTON}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.9)}px ${LIT}`;
      return `${Math.round(size * 0.9)}px ${LIT}`;
    },
    heading,
    frame,
    over(ctx, k) { creases(ctx, BX, BY, BH, 1, 9, K.rng("crease" + k.id)); },
    mark(ctx, x, y, s) { emblem(ctx, x + s, y + s, s, C.ink); },
    // a blurb box: flat colour, a black rule with a thin inner rule; a sticker gets a solid offset shadow
    panel(ctx, x, y, w, h, fill, rr, shadow) {
      const sl = slotOf(cur);
      if (shadow) { ctx.fillStyle = sl === "ink" ? RED : BLACK; ctx.fillRect(x + 14, y + 14, w, h); }
      ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = BLACK; ctx.lineWidth = 5; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 2; ctx.strokeRect(x + 11, y + 11, w - 22, h - 22);
    },
    rank(ctx, list, y, fg, accent, o, k) { return pile(ctx, list, y, fg, o, k); },
    cards: {}
  });
  const S = F.STYLES.pulp;

  // ── ranked lists: "Also in this series", a loose pile of paperbacks seen spine-on; a thicker book is a bigger count ──
  const SPINES = [RED, BLACK, CREAM, TEAL, YEL, ORANGE];
  const onInk = c => c === RED || c === BLACK || c === DEEP ? CREAM : BLACK;
  // a spine lying flat, in local coordinates: x 0..len, y -T/2..T/2
  function flatSpine(ctx, len, T, ink, r) {
    const tc = onInk(ink);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.38)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 7; ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect(0, -T / 2, len, T, 8); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, -T / 2, len, T, 8); ctx.clip();
    const g = ctx.createLinearGradient(0, -T / 2, 0, T / 2); g.addColorStop(0, "rgba(255,255,255,0.22)"); g.addColorStop(0.16, "rgba(255,255,255,0)"); g.addColorStop(0.78, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.26)");
    ctx.fillStyle = g; ctx.fillRect(0, -T / 2, len, T);
    // creases across the spine where it was bent open, and rubbed ends
    ctx.strokeStyle = tc === CREAM ? "rgba(255,245,220,0.32)" : "rgba(255,255,255,0.6)"; ctx.lineWidth = 2;
    for (let c = 0; c < 5; c++) { const cx = 110 + r() * (len - 150); ctx.beginPath(); ctx.moveTo(cx, -T / 2 + 2); ctx.lineTo(cx + (r() - 0.5) * 8, -T / 2 + T * (0.2 + r() * 0.55)); ctx.stroke(); }
    ctx.fillStyle = tc === CREAM ? "rgba(255,240,210,0.22)" : "rgba(90,60,20,0.18)"; ctx.fillRect(0, -T / 2, 7, T); ctx.fillRect(len - 7, -T / 2, 7, T);
    ctx.restore();
    return tc;
  }
  function pile(ctx, list, y, fg, o, k) {
    cur = k || cur;
    const items = list.slice(0, o.n), max = Math.max(1, items[0] ? items[0].n : 1), r = K.rng("pile" + (k ? k.id : "")), bg = C[slotOf(k)];
    const inks = SPINES.filter(c => c !== bg);
    ctx.fillStyle = fg; ctx.font = `34px ${BEBAS}`; spaced(ctx, "ALSO IN THIS SERIES", M, y + 30, 5);
    let sy = y + 64;
    items.forEach((x, i) => {
      const ink = inks[(i * 2 + 1) % inks.length], len = W - 2 * M - 24 - Math.round(r() * 56), sx = M - 6 + Math.round(r() * 30), rot = (r() - 0.5) * 0.034;
      const dr = 40, nameX = 2 * dr + 40, endW = 128, nameW = len - nameX - endW - 14;
      const label = uni(String(o.label(x)).toUpperCase());
      let size = Math.min(46, Math.round(o.size * 0.86)), ls;
      for (;;) { ctx.font = `${size}px ${ANTON}`; ls = K.lines(ctx, label, nameW, 9); if (ls.length <= 2 || size <= 32) break; size -= 2; }
      ls = K.lines(ctx, label, nameW, 2);
      const lh = Math.round(size * 1.08), T = Math.max(ls.length * lh + 38, Math.round(90 + 70 * x.n / max));
      ctx.save(); ctx.translate(sx, sy + T / 2); ctx.rotate(rot);
      const tc = flatSpine(ctx, len, T, ink, r);
      // the series number on a disc at the head of the spine
      const df = tc === CREAM ? YEL : BLACK, dt = df === YEL ? BLACK : YEL;
      ctx.fillStyle = df; ctx.beginPath(); ctx.arc(dr + 18, 0, dr, 0, TAU); ctx.fill();
      ctx.strokeStyle = dt; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(dr + 18, 0, dr - 6, 0, TAU); ctx.stroke();
      ctx.fillStyle = dt; ctx.textAlign = "center"; ctx.font = `17px ${BEBAS}`; ctx.fillText("NO.", dr + 18, -13);
      ctx.font = `40px ${ANTON}`; ctx.fillText(String(i + 1), dr + 18, 25);
      // the count at the foot, where the imprint would go
      const cx = len - endW / 2 - 6;
      ctx.fillStyle = tc; fitFont(ctx, K.fmt(x.n), endW - 16, 50, 26, ANTON); ctx.fillText(K.fmt(x.n), cx, 12);
      ctx.font = `22px ${BEBAS}`; ctx.fillText((x.n === 1 ? o.unit : o.unit + "s").toUpperCase(), cx, 40);
      ctx.fillRect(len - endW - 10, -T / 2 + 14, 2, T - 28);
      ctx.textAlign = "left"; ctx.font = `${size}px ${ANTON}`;
      const ty = -(ls.length - 1) * lh / 2 + size * 0.37;
      ls.forEach((l, j) => ctx.fillText(l, nameX, ty + j * lh));
      ctx.restore();
      sy += T + 18;
    });
    if (k) k.listEnd = sy;
    return sy + 10;
  }

  // ── cover: a night street in the rain under the title ──
  // the year is printed in two inks split across the letters, yellow over amber, with a black block shadow
  const AMBER = "#f39130";
  function splitFill(ctx, size, top, bottom, at) { const g = ctx.createLinearGradient(0, -size * 0.86, 0, 0); g.addColorStop(0, top); g.addColorStop(at, top); g.addColorStop(at, bottom); g.addColorStop(1, bottom); return g; }
  S.cards.cover = function (ctx, st, o, k) {
    cur = k; const writer = st.kind === "writer", r = K.rng("cover" + st.kind);
    // art first: it sits under the type
    ctx.save(); ctx.beginPath(); ctx.rect(BX + 40, BY, BW - 40, BH); ctx.clip();
    moon(ctx, 280, 1100, 112, CREAM, "rgba(120,20,20,0.12)"); cloud(ctx, 400, 1214, 240, DEEP);
    skyline(ctx, BX + 40, BRX, 1612, 1330, DEEP, null, K.rng("cv-sky"));
    ctx.fillStyle = BLACK; ctx.fillRect(BX, 1612, BW, 140);
    lamp(ctx, 880, 990, 1612, BLACK, YEL);
    rain(ctx, BX + 40, 940, BRX, 1600, 90, CREAM, 0.32, K.rng("cv-rain"));
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = YEL; for (let i = 0; i < 9; i++) { const yy = 1630 + i * 12, w = 200 - i * 14; ctx.fillRect(776 - w / 2 + (r() - 0.5) * 30, yy, w, 4); } ctx.restore();
    ctx.restore();
    // a melodramatic tagline from the real numbers
    ctx.fillStyle = CREAM; ctx.font = `italic 46px ${LIT}`;
    const tag = `${K.fmt(st.works)} ${writer ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "fic" : "fics")}. One ${writer ? "writer" : "reader"}. No regrets.`;
    ctx.fillText(tag, M, 262, W - 2 * M);
    // whose
    const who = o.user ? `${o.user}'s` : "Your"; fitFont(ctx, who, W - 2 * M, 80, 34, ABRIL); ctx.fillStyle = CREAM; ctx.fillText(who, M, 352, W - 2 * M);
    // the title
    const yr = st.year === "all" ? "EVER" : String(st.year);
    ctx.save(); ctx.translate(M - 6, 790); ctx.rotate(-0.045);
    const s = fitFont(ctx, yr, W - 2 * M - 40, 400, 160, ANTON); blockText(ctx, yr, 0, 0, splitFill(ctx, s, YEL, AMBER, 0.54), BLACK, Math.round(s * 0.045));
    ctx.font = `108px ${ANTON}`; blockText(ctx, writer ? "ON AO3, WRITTEN." : "ON AO3, WRAPPED.", 6, 132, CREAM, BLACK, 7);
    ctx.restore();
    // the blurb box
    ctx.save(); ctx.translate(M, 1206); ctx.rotate(-0.03);
    const line = writer ? `${K.plural(st.works, "work")}, ${K.fmt(st.words)} words and one very busy keyboard.` : `${K.fmt(st.words)} words and one very full ${K.lx("History")} page.`;
    ctx.font = `600 38px ${LIT}`; const ls = K.lines(ctx, line, 470, 4), bh = 60 + ls.length * 50;
    ctx.fillStyle = BLACK; ctx.fillRect(12, 12, 530, bh); ctx.fillStyle = YEL; ctx.fillRect(0, 0, 530, bh); ctx.strokeStyle = BLACK; ctx.lineWidth = 4; ctx.strokeRect(0, 0, 530, bh);
    ctx.fillStyle = BLACK; ls.forEach((l, i) => ctx.fillText(l, 30, 66 + i * 50));
    ctx.restore();
    return C.violet;
  };
  S.cards.wcover = S.cards.cover;

  // ── numbers: the back cover. A teaser, the vital statistics in a black box, and the reviews ──
  function backCover(ctx, st, k, kicker, big, after, rows, quotes, note) {
    cur = k;
    ctx.fillStyle = BLACK; ctx.font = `50px ${BEBAS}`; spaced(ctx, kicker, M, 300, 8);
    ctx.save(); ctx.translate(M - 4, 628); ctx.rotate(-0.04);
    const s = fitFont(ctx, big, W - 2 * M - 40, 320, 120, ANTON); blockText(ctx, big, 0, 0, BLACK, CREAM, Math.round(s * 0.045));
    fitFont(ctx, after, W - 2 * M - 40, 84, 40, ANTON); blockText(ctx, after, 4, 128, BLACK, YEL, 5);
    ctx.restore();
    // the vital statistics
    const px = M, py = 790, pw = W - 2 * M, ph = rows.length * 104 + 40;
    ctx.fillStyle = RED; ctx.fillRect(px + 14, py + 14, pw, ph); ctx.fillStyle = BLACK; ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = CREAM; ctx.lineWidth = 2; ctx.strokeRect(px + 12, py + 12, pw - 24, ph - 24);
    rows.forEach(([a, b], i) => {
      const y = py + 96 + i * 104; ctx.fillStyle = YEL; fitFont(ctx, a, 420, 80, 40, ANTON); ctx.fillText(a, px + 40, y);
      const aw = Math.min(420, ctx.measureText(a).width); ctx.fillStyle = CREAM; ctx.font = `40px ${LIT}`; ctx.fillText(b, px + 64 + aw, y - 4, pw - aw - 100);
    });
    // what the critics said
    let y = py + ph + 96;
    quotes.forEach(([q, who]) => {
      ctx.fillStyle = BLACK; ctx.font = `italic 44px ${LIT}`; ctx.fillText(`“${q}”`, M, y, W - 2 * M);
      ctx.font = `32px ${LIT}`; ctx.fillText("—", M + 30, y + 48); const dw = ctx.measureText("— ").width;
      ctx.font = `34px ${BEBAS}`; spaced(ctx, who.toUpperCase(), M + 30 + dw, y + 48, 2);
      y += 108;
    });
    ctx.fillStyle = BLACK; ctx.globalAlpha = 0.88; ctx.font = `28px ${LIT}`; K.text(ctx, note, M, 1676, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.mint;
  }
  const novel = st => [st.novels >= 1 ? K.fmt(st.novels) : "< 1", st.novels >= 1 && st.novels !== 1 ? "novels' worth, roughly" : "novel's worth"];
  S.cards.numbers = (ctx, st, o, k) => backCover(ctx, st, k, K.lx("YOU OPENED"), K.fmt(st.works), st.works === 1 ? "FIC" : "DIFFERENT FICS",
    [[K.fmt(st.words), "words, give or take"], novel(st), [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), st.visits === 1 ? K.lx("visit in total") : K.lx("visits in total")]],
    [["I couldn't put it down.", "you, long past midnight"], ["Gripping. Devastating. Would reread.", "also you"], ["Where did the year go?", "your sleep schedule"]],
    K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  S.cards.wwords = (ctx, st, o, k) => backCover(ctx, st, k, "YOU WROTE", K.fmt(st.words), st.year === "all" ? "WORDS ON AO3" : `WORDS IN ${st.year}`,
    [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")], novel(st),
      [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
    [["I couldn't stop writing.", "you, long past midnight"], ["Update soon??", "every comment section"], ["Worth every late night.", "your readers"]],
    st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);

  // ── ratings: five little paperbacks on a rack, one per rating; the bigger the count, the more copies stacked behind ──
  const RINK = { "General Audiences": TEAL, "Teen And Up Audiences": YEL, "Mature": ORANGE, "Explicit": RED, "Not Rated": BLACK };
  const RJOKE = { "General Audiences": "Wholesome", "Teen And Up Audiences": "A little daring", "Mature": "Steamy", "Explicit": "Too hot to handle", "Not Rated": "A mystery" };
  const TINK = { [TEAL]: [BLACK, CREAM], [YEL]: [RED, BLACK], [ORANGE]: [BLACK, CREAM], [RED]: [YEL, BLACK], [BLACK]: [YEL, RED], [CREAM]: [RED, BLACK] };
  function flame(ctx, x, y, s, outer, inner) {
    const f = (sc, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s * sc * 0.55);
      ctx.bezierCurveTo(x + s * sc * 0.1, y - s * sc * 0.25, x + s * sc * 0.42, y - s * sc * 0.12, x + s * sc * 0.36, y + s * sc * 0.18);
      ctx.bezierCurveTo(x + s * sc * 0.32, y + s * sc * 0.42, x + s * sc * 0.12, y + s * sc * 0.5, x, y + s * sc * 0.5);
      ctx.bezierCurveTo(x - s * sc * 0.12, y + s * sc * 0.5, x - s * sc * 0.34, y + s * sc * 0.42, x - s * sc * 0.36, y + s * sc * 0.16);
      ctx.bezierCurveTo(x - s * sc * 0.38, y - s * sc * 0.06, x - s * sc * 0.14, y - s * sc * 0.18, x, y - s * sc * 0.55); ctx.fill(); };
    f(1, outer); ctx.save(); ctx.translate(0, s * 0.14); f(0.55, inner); ctx.restore();
  }
  function icon(ctx, name, x, y, s, ink) {
    if (name === "General Audiences") heart(ctx, x, y, s * 1.05, CREAM);
    else if (name === "Teen And Up Audiences") { moon(ctx, x, y, s * 0.42, BLACK); moon(ctx, x + s * 0.2, y - s * 0.12, s * 0.36, ink); }
    else if (name === "Mature") bolt(ctx, x, y, s * 1.05, BLACK, 0.15);
    else if (name === "Explicit") flame(ctx, x, y, s, YEL, CREAM);
    else { ctx.fillStyle = CREAM; ctx.textAlign = "center"; ctx.font = `${Math.round(s * 1.1)}px ${ABRIL}`; ctx.fillText("?", x, y + s * 0.38); ctx.textAlign = "left"; }
  }
  function miniCover(ctx, x, y, w, h, rt, base, max, r, unit) {
    const ink = RINK[rt.name] || CREAM, tc = onInk(ink), pct = base ? Math.round(rt.n / base * 100) : 0, [ta, tb] = TINK[ink];
    const copies = rt.n ? Math.round(3 * rt.n / max) : 0;
    for (let c = copies; c >= 1; c--) { const cx = x + c * 11, cy = y - c * 11;
      ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect(cx, cy, w, h, [3, 12, 14, 3]); ctx.fill();
      ctx.fillStyle = ink === BLACK ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.22)"; ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 2; ctx.stroke(); }
    book(ctx, x, y, w, h, ink, 0.42, r, true);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    icon(ctx, rt.name, x + w / 2 + 8, y + h * 0.56, 118, ink);
    ctx.restore();
    const t = (K.RSHORT[rt.name] || rt.name).toUpperCase(); let s = 54, ls;
    for (;;) { ctx.font = `${s}px ${ANTON}`; ls = K.lines(ctx, t, w - 44, 9); if (ls.length <= 1 || s <= 40) break; s -= 2; }
    ls = K.lines(ctx, t, w - 44, 2);
    ls.forEach((l, i) => blockText(ctx, l, x + 26, y + 30 + s * 0.86 + i * s * 0.98, ta, tb, 3));
    const ty = y + 30 + s * 0.86 + (ls.length - 1) * s * 0.98;
    ctx.fillStyle = tc; ctx.font = `italic 26px ${LIT}`; ctx.fillText(RJOKE[rt.name] || "", x + 26, ty + 40, w - 44);
    const ns = K.fmt(rt.n); fitFont(ctx, ns, w - 172, 52, 26, ANTON); ctx.fillText(ns, x + 26, y + h - 28);
    const nw = ctx.measureText(ns).width; ctx.font = `26px ${BEBAS}`; ctx.fillText(rt.n === 1 ? unit : unit + "S", x + 34 + nw, y + h - 30);
    wear(ctx, x, y, w, h, ink, 0.42, r, false);
    // the share, on a price sticker stuck over the bottom corner
    roundel(ctx, x + w - 22, y + h - 56, 48, CREAM, BLACK);
    ctx.fillStyle = BLACK; ctx.textAlign = "center"; const pz = fitFont(ctx, `${pct}%`, 74, 40, 22, ANTON); ctx.fillText(`${pct}%`, x + w - 22, y + h - 56 + Math.round(pz * 0.43)); ctx.textAlign = "left";
  }
  S.cards.ratings = function (ctx, st, o, k) {
    cur = k; const r = K.rng("rack"), base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(x => x.n)), unit = st.kind === "writer" ? "WORK" : "FIC";
    ctx.fillStyle = BLACK; heading(ctx, "How spicy was your year?", 330, k);
    const cw = 268, ch = 400, gap = (W - 2 * M - 3 * cw) / 2;
    const pos = [[M, 560], [M + cw + gap, 560], [M + 2 * (cw + gap), 560], [M + (cw + gap) / 2, 1062], [M + (cw + gap) * 1.5, 1062]];
    // the rack's two ledges
    [560 + ch, 1062 + ch].forEach(ly => { ctx.fillStyle = BLACK; ctx.fillRect(M - 30, ly + 2, W - 2 * M + 60, 16); ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(M - 30, ly + 18, W - 2 * M + 60, 10); });
    st.ratings.slice(0, 5).forEach((x, i) => miniCover(ctx, pos[i][0], pos[i][1], cw, ch, x, base, max, r, unit));
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join(" · ");
    if (cats) { ctx.fillStyle = RED; ctx.font = `34px ${BEBAS}`; spaced(ctx, "CATEGORIES", M, 1590, 6); ctx.fillStyle = BLACK; ctx.font = `46px ${ANTON}`; K.text(ctx, cats, M, 1652, W - 2 * M, 54, 2); }
    return C.paper;
  };

  // a title set in a face, shrunk until it takes at most n lines and no word is cut; returns [lines, size]
  function titleLines(ctx, str, maxW, n, size, min, face) {
    str = uni(str); let s = size, ls;
    for (;;) { ctx.font = `${s}px ${face}`; ls = K.lines(ctx, str, maxW, 99); const wide = Math.max(0, ...str.split(/\s+/).map(x => ctx.measureText(x).width));
      if ((ls.length <= n && wide <= maxW) || s <= min) break; s -= 4; }
    return [K.lines(ctx, str, maxW, n), s];
  }
  const byline = w => (w.a || []).join(", ");

  // a paperback of one work, tilted on the cover: its fandom as the series line, the title, the byline, a picture
  // as big as the room left, a foot line; worn, creased, sometimes dog-eared with a bookmark left in it
  function paperback(ctx, w, x, y, bw, bh, rot, ink, o) {
    const r = K.rng("pb:" + o.seed), tc = onInk(ink), acc = ink === CREAM || ink === YEL ? RED : tc === CREAM ? YEL : BLACK, ix = 62, iw = bw - ix - 46;
    ctx.save(); ctx.translate(x + bw / 2, y + bh / 2); ctx.rotate(rot); ctx.translate(-bw / 2, -bh / 2);
    if (o.ribbon) { ctx.fillStyle = o.ribbon; ctx.beginPath(); ctx.moveTo(bw - 172, bh - 40); ctx.lineTo(bw - 130, bh - 40); ctx.lineTo(bw - 130, bh + 94); ctx.lineTo(bw - 151, bh + 72); ctx.lineTo(bw - 172, bh + 94); ctx.closePath(); ctx.fill(); }
    book(ctx, 0, 0, bw, bh, ink, 0.7, r, true);
    const fd = (o.fandoms || "").toUpperCase();
    ctx.fillStyle = acc; if (fd) { fitFont(ctx, fd, iw, 34, 22, BEBAS); ctx.fillText(fd, ix, 76, iw); }
    ctx.fillRect(ix, 94, iw, 3);
    const [tl, ts] = titleLines(ctx, String(w.t || ""), iw, 4, o.size || 84, 40, ABRIL), tlh = Math.round(ts * 1.06);
    let yy = 112 + Math.round(ts * 0.92); ctx.fillStyle = tc; tl.forEach((l, i) => ctx.fillText(l, ix, yy + i * tlh));
    yy += (tl.length - 1) * tlh;
    if (o.by) { ctx.fillStyle = acc; fitFont(ctx, "BY " + o.by, iw, 40, 24, BEBAS); ctx.fillText("BY " + o.by, ix, yy + 62, iw); yy += 62; }
    const room = Math.min(250, bh - 110 - yy - 40); if (o.art && room >= 70) o.art(ctx, bw / 2 + 16, (yy + 40 + bh - 110) / 2 + 6, room);
    if (o.foot) { ctx.fillStyle = tc; ctx.font = `34px ${BEBAS}`; spaced(ctx, o.foot, ix, bh - 48, 4); }
    wear(ctx, 0, 0, bw, bh, ink, 0.7, r, true); creases(ctx, 0, 0, bh, 0.8, 8, r);
    if (o.dog) { // the top corner folded down
      ctx.fillStyle = PAGES; ctx.beginPath(); ctx.moveTo(bw - 74, 0); ctx.lineTo(bw, 0); ctx.lineTo(bw, 74); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 8; ctx.shadowOffsetX = -3; ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#e8d6aa"; ctx.beginPath(); ctx.moveTo(bw - 74, 0); ctx.lineTo(bw, 74); ctx.lineTo(bw - 74, 74); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  const shortF = f => globalThis.FW && FW.shortFandom ? FW.shortFandom(f) : f;
  const workFandoms = w => (w.m && w.m.f && w.m.f.length ? w.m.f : w.fg && w.fg.length ? w.fg : w.fs ? [w.fs] : w.f || []).map(shortF).join(", ");
  const shadowed = (draw, dx, dy, back, front) => { draw(dx, dy, back); draw(0, 0, front); };

  // ── reread: the fic as a paperback of its own, read to pieces; its visits are its printings ──
  const ordinal = n => { const v = n % 100, s = ["th", "st", "nd", "rd"]; return K.fmt(n) + (s[(v - 20) % 10] || s[v] || s[0]).toUpperCase(); };
  S.cards.reread = function (ctx, st, o, k) {
    cur = k; const w = st.reread, v = w.v || 1;
    heading(ctx, "The one you couldn't put down", 330, k);
    paperback(ctx, w, (W - 560) / 2, 520, 560, 760, -0.035, CREAM, { seed: "reread", fandoms: workFandoms(w), by: byline(w).toUpperCase(), foot: `${K.fmt(w.w)} WORDS`, dog: true, ribbon: TEAL,
      art: (c, x, y, s) => shadowed((dx, dy, col) => heart(c, x + dx, y + dy, s, col), 10, 10, BLACK, RED) });
    // its printings
    ctx.textAlign = "center"; ctx.fillStyle = CREAM; ctx.font = `40px ${BEBAS}`; spaced(ctx, v > 1 ? "NOW IN ITS" : "STILL IN ITS", W / 2, 1450, 8, "center");
    const big = v > 1 ? `${ordinal(v)} PRINTING` : "FIRST PRINTING", bs = fitFont(ctx, big, W - 2 * M - 30, 124, 60, ANTON);
    blockText(ctx, big, W / 2, 1474 + Math.round(bs * 0.86), YEL, BLACK, Math.max(4, Math.round(bs * 0.05)));
    ctx.fillStyle = CREAM; ctx.font = `600 40px ${LIT}`;
    K.text(ctx, v > 1 ? `${K.plural(v, "visit")}. You kept coming back.` : "Every fic got one visit. Admirable restraint.", W / 2, 1662, W - 2 * M, 50, 2);
    ctx.textAlign = "left";
    return C.violet;
  };

  // ── writer's most-read work: the bestseller, with the number-one sticker on it ──
  S.cards.wtop = function (ctx, st, o, k) {
    cur = k; const w = st.topHits, bx = M + 30, by = 520, bw = 540, bh = 700;
    heading(ctx, "Your most-read work", 330, k);
    paperback(ctx, w, bx, by, bw, bh, -0.045, YEL, { seed: "wtop", fandoms: workFandoms(w), foot: `${K.fmt(w.w)} WORDS`, size: 76,
      art: (c, x, y, s) => shadowed((dx, dy, col) => bolt(c, x + dx, y + dy, s * 1.1, col, 0.18), 10, 10, RED, BLACK) });
    ctx.save(); ctx.translate(bx + bw + 10, by + 36); ctx.rotate(0.12); ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.arc(8, 10, 104, 0, TAU); ctx.fill();
    roundel(ctx, 0, 0, 104, RED, BLACK, CREAM); ctx.fillStyle = CREAM; ctx.textAlign = "center"; ctx.font = `30px ${BEBAS}`; spaced(ctx, "NUMBER", 0, -30, 4, "center");
    ctx.font = `100px ${ANTON}`; ctx.fillText("1", 0, 62); ctx.restore(); ctx.textAlign = "left";
    // the hits, big, and the rest of its numbers
    const hs = K.fmt(w.h); ctx.save(); ctx.translate(M - 4, 1416); ctx.rotate(-0.03);
    const s = fitFont(ctx, hs, W - 2 * M - 220, 180, 90, ANTON); blockText(ctx, hs, 0, 0, YEL, BLACK, Math.max(5, Math.round(s * 0.05)));
    const nw = ctx.measureText(hs).width; ctx.fillStyle = CREAM; ctx.font = `64px ${BEBAS}`; spaced(ctx, w.h === 1 ? "HIT" : "HITS", nw + 28, 0, 6); ctx.restore();
    ctx.fillStyle = CREAM; ctx.font = `600 38px ${LIT}`; K.text(ctx, `${K.fmt(w.k)} kudos · ${K.plural(w.cm, "comment thread")} · ${K.plural(w.b, "bookmark")}`, M, 1496, W - 2 * M, 48, 2);
    ctx.globalAlpha = 0.9; ctx.font = `28px ${LIT}`; K.text(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, M, 1650, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.violet;
  };

  // ── writer's best-loved work: a romance, the heart on its cover shot through with an arrow ──
  function arrowHeart(c, x, y, s) {
    shadowed((dx, dy, col) => heart(c, x + dx, y + dy, s, col), 10, 10, BLACK, RED);
    c.save(); c.translate(x, y); c.rotate(-0.5); c.fillStyle = BLACK; c.strokeStyle = BLACK; c.lineWidth = Math.max(4, s * 0.05);
    const L = s * 0.78; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L - s * 0.1, 0); c.stroke();
    c.beginPath(); c.moveTo(L + s * 0.06, 0); c.lineTo(L - s * 0.14, -s * 0.09); c.lineTo(L - s * 0.14, s * 0.09); c.closePath(); c.fill();
    [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(-L, 0); c.lineTo(-L - s * 0.1, sd * s * 0.08); c.lineTo(-L + s * 0.1, sd * s * 0.08); c.lineTo(-L + s * 0.18, 0); c.closePath(); c.fill(); });
    c.restore();
  }
  S.cards.wloved = function (ctx, st, o, k) {
    cur = k; const w = st.loved, kr = Math.round(w.k / w.h * 1000) / 10, bw = 540, bh = 700;
    heading(ctx, "The one they loved most", 330, k);
    paperback(ctx, w, (W - bw) / 2 + 20, 520, bw, bh, 0.04, PINK, { seed: "wloved", fandoms: workFandoms(w), foot: `${K.fmt(w.k)} KUDOS`, size: 76, dog: true, art: arrowHeart });
    const ks = String(kr); ctx.save(); ctx.translate(M - 4, 1416); ctx.rotate(-0.03);
    const s = fitFont(ctx, ks, W - 2 * M - 40, 180, 90, ANTON); blockText(ctx, ks, 0, 0, BLACK, CREAM, Math.max(5, Math.round(s * 0.05)));
    const nw = ctx.measureText(ks).width; ctx.fillStyle = BLACK; ctx.font = `48px ${BEBAS}`; spaced(ctx, "KUDOS PER", nw + 28, -52, 5); spaced(ctx, "100 HITS", nw + 28, 0, 5); ctx.restore();
    ctx.fillStyle = BLACK; ctx.font = `italic 40px ${LIT}`; K.text(ctx, `Across all the works on these cards, it was ${st.kph}.`, M, 1500, W - 2 * M, 52, 2);
    ctx.globalAlpha = 0.9; ctx.font = `28px ${LIT}`; ctx.fillText("Works with fewer than 100 hits are left out.", M, 1650, W - 2 * M); ctx.globalAlpha = 1;
    return C.mint;
  };

  // ── long haul: a road novel. Its title is the longest fic; the road runs off to the sun beneath (drawn by art()) ──
  S.cards.longhaul = function (ctx, st, o, k) {
    cur = k; const w = st.longest, pct = Math.round((st.wipShare || 0) * 100);
    heading(ctx, "The long haul", 330, k, true);
    ctx.fillStyle = BLACK; ctx.font = `italic 40px ${LIT}`; ctx.fillText(st.year === "all" ? "Your longest fic" : "Your longest fic this year", M, 420, W - 2 * M);
    ctx.save(); ctx.translate(M - 4, 684); ctx.rotate(-0.02);
    const ws = K.fmt(w.w), s = fitFont(ctx, ws, W - 2 * M - 40, 240, 100, ANTON); blockText(ctx, ws, 0, 0, BLACK, RED, Math.max(5, Math.round(s * 0.05)));
    ctx.fillStyle = RED; ctx.font = `56px ${BEBAS}`; spaced(ctx, "WORDS", 6, 68, 14);
    ctx.restore();
    const [tl, ts] = titleLines(ctx, String(w.t || ""), W - 2 * M, 3, 64, 40, ABRIL), tlh = Math.round(ts * 1.08);
    let y = 808 + Math.round(ts * 0.9); ctx.fillStyle = BLACK; tl.forEach((l, i) => ctx.fillText(l, M, y + i * tlh));
    y += (tl.length - 1) * tlh;
    const au = byline(w).toUpperCase(); if (au) { ctx.fillStyle = RED; fitFont(ctx, "BY " + au, W - 2 * M, 40, 26, BEBAS); ctx.fillText("BY " + au, M, y + 58, W - 2 * M); y += 58; }
    // the blurb: how much of the year was still being written
    const pY = Math.max(980, y + 50), pH = 236;
    S.panel(ctx, M, pY, W - 2 * M, pH, CREAM, 0, true);
    const ps = `${pct}%`; ctx.font = `120px ${ANTON}`; const pw = ctx.measureText(ps).width;
    blockText(ctx, ps, M + 44, pY + 150, RED, BLACK, 5);
    ctx.fillStyle = BLACK; ctx.font = `600 36px ${LIT}`;
    K.text(ctx, pct ? "of your fics were still works in progress. Brave." : "of your fics were works in progress. Very sensible.", M + 80 + pw, pY + 94, W - 2 * M - 124 - pw, 44, 2);
    ctx.font = `30px ${LIT}`; ctx.fillText(`${K.plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, M + 44, pY + 202, W - 2 * M - 88);
    k.listEnd = pY + pH + 14;
    return C.sun;
  };

  // ── months: a shelf of twelve paperbacks, each as tall as its month's count ──
  function standSpine(ctx, x, base, w, h, ink, r) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.32)"; ctx.shadowBlur = 8; ctx.shadowOffsetX = 5; ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect(x, base - h, w, h, [6, 6, 1, 1]); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, base - h, w, h, [6, 6, 1, 1]); ctx.clip();
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "rgba(0,0,0,0.2)"); g.addColorStop(0.32, "rgba(255,255,255,0.08)"); g.addColorStop(0.6, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,0.24)");
    ctx.fillStyle = g; ctx.fillRect(x, base - h, w, h);
    ctx.strokeStyle = onInk(ink) === CREAM ? "rgba(255,245,220,0.3)" : "rgba(255,255,255,0.55)"; ctx.lineWidth = 2;
    for (let c = 0; c < Math.min(6, h / 60); c++) { const cy = base - h + 70 + r() * (h - 120); ctx.beginPath(); ctx.moveTo(x + 2, cy); ctx.lineTo(x + w * (0.3 + r() * 0.5), cy + (r() - 0.5) * 6); ctx.stroke(); }
    ctx.restore();
  }
  S.cards.months = function (ctx, st, o, k) {
    cur = k; const r = K.rng("shelf"), ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    const max = Math.max(1, ...ms), busy = ms[b] > 0;
    ctx.fillStyle = BLACK; heading(ctx, "Your reading year", 330, k, true);
    const sub = busy ? `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.` : K.lx("No fics opened this year, so far.");
    fitFont(ctx, sub, W - 2 * M, 42, 34, LIT, "italic "); K.text(ctx, sub, M, 432, W - 2 * M, 54, 2);
    const shelf = 1428, top = 628, slot = (W - 2 * M) / 12, inks = [RED, CREAM, BLACK, YEL, ORANGE, BLACK, RED, YEL, CREAM, ORANGE, BLACK, RED];
    // the shelf board and its brackets
    ctx.fillStyle = BLACK; ctx.fillRect(M - 34, shelf, W - 2 * M + 68, 30); ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(M - 34, shelf, W - 2 * M + 68, 5);
    ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(M - 34, shelf + 30, W - 2 * M + 68, 12);
    ctx.fillStyle = BLACK; [M + 40, W - M - 64].forEach(bx => { ctx.beginPath(); ctx.moveTo(bx, shelf + 30); ctx.lineTo(bx + 24, shelf + 30); ctx.lineTo(bx + 24, shelf + 96); ctx.closePath(); ctx.fill(); });
    ms.forEach((n, i) => {
      const w = Math.round(slot - 10 - r() * 6), x = M + i * slot + (slot - w) / 2;
      const h = n ? Math.round(150 + (shelf - top - 150) * n / max) : 86, ink = n ? inks[i] : "#d8ccab", tc = onInk(ink), cx = x + w / 2;
      standSpine(ctx, x, shelf, w, h, ink, r);
      if (i === b && busy) { // a ribbon bookmark and a sticker for the biggest month
        ctx.fillStyle = ink === RED ? YEL : RED; ctx.beginPath(); ctx.moveTo(cx + 6, shelf - h + 4); ctx.lineTo(cx + 24, shelf - h + 4); ctx.lineTo(cx + 24, shelf - h - 56); ctx.lineTo(cx + 15, shelf - h - 46); ctx.lineTo(cx + 6, shelf - h - 56); ctx.closePath(); ctx.fill();
        ctx.fillStyle = BLACK; ctx.font = `28px ${BEBAS}`; const hw = (ctx.measureText("BESTSELLER").width + 18) / 2;
        spaced(ctx, "BESTSELLER", Math.min(W - M - hw, Math.max(M + hw, cx)), shelf - h - 74, 2, "center");
      }
      ctx.fillStyle = tc; ctx.textAlign = "center";
      fitFont(ctx, K.fmt(n), w - 12, 42, 18, ANTON); ctx.fillText(K.fmt(n), cx, shelf - h + (n ? 52 : 44));
      ctx.font = `28px ${BEBAS}`; ctx.fillText(K.MONTHS[i].toUpperCase(), cx, shelf - 14, w - 6);
      if (n) { ctx.fillRect(x + 8, shelf - h + 66, w - 16, 3); ctx.fillRect(x + 8, shelf - 48, w - 16, 3); }
      const long = K.MONTHS_LONG[i].toUpperCase(); ctx.font = `34px ${ANTON}`; const lw = ctx.measureText(long).width;
      if (n && h - 150 > lw + 20) { ctx.save(); ctx.translate(cx + 12, (shelf - h + 70 + shelf - 50) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(long, 0, 0); ctx.restore(); }
      ctx.textAlign = "left";
    });
    ctx.fillStyle = BLACK; ctx.globalAlpha = 0.88; ctx.font = `28px ${LIT}`;
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1572, W - 2 * M, 38, 3);
    ctx.globalAlpha = 1;
    return C.mint;
  };

  // ── tags: the cover's sensational subtitle, "A tale of slow burn, mutual pining and..." ──
  S.cards.tags = function (ctx, st, o, k) {
    cur = k; const writer = st.kind === "writer", r = K.rng("tags");
    ctx.save(); ctx.beginPath(); ctx.rect(BX + 44, BY, BW - 44, BH); ctx.clip(); rain(ctx, BX + 44, 220, BRX, 1740, 80, CREAM, 0.12, r); ctx.restore();
    ctx.fillStyle = CREAM; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.fillStyle = CREAM; ctx.font = `italic 40px ${LIT}`; ctx.fillText(writer ? "The additional tags you used most" : "The additional tags you read most", M, 420, W - 2 * M);
    ctx.fillStyle = YEL; ctx.font = `40px ${BEBAS}`; spaced(ctx, writer ? "A SAGA OF" : "A TALE OF", W / 2, 540, 12, "center");
    const list = st.tags.slice(0, 12), max = list[0] ? list[0].n : 1, cols = [CREAM, YEL, TEAL, PINK], sep = 54, maxW = W - 2 * M;
    const items = list.map((t, i) => {
      let s = Math.round(46 + 58 * Math.sqrt(t.n / max)); ctx.font = `${s}px ${ANTON}`; let name = t.name.toUpperCase();
      while (ctx.measureText(name).width > maxW && s > 40) { s -= 2; ctx.font = `${s}px ${ANTON}`; } // shrink a long tag before cutting it
      while (ctx.measureText(name).width > maxW && name.length > 4) name = name.slice(0, -2) + "…";
      return { s, name, w: ctx.measureText(name).width, col: cols[i % cols.length] };
    });
    const rows = []; let row = [], lw = 0;
    items.forEach(it => { if (row.length && lw + sep + it.w > maxW) { rows.push([row, lw]); row = []; lw = 0; } lw += (row.length ? sep : 0) + it.w; row.push(it); });
    if (row.length) rows.push([row, lw]);
    let y = 590;
    for (const [rw, wd] of rows) {
      const lh = Math.max(...rw.map(it => it.s)); if (y + lh * 0.86 > 1610) break;
      y += lh * 0.86; let x = W / 2 - wd / 2;
      rw.forEach((it, j) => {
        if (j) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x - sep / 2, y - lh * 0.3, 7, 0, TAU); ctx.fill(); }
        ctx.font = `${it.s}px ${ANTON}`; blockText(ctx, it.name, x, y, it.col, RED, Math.max(3, Math.round(it.s * 0.05)));
        x += it.w + sep;
      });
      y += 30;
    }
    if (1700 - y > 150) bolt(ctx, W - 230, (y + 1700) / 2, Math.min(300, 1700 - y - 30), YEL, 0.25);
    return C.ink;
  };

  // ── type: the cover of the book named after you ──
  S.cards.type = function (ctx, st, o, k) {
    cur = k; const t = st.type, writer = st.kind === "writer", name = t.name.replace(/^The /, "").toUpperCase(), maxW = W - 2 * M - 30;
    ctx.fillStyle = YEL; ctx.font = `44px ${BEBAS}`; spaced(ctx, writer ? "YOUR WRITER TYPE" : "YOUR READER TYPE", M, 300, 8);
    ctx.fillStyle = CREAM; ctx.font = `92px ${ABRIL}`; ctx.fillText("The", M, 418);
    const [ls, size] = titleLines(ctx, name, maxW, 3, 230, 96, ANTON);
    const lh = Math.round(size * 0.93); let y = 430 + Math.round(size * 0.86) + 6;
    ls.forEach((l, i) => blockText(ctx, l, M, y + i * lh, i % 2 ? CREAM : YEL, RED, Math.max(5, Math.round(size * 0.045))));
    y += (ls.length - 1) * lh + 70;
    // "Now a major reader type": a red ribbon with notched ends
    const rib = writer ? "NOW A MAJOR WRITER TYPE" : "NOW A MAJOR READER TYPE";
    ctx.save(); ctx.translate(M - 8, y); ctx.rotate(-0.035); ctx.font = `40px ${BEBAS}`;
    const rw = [...rib].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + 5 * (rib.length - 1) + 80;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(rw, 0); ctx.lineTo(rw - 22, 34); ctx.lineTo(rw, 68); ctx.lineTo(0, 68); ctx.lineTo(22, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = CREAM; spaced(ctx, rib, 40, 49, 5); ctx.restore();
    y += 128;
    ctx.font = `italic 44px ${LIT}`; const tl = K.lines(ctx, t.line, W - 2 * M - 90, 4), bh = 72 + tl.length * 58;
    S.panel(ctx, M, y, W - 2 * M, bh, CREAM, 0, true);
    ctx.fillStyle = BLACK; ctx.font = `italic 44px ${LIT}`; tl.forEach((l, i) => ctx.fillText(l, M + 44, y + 80 + i * 58));
    y += bh + 84;
    if (t.traits.length && y < 1640) { ctx.fillStyle = YEL; ctx.font = `36px ${BEBAS}`; spaced(ctx, "WITH A SIDE OF", M, y, 6); ctx.fillStyle = CREAM; ctx.font = `600 42px ${LIT}`; y = K.text(ctx, t.traits.join(", "), M, y + 58, W - 2 * M, 52, y + 58 + 52 > 1720 ? 1 : 2); }
    k.listEnd = y; // art() puts the searchlights, and a skyline if there's room, under it all
    return C.ink;
  };

  // ── summary: the omnibus edition, what's inside listed on the cover, the totals on price stickers ──
  function omnibus(ctx, st, o, k, rows, stats, kicker, typeLine) {
    cur = k; const all = st.year === "all";
    ctx.fillStyle = BLACK; ctx.font = `italic 44px ${LIT}`; ctx.fillText(kicker, M, 272, W - 2 * M);
    const who = o.user ? `${o.user}'s` : "My"; fitFont(ctx, who, W - 2 * M, 70, 32, ABRIL); ctx.fillText(who, M, 362, W - 2 * M);
    ctx.save(); ctx.translate(M - 4, 492); ctx.rotate(-0.03); const ttl = all ? "THE COLLECTED AO3" : `THE COLLECTED ${st.year}`;
    fitFont(ctx, ttl, W - 2 * M - 30, 128, 70, ANTON); blockText(ctx, ttl, 0, 0, BLACK, CREAM, 7); ctx.restore();
    const bx = M, by = 548, bw = W - 2 * M, bh = 790;
    S.panel(ctx, bx, by, bw, bh, CREAM, 0, true);
    ctx.fillStyle = RED; ctx.font = `36px ${BEBAS}`; spaced(ctx, "IN THIS VOLUME", bx + 44, by + 70, 7);
    const vis = rows.filter(([, v]) => v), step = Math.min(150, (bh - 110) / Math.max(1, vis.length));
    vis.forEach(([key, v, n], i) => {
      const y = by + 128 + i * step;
      ctx.fillStyle = RED; ctx.font = `28px ${BEBAS}`; spaced(ctx, key, bx + 44, y, 4);
      ctx.fillStyle = BLACK; ctx.font = `600 34px ${LIT}`; K.text(ctx, uni(v), bx + 44, y + 44, bw - 88, 42, n || 2);
    });
    ctx.fillStyle = BLACK; ctx.font = `italic 40px ${LIT}`; ctx.fillText(typeLine, M, 1420, W - 2 * M);
    const fills = [[BLACK, CREAM], [RED, CREAM], [CREAM, BLACK], [TEAL, BLACK]], gapX = (W - 2 * M - 4 * 190) / 3;
    stats.forEach(([key, v], i) => {
      const cx = M + 95 + i * (190 + gapX), cy = 1556, [f, t] = fills[i];
      roundel(ctx, cx, cy, 92, f, BLACK, t);
      ctx.fillStyle = t; ctx.textAlign = "center"; fitFont(ctx, v, 140, 62, 24, ANTON); ctx.fillText(v, cx, cy + 14);
      fitFont(ctx, key, 130, 26, 16, BEBAS); ctx.fillText(key, cx, cy + 50); ctx.textAlign = "left";
    });
    return C.coral;
  }
  const topRating = st => { const t = st.ratings.slice().sort((a, b) => b.n - a.n)[0]; return t && t.n ? t.name : ""; };
  const sumRows = st => [["RATING", topRating(st), 1], ["FANDOMS", st.fandoms.slice(0, 4).map(f => f.short).join(", ")], ["RELATIONSHIPS", st.ships.slice(0, 3).map(s => s.name).join(", ")],
    ["CHARACTERS", st.chars.slice(0, 4).map(s => s.name).join(", ")], ["ADDITIONAL TAGS", st.tags.slice(0, 6).map(s => s.name).join(", ")]];
  S.cards.summary = (ctx, st, o, k) => omnibus(ctx, st, o, k, sumRows(st),
    [["WORKS", K.fmt(st.works)], ["WORDS", K.fmt(st.words)], [K.lx("VISITS"), K.fmt(st.visits)], ["FANDOMS", K.fmt(st.fandoms.length)]],
    st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`, "Reader type: " + st.type.name.replace(/^The /, ""));
  S.cards.wsummary = (ctx, st, o, k) => omnibus(ctx, st, o, k, sumRows(st),
    [["WORKS", K.fmt(st.works)], ["WORDS", K.fmt(st.words)], [st.year === "all" ? "HITS" : "HITS, ALL-TIME", K.fmt(st.hits)], [st.year === "all" ? "KUDOS" : "KUDOS, ALL-TIME", K.fmt(st.kudos)]],
    st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`, "Writer type: " + st.type.name.replace(/^The /, ""));

  // ── writer's reach: the press stickers slapped on a bestseller, the biggest number on the biggest sticker ──
  S.cards.wreach = function (ctx, st, o, k) {
    cur = k;
    ctx.fillStyle = BLACK; heading(ctx, "Your readers showed up", 330, k);
    const rows = [[st.hits, st.hits === 1 ? "HIT" : "HITS"], [st.kudos, "KUDOS"], [st.comments, st.comments === 1 ? "COMMENT THREAD" : "COMMENT THREADS"], [st.bookmarks, st.bookmarks === 1 ? "BOOKMARK" : "BOOKMARKS"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "SUBSCRIPTION" : "SUBSCRIPTIONS"]);
    const spots = [[318, 742, 214, RED, CREAM], [770, 700, 172, BLACK, YEL], [742, 1062, 152, CREAM, BLACK], [300, 1162, 160, TEAL, BLACK], [600, 1372, 128, ORANGE, BLACK]];
    rows.forEach(([n, label], i) => {
      const [cx, cy, rad, f, t] = spots[i];
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((i % 2 ? 1 : -1) * 0.08);
      ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.arc(8, 10, rad, 0, TAU); ctx.fill();
      roundel(ctx, 0, 0, rad, f, BLACK, t);
      ctx.fillStyle = t; ctx.textAlign = "center"; const v = K.fmt(n); fitFont(ctx, v, rad * 1.45, Math.round(rad * 0.62), 26, ANTON); ctx.fillText(v, 0, rad * 0.16);
      fitFont(ctx, label, rad * 1.4, Math.round(Math.max(24, rad * 0.2)), 16, BEBAS); ctx.fillText(label, 0, rad * 0.48);
      ctx.restore(); ctx.textAlign = "left";
    });
    let y = 1560;
    if (st.userSubs) { ctx.fillStyle = BLACK; ctx.font = `italic 42px ${LIT}`; y = K.text(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, 1572, W - 2 * M, 52, 2); }
    ctx.globalAlpha = 0.88; ctx.font = `28px ${LIT}`; ctx.fillStyle = BLACK;
    K.text(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, M, Math.max(1652, y + 10), W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.sun;
  };

  // the cards that keep the original layout, moved to this style's covers (light stays light)
  const re = (id, slot) => (ctx, st, o, k) => { k.hint = slot; cur = k; K.CARDS[id](ctx, st, o, k); return C[slot]; };
  Object.assign(S.cards, { ships: re("ships", "lilac"), wships: re("wships", "lilac"), characters: re("characters", "coral"), wchars: re("wchars", "coral") });
})();
