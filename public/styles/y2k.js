/* Y2K Chrome: early-2000s desktop maximalism. Every card is one glossy window floating on an oil-slick holographic
   desktop with pixel glitter: a jelly title bar (headline, three bubble buttons with a heart, a star and a sparkle), a
   pearl status bar with the address and one heart per card for progress. Headings are chrome bubble letters (layered
   round strokes and a chrome gradient), stats are puffy stickers, rankings are jelly pills, the months are glossy
   bubbles, the ratings are a burned mix CD with a tracklist, the reader type is a quiz result.
   Generic invented UI: no real operating system, app, player or device. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const DISP = "'Bricolage Grotesque', system-ui, sans-serif", SCRIPT = "Pacifico, 'Bricolage Grotesque', cursive";
  const NIGHT = "#160f3d", ADDR = "ficwrapped.yansquared.com";
  // candy jelly colours: [light, deep]
  const JELLY = [["#ffa8da", "#e0399b"], ["#a3d9ff", "#2f8fdc"], ["#d0bcff", "#7d55e0"], ["#a8f0db", "#2fbf98"], ["#fff09e", "#e0b52e"]];
  const PINKJ = JELLY[0], BLUEJ = JELLY[1], LILJ = JELLY[2];
  const dark = col => col === C.ink || col === C.violet;
  const isWriter = st => st.kind === "writer";

  // ── small helpers ──
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function hline(ctx, x0, x1, y, col, lw) { ctx.strokeStyle = col; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  function stops(g, list) { list.forEach(([t, c]) => g.addColorStop(t, c)); return g; }
  function glow(ctx, x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  // a white four-point glint with a dark edge, so it shows on light and dark
  function glint(ctx, x, y, s) { K.shape(ctx, "sparkle", x, y, s + 9, 0, "rgba(22,15,61,0.55)"); K.shape(ctx, "sparkle", x, y, s, 0, "#ffffff"); }

  // pixel glitter: one small tile, made once and reused as a pattern
  let GT = null;
  function glitter() {
    if (GT) return GT;
    GT = document.createElement("canvas"); GT.width = GT.height = 192;
    const g = GT.getContext("2d"), r = K.rng("y2k-glitter"), cols = ["#ffffff", "#ffffff", "#ffe0f4", "#dff1ff", "#efe6ff", "#fff7c2"];
    for (let i = 0; i < 64; i++) { const s = r() < 0.75 ? 2 : 3; g.globalAlpha = 0.45 + r() * 0.55; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(Math.floor(r() * 188), Math.floor(r() * 188), s, s); }
    g.globalAlpha = 0.95; g.fillStyle = "#ffffff";
    for (let i = 0; i < 5; i++) { const x = 10 + Math.floor(r() * 170), y = 10 + Math.floor(r() * 170); g.fillRect(x - 4, y, 10, 2); g.fillRect(x, y - 4, 2, 10); }
    return GT;
  }
  function glitterOver(ctx, x, y, w, h, a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = ctx.createPattern(glitter(), "repeat"); ctx.fillRect(x, y, w, h); ctx.restore(); }

  // ── shapes ──
  function heartPath(ctx, cx, cy, w, h) { // puffy heart in a w×h box centred on cx, cy
    const P = (x, y) => [cx + x * w / 24, cy + y * h / 21];
    ctx.beginPath(); ctx.moveTo(...P(0, 10.5));
    ctx.bezierCurveTo(...P(-3, 8), ...P(-12, 2.5), ...P(-12, -3.5)); ctx.bezierCurveTo(...P(-12, -8), ...P(-8.5, -10.5), ...P(-5.5, -10.5));
    ctx.bezierCurveTo(...P(-3, -10.5), ...P(-1, -9), ...P(0, -7)); ctx.bezierCurveTo(...P(1, -9), ...P(3, -10.5), ...P(5.5, -10.5));
    ctx.bezierCurveTo(...P(8.5, -10.5), ...P(12, -8), ...P(12, -3.5)); ctx.bezierCurveTo(...P(12, 2.5), ...P(3, 8), ...P(0, 10.5)); ctx.closePath();
  }
  function burstPath(ctx, cx, cy, rx, ry, n, inner, rot) {
    ctx.beginPath();
    for (let i = 0; i < 2 * n; i++) { const a = (rot || 0) + i * Math.PI / n, q = i % 2 ? inner : 1; const x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath();
  }
  function starPath(ctx, cx, cy, r) { burstPath(ctx, cx, cy, r, r, 5, 0.45, -Math.PI / 2); }
  // a glossy jelly heart
  function jellyHeart(ctx, cx, cy, w, h, c, line) {
    ctx.save();
    const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); stops(g, [[0, K.mix(c[0], "#ffffff", 0.45)], [0.5, c[0]], [1, c[1]]]);
    heartPath(ctx, cx, cy, w, h); ctx.fillStyle = g; ctx.fill();
    ctx.lineJoin = "round"; ctx.strokeStyle = line || "rgba(22,15,61,0.5)"; ctx.lineWidth = Math.max(1.5, w * 0.06); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.ellipse(cx - w * 0.2, cy - h * 0.2, w * 0.13, h * 0.09, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // a glossy bubble orb
  function orb(ctx, x, y, r, c) {
    ctx.save();
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r); stops(g, [[0, "#ffffff"], [0.3, c[0]], [1, c[1]]]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(22,15,61,0.4)"; ctx.lineWidth = Math.max(1.5, r * 0.05); ctx.stroke();
    const h = ctx.createLinearGradient(0, y - r * 0.85, 0, y - r * 0.1); stops(h, [[0, "rgba(255,255,255,0.92)"], [1, "rgba(255,255,255,0)"]]);
    ctx.fillStyle = h; ctx.beginPath(); ctx.ellipse(x, y - r * 0.45, r * 0.62, r * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.ellipse(x + r * 0.42, y + r * 0.5, r * 0.16, r * 0.09, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // a jelly pill, optionally with a white die-cut rim and a soft shadow
  function jelly(ctx, x, y, w, h, c, o) {
    o = o || {}; const r = h / 2;
    ctx.save();
    if (o.shadow) { ctx.shadowColor = "rgba(40,12,90,0.35)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; }
    if (o.rim) { rr(ctx, x - o.rim, y - o.rim, w + 2 * o.rim, h + 2 * o.rim, r + o.rim); ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.shadowColor = "transparent"; }
    const g = ctx.createLinearGradient(0, y, 0, y + h); stops(g, [[0, K.mix(c[0], "#ffffff", 0.5)], [0.55, c[0]], [1, K.mix(c[0], c[1], 0.6)]]);
    rr(ctx, x, y, w, h, r); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.strokeStyle = o.line || "rgba(22,15,61,0.45)"; ctx.lineWidth = o.lw || 2.5; ctx.stroke();
    if (w > h * 0.9) { const inset = Math.min(r * 0.6, w * 0.2), gl = ctx.createLinearGradient(0, y + h * 0.08, 0, y + h * 0.48); stops(gl, [[0, "rgba(255,255,255,0.88)"], [1, "rgba(255,255,255,0.06)"]]);
      rr(ctx, x + inset, y + h * 0.08, Math.max(4, w - 2 * inset), h * 0.36, h * 0.18); ctx.fillStyle = gl; ctx.fill(); }
    ctx.restore();
  }
  // a hair-clip butterfly: glitter-gradient wings with a white sticker edge
  function butterfly(ctx, x, y, s, rot, c1, c2) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const wings = () => { ctx.beginPath();
      for (const m of [1, -1]) {
        ctx.moveTo(0, -4); ctx.bezierCurveTo(m * 18, -58, m * 72, -62, m * 64, -18); ctx.bezierCurveTo(m * 60, 2, m * 24, 4, 0, 0);
        ctx.moveTo(0, 4); ctx.bezierCurveTo(m * 30, 4, m * 54, 28, m * 40, 50); ctx.bezierCurveTo(m * 26, 64, m * 6, 36, 0, 8);
      } };
    ctx.lineJoin = "round"; wings(); ctx.lineWidth = 9; ctx.strokeStyle = "#ffffff"; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = NIGHT; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(-64, -60, 64, 60); stops(g, [[0, c1], [0.5, "#ffffff"], [1, c2]]); wings(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); wings(); ctx.clip(); const g2 = ctx.createLinearGradient(0, -60, 0, 60); stops(g2, [[0, "rgba(255,255,255,0)"], [0.45, c2], [0.55, c1], [1, "rgba(255,255,255,0)"]]); ctx.globalAlpha = 0.5; ctx.fillStyle = g2; ctx.fillRect(-70, -70, 140, 140);
    ctx.globalAlpha = 0.9; ctx.fillStyle = ctx.createPattern(glitter(), "repeat"); ctx.fillRect(-70, -70, 140, 140); ctx.restore();
    ctx.fillStyle = NIGHT; ctx.beginPath(); ctx.ellipse(0, 4, 5, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = NIGHT; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-2, -24); ctx.quadraticCurveTo(-10, -44, -22, -48); ctx.moveTo(2, -24); ctx.quadraticCurveTo(10, -44, 22, -48); ctx.stroke();
    ctx.fillStyle = NIGHT; [[-22, -48], [22, -48]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 4, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }

  // ── chrome bubble letters: drop shadow, fat dark outline, white rim, chrome gradient fill ──
  const CHROME = [[0, "#ffffff"], [0.3, "#e4e9fb"], [0.49, "#a3acd6"], [0.52, "#34306e"], [0.6, "#8597e0"], [0.8, "#ffc4e8"], [1, "#fff6fc"]];
  const PINKC = [[0, "#fff2fa"], [0.42, "#ffa3d8"], [0.5, "#c8167c"], [0.6, "#ff6fbf"], [1, "#ffe0f2"]];
  function chrome(ctx, str, x, y, size, o) {
    o = o || {};
    ctx.save();
    ctx.font = o.font || `800 ${size}px ${DISP}`; ctx.textAlign = o.align || "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.miterLimit = 2;
    const ow = size * (o.ow || 0.17), gap = o.gap == null ? size * 0.025 : o.gap;
    // letter by letter, a little apart, so the fat outlines join without filling the letters in
    const chars = [...String(str)], ws = chars.map(ch => ctx.measureText(ch).width), w = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, chars.length - 1);
    const al = ctx.textAlign; let x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x; ctx.textAlign = "left";
    const each = (fn) => { let cx = x0; chars.forEach((ch, i) => { fn(ch, cx); cx += ws[i] + gap; }); };
    ctx.lineWidth = ow; ctx.strokeStyle = ctx.fillStyle = o.shade || "rgba(36,10,84,0.42)";
    each((ch, cx) => ctx.strokeText(ch, cx + size * 0.035, y + size * 0.06));
    ctx.strokeStyle = o.outline || NIGHT; each((ch, cx) => ctx.strokeText(ch, cx, y));
    ctx.strokeStyle = o.rim || "#ffffff"; ctx.lineWidth = ow * 0.45; each((ch, cx) => ctx.strokeText(ch, cx, y));
    const g = ctx.createLinearGradient(0, y - size * (o.top || 0.76), 0, y + size * (o.bot || 0.04)); stops(g, o.stops || CHROME);
    ctx.fillStyle = g; each((ch, cx) => ctx.fillText(ch, cx, y));
    ctx.restore();
    return w;
  }
  // the width chrome() will take
  function chromeW(ctx, str, size) { const ch = [...String(str)]; return ctx.measureText(str).width + size * 0.025 * Math.max(0, ch.length - 1); }
  // stickers to fill a stretch of window a short list leaves empty
  function fillDecor(ctx, y0, y1, seed) {
    const room = y1 - y0; if (room < 240) return;
    const s = Math.min(1.5, room / 330), cy = (y0 + y1) / 2, r = K.rng("decor:" + seed), cx = W / 2 + (r() - 0.5) * 120;
    butterfly(ctx, cx - 30 * s, cy - 20 * s, s, -0.2 + r() * 0.2, "#ffa8da", "#cdb8ff");
    jellyHeart(ctx, cx + 200 * s, cy + 70 * s, 110 * s, 96 * s, BLUEJ); jellyHeart(ctx, cx - 240 * s, cy + 90 * s, 74 * s, 64 * s, LILJ); jellyHeart(ctx, cx + 120 * s, cy - 100 * s, 50 * s, 44 * s, PINKJ);
    glint(ctx, cx + 260 * s, cy - 80 * s, 30 * s); glint(ctx, cx - 220 * s, cy - 90 * s, 20 * s); glint(ctx, cx - 120 * s, cy + 120 * s, 16 * s);
  }
  // a card title: one line if it fits at 70px or more, else two lines; one: always one line, shrunk to fit
  function heading(ctx, str, y, k, one) {
    ctx.save();
    const maxW = W - 2 * M - 30, set = s => { ctx.font = `800 ${s}px ${DISP}`; }, words = String(str).split(" ");
    let size = 92, ls;
    for (; size >= 70; size -= 2) { set(size); if (chromeW(ctx, str, size) <= maxW) break; }
    if (size >= 70) ls = [str];
    else if (one) { for (size = 70; size > 44; size -= 2) { set(size); if (chromeW(ctx, str, size) <= maxW) break; } ls = [str]; }
    else { const mw = s => maxW - s * 0.025 * 14; for (size = 92; size > 52; size -= 2) { set(size); if (K.lines(ctx, str, mw(size), 9).length <= 2 && !words.some(w => chromeW(ctx, w, size) > maxW)) break; } set(size); ls = K.lines(ctx, str, mw(size), 2); }
    const lh = Math.round(size * 1.1);
    ls.forEach((l, i) => chrome(ctx, l, M + 8, y + i * lh, size));
    set(size); const w0 = Math.min(maxW, chromeW(ctx, ls[0], size));
    glint(ctx, M + 8 + w0 + 10, y - size * 0.7, size * 0.36);
    ctx.restore();
    return y + ls.length * lh;
  }

  // ── the window ──
  const TB = 92, SB = 96, WR = 34;
  function desktop(ctx, k) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    stops(g, [[0, "#ffc4e8"], [0.22, "#e0ccff"], [0.45, "#bfe4ff"], [0.62, "#d2fbef"], [0.8, "#ffd6ef"], [1, "#d7c8ff"]]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createLinearGradient(W, 0, 0, H * 0.7); // a second sweep the other way: the oil-slick shimmer
    stops(g2, [[0, "rgba(255,255,255,0)"], [0.33, "rgba(255,255,255,0.6)"], [0.4, "rgba(255,255,255,0)"], [0.68, "rgba(255,150,215,0.28)"], [0.78, "rgba(150,210,255,0.3)"], [1, "rgba(255,255,255,0)"]]);
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    glitterOver(ctx, 0, 0, W, H, 0.85);
  }
  function headText(ctx, str, x, cy, maxW) {
    let s = 32; ctx.font = `600 ${s}px ${DISP}`;
    while (ctx.measureText(str).width > maxW && s > 23) { s--; ctx.font = `600 ${s}px ${DISP}`; }
    if (ctx.measureText(str).width <= maxW) { ctx.fillText(str, x, cy + s * 0.36); return; }
    // two lines, shrinking until no word (a 40-character username) has to be cut
    const tooWide = () => String(str).split(" ").some(w => ctx.measureText(w).width > maxW);
    for (s = 27; ; s--) { ctx.font = `600 ${s}px ${DISP}`; if ((K.lines(ctx, str, maxW, 9).length <= 2 && !tooWide()) || s <= 15) break; }
    const ls = K.lines(ctx, str, maxW, 2), lh = s * 1.16;
    ls.forEach((l, i) => ctx.fillText(l, x, cy + s * 0.36 + (i - (ls.length - 1) / 2) * lh));
  }
  function titleBar(ctx, k, x, y, w) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0); stops(g, [[0, "#ffb6e1"], [0.5, "#d6c4ff"], [1, "#a8dcff"]]);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, TB);
    const gl = ctx.createLinearGradient(0, y, 0, y + TB); stops(gl, [[0, "rgba(255,255,255,0.8)"], [0.47, "rgba(255,255,255,0.28)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(110,70,200,0.14)"]]);
    ctx.fillStyle = gl; ctx.fillRect(x, y, w, TB);
    hline(ctx, x, x + w, y + TB - 1, "rgba(22,15,61,0.5)", 2.5);
    jellyHeart(ctx, x + 54, y + TB / 2 + 2, 46, 40, PINKJ);
    // three bubble buttons: a sparkle, a star and a heart
    const cy = y + TB / 2, bx = [x + w - 170, x + w - 110, x + w - 50];
    [[BLUEJ, "sparkle"], [LILJ, "star"], [PINKJ, "heart"]].forEach(([c, s], i) => {
      orb(ctx, bx[i], cy, 24, c);
      if (s === "star") { starPath(ctx, bx[i], cy + 1, 12); ctx.fillStyle = "#ffffff"; ctx.fill(); }
      else if (s === "heart") { heartPath(ctx, bx[i], cy + 1, 22, 19); ctx.fillStyle = "#ffffff"; ctx.fill(); }
      else K.shape(ctx, "sparkle", bx[i], cy, 26, 0, "#ffffff");
    });
    ctx.fillStyle = NIGHT; ctx.textAlign = "left"; headText(ctx, k.head, x + 96, cy, bx[0] - 24 - 28 - (x + 96));
  }
  function statusBar(ctx, k, x, y, w) {
    const g = ctx.createLinearGradient(0, y, 0, y + SB); stops(g, [[0, "#ffffff"], [1, "#e2e4f3"]]);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, SB);
    hline(ctx, x, x + w, y + 1, "rgba(22,15,61,0.4)", 2.5);
    // progress: one heart per card, filled up to this one
    const n = Math.max(1, k.total || 1), done = Math.max(0, Math.min(n, k.idx + 1)), step = n > 12 ? 26 : 30, right = x + w - 48, cy = y + SB / 2;
    for (let i = 0; i < n; i++) {
      const hx = right - (n - 1 - i) * step;
      if (i < done) jellyHeart(ctx, hx, cy, i === k.idx ? 30 : 24, i === k.idx ? 27 : 21, PINKJ);
      else { heartPath(ctx, hx, cy, 22, 19); ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fill(); ctx.strokeStyle = "rgba(22,15,61,0.45)"; ctx.lineWidth = 2; ctx.stroke(); }
    }
    const left = x + 40, room = right - (n - 1) * step - 34 - left;
    ctx.fillStyle = NIGHT; ctx.textAlign = "left";
    if (!k.opts.clean) { let s = 34; ctx.font = `800 ${s}px ${DISP}`; while (ctx.measureText(ADDR).width > room && s > 20) { s--; ctx.font = `800 ${s}px ${DISP}`; } ctx.fillText(ADDR, left, cy + s * 0.36); }
    else { ctx.font = `30px ${SCRIPT}`; ctx.globalAlpha = 0.8; ctx.fillText("FicWrapped", left, cy + 11); ctx.globalAlpha = 1; glint(ctx, left + ctx.measureText("FicWrapped").width + 22, cy - 10, 14); }
  }
  function bodyFill(ctx, k, x, y, w, h, body) {
    const r = K.rng("body:" + k.id);
    ctx.fillStyle = body; ctx.fillRect(x, y, w, h);
    if (dark(body)) {
      const g = ctx.createLinearGradient(x, y, x + w * 0.5, y + h); stops(g, [[0, body], [1, K.mix(body, "#5b2aa0", 0.5)]]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      glow(ctx, x + w * 0.88, y + 140, 520, "255,120,200", 0.24); glow(ctx, x + w * 0.05, y + h * 0.5, 560, "90,200,255", 0.15); glow(ctx, x + w * 0.75, y + h - 160, 460, "190,150,255", 0.16);
      // stars, kept out of the small print at the bottom
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 80; i++) { const px = x + 10 + r() * (w - 20), py = y + 10 + r() * (h - 260); ctx.globalAlpha = 0.18 + r() * 0.4; ctx.beginPath(); ctx.arc(px, py, 1 + r() * 2.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 0.5; for (let i = 0; i < 7; i++) K.shape(ctx, "sparkle", x + 20 + r() * (w - 40), y + 30 + r() * (h - 320), 14 + r() * 16, 0, "#ffffff");
      ctx.globalAlpha = 1;
    } else {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      stops(g, [[0, "rgba(255,170,220,0.2)"], [0.28, "rgba(255,255,255,0)"], [0.42, "rgba(160,210,255,0.2)"], [0.56, "rgba(255,255,255,0.4)"], [0.62, "rgba(255,255,255,0)"], [0.82, "rgba(200,170,255,0.2)"], [1, "rgba(255,255,255,0)"]]);
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    }
  }
  function windowShell(ctx, k, x, y, w, h, body) {
    ctx.save();
    ctx.save(); ctx.shadowColor = "rgba(58,20,120,0.4)"; ctx.shadowBlur = 44; ctx.shadowOffsetY = 18; rr(ctx, x, y, w, h, WR); ctx.fillStyle = body; ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, WR); ctx.clip();
    bodyFill(ctx, k, x, y + TB, w, h - TB - SB, body);
    titleBar(ctx, k, x, y, w);
    statusBar(ctx, k, x, y + h - SB, w);
    ctx.restore();
    // chrome bevel edge
    const g = ctx.createLinearGradient(x, y, x + w, y + h); stops(g, [[0, "#ffffff"], [0.25, "#aeb6dc"], [0.5, "#ffffff"], [0.75, "#c9b8ff"], [1, "#ffffff"]]);
    rr(ctx, x, y, w, h, WR); ctx.lineWidth = 8; ctx.strokeStyle = g; ctx.stroke();
    rr(ctx, x - 5, y - 5, w + 10, h + 10, WR + 5); ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(22,15,61,0.6)"; ctx.stroke();
    ctx.restore();
  }

  // ── puffy stickers (numbers cards) ──
  function shapePath(ctx, kind, w, h) {
    if (kind === "pill") rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    else if (kind === "heart") heartPath(ctx, 0, 0, w, h);
    else if (kind === "burst") burstPath(ctx, 0, 0, w / 2, h / 2, 16, 0.86, 0);
    else { ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); }
  }
  function puffy(ctx, kind, cx, cy, w, h, rot, c, draw) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.lineJoin = "round";
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    shapePath(ctx, kind, w, h); ctx.lineWidth = 26; ctx.strokeStyle = "#ffffff"; ctx.stroke(); ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.restore();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); stops(g, [[0, K.mix(c[0], "#ffffff", 0.55)], [0.5, c[0]], [1, K.mix(c[0], c[1], 0.5)]]);
    shapePath(ctx, kind, w, h); ctx.fillStyle = g; ctx.fill();
    ctx.save(); shapePath(ctx, kind, w, h); ctx.clip();
    const gl = ctx.createLinearGradient(0, -h / 2, 0, -h * 0.05); stops(gl, [[0, "rgba(255,255,255,0.8)"], [1, "rgba(255,255,255,0)"]]);
    ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(-w * 0.1, -h * 0.3, w * 0.4, h * 0.2, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.fillStyle = ctx.createPattern(glitter(), "repeat"); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
    shapePath(ctx, kind, w, h); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(22,15,61,0.45)"; ctx.stroke();
    draw();
    ctx.restore();
  }
  // a number and its label, centred on (0, tc) inside a sticker, iw wide
  function stat(ctx, a, b, iw, tc) {
    ctx.fillStyle = NIGHT; ctx.textAlign = "center";
    let s = 84; ctx.font = `800 ${s}px ${DISP}`; while (ctx.measureText(a).width > iw && s > 40) { s -= 2; ctx.font = `800 ${s}px ${DISP}`; }
    ctx.font = `600 32px ${DISP}`; const ls = K.lines(ctx, b, iw, 2), bh = s * 0.72 + 16 + ls.length * 38 - 8, ny = tc - bh / 2 + s * 0.72;
    ctx.font = `800 ${s}px ${DISP}`; ctx.fillText(a, 0, ny);
    ctx.font = `600 32px ${DISP}`; ls.forEach((l, i) => ctx.fillText(l, 0, ny + 46 + i * 38));
    ctx.textAlign = "left";
  }
  function stickerCard(ctx, st, k, lead, big, after, rows, note) {
    ctx.save();
    ctx.fillStyle = C.sun; ctx.font = `62px ${SCRIPT}`; ctx.fillText(lead, M, 352);
    let s = 300; ctx.font = `800 ${s}px ${DISP}`; while (chromeW(ctx, big, s) > W - 2 * M - 70 && s > 110) { s -= 6; ctx.font = `800 ${s}px ${DISP}`; }
    const bw = chrome(ctx, big, M + 10, 420 + s * 0.74, s);
    glint(ctx, Math.min(W - M - 10, M + 10 + bw + 4), 420 + s * 0.1, 30);
    ctx.fillStyle = "#ffa8da"; ctx.font = `56px ${SCRIPT}`; K.text(ctx, after, M + 4, 420 + s * 0.74 + 96, W - 2 * M, 60, 1);
    // four puffy stickers, stuck down at angles
    const S = [["pill", 376, 935, 560, 200, -0.04, PINKJ, 440, 0], ["heart", 805, 985, 330, 300, 0.07, LILJ, 200, -14],
      ["burst", 330, 1265, 440, 400, 0.05, BLUEJ, 260, 0], ["bubble", 770, 1330, 380, 290, -0.05, JELLY[3], 270, 0]];
    rows.slice(0, 4).forEach(([a, b], i) => { const [kind, cx, cy, w, h, rot, c, iw, tc] = S[i]; puffy(ctx, kind, cx, cy, w, h, rot, c, () => stat(ctx, a, b, iw, tc)); });
    butterfly(ctx, 935, 1520, 0.62, 0.35, "#ffa8da", "#a3d9ff");
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.78; ctx.font = `400 29px ${DISP}`; K.text(ctx, note, M, 1640, W - 2 * M, 40, 2);
    ctx.restore();
    return C.ink;
  }

  // ── flowing jelly chips (tags, traits, categories) ──
  function chips(ctx, items, x0, y0, maxW, o) {
    o = o || {}; const gx = o.gx || 18, gy = o.gy || 20, rows = [[]]; let x = 0;
    items.forEach(it => {
      ctx.font = `${it.bold ? 800 : 600} ${it.size}px ${DISP}`;
      const padX = Math.round(it.size * 0.6), h = Math.round(it.size * 1.6); let label = it.label;
      while (ctx.measureText(label).width + 2 * padX > maxW && label.length > 4) label = label.slice(0, -2) + "…";
      const w = ctx.measureText(label).width + 2 * padX;
      if (x && x + w > maxW) { rows.push([]); x = 0; }
      rows[rows.length - 1].push(Object.assign({}, it, { label, w, h, padX, x })); x += w + gx;
    });
    let y = y0;
    for (const row of rows) {
      if (!row.length) continue;
      const rh = Math.max(...row.map(c => c.h)); if (o.maxY && y + rh > o.maxY + (o.dry ? 1e9 : 0)) break;
      if (o.dry) { y += rh + gy; continue; }
      row.forEach(c => {
        const cy = y + (rh - c.h) / 2; jelly(ctx, x0 + c.x, cy, c.w, c.h, c.col, { rim: o.rim == null ? 5 : o.rim, shadow: true });
        ctx.fillStyle = NIGHT; ctx.font = `${c.bold ? 800 : 600} ${c.size}px ${DISP}`; ctx.textAlign = "left"; ctx.fillText(c.label, x0 + c.x + c.padX, cy + c.h / 2 + c.size * 0.35);
        if (c.star) glint(ctx, x0 + c.x + c.w - 6, cy + 4, 18);
      });
      y += rh + gy;
    }
    return o.dry ? Math.min(y - gy, (o.maxY || 1e9) - 500) : y;
  }

  // ── cards ──
  function cover(ctx, st, o, k) {
    const writer = isWriter(st), cx = W / 2;
    ctx.save();
    // a holographic burst behind the year
    ctx.save(); burstPath(ctx, cx, 560, 470, 420, 22, 0.8, 0.1);
    const bg = ctx.createLinearGradient(cx - 470, 140, cx + 470, 980); stops(bg, [[0, "rgba(255,160,215,0.75)"], [0.35, "rgba(255,255,255,0.85)"], [0.6, "rgba(160,215,255,0.75)"], [1, "rgba(205,180,255,0.8)"]]);
    ctx.fillStyle = bg; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = 6; ctx.strokeStyle = "#ffffff"; ctx.stroke(); ctx.restore();
    glow(ctx, cx, 560, 360, "255,255,255", 0.55);
    // whose
    const who = o.user ? `${o.user}'s` : "Your"; let s = 54; ctx.font = `800 ${s}px ${DISP}`;
    while (ctx.measureText(who).width > 780 && s > 26) { s -= 2; ctx.font = `800 ${s}px ${DISP}`; }
    const ww = Math.min(780, ctx.measureText(who).width) + 96;
    jelly(ctx, cx - ww / 2, 214, ww, 92, PINKJ, { rim: 8, shadow: true });
    ctx.fillStyle = NIGHT; ctx.textAlign = "center"; ctx.fillText(who, cx, 260 + s * 0.36, 780);
    // the year in chrome bubble letters
    const yr = st.year === "all" ? "Ever" : String(st.year);
    let ys = 340; ctx.font = `800 ${ys}px ${DISP}`; while (chromeW(ctx, yr, ys) > 840 && ys > 140) { ys -= 8; ctx.font = `800 ${ys}px ${DISP}`; }
    chrome(ctx, yr, cx, 590 + ys * 0.37, ys, { align: "center", ow: 0.17 });
    const yw = chromeW(ctx, yr, ys);
    glint(ctx, cx + yw / 2 - 10, 590 - ys * 0.33, 40); glint(ctx, cx - yw / 2 + 30, 590 + ys * 0.3, 24);
    // on AO3, wrapped. in pink chrome script
    const tag = writer ? "on AO3, written." : "on AO3, wrapped."; let ts = 104; ctx.font = `${ts}px ${SCRIPT}`; while (chromeW(ctx, tag, ts) > 860 && ts > 60) { ts -= 4; ctx.font = `${ts}px ${SCRIPT}`; }
    chrome(ctx, tag, cx, 1000, ts, { align: "center", font: `${ts}px ${SCRIPT}`, stops: PINKC, top: 0.8, bot: 0.15, ow: 0.15 });
    // stickers around it
    butterfly(ctx, 150, 410, 1.25, -0.35, "#ffa8da", "#cdb8ff");
    butterfly(ctx, 935, 860, 0.95, 0.4, "#a3d9ff", "#ffa8da");
    jellyHeart(ctx, 900, 330, 92, 80, LILJ); jellyHeart(ctx, 960, 400, 50, 44, PINKJ); jellyHeart(ctx, 170, 1110, 70, 62, BLUEJ);
    [[110, 760, 26], [980, 1110, 30], [820, 1150, 18], [260, 200, 20]].forEach(([x, y, z]) => glint(ctx, x, y, z));
    // the summary line in the window's body (frame draws the window)
    ctx.textAlign = "left"; ctx.fillStyle = NIGHT; ctx.font = `600 54px ${DISP}`;
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    const ls = K.lines(ctx, line, W - 2 * M - 20, 4), lh = 70, top = 1342 + (422 - ls.length * lh) / 2 + 46;
    ls.forEach((l, i) => ctx.fillText(l, M + 10, top + i * lh));
    ctx.restore();
    return C.coral;
  }

  function numbers(ctx, st, o, k) {
    const rows = [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]];
    return stickerCard(ctx, st, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const rows = [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
      [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]];
    return stickerCard(ctx, st, k, "You wrote", K.fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // months: a cluster of glossy bubbles, each as big as its month; the count is always printed under it
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    ctx.save();
    heading(ctx, "Your reading year", 330, k, true);
    ctx.fillStyle = NIGHT; ctx.font = `37px ${SCRIPT}`;
    K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`, M, 432, W - 2 * M, 54, 2);
    const max = Math.max(1, ...ms), cw = (W - 2 * M) / 4, top = 520, rh = 350;
    ms.forEach((n, i) => {
      const col = i % 4, row = Math.floor(i / 4), cx = M + cw * col + cw / 2, dy = col % 2 ? 18 : 0, y0 = top + row * rh + dy, oy = y0 + 156, busy = i === b && n > 0;
      // the month on a little jelly tab, so it reads as the bubble's label
      ctx.font = `800 34px ${DISP}`; const mw = ctx.measureText(K.MONTHS[i]).width + 44;
      jelly(ctx, cx - mw / 2, y0, mw, 50, busy ? PINKJ : LILJ, { rim: 4 });
      ctx.fillStyle = NIGHT; ctx.textAlign = "center"; ctx.fillText(K.MONTHS[i], cx, y0 + 37);
      if (n) {
        const r = 20 + 54 * Math.sqrt(n / max);
        if (busy) { ctx.save(); burstPath(ctx, cx, oy, r + 20, r + 20, 14, 0.8, 0); ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = "#ff6fbf"; ctx.stroke(); ctx.restore(); }
        orb(ctx, cx, oy, r, busy ? ["#ff8fcf", "#c8167c"] : JELLY[[1, 2, 3, 0][i % 4]]);
        if (busy) { glint(ctx, cx + r * 0.75, oy - r * 0.8, 22); glint(ctx, cx - r - 10, oy + r * 0.4, 13); }
      } else { ctx.save(); ctx.setLineDash([6, 8]); ctx.strokeStyle = "rgba(22,15,61,0.5)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, oy, 22, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      // the count
      const num = K.fmt(n), unit = n === 1 ? " fic" : " fics";
      ctx.font = `800 46px ${DISP}`; let nw = ctx.measureText(num).width; ctx.font = `600 30px ${DISP}`; const uw = ctx.measureText(unit).width;
      let ns = 46; while (nw + uw > cw - 12 && ns > 26) { ns -= 2; ctx.font = `800 ${ns}px ${DISP}`; nw = ctx.measureText(num).width; }
      const x0 = cx - (nw + uw) / 2, by = y0 + 300;
      ctx.textAlign = "left"; ctx.fillStyle = busy ? C.hot : NIGHT; ctx.font = `800 ${ns}px ${DISP}`; ctx.fillText(num, x0, by);
      ctx.font = `600 30px ${DISP}`; ctx.fillText(unit, x0 + nw, by);
    });
    ctx.textAlign = "left"; ctx.fillStyle = NIGHT; ctx.globalAlpha = 0.8; ctx.font = `400 28px ${DISP}`;
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1640, W - 2 * M, 38, 3);
    ctx.restore();
    return C.paper;
  }

  // ratings: a burned mix CD, the ring split by rating, with a tracklist under it
  function ratings(ctx, st, o, k) {
    const base = st.kind === "writer" ? st.matched : st.works, rs = st.ratings, tot = Math.max(base, rs.reduce((a, r) => a + r.n, 0));   // arcs on the same base as the printed %: fics without a rating leave the ring open
    ctx.save();
    heading(ctx, "How spicy was your year?", 330, k);
    const cx = W / 2, cy = 790, R = 268, R1 = 150, R2 = 258;
    // the disc
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = "#dfe4f4"; ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    const sg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); stops(sg, [[0, "#f6f8ff"], [0.4, "#c6cde6"], [0.55, "#ffffff"], [1, "#b8c1e0"]]); ctx.fillStyle = sg; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    [0, 1.05, 2.1].forEach((a, i) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); const g = ctx.createLinearGradient(-R, 0, R, 0);
      stops(g, [[0, "rgba(255,255,255,0)"], [0.4, i % 2 ? "rgba(120,200,255,0.45)" : "rgba(255,130,210,0.45)"], [0.5, "rgba(255,255,255,0.7)"], [0.6, i % 2 ? "rgba(255,240,140,0.4)" : "rgba(170,140,255,0.45)"], [1, "rgba(255,255,255,0)"]]);
      ctx.fillStyle = g; ctx.fillRect(-R, -R * 0.35, 2 * R, R * 0.7); ctx.restore(); });
    ctx.strokeStyle = "rgba(60,60,110,0.12)"; ctx.lineWidth = 1.5; for (let q = 158; q < R; q += 9) { ctx.beginPath(); ctx.arc(cx, cy, q, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
    // the ring: one arc per rating
    let a0 = -Math.PI / 2;
    if (tot) rs.forEach(r => {
      if (!r.n) return; const a1 = a0 + Math.PI * 2 * r.n / tot, col = K.RCOL[r.name] || C.NR;
      ctx.beginPath(); ctx.arc(cx, cy, R2, a0, a1); ctx.arc(cx, cy, R1, a1, a0, true); ctx.closePath();
      const g = ctx.createRadialGradient(cx, cy, R1, cx, cy, R2); stops(g, [[0, K.mix(col, "#ffffff", 0.35)], [0.6, col], [1, K.mix(col, "#000000", 0.12)]]);
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = NIGHT; ctx.stroke();
      const pct = base ? Math.round(r.n / base * 100) : 0, am = (a0 + a1) / 2;
      if (a1 - a0 > 0.42) { const tx = cx + Math.cos(am) * (R1 + R2) / 2, ty = cy + Math.sin(am) * (R1 + R2) / 2;
        ctx.font = `800 40px ${DISP}`; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 9; ctx.strokeStyle = NIGHT; ctx.strokeText(`${pct}%`, tx, ty + 14); ctx.fillStyle = "#ffffff"; ctx.fillText(`${pct}%`, tx, ty + 14); ctx.textAlign = "left"; }
      a0 = a1;
    });
    // gloss over the ring, then the hub and the hole
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip(); const gl = ctx.createLinearGradient(cx, cy - R, cx, cy); stops(gl, [[0, "rgba(255,255,255,0.4)"], [1, "rgba(255,255,255,0)"]]); ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(cx - 40, cy - R * 0.55, R * 0.8, R * 0.32, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.stroke();
    const hub = ctx.createLinearGradient(cx, cy - 140, cx, cy + 140); stops(hub, [[0, "#ffffff"], [1, "#d8def2"]]);
    ctx.beginPath(); ctx.arc(cx, cy, R1 - 6, 0, Math.PI * 2); ctx.fillStyle = hub; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(22,15,61,0.35)"; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fillStyle = "rgba(200,210,240,0.7)"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.hot; ctx.textAlign = "center"; ctx.font = `30px ${SCRIPT}`; ctx.fillText("spice mix", cx, cy - 82);
    ctx.fillStyle = NIGHT; ctx.font = `800 26px ${DISP}`; ctx.fillText(st.year === "all" ? "all-time" : `vol. ${st.year}`, cx, cy + 108); ctx.textAlign = "left";
    glint(ctx, cx + R * 0.72, cy - R * 0.72, 30); glint(ctx, cx - R * 0.8, cy + R * 0.5, 16);
    // the tracklist
    let y = 1132;
    rs.forEach((r, i) => {
      const pct = base ? Math.round(r.n / base * 100) : 0, col = K.RCOL[r.name] || C.NR;
      orb(ctx, M + 22, y - 14, 20, [K.mix(col, "#ffffff", 0.3), K.mix(col, "#000000", 0.25)]);
      ctx.fillStyle = C.sun; ctx.font = `600 28px ${DISP}`; ctx.fillText(String(i + 1).padStart(2, "0"), M + 58, y);
      ctx.fillStyle = C.paper; ctx.font = `800 42px ${DISP}`; ctx.fillText(K.RSHORT[r.name] || r.name, M + 116, y, 430);
      const right = `${K.fmt(r.n)} · ${pct}%`; ctx.font = `600 38px ${DISP}`; ctx.textAlign = "right"; ctx.fillText(right, W - M, y); const rw = ctx.measureText(right).width; ctx.textAlign = "left";
      ctx.font = `800 42px ${DISP}`; const nw = Math.min(430, ctx.measureText(K.RSHORT[r.name] || r.name).width);
      ctx.save(); ctx.setLineDash([3, 9]); ctx.lineCap = "round"; hline(ctx, M + 116 + nw + 18, W - M - rw - 18, y - 10, "rgba(255,255,255,0.35)", 3); ctx.restore();
      y += 66;
    });
    const cats = st.cats.slice(0, 4);
    if (cats.length) {
      ctx.fillStyle = "#ffa8da"; ctx.font = `40px ${SCRIPT}`; ctx.fillText("Categories", M, y + 58);
      chips(ctx, cats.map((c, i) => ({ label: `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`, size: 34, bold: true, col: JELLY[[1, 0, 2, 3][i % 4]] })), M, y + 86, W - 2 * M, { maxY: 1738 });
    }
    ctx.restore();
    return C.ink;
  }

  function tags(ctx, st, o, k) {
    ctx.save();
    heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.fillStyle = NIGHT; ctx.font = `37px ${SCRIPT}`; ctx.fillText(isWriter(st) ? "The additional tags you used most" : "The additional tags you read most", M, 424, W - 2 * M);
    const list = st.tags.slice(0, 14), max = list[0] ? list[0].n : 1;
    const items = list.map((t, i) => ({ label: t.name.length > 34 ? t.name.slice(0, 33) + "…" : t.name, size: Math.round(40 + 34 * Math.sqrt(t.n / max)), bold: i < 3, star: i < 3, col: JELLY[[0, 1, 2, 3, 4][i % 5]] }));
    const opt = { maxY: 1720, gx: 20, gy: 30, rim: 6 }, hgt = chips(ctx, items, M, 0, W - 2 * M, Object.assign({ dry: true }, opt));
    const y0 = 500 + Math.min(130, Math.max(0, (1720 - 500 - hgt) * 0.4)), end = chips(ctx, items, M, y0, W - 2 * M, opt);
    fillDecor(ctx, end + 10, 1720, "tags");
    ctx.restore();
    return C.lilac;
  }

  // the reader type as an old-school quiz result
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), cx = W / 2, maxW = W - 2 * M - 40;
    ctx.save();
    ctx.font = `800 34px ${DISP}`; const lab = isWriter(st) ? "Your writer type" : "Your reader type", lw = ctx.measureText(lab).width + 80;
    jelly(ctx, cx - lw / 2, 236, lw, 66, LILJ, { rim: 6, shadow: true });
    ctx.fillStyle = NIGHT; ctx.textAlign = "center"; ctx.fillText(lab, cx, 281);
    ctx.fillStyle = C.hot; ctx.font = `58px ${SCRIPT}`; ctx.fillText("you got... the", cx, 410);
    let size = 156, ls; const words = name.split(" ");
    for (; size > 72; size -= 6) { ctx.font = `800 ${size}px ${DISP}`; ls = K.lines(ctx, name, maxW, 9); if (ls.length <= 3 && !words.some(w => ctx.measureText(w).width > maxW)) break; }
    ctx.font = `800 ${size}px ${DISP}`; ls = K.lines(ctx, name, maxW, 3);
    const lh = Math.round(size * 1.02); let y = 470 + size * 0.76;
    ls.forEach((l, i) => chrome(ctx, l, cx, y + i * lh, size, { align: "center", ow: 0.17 }));
    ctx.font = `800 ${size}px ${DISP}`; const w0 = ctx.measureText(ls[0]).width;
    glint(ctx, Math.min(W - 70, cx + w0 / 2 + 14), y - size * 0.66, 30);
    y += (ls.length - 1) * lh + size * 0.28;
    butterfly(ctx, 118, 470, 0.7, -0.3, "#ffa8da", "#a3d9ff");
    // the result text in a little window
    ctx.textAlign = "left"; ctx.font = `600 44px ${DISP}`; const tl = K.lines(ctx, t.line, W - 2 * M - 88, 4), ph = 118 + tl.length * 58;
    K.sticker(ctx, M, y + 40, W - 2 * M, ph, C.paper);
    ctx.fillStyle = NIGHT; ctx.font = `600 44px ${DISP}`; tl.forEach((l, i) => ctx.fillText(l, M + 44, y + 40 + 102 + i * 58));
    y += 40 + ph;
    if (t.traits.length) {
      ctx.fillStyle = C.hot; ctx.font = `44px ${SCRIPT}`; ctx.fillText("with a side of", M, y + 92);
      y = chips(ctx, t.traits.slice(0, 4).map((tr, i) => ({ label: tr, size: 36, bold: true, col: JELLY[[1, 2, 4, 3][i % 4]] })), M, y + 124, W - 2 * M, { maxY: 1738 });
    }
    fillDecor(ctx, y + 20, 1720, "type");
    ctx.restore();
    return C.coral;
  }

  function reread(ctx, st, o, k) {
    const w = st.reread;
    ctx.save();
    heading(ctx, "The one you couldn't put down", 330, k);
    K.font(ctx, 64, 600, K.S, true); const tl = Math.min(4, K.lines(ctx, w.t, W - 2 * M - 100, 4).length), boxH = 360 + tl * 76;
    K.sticker(ctx, M, 560, W - 2 * M, boxH, C.paper);
    ctx.fillStyle = NIGHT; K.font(ctx, 64, 600, K.S, true); let y = K.text(ctx, w.t, M + 50, 680, W - 2 * M - 100, 76, 4);
    K.font(ctx, 40, 400, K.D); y = K.text(ctx, "by " + w.a.join(", "), M + 50, y + 30, W - 2 * M - 100, 50, 1);
    ctx.fillStyle = C.violet; y = K.text(ctx, (w.f || []).map(f => self.FW ? self.FW.shortFandom(f) : f).join(", "), M + 50, y + 10, W - 2 * M - 100, 50, 1);
    ctx.fillStyle = NIGHT; K.font(ctx, 36, 400, K.D); ctx.fillText(`${K.fmt(w.w)} words`, M + 50, 560 + boxH - 50);
    const hv = Math.min(10, Math.max(1, w.v)), gapTop = 560 + boxH, room = 1400 - gapTop;
    if (room > 110) { const hs = Math.min(70, room * 0.45, 760 / hv - 10), step = hs + 12, hy = gapTop + room / 2;
      for (let i = 0; i < hv; i++) jellyHeart(ctx, W / 2 - (hv - 1) * step / 2 + i * step, hy, hs, hs * 0.88, [PINKJ, LILJ, BLUEJ][i % 3]); }
    const v = `${K.fmt(w.v)}×`; let s = 170; ctx.font = `800 ${s}px ${DISP}`; while (ctx.measureText(v).width > W - 2 * M - 60 && s > 90) { s -= 6; ctx.font = `800 ${s}px ${DISP}`; }
    const vw = chrome(ctx, v, M + 8, 1560, s); glint(ctx, M + 8 + vw + 12, 1560 - s * 0.7, 26);
    ctx.fillStyle = C.paper; ctx.font = `600 44px ${DISP}`; ctx.fillText(w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", M, 1652, W - 2 * M);
    ctx.restore();
    return C.violet;
  }

  function longhaul(ctx, st, o, k) {
    const w = st.longest;
    ctx.save();
    heading(ctx, "The long haul", 330, k, true);
    ctx.fillStyle = NIGHT; ctx.font = `37px ${SCRIPT}`; ctx.fillText("Your longest fic this year", M, 424);
    const n = K.fmt(w.w); let s = 220; ctx.font = `800 ${s}px ${DISP}`; while (ctx.measureText(n).width > W - 2 * M - 60 && s > 100) { s -= 4; ctx.font = `800 ${s}px ${DISP}`; }
    chrome(ctx, n, M + 8, 486 + s * 0.74, s);
    const by = 486 + s * 0.74;
    ctx.fillStyle = NIGHT; ctx.font = `800 48px ${DISP}`; ctx.fillText("words", M, by + 82);
    K.font(ctx, 54, 600, K.S, true); let y = K.text(ctx, w.t, M, by + 186, W - 2 * M, 66, 3);
    K.font(ctx, 38, 400, K.D); K.text(ctx, "by " + w.a.join(", "), M, y + 16, W - 2 * M, 48, 1);
    K.sticker(ctx, M, 1180, W - 2 * M, 400, C.paper);
    const p = `${Math.round(st.wipShare * 100)}%`; chrome(ctx, p, M + 50, 1356, 120, { ow: 0.18 });
    ctx.fillStyle = NIGHT; ctx.font = `600 42px ${DISP}`; K.text(ctx, "of your fics were still works in progress. Brave.", M + 50, 1436, W - 2 * M - 100, 52, 2);
    ctx.font = `400 34px ${DISP}`; ctx.fillText(`${K.fmt(st.oneshots)} oneshots · average fic ${K.fmt(st.avgWords)} words`, M + 50, 1540, W - 2 * M - 100);
    ctx.restore();
    return C.sun;
  }

  // ── Writer's Edition ──
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => self.FW ? self.FW.shortFandom(f) : f).join(", ");
  function workBox(ctx, w, y) {
    K.font(ctx, 60, 600, K.S, true); const tl = Math.min(3, K.lines(ctx, w.t, W - 2 * M - 100, 3).length), fl = fandomLine(w), boxH = 150 + tl * 72 + (fl ? 56 : 0);
    K.sticker(ctx, M, y, W - 2 * M, boxH, C.paper);
    ctx.fillStyle = NIGHT; K.font(ctx, 60, 600, K.S, true); const yy = K.text(ctx, w.t, M + 50, y + 116, W - 2 * M - 100, 72, 3);
    if (fl) { ctx.fillStyle = C.violet; K.font(ctx, 38, 400, K.D); K.text(ctx, fl, M + 50, yy + 10, W - 2 * M - 100, 48, 1); }
    return y + boxH;
  }
  function bigChrome(ctx, str, x, y, size, maxW) { let s = size; ctx.font = `800 ${s}px ${DISP}`; while (chromeW(ctx, str, s) > maxW && s > 70) { s -= 4; ctx.font = `800 ${s}px ${DISP}`; } const w = chrome(ctx, str, x, y, s); glint(ctx, Math.min(W - M, x + w + 10), y - s * 0.7, Math.max(16, s * 0.14)); return s; }
  function smallPrint(ctx, str, col) { ctx.fillStyle = col; ctx.globalAlpha = 0.8; ctx.font = `400 29px ${DISP}`; K.text(ctx, str, M, 1640, W - 2 * M, 40, 2); ctx.globalAlpha = 1; }
  function wreach(ctx, st, o, k) {
    ctx.save();
    heading(ctx, "Your readers showed up", 330, k);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    let y = 640; const step = rows.length > 4 ? 184 : 214;
    rows.forEach(([n, label], i) => {
      bigChrome(ctx, K.fmt(n), M + 6, y, 116, 480);
      ctx.font = `800 40px ${DISP}`; let ls = 40; while (ctx.measureText(label).width > 300 && ls > 26) { ls -= 2; ctx.font = `800 ${ls}px ${DISP}`; }
      const lw = ctx.measureText(label).width + 56, lx = W - M - lw;
      jelly(ctx, lx, y - 66, lw, 74, JELLY[[0, 1, 2, 3, 4][i]], { rim: 5, shadow: true });
      ctx.fillStyle = NIGHT; ctx.fillText(label, lx + 28, y - 29 + ls * 0.35);
      y += step;
    });
    if (st.userSubs) { ctx.fillStyle = NIGHT; ctx.font = `42px ${SCRIPT}`; y = K.text(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, y - 20, W - 2 * M, 60, 2); }
    fillDecor(ctx, y, 1610, "wreach");
    smallPrint(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, NIGHT);
    ctx.restore();
    return C.sun;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    ctx.save();
    heading(ctx, "Your most-read work", 330, k);
    const yb = workBox(ctx, w, 500) - 40;
    bigChrome(ctx, K.fmt(w.h), M + 6, yb + 270, 210, W - 2 * M - 60);
    ctx.fillStyle = "#ffa8da"; ctx.font = `60px ${SCRIPT}`; ctx.fillText(w.h === 1 ? "hit" : "hits", M + 4, yb + 370);
    ctx.fillStyle = C.paper; ctx.font = `600 42px ${DISP}`; const ty = K.text(ctx, `${K.fmt(w.k)} kudos · ${K.plural(w.cm, "comment thread")} · ${K.plural(w.b, "bookmark")}`, M, yb + 460, W - 2 * M, 54, 2);
    fillDecor(ctx, ty, 1610, "wtop");
    smallPrint(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, C.paper);
    ctx.restore();
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, r = Math.round(w.k / w.h * 1000) / 10;
    ctx.save();
    heading(ctx, "The one they loved most", 330, k);
    const yb = workBox(ctx, w, 500) - 40;
    bigChrome(ctx, String(r), M + 6, yb + 270, 210, 600);
    ctx.fillStyle = NIGHT; ctx.font = `800 52px ${DISP}`; ctx.fillText("kudos per 100 hits", M, yb + 350);
    ctx.font = `37px ${SCRIPT}`; const ty = K.text(ctx, `Across all the works on these cards, it was ${st.kph}.`, M, yb + 450, W - 2 * M, 54, 2);
    fillDecor(ctx, ty, 1610, "wloved");
    smallPrint(ctx, "Works with fewer than 100 hits are left out.", NIGHT);
    ctx.restore();
    return C.coral;
  }

  // the one-work summary, as a file-properties window; the name line shrinks so a long username is never cut
  function summary(ctx, st, o, k) {
    const writer = isWriter(st);
    ctx.save();
    ctx.fillStyle = NIGHT; ctx.font = `40px ${SCRIPT}`;
    ctx.fillText(writer ? (st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`), M, 276, W - 2 * M);
    K.sticker(ctx, M, 320, W - 2 * M, 1300, C.paper, 10);
    let y = 430; const L = M + 40, R = W - M - 40, kw = 300;
    const row = (key, v, color) => {
      if (!v) return; ctx.fillStyle = NIGHT; ctx.font = `800 32px ${DISP}`; ctx.fillText(key, L, y);
      ctx.fillStyle = color || C.violet; ctx.font = `400 36px ${DISP}`; const ny = K.text(ctx, v, L + kw, y, R - L - kw, 46, 3); y = Math.max(ny, y + 46) + 26;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "", NIGHT);
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(x => x.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(x => x.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(x => x.name).join(", "));
    y += 6; jelly(ctx, L, y - 22, R - L, 14, LILJ, { lw: 1.5 }); y += 64;
    const name = `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`; let ns = 64; ctx.font = `800 ${ns}px ${DISP}`;
    const tooWide = () => name.split(" ").some(w => ctx.measureText(w).width > R - L) || K.lines(ctx, name, R - L, 9).length > 2;
    while (tooWide() && ns > 30) { ns -= 2; ctx.font = `800 ${ns}px ${DISP}`; }
    ctx.fillStyle = NIGHT; y = K.text(ctx, name, L, y, R - L, Math.round(ns * 1.1), 2);
    ctx.fillStyle = C.hot; ctx.font = `34px ${SCRIPT}`; ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L, y + 6, R - L); y += 96;
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([key, v], i) => { const x = L + (i % 2) * ((R - L) / 2), yy = y + Math.floor(i / 2) * 120;
      orb(ctx, x + 12, yy - 10, 12, JELLY[[1, 0, 2, 3][i]]); ctx.fillStyle = NIGHT; ctx.font = `600 30px ${DISP}`; ctx.fillText(key + ":", x + 34, yy);
      let vs = 56; ctx.font = `800 ${vs}px ${DISP}`; while (ctx.measureText(v).width > (R - L) / 2 - 20 && vs > 34) { vs -= 2; ctx.font = `800 ${vs}px ${DISP}`; } ctx.fillText(v, x, yy + 60); });
    ctx.restore();
    return C.lilac;
  }

  F.addStyle("y2k", {
    label: "Y2K Chrome",
    files: [["Pacifico", "Pacifico-Regular.ttf"]],
    // ink and violet are night-sky screens; the light slots are pearl, baby blue, candy pink, lilac and silver
    c: { ink: "#160f3d", violet: "#2d1366", paper: "#fdf8ff", sun: "#cfe9ff", coral: "#ffcce6", mint: "#e2d6ff", lilac: "#e9ebf3", hot: "#c8167c" },
    font(size, weight, role) {
      // Pacifico only for the short fixed subtitles; bigger "serif" text is a fic title (user data), so it stays in Bricolage
      if (role === "serif") return size < 50 ? `${Math.round(size * 0.84)}px ${SCRIPT}` : `600 ${Math.round(size * 0.92)}px ${DISP}`;
      if (weight >= 700) return `800 ${size}px ${DISP}`;
      if (weight >= 600) return `600 ${size}px ${DISP}`;
      return `400 ${size}px ${DISP}`;
    },
    heading,
    frame(ctx, k) {
      ctx.save();
      desktop(ctx, k);
      const cov = k.id === "cover" || k.id === "wcover";
      if (cov) windowShell(ctx, k, 36, 1250, W - 72, 610, C.paper);
      else {
        windowShell(ctx, k, 36, 60, W - 72, H - 120, k.bg);
        // stickers on the window's edge, where card content never goes
        const r = K.rng("edge:" + k.id);
        butterfly(ctx, W - 40, 620 + r() * 700, 0.62, 0.3 + r() * 0.3, "#ffa8da", "#a3d9ff");
        jellyHeart(ctx, 38, 900 + r() * 600, 52, 46, [LILJ, BLUEJ, PINKJ][Math.floor(r() * 3)]);
        glint(ctx, 30, 300 + r() * 300, 18);
      }
      ctx.restore();
    },
    mark(ctx, x, y, s) { jellyHeart(ctx, x + s, y + s, s * 2, s * 1.8, PINKJ); },
    panel(ctx, x, y, w, h, fill, r, shadow) {
      // a little window: jelly title strip with three bubbles, chrome edge
      ctx.save();
      const d = dark(fill);
      ctx.save(); if (shadow) { ctx.shadowColor = "rgba(40,12,90,0.42)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; }
      rr(ctx, x, y, w, h, 24); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
      ctx.save(); rr(ctx, x, y, w, h, 24); ctx.clip();
      if (!d) { const g = ctx.createLinearGradient(x, y, x + w, y + h); stops(g, [[0, "rgba(255,255,255,0.5)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(200,180,255,0.18)"]]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }
      if (h >= 140) {
        const tg = ctx.createLinearGradient(x, 0, x + w, 0); stops(tg, [[0, "#ffb6e1"], [0.5, "#d6c4ff"], [1, "#a8dcff"]]); ctx.fillStyle = tg; ctx.fillRect(x, y, w, 40);
        const gl = ctx.createLinearGradient(0, y, 0, y + 40); stops(gl, [[0, "rgba(255,255,255,0.75)"], [0.5, "rgba(255,255,255,0.15)"], [0.52, "rgba(255,255,255,0)"]]); ctx.fillStyle = gl; ctx.fillRect(x, y, w, 40);
        hline(ctx, x, x + w, y + 40, "rgba(22,15,61,0.45)", 2);
        [BLUEJ, LILJ, PINKJ].forEach((c, i) => orb(ctx, x + w - 100 + i * 34, y + 20, 11, c));
        K.shape(ctx, "sparkle", x + 30, y + 20, 22, 0, "#ffffff");
      }
      ctx.restore();
      const eg = ctx.createLinearGradient(x, y, x + w, y + h); stops(eg, [[0, "#ffffff"], [0.3, "#aeb6dc"], [0.6, "#ffffff"], [1, "#c9b8ff"]]);
      rr(ctx, x, y, w, h, 24); ctx.lineWidth = 6; ctx.strokeStyle = eg; ctx.stroke();
      rr(ctx, x - 3.5, y - 3.5, w + 7, h + 7, 27); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(22,15,61,0.55)"; ctx.stroke();
      ctx.restore();
    },
    // ranked lists: a bubble with the place, the name, a jelly pill as long as the count, the count after it
    rank(ctx, list, y, fg, accent, o, k) {
      const items = list.slice(0, o.n), max = items[0] ? items[0].n : 1, d = fg === C.paper, x0 = M + 84, avail = W - M - x0;
      ctx.save();
      items.forEach((x, i) => {
        const c = JELLY[[0, 1, 2, 3, 4][i % 5]];
        orb(ctx, M + 30, y + 34, 32, c);
        ctx.fillStyle = NIGHT; ctx.textAlign = "center"; ctx.font = `800 36px ${DISP}`; ctx.fillText(String(i + 1), M + 30, y + 47); ctx.textAlign = "left";
        ctx.fillStyle = fg; ctx.font = `800 ${Math.round(o.size * 0.92)}px ${DISP}`;
        const ty = K.text(ctx, o.label(x), x0, y + 50, avail, Math.round(o.size * 1.06), 2);
        const cnt = `${K.fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`; ctx.font = `800 32px ${DISP}`; const cw = ctx.measureText(cnt).width;
        const bw = Math.max(64, (avail - cw - 24) * x.n / max);
        jelly(ctx, x0, ty - 12, bw, 36, c, { rim: d ? 0 : 0, line: d ? "rgba(255,255,255,0.55)" : "rgba(22,15,61,0.5)" });
        ctx.fillStyle = fg; ctx.fillText(cnt, x0 + bw + 18, ty + 18);
        y = ty + 92;
      });
      // a short list leaves room: fill it with stickers instead of blank window
      fillDecor(ctx, y, 1720, k ? k.id : "rank");
      ctx.restore();
      return y;
    },
    cards: { cover, numbers, wwords, months, ratings, tags, type, reread, longhaul, wreach, wtop, wloved, summary, wsummary: summary }
  });
  F.STYLES.y2k.cards.wcover = cover;
})();
