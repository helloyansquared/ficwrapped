/* Transit Map: every card is a sheet from an invented rapid-transit diagram. Thick coloured lines at 0, 45 and 90 degrees
   with rounded corners, station ticks, white interchange rings and capsules, a numbered line disc for each card, the
   progress as a route strip with a "you are here" ring. Fandoms are lines peeling off a bundle (longer line, more
   stations), ships are two lines meeting at an interchange, the year is one line through twelve stations, ratings are
   five branches off one hub, the cover's year is drawn in lines that run down to the reader's terminus.
   Generic transit-diagram conventions only: no real city's map, line colours, logo, typeface or signage. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const SANS = "'Bricolage Grotesque', system-ui, sans-serif", COND = "'Big Shoulders Display', 'Bricolage Grotesque', sans-serif";
  const INK = "#12151d", WHITE = "#ffffff";
  // the network's lines: vivid primaries, invented
  const L = { red: "#de3a2e", blue: "#1f62d4", green: "#118a46", yellow: "#f5b700", orange: "#e06308", purple: "#7a3fb5", magenta: "#cc2f74", teal: "#00808a" };
  const ORDER = [L.red, L.blue, L.green, L.orange, L.purple, L.magenta, L.teal];
  const BRIGHT = [L.yellow, L.orange, "#3fbf6f", L.magenta, "#3d8bff"]; // lines that read on the night map
  // each card runs on its own line
  const LINE = { cover: L.red, numbers: L.yellow, fandoms: L.red, ships: L.blue, characters: L.purple, tags: L.magenta, ratings: L.yellow, reread: L.orange,
    longhaul: L.teal, months: L.blue, type: L.purple, summary: L.green,
    wcover: L.red, wwords: L.yellow, wreach: L.blue, wtop: L.orange, wloved: L.magenta, wfandoms: L.red, wships: L.blue, wchars: L.purple, wsummary: L.green };
  let cur = null; // the card being drawn (panels are drawn without it)
  const lineOf = k => LINE[(k || cur || {}).id] || L.red;
  const dark = c => c === C.ink || c === C.violet;
  const onLine = col => K.contrast(WHITE, col) >= 3 ? WHITE : INK; // text on a line colour
  const fmt = K.fmt;

  // ── drawing kit ──
  // a line through points, every corner rounded (0, 45 and 90 degree turns); o.closed for a loop
  function route(ctx, P, lw, col, rad, o) {
    o = o || {}; const n = P.length; if (n < 2) return;
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.lineCap = o.cap || "round"; ctx.beginPath();
    const corner = (a, b, c) => {
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      if (l1 < 0.5 || l2 < 0.5) { ctx.lineTo(b[0], b[1]); return; }
      const d = ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / (l1 * l2), th = Math.acos(Math.max(-1, Math.min(1, d)));
      if (th < 1e-3) { ctx.lineTo(b[0], b[1]); return; }
      const t = Math.tan(th / 2), lim = Math.min(l1, l2) / 2; let r = rad; if (r * t > lim) r = lim / t;
      ctx.arcTo(b[0], b[1], c[0], c[1], r);
    };
    if (o.closed) {
      ctx.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
      for (let i = 0; i < n; i++) corner(P[(i - 1 + n) % n], P[i], P[(i + 1) % n]);
      ctx.closePath();
    } else {
      ctx.moveTo(P[0][0], P[0][1]);
      for (let i = 1; i < n - 1; i++) corner(P[i - 1], P[i], P[i + 1]);
      ctx.lineTo(P[n - 1][0], P[n - 1][1]);
    }
    ctx.stroke(); ctx.restore();
  }
  // station ticks along a straight run from a to b, sticking out on one side (side 1 = left of travel, -1 = right)
  function ticks(ctx, a, b, step, pad, lw, col, side, max) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 2 * pad) return 0;
    let cnt = Math.floor((l - 2 * pad) / step) + 1; if (max) cnt = Math.min(cnt, max);
    const s = cnt > 1 ? (l - 2 * pad) / (cnt - 1) : 0, ux = dx / l, uy = dy / l, nx = uy * side, ny = -ux * side, len = lw / 2 + lw * 0.55;
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = Math.max(5, lw * 0.5); ctx.lineCap = "butt"; ctx.beginPath();
    for (let i = 0; i < cnt; i++) { const t = cnt > 1 ? pad + i * s : l / 2, x = a[0] + ux * t, y = a[1] + uy * t; ctx.moveTo(x, y); ctx.lineTo(x + nx * len, y + ny * len); }
    ctx.stroke(); ctx.restore(); return cnt;
  }
  // one station tick on a horizontal line, pointing down (dir 1) or up (dir -1)
  function tick(ctx, x, y, lw, col, dir) { ctx.fillStyle = col; const t = Math.max(5, lw * 0.5); ctx.fillRect(x - t / 2, dir > 0 ? y : y - lw * 1.05, t, lw * 1.05); }
  // a terminus: a bar across the end of the line
  function terminus(ctx, x, y, ang, lw, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col; const h = lw * 2.3, t = Math.max(8, lw * 0.62);
    ctx.beginPath(); ctx.roundRect(-t / 2, -h / 2, t, h, t / 2); ctx.fill(); ctx.restore();
  }
  function ring(ctx, x, y, r, lw, fill, stroke) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill || WHITE; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = stroke || INK; ctx.stroke(); }
  function capsule(ctx, x, y, w, h, lw, fill, stroke) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(w, h) / 2); ctx.fillStyle = fill || WHITE; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = stroke || INK; ctx.stroke(); }
  // the line disc: a coloured disc with a white inner ring and a number
  function disc(ctx, x, y, r, col, label) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = onLine(col); ctx.globalAlpha = 0.9; ctx.lineWidth = Math.max(2, r * 0.09); ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    if (label != null) { let s = Math.round(r * (String(label).length > 2 ? 0.8 : 1.12)); ctx.font = `800 ${s}px ${COND}`; while (ctx.measureText(label).width > r * 1.3 && s > 10) { s -= 2; ctx.font = `800 ${s}px ${COND}`; }
      ctx.fillStyle = onLine(col); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(label, x, y + s * 0.04); }
    ctx.restore();
  }
  // letter-spaced capitals, one character at a time (ctx.letterSpacing isn't on every phone)
  function spaced(ctx, str, x, y, gap, align) {
    const cs = [...str], ws = cs.map(ch => ctx.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, cs.length - 1);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x; const al = ctx.textAlign; ctx.textAlign = "left";
    cs.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + gap; }); ctx.textAlign = al; return total;
  }
  // shrink a one-line string until it fits
  function fitFont(ctx, str, maxW, size, min, f) { let s = size; ctx.font = f(s); while (ctx.measureText(str).width > maxW && s > min) { s -= 2; ctx.font = f(s); } return s; }
  const note = (ctx, str, col, y) => { ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.78; ctx.font = `400 30px ${SANS}`; K.text(ctx, str, M, y || 1640, W - 2 * M, 40, 3); ctx.restore(); };
  const sub = (ctx, str, col, y) => { ctx.fillStyle = col; ctx.font = `400 40px ${SANS}`; K.text(ctx, str, M, y, W - 2 * M, 50, 2); };

  // ── hooks ──
  function heading(ctx, str, y, k, one) {
    if (k) cur = k;
    const max = one ? 1 : 2, maxW = W - 2 * M; let s = 124;
    for (;;) { ctx.font = `800 ${s}px ${COND}`; const n = K.lines(ctx, str, maxW, 9).length; if ((n <= max && (!one || ctx.measureText(str).width <= maxW)) || s <= 60) break; s -= 4; }
    const ls = K.lines(ctx, str, maxW, max), lh = Math.round(s * 0.97);
    ls.forEach((l, i) => ctx.fillText(l, M, y + i * lh));
    return y + ls.length * lh;
  }
  // panels are station boards: white, a hairline edge, the card's line as a band along the top with a station tick in it
  function panel(ctx, x, y, w, h, fill, rr, shadow) {
    const col = lineOf(null), r = 16, band = shadow ? 26 : 18;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, w, band);
    ctx.fillStyle = onLine(col); [0.12, 0.5, 0.88].forEach(f => ctx.fillRect(x + w * f - 4, y + band * 0.3, 8, band * 0.7 + 1)); ctx.restore();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }

  // ranked lists, two layouts. Default: the lines run down a bundle on the left and peel off one by one, each as long as its count,
  // one station every 60 px (so more fics, more stations), the rank on a disc, the count at the terminus.
  function bundle(ctx, items, y, fg, o, k) {
    const n = items.length, max = items[0].n || 1, lw = 22, gap = 32, bx = 62, bR = bx + (n - 1) * gap, xS = bR + 48;
    const d = fg === C.paper, cols = d ? BRIGHT : ORDER.slice((ORDER.indexOf(lineOf(k)) + ORDER.length) % ORDER.length).concat(ORDER);
    const size = Math.round(o.size * (n <= 2 ? 1 : 0.84)), lh = Math.round(size * 1.12), unit = x => `${fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`;
    let yy = y + 44;
    const rows = items.map(x => { ctx.font = `600 ${size}px ${SANS}`; const ls = K.lines(ctx, o.label(x), W - M - xS, 2); const b1 = yy + size * 0.8, ly = b1 + (ls.length - 1) * lh + 46; yy = ly + 64; return { x, ls, b1, ly }; });
    // spread the rows over the card when the list is short
    // a short list moves down the card too, so its lines run a long way down from the hub
    const few = n <= 2, extra = Math.max(0, few ? Math.min(260, (1680 - yy) / (n + 1)) : Math.min(110, (1680 - yy) / n));
    rows.forEach((r, i) => { const sh = (i + (few ? 1 : 0)) * extra; r.b1 += sh; r.ly += sh; }); yy += (n - (few ? 0 : 1)) * extra;
    const hub = y + 8;
    ctx.font = `400 32px ${SANS}`;
    rows.forEach((r, i) => {
      const xi = bR - i * gap, cw = ctx.measureText(unit(r.x)).width + 30, room = W - M - xS - cw - 10;
      r.end = xS + Math.max(56, room * r.x.n / max); r.col = cols[i % cols.length];
      route(ctx, [[xi, hub], [xi, r.ly], [r.end, r.ly]], lw, r.col, 40);
    });
    rows.forEach((r, i) => {
      ticks(ctx, [xS + 60, r.ly], [r.end - 18, r.ly], 60, 0, lw, r.col, -1);
      terminus(ctx, r.end, r.ly, 0, lw, r.col);
      disc(ctx, xS + 22, r.ly, 27, r.col, String(i + 1));
      ctx.fillStyle = fg; ctx.font = `600 ${size}px ${SANS}`; r.ls.forEach((l, j) => ctx.fillText(l, xS, r.b1 + j * lh));
      ctx.font = `400 32px ${SANS}`; ctx.fillText(unit(r.x), r.end + 28, r.ly + 11);
    });
    capsule(ctx, bx - 26, hub - 22, bR - bx + 52, 44, 6, WHITE, INK);
    return yy;
  }
  // ships: two lines come in from the margin, meet at an interchange (the rank) and run on together to the terminus
  const PAIRS = [[L.red, L.blue], [L.green, L.magenta], [L.orange, L.purple], [L.teal, L.red], [L.blue, L.green]];
  function shipRows(ctx, items, y, fg, o, k) {
    const max = items[0].n || 1, lw = 15, off = 9, xI = M + 4, xS = xI + 56, nx = M + 62;
    const few = items.length <= 2, size = Math.round(o.size * (few ? 1 : 0.86)), lh = Math.round(size * 1.12), unit = x => `${fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`;
    // measure first, so the rows can spread over the card when the list is short
    let h0 = 0; ctx.font = `600 ${size}px ${SANS}`;
    items.forEach(x => { h0 += size * 0.8 + (K.lines(ctx, o.label(x), W - M - nx, 2).length - 1) * lh + 58 + off + 74; });
    const extra = Math.max(0, few ? Math.min(260, (1680 - y - 10 - h0) / (items.length + 1)) : Math.min(110, (1680 - y - 10 - h0) / items.length));
    let yy = y + 10;
    items.forEach((x, i) => {
      if (i || few) yy += extra;
      ctx.font = `600 ${size}px ${SANS}`; const ls = K.lines(ctx, o.label(x), W - M - nx, 2);
      const b1 = yy + size * 0.8, ly = b1 + (ls.length - 1) * lh + 58, [ca, cb] = PAIRS[i % PAIRS.length];
      ctx.font = `400 32px ${SANS}`; const cw = ctx.measureText(unit(x)).width + 34, end = xS + Math.max(60, (W - M - xS - cw - 6) * x.n / max);
      route(ctx, [[xI - 52, ly - off - 52], [xI, ly - off], [end, ly - off]], lw, ca, 30);
      route(ctx, [[xI - 52, ly + off + 52], [xI, ly + off], [end, ly + off]], lw, cb, 30);
      ticks(ctx, [xS + 40, ly - off], [end - 24, ly - off], 60, 0, lw, ca, 1);
      ticks(ctx, [xS + 40, ly + off], [end - 24, ly + off], 60, 0, lw, cb, -1);
      capsule(ctx, end - 15, ly - off - 22, 30, 2 * off + 44, 5, WHITE, INK);
      ring(ctx, xI + 8, ly, 31, 6, WHITE, INK);
      ctx.fillStyle = INK; ctx.font = `800 40px ${COND}`; ctx.textAlign = "center"; ctx.fillText(String(i + 1), xI + 8, ly + 14); ctx.textAlign = "left";
      ctx.fillStyle = fg; ctx.font = `600 ${size}px ${SANS}`; ls.forEach((l, j) => ctx.fillText(l, nx, b1 + j * lh));
      ctx.font = `400 32px ${SANS}`; ctx.fillText(unit(x), end + 32, ly + 11);
      yy = ly + off + 74;
    });
    return yy;
  }

  // ── cards ──
  // the cover: the year written in lines, each running down to one interchange, the reader's terminus
  const GLYPH = {
    "0": (w, h) => ({ p: [[[0, 0], [w, 0], [w, h], [0, h]]], c: [1], x: [w / 2, h] }),
    "1": (w, h) => ({ p: [[[w * 0.18, w * 0.42], [w * 0.6, 0], [w * 0.6, h]]], x: [w * 0.6, h] }),
    "2": (w, h) => ({ p: [[[0, 0], [w, 0], [w, h - w], [0, h], [w, h]]], x: [w / 2, h] }),
    "3": (w, h) => ({ p: [[[0, 0], [w, 0], [w, h], [0, h]], [[w * 0.28, h * 0.48], [w, h * 0.48]]], x: [w / 2, h] }),
    "4": (w, h) => ({ p: [[[w * 0.7, h], [w * 0.7, 0], [0, w * 0.7], [0, h * 0.64], [w, h * 0.64]]], x: [w * 0.7, h] }),
    "5": (w, h) => ({ p: [[[w, 0], [0, 0], [0, h * 0.45], [w, h * 0.45], [w, h], [0, h]]], x: [w / 2, h] }),
    "6": (w, h) => ({ p: [[[w, 0], [0, 0], [0, h], [w, h], [w, h * 0.5], [0, h * 0.5]]], x: [w / 2, h] }),
    "7": (w, h) => ({ p: [[[0, 0], [w, 0], [w, h * 0.16], [w * 0.4, h * 0.16 + w * 0.6], [w * 0.4, h]]], x: [w * 0.4, h] }),
    "8": (w, h) => ({ p: [[[0, 0], [w, 0], [w, h], [0, h]], [[0, h * 0.47], [w, h * 0.47]]], c: [1, 0], x: [w / 2, h] }),
    "9": (w, h) => ({ p: [[[w, h * 0.53], [0, h * 0.53], [0, 0], [w, 0], [w, h], [0, h]]], x: [w / 2, h] }),
    "E": (w, h) => ({ p: [[[w, 0], [0, 0], [0, h], [w, h]], [[0, h * 0.5], [w * 0.78, h * 0.5]]], x: [w / 2, h] }),
    "V": (w, h) => ({ p: [[[0, 0], [0, h - w / 2], [w / 2, h], [w, h - w / 2], [w, 0]]], x: [w / 2, h] }),
    "R": (w, h) => ({ p: [[[0, h], [0, 0], [w, 0], [w, h * 0.48], [0, h * 0.48]], [[w * 0.34, h * 0.48], [w, h * 0.48 + w * 0.66], [w, h]]], x: [0, h] })
  };
  function cover(ctx, st, o, k) {
    cur = k; const writer = st.kind === "writer";
    const yr = st.year === "all" ? "EVER" : String(st.year), chars = [...yr].filter(ch => GLYPH[ch]).slice(0, 4);
    const n = chars.length || 1, lw = 40, gw = 160, gh = 430, gap = (W - 2 * M - lw - n * gw) / Math.max(1, n - 1);
    const x0 = n === 1 ? (W - gw) / 2 : M + lw / 2, y0 = 300, cols = [L.red, L.blue, L.green, L.orange];
    const hubY = 1090, hx = i => W / 2 + (i - (n - 1) / 2) * 54;
    const G = chars.map((ch, i) => { const g = GLYPH[ch](gw, gh), ox = x0 + i * (gw + gap); return { g, ox, col: cols[i % 4], ex: ox + g.x[0], ey: y0 + g.x[1] }; });
    // lines from each glyph down to the hub
    G.forEach((q, i) => {
      const tx = hx(i), dy = Math.abs(tx - q.ex), ys = q.ey + 44;
      route(ctx, [[q.ex, q.ey], [q.ex, ys], [tx, ys + dy], [tx, hubY]], 30, q.col, 40);
    });
    G.forEach(q => {
      q.g.p.forEach((pts, j) => {
        const P = pts.map(([x, y]) => [q.ox + x, y0 + y]), closed = q.g.c && q.g.c[j];
        route(ctx, P, lw, q.col, 46, { closed });
        if (!closed) { // the ends are termini
          const a = P[0], b = P[1], y = P[P.length - 1], z = P[P.length - 2];
          if (j === 0 || !(q.g.p[0].some(p => q.ox + p[0] === a[0] && y0 + p[1] === a[1]))) terminus(ctx, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), lw * 0.82, q.col);
          terminus(ctx, y[0], y[1], Math.atan2(y[1] - z[1], y[0] - z[0]), lw * 0.82, q.col);
        }
      });
    });
    // where a glyph's line leaves for the hub: an interchange
    G.forEach(q => ring(ctx, q.ex, q.ey, 25, 6, WHITE, INK));
    // the hub: the reader's terminus
    const hw = (n - 1) * 54 + 96; capsule(ctx, W / 2 - hw / 2, hubY - 40, hw, 80, 8, WHITE, INK);
    ctx.fillStyle = INK; ctx.font = `600 30px ${SANS}`; ctx.textAlign = "left"; spaced(ctx, "TERMINUS", W / 2, hubY + 100, 6, "center");
    const who = o.user ? `${o.user}'s` : "Your";
    fitFont(ctx, who, W - 2 * M, 76, 30, s => `600 ${s}px ${SANS}`); ctx.textAlign = "center"; ctx.fillText(who, W / 2, hubY + 184, W - 2 * M);
    ctx.font = `800 92px ${COND}`; ctx.fillText(writer ? "AO3, written." : "AO3, wrapped.", W / 2, hubY + 280); ctx.textAlign = "left";
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${fmt(st.words)} words written.` : `${fmt(st.works)} fics, ${fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.font = `400 42px ${SANS}`; const nl = K.lines(ctx, line, W - 2 * M - 110, 3).length, ph = 70 + nl * 56;
    panel(ctx, M, 1450, W - 2 * M, ph, WHITE, 26, true);
    ctx.fillStyle = INK; ctx.font = `400 42px ${SANS}`; K.text(ctx, line, M + 60, 1450 + 86, W - 2 * M - 110, 56, 3);
    return C.paper;
  }

  // a strip map down the left: a line with a station per total, the number big beside it
  function strip(ctx, rows, top, pitch, col, fg, k) {
    const lx = M + 26, tx = M + 96, ys = rows.map((_, i) => top + i * pitch);
    route(ctx, [[lx, top - 80], [lx, ys[ys.length - 1] + 60]], 22, col, 0, { cap: "butt" });
    terminus(ctx, lx, top - 80, Math.PI / 2, 22, col); terminus(ctx, lx, ys[ys.length - 1] + 60, Math.PI / 2, 22, col);
    const bigW = a => { const m = /^([≈<]) (.*)$/.exec(a); ctx.font = `800 100px ${COND}`; const w = ctx.measureText(m ? m[2] : a).width; ctx.font = `600 64px ${SANS}`; return w + (m ? ctx.measureText(m[1] + " ").width : 0); };
    const nw = rows.map(r => bigW(r[0])); ctx.font = `400 40px ${SANS}`;
    const side = rows.every((r, i) => tx + nw[i] + 24 + ctx.measureText(r[1]).width <= W - M);
    rows.forEach(([a, b], i) => {
      const y = ys[i]; ring(ctx, lx, y - 22, 22, 6, WHITE, INK);
      ctx.fillStyle = fg; const m = /^([≈<]) (.*)$/.exec(a); let ax = tx;
      if (m) { ctx.font = `600 64px ${SANS}`; ctx.fillText(m[1], tx, y + 6); ax += ctx.measureText(m[1] + " ").width; }
      ctx.font = `800 100px ${COND}`; ctx.fillText(m ? m[2] : a, ax, y + 14, W - M - ax);
      ctx.font = `400 40px ${SANS}`; if (side) ctx.fillText(b, tx + nw[i] + 24, y + 10); else K.text(ctx, b, tx, y + 64, W - M - tx, 46, 1);
    });
  }
  function totals(ctx, st, k, lead, big, after, rows, foot) {
    cur = k; const col = lineOf(k);
    ctx.fillStyle = C.paper; ctx.font = `600 58px ${SANS}`; ctx.fillText(lead, M, 372);
    fitFont(ctx, big, W - 2 * M, 350, 120, s => `800 ${s}px ${COND}`); ctx.fillStyle = col; ctx.fillText(big, M - 6, 706);
    ctx.fillStyle = C.paper; ctx.font = `600 54px ${SANS}`; ctx.fillText(after, M, 846);
    strip(ctx, rows, 1000, 150, col, C.paper, k);
    note(ctx, foot, C.paper, 1650);
    return C.ink;
  }
  function numbers(ctx, st, o, k) {
    const rows = [[fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [fmt(st.visits), K.lx("visits in total")]];
    return totals(ctx, st, k, K.lx("You opened"), fmt(st.works), st.works === 1 ? "fic" : "different fics", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const rows = [[fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
      [fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [fmt(st.avgWords), "words per work"]];
    return totals(ctx, st, k, "You wrote", fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }
  function wreach(ctx, st, o, k) {
    cur = k; const col = lineOf(k);
    ctx.fillStyle = INK; const y = heading(ctx, "Your readers showed up", 330, k);
    const rows = [[fmt(st.hits), st.hits === 1 ? "hit" : "hits"], [fmt(st.kudos), "kudos"], [fmt(st.comments), st.comments === 1 ? "comment thread" : "comment threads"], [fmt(st.bookmarks), st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([fmt(st.subs), st.subs === 1 ? "subscription" : "subscriptions"]);
    const top = Math.max(y + 170, 640), pitch = Math.min(190, (1400 - top) / Math.max(1, rows.length - 1));
    strip(ctx, rows, top, pitch, col, INK, k);
    if (st.userSubs) { ctx.fillStyle = INK; ctx.font = `600 42px ${SANS}`; K.text(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, top + (rows.length - 1) * pitch + 140, W - 2 * M, 52, 2); }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, INK, 1650);
    return C.sun;
  }

  // ratings: one hub, five branch lines in the AO3 rating colours, each as long as its count
  function ratings(ctx, st, o, k) {
    cur = k; const base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(r => r.n));
    ctx.fillStyle = C.paper; const hy = heading(ctx, "How spicy was your year?", 330, k);
    const rs = st.ratings.slice(0, 5), n = rs.length, pitch = 168, top = Math.max(hy + 150, 600), mid = top + (n - 1) * pitch / 2, bp = 34, lw = 22;
    const hubX = M + 40, xE = hubX + 46 + (n - 1) / 2 * (pitch - bp), room = W - M - xE;
    // the trunk into the hub
    route(ctx, [[-20, mid], [hubX, mid]], 30, C.paper, 0, { cap: "butt" });
    rs.forEach((r, i) => {
      const yb = mid + (i - (n - 1) / 2) * bp, yr = top + i * pitch, dy = Math.abs(yr - yb), col = K.RCOL[r.name] || C.NR, end = xE + Math.max(30, room * r.n / max);
      route(ctx, [[hubX, yb], [xE - dy, yb], [xE, yr], [end, yr]], lw, col, 36);
      ticks(ctx, [xE + 40, yr], [end - 20, yr], 60, 0, lw, col, -1);
      terminus(ctx, end, yr, 0, lw, col);
      const pct = base ? Math.round(r.n / base * 100) : 0;
      ctx.fillStyle = C.paper; ctx.font = `600 46px ${SANS}`; ctx.fillText(K.RSHORT[r.name] || r.name, xE, yr - 36, room * 0.6);
      ctx.font = `400 40px ${SANS}`; ctx.textAlign = "right"; ctx.fillText(`${fmt(r.n)} · ${pct}%`, W - M, yr - 36); ctx.textAlign = "left";
    });
    capsule(ctx, hubX - 24, mid - (n - 1) / 2 * bp - 30, 48, (n - 1) * bp + 60, 6, WHITE, INK);
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) { const y = Math.max(top + (n - 1) * pitch + 130, 1470); ctx.fillStyle = L.yellow; ctx.font = `600 30px ${SANS}`; spaced(ctx, "CATEGORIES", M, y, 5);
      ctx.fillStyle = C.paper; ctx.font = `600 44px ${SANS}`; K.text(ctx, cats, M, y + 66, W - 2 * M, 54, 2); }
    return C.ink;
  }

  // the year: one line snaking through twelve stations, each as big as its month, the count beside it
  function months(ctx, st, o, k) {
    cur = k; const col = lineOf(k), ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    ctx.fillStyle = INK; heading(ctx, st.kind === "writer" ? "Your writing year" : "Your reading year", 330, k, true);
    ctx.font = `400 40px ${SANS}`; K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`, M, 420, W - 2 * M, 50, 2);
    const max = Math.max(1, ...ms), rows = [720, 1050, 1380], xs = [0, 1, 2, 3].map(j => M + 111 + j * 222), lx = 58, rx = W - 58, lw = 26;
    route(ctx, [[lx, rows[0]], [rx, rows[0]], [rx, rows[1]], [lx, rows[1]], [lx, rows[2]], [rx, rows[2]]], lw, col, 110);
    terminus(ctx, lx, rows[0], 0, lw, col); terminus(ctx, rx, rows[2], 0, lw, col);
    // direction of travel: small white chevrons between the stations and on the turns
    const chev = (x, y, dx, dy) => { ctx.moveTo(x - dx * 5 - dy * 7, y - dy * 5 - dx * 7); ctx.lineTo(x + dx * 4, y + dy * 4); ctx.lineTo(x - dx * 5 + dy * 7, y - dy * 5 + dx * 7); };
    ctx.save(); ctx.strokeStyle = WHITE; ctx.lineWidth = 4.5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    rows.forEach((y, r) => { const dir = r === 1 ? -1 : 1; for (let j = 0; j < 3; j++) chev((xs[j] + xs[j + 1]) / 2, y, dir, 0); });
    chev(rx, (rows[0] + rows[1]) / 2, 0, 1); chev(lx, (rows[1] + rows[2]) / 2, 0, 1);
    ctx.stroke(); ctx.restore();
    ms.forEach((v, i) => {
      const row = Math.floor(i / 4), j = row === 1 ? 3 - (i % 4) : i % 4, x = xs[j], y = rows[row], busy = i === b && v > 0;
      const r = v ? 20 + 38 * Math.sqrt(v / max) : 0;
      if (v) ring(ctx, x, y, r, busy ? 8 : 6, busy ? C.hot : WHITE, INK);
      else tick(ctx, x, y, lw, col, -1);
      ctx.fillStyle = INK; ctx.font = `600 32px ${SANS}`; ctx.textAlign = "left"; spaced(ctx, K.MONTHS[i].toUpperCase(), x, y - 82, 4, "center");
      ctx.textAlign = "center"; ctx.fillStyle = busy ? C.hot : INK; ctx.globalAlpha = v ? 1 : 0.6;
      let s = 72; ctx.font = `800 ${s}px ${COND}`; while (ctx.measureText(fmt(v)).width > 200 && s > 36) { s -= 4; ctx.font = `800 ${s}px ${COND}`; }
      ctx.fillText(fmt(v), x, y + 66 + 62); ctx.globalAlpha = 1; ctx.textAlign = "left";
    });
    note(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), INK, 1630);
    return C.paper;
  }

  // tags: two strip-map rows, station names set at 45 degrees, bigger for the tags you read more
  function tags(ctx, st, o, k) {
    cur = k; const col = lineOf(k), list = st.tags.slice(0, 14), max = list[0] ? list[0].n : 1, lw = 24;
    ctx.fillStyle = INK; heading(ctx, "Your tags, wrangled", 330, k, true);
    sub(ctx, st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", INK, 420);
    const two = list.length > 7, per = two ? Math.ceil(list.length / 2) : list.length, rows = two ? [1060, 1590] : [1240], lx = 58, rx = W - 58;
    const step = Math.min(two ? 124 : 140, 640 / Math.max(1, per - 1));
    route(ctx, two ? [[lx, rows[0]], [rx, rows[0]], [rx, rows[1]], [lx, rows[1]]] : [[lx, rows[0]], [rx, rows[0]]], lw, col, 100);
    terminus(ctx, lx, rows[0], 0, lw, col); terminus(ctx, lx, rows[rows.length - 1], 0, lw, col);
    if (!two) terminus(ctx, rx, rows[0], 0, lw, col);
    list.forEach((t, i) => {
      const row = Math.floor(i / per), j = i % per, x = 140 + j * step, y = rows[row], top3 = i < 3;
      if (top3) ring(ctx, x, y, 24, 6, WHITE, INK); else tick(ctx, x, y, lw, col, 1);
      const size = Math.round((two ? 32 : 40) + (two ? 18 : 22) * Math.sqrt(t.n / max));
      ctx.font = `${top3 ? 600 : 400} ${size}px ${SANS}`;
      const lim = Math.min(640, ((two && row === 1 ? rx - lw - 14 : W - 30) - x) / 0.7071 - 30, (y - (row ? rows[0] + 60 : 500)) / 0.7071 - 20);
      const label = K.lines(ctx, t.name, lim, 1)[0] || "";
      ctx.save(); ctx.translate(x + 10, y - 34); ctx.rotate(-Math.PI / 4); ctx.fillStyle = top3 ? C.hot : INK; ctx.fillText(label, 0, 0); ctx.restore();
    });
    return C.lilac;
  }

  // the reader type: a station on four lines, "you are here", with the lines you can change to
  function type(ctx, st, o, k) {
    cur = k; const t = st.type, name = t.name.replace(/^The /, ""), cols = [L.red, L.blue, L.green, L.orange], ly = 560, gap = 34;
    ctx.fillStyle = INK; ctx.font = `600 32px ${SANS}`; spaced(ctx, st.kind === "writer" ? "YOUR WRITER TYPE" : "YOUR READER TYPE", W / 2, 372, 7, "center");
    cols.forEach((c, i) => { const y = ly + (i - 1.5) * gap; route(ctx, [[-20, y], [W + 20, y]], 24, c, 0, { cap: "butt" }); ticks(ctx, [80, y], [W / 2 - 130, y], 96, 0, 24, c, i < 2 ? 1 : -1); ticks(ctx, [W / 2 + 130, y], [W - 80, y], 96, 0, 24, c, i < 2 ? 1 : -1); });
    capsule(ctx, W / 2 - 58, ly - 1.5 * gap - 46, 116, 3 * gap + 92, 9, WHITE, INK);
    ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.font = `400 50px ${SANS}`; ctx.fillText("The", W / 2, 760);
    let size = 170; const fitN = () => { ctx.font = `800 ${size}px ${COND}`; return K.lines(ctx, name, W - 2 * M, 9); };
    let ls = fitN(); while ((ls.length > 2 || ls.some(l => ctx.measureText(l).width > W - 2 * M)) && size > 90) { size -= 8; ls = fitN(); }
    ls = K.lines(ctx, name, W - 2 * M, 3); const lh = size * 0.9; ls.forEach((l, i) => ctx.fillText(l, W / 2, 760 + size * 0.86 + i * lh, W - 2 * M));
    let y = 760 + size * 0.86 + (ls.length - 1) * lh + 70; ctx.textAlign = "left";
    ctx.font = `400 44px ${SANS}`; const nl = K.lines(ctx, t.line, W - 2 * M - 110, 4).length, ph = 66 + nl * 58;
    panel(ctx, M, y, W - 2 * M, ph, WHITE, 26, true);
    ctx.fillStyle = INK; ctx.font = `400 44px ${SANS}`; K.text(ctx, t.line, M + 60, y + 86, W - 2 * M - 110, 58, 4);
    y += ph + 80;
    if (t.traits.length && y < 1660) {
      ctx.fillStyle = INK; ctx.font = `600 30px ${SANS}`; spaced(ctx, "CHANGE HERE FOR", M, y, 6); y += 62;
      let x = M; ctx.font = `600 40px ${SANS}`;
      t.traits.slice(0, 4).forEach((tr, i) => {
        const w = Math.min(ctx.measureText(tr).width, W - 2 * M - 60) + 60 + 34;
        if (x > M && x + w > W - M) { x = M; y += 64; } if (y > 1720) return;
        disc(ctx, x + 22, y - 14, 22, ORDER[(i + 2) % ORDER.length], null);
        ctx.fillStyle = INK; ctx.font = `600 40px ${SANS}`; ctx.fillText(tr, x + 56, y, W - M - x - 56); x += w;
      });
    }
    return C.coral;
  }

  // the summary: a map key. Each row is a station on a line down the key's edge
  function summary(ctx, st, o, k) {
    cur = k; const writer = st.kind === "writer", col = lineOf(k);
    ctx.fillStyle = INK; ctx.font = `400 44px ${SANS}`;
    ctx.fillText(writer ? (st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`), M, 272, W - 2 * M);
    const lx = M + 52, X = M + 96, R = W - M - 44, kw = 286, top = 320;
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    const keys = [["Rating:", topR && topR.n ? topR.name : ""], ["Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", ")], ["Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", ")],
      ["Characters:", st.chars.slice(0, 4).map(s => s.name).join(", ")], ["Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", ")]];
    // lay out first: the board is as tall as what's on it
    let y = top + 110; const rows = [];
    keys.forEach(([key, v]) => { if (!v) return; ctx.font = `400 36px ${SANS}`; const ls = K.lines(ctx, v, R - X - kw, 3); rows.push({ key, ls, y }); y += ls.length * 46 + 30; });
    const divY = y + 4, who = `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`, nw = W - 2 * M - 104;
    // the name shrinks until its longest word fits, then wraps to two lines at most
    let ns = 64; const tooWide = () => who.split(" ").some(w => ctx.measureText(w).width > nw);
    ctx.font = `800 ${ns}px ${SANS}`; while ((tooWide() || K.lines(ctx, who, nw, 9).length > 2) && ns > 30) { ns -= 2; ctx.font = `800 ${ns}px ${SANS}`; }
    const nls = K.lines(ctx, who, nw, 2), nameY = divY + 112, typeY = nameY + (nls.length - 1) * ns * 1.1 + 58, statY = typeY + 92;
    const sp = Math.max(122, Math.min(156, 1744 - 112 - statY)), bottom = Math.min(1750, statY + sp + 112);
    panel(ctx, M, top, W - 2 * M, bottom - top, WHITE, 26, false);
    if (rows.length) { route(ctx, [[lx, rows[0].y - 50], [lx, rows[rows.length - 1].y + 10]], 18, col, 0); terminus(ctx, lx, rows[0].y - 50, Math.PI / 2, 18, col); }
    rows.forEach(r => {
      ring(ctx, lx, r.y - 12, 16, 5, WHITE, INK);
      ctx.fillStyle = INK; ctx.font = `600 31px ${SANS}`; ctx.fillText(r.key, X, r.y, kw - 16);
      ctx.font = `400 36px ${SANS}`; r.ls.forEach((l, j) => ctx.fillText(l, X + kw, r.y + j * 46));
    });
    // a bundle of three lines across the key
    [L.red, L.blue, L.green].forEach((c, i) => route(ctx, [[M + 30, divY + i * 16], [W - M - 30, divY + i * 16]], 12, c, 0, { cap: "butt" }));
    ctx.fillStyle = INK; ctx.font = `800 ${ns}px ${SANS}`; nls.forEach((l, i) => ctx.fillText(l, M + 52, nameY + i * ns * 1.1));
    ctx.font = `400 36px ${SANS}`; ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), M + 52, typeY, nw);
    const stats = writer ? [["Works", fmt(st.works)], ["Words", fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", fmt(st.kudos)]]
      : [["Works", fmt(st.works)], ["Words", fmt(st.words)], [K.lx("Visits"), fmt(st.visits)], ["Fandoms", fmt(st.fandoms.length)]];
    const cw = (W - 2 * M - 104) / 2;
    stats.forEach(([kk, v], i) => {
      const x = M + 52 + (i % 2) * cw, yy = statY + Math.floor(i / 2) * sp;
      ctx.fillStyle = INK; ctx.font = `600 30px ${SANS}`; ctx.fillText(kk, x, yy, cw - 20);
      fitFont(ctx, v, cw - 30, 80, 40, s => `800 ${s}px ${COND}`); ctx.fillStyle = [L.red, L.blue, L.green, L.purple][i]; ctx.fillText(v, x, yy + 74);
    });
    return C.lilac;
  }

  // the reread: the work on a station board, then a loop line ridden once per visit, the count inside it
  function reread(ctx, st, o, k) {
    cur = k; const w = st.reread, v = w.v || 1, col = lineOf(k);
    ctx.fillStyle = C.paper; heading(ctx, "The one you couldn't put down", 330, k);
    ctx.font = `600 58px ${SANS}`; const tl = Math.max(1, Math.min(4, K.lines(ctx, w.t, W - 2 * M - 110, 4).length)), boxH = 300 + tl * 70;
    panel(ctx, M, 540, W - 2 * M, boxH, WHITE, 26, true);
    ctx.fillStyle = INK; ctx.font = `600 58px ${SANS}`; let y = K.text(ctx, w.t, M + 56, 650, W - 2 * M - 110, 70, 4);
    ctx.font = `400 40px ${SANS}`; y = K.text(ctx, "by " + (w.a || []).join(", "), M + 56, y + 22, W - 2 * M - 110, 50, 1);
    ctx.fillStyle = L.blue; y = K.text(ctx, (w.f || []).map(f => self.FW ? FW.shortFandom(f) : f).join(", "), M + 56, y + 6, W - 2 * M - 110, 50, 1);
    ctx.fillStyle = INK; ctx.font = `400 36px ${SANS}`; ctx.fillText(`${fmt(w.w)} words`, M + 56, 540 + boxH - 44);
    // the loop, centred in the space under the board
    const pb = 540 + boxH, R = 150, lw = 26, blockH = 2 * R + 150, cy = pb + Math.max(70, (1730 - pb - blockH) / 2) + R, cx = W / 2, a = (W - 2 * M - 2 * R - lw) / 2;
    const per = 4 * a + 2 * Math.PI * R, ns = Math.min(v, 40);
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.roundRect(cx - a - R, cy - R, 2 * a + 2 * R, 2 * R, R); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 13; ctx.beginPath();
    for (let i = 0; i < ns; i++) { // a station per visit, ticks pointing out
      let t = (i + 0.5) / ns * per, x, y2, nx, ny;
      if (t < 2 * a) { x = cx - a + t; y2 = cy - R; nx = 0; ny = -1; }
      else if ((t -= 2 * a) < Math.PI * R) { const g = -Math.PI / 2 + t / R; x = cx + a + Math.cos(g) * R; y2 = cy + Math.sin(g) * R; nx = Math.cos(g); ny = Math.sin(g); }
      else if ((t -= Math.PI * R) < 2 * a) { x = cx + a - t; y2 = cy + R; nx = 0; ny = 1; }
      else { t -= 2 * a; const g = Math.PI / 2 + t / R; x = cx - a + Math.cos(g) * R; y2 = cy + Math.sin(g) * R; nx = Math.cos(g); ny = Math.sin(g); }
      ctx.moveTo(x, y2); ctx.lineTo(x + nx * 28, y2 + ny * 28);
    }
    ctx.stroke(); ctx.restore();
    ring(ctx, cx - a, cy - R, 24, 6, WHITE, INK);
    ctx.textAlign = "center"; ctx.fillStyle = L.yellow; const big = `${fmt(v)}×`; fitFont(ctx, big, 2 * a + R, 230, 90, s => `800 ${s}px ${COND}`); ctx.fillText(big, cx, cy + 80);
    ctx.fillStyle = C.paper; ctx.font = `600 46px ${SANS}`;
    K.lines(ctx, v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, W / 2, cy + R + 110 + i * 56));
    ctx.textAlign = "left";
    return C.violet;
  }

  // the writer's top works: the work on a station board, the big number, then a short line through its other counts
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => self.FW ? FW.shortFandom(f) : f).join(", ");
  function workCard(ctx, st, k, w, title, big, unit, stops, extra, foot, bg) {
    cur = k; const d = dark(bg), fg = d ? C.paper : INK, col = lineOf(k), bright = d && K.contrast(col, bg) < 3 ? L.yellow : col;
    ctx.fillStyle = fg; heading(ctx, title, 330, k);
    ctx.font = `600 56px ${SANS}`; const tl = Math.max(1, Math.min(3, K.lines(ctx, w.t, W - 2 * M - 110, 3).length)), fl = fandomLine(w), boxH = 150 + tl * 68 + (fl ? 56 : 0);
    panel(ctx, M, 520, W - 2 * M, boxH, WHITE, 26, true);
    ctx.fillStyle = INK; ctx.font = `600 56px ${SANS}`; let y = K.text(ctx, w.t, M + 56, 630, W - 2 * M - 110, 68, 3);
    if (fl) { ctx.fillStyle = L.blue; ctx.font = `400 38px ${SANS}`; K.text(ctx, fl, M + 56, y + 8, W - 2 * M - 110, 48, 1); }
    y = 520 + boxH;
    y = Math.max(y, 880);
    ctx.fillStyle = bright; fitFont(ctx, big, W - 2 * M, 230, 90, s => `800 ${s}px ${COND}`); ctx.fillText(big, M - 4, y + 260);
    ctx.fillStyle = fg; ctx.font = `600 50px ${SANS}`; ctx.fillText(unit, M, y + 332);
    const ly = y + 486, n = stops.length, sx = i => M + 40 + i * (W - 2 * M - 80) / Math.max(1, n - 1);
    route(ctx, [[M, ly], [W - M, ly]], 22, bright, 0, { cap: "butt" }); terminus(ctx, M, ly, 0, 22, bright); terminus(ctx, W - M, ly, 0, 22, bright);
    stops.forEach(([num, lab], i) => {
      const x = n === 1 ? W / 2 : sx(i), al = n === 1 ? "center" : i === 0 ? "left" : i === n - 1 ? "right" : "center", tx = al === "left" ? M : al === "right" ? W - M : x;
      ring(ctx, x, ly, 22, 6, WHITE, INK);
      ctx.fillStyle = fg; ctx.textAlign = al; ctx.font = `800 70px ${COND}`; ctx.fillText(num, tx, ly - 44, 300);
      ctx.font = `400 34px ${SANS}`; ctx.fillText(lab, tx, ly + 72, 300); ctx.textAlign = "left";
    });
    if (extra) { ctx.fillStyle = fg; ctx.font = `400 40px ${SANS}`; K.text(ctx, extra, M, ly + 170, W - 2 * M, 50, 2); }
    note(ctx, foot, fg, 1650);
    return bg;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    return workCard(ctx, st, k, w, "Your most-read work", fmt(w.h), w.h === 1 ? "hit" : "hits",
      [[fmt(w.k), "kudos"], [fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads"], [fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks"]], "",
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, C.violet);
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, r = Math.round(w.k / w.h * 1000) / 10;
    return workCard(ctx, st, k, w, "The one they loved most", String(r), "kudos per 100 hits", [[fmt(w.k), "kudos"], [fmt(w.h), w.h === 1 ? "hit" : "hits"]],
      `Across all the works on these cards, it was ${st.kph}.`, "Works with fewer than 100 hits are left out.", C.coral);
  }

  // the long haul: the longest fic as a long line, one station per chapter
  function longhaul(ctx, st, o, k) {
    cur = k; const w = st.longest, col = lineOf(k);
    ctx.fillStyle = INK; heading(ctx, "The long haul", 330, k, true);
    sub(ctx, st.year === "all" ? "Your longest fic" : "Your longest fic this year", INK, 420);
    fitFont(ctx, fmt(w.w), W - 2 * M, 230, 100, s => `800 ${s}px ${COND}`); ctx.fillText(fmt(w.w), M - 4, 650);
    ctx.font = `600 48px ${SANS}`; ctx.fillText("words", M, 720);
    ctx.font = `600 50px ${SANS}`; let y = K.text(ctx, w.t, M, 820, W - 2 * M, 62, 3);
    ctx.font = `400 38px ${SANS}`; y = K.text(ctx, "by " + (w.a || []).join(", "), M, y + 6, W - 2 * M, 48, 1);
    const ch = Math.max(1, w.chp || 1), ly = Math.max(y + 70, 1040), x1 = w.done ? W - M - 20 : W - M - 200, lw = 24;
    route(ctx, [[M + 10, ly], [x1, ly]], lw, col, 0, { cap: "butt" });
    if (!w.done) { ctx.save(); ctx.setLineDash([22, 18]); route(ctx, [[x1 + 20, ly], [W - 40, ly]], lw, K.mix(C.sun, INK, 0.3), 0, { cap: "butt" }); ctx.restore(); }
    terminus(ctx, M + 10, ly, 0, lw, col); if (w.done) terminus(ctx, x1, ly, 0, lw, col);
    ticks(ctx, [M + 50, ly], [x1 - 30, ly], Math.max(14, (x1 - M - 80) / Math.max(1, Math.min(ch, 48) - 1)), 0, lw, col, -1, Math.min(ch, 48));
    ctx.fillStyle = INK; ctx.font = `400 32px ${SANS}`; ctx.fillText("Chapter 1", M, ly + 76);
    ctx.textAlign = "right"; ctx.fillText(w.done ? `${fmt(ch)} chapter${ch === 1 ? "" : "s"}, the end` : `${fmt(ch)} chapter${ch === 1 ? "" : "s"} so far`, W - M, ly + 76); ctx.textAlign = "left";
    const py = Math.max(ly + 150, 1220);
    panel(ctx, M, py, W - 2 * M, 380, WHITE, 26, true);
    ctx.fillStyle = INK; ctx.font = `800 130px ${COND}`; ctx.fillText(`${Math.round(st.wipShare * 100)}%`, M + 60, py + 166);
    ctx.font = `600 42px ${SANS}`; K.text(ctx, "of your fics were still works in progress. Brave.", M + 60, py + 236, W - 2 * M - 110, 52, 2);
    ctx.font = `400 34px ${SANS}`; ctx.fillText(`${fmt(st.oneshots)} oneshots · average fic ${fmt(st.avgWords)} words`, M + 60, py + 342, W - 2 * M - 110);
    return C.sun;
  }

  F.addStyle("transit", {
    label: "Transit Map",
    files: [["Big Shoulders Display", "big-shoulders-display-latin-800-normal.woff2", { weight: "800" }]],
    // ink and violet are the night map; paper is the day map; sun, coral, mint and lilac are pale fare-zone tints
    c: { ink: "#12151d", violet: "#192447", paper: "#f7f6f1", sun: "#fbf0cc", coral: "#fbe2db", mint: "#dff0e2", lilac: "#e0eaf7", hot: "#c4271d" },
    font(size, weight, role) {
      if (role === "serif") return `400 ${Math.round(size * 0.92)}px ${SANS}`;
      // the condensed display face is a Latin subset: only for big numbers and fixed titles (90px and up), never names or tags
      if (weight >= 800) return size >= 90 ? `800 ${Math.round(size * 1.12)}px ${COND}` : `800 ${size}px ${SANS}`;
      if (weight >= 600) return `600 ${size}px ${SANS}`;
      return `400 ${size}px ${SANS}`;
    },
    heading,
    frame(ctx, k) {
      cur = k; const d = dark(k.bg), col = lineOf(k), fg = k.fg;
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      // progress: the route strip, "you are here" on this card
      const y = 60, x0 = 58, x1 = W - 58, n = Math.max(1, k.total), step = n > 1 ? (x1 - x0) / (n - 1) : 0, cx = x0 + k.idx * step;
      const grey = d ? "rgba(255,255,255,0.26)" : "rgba(18,21,29,0.18)", lineCol = d && col === L.blue ? "#3d8bff" : col;
      route(ctx, [[x0, y], [x1, y]], 12, grey, 0, { cap: "butt" });
      if (k.idx > 0) route(ctx, [[x0, y], [cx, y]], 12, lineCol, 0, { cap: "butt" });
      ctx.fillStyle = grey; ctx.beginPath();
      for (let i = 0; i < n; i++) { if (i === k.idx) continue; ctx.fillStyle = i < k.idx ? lineCol : grey; ctx.fillRect(x0 + i * step - 4, y + 6, 8, 12); }
      terminus(ctx, x0, y, 0, 12, k.idx > 0 ? lineCol : grey); terminus(ctx, x1, y, 0, 12, grey);
      ring(ctx, cx, y, 16, 6, WHITE, INK);
      // headline beside the card's line disc
      disc(ctx, M + 28, 140, 30, d && col === L.blue ? "#3d8bff" : col, String(k.idx + 1));
      ctx.fillStyle = fg; const hx = M + 76, hw = W - M - hx;
      let s = 34; ctx.font = `600 ${s}px ${SANS}`;
      while (ctx.measureText(k.head).width > hw && s > 26) { s -= 2; ctx.font = `600 ${s}px ${SANS}`; }
      if (ctx.measureText(k.head).width <= hw) ctx.fillText(k.head, hx, 140 + s * 0.36);
      else { // two lines, never cut
        s = 28; const tooWide = () => k.head.split(" ").some(w => ctx.measureText(w).width > hw);
        ctx.font = `600 ${s}px ${SANS}`; while ((K.lines(ctx, k.head, hw, 9).length > 2 || tooWide()) && s > 16) { s -= 2; ctx.font = `600 ${s}px ${SANS}`; }
        K.lines(ctx, k.head, hw, 2).forEach((l, i) => ctx.fillText(l, hx, 140 - s * 0.24 + i * s * 1.18, hw));
      }
      // footer: the way out
      if (!k.opts.clean) {
        ctx.fillStyle = fg; ctx.beginPath(); ctx.roundRect(M, 1814, 50, 50, 10); ctx.fill();
        ctx.strokeStyle = k.bg; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(M + 13, 1839); ctx.lineTo(M + 37, 1839); ctx.moveTo(M + 27, 1828); ctx.lineTo(M + 38, 1839); ctx.lineTo(M + 27, 1850); ctx.stroke();
        ctx.fillStyle = fg; ctx.font = `600 38px ${SANS}`; ctx.fillText("ficwrapped.yansquared.com", M + 70, 1852);
      } else { ctx.fillStyle = fg; ctx.globalAlpha = 0.62; ctx.font = `600 28px ${SANS}`; ctx.fillText("FicWrapped", M, 1852); ctx.globalAlpha = 1; }
    },
    mark() {},
    panel,
    rank(ctx, list, y, fg, accent, o, k) {
      if (k) cur = k; const items = list.slice(0, o.n); if (!items.length) return y;
      return k && (k.id === "ships" || k.id === "wships") ? shipRows(ctx, items, y, fg, o, k) : bundle(ctx, items, y, fg, o, k);
    },
    cards: { cover, numbers, wwords, wreach, wtop, wloved, ratings, months, tags, type, summary, wsummary: summary, reread, longhaul }
  });
  F.STYLES.transit.cards.wcover = cover;
})();
