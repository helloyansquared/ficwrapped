/* Patchwork Quilt: every card is a patchwork quilt. Cotton prints (calico florals, gingham, ticking stripes, polka dots,
   sprigs) pieced into squares and half-square triangles, puffed up by the batting, quilted with running stitches and
   finished with a bound edge. Headings and big numbers are felt letters stitched on; stats sit on felt shapes with a
   blanket stitch or on sewn-in muslin labels; the progress is a row of sewing buttons; the web address is printed on the
   selvage. The fandoms are patches as big as their counts, the months a sampler of twelve blocks, the ratings five
   half-square triangles, the reader type the label on the back. Generic quilting conventions, all drawn here: no real
   pattern company, fabric line or brand. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const BODY = "'Bricolage Grotesque', system-ui, sans-serif", SERIF = "Literata, Georgia, serif", HAND = "Caveat, 'Bricolage Grotesque', cursive";
  // the fabric shelf: cranberry, mustard, denim, navy, sage, dusty rose, rust, and the creams
  const CRAN = "#9b2335", WINE = "#6f1a2a", MUST = "#d9a441", DENIM = "#46638c", NAVY = "#25304b", SAGE = "#8aa883", ROSE = "#e0a297", RUST = "#b85c34";
  const CREAM = "#f5ecd7", OAT = "#e7d9bb", MUSLIN = "#fbf6ea", BROWN = "#3a2721", PETAL = "#f6e6c8";
  // Bricolage ships as 400, 600 and 800 (the site serves 500 to 700 from the 600 file), so ask for exactly those
  const wt = w => (w >= 800 ? 800 : w >= 500 ? 600 : 400);
  const body = (s, w) => `${wt(w || 400)} ${Math.round(s)}px ${BODY}`;
  const ital = s => `italic ${Math.round(s)}px ${SERIF}`;
  const serif = (s, w) => `${(w || 400) >= 500 ? 600 : 400} ${Math.round(s)}px ${SERIF}`;
  const hand = (s, w) => `${(w || 400) >= 500 ? 700 : 400} ${Math.round(s)}px ${HAND}`;
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  const lum = h => (/^#[0-9a-f]{6}$/i.test(h) ? 0.05 * K.contrast(h, "#000000") - 0.05 : 0.5);
  const dark = bg => bg === C.ink || bg === C.violet;
  const TAU = Math.PI * 2;

  // ── cotton prints: six small tiles, each drawn once and repeated ──
  const TILES = {};
  // draw f at (x, y) and at its copies across the tile's edges, so the print repeats without a seam
  const around = (s, x, y, f) => { for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) f(x + dx, y + dy); };
  function bloom(g, x, y, r, petal, mid) {
    g.fillStyle = petal; g.beginPath();
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2, px = x + Math.cos(a) * r * 0.56, py = y + Math.sin(a) * r * 0.56; g.moveTo(px + r * 0.46, py); g.arc(px, py, r * 0.46, 0, TAU); }
    g.fill(); g.fillStyle = mid; g.beginPath(); g.arc(x, y, r * 0.3, 0, TAU); g.fill();
  }
  function leaf(g, x, y, l, a, col) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0); g.fill(); g.restore(); }
  function specks(g, s, r, n, rad, col) { g.fillStyle = col; for (let i = 0; i < n; i++) { const x = r() * s, y = r() * s; around(s, x, y, (X, Y) => { g.beginPath(); g.arc(X, Y, rad, 0, TAU); g.fill(); }); } }
  const PRINTS = {
    // calico: tiny cream flowers with leaves on cranberry
    calico: { s: 128, base: CRAN, draw(g, s, r) {
      for (let i = 0; i < 8; i++) {
        const x = (i % 4) * 32 + 16 + (r() - 0.5) * 12, y = Math.floor(i / 4) * 64 + 18 + (i % 2) * 32 + (r() - 0.5) * 10, a = r() * TAU;
        around(s, x, y, (X, Y) => { leaf(g, X, Y, 13, a, "#86a174"); leaf(g, X, Y, 11, a + 2.5, "#86a174"); bloom(g, X, Y, 10, PETAL, MUST); });
      }
      specks(g, s, r, 18, 1.6, "rgba(246,230,200,0.85)");
    } },
    // polka dots on mustard
    dots: { s: 56, base: MUST, draw(g) { g.fillStyle = "#fbf1da"; g.beginPath(); [[14, 14], [42, 42]].forEach(([x, y]) => { g.moveTo(x + 7, y); g.arc(x, y, 7, 0, TAU); }); g.fill(); } },
    // denim-blue gingham: two half-tone bands crossing, darker where they meet
    gingham: { s: 44, base: "#f4f0e6", draw(g, s) { g.fillStyle = "rgba(55,86,134,0.5)"; g.fillRect(0, 0, s, s / 2); g.fillRect(0, 0, s / 2, s); } },
    // ticking: a wide and a narrow denim stripe on cream
    ticking: { s: 40, base: "#efe5cf", draw(g) { g.fillStyle = "#4a6390"; g.fillRect(4, 0, 10, 40); g.fillRect(21, 0, 3, 40); } },
    // sprigs: little cream branches and mustard berries on sage
    sprig: { s: 128, base: SAGE, draw(g, s, r) {
      for (let i = 0; i < 6; i++) {
        const x = (i % 3) * 43 + 20 + (r() - 0.5) * 10, y = Math.floor(i / 3) * 64 + 26 + (i % 2) * 22, a = r() * TAU;
        around(s, x, y, (X, Y) => {
          g.save(); g.translate(X, Y); g.rotate(a); g.strokeStyle = "#f4ecd6"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(0, -5, 14, 0); g.stroke();
          [[-8, -1, -0.9], [-2, -2, 0.9], [4, -2, -0.8], [10, -1, 0.8]].forEach(([lx, ly, la]) => leaf(g, lx, ly, 8, la, "#f4ecd6"));
          g.fillStyle = MUST; g.beginPath(); g.arc(15, 1, 2.6, 0, TAU); g.fill(); g.restore();
        });
      }
      specks(g, s, r, 10, 1.4, "rgba(244,236,214,0.8)");
    } },
    // small rose flowers on navy
    floral: { s: 128, base: NAVY, draw(g, s, r) {
      for (let i = 0; i < 8; i++) {
        const x = (i % 4) * 32 + 16 + (r() - 0.5) * 12, y = Math.floor(i / 4) * 64 + 20 + (i % 2) * 32 + (r() - 0.5) * 10, a = r() * TAU;
        around(s, x, y, (X, Y) => { leaf(g, X, Y, 12, a, "#7f9f86"); bloom(g, X, Y, 9, "#e8a59d", "#f2d27a"); });
      }
      specks(g, s, r, 16, 1.5, "rgba(250,240,220,0.7)");
    } }
  };
  function tile(name) {
    if (TILES[name]) return TILES[name];
    const p = PRINTS[name], cv = document.createElement("canvas"); cv.width = cv.height = p.s;
    const g = cv.getContext("2d"); g.fillStyle = p.base; g.fillRect(0, 0, p.s, p.s); p.draw(g, p.s, K.rng("print:" + name));
    return (TILES[name] = cv);
  }
  // a fabric: [colour, print tile or 0, 1 if it reads dark (light thread on it)]
  const FAB = {
    calico: [CRAN, "calico", 1], floral: [NAVY, "floral", 1], dots: [MUST, "dots", 0], gingham: ["#c9d2df", "gingham", 0], ticking: ["#efe5cf", "ticking", 0], sprig: [SAGE, "sprig", 0],
    cran: [CRAN, 0, 1], wine: [WINE, 0, 1], navy: [NAVY, 0, 1], denim: [DENIM, 0, 1], rust: [RUST, 0, 1],
    must: [MUST, 0, 0], sage: [SAGE, 0, 0], rose: [ROSE, 0, 0], cream: [CREAM, 0, 0], oat: [OAT, 0, 0], muslin: [MUSLIN, 0, 0]
  };
  const fab = f => FAB[f] || [f, 0, lum(f) < 0.2 ? 1 : 0];
  function fillFab(ctx, f, path) { const d = fab(f); ctx.fillStyle = d[1] ? ctx.createPattern(tile(d[1]), "repeat") : d[0]; if (path) ctx.fill(path); else ctx.fill(); }
  const DARKS = ["calico", "floral", "navy", "denim", "cran", "rust"], LIGHTS = ["ticking", "gingham", "dots", "sprig", "oat", "rose", "must", "cream"];

  // ── piecing ──
  // the batting puffs each patch up: a little light at the top left, a little shade toward the seams at the bottom right
  function puff(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w * 0.35, y + h);
    g.addColorStop(0, "rgba(255,255,255,0.13)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(50,25,15,0.17)");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  // a piecing session: patches are filled as they come; their seams and quilting stitches are collected and drawn once
  function quilt(ctx) {
    const seam = new Path2D(), sd = new Path2D(), sl = new Path2D();
    const stitch = (f, fn) => fn(fab(f)[2] ? sl : sd);
    const q = {
      // a patch; o.inset: how far in the quilting stitch runs (0 for none)
      rect(x, y, w, h, f, o) {
        o = o || {}; ctx.beginPath(); ctx.rect(x, y, w, h); fillFab(ctx, f); if (o.puff !== false) puff(ctx, x, y, w, h);
        seam.rect(x, y, w, h); const i = o.inset == null ? Math.min(11, w / 6, h / 6) : o.inset;
        if (i > 0 && w > 2 * i + 10 && h > 2 * i + 10) stitch(f, p => p.rect(x + i, y + i, w - 2 * i, h - 2 * i));
      },
      // a half-square triangle: fabric fa in corner c (a top left, b top right, c bottom right, d bottom left), fb in the other half
      hst(x, y, w, h, fa, fb, c, o) {
        o = o || {};
        const P = { a: [x, y], b: [x + w, y], c: [x + w, y + h], d: [x, y + h] }, opp = { a: "c", b: "d", c: "a", d: "b" }[c];
        const ends = c === "a" || c === "c" ? [P.b, P.d] : [P.a, P.c];
        [[c, fa], [opp, fb]].forEach(([corner, f]) => { if (!f) return; ctx.beginPath(); ctx.moveTo(...P[corner]); ctx.lineTo(...ends[0]); ctx.lineTo(...ends[1]); ctx.closePath(); fillFab(ctx, f); });
        if (o.puff !== false) puff(ctx, x, y, w, h);
        seam.rect(x, y, w, h); seam.moveTo(...ends[0]); seam.lineTo(...ends[1]);
        // quilted a little way into the first fabric, along the diagonal
        const t = Math.min(0.32, 13 * Math.SQRT2 / Math.min(w, h)), [cx, cy] = P[c];
        if (fa && Math.min(w, h) > 40) stitch(fa, p => { p.moveTo(ends[0][0] + (cx - ends[0][0]) * t, ends[0][1] + (cy - ends[0][1]) * t); p.lineTo(ends[1][0] + (cx - ends[1][0]) * t, ends[1][1] + (cy - ends[1][1]) * t); });
      },
      // stitches of the caller's own (a path in the fabric's thread)
      line(f, fn) { stitch(f, fn); },
      // any polygon of fabric (a flying goose, a hexagon)
      poly(pts, f) {
        ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); fillFab(ctx, f);
        pts.forEach(([x, y], i) => (i ? seam.lineTo(x, y) : seam.moveTo(x, y))); seam.closePath();
      },
      sew() {
        ctx.save(); ctx.lineJoin = "miter";
        ctx.strokeStyle = "rgba(40,22,16,0.45)"; ctx.lineWidth = 2; ctx.stroke(seam);
        ctx.setLineDash([10, 7]); ctx.lineWidth = 2.2; ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(58,36,28,0.6)"; ctx.stroke(sd);
        ctx.strokeStyle = "rgba(252,243,225,0.68)"; ctx.stroke(sl);
        ctx.restore();
      }
    };
    return q;
  }
  // a block from a 4x4 code grid: "." background, "#" fabric, a/b/c/d a half-square triangle with the fabric in that
  // corner; anything else is left for the caller
  function block(q, x, y, uw, uh, grid, fa, fb) {
    grid.forEach((row, r) => [...row].forEach((ch, c) => {
      const X = x + c * uw, Y = y + r * uh;
      if (ch === "#") q.rect(X, Y, uw, uh, fa); else if (ch === ".") q.rect(X, Y, uw, uh, fb);
      else if ("abcd".includes(ch)) q.hst(X, Y, uw, uh, fa, fb, ch);
    }));
  }
  const SAWTOOTH = [".dc.", "b**a", "c**d", ".ab."];

  // ── appliqué ──
  // felt letters: the text grown by a stroke into a soft felt shape, a soft shadow, a running stitch round every letter
  function felt(ctx, str, x, y, size, col, thread, o) {
    o = o || {}; const g = Math.max(3, size * 0.045), mw = o.maxW, put = (m) => (mw ? ctx[m](str, x, y, mw) : ctx[m](str, x, y));
    ctx.save(); ctx.font = body(size, 800); ctx.textAlign = o.align || "left"; ctx.lineJoin = "round"; ctx.lineCap = "round";
    // below about 46px the felt edge and the stitches would only blur the letters, so small text is plain
    if (size < 46) { ctx.fillStyle = col; put("fillText"); ctx.restore(); return; }
    ctx.shadowColor = "rgba(25,12,8,0.36)"; ctx.shadowBlur = Math.min(16, size * 0.07); ctx.shadowOffsetY = Math.min(9, size * 0.035);
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = g * 2; put("strokeText"); put("fillText");
    ctx.shadowColor = "rgba(0,0,0,0)"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.setLineDash([Math.max(3, size * 0.06), Math.max(3, size * 0.05)]); ctx.lineWidth = Math.max(1.5, size * 0.017); ctx.strokeStyle = thread; put("strokeText");
    ctx.restore();
  }
  // the largest felt size (down to min) at which str fits in maxW
  function feltFit(ctx, str, maxW, size, min) { let s = size; ctx.font = body(s, 800); while (s > min && ctx.measureText(str).width + s * 0.09 > maxW) { s -= 2; ctx.font = body(s, 800); } return s; }
  // a felt shape cut out and blanket-stitched down: path(ctx, inset) traces it inset px inside its edge
  function feltShape(ctx, path, col, thread) {
    ctx.save();
    ctx.shadowColor = "rgba(25,12,8,0.34)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
    path(ctx, 0); ctx.fillStyle = col; ctx.fill();
    ctx.shadowColor = "rgba(0,0,0,0)"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    path(ctx, 0); ctx.clip();
    ctx.strokeStyle = thread; ctx.lineCap = "butt"; ctx.setLineDash([2.6, 12]); ctx.lineWidth = 26; path(ctx, 0); ctx.stroke();
    ctx.setLineDash([]); ctx.lineWidth = 2.2; path(ctx, 3); ctx.stroke();
    ctx.restore();
  }
  const circle = (cx, cy, r) => (ctx, i) => { ctx.beginPath(); ctx.arc(cx, cy, r - i, 0, TAU); };
  const oval = (cx, cy, rx, ry) => (ctx, i) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx - i, ry - i, 0, 0, TAU); };
  const rrect = (x, y, w, h, rr) => (ctx, i) => { ctx.beginPath(); ctx.roundRect(x + i, y + i, w - 2 * i, h - 2 * i, Math.max(0, rr - i)); };
  const scallop = (cx, cy, r, n) => (ctx, i) => { ctx.beginPath(); const R = r * 0.84 - i, rb = r * 0.2; for (let j = 0; j < n; j++) { const a = j * TAU / n; ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, rb, a - 1.55, a + 1.55); } ctx.closePath(); };
  // a muslin label sewn on: a shadow under its edge, the turned-under hem, a running stitch round it
  function label(ctx, x, y, w, h, o) {
    o = o || {};
    ctx.save(); ctx.shadowColor = "rgba(30,15,8,0.32)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; ctx.fillStyle = o.fill || MUSLIN; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.save(); ctx.strokeStyle = "rgba(90,60,40,0.2)"; ctx.lineWidth = 2; ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
    ctx.setLineDash([9, 6]); ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.strokeStyle = o.thread || "rgba(155,35,53,0.8)"; ctx.strokeRect(x + 12, y + 12, w - 24, h - 24); ctx.restore();
  }
  // a sewing button, its thread crossed over the four holes
  function button(ctx, x, y, r, col) {
    ctx.save();
    ctx.fillStyle = "rgba(20,10,5,0.32)"; ctx.beginPath(); ctx.arc(x + 1.5, y + 3, r, 0, TAU); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.24)"; ctx.lineWidth = Math.max(1.5, r * 0.13); ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, TAU); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r - 1.5, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
    const h = r * 0.27, hr = Math.max(1.5, r * 0.12);
    ctx.fillStyle = "rgba(20,10,5,0.6)"; ctx.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { ctx.moveTo(x + a * h + hr, y + b * h); ctx.arc(x + a * h, y + b * h, hr, 0, TAU); }); ctx.fill();
    ctx.strokeStyle = "#f8eedb"; ctx.lineWidth = Math.max(1.5, r * 0.11); ctx.beginPath(); ctx.moveTo(x - h, y - h); ctx.lineTo(x + h, y + h); ctx.moveTo(x + h, y - h); ctx.lineTo(x - h, y + h); ctx.stroke();
    ctx.restore();
  }
  // word wrap that never cuts a word: the number of lines, and whether every word fits a line by itself
  function wraps(ctx, str, maxW) {
    let n = 1, cur = "", ok = true;
    for (const w of String(str).split(/\s+/)) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // shrink font f until str wraps into at most n lines with no word cut (or min is reached); then the lines
  function fitLines(ctx, str, maxW, n, size, f, min) {
    let s = size; ctx.font = f(s);
    for (;;) { const w = wraps(ctx, str, maxW); if ((w.n <= n && w.ok) || s <= min) break; s -= 2; ctx.font = f(s); }
    return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  function fitFont(ctx, str, maxW, size, f, min) { let s = size; ctx.font = f(s); while (s > min && ctx.measureText(str).width > maxW) { s -= 1; ctx.font = f(s); } return s; }
  const CQ = {};

  // ── the quilt round every card ──
  const B = 20, RW = 52, IN = B + RW, TOP = 236, FOOT = 1772;
  // the middle: big blocks of the card's colour, every other one a faint print (a "low volume" fabric), sewn together
  const FAINT = { ink: "ticking", violet: "dots", paper: "calico", sun: "sprig", coral: "floral", mint: "gingham", lilac: "floral" };
  function field(ctx, k) {
    const cols = 4, rows = 8, bw = (W - 2 * IN) / cols, bh = (H - 2 * IN) / rows, d = dark(k.bg);
    ctx.save(); ctx.globalAlpha = d ? 0.11 : 0.1; ctx.fillStyle = ctx.createPattern(tile(FAINT[k.slot] || "calico"), "repeat");
    ctx.beginPath(); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ((r + c) % 2) ctx.rect(IN + c * bw, IN + r * bh, bw, bh);
    ctx.fill(); ctx.restore();
    ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = d ? "rgba(0,0,0,0.32)" : "rgba(60,35,20,0.17)"; ctx.beginPath();
    for (let c = 1; c < cols; c++) { ctx.moveTo(IN + c * bw, IN); ctx.lineTo(IN + c * bw, H - IN); }
    for (let r = 1; r < rows; r++) { ctx.moveTo(IN, IN + r * bh); ctx.lineTo(W - IN, IN + r * bh); }
    ctx.stroke();
    // quilted in the ditch, a finger's width off every seam
    ctx.setLineDash([9, 7]); ctx.lineWidth = 1.8; ctx.strokeStyle = d ? "rgba(255,240,220,0.2)" : "rgba(80,50,35,0.2)"; ctx.beginPath();
    for (let c = 1; c < cols; c++) { const x = IN + c * bw + 9; ctx.moveTo(x, IN); ctx.lineTo(x, H - IN); }
    for (let r = 1; r < rows; r++) { const y = IN + r * bh + 9; ctx.moveTo(IN, y); ctx.lineTo(W - IN, y); }
    ctx.stroke(); ctx.restore();
  }
  // the pieced border: small squares, dark and light prints in turn all the way round
  function ring(ctx, k) {
    const q = quilt(ctx), r = K.rng("ring:" + k.id + k.st.kind); let n = 0;
    const pick = () => { const a = n++ % 2 ? LIGHTS : DARKS; return a[Math.floor(r() * a.length)]; };
    const along = (count, x0, y0, dx, dy, w, h) => { for (let i = 0; i < count; i++) q.rect(x0 + i * dx, y0 + i * dy, w, h, pick(), { inset: 7 }); };
    const side = (H - 2 * IN) / 34, cross = (W - 2 * B) / 20;
    along(20, B, B, cross, 0, cross, RW);
    along(34, W - IN, IN, 0, side, RW, side);
    along(20, W - B - cross, H - IN, -cross, 0, cross, RW);
    along(34, B, H - IN - side, 0, -side, RW, side);
    q.sew();
  }
  // the binding: a folded strip round the edge, mitred at the corners
  function binding(ctx, k) {
    ctx.save(); ctx.fillStyle = k.bg === C.violet ? NAVY : WINE; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(B, B, W - 2 * B, H - 2 * B); ctx.fill("evenodd");
    ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 3; ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 3; ctx.strokeRect(B, B, W - 2 * B, H - 2 * B);
    ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 1.5; ctx.beginPath();
    [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.moveTo(x, y); ctx.lineTo(x + sx * B, y + sy * B); }); ctx.stroke();
    ctx.restore();
  }
  // the selvage along the foot: the printed edge of the fabric, with its pin holes and colour dots; the print starts below it
  function selvage(ctx, k) {
    const x = IN, y = FOOT, w = W - 2 * IN, h = H - IN - FOOT, band = 52;
    ctx.save();
    ctx.fillStyle = "#f8f1e0"; ctx.fillRect(x, y, w, band);
    ctx.beginPath(); ctx.rect(x, y + band, w, h - band); fillFab(ctx, k.bg === C.violet ? "floral" : "calico");
    ctx.fillStyle = "rgba(90,60,40,0.32)"; ctx.beginPath(); for (let i = x + 9; i < x + w; i += 15) { ctx.moveTo(i + 1.7, y + 7); ctx.arc(i, y + 7, 1.7, 0, TAU); } ctx.fill();
    ctx.strokeStyle = "rgba(40,22,16,0.45)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.moveTo(x, y + band); ctx.lineTo(x + w, y + band); ctx.stroke();
    const dots = [CRAN, MUST, DENIM, SAGE, ROSE, NAVY];
    dots.forEach((c, i) => { const cx = x + w - 26 - i * 27, cy = y + 29; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(40,22,16,0.35)"; ctx.lineWidth = 1.2; ctx.stroke(); });
    ctx.fillStyle = BROWN; ctx.textBaseline = "alphabetic";
    if (!k.opts.clean) { ctx.font = body(fitFont(ctx, "ficwrapped.yansquared.com", w - 230, 34, s => body(s, 600), 24), 600); ctx.fillText("ficwrapped.yansquared.com", x + 22, y + 40); }
    else { ctx.globalAlpha = 0.75; ctx.font = body(26, 600); ctx.fillText("FicWrapped", x + 22, y + 37); }
    ctx.restore();
  }
  // progress: a button sewn on for each card so far, chalk circles for the rest
  function progress(ctx, k, y) {
    const n = Math.max(1, k.total), step = Math.min(58, 760 / n), x0 = W / 2 - (n - 1) * step / 2, BT = [CRAN, MUST, DENIM, SAGE, ROSE, RUST];
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      if (i <= k.idx) button(ctx, x, y, i === k.idx ? 17 : 13, BT[i % BT.length]);
      else { ctx.save(); ctx.strokeStyle = k.fg; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.stroke(); ctx.restore(); }
    }
  }
  // the headline, centred: one line shrunk to 24px, else two lines (a 40-character username stays whole)
  function headline(ctx, k, y) {
    const str = k.head, maxW = W - 2 * M - 20;
    ctx.save(); ctx.fillStyle = k.fg; ctx.textAlign = "center";
    let s = fitFont(ctx, str, maxW, 34, z => body(z, 600), 24);
    if (ctx.measureText(str).width <= maxW) ctx.fillText(str, W / 2, y);
    else { const f = fitLines(ctx, str, maxW, 2, 30, z => body(z, 600), 16); s = f.s; f.ls.forEach((l, i) => ctx.fillText(l, W / 2, y - 16 + i * (s + 6))); }
    ctx.restore();
  }

  // card titles: felt letters, cranberry on the light quilts and cream on the dark ones (the card sets fillStyle first)
  function heading(ctx, str, y, k, one) {
    const light = lum(String(ctx.fillStyle)) > 0.5, col = light ? CREAM : CRAN, th = light ? CRAN : "#f7e9d0", maxW = W - 2 * M;
    if (one) { const s = feltFit(ctx, str, maxW, 92, 52); felt(ctx, str, M, y, s, col, th); return y + 100; }
    const { s, ls } = fitLines(ctx, str, maxW - 10, 2, 90, z => body(z, 800), 54), lh = Math.round(s * 1.08);
    ls.forEach((l, i) => felt(ctx, l, M, y + i * lh, s, col, th, { maxW }));
    return y + ls.length * lh;
  }

  F.addStyle("quilt", {
    label: "Patchwork Quilt",
    files: [["Caveat", "Caveat.ttf", { weight: "400 700" }]],
    // ink and violet are navy denim and deep cranberry; the light slots are cream muslin, butter, dusty rose, sage and chambray
    c: { ink: "#26304a", violet: "#7a1f30", paper: "#f6eedb", sun: "#f2d995", coral: "#f0c4b6", mint: "#d3e1c7", lilac: "#dae3ee", hot: "#a3243a" },
    font(size, weight, role, italic) {
      if (role === "serif") return italic ? ital(size) : serif(size, weight);
      return body(size, weight);
    },
    heading, rank,
    // no IBM Plex Mono here, so every line outside the Latin subset (Vietnamese, CJK) is left to the guard's system font
    safe: () => null,
    frame(ctx, k) {
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      field(ctx, k); ring(ctx, k); selvage(ctx, k); binding(ctx, k);
      progress(ctx, k, 116); headline(ctx, k, 186);
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, r, shadow) { label(ctx, x, y, w, h, { fill: fill === C.paper ? MUSLIN : fill }); },
    cards: CQ
  });

  // ── cards ──
  // quilting across a plain patch: a diagonal crosshatch of running stitches
  function crosshatch(ctx, x, y, w, h, step, col) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([9, 7]); ctx.beginPath();
    for (let t = -h; t < w; t += step) { ctx.moveTo(x + t, y); ctx.lineTo(x + t + h, y + h); ctx.moveTo(x + t + h, y); ctx.lineTo(x + t, y + h); }
    ctx.stroke(); ctx.restore();
  }
  // a seeded picker of prints that keeps dark and light in turn like a checkerboard
  function checks(r) { let last = ""; return dk => { const a = dk ? DARKS : LIGHTS; let f; do f = a[Math.floor(r() * a.length)]; while (f === last); last = f; return f; }; }

  // the cover: a quilt top. Checks of dark and light prints, a plain band quilted in crosshatch with the year stitched on in
  // felt, three sawtooth stars, the name and the totals on muslin labels, a row of half-square triangles at the foot
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", q = quilt(ctx), cw = (W - 2 * IN) / 6, rh = (FOOT - TOP) / 10, pick = checks(K.rng("cover" + st.kind));
    const cell = (c, r) => [IN + c * cw, TOP + r * rh];
    for (const r of [0, 1, 7, 8]) for (let c = 0; c < 6; c++) { const [x, y] = cell(c, r); q.rect(x, y, cw, rh, pick((c + r) % 2 === 0)); }
    for (let c = 0; c < 6; c++) { const [x, y] = cell(c, 9); q.hst(x, y, cw, rh, DARKS[(c * 2 + 1) % DARKS.length], LIGHTS[(c * 3 + 1) % LIGHTS.length], c % 2 ? "b" : "a"); }
    const by = TOP + 2 * rh, bh = 3 * rh;
    q.rect(IN, by, 6 * cw, bh, "muslin", { inset: 0 });
    const STARS = [["calico", "oat", "dots"], ["floral", "cream", "rose"], ["denim", "oat", "must"]];
    STARS.forEach(([pt, bg, mid], i) => { const x = IN + i * 2 * cw, y = TOP + 5 * rh, uw = cw / 2, uh = rh / 2; block(q, x, y, uw, uh, SAWTOOTH, pt, bg); q.rect(x + uw, y + uh, 2 * uw, 2 * uh, mid, { inset: 8 }); });
    q.sew();
    crosshatch(ctx, IN, by, 6 * cw, bh, 64, "rgba(120,80,60,0.2)");
    // the name on a label across the checks at the top
    const who = o.user ? `${o.user}'s` : "Your", nf = fitLines(ctx, who, 760, 2, 68, z => serif(z, 600), 30);
    ctx.font = serif(nf.s, 600); const tw = Math.max(...nf.ls.map(l => ctx.measureText(l).width)), lw = Math.min(W - 2 * M, Math.max(420, tw + 130)), lh = nf.ls.length * nf.s * 1.15 + 76;
    const ly = TOP + rh - lh / 2;
    label(ctx, W / 2 - lw / 2, ly, lw, lh);
    ctx.fillStyle = NAVY; ctx.textAlign = "center"; nf.ls.forEach((l, i) => ctx.fillText(l, W / 2, ly + 38 + nf.s * 0.8 + i * nf.s * 1.15)); ctx.textAlign = "left";
    // the year and the words, in felt
    const yr = st.year === "all" ? "Ever" : String(st.year), ys = feltFit(ctx, yr, 860, 330, 160);
    felt(ctx, yr, W / 2, by + 44 + ys * 0.73, ys, CRAN, PETAL, { align: "center" });
    const sub = writer ? "on AO3, written." : "on AO3, wrapped.", ss = feltFit(ctx, sub, 800, 78, 50);
    felt(ctx, sub, W / 2, by + bh - 52, ss, NAVY, PETAL, { align: "center" });
    // the totals on a label across the lower checks
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    const tf = fitLines(ctx, line, 720, 3, 42, ital, 30), th = tf.ls.length * tf.s * 1.3 + 70, ty = TOP + 8 * rh - th / 2;
    label(ctx, M + 20, ty, W - 2 * M - 40, th);
    ctx.fillStyle = BROWN; ctx.font = ital(tf.s); ctx.textAlign = "center"; tf.ls.forEach((l, i) => ctx.fillText(l, W / 2, ty + 35 + tf.s * 0.9 + i * tf.s * 1.3)); ctx.textAlign = "left";
    return C.ink;
  }
  CQ.cover = CQ.wcover = cover;

  // the months: a sampler of twelve blocks in sashing, a different pattern in each; the more fics that month, the deeper
  // the fabric: four solids from the quietest month up, and the cranberry calico for the busiest one (the key shows the same
  // five). An empty month is muslin with its pattern chalked on, not sewn yet.
  const RAMP = [null, "#c3d4b5", "#e2b650", "#cf7844", "#a63d3b"];
  const SAMPLER = [[".dc.", "b**a", "c**d", ".ab."], ["c##d", "#**#", "#**#", "b##a"], ["#.#.", ".**#", "#**.", ".#.#"],
    ["a..b", ".**.", ".**.", "d..c"], [".cd.", "c**d", "b**a", ".ba."], ["dddd", "c**a", "c**a", "bbbb"]];
  const ORDER = [0, 1, 2, 3, 4, 5, 4, 0, 3, 1, 5, 2];
  function chalk(ctx, x, y, uw, uh, grid) {
    ctx.save(); ctx.strokeStyle = "rgba(70,99,140,0.55)"; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath();
    for (let i = 1; i < 4; i++) { ctx.moveTo(x + i * uw, y); ctx.lineTo(x + i * uw, y + 4 * uh); ctx.moveTo(x, y + i * uh); ctx.lineTo(x + 4 * uw, y + i * uh); }
    grid.forEach((row, r) => [...row].forEach((ch, c) => { const X = x + c * uw, Y = y + r * uh; if (ch === "a" || ch === "c") { ctx.moveTo(X + uw, Y); ctx.lineTo(X, Y + uh); } else if (ch === "b" || ch === "d") { ctx.moveTo(X, Y); ctx.lineTo(X + uw, Y + uh); } }));
    ctx.stroke(); ctx.restore();
  }
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    ctx.fillStyle = C.ink; heading(ctx, st.year === "all" ? "Your reading months" : "Your reading year", 330, k, true);
    ctx.font = ital(42); K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, M, 418, W - 2 * M, 52, 2);
    const nz = ms.filter(n => n > 0), lo = nz.length ? Math.min(...nz) : 0, hi = nz.length ? Math.max(...nz) : 0;
    const level = n => (!n ? 0 : hi === lo ? 4 : 1 + Math.round(3 * (n - lo) / (hi - lo)));
    const sash = 18, gx = M - sash, gy = 512, gw = W - 2 * gx, gh = 1010, bw = (gw - 4 * sash) / 3, bh = (gh - 5 * sash) / 4, q = quilt(ctx);
    // sashing with cornerstones
    q.rect(gx, gy, gw, gh, "oat", { inset: 0, puff: false });
    for (let r = 0; r <= 4; r++) for (let c = 0; c <= 3; c++) q.rect(gx + c * (bw + sash), gy + r * (bh + sash), sash, sash, "cran", { inset: 0, puff: false });
    const at = i => [gx + sash + (i % 3) * (bw + sash), gy + sash + Math.floor(i / 3) * (bh + sash)];
    ms.forEach((n, i) => {
      const [x, y] = at(i), grid = SAMPLER[ORDER[i]], uw = bw / 4, uh = bh / 4, lv = level(n);
      if (!n) { q.rect(x, y, bw, bh, "muslin", { inset: 0 }); return; }
      const fa = i === b ? "calico" : RAMP[lv];
      block(q, x, y, uw, uh, grid, fa, "cream"); q.rect(x + uw, y + uh, 2 * uw, 2 * uh, "cream", { inset: 0 });
    });
    q.sew();
    ms.forEach((n, i) => {
      const [x, y] = at(i), lw = 176, lh = 112, lx = x + bw / 2 - lw / 2, ly = y + bh / 2 - lh / 2;
      if (!n) chalk(ctx, x, y, bw / 4, bh / 4, SAMPLER[ORDER[i]]);
      label(ctx, lx, ly, lw, lh, { thread: n ? "rgba(155,35,53,0.7)" : "rgba(70,99,140,0.7)" });
      ctx.fillStyle = BROWN; ctx.textAlign = "center"; ctx.font = body(24, 600); ctx.fillText(K.MONTHS_LONG[i], x + bw / 2, ly + 42, lw - 30);
      const cnt = K.fmt(n), cs = fitFont(ctx, cnt, lw - 70, 46, z => body(z, 800), 26); ctx.font = body(cs, 800); const cwid = ctx.measureText(cnt).width; ctx.font = body(22, 400); const uwid = ctx.measureText(n === 1 ? " fic" : " fics").width;
      const sx = x + bw / 2 - (cwid + uwid) / 2; ctx.textAlign = "left"; ctx.fillStyle = n ? (i === b ? CRAN : NAVY) : "#4b6a93";
      ctx.font = body(cs, 800); ctx.fillText(cnt, sx, ly + 92); ctx.font = body(22, 400); ctx.fillStyle = BROWN; ctx.fillText(n === 1 ? " fic" : " fics", sx + cwid, ly + 92);
    });
    // the key: fewer to more, and the chalked block
    const ky = gy + gh + 34, sw = 40; ctx.font = body(26, 600); ctx.fillStyle = NAVY;
    ctx.fillText("fewer fics", M, ky + 29); let kx = M + ctx.measureText("fewer fics").width + 16;
    const kq = quilt(ctx); for (let l = 1; l <= 5; l++) kq.hst(kx + (l - 1) * (sw + 6), ky, sw, sw, l === 5 ? "calico" : RAMP[l], "cream", "a", { puff: false });
    kq.rect(W - M - sw, ky, sw, sw, "muslin", { inset: 0, puff: false }); kq.sew();
    kx += 5 * (sw + 6) + 10; ctx.fillStyle = NAVY; ctx.fillText("more fics", kx, ky + 29);
    ctx.save(); ctx.strokeStyle = "rgba(70,99,140,0.6)"; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W - M - sw, ky); ctx.lineTo(W - M, ky + sw); ctx.stroke(); ctx.restore();
    ctx.textAlign = "right"; ctx.fillText("not sewn yet", W - M - sw - 14, ky + 29); ctx.textAlign = "left";
    ctx.fillStyle = C.ink; ctx.globalAlpha = 0.82; ctx.font = body(27, 400);
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1656, W - 2 * M, 36, 3);
    ctx.globalAlpha = 1;
    return C.mint;
  }
  CQ.months = months;

  // the ratings: five half-square-triangle blocks sewn in a column, each beside a sawtooth strip as long as its count
  const RFAB = { "General Audiences": "#7da66e", "Teen And Up Audiences": "#e0b03e", "Mature": "#d9773c", "Explicit": "#c0353f", "Not Rated": "#97a3b6" };
  const RCODE = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  function sawtooth(ctx, x, y, n, tw, th, col) {
    if (!n) return;
    ctx.save(); ctx.beginPath(); for (let i = 0; i < n; i++) { const X = x + i * tw; ctx.moveTo(X, y + th); ctx.lineTo(X + tw, y); ctx.lineTo(X + tw, y + th); ctx.closePath(); }
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = "rgba(20,10,5,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.setLineDash([7, 6]); ctx.strokeStyle = "rgba(252,243,225,0.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + th + 8); ctx.lineTo(x + n * tw, y + th + 8); ctx.stroke();
    ctx.restore();
  }
  function ratings(ctx, st, o, k) {
    const base = st.kind === "writer" ? st.matched : st.works, unit = st.kind === "writer" ? "work" : "fic", max = Math.max(1, ...st.ratings.map(r => r.n));
    ctx.fillStyle = C.paper; heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k);
    const top = 548, rh = 168, s = rh, q = quilt(ctx), tx = M + s + 36, tw = 34, maxT = Math.floor((W - M - tx) / tw);
    st.ratings.forEach((r, i) => q.hst(M, top + i * rh, s, s, RFAB[r.name] || "#97a3b6", i % 2 ? "oat" : "cream", "a"));
    q.sew();
    st.ratings.forEach((r, i) => {
      const y = top + i * rh, code = RCODE[r.name] || "?", fc = RFAB[r.name] || "#97a3b6", pct = base ? Math.round(r.n / base * 100) : 0;
      const ls = code.length > 1 ? 50 : 66; felt(ctx, code, M + 16, y + 20 + ls * 0.73, ls, lum(fc) > 0.2 ? NAVY : CREAM, lum(fc) > 0.2 ? PETAL : CRAN);
      ctx.fillStyle = C.paper; ctx.font = body(46, 600); ctx.fillText(K.RSHORT[r.name] || r.name, tx, y + 58, W - M - tx);
      ctx.font = body(32, 400); ctx.fillText(`${plural(r.n, unit)} · ${pct}%`, tx, y + 102, W - M - tx);
      sawtooth(ctx, tx, y + 118, r.n ? Math.max(1, Math.round(maxT * r.n / max)) : 0, tw, 28, fc);
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    let end = top + 5 * rh;
    if (cats) {
      const y = top + 5 * rh + 44; ctx.font = body(40, 600); const nl = Math.min(2, K.lines(ctx, cats, W - 2 * M - 80, 2).length), h = 104 + nl * 50;
      label(ctx, M, y, W - 2 * M, h); ctx.fillStyle = CRAN; ctx.font = ital(32); ctx.fillText("Categories", M + 40, y + 56);
      ctx.fillStyle = NAVY; ctx.font = body(40, 600); K.text(ctx, cats, M + 40, y + 104, W - 2 * M - 80, 50, 2);
      end = y + h;
    }
    // what's left of the foot is pieced from scraps
    if (FOOT - end - 40 >= 100) { const q2 = quilt(ctx); scraps(q2, IN, end + 40, W - 2 * IN, FOOT - end - 40, "ratings" + k.id); q2.sew(); }
    return C.ink;
  }
  CQ.ratings = ratings;

  // leftover scraps: rows of squares, and of half-square triangles, dark and light in turn, filling a band of the quilt
  function scraps(q, x, y, w, h, seed) {
    if (h < 30) return;
    const pick = checks(K.rng("scraps" + seed)), n = Math.max(3, Math.round(w / 117)), cw = w / n, rows = Math.max(1, Math.round(h / 117)), rh = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
      const X = x + c * cw, Y = y + r * rh;
      if (r % 2) q.hst(X, Y, cw, rh, pick(true), pick(false), c % 2 ? "b" : "a"); else q.rect(X, Y, cw, rh, pick((r + c) % 2 === 0));
    }
  }
  // a log cabin block: strips laid round a centre, dark along the top and left, light along the right and bottom
  function logCabin(q, x, y, w, h, cx, cy, cw, ch, sw, seed) {
    const pd = checks(K.rng("cabin-d" + seed)), pl = checks(K.rng("cabin-l" + seed));
    q.rect(cx, cy, cw, ch, "cran");
    let L = cx, T = cy, R = cx + cw, Bt = cy + ch;
    for (let i = 0; i < 40 && (L > x + 0.5 || T > y + 0.5 || R < x + w - 0.5 || Bt < y + h - 0.5); i++) {
      const sT = Math.min(sw, T - y), sR = Math.min(sw, x + w - R), sB = Math.min(sw, y + h - Bt), sL = Math.min(sw, L - x);
      if (sT > 0.5) { q.rect(L, T - sT, R - L, sT, pd(true), { inset: 7 }); T -= sT; }
      if (sR > 0.5) { q.rect(R, T, sR, Bt - T, pl(false), { inset: 7 }); R += sR; }
      if (sB > 0.5) { q.rect(L, Bt, R - L, sB, pl(false), { inset: 7 }); Bt += sB; }
      if (sL > 0.5) { q.rect(L - sL, T, sL, Bt - T, pd(true), { inset: 7 }); L -= sL; }
    }
  }
  // a number and what it counts, centred in a felt shape
  function shapeText(ctx, cx, cy, maxW, num, lab, col, big) {
    const ns = fitFont(ctx, num, maxW, big || 80, z => body(z, 800), 30);
    // the words shrink until the longest one fits; at most three lines
    let fs = 30; ctx.font = body(fs, 600);
    while (fs > 19 && String(lab).split(/\s+/).some(w => ctx.measureText(w).width > maxW + 8)) { fs -= 1; ctx.font = body(fs, 600); }
    const ls = K.lines(ctx, lab, maxW + 8, 3), lh = Math.round(fs * 1.2), hgt = ns * 0.74 + 12 + ls.length * lh, top = cy - hgt / 2;
    ctx.textAlign = "center"; ctx.fillStyle = col; ctx.font = body(ns, 800); ctx.fillText(num, cx, top + ns * 0.74);
    ctx.fillStyle = BROWN; ctx.font = body(fs, 600); ls.forEach((l, i) => ctx.fillText(l, cx, top + ns * 0.74 + 10 + fs * 0.95 + i * lh)); ctx.textAlign = "left";
  }
  const FELTS = ["#f2d995", "#f3c6bb", "#cfe0c2", "#d3deec", "#f6e6c8"];
  // a row of felt shapes (circle, scalloped, rounded square in turn), each with a number and what it counts
  function feltRow(ctx, items, y, x0, x1, rmax, big) {
    const n = items.length, gap = (x1 - x0) / n, rr = Math.min(rmax || 146, gap / 2 - 8);
    items.forEach(([a, b], i) => {
      const cx = x0 + gap * (i + 0.5), kind = i % 3, col = FELTS[1 + i % 4];
      feltShape(ctx, kind === 1 ? scallop(cx, y + 8, rr + 10, 14) : kind === 2 ? rrect(cx - rr, y - rr + 6, 2 * rr, 2 * rr - 12, 34) : circle(cx, y, rr), col, "rgba(37,48,75,0.7)");
      shapeText(ctx, cx, y + 4, 2 * rr - 50, a, b, NAVY, big || 64);
    });
  }
  // the big-number cards: one log cabin block with felt shapes stitched over it, the big count stitched on the biggest one
  function applique(ctx, k, o) {
    const top = o.top || 392, bot = o.bot || 1606, q = quilt(ctx);
    if (o.lead) { ctx.fillStyle = C.paper; heading(ctx, o.lead, 330, k, true); }
    logCabin(q, IN, top, W - 2 * IN, bot - top, 410, top + 430, 260, 240, 44, k.id);
    q.sew();
    const cy = top + 352;
    feltShape(ctx, circle(W / 2, cy, 250), CREAM, "rgba(155,35,53,0.85)");
    const bs = feltFit(ctx, o.big, 410, 190, 64); felt(ctx, o.big, W / 2, cy + bs * 0.2, bs, CRAN, PETAL, { align: "center" });
    ctx.fillStyle = NAVY; ctx.textAlign = "center"; const af = fitFont(ctx, o.after, 380, 42, z => body(z, 600), 26); ctx.font = body(af, 600); ctx.fillText(o.after, W / 2, cy + bs * 0.2 + 76); ctx.textAlign = "left";
    const [r0, ...rest] = o.rows, oy = top + 752;
    feltShape(ctx, oval(W / 2, oy, 400, 112), FELTS[0], "rgba(37,48,75,0.75)");
    shapeText(ctx, W / 2, oy, 600, r0[0], r0[1], NAVY, 88);
    feltRow(ctx, rest, top + 1046, M, W - M);
    if (o.after2) { ctx.fillStyle = C.paper; ctx.font = ital(40); ctx.textAlign = "center"; ctx.fillText(o.after2, W / 2, bot + 56, W - 2 * M); ctx.textAlign = "left"; }
    if (o.note) { ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.font = body(28, 400); K.text(ctx, o.note, M, o.after2 ? bot + 110 : bot + 64, W - 2 * M, 36, 2); ctx.globalAlpha = 1; }
  }
  function numbers(ctx, st, o, k) {
    applique(ctx, k, { lead: K.lx("You opened"), big: K.fmt(st.works), after: st.works === 1 ? "fic" : "different fics",
      rows: [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), st.visits === 1 ? K.lx("visit in total") : K.lx("visits in total")]],
      note: K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute.") });
    return C.violet;
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    applique(ctx, k, { lead: "You wrote", big: K.fmt(st.words), after: all ? "words on AO3" : `words in ${st.year}`,
      rows: [[K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
        [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
      note: all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.` });
    return C.violet;
  }
  // a sawtooth star: points of fabric pt on background bg round a centre square of mid, on a 4x4 grid of u-sized units
  function star(q, x, y, u, pt, bg, mid) { block(q, x, y, u, u, SAWTOOTH, pt, bg); q.rect(x + u, y + u, 2 * u, 2 * u, mid, { inset: 9 }); }
  // the readers: one big star block, the hits stitched on a felt circle in its middle; the rest in felt below
  function wreach(ctx, st, o, k) {
    ctx.fillStyle = C.paper; heading(ctx, "Your readers showed up", 330, k);
    const rows = [[K.fmt(st.kudos), "kudos"], [K.fmt(st.comments), st.comments === 1 ? "comment thread" : "comment threads"], [K.fmt(st.bookmarks), st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([K.fmt(st.subs), st.subs === 1 ? "subscription" : "subscriptions"]);
    if (st.userSubs) rows.push([K.fmt(st.userSubs), st.userSubs === 1 ? "person subscribes to you" : "people subscribe to you"]);
    // with more than three numbers below, the star gets smaller and the felt goes in two rows
    const many = rows.length > 3, u = many ? 165 : 200, sx = W / 2 - 2 * u, sy = 548, q = quilt(ctx);
    q.rect(IN, sy - 24, W - 2 * IN, 4 * u + 48, "ticking", { inset: 0 });
    star(q, sx, sy, u, "calico", "cream", "floral");
    q.sew();
    const cy = sy + 2 * u, cr = u - 4;
    feltShape(ctx, circle(W / 2, cy, cr), CREAM, "rgba(155,35,53,0.85)");
    const hs = K.fmt(st.hits), bs = feltFit(ctx, hs, 1.68 * cr, 150, 56); felt(ctx, hs, W / 2, cy + bs * 0.12, bs, CRAN, PETAL, { align: "center" });
    ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = body(44, 600); ctx.fillText(st.hits === 1 ? "hit" : "hits", W / 2, cy + bs * 0.12 + 66); ctx.textAlign = "left";
    if (!many) feltRow(ctx, rows, 1500, M - 20, W - M + 20, 150);
    else { feltRow(ctx, rows.slice(0, 3), sy + 4 * u + 128, M - 20, W - M + 20, 112, 56); feltRow(ctx, rows.slice(3), sy + 4 * u + 334, M + 130, W - M - 130, 112, 56); }
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.font = body(28, 400);
    K.text(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, M, 1708, W - 2 * M, 34, 2);
    ctx.globalAlpha = 1;
    return C.ink;
  }
  Object.assign(CQ, { numbers, wwords, wreach });

  // ranked lists: a quilt of patches as big as their counts (a squarified treemap, with a floor so every name has room),
  // each with a muslin name tag sewn on; ships are two fabrics sewn on the diagonal. Below a short list, scraps.
  function squarify(items, x, y, w, h) {
    const out = []; let rest = items.slice();
    const worst = (row, side, sc) => { const a = row.map(it => it.v * sc), s = a.reduce((p, q) => p + q, 0); return Math.max(side * side * Math.max(...a) / (s * s), s * s / (side * side * Math.min(...a))); };
    while (rest.length) {
      const side = Math.min(w, h), sc = w * h / rest.reduce((s, it) => s + it.v, 0);
      let row = [rest[0]];
      for (let i = 1; i < rest.length; i++) { const nr = row.concat(rest[i]); if (worst(nr, side, sc) <= worst(row, side, sc)) row = nr; else break; }
      const thick = row.reduce((s, it) => s + it.v, 0) * sc / side; let off = 0;
      row.forEach(it => { const len = it.v * sc / thick; out.push(w >= h ? { it, x, y: y + off, w: thick, h: len } : { it, x: x + off, y, w: len, h: thick }); off += len; });
      if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
      rest = rest.slice(row.length);
    }
    return out;
  }
  const RANKF = { fandoms: ["calico", "gingham", "dots", "floral", "sprig"], characters: ["sprig", "floral", "dots", "calico", "ticking"],
    ships: [["calico", "gingham"], ["floral", "dots"], ["denim", "rose"], ["rust", "ticking"], ["navy", "sprig"]] };
  // a name tag on a patch: the name as big as fits (up to four lines), the count, and a button sewn on its corner
  function nameTag(ctx, rc, i, name, count) {
    const pad = 22, maxW = rc.w - 2 * pad - 56, maxH = rc.h - 2 * pad, nl = rc.h > 330 ? (rc.w < 420 || rc.h > 560 ? 4 : 3) : 2;
    let s = Math.max(28, Math.min(62, Math.round(Math.sqrt(rc.w * rc.h) / 9))), ls, cs, lh, th;
    for (;;) {
      ctx.font = body(s, 600); const w = wraps(ctx, name, maxW); ls = K.lines(ctx, name, maxW, nl); cs = Math.max(24, Math.round(s * 0.72)); lh = Math.round(s * 1.14);
      th = 46 + ls.length * lh + cs + 28;
      if ((w.n <= nl && w.ok && th <= maxH) || s <= 20) break; s -= 2;
    }
    ctx.font = body(s, 600); const tw = Math.max(...ls.map(l => ctx.measureText(l).width)); ctx.font = body(cs, 600); const cw = ctx.measureText(count).width;
    const lw = Math.min(rc.w - 2 * pad, Math.max(tw, cw) + 64), lh2 = Math.min(th, rc.h - 2 * pad), lx = rc.x + rc.w / 2 - lw / 2, ly = rc.y + rc.h / 2 - lh2 / 2;
    label(ctx, lx, ly, lw, lh2);
    ctx.fillStyle = NAVY; ctx.font = body(s, 600); ls.forEach((l, j) => ctx.fillText(l, lx + 32, ly + 30 + s * 0.8 + j * lh, lw - 60));
    ctx.fillStyle = CRAN; ctx.font = body(cs, 600); ctx.fillText(count, lx + 32, ly + 30 + s * 0.8 + (ls.length - 1) * lh + 14 + cs, lw - 60);
    button(ctx, lx + 4, ly + 4, 17, [CRAN, MUST, DENIM, SAGE, ROSE][i % 5]);
  }
  // for lopsided counts (one big favourite and a tail) the treemap would leave slivers too thin for a name, so the patches
  // go in rows instead: the first across the top, the rest two to a row, every patch at least a third of the width and
  // 190px tall, the areas still in count order
  function rowsLayout(items, x, y, w, h) {
    const n = items.length, tot = items.reduce((s, it) => s + it.n, 0) || 1;
    let sh = items.map(it => Math.max(it.n / tot, 0.14)); const ss = sh.reduce((a, b) => a + b, 0); sh = sh.map(v => v / ss);
    const rows = [[0]]; for (let i = 1; i < n; i += 2) rows.push(i + 1 < n ? [i, i + 1] : [i]);
    let need = 0; const rh = rows.map((r, j) => { const v = r.reduce((s, i) => s + sh[i], 0) * h; if (j && v < 190) { need += 190 - v; return 190; } return v; });
    rh[0] -= need;
    const out = []; let yy = y;
    rows.forEach((r, j) => {
      const cell = (i, cx, cw) => out.push({ it: { it: items[i], i }, x: cx, y: yy, w: cw, h: rh[j] });
      if (r.length === 1) cell(r[0], x, w);
      else { const f = Math.min(0.64, Math.max(0.36, sh[r[0]] / (sh[r[0]] + sh[r[1]]))); cell(r[0], x, w * f); cell(r[1], x + w * f, w * (1 - f)); }
      yy += rh[j];
    });
    return out;
  }
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n || 5); if (!items.length) return y;
    const id = (k && k.id) || "", kind = /ship/.test(id) ? "ships" : /char/.test(id) ? "characters" : "fandoms";
    const tot = items.reduce((s, it) => s + it.n, 0), x = IN, w = W - 2 * IN, avail = FOOT - y, h = Math.min(avail, 260 + items.length * 235);
    let rects = squarify(items.map((it, i) => ({ it, i, v: Math.max(it.n, tot * 0.09) })), x, y, w, h);
    if (rects.some(r => r.w < 360 || r.h < 170)) rects = rowsLayout(items, x, y, w, h);
    const q = quilt(ctx);
    rects.forEach(({ it, x: rx, y: ry, w: rw, h: rh }) => {
      const f = RANKF[kind][it.i % 5];
      if (kind === "ships") q.hst(rx, ry, rw, rh, f[0], f[1], it.i % 2 ? "b" : "a"); else q.rect(rx, ry, rw, rh, f, { inset: 13 });
    });
    scraps(q, x, y + h, w, avail - h, id);
    q.sew();
    rects.forEach(rc => nameTag(ctx, rc, rc.it.i, o.label(rc.it.it), plural(rc.it.it.n, o.unit || "fic")));
    return FOOT;
  }
  function fandoms(ctx, st, o, k) {
    ctx.fillStyle = C.ink; heading(ctx, "Where you lived", 330, k, true);
    ctx.font = ital(40); ctx.fillText(`${plural(st.fandoms.length, "fandom")} ${st.year === "all" ? "so far" : "this year"}`, M, 418, W - 2 * M);
    rank(ctx, st.fandoms, 470, C.ink, C.paper, { n: 5, label: x => x.short, unit: "fic", size: 54 }, k);
    return C.paper;
  }
  function wfandoms(ctx, st, o, k) {
    ctx.fillStyle = C.ink; heading(ctx, "Where you wrote", 330, k, true);
    ctx.font = ital(40); ctx.fillText(`${plural(st.fandoms.length, "fandom")} ${st.year === "all" ? "so far" : "this year"}`, M, 418, W - 2 * M);
    rank(ctx, st.fandoms, 470, C.ink, C.paper, { n: 5, label: x => x.short, unit: "work", size: 54 }, k);
    return C.paper;
  }
  Object.assign(CQ, { fandoms, wfandoms });

  // the tags: a strip quilt. Each tag on its own strip, as big as how often it came up, the rows stretched to the edges;
  // the three most used on the dark solids
  function tags(ctx, st, o, k) {
    ctx.fillStyle = C.ink; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.font = ital(40); ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 418, W - 2 * M);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), x0 = IN, full = W - 2 * IN, pad = 34, q = quilt(ctx);
    const TOPF = ["cran", "navy", "denim"], LOWF = ["cream", "#f3c6bb", "#cfe0c2", "#f2d995", "oat", "#d3deec"];
    const strips = list.map((t, i) => {
      let s = Math.round(34 + 30 * Math.sqrt(t.n / max)); const wgt = i < 3 ? 800 : 600, lim = full - 2 * pad; ctx.font = body(s, wgt); let lb = t.name;
      while (s > 30 && ctx.measureText(lb).width > lim) { s -= 2; ctx.font = body(s, wgt); }
      if (ctx.measureText(lb).width > lim) { while (lb.length > 1 && ctx.measureText(lb + "…").width > lim) lb = lb.slice(0, -1); lb = lb.trimEnd() + "…"; }
      return { i, s, wgt, lb, w: ctx.measureText(lb).width + 2 * pad, f: i < 3 ? TOPF[i] : LOWF[i % LOWF.length] };
    });
    const rows = []; let cur = [], cw = 0;
    strips.forEach(sp => { if (cur.length && cw + sp.w > full) { rows.push(cur); cur = []; cw = 0; } cw += sp.w; cur.push(sp); });
    if (cur.length) rows.push(cur);
    let y = 470; const draw = [];
    for (const row of rows) {
      const rh = Math.round(Math.max(...row.map(sp => sp.s)) * 1.85 + 18); if (y + rh > FOOT - 60) break;
      const used = row.reduce((s, sp) => s + sp.w, 0), extra = (full - used) / row.length; let x = x0;
      row.forEach(sp => { const w = sp.w + extra; q.rect(x, y, w, rh, sp.f, { inset: 9 }); draw.push([sp, x + w / 2, y + rh / 2 + sp.s * 0.36]); x += w; });
      y += rh;
    }
    scraps(q, x0, y, full, FOOT - y, "tags" + k.id);
    q.sew();
    ctx.textAlign = "center";
    draw.forEach(([sp, cx, by]) => { ctx.fillStyle = sp.i < 3 ? "#fbf1dc" : NAVY; ctx.font = body(sp.s, sp.wgt); ctx.fillText(sp.lb, cx, by); });
    ctx.textAlign = "left";
    return C.lilac;
  }
  CQ.tags = tags;

  // ── the cards about one work ──
  const root = typeof self !== "undefined" ? self : window;
  const shortF = f => (root.FW ? root.FW.shortFandom(f) : f);
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
  // the work on a sewn-on label: its title in italics, then a line or two under it
  function workLabel(ctx, y, title, rows, maxT) {
    const x = M, w = W - 2 * M, tw = w - 100, rs = rows.filter(r => r && r[0]);
    const tf = fitLines(ctx, title || "Untitled", tw, maxT || 3, 58, ital, 38), lh = Math.round(tf.s * 1.18), h = 56 + tf.ls.length * lh + rs.length * 48 + 34;
    label(ctx, x, y, w, h);
    let yy = y + 44 + tf.s * 0.82;
    ctx.fillStyle = NAVY; ctx.font = ital(tf.s); tf.ls.forEach(l => { ctx.fillText(l, x + 50, yy, tw); yy += lh; });
    rs.forEach(([txt, col]) => { ctx.fillStyle = col; ctx.font = body(34, 400); ctx.fillText(K.lines(ctx, txt, tw, 1)[0] || "", x + 50, yy + 2, tw); yy += 48; });
    return y + h;
  }
  // a hexagon flower, pieced the English way: a centre, a ring of six, a ring of twelve, appliquéd down whole
  function hexPath(p, x, y, r) { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3, X = x + r * Math.cos(a), Y = y + r * Math.sin(a); if (i) p.lineTo(X, Y); else p.moveTo(X, Y); } p.closePath(); }
  function rosette(ctx, cx, cy, R, fabs) {
    const cells = [];
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const d = Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)); if (d <= 2) cells.push([cx + R * Math.sqrt(3) * (a + b / 2), cy + 1.5 * R * b, d]); }
    const all = new Path2D(), sd = new Path2D(), sl = new Path2D(); cells.forEach(([x, y]) => hexPath(all, x, y, R));
    ctx.save(); ctx.shadowColor = "rgba(25,12,8,0.42)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10; ctx.fillStyle = CREAM; ctx.fill(all); ctx.restore();
    [0, 1, 2].forEach(d => { const p = new Path2D(); cells.filter(c => c[2] === d).forEach(([x, y]) => { hexPath(p, x, y, R); hexPath(fab(fabs[d])[2] ? sl : sd, x, y, R - 13); }); fillFab(ctx, fabs[d], p); });
    ctx.save(); ctx.strokeStyle = "rgba(40,22,16,0.5)"; ctx.lineWidth = 2; ctx.stroke(all);
    ctx.setLineDash([9, 7]); ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.strokeStyle = "rgba(58,36,28,0.6)"; ctx.stroke(sd); ctx.strokeStyle = "rgba(252,243,225,0.68)"; ctx.stroke(sl); ctx.restore();
  }
  function reread(ctx, st, o, k) {
    const w = st.reread || { t: "", a: [], f: [], w: 0, v: 0 };
    ctx.fillStyle = C.paper; const hy = heading(ctx, "The one you couldn't put down", 330, k);
    const lb = workLabel(ctx, Math.max(hy + 16, 540), w.t, [["by " + (w.a || []).join(", "), BROWN], [(w.f || []).map(shortF).join(", "), CRAN], [`${K.fmt(w.w)} words`, BROWN]], 2);
    const R = Math.min(86, (1590 - lb - 40) / 8), cy = (lb + 20 + 1590) / 2;
    rosette(ctx, W / 2, cy, R, ["muslin", "dots", "sprig"]);
    const v = `${K.fmt(w.v)}×`, vs = feltFit(ctx, v, 5 * R, 190, 70); felt(ctx, v, W / 2, cy + vs * 0.36, vs, CRAN, PETAL, { align: "center" });
    ctx.fillStyle = C.paper; ctx.font = body(46, 600); ctx.textAlign = "center"; ctx.fillText(w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", W / 2, 1680, W - 2 * M); ctx.textAlign = "left";
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved || { t: "", h: 0, k: 0 }, r = w.h ? Math.round(w.k / w.h * 1000) / 10 : 0;
    ctx.fillStyle = C.ink; const hy = heading(ctx, "The one they loved most", 330, k);
    const lb = workLabel(ctx, Math.max(hy + 16, 540), w.t, [[fandomLine(w), CRAN]], 2);
    const R = Math.min(84, (1500 - lb - 40) / 8), cy = lb + 34 + 4 * R;
    rosette(ctx, W / 2, cy, R, ["muslin", "dots", "floral"]);
    const rs = String(r), vs = feltFit(ctx, rs, 5.2 * R, 190, 70); felt(ctx, rs, W / 2, cy + vs * 0.36, vs, CRAN, PETAL, { align: "center" });
    ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = body(50, 600); ctx.fillText("kudos per 100 hits", W / 2, cy + 4 * R + 72, W - 2 * M);
    ctx.font = ital(40); ctx.fillText(`Across all the works on these cards, it was ${st.kph}.`, W / 2, cy + 4 * R + 134, W - 2 * M);
    ctx.textAlign = "left"; ctx.globalAlpha = 0.85; ctx.font = body(28, 400); ctx.fillText("Works with fewer than 100 hits are left out.", M, 1704, W - 2 * M); ctx.globalAlpha = 1;
    return C.coral;
  }
  // the most-read work: its hits stitched big in felt, and a strip of three stars carrying the rest
  function wtop(ctx, st, o, k) {
    const w = st.topHits || { t: "", h: 0, k: 0, cm: 0, b: 0 };
    ctx.fillStyle = C.paper; const hy = heading(ctx, "Your most-read work", 330, k);
    const lb = workLabel(ctx, Math.max(hy + 16, 540), w.t, [[fandomLine(w), CRAN]], 3);
    const hs = K.fmt(w.h), bs = feltFit(ctx, hs, W - 2 * M - 190, 210, 90), by = lb + 46 + bs * 0.74;
    felt(ctx, hs, M - 4, by, bs, CREAM, CRAN);
    ctx.font = body(bs, 800); const nw = ctx.measureText(hs).width; ctx.fillStyle = C.paper; ctx.font = body(56, 600); ctx.fillText(w.h === 1 ? "hit" : "hits", M + nw + 26, by, W - M - (M + nw + 26));
    const u = (W - 2 * IN) / 12, sy = Math.max(by + 60, (by + 40 + 1650 - 4 * u) / 2), q = quilt(ctx);
    [["calico", "cream", "cran"], ["floral", "oat", "navy"], ["denim", "cream", "denim"]].forEach(([pt, bg, mid], i) => star(q, IN + i * 4 * u, sy, u, pt, bg, mid));
    q.sew();
    feltRow(ctx, [[K.fmt(w.k), "kudos"], [K.fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads"], [K.fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks"]], sy + 2 * u, IN, W - IN, 1.32 * u, 56);
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.font = body(28, 400);
    K.text(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, M, 1700, W - 2 * M, 36, 2);
    ctx.globalAlpha = 1;
    return C.violet;
  }
  // the long haul: a row of flying geese all going the same way, the words in felt, the works in progress still pinned
  function geese(q, y, h, n, seed) {
    const gw = (W - 2 * IN) / n, pick = checks(K.rng("geese" + seed));
    for (let i = 0; i < n; i++) { const X = IN + i * gw; q.rect(X, y, gw, h, "cream", { inset: 0, puff: false }); q.poly([[X, y], [X + gw, y + h / 2], [X, y + h]], pick(true)); }
  }
  function pin(ctx, x, y, a, col) {
    const c = Math.cos(a), s = Math.sin(a);
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(20,10,5,0.25)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 3, y + 6); ctx.lineTo(x + 3 + c * 52, y + 6 + s * 52); ctx.moveTo(x + 3 + c * 84, y + 6 + s * 84); ctx.lineTo(x + 3 + c * 126, y + 6 + s * 126); ctx.stroke();
    ctx.strokeStyle = "#a7adb4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + c * 52, y + s * 52); ctx.moveTo(x + c * 84, y + s * 84); ctx.lineTo(x + c * 126, y + s * 126); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.arc(x - 4, y - 4, 4.5, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function longhaul(ctx, st, o, k) {
    const w = st.longest || { t: "", a: [], w: 0 };
    ctx.fillStyle = C.ink; heading(ctx, "The long haul", 330, k, true);
    ctx.fillStyle = NAVY; ctx.font = ital(40); ctx.fillText(st.year === "all" ? "Your longest fic" : "Your longest fic this year", M, 418, W - 2 * M);
    const q = quilt(ctx); geese(q, 460, 100, 9, k.id + "a"); geese(q, 1628, 100, 9, k.id + "b"); q.sew();
    const ws = K.fmt(w.w), bs = feltFit(ctx, ws, W - 2 * M, 210, 90), by = 600 + bs * 0.74;
    felt(ctx, ws, M - 4, by, bs, CRAN, PETAL);
    ctx.fillStyle = NAVY; ctx.font = body(48, 600); ctx.fillText("words", M, by + 70);
    const tf = fitLines(ctx, w.t || "Untitled", W - 2 * M, 2, 54, ital, 40); ctx.font = ital(tf.s);
    tf.ls.forEach((l, i) => ctx.fillText(l, M, by + 160 + i * tf.s * 1.2, W - 2 * M));
    ctx.fillStyle = BROWN; ctx.font = body(36, 400); ctx.fillText(K.lines(ctx, "by " + (w.a || []).join(", "), W - 2 * M, 1)[0] || "", M, by + 160 + tf.ls.length * tf.s * 1.2 + 10, W - 2 * M);
    const ly = 1180, lh = 400, lw = W - 2 * M; label(ctx, M, ly, lw, lh);
    const pct = `${Math.round((st.wipShare || 0) * 100)}%`, ps = feltFit(ctx, pct, 420, 150, 70), py = ly + 50 + ps * 0.74;
    felt(ctx, pct, M + 50, py, ps, CRAN, PETAL);
    ctx.fillStyle = NAVY; ctx.font = body(40, 600); K.text(ctx, "of your fics were still works in progress. Brave.", M + 50, py + 70, lw - 100, 50, 2);
    ctx.fillStyle = BROWN; ctx.font = body(32, 400); ctx.fillText(`${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, M + 50, ly + lh - 42, lw - 100);
    pin(ctx, M + lw - 230, ly + 34, 0.5, CRAN); pin(ctx, M + lw - 120, ly + 26, 0.85, MUST); pin(ctx, M + lw - 70, ly + 120, 1.2, DENIM);
    return C.sun;
  }
  Object.assign(CQ, { reread, wloved, wtop, longhaul });

  // the type: the label sewn on the back of the quilt, with a sawtooth border; "made by" only when there's a name to sign
  function type(ctx, st, o, k) {
    const t = st.type || { name: "", line: "", traits: [] }, u = 48, x = (W - 19 * u) / 2, y = 300, w = 19 * u, h = 29 * u, q = quilt(ctx);
    label(ctx, x, y, w, h, { thread: "rgba(0,0,0,0)" });
    const D4 = ["calico", "denim", "dots", "floral", "cran", "sprig"]; let n = 0; const d = () => D4[n++ % D4.length];
    for (let i = 1; i < 18; i++) { q.hst(x + i * u, y, u, u, d(), "muslin", "a", { puff: false }); q.hst(x + i * u, y + h - u, u, u, d(), "muslin", "c", { puff: false }); }
    for (let j = 1; j < 28; j++) { q.hst(x + w - u, y + j * u, u, u, d(), "muslin", "b", { puff: false }); q.hst(x, y + j * u, u, u, d(), "muslin", "d", { puff: false }); }
    [[x, y], [x + w - u, y], [x, y + h - u], [x + w - u, y + h - u]].forEach(([X, Y]) => q.rect(X, Y, u, u, "must", { inset: 0, puff: false }));
    q.line("muslin", p => p.rect(x + u + 16, y + u + 16, w - 2 * u - 32, h - 2 * u - 32));
    q.sew();
    const cx = W / 2, iw = w - 2 * u - 90, nm = String(t.name || "").replace(/^The /, ""), nf = fitLines(ctx, nm, iw, 3, 124, z => body(z, 800), 60);
    ctx.font = ital(42); const ll = K.lines(ctx, t.line || "", iw, 4);
    ctx.font = body(34, 600); const tl = t.traits && t.traits.length ? K.lines(ctx, "With a side of: " + t.traits.join(", "), iw, 2) : [];
    const sig = o.user ? fitFont(ctx, `made by ${o.user}`, iw, 76, z => hand(z, 700), 34) : 0, sy = y + h - u - 92;
    // everything above the signature, centred in the room it has
    const hgt = 236 + nf.ls.length * nf.s * 1.06 + 30 + ll.length * 56 + tl.length * 46 + 40, lo = y + u, hi = o.user ? sy - sig - 60 : y + h - u, y0 = lo + Math.max(0, (hi - lo - hgt) / 2);
    ctx.textAlign = "center"; ctx.fillStyle = CRAN; ctx.font = body(36, 600); ctx.fillText(st.kind === "writer" ? "Your writer type" : "Your reader type", cx, y0 + 104);
    ctx.fillStyle = NAVY; ctx.font = ital(56); ctx.fillText("The", cx, y0 + 196);
    let yy = y0 + 236 + nf.s * 0.76;
    nf.ls.forEach(l => { felt(ctx, l, cx, yy, nf.s, CRAN, PETAL, { align: "center", maxW: iw }); yy += nf.s * 1.06; });
    ctx.fillStyle = NAVY; ctx.font = ital(42); yy += 30;
    ll.forEach(l => { ctx.fillText(l, cx, yy, iw); yy += 56; });
    ctx.fillStyle = BROWN; ctx.font = body(34, 600); tl.forEach(l => { yy += 16; ctx.fillText(l, cx, yy + 30, iw); yy += 30; });
    if (o.user) {
      ctx.save(); ctx.strokeStyle = "rgba(155,35,53,0.6)"; ctx.setLineDash([10, 8]); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx - 200, sy - sig - 34); ctx.lineTo(cx + 200, sy - sig - 34); ctx.stroke(); ctx.restore();
      ctx.fillStyle = CRAN; ctx.font = hand(sig, 700); ctx.fillText(`made by ${o.user}`, cx, sy, iw);
    }
    ctx.textAlign = "left";
    return C.coral;
  }
  CQ.type = type;

  // the summary: one big label with prairie points folded into its top and bottom seams, set out like a work's header
  function prairie(ctx, x, y, w, dir) {
    const n = 12, pw = w / n, ph = 60, P = ["calico", "dots", "gingham", "floral", "sprig", "ticking"], all = new Path2D();
    // one solid shadow under all the points (a shadow on a print is slow to draw), then the prints on top
    for (let i = 0; i < n; i++) { const X = x + i * pw; all.moveTo(X, y - dir * 12); all.lineTo(X + pw / 2, y + dir * ph); all.lineTo(X + pw, y - dir * 12); all.closePath(); }
    ctx.save(); ctx.shadowColor = "rgba(25,12,8,0.3)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; ctx.fillStyle = OAT; ctx.fill(all); ctx.restore();
    for (let i = 0; i < n; i++) {
      const X = x + i * pw, tip = [X + pw / 2, y + dir * ph], b0 = [X, y - dir * 12], b1 = [X + pw, y - dir * 12];
      ctx.beginPath(); ctx.moveTo(...b0); ctx.lineTo(...tip); ctx.lineTo(...b1); ctx.closePath(); fillFab(ctx, P[i % P.length]);
      ctx.fillStyle = "rgba(40,20,10,0.16)"; ctx.beginPath(); ctx.moveTo(X + pw / 2, y - dir * 12); ctx.lineTo(...tip); ctx.lineTo(...b1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(40,22,16,0.4)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...b0); ctx.lineTo(...tip); ctx.lineTo(...b1); ctx.moveTo(X + pw / 2, y - dir * 12); ctx.lineTo(...tip); ctx.stroke();
    }
  }
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all";
    ctx.fillStyle = NAVY; ctx.font = ital(44); ctx.textAlign = "center";
    ctx.fillText(writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), W / 2, 296, W - 2 * M);
    ctx.textAlign = "left";
    const x = M - 16, y = 400, w = W - 2 * x, h = 1250, L = x + 46, R = x + w - 46, kw = 290;
    prairie(ctx, x, y, w, -1); prairie(ctx, x, y + h, w, 1); label(ctx, x, y, w, h);
    let yy = y + 92;
    const row = (key, v) => { if (!v) return; ctx.fillStyle = NAVY; ctx.font = body(31, 600); ctx.fillText(key, L, yy); ctx.fillStyle = CRAN; ctx.font = body(35, 400); const ls = K.lines(ctx, v, R - L - kw, 2); ls.forEach((l, i) => ctx.fillText(l, L + kw, yy + i * 45, R - L - kw)); yy += Math.max(1, ls.length) * 45 + 24; };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "");
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.save(); ctx.strokeStyle = "rgba(155,35,53,0.7)"; ctx.setLineDash([12, 9]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L, yy - 4); ctx.lineTo(R, yy - 4); ctx.stroke(); ctx.restore();
    // the title in felt: one line if it fits at a good size, else two
    const ttl = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`, one = feltFit(ctx, ttl, R - L - 10, 76, 54);
    ctx.font = body(one, 800);
    const tf = ctx.measureText(ttl).width + one * 0.09 <= R - L - 10 ? { s: one, ls: [ttl] } : fitLines(ctx, ttl, R - L - 10, 2, 76, z => body(z, 800), 36);
    yy += 30 + tf.s * 0.76; tf.ls.forEach(l => { felt(ctx, l, L, yy, tf.s, CRAN, PETAL, { maxW: R - L - 10 }); yy += tf.s * 1.08; });
    ctx.fillStyle = NAVY; ctx.font = ital(36); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + String(st.type.name || "").replace(/^The /, ""), L, yy + 6, R - L);
    yy += 74;
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([kk, v], i) => {
      const sx = L + (i % 2) * ((R - L) / 2), sy = yy + Math.floor(i / 2) * 112;
      ctx.fillStyle = BROWN; ctx.font = body(30, 600); ctx.fillText(kk + ":", sx, sy);
      ctx.fillStyle = NAVY; ctx.font = body(fitFont(ctx, v, (R - L) / 2 - 24, 56, z => body(z, 800), 34), 800); ctx.fillText(v, sx, sy + 60);
    });
    return C.lilac;
  }
  CQ.summary = CQ.wsummary = summary;
})();
