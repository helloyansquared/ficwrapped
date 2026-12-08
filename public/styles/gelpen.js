/* Gel Pen Diary: every card is a page from a black-paper diary, written in glitter gel pens in the owner's own voice
   ("I opened 214 fics"). A faint dot grid, titles lettered one letter at a time in rainbow gel colours, big numbers as
   outlined bubble letters coloured in with glitter ink, ranked lists with doodled bullets and glitter swipes, tags in
   doodled bubbles, months as scribbled-in bars, ratings as five doodled stars coloured in by count, rereads as tally
   marks, a "dear diary" entry for the reader type, doodles in the margins, washi tape holding the odd note.
   The glitter is one small tile made once and laid over the ink colour as a pattern.
   Generic stationery pastiche: no pen maker, tape brand, character or mascot. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2;
  const HAND = "Caveat, 'Bricolage Grotesque', system-ui, sans-serif", BUB = "Fredoka, 'Bricolage Grotesque', system-ui, sans-serif";
  const SYS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif';
  const LATIN = /^[\u0000-\u00ff\u0131\u0152\u0153\u02bb\u02bc\u02c6\u02da\u02dc\u0304\u0308\u2000-\u206f\u20ac\u2122\u2190-\u22ff\ufeff]*$/;
  const hf = (s, w) => `${w || 600} ${Math.round(s)}px ${HAND}`, bf = (s, w) => `${w || 600} ${Math.round(s)}px ${BUB}`;
  // user data in handwriting. A name outside Latin goes to the system font whole (as the site's guard would do), a size
  // smaller, so it sits level with Caveat, whose letters are small for their size
  const uf = (str, s, w) => LATIN.test(String(str)) ? hf(s, w) : `${(w || 600) >= 700 ? 500 : 400} ${Math.round(s * 0.74)}px ${SYS}`;
  // the black paper and the pens
  const PAPER = "#141417", PAPER2 = "#1a191f";
  const WHITE = "#f7f2ff", PINK = "#ff8ccb", MINT = "#74efc6", LILAC = "#c6a8ff", SKY = "#7fd0ff", GOLD = "#ffd35c", PEACH = "#ffae78", RED = "#ff7d95";
  const INKS = [PINK, MINT, LILAC, SKY, GOLD];
  const NOTE_INK = "#26192d", NOTE_RED = "#b0306e", NOTE_GREY = "#5b4b66", NOTES = ["#ffe1f0", "#dcf7ec", "#ebe2ff", "#fff0c4", "#dbeeff"];
  const RATE = { "General Audiences": MINT, "Teen And Up Audiences": GOLD, "Mature": PEACH, "Explicit": RED, "Not Rated": LILAC };
  const jit = (r, a) => (r() - 0.5) * 2 * a;
  // Lettering tilts snap to three angles: every new size and angle of a face costs the canvas a fresh set of glyphs the
  // first time it is drawn, and letters that share an angle share their glyphs.
  const tilt = (r, a, step) => { const q = step || 0.035; return Math.max(-1, Math.min(1, Math.round(jit(r, a) / q))) * q; };
  const hash = s => { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; };
  const shortF = f => (typeof FW !== "undefined" && FW.shortFandom) ? FW.shortFandom(f) : f;
  const isLight = col => typeof col === "string" && col[0] === "#" && col.length === 7 && K.contrast(col, "#000000") >= 9;
  const plural = (n, u, us) => K.plural(n, u, us);

  // ── glitter: one 128 px tile of specks (darker, lighter, holographic) and a few twinkles, laid over the ink colour ──
  let GT = null;
  function glitterTile() {
    if (GT) return GT;
    const S = 128, cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d"), r = K.rng("gelpen-glitter");
    const dot = (x, y, s) => { for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) { const a = x + ox, b = y + oy; if (a > -s && a < S && b > -s && b < S) g.fillRect(a, b, s, s); } };
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(30,10,40,${(0.16 + r() * 0.3).toFixed(2)})`; dot(r() * S, r() * S, 1 + r() * 2); }
    for (let i = 0; i < 460; i++) { g.fillStyle = `rgba(255,255,255,${(0.22 + r() * 0.6).toFixed(2)})`; dot(r() * S, r() * S, 1 + r() * 2.4); }
    const HOLO = ["255,226,130", "150,255,220", "255,170,220", "160,220,255", "215,190,255"];
    for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(${HOLO[i % 5]},0.9)`; dot(r() * S, r() * S, 1.4 + r() * 1.8); }
    g.strokeStyle = "rgba(255,255,255,0.95)"; g.fillStyle = "#ffffff"; g.lineWidth = 1.3; g.lineCap = "round";
    for (let i = 0; i < 10; i++) { const x = 8 + r() * (S - 16), y = 8 + r() * (S - 16), a = 2.5 + r() * 3.5; g.beginPath(); g.moveTo(x - a, y); g.lineTo(x + a, y); g.moveTo(x, y - a); g.lineTo(x, y + a); g.stroke(); g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
    return (GT = cv);
  }
  const glitter = ctx => ctx.createPattern(glitterTile(), "repeat");
  // colour the current path in with glitter ink / draw it as a glitter line
  function inkFill(ctx, col) { ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = glitter(ctx); ctx.fill(); }
  function inkStroke(ctx, col, lw) { ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = col; ctx.stroke(); ctx.strokeStyle = glitter(ctx); ctx.stroke(); }

  // ── hand-drawn paths ──
  // a smooth pen line through points (quadratic curves through the midpoints)
  function curve(ctx, pts, closed) {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (closed) {
      const m0 = mid(pts[n - 1], pts[0]); ctx.moveTo(m0[0], m0[1]);
      for (let i = 0; i < n; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % n]); ctx.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
      return;
    }
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) { const q = mid(pts[i], pts[i + 1]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }
  // a loop round an ellipse that runs on a little past where it started, as a pen does
  function ring(ctx, cx, cy, rx, ry, r, over) {
    const n = 18, a0 = -2.3 + jit(r, 0.4), span = TAU + (over == null ? 0.5 : over), pts = [];
    for (let i = 0; i <= n; i++) { const t = a0 + span * i / n, q = 1 + jit(r, 0.025) + 0.06 * i / n; pts.push([cx + Math.cos(t) * rx * q, cy + Math.sin(t) * ry * q]); }
    ctx.beginPath(); curve(ctx, pts, false);
  }
  // a wobbly rounded box drawn in one go, crossing over itself at the corner it started from
  function boxPath(ctx, x, y, w, h, rad, r, amp) {
    rad = Math.max(1, Math.min(rad, w / 2, h / 2)); amp = amp == null ? 2.5 : amp;
    const per = [];
    const seg = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 70)); for (let i = 0; i < n; i++) per.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
    const arc = (cx, cy, a0) => { for (let i = 0; i < 3; i++) { const a = a0 + i * Math.PI / 6; per.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); } };
    seg(x + rad, y, x + w - rad, y); arc(x + w - rad, y + rad, -Math.PI / 2);
    seg(x + w, y + rad, x + w, y + h - rad); arc(x + w - rad, y + h - rad, 0);
    seg(x + w - rad, y + h, x + rad, y + h); arc(x + rad, y + h - rad, Math.PI / 2);
    seg(x, y + h - rad, x, y + rad); arc(x + rad, y + rad, Math.PI);
    const pts = per.map(p => [p[0] + jit(r, amp), p[1] + jit(r, amp)]);
    pts.push([x + rad + Math.min(40, w * 0.2), y + jit(r, amp) + amp * 0.8]);
    ctx.beginPath(); curve(ctx, pts, false);
  }
  function starPath(ctx, cx, cy, R, rot, r, inner) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? R * (inner || 0.5) : R) * (1 + (r ? jit(r, 0.04) : 0)); const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath();
  }
  function heartPath(ctx, x, y, s) {
    const w = s / 2; ctx.beginPath(); ctx.moveTo(x, y + w * 0.85);
    ctx.bezierCurveTo(x - w * 0.35, y + w * 0.55, x - w, y + w * 0.15, x - w, y - w * 0.3);
    ctx.bezierCurveTo(x - w, y - w * 0.85, x - w * 0.35, y - w * 0.95, x, y - w * 0.45);
    ctx.bezierCurveTo(x + w * 0.35, y - w * 0.95, x + w, y - w * 0.85, x + w, y - w * 0.3);
    ctx.bezierCurveTo(x + w, y + w * 0.15, x + w * 0.35, y + w * 0.55, x, y + w * 0.85); ctx.closePath();
  }
  function sparklePath(ctx, x, y, s) { const a = s / 2, b = s * 0.1; ctx.beginPath(); ctx.moveTo(x, y - a); ctx.quadraticCurveTo(x + b, y - b, x + a, y); ctx.quadraticCurveTo(x + b, y + b, x, y + a); ctx.quadraticCurveTo(x - b, y + b, x - a, y); ctx.quadraticCurveTo(x - b, y - b, x, y - a); ctx.closePath(); }
  function pen(ctx, col, lw) { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; }
  // a small star coloured in with glitter ink and two dots beside it
  function glitterStar(ctx, x, y, R, col, r, c2) {
    starPath(ctx, x, y, R, jit(r, 0.3), r, 0.5); inkFill(ctx, col);
    ctx.fillStyle = c2 || WHITE; ctx.beginPath(); ctx.arc(x + R * 1.5, y + R * 0.9, Math.max(3, R * 0.17), 0, TAU); ctx.moveTo(x + R * 1.25 + R * 0.12, y - R * 1.2); ctx.arc(x + R * 1.25, y - R * 1.2, Math.max(2.5, R * 0.12), 0, TAU); ctx.fill();
  }

  // ── doodles: the things drawn in the margins and round the edges, in gel pen ──
  function doodle(ctx, kind, x, y, s, col, r, lw) {
    ctx.save(); pen(ctx, col, lw || Math.max(3, s * 0.085));
    const u = s / 2;
    if (kind === "star") { starPath(ctx, x, y + u * 0.08, u, jit(r, 0.25), r); ctx.stroke(); }
    else if (kind === "heart") { heartPath(ctx, x, y, s * 0.92); ctx.stroke(); }
    else if (kind === "sparkle") { sparklePath(ctx, x, y, s); ctx.fill(); }
    else if (kind === "swirl") { ctx.beginPath(); for (let i = 0; i <= 36; i++) { const t = i / 36 * TAU * 2.2, q = u * 0.95 * i / 36; const px = x + Math.cos(t) * q, py = y + Math.sin(t) * q; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    else if (kind === "sun") { ctx.beginPath(); ctx.arc(x, y, u * 0.42, 0, TAU); ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; ctx.moveTo(x + Math.cos(a) * u * 0.66, y + Math.sin(a) * u * 0.66); ctx.lineTo(x + Math.cos(a) * u, y + Math.sin(a) * u); } ctx.stroke(); }
    else if (kind === "smiley") { ctx.beginPath(); ctx.arc(x, y, u * 0.9, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x - u * 0.32, y - u * 0.2, u * 0.11, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + u * 0.32, y - u * 0.2, u * 0.11, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x, y + u * 0.02, u * 0.48, 0.45, Math.PI - 0.45); ctx.stroke(); }
    else if (kind === "flower") { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2, px = x + Math.cos(a) * u * 0.5, py = y + Math.sin(a) * u * 0.5; ctx.moveTo(px + Math.cos(a) * u * 0.45, py + Math.sin(a) * u * 0.45); ctx.ellipse(px, py, u * 0.45, u * 0.26, a, 0, TAU); } ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, u * 0.14, 0, TAU); ctx.fill(); }
    else if (kind === "moon") { ctx.beginPath(); ctx.arc(x, y, u * 0.85, Math.PI * 0.35, Math.PI * 1.65); ctx.quadraticCurveTo(x - u * 0.15, y, x + Math.cos(Math.PI * 0.35) * u * 0.85, y + Math.sin(Math.PI * 0.35) * u * 0.85); ctx.stroke(); }
    else if (kind === "bolt") { ctx.beginPath(); ctx.moveTo(x + u * 0.25, y - u); ctx.lineTo(x - u * 0.45, y + u * 0.1); ctx.lineTo(x + u * 0.05, y + u * 0.1); ctx.lineTo(x - u * 0.25, y + u); ctx.lineTo(x + u * 0.5, y - u * 0.2); ctx.lineTo(x, y - u * 0.2); ctx.closePath(); ctx.stroke(); }
    else if (kind === "dots") { [[-0.5, 0.3], [0.05, -0.35], [0.55, 0.25]].forEach(([a, b], i) => { ctx.beginPath(); ctx.arc(x + a * u, y + b * u, u * (0.16 + i * 0.03), 0, TAU); ctx.fill(); }); }
    else if (kind === "wave") { ctx.beginPath(); ctx.moveTo(x - u, y); for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(x - u + (i - 0.5) * u / 2, y + (i % 2 ? -u * 0.45 : u * 0.45), x - u + i * u / 2, y); ctx.stroke(); }
    ctx.restore();
  }
  // a curly arrow from a to b
  function arrow(ctx, x0, y0, x1, y1, col, bend, lw) {
    ctx.save(); pen(ctx, col, lw || 4.5);
    const mx = (x0 + x1) / 2 + (y1 - y0) * (bend || 0.3), my = (y0 + y1) / 2 - (x1 - x0) * (bend || 0.3);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1);
    const a = Math.atan2(y1 - my, x1 - mx); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - 0.5) * 26, y1 - Math.sin(a - 0.5) * 26); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a + 0.5) * 26, y1 - Math.sin(a + 0.5) * 26);
    ctx.stroke(); ctx.restore();
  }
  // little pictures for the list lines
  function icon(ctx, kind, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); pen(ctx, col, Math.max(3.5, s * 0.075));
    const u = s / 2;
    ctx.beginPath();
    if (kind === "pencil") { ctx.rotate(-0.75); ctx.rect(-u * 0.95, -u * 0.22, u * 1.35, u * 0.44); ctx.moveTo(u * 0.4, -u * 0.22); ctx.lineTo(u * 0.95, 0); ctx.lineTo(u * 0.4, u * 0.22); ctx.moveTo(-u * 0.62, -u * 0.22); ctx.lineTo(-u * 0.62, u * 0.22); ctx.stroke(); ctx.beginPath(); ctx.arc(u * 0.84, 0, u * 0.07, 0, TAU); ctx.fill(); }
    else if (kind === "book") { ctx.moveTo(0, -u * 0.48); ctx.quadraticCurveTo(-u * 0.5, -u * 0.72, -u, -u * 0.52); ctx.lineTo(-u, u * 0.56); ctx.quadraticCurveTo(-u * 0.5, u * 0.36, 0, u * 0.6); ctx.quadraticCurveTo(u * 0.5, u * 0.36, u, u * 0.56); ctx.lineTo(u, -u * 0.52); ctx.quadraticCurveTo(u * 0.5, -u * 0.72, 0, -u * 0.48); ctx.lineTo(0, u * 0.6); ctx.stroke(); }
    else if (kind === "clock") { ctx.arc(0, 0, u * 0.82, 0, TAU); ctx.moveTo(0, 0); ctx.lineTo(0, -u * 0.5); ctx.moveTo(0, 0); ctx.lineTo(u * 0.38, u * 0.14); ctx.stroke(); }
    else if (kind === "loop") { ctx.arc(0, 0, u * 0.72, -0.3, Math.PI * 1.6); ctx.stroke(); const a = Math.PI * 1.6, px = Math.cos(a) * u * 0.72, py = Math.sin(a) * u * 0.72; ctx.beginPath(); ctx.moveTo(px - u * 0.36, py - u * 0.05); ctx.lineTo(px, py); ctx.lineTo(px + u * 0.02, py + u * 0.38); ctx.stroke(); }
    else if (kind === "globe") { ctx.arc(0, 0, u * 0.82, 0, TAU); ctx.moveTo(u * 0.36, 0); ctx.ellipse(0, 0, u * 0.36, u * 0.82, 0, 0, TAU); ctx.moveTo(-u * 0.82, 0); ctx.lineTo(u * 0.82, 0); ctx.stroke(); }
    else if (kind === "pages") { ctx.rect(-u * 0.5, -u * 0.8, u * 1.15, u * 1.45); ctx.moveTo(-u * 0.72, -u * 0.55); ctx.lineTo(-u * 0.72, u * 0.85); ctx.lineTo(u * 0.4, u * 0.85); ctx.moveTo(-u * 0.25, -u * 0.4); ctx.lineTo(u * 0.4, -u * 0.4); ctx.moveTo(-u * 0.25, -u * 0.08); ctx.lineTo(u * 0.4, -u * 0.08); ctx.moveTo(-u * 0.25, u * 0.24); ctx.lineTo(u * 0.2, u * 0.24); ctx.stroke(); }
    else if (kind === "ruler") { ctx.rotate(-0.6); ctx.rect(-u, -u * 0.28, 2 * u, u * 0.56); for (let i = 1; i < 8; i++) { const tx = -u + i * u / 4; ctx.moveTo(tx, -u * 0.28); ctx.lineTo(tx, -u * (i % 2 ? 0.05 : -0.08)); } ctx.stroke(); }
    else if (kind === "eye") { ctx.moveTo(-u, 0); ctx.quadraticCurveTo(0, -u * 0.95, u, 0); ctx.quadraticCurveTo(0, u * 0.95, -u, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, u * 0.26, 0, TAU); ctx.fill(); }
    else if (kind === "heart") { heartPath(ctx, 0, 0, s * 0.86); ctx.stroke(); }
    else if (kind === "quote") { [-0.32, 0.32].forEach(dx => { ctx.beginPath(); ctx.arc(dx * u, -u * 0.12, u * 0.24, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(dx * u + u * 0.2, -u * 0.05); ctx.quadraticCurveTo(dx * u + u * 0.18, u * 0.45, dx * u - u * 0.18, u * 0.62); ctx.stroke(); }); }
    else if (kind === "bookmark") { ctx.moveTo(-u * 0.5, -u * 0.85); ctx.lineTo(u * 0.5, -u * 0.85); ctx.lineTo(u * 0.5, u * 0.85); ctx.lineTo(0, u * 0.42); ctx.lineTo(-u * 0.5, u * 0.85); ctx.closePath(); ctx.stroke(); }
    else if (kind === "bell") { ctx.moveTo(-u * 0.75, u * 0.5); ctx.quadraticCurveTo(-u * 0.55, u * 0.35, -u * 0.55, -u * 0.1); ctx.quadraticCurveTo(-u * 0.55, -u * 0.72, 0, -u * 0.72); ctx.quadraticCurveTo(u * 0.55, -u * 0.72, u * 0.55, -u * 0.1); ctx.quadraticCurveTo(u * 0.55, u * 0.35, u * 0.75, u * 0.5); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, u * 0.72, u * 0.14, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  // ── washi tape and pale notes ──
  function washi(ctx, cx, cy, w, h, rot, col, kind, r) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    const ends = [];
    for (let i = 0; i <= 6; i++) ends.push([(i % 2 ? -5 : 0) + jit(r, 1.5), -h / 2 + h * i / 6]);
    const path = () => { ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ends.forEach(([dx, yy]) => ctx.lineTo(w / 2 + dx, yy)); ctx.lineTo(-w / 2, h / 2); for (let i = ends.length - 1; i >= 0; i--) ctx.lineTo(-w / 2 - ends[i][0], ends[i][1]); ctx.closePath(); };
    path(); ctx.globalAlpha = 0.92; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.strokeStyle = "rgba(255,255,255,0.5)";
    if (kind === "dots") { ctx.beginPath(); for (let yy = -h / 2 + 9, row = 0; yy < h / 2; yy += 15, row++) for (let xx = -w / 2 + (row % 2 ? 15 : 7); xx < w / 2; xx += 16) { ctx.moveTo(xx + 3.4, yy); ctx.arc(xx, yy, 3.4, 0, TAU); } ctx.fill(); }
    else if (kind === "stripes") { ctx.lineWidth = 7; ctx.beginPath(); for (let xx = -w / 2 - h; xx < w / 2 + h; xx += 19) { ctx.moveTo(xx, h / 2); ctx.lineTo(xx + h, -h / 2); } ctx.stroke(); }
    else { ctx.lineWidth = 3; ctx.beginPath(); for (let xx = -w / 2 + 8; xx < w / 2; xx += 13) { ctx.moveTo(xx, -h / 2); ctx.lineTo(xx, h / 2); } for (let yy = -h / 2 + 7; yy < h / 2; yy += 13) { ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); } ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(-w / 2 - 10, -h / 2, w + 20, h * 0.32);
    ctx.restore(); ctx.restore();
  }
  // a pale note taped in with one strip of washi across the top; draw(w, h) writes on it in note coordinates
  function note(ctx, x, y, w, h, rot, ci, r, draw) {
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
    const fold = 46;
    // its shadow on the page, a few px down, no blur
    ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(w + 8, 10); ctx.lineTo(w + 8, h - fold + 10); ctx.lineTo(w - fold + 8, h + 10); ctx.lineTo(8, h + 10); ctx.closePath(); ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h - fold); ctx.lineTo(w - fold, h); ctx.lineTo(0, h); ctx.closePath();
    ctx.fillStyle = NOTES[ci % 5]; ctx.fill();
    // a faint dot grid on the note
    ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(60,30,70,0.16)"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.setLineDash([0.5, 31.5]); ctx.beginPath();
    for (let yy = 24; yy < h; yy += 32) { ctx.moveTo(23.75, yy); ctx.lineTo(23.75 + 32 * Math.ceil(w / 32), yy); } ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    // the folded-up corner
    ctx.beginPath(); ctx.moveTo(w, h - fold); ctx.lineTo(w - fold, h); ctx.lineTo(w - fold + 6, h - fold + 6); ctx.closePath(); ctx.fillStyle = K.mix(NOTES[ci % 5], "#5a3a66", 0.22); ctx.fill();
    draw(w, h);
    ctx.restore();
    washi(ctx, x + w / 2 + jit(r, 40), y + 4, Math.min(300, w * 0.4), 56, rot + jit(r, 0.05), [PINK, MINT, LILAC, SKY, GOLD][(ci + 2) % 5], ["dots", "stripes", "grid"][ci % 3], r);
  }

  // ── big numbers: bubble letters outlined in white gel with a hairline of paper between, coloured in with glitter ink,
  //    each letter tipped a little. Numbers and fixed words only, never user data (it is drawn letter by letter). ──
  // Text width grows in step with font size, and every measure of a new string at a new size costs a shaping pass,
  // so fitting measures once and scales instead of trying size after size, and the letter-by-letter lettering takes its
  // letter widths from a cache at 100 px (filled only once the two faces have loaded, so fallback metrics never stick).
  const LW = { h: new Map(), b: new Map(), ok: false };
  // true once a loaded Caveat face and a loaded Fredoka face are both in the page (fonts.check() would also say true
  // while neither is registered yet, and then fallback widths would stick)
  function facesLoaded() {
    if (typeof document === "undefined" || !document.fonts || !document.fonts.forEach) return false;
    let h = false, b = false;
    document.fonts.forEach(f => { if (f.status !== "loaded") return; const fam = String(f.family).replace(/["']/g, ""); if (fam === "Caveat") h = true; else if (fam === "Fredoka") b = true; });
    return h && b;
  }
  function letterW(ctx, ch, face) {
    const m = LW[face]; let w = m.get(ch);
    if (w != null) return w;
    if (!LW.ok) LW.ok = facesLoaded();
    const keep = ctx.font; ctx.font = face === "h" ? hf(100, 700) : bf(100, 700); w = ctx.measureText(ch).width; ctx.font = keep;
    if (LW.ok) m.set(ch, w);
    return w;
  }
  function bubbleWidth(ctx, str, size) { const chars = [...String(str)]; return chars.reduce((a, ch) => a + letterW(ctx, ch, "b"), 0) * size / 100 + size * 0.035 * (chars.length - 1); }
  function bubble(ctx, str, x, y, size, o) {
    o = o || {};
    const r = o.r || K.rng("bub" + str), cols = o.cols || [o.col || PINK], chars = [...String(str)];
    let ws = chars.map(ch => letterW(ctx, ch, "b") * size / 100), tr = size * 0.035, total = ws.reduce((a, b) => a + b, 0) + tr * (chars.length - 1);
    if (o.maxW && total > o.maxW) { let s2 = Math.max(o.min || 36, Math.floor(size * o.maxW / total)); if (s2 < 256) s2 = Math.max(o.min || 36, s2 - s2 % 8); const q = s2 / size; size = s2; ws = ws.map(w => w * q); tr *= q; total *= q; }
    const asc = size * 0.7, left = o.align === "center" ? x - total / 2 : o.align === "right" ? x - total : x;
    let cx = left;
    const L = chars.map((ch, i) => { const g = { ch, x: cx + ws[i] / 2, w: ws[i], rot: o.still ? 0 : tilt(r, 0.055), dy: o.still ? 0 : jit(r, size * 0.028), col: cols[i % cols.length] }; cx += ws[i] + tr; return g; });
    const gap = Math.max(2, size * 0.02), line = Math.max(2.5, size * 0.016);
    const each = fn => L.forEach(g => { if (!g.ch.trim()) return; ctx.save(); ctx.translate(g.x, y + g.dy); ctx.rotate(g.rot); fn(g); ctx.restore(); });
    // the white gel outline, then a hairline of black paper cut between it and the letter, then the glitter ink
    ctx.save(); ctx.font = bf(size, 700); ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
    each(g => { ctx.strokeStyle = o.line || WHITE; ctx.lineWidth = 2 * (gap + line); ctx.strokeText(g.ch, 0, 0); });
    ctx.globalCompositeOperation = "destination-out";
    each(g => { ctx.strokeStyle = "#000"; ctx.lineWidth = 2 * gap; ctx.strokeText(g.ch, 0, 0); });
    ctx.globalCompositeOperation = "source-over";
    const pat = glitter(ctx);
    each(g => { const gr = ctx.createLinearGradient(0, -asc, 0, 0); gr.addColorStop(0, K.mix(g.col, "#ffffff", 0.3)); gr.addColorStop(1, g.col); ctx.fillStyle = gr; ctx.fillText(g.ch, 0, 0); ctx.fillStyle = pat; ctx.fillText(g.ch, 0, 0); });
    // the shine every bubble letter gets, kept on the ink
    ctx.globalCompositeOperation = "source-atop"; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.lineCap = "round";
    each(g => { if (!/[0-9A-Za-z%]/.test(g.ch)) return; const sx = -g.w * 0.24, sy = -asc * 0.76; ctx.lineWidth = Math.max(3, size * 0.028); ctx.beginPath(); ctx.moveTo(sx, sy + size * 0.1); ctx.quadraticCurveTo(sx, sy, sx + size * 0.08, sy - size * 0.02); ctx.stroke(); ctx.beginPath(); ctx.arc(sx + size * 0.14, sy - size * 0.035, Math.max(1.5, size * 0.015), 0, TAU); ctx.fill(); });
    ctx.restore();
    return { w: total, size, left };
  }

  // ── hand lettering: a line of Caveat, each letter in the next gel colour, bouncing a little (fixed text only) ──
  function rainbowLine(ctx, str, x, y, s, r, c0, align) {
    ctx.save(); ctx.font = hf(s, 700); ctx.textAlign = "center";
    const chars = [...str], ws = chars.map(ch => letterW(ctx, ch, "h") * s / 100), total = ws.reduce((a, b) => a + b, 0);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x, ci = c0 || 0;
    chars.forEach((ch, i) => {
      if (ch.trim()) { ctx.save(); ctx.translate(cx + ws[i] / 2, y + jit(r, s * 0.022)); ctx.rotate(tilt(r, 0.055)); ctx.fillStyle = INKS[ci++ % INKS.length]; ctx.fillText(ch, 0, 0); ctx.restore(); }
      cx += ws[i];
    });
    ctx.restore();
    return total;
  }
  // a card title: one line if it fits big enough, else two balanced lines; a glitter star after the last line
  function heading(ctx, str, y, k, one) {
    const r = K.rng("gp-h" + str), maxW = W - 2 * M, c0 = hash(str) % 5;
    const cw = [...str].map(ch => letterW(ctx, ch, "h") * 1.04), sum = (a, b) => cw.slice(a, b).reduce((p, q) => p + q, 0), w104 = sum(0, cw.length);
    let s = 104;
    if (one || w104 * 86 / 104 <= maxW) {
      if (w104 > maxW) s = Math.max(54, Math.floor(104 * maxW / w104 * 0.99 / 4) * 4);
      const w = rainbowLine(ctx, str, M, y, s, r, c0);
      flourish(ctx, M + w, y - s * 0.32, r, c0);
      return y + Math.round(s * 0.95);
    }
    const chars = [...str]; let best = null;
    chars.forEach((ch, j) => { if (ch !== " ") return; const mw = Math.max(sum(0, j), sum(j + 1, chars.length)); if (!best || mw < best.mw) best = { a: chars.slice(0, j).join(""), b: chars.slice(j + 1).join(""), mw }; });
    s = Math.max(54, Math.min(104, Math.floor(104 * maxW / best.mw * 0.99 / 4) * 4));
    const lh = Math.round(s * 0.96);
    rainbowLine(ctx, best.a, M, y, s, r, c0); const w2 = rainbowLine(ctx, best.b, M, y + lh, s, r, c0 + 2);
    flourish(ctx, M + w2, y + lh - s * 0.32, r, c0);
    return y + 2 * lh;
  }
  function flourish(ctx, x, y, r, c0) {
    if (x + 60 > W - M + 30) return;
    glitterStar(ctx, x + 34, y, 19, GOLD, r, INKS[(c0 + 1) % 5]);
  }

  // ── text helpers ──
  // word widths at 100 px, measured once; wrapAt says how many lines they take at size s within maxW (2% to spare for
  // kerning), and whether one word alone is too wide
  function wordsAt100(ctx, str, mk) { ctx.font = mk(100); const words = String(str).split(/\s+/); return { words, ws: words.map(w => ctx.measureText(w).width), sp: ctx.measureText(" ").width }; }
  function wrapAt(m, s, maxW) { const k = s / 100 * 1.02; let n = 1, cur = 0, ok = true; m.ws.forEach(w => { const ww = w * k; if (ww > maxW) ok = false; if (cur && cur + m.sp * k + ww > maxW) { n++; cur = ww; } else cur = cur ? cur + m.sp * k + ww : ww; }); return { n, ok }; }
  function fitFont(ctx, str, maxW, size, min, mk, wt) { ctx.font = mk(size, wt); const w = ctx.measureText(str).width; if (w <= maxW) return size; const s = Math.max(min, Math.floor(size * maxW / w * 0.99 / 4) * 4); ctx.font = mk(s, wt); return s; }
  // K.lines measures every growing prefix of a paragraph; measuring each word once gives the same breaks (nothing kerns
  // across a space) for far less work. The rare cases, a word wider than the line or too many lines, still go to K.lines.
  function wrapText(ctx, str, maxW, maxLines) {
    const words = String(str).split(/\s+/), sp = ctx.measureText(" ").width, out = []; let cur = "", cw = 0;
    for (const w of words) {
      const ww = ctx.measureText(w).width; if (ww > maxW) return K.lines(ctx, str, maxW, maxLines);
      if (cur && cw + sp + ww > maxW - 1) { out.push(cur); cur = w; cw = ww; } else { cw = cur ? cw + sp + ww : ww; cur = cur ? cur + " " + w : w; }
    }
    if (cur) out.push(cur);
    return out.length > maxLines ? K.lines(ctx, str, maxW, maxLines) : out;
  }
  function para(ctx, str, x, y, maxW, lh, maxLines) { const ls = wrapText(ctx, str, maxW, maxLines || 99); ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return y + ls.length * lh; }
  function footnote(ctx, str, y, w) { ctx.save(); ctx.fillStyle = WHITE; ctx.globalAlpha = 0.8; ctx.font = hf(40, 600); para(ctx, str, M, y || 1652, w || W - 2 * M, 43, 3); ctx.restore(); }
  const outage = st => String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month I last opened them.") : K.lx("AO3 only remembers the last time I opened each fic, so rereads count in the month I last visited.");

  // ── the page: dot grid, progress, headline, margins, address ──
  function dotGrid(ctx, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.setLineDash([0.5, 39.5]); ctx.beginPath();
    for (let y = 20; y < H; y += 40) { ctx.moveTo(19.75, y); ctx.lineTo(19.75 + 1080, y); }
    ctx.stroke(); ctx.restore();
  }
  // progress, like a habit tracker: the cards so far coloured in, this one a glitter star, the rest still to fill
  function tracker(ctx, k, light) {
    const n = Math.max(1, k.total), step = Math.min(60, (W - 2 * M) / n), x0 = W / 2 - step * (n - 1) / 2, y = 68, r = K.rng("gp-track");
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step, col = INKS[i % INKS.length];
      if (i < k.idx) { ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); inkFill(ctx, col); }
      else if (i === k.idx) { starPath(ctx, x, y + 2, 22, 0, r); inkFill(ctx, col); ctx.strokeStyle = WHITE; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke(); }
      else { ring(ctx, x, y, 12, 12, r, 0.35); ctx.strokeStyle = light ? "rgba(38,25,45,0.45)" : "rgba(247,242,255,0.4)"; ctx.lineWidth = 3; ctx.stroke(); }
    }
  }
  // doodles in both margins, below the title
  function margins(ctx, k) {
    const r = K.rng("gp-m:" + k.id), kinds = ["star", "heart", "swirl", "sun", "smiley", "flower", "moon", "bolt", "dots", "wave"];
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    let q = 0;
    [0, 1].forEach(side => [[480, 720], [880, 1160], [1340, 1600]].forEach(([a, b], i) => {
      if ((side + i) % 3 === 2 && r() < 0.5) return;
      const kind = kinds[q % kinds.length], col = INKS[(q + side * 2) % 5]; q++;
      doodle(ctx, kind, side ? W - 46 + jit(r, 5) : 46 + jit(r, 5), a + r() * (b - a), 38 + r() * 8, col, r, 3.5);
    }));
  }
  function headline(ctx, k, light) {
    ctx.save(); ctx.fillStyle = light ? NOTE_INK : LILAC; ctx.textAlign = "center";
    fitFont(ctx, k.head, W - 2 * M, 46, 26, (s, w) => uf(k.head, s, w), 600); ctx.fillText(k.head, W / 2, 152, W - 2 * M); ctx.restore();
  }
  function footer(ctx, k, light) {
    ctx.save(); ctx.textAlign = "center";
    if (!k.opts.clean) {
      const str = "ficwrapped.yansquared.com"; ctx.font = hf(54, 700); const tw = ctx.measureText(str).width;
      ctx.fillStyle = light ? NOTE_INK : WHITE; ctx.fillText(str, W / 2, 1866);
      heartPath(ctx, W / 2 - tw / 2 - 36, 1848, 26); ctx.fillStyle = PINK; ctx.fill();
      heartPath(ctx, W / 2 + tw / 2 + 36, 1848, 26); ctx.fillStyle = MINT; ctx.fill();
    } else { ctx.globalAlpha = 0.6; ctx.fillStyle = light ? NOTE_INK : WHITE; ctx.font = hf(40, 600); ctx.fillText("FicWrapped", W / 2, 1866); }
    ctx.restore();
  }
  function frame(ctx, k) {
    const light = isLight(k.bg);
    ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 160, W / 2, H * 0.5, 1250);
    // darkening only, both stops the same colour: a white-to-black ramp would mix to a gray haze mid-page
    g.addColorStop(0, light ? "rgba(60,30,60,0)" : "rgba(0,0,0,0)"); g.addColorStop(1, light ? "rgba(60,30,60,0.12)" : "rgba(0,0,0,0.3)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    dotGrid(ctx, light ? "rgba(40,20,50,0.2)" : "rgba(247,242,255,0.11)");
    margins(ctx, k); tracker(ctx, k, light); headline(ctx, k, light); footer(ctx, k, light);
  }

  // ── ranked lists: a hand-written list, each line with a doodled bullet coloured in with glitter (a dot, a paper boat for
  //    ships, a star for characters) and the rank small inside it, then a glitter swipe as long as the count ──
  function marker(ctx, kind, x, y, s, col, num, fs, r) {
    ctx.save();
    if (kind === "boat") {
      const u = s / 2; ctx.beginPath(); ctx.moveTo(-u * 1.05 + x, y + u * 0.05); ctx.lineTo(u * 1.05 + x, y + u * 0.05); ctx.lineTo(u * 0.68 + x, y + u * 0.62); ctx.lineTo(-u * 0.68 + x, y + u * 0.62); ctx.closePath();
      ctx.moveTo(x - u * 0.12, y + u * 0.05); ctx.lineTo(x - u * 0.12, y - u * 0.95); ctx.lineTo(x + u * 0.72, y + u * 0.05); ctx.closePath();
      inkFill(ctx, col); ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke();
      ctx.fillStyle = NOTE_INK; ctx.font = bf(fs, 700); ctx.textAlign = "center"; ctx.fillText(String(num), x, y + u * 0.5);
    } else {
      if (kind === "star") starPath(ctx, x, y + s * 0.04, s * 0.6, 0, r, 0.56); else { ctx.beginPath(); ctx.arc(x, y, s * 0.46, 0, TAU); }
      inkFill(ctx, col);
      if (kind === "star") { starPath(ctx, x + 2, y + s * 0.04, s * 0.62, jit(r, 0.04), r, 0.56); } else ring(ctx, x, y, s * 0.5, s * 0.5, r, 0.4);
      ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke();
      ctx.fillStyle = NOTE_INK; ctx.font = bf(fs, 700); ctx.textAlign = "center"; ctx.fillText(String(num), x, y + fs * 0.36);
    }
    ctx.restore();
  }
  function swipe(ctx, x, y, w, h, col, r) {
    const n = Math.max(2, Math.round(w / 70)); ctx.beginPath(); ctx.moveTo(x, y + jit(r, 1.5));
    for (let i = 1; i <= n; i++) ctx.lineTo(x + w * i / n, y + jit(r, 2.2));
    inkStroke(ctx, col, h);
  }
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n || 5); if (!items.length) return y;
    const id = k ? k.id : "", kind = /ship/.test(id) ? "boat" : /char/.test(id) ? "star" : "dot", r = K.rng("gp-rank:" + id);
    const n = items.length, max = Math.max(1, items[0].n), bottom = 1700, nx = M + 124, nw = W - M - nx, c0 = kind === "boat" ? 0 : kind === "star" ? 3 : 2;
    const count = it => `${K.fmt(it.n)} ${it.n === 1 ? o.unit : o.unit + "s"}`;
    const ms = items.map(it => { const lb = String(o.label(it)); return Object.assign(wordsAt100(ctx, lb, z => uf(lb, z, 700)), { lb }); });
    const layout = ns => {
      const lh = Math.round(ns * 0.98), cs = Math.max(38, Math.round(ns * 0.5)), gap = Math.round(ns * 0.5);
      const rows = ms.map(m => { const q = wrapAt(m, ns, nw), nl = Math.min(2, q.n); return { lb: m.lb, nl, h: nl * lh + 26 + cs, clean: (q.n <= 2 && q.ok) || m.lb.length > 48 }; });
      return { ns, lh, cs, gap, rows, tot: rows.reduce((a, q) => a + q.h, 0) + gap * (n - 1), clean: rows.every(q => q.clean) };
    };
    let L;
    for (let ns = [0, 132, 120, 112, 104, 96][n] || 96; ; ns -= 4) { L = layout(ns); if ((y + L.tot <= bottom && (L.clean || ns <= 60)) || ns <= 44) break; }
    // what is left over goes into the gaps (up to most of a line each), the rest above the list
    let spare = Math.max(0, bottom - y - L.tot); const extra = n > 1 ? Math.min(spare / (n - 1), L.ns * 0.8) : 0; spare -= extra * (n - 1);
    let yy = y + spare * (n <= 2 ? 0.35 : 0.22);
    items.forEach((it, i) => {
      const R = L.rows[i], col = INKS[(i + c0) % 5], base = yy + L.ns * 0.74, ms = Math.max(72, Math.min(104, L.ns * 0.95));
      marker(ctx, kind, M + 48, base - L.ns * 0.26, ms, col, i + 1, Math.min(Math.round(ms * 0.34), L.cs - 8), r);
      ctx.fillStyle = WHITE; ctx.font = uf(R.lb, L.ns, 700); const ls = wrapText(ctx, R.lb, nw, 2); ls.forEach((l, j) => ctx.fillText(l, nx, base + j * L.lh, nw));
      const by = base + (ls.length - 1) * L.lh + 26 + L.cs * 0.4, bw = Math.max(30, (nw - 250) * it.n / max);
      swipe(ctx, nx + 4, by, bw, Math.round(L.cs * 0.55), col, r);
      ctx.fillStyle = col; ctx.font = bf(L.cs, 600); ctx.fillText(count(it), nx + bw + 30, by + L.cs * 0.34, nw - bw - 30);
      yy += R.h + L.gap + extra;
    });
    // a short list leaves room: a little row of doodles under it
    if (n <= 2 && bottom - yy > 200) {
      const cy = yy + Math.min(160, (bottom - yy) / 2);
      glitterStar(ctx, W / 2 - 120, cy, 22, GOLD, r, PINK);
      doodle(ctx, kind === "boat" ? "wave" : kind === "star" ? "star" : "heart", W / 2, cy, 64, INKS[(c0 + 1) % 5], r, 5);
      glitterStar(ctx, W / 2 + 96, cy, 22, MINT, r, LILAC);
    }
    return yy;
  }

  // ── cards ──
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", r = K.rng("gp-cover"), cx = W / 2;
    const nm = o.user ? `${o.user}'s` : "My"; // the diary speaks in the first person, so no "Your" here
    ctx.save(); ctx.translate(cx, 322); ctx.rotate(-0.035); ctx.textAlign = "center"; ctx.fillStyle = WHITE;
    fitFont(ctx, nm, W - 2 * M - 60, 100, 40, (s, w) => uf(nm, s, w), 700); ctx.fillText(nm, 0, 0, W - 2 * M - 60); ctx.restore();
    // doodles round the year
    doodle(ctx, "sun", 900, 430, 84, GOLD, r, 5); doodle(ctx, "sparkle", 172, 446, 50, MINT, r); doodle(ctx, "dots", 236, 494, 34, PINK, r);
    const yr = st.year === "all" ? "Ever" : String(st.year);
    bubble(ctx, yr, cx, 810, 400, { align: "center", maxW: W - 2 * M - 20, cols: [PINK, MINT, LILAC, GOLD], r });
    const sub = writer ? "on AO3, written." : "on AO3, wrapped.";
    ctx.save(); ctx.translate(cx + 16, 955); ctx.rotate(-0.035); ctx.textAlign = "center"; ctx.fillStyle = MINT; ctx.font = hf(108, 700); const sw = ctx.measureText(sub).width; ctx.fillText(sub, 0, 0);
    ctx.beginPath(); ctx.moveTo(-sw / 2 + 14, 36); ctx.bezierCurveTo(-sw / 6, 54, sw / 6, 18, sw / 2 + 10, 30); inkStroke(ctx, GOLD, 12); ctx.restore();
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${plural(st.works, "fic")}, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.font = hf(62, 600); const ls = wrapText(ctx, line, W - 2 * M - 130, 3), bx = M + 6, bw = W - 2 * M - 12, by = 1090, bh = 88 + ls.length * 70;
    pen(ctx, LILAC, 5); boxPath(ctx, bx, by, bw, bh, 30, r, 3); ctx.stroke(); ctx.lineWidth = 2.5; boxPath(ctx, bx + 13, by + 13, bw - 26, bh - 26, 22, r, 3); ctx.stroke();
    ctx.fillStyle = WHITE; ctx.textAlign = "center"; ls.forEach((l, i) => ctx.fillText(l, cx, by + 90 + i * 70, bw - 90)); ctx.textAlign = "left";
    // the pens it was written with, lying across the bottom of the page
    gelPen(ctx, 150, 1690, 600, -0.3, LILAC, r); gelPen(ctx, 300, 1745, 600, -0.2, MINT, r); gelPen(ctx, 470, 1776, 560, -0.1, PINK, r);
    doodle(ctx, "heart", 880, 1420, 54, PINK, r, 5); glitterStar(ctx, 930, 1525, 24, GOLD, r, SKY); doodle(ctx, "swirl", 806, 1540, 58, SKY, r, 4.5);
    return C.violet;
  }
  // a gel pen lying on the page, tip at x, y, the pen running off along angle rot
  function gelPen(ctx, x, y, len, rot, col, r) {
    const w = 40, cap0 = len - 150;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = "round";
    // its shadow on the page
    ctx.beginPath(); ctx.roundRect(10, -w / 2 + 12, len - 6, w, 14); ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fill();
    // the ink refill, glitter, seen through the clear barrel
    ctx.beginPath(); ctx.roundRect(30, -6, cap0 - 20, 12, 6); inkFill(ctx, col);
    // clear barrel
    ctx.beginPath(); ctx.roundRect(112, -w / 2, cap0 - 104, w, 8); ctx.fillStyle = "rgba(255,255,255,0.09)"; ctx.fill(); ctx.strokeStyle = "rgba(247,242,255,0.6)"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(124, -w / 2 + 7); ctx.lineTo(cap0 - 14, -w / 2 + 7); ctx.stroke();
    // grip
    ctx.beginPath(); ctx.roundRect(34, -w / 2 + 3, 82, w - 6, 9); ctx.fillStyle = K.mix(col, "#141417", 0.35); ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = K.mix(col, "#141417", 0.6); ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 7; i++) { const gx = 44 + i * 11; ctx.moveTo(gx, -w / 2 + 7); ctx.lineTo(gx, w / 2 - 7); } ctx.stroke();
    // metal tip and ball
    const tg = ctx.createLinearGradient(0, -10, 0, 10); tg.addColorStop(0, "#f1f1f6"); tg.addColorStop(1, "#8d8d9c");
    ctx.beginPath(); ctx.moveTo(34, -12); ctx.lineTo(34, 12); ctx.lineTo(4, 3); ctx.lineTo(4, -3); ctx.closePath(); ctx.fillStyle = tg; ctx.fill();
    ctx.beginPath(); ctx.arc(3, 0, 3, 0, TAU); ctx.fillStyle = "#e6e6ee"; ctx.fill();
    // the cap, posted on the end, with its clip
    ctx.beginPath(); ctx.roundRect(cap0, -w / 2 - 3, 150, w + 6, [6, 16, 16, 6]); ctx.fillStyle = col; ctx.fill();
    const cg = ctx.createLinearGradient(0, -w / 2, 0, w / 2); cg.addColorStop(0, "rgba(255,255,255,0.45)"); cg.addColorStop(0.45, "rgba(255,255,255,0)"); cg.addColorStop(1, "rgba(0,0,0,0.25)"); ctx.fillStyle = cg; ctx.fill();
    ctx.beginPath(); ctx.roundRect(cap0 + 26, -w / 2 - 12, 112, 12, 6); ctx.fillStyle = "rgba(247,242,255,0.92)"; ctx.fill();
    ctx.restore();
  }

  // the numbers: a big glitter number, then a doodled list
  function bigStat(ctx, st, k, lead, big, unit, rows, foot) {
    const r = K.rng("gp-big:" + k.id), maxW = W - 2 * M;
    rainbowLine(ctx, lead, M, 340, 112, r, k.id === "numbers" ? 0 : 3);
    const size = Math.min(430, Math.floor(100 * (maxW - 10) / bubbleWidth(ctx, big, 100))), by = 414 + size * 0.72;
    const nb = bubble(ctx, big, M - 4, by, size, { maxW, col: k.id === "numbers" ? PINK : SKY, r });
    const uy = by + 112;
    ctx.save(); ctx.translate(M + 6, uy); ctx.rotate(-0.025); ctx.fillStyle = MINT; ctx.font = hf(90, 700); const uw = ctx.measureText(unit).width; ctx.fillText(unit, 0, 0, maxW - 20); ctx.restore();
    // a curly arrow from the word up to the number when the number reaches past it, else a star beside the number
    if (uw < 560 && M + nb.w - 40 >= M + uw + 84) arrow(ctx, M + uw + 44, uy - 26, Math.min(M + uw + 124, M + nb.w - 40), by + 26, GOLD, -0.35, 5);
    else glitterStar(ctx, M + nb.w + 50, by - nb.size * 0.5, 26, GOLD, r, PINK);
    const y0 = uy + 176, step = Math.max(150, Math.min(205, (1548 - y0) / 3));
    rows.forEach(([v, lb, ic], i) => {
      const y = y0 + i * step, col = [MINT, LILAC, SKY, GOLD][i];
      icon(ctx, ic, M + 36, y - 28, 66, col);
      ctx.fillStyle = col; fitFont(ctx, v, 400, 84, 50, bf, 700); ctx.fillText(v, M + 104, y);
      const vw = ctx.measureText(v).width, lx = M + 104 + vw + 24;
      ctx.fillStyle = WHITE; fitFont(ctx, lb, W - M - lx, 62, 44, hf, 600); ctx.fillText(lb, lx, y - 2, W - M - lx);
      ctx.save(); ctx.strokeStyle = K.mix(col, PAPER, 0.45); ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.setLineDash([2, 14]); ctx.beginPath(); ctx.moveTo(M + 104, y + 40); ctx.lineTo(W - M, y + 40); ctx.stroke(); ctx.restore();
    });
    footnote(ctx, foot, 1652);
    return C.ink;
  }
  function numbers(ctx, st, o, k) {
    return bigStat(ctx, st, k, K.lx("I opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[K.fmt(st.words), "words, give or take", "pencil"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth", "book"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading", "clock"], [K.fmt(st.visits), K.lx("visits in total"), "loop"]],
      K.lx("Words count every fic I opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    return bigStat(ctx, st, k, "I wrote", K.fmt(st.words), all ? "words on AO3" : `words in ${st.year}`,
      [[K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated"), "pages"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth", "book"], [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms", "globe"], [K.fmt(st.avgWords), "words per work", "ruler"]],
      all ? "From my AO3 Statistics page." : `Counts the words in the chapters I posted in ${st.year}, from my AO3 Statistics page.`);
  }

  function listCard(ctx, st, k, title, list, sub, opts) {
    const hy = heading(ctx, title, 330, k);
    let y = hy + 60;
    if (sub) { ctx.fillStyle = MINT; ctx.font = hf(56, 600); ctx.fillText(sub, M, hy + 6, W - 2 * M); y = hy + 100; }
    rank(ctx, list, Math.max(y, 520), WHITE, null, opts, k);
    return C.ink;
  }
  function fandoms(ctx, st, o, k) {
    const w = k.id === "wfandoms";
    return listCard(ctx, st, k, w ? "Where I wrote" : "Where I lived", st.fandoms, `${plural(st.fandoms.length, "fandom")} ${st.year === "all" ? "so far" : "in " + st.year}`, { n: 5, label: x => x.short, unit: w ? "work" : "fic" });
  }
  function ships(ctx, st, o, k) {
    const w = k.id === "wships";
    return listCard(ctx, st, k, w ? "The ships I wrote" : "The ships I sailed", st.ships, "", { n: 5, label: x => x.name, unit: w ? "work" : "fic" });
  }
  function characters(ctx, st, o, k) {
    const w = k.id === "wchars";
    return listCard(ctx, st, k, w ? "Who I wrote about" : "Who I kept coming back to", st.chars, "", { n: 5, label: x => x.name, unit: w ? "work" : "fic" });
  }

  // the tags: each written inside a doodled bubble, the top three outlined in glitter
  function tags(ctx, st, o, k) {
    const writer = st.kind === "writer", r = K.rng("gp-tags");
    const hy = heading(ctx, "My tags, wrangled", 330, k, true);
    ctx.fillStyle = MINT; ctx.font = hf(56, 600); ctx.fillText(writer ? "The additional tags I used most" : "The additional tags I read most", M, hy + 6, W - 2 * M);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), maxW = W - 2 * M, top = hy + 84, bottom = 1700, gx = 22, gy = 30;
    const w100 = list.map(t => { ctx.font = uf(t.name, 100, 700); return ctx.measureText(t.name).width / 100 * 1.01; });
    let f = list.length <= 5 ? 1.9 : 1.6, rows, hgt;
    for (;;) {
      const pills = list.map((t, i) => {
        // as big as its count says, smaller if that will not fit across the page (label + padding + 10 <= the width)
        let s = Math.round((44 + 34 * Math.sqrt(t.n / max)) * f); s = Math.max(44, Math.min(s, Math.floor((maxW - 10) / (w100[i] + 1)))); s -= s % 6;
        const pad = Math.round(s * 0.5), lim = maxW - 2 * pad - 10;
        return { i, s, pad, lim, name: t.name, cut: w100[i] * s > lim, w: Math.min(maxW, w100[i] * s + 2 * pad), h: Math.round(s * 1.32) };
      });
      rows = []; let cur = [], cw = 0;
      pills.forEach(p => { if (cur.length && cw + gx + p.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gx : 0) + p.w; cur.push(p); });
      if (cur.length) rows.push(cur);
      hgt = rows.reduce((a, row) => a + Math.max(...row.map(p => p.h)), 0) + gy * (rows.length - 1);
      if (top + hgt <= bottom || f <= 0.6) break;
      f -= 0.05;
    }
    const spare = Math.max(0, bottom - top - hgt), add = rows.length > 1 ? Math.min(rows.length <= 5 ? 90 : 46, spare / (rows.length - 1)) : 0;
    let y = top + (spare - add * (rows.length - 1)) * 0.3;
    rows.forEach(row => {
      const rh = Math.max(...row.map(p => p.h)), rw = row.reduce((a, p) => a + p.w, 0) + gx * (row.length - 1); let x = M + Math.max(0, (maxW - rw) * r() * 0.6);
      row.forEach(p => {
        const cx = x + p.w / 2, cy = y + rh / 2 + jit(r, 5), col = INKS[p.i % 5];
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt(r, 0.03, 0.02));
        boxPath(ctx, -p.w / 2, -p.h / 2, p.w, p.h, p.h / 2, r, 2);
        if (p.i < 3) inkStroke(ctx, col, 9); else { ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); }
        ctx.fillStyle = p.i < 3 ? col : WHITE; ctx.font = uf(p.name, p.s, 700); ctx.textAlign = "center"; ctx.fillText(p.cut ? wrapText(ctx, p.name, p.lim, 1)[0] : p.name, 0, p.s * 0.3, p.w - 2 * p.pad + 10);
        ctx.restore();
        x += p.w + gx;
      });
      y += rh + gy + add;
    });
    return C.ink;
  }

  // the ratings: five doodled stars, each coloured in with glitter as far as its count, zigzagging down the page
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic", r = K.rng("gp-rat");
    const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was my year?", 330, k);
    const max = Math.max(1, ...st.ratings.map(x => x.n)), y0 = Math.max(hy + 130, 610), step = Math.max(170, Math.min(226, (1450 - y0) / 4)), R = Math.min(100, step * 0.46);
    st.ratings.forEach((x, i) => {
      const left = i % 2 === 0, cx = left ? M + 108 : W - M - 108, cy = y0 + i * step, col = RATE[x.name] || LILAC, pct = base ? Math.round(x.n / base * 100) : 0, rot = jit(r, 0.12);
      if (x.n > 0) {
        const bot = cy + R * 0.81, top = bot - (R * 1.81) * x.n / max;
        ctx.save(); starPath(ctx, cx, cy, R, rot, null); ctx.clip(); ctx.beginPath(); ctx.rect(cx - R - 4, top, 2 * R + 8, bot - top + 6); inkFill(ctx, col);
        ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx - R, top); ctx.lineTo(cx + R, top); ctx.stroke(); ctx.restore();
      }
      pen(ctx, col, 5); starPath(ctx, cx, cy, R, rot, r); ctx.stroke(); ctx.lineWidth = 2.5; starPath(ctx, cx + 3, cy - 2, R * 1.03, rot + 0.03, r); ctx.stroke();
      const tx = left ? M + 244 : W - M - 244, tw = W - 2 * M - 260;
      ctx.textAlign = left ? "left" : "right";
      ctx.fillStyle = col; ctx.font = hf(78, 700); ctx.fillText(K.RSHORT[x.name] || x.name, tx, cy - 2, tw);
      ctx.fillStyle = WHITE; ctx.font = bf(46, 600); ctx.fillText(`${plural(x.n, unit)} · ${pct}%`, tx, cy + 58, tw);
      ctx.textAlign = "left";
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join(" · ");
    if (cats) { const yy = y0 + 4 * step + R + 84; ctx.fillStyle = GOLD; ctx.font = hf(54, 700); ctx.fillText("Categories:", M, yy); const cw = ctx.measureText("Categories:").width + 24; ctx.fillStyle = WHITE; ctx.font = uf(cats, 54, 600); para(ctx, cats, M + cw, yy, W - 2 * M - cw, 56, 2); }
    return C.ink;
  }

  // a fic on a pale note taped in
  function ficNote(ctx, y, title, subs, ci, r) {
    const x = M + 4, w = W - 2 * M - 8, pad = 54;
    ctx.font = uf(title, 66, 700); const tl = wrapText(ctx, title, w - 2 * pad, 3);
    const ok = subs.filter(s => s && s[0]);
    const h = 106 + (tl.length - 1) * 72 + ok.reduce((a, s) => a + Math.round(s[1] * 1.3), 0) + 50;
    note(ctx, x, y, w, h, -0.012 + tilt(r, 0.008, 0.008), ci, r, (nw) => {
      let yy = 104; ctx.fillStyle = NOTE_INK; ctx.font = uf(title, 66, 700); tl.forEach((l, i) => ctx.fillText(l, pad, yy + i * 72, nw - 2 * pad)); yy += (tl.length - 1) * 72 + 14;
      ok.forEach(([s, size, wt, col]) => { yy += Math.round(size * 1.3); ctx.fillStyle = col; ctx.font = uf(s, size, wt); ctx.fillText(wrapText(ctx, s, nw - 2 * pad - 30, 1)[0], pad, yy, nw - 2 * pad - 30); });
    });
    return y + h;
  }
  // tally marks, five to a gate, a gel colour per gate
  function tally(ctx, n, x, y, mh, maxW, r) {
    const dx = mh * 0.24, pitch = 4 * dx + mh * 0.62, per = Math.max(1, Math.floor((maxW + mh * 0.3) / pitch)), groups = Math.ceil(n / 5);
    for (let g = 0; g < groups; g++) {
      const gx = x + (g % per) * pitch + mh * 0.1, gy = y + Math.floor(g / per) * (mh + 46), m = Math.min(5, n - g * 5);
      ctx.beginPath();
      for (let i = 0; i < Math.min(4, m); i++) { const px = gx + i * dx; ctx.moveTo(px + jit(r, 3), gy + jit(r, 4)); ctx.quadraticCurveTo(px + jit(r, 5), gy + mh / 2, px + jit(r, 3), gy + mh + jit(r, 4)); }
      if (m === 5) { ctx.moveTo(gx - dx * 0.6, gy + mh * 0.78); ctx.lineTo(gx + 3 * dx + dx * 0.6, gy + mh * 0.22); }
      inkStroke(ctx, INKS[g % 5], Math.max(6, mh * 0.075));
    }
    return y + Math.ceil(groups / per) * (mh + 46) - 46;
  }
  function reread(ctx, st, o, k) {
    const w = st.reread, r = K.rng("gp-rr"), v = w.v || 1, maxW = W - 2 * M;
    const hy = heading(ctx, "The one I couldn't put down", 330, k);
    const yb = ficNote(ctx, Math.max(hy + 80, 540), w.t, [["by " + (w.a || []).join(", "), 48, 600, NOTE_INK], [(w.f || []).map(shortF).join(", "), 48, 700, NOTE_RED], [`${K.fmt(w.w)} words`, 44, 600, NOTE_GREY]], 0, r);
    const tallies = v >= 2 && v <= 60;
    const size = 330, by = Math.min(1330, yb + 90 + size * 0.72);
    const b = bubble(ctx, `${K.fmt(v)}×`, M - 4, by, size, { maxW, col: GOLD, r });
    glitterStar(ctx, M + b.w + 60, by - b.size * 0.56, 26, PINK, r, MINT);
    ctx.fillStyle = WHITE; ctx.font = hf(66, 700); let y = para(ctx, v > 1 ? "visits. I kept coming back." : "Every fic got one visit. Such restraint.", M, by + 100, maxW, 70, 2);
    if (tallies) {
      // as tall as the room allows, up to 150 px a row
      let mh = 150, rowsN = 1;
      for (; mh > 64; mh -= 4) { const pitch = mh * 0.96 + mh * 0.62, per = Math.max(1, Math.floor((maxW - 20 + mh * 0.3) / pitch)); rowsN = Math.ceil(Math.ceil(v / 5) / per); if (rowsN * mh + (rowsN - 1) * 46 <= 1700 - y - 40) break; }
      const th = rowsN * mh + (rowsN - 1) * 46;
      tally(ctx, v, M + 10, y + 40 + Math.max(0, (1700 - y - 40 - th) * 0.4), mh, maxW - 20, r);
    } else if (1700 - y > 220) {
      const cy = y + Math.min(170, (1700 - y) / 2);
      doodle(ctx, "heart", W / 2 - 110, cy, 60, PINK, r, 5); icon(ctx, "loop", W / 2, cy, 78, MINT); doodle(ctx, "heart", W / 2 + 110, cy, 60, LILAC, r, 5);
    }
    return C.violet;
  }
  function longhaul(ctx, st, o, k) {
    const w = st.longest, r = K.rng("gp-lh"), maxW = W - 2 * M;
    const hy = heading(ctx, "The long haul", 330, k, true);
    ctx.fillStyle = MINT; ctx.font = hf(58, 600); ctx.fillText(st.year === "all" ? "My longest fic" : `My longest fic of ${st.year}`, M, hy + 6);
    const size = 270, by = hy + 112 + size * 0.72;
    bubble(ctx, K.fmt(w.w), M - 4, by, size, { maxW, col: SKY, r });
    ctx.fillStyle = WHITE; ctx.font = hf(72, 700); ctx.fillText(w.w === 1 ? "word" : "words", M + 6, by + 96);
    ctx.font = uf(w.t, 74, 700); let y = para(ctx, w.t, M, by + 214, maxW, 78, 3);
    const au = "by " + (w.a || []).join(", "); ctx.fillStyle = LILAC; ctx.font = uf(au, 54, 600); y = para(ctx, au, M, y + 4, maxW, 58, 1);
    // the WIP gauge: a doodled bar coloured in as far as the share of fics still in progress
    // the gauge block (about 330 px tall) sits in the middle of the room left above the footer
    const top = y - 44, gy = Math.max(y + 60, Math.round(top + (1720 - top - 330) / 2)), pct = Math.round(st.wipShare * 100);
    const pb = bubble(ctx, `${pct}%`, M - 4, gy + 118, 160, { col: GOLD, r, maxW: 420 });
    ctx.fillStyle = WHITE; ctx.font = hf(56, 600); para(ctx, st.wips ? "of my fics were still works in progress. Brave." : "of my fics were works in progress. All finished.", M + pb.w + 30, gy + 56, maxW - pb.w - 30, 60, 2);
    const bt = gy + 172, bh2 = 58;
    if (pct > 0) { ctx.save(); ctx.beginPath(); ctx.roundRect(M + 4, bt + 4, maxW - 8, bh2 - 8, (bh2 - 8) / 2); ctx.clip(); ctx.beginPath(); ctx.rect(M, bt, maxW * pct / 100, bh2); inkFill(ctx, GOLD); ctx.restore(); }
    pen(ctx, WHITE, 4); boxPath(ctx, M, bt, maxW, bh2, bh2 / 2, r, 2); ctx.stroke();
    ctx.fillStyle = LILAC; ctx.font = hf(52, 600); para(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, M, bt + bh2 + 78, maxW, 56, 1);
    return C.ink;
  }

  // the months: a reading tracker, each month a bar scribbled in with its pen, the biggest one in glitter
  function scribble(ctx, x, y, w, h, col, r) {
    const step = 10; ctx.beginPath(); let up = true; ctx.moveTo(x, y + h);
    for (let xx = x + step * 0.5; xx <= x + w + step; xx += step) { ctx.lineTo(xx + jit(r, 1.5), up ? y + jit(r, 2) : y + h + jit(r, 2)); up = !up; }
    ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke();
  }
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), max = Math.max(0, ...ms), b = max > 0 ? ms.indexOf(max) : -1, r = K.rng("gp-mo");
    const hy = heading(ctx, "My reading year", 330, k, true);
    const sub = b < 0 ? K.lx("No visit dates to sort by month.") : `${K.MONTHS_LONG[b]} was my biggest month, with ${plural(ms[b], "fic")}.`;
    ctx.fillStyle = WHITE; fitFont(ctx, sub, W - 2 * M, 56, 46, hf, 600); const sy = para(ctx, sub, M, hy + 6, W - 2 * M, 60, 2);
    const top = sy + 24, bottom = 1580, rh = (bottom - top) / 12, x0 = M + 122, span = W - M - 176 - x0, bh = Math.min(50, rh * 0.58);
    ms.forEach((n, i) => {
      const cy = top + rh * i + rh / 2, col = INKS[i % 5];
      ctx.fillStyle = col; ctx.font = hf(62, 700); ctx.fillText(K.MONTHS[i], M, cy + 21);
      let end = x0;
      if (n > 0) {
        const len = Math.max(bh, span * n / Math.max(1, max)); end = x0 + len;
        ctx.save(); ctx.beginPath(); ctx.roundRect(x0, cy - bh / 2, len, bh, bh / 2); ctx.clip();
        if (i === b) { ctx.beginPath(); ctx.rect(x0, cy - bh / 2, len, bh); inkFill(ctx, col); } else scribble(ctx, x0 - 6, cy - bh / 2 - 4, len + 6, bh + 8, col, r);
        ctx.restore();
        pen(ctx, col, 3.5); boxPath(ctx, x0, cy - bh / 2, len, bh, bh / 2, r, 1.4); ctx.stroke();
      }
      const cs = K.fmt(n); ctx.fillStyle = i === b ? GOLD : WHITE; ctx.font = bf(48, 600); ctx.fillText(cs, n > 0 ? end + 22 : x0 + 4, cy + 17);
      if (i === b) glitterStar(ctx, end + 22 + ctx.measureText(cs).width + 40, cy - 4, 20, GOLD, r, PINK);
    });
    footnote(ctx, outage(st), 1652);
    return C.ink;
  }

  // the reader type: a "dear diary" entry
  function type(ctx, st, o, k) {
    const t = st.type, writer = st.kind === "writer", name = t.name.replace(/^The /, ""), r = K.rng("gp-type"), maxW = W - 2 * M;
    ctx.save(); ctx.translate(M, 356); ctx.rotate(-0.05); ctx.fillStyle = PINK; ctx.font = hf(132, 700); ctx.fillText("dear diary,", 0, 0); const dw = ctx.measureText("dear diary,").width; ctx.restore();
    doodle(ctx, "heart", M + dw + 58, 298, 58, MINT, r, 5); glitterStar(ctx, M + dw + 118, 250, 18, GOLD, r, LILAC);
    ctx.fillStyle = WHITE; ctx.font = hf(68, 600); ctx.fillText(writer ? "turns out, as a writer, I'm" : "today I found out I'm", M, 488, maxW);
    // the name in bubble letters: two lines as big as they go, three if it must
    const bw = (str, s) => { let w = 0, n = 0; for (const ch of str) { w += letterW(ctx, ch, "b"); n++; } return (s / 100 * w + s * 0.035 * (n - 1)) * 1.01; };
    const wrap = s => { const out = []; let cur = ""; name.split(" ").forEach(wo => { const tt = cur ? cur + " " + wo : wo; if (cur && bw(tt, s) > maxW) { out.push(cur); cur = wo; } else cur = tt; }); if (cur) out.push(cur); return out; };
    const fits = (s, ls, n) => ls.length <= n && ls.every(l => bw(l, s) <= maxW);
    let s = 190, lines = wrap(s);
    while (s > 120 && !fits(s, lines, 2)) { s -= 6; lines = wrap(s); }
    if (!fits(s, lines, 2)) { s = 156; lines = wrap(s); while (s > 64 && !fits(s, lines, 3)) { s -= 6; lines = wrap(s); } }
    // measure what follows, then share out the room left above the sign-off
    const quote = `\u201c${t.line}\u201d`;
    ctx.font = hf(64, 600); const ql = wrapText(ctx, quote, maxW, 4).length;
    ctx.font = hf(58, 600); const tl = t.traits.length ? wrapText(ctx, t.traits.join(", "), maxW, 2).length : 0;
    const nameH = s * 0.98 + (lines.length - 1) * s * 1.04, need = 82 + nameH + 112 + ql * 70 + (tl ? 52 + 66 + tl * 64 : 0);
    const room = Math.max(0, 1560 - 488 - need), gA = Math.min(110, room * 0.3), gB = Math.min(110, room * 0.3);
    let y = 488 + 82 + gA;
    ctx.fillStyle = GOLD; ctx.font = hf(80, 700); ctx.fillText("The", M, y + 22);
    y += s * 0.98 + 22;
    lines.forEach((l, i) => bubble(ctx, l, M, y + i * s * 1.04, s, { col: writer ? SKY : MINT, r, maxW }));
    y += (lines.length - 1) * s * 1.04 + 112 + gB;
    ctx.fillStyle = WHITE; ctx.font = hf(64, 600); y = para(ctx, quote, M, y, maxW, 70, 4);
    if (tl) { y += 52 - 70 + gB * 0.6; ctx.fillStyle = LILAC; ctx.font = hf(58, 700); ctx.fillText("with a side of:", M, y + 66); ctx.fillStyle = SKY; ctx.font = hf(58, 600); y = para(ctx, t.traits.join(", "), M, y + 66 + 66, maxW, 64, 2); }
    const sign = o.user ? `xoxo, ${o.user}` : "xoxo", sy = Math.min(1712, Math.max(y + 100, 1640));
    if (sy - 90 - y > 190) { const cy = y + (sy - 90 - y) / 2; glitterStar(ctx, W / 2 - 130, cy, 22, GOLD, r, PINK); doodle(ctx, "heart", W / 2 - 20, cy, 58, PINK, r, 5); doodle(ctx, "swirl", W / 2 + 80, cy, 54, SKY, r, 4.5); }
    ctx.save(); ctx.translate(W - M - 70, sy); ctx.rotate(-0.04); ctx.fillStyle = PINK; ctx.textAlign = "right"; fitFont(ctx, sign, maxW - 120, 78, 34, (z, wt) => uf(sign, z, wt), 700); ctx.fillText(sign, 0, 0, maxW - 120); ctx.restore();
    heartPath(ctx, W - M - 26, sy - 28, 46); ctx.fillStyle = PINK; ctx.fill();
    return C.violet;
  }

  // the summary: the year written up like a work's header, then four numbers in doodled circles
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all", r = K.rng("gp-sum");
    const hd = writer ? (all ? "My writing life in one work" : `My ${st.year} of writing in one work`) : (all ? "My reading history in one work" : `My ${st.year} in one work`);
    const hy = heading(ctx, hd, 330, k);
    let y = hy + 84; const L = M + 50, KW = 304, end = 1120;
    const row = (key, v, col) => {
      if (!v || y > end) return;
      doodle(ctx, "star", M + 12, y - 16, 28, col, r, 3.5);
      ctx.fillStyle = col; ctx.font = hf(52, 700); ctx.fillText(key, L, y, KW - 20);
      ctx.fillStyle = WHITE; ctx.font = uf(v, 50, 600); const ny = para(ctx, v, L + KW, y, W - M - L - KW, 54, Math.max(1, Math.min(3, 1 + Math.floor((end - y) / 54)))); y = Math.max(ny, y + 54) + 22;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "", PINK);
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "), MINT);
    row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "), LILAC);
    row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "), SKY);
    row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "), GOLD);
    // the name, the type and four numbers under a wavy line, with any room left shared out between them
    const spare = Math.max(0, 1700 - (y + 520)), g2 = Math.min(80, spare * 0.4);
    y += Math.min(70, spare * 0.4);
    ctx.beginPath(); ctx.moveTo(M, y + 6); for (let i = 1; i <= 12; i++) ctx.quadraticCurveTo(M + (i - 0.5) * (W - 2 * M) / 12, y + 6 + (i % 2 ? -10 : 10), M + i * (W - 2 * M) / 12, y + 6); inkStroke(ctx, LILAC, 6);
    const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`;
    ctx.fillStyle = PINK; fitFont(ctx, nm, W - 2 * M, 86, 40, (s, w) => uf(nm, s, w), 700); ctx.fillText(nm, M, y + 100, W - 2 * M);
    ctx.fillStyle = LILAC; ctx.font = hf(56, 600); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), M, y + 166, W - 2 * M);
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    const cw = (W - 2 * M) / 4, cyy = y + 166 + 58 + cw * 0.42 + g2;
    stats.forEach(([a, v], i) => {
      const cx = M + cw * i + cw / 2, col = [MINT, PINK, SKY, GOLD][i];
      ring(ctx, cx, cyy, cw * 0.46, cw * 0.42, r, 0.45); inkStroke(ctx, col, 6);
      ctx.textAlign = "center"; ctx.fillStyle = col; fitFont(ctx, v, cw * 0.76, 64, 26, bf, 700); ctx.fillText(v, cx, cyy + 20);
      ctx.fillStyle = WHITE; ctx.font = hf(44, 600); (a.includes(", ") ? [a.split(", ")[0] + ",", a.split(", ").slice(1).join(", ")] : wrapText(ctx, a, cw - 8, 2)).forEach((l, j) => ctx.fillText(l, cx, cyy + cw * 0.42 + 58 + j * 44, cw - 8));
      ctx.textAlign = "left";
    });
    return C.ink;
  }

  // ── writer cards ──
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
  function wreach(ctx, st, o, k) {
    const r = K.rng("gp-wr"), all = st.year === "all";
    const hy = heading(ctx, "My readers showed up", 330, k);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits", "eye"], [st.kudos, "kudos", "heart"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads", "quote"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks", "bookmark"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions", "bell"]);
    const y0 = Math.max(hy + 190, 660), last = st.userSubs ? 1440 : 1540, step = Math.min(220, (last - y0) / (rows.length - 1));
    rows.forEach(([n, lb, ic], i) => {
      const col = INKS[(i + 1) % 5], y = y0 + i * step;
      icon(ctx, ic, M + 40, y - 44, 70, col);
      const b = bubble(ctx, K.fmt(n), M + 108, y, 130, { col, r, maxW: 470 });
      ctx.fillStyle = WHITE; ctx.font = hf(64, 700); ctx.fillText(lb, M + 108 + b.w + 28, y - 10, W - M - (M + 108 + b.w + 28));
    });
    if (st.userSubs) { ctx.fillStyle = MINT; ctx.font = hf(58, 600); para(ctx, `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to me.`, M, 1560, W - 2 * M, 62, 1); }
    footnote(ctx, all ? "All-time totals from my AO3 Statistics page." : `All-time totals for the works I posted or updated in ${st.year}. AO3 doesn't split these by year.`, 1652);
    return C.ink;
  }
  // one work on a note, its number big under it
  function workTop(ctx, k, title, w, ci, big, unit, col, r) {
    const hy = heading(ctx, title, 330, k);
    const yb = ficNote(ctx, Math.max(hy + 80, 540), w.t, [[fandomLine(w), 48, 700, NOTE_RED]], ci, r);
    const by = yb + 70 + 250 * 0.72;
    const b = bubble(ctx, big, M - 4, by, 250, { col, r, maxW: W - 2 * M });
    glitterStar(ctx, M + b.w + 58, by - b.size * 0.55, 24, GOLD, r, PINK);
    ctx.fillStyle = WHITE; ctx.font = hf(70, 700); ctx.fillText(unit, M + 6, by + 92, W - 2 * M);
    return by + 92;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits, r = K.rng("gp-wtop");
    const y = workTop(ctx, k, "My most-read work", w, 1, K.fmt(w.h), w.h === 1 ? "hit" : "hits", PINK, r);
    const rows = [[K.fmt(w.k), "kudos", "heart", MINT], [K.fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads", "quote", LILAC], [K.fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks", "bookmark", GOLD]];
    const y0 = y + 130, step = Math.max(100, Math.min(140, (1560 - y0) / 2));
    rows.forEach(([v, lb, ic, col], i) => {
      const yy = y0 + i * step;
      icon(ctx, ic, M + 34, yy - 24, 60, col);
      ctx.fillStyle = col; ctx.font = bf(70, 700); ctx.fillText(v, M + 100, yy);
      const lx = M + 100 + ctx.measureText(v).width + 22; ctx.fillStyle = WHITE; ctx.font = hf(60, 600); ctx.fillText(lb, lx, yy - 2, W - M - lx);
    });
    footnote(ctx, st.year === "all" ? "All-time numbers from my AO3 Statistics page." : `Of the works I posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, 1652);
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rr = Math.round(w.k / w.h * 1000) / 10, r = K.rng("gp-wl"), maxW = W - 2 * M;
    const y = workTop(ctx, k, "The one they loved most", w, 3, String(rr), "kudos per 100 hits", MINT, r);
    // this work against all of them, as two glitter swipes
    const top = Math.max(rr, st.kph, 0.1), y0 = y + 120, step = Math.max(130, Math.min(170, (1580 - y0) / 2));
    [["this one", rr, MINT], ["all my works on these cards", st.kph, LILAC]].forEach(([lb, v, col], i) => {
      const yy = y0 + i * step, bw = Math.max(24, (maxW - 190) * v / top);
      ctx.fillStyle = WHITE; ctx.font = hf(56, 600); ctx.fillText(lb, M, yy, maxW);
      swipe(ctx, M + 6, yy + 52, bw, 30, col, r);
      ctx.fillStyle = col; ctx.font = bf(50, 600); ctx.fillText(String(v), M + bw + 34, yy + 68);
    });
    footnote(ctx, "Works with fewer than 100 hits are left out.", 1652);
    return C.violet;
  }

  F.addStyle("gelpen", {
    label: "Gel Pen Diary",
    files: [["Caveat", "Caveat.ttf", { weight: "400 700" }], ["Fredoka", "Fredoka-Variable.ttf", { weight: "300 700" }]],
    // the dark slots are the black paper; the light ones are the gel inks (the cards here never sit on them)
    c: { ink: PAPER, violet: PAPER2, paper: WHITE, sun: GOLD, coral: PINK, mint: MINT, lilac: LILAC, hot: "#ff5fae" },
    font(size, weight, role) {
      if (weight >= 800) return bf(size * 0.95, 700);
      if (role === "serif") return hf(size * 1.25, 600);
      return hf(size * 1.2, weight >= 600 ? 700 : 600);
    },
    heading,
    frame,
    rank,
    panel(ctx, x, y, w, h, fill, rad, shadow) {
      const r = K.rng("gp-panel" + x + y + w);
      if (isLight(fill)) { note(ctx, x, y, w, h, 0, 0, r, () => {}); return; }
      pen(ctx, LILAC, 4); boxPath(ctx, x, y, w, h, rad == null ? 24 : rad, r, 2.5); ctx.stroke();
      if (shadow) { ctx.lineWidth = 2; boxPath(ctx, x + 10, y + 10, w - 20, h - 20, Math.max(6, (rad == null ? 24 : rad) - 8), r, 2.5); ctx.stroke(); }
    },
    mark(ctx, x, y, s) { glitterStar(ctx, x + s, y + s, s * 0.9, GOLD, K.rng("gp-mark"), PINK); },
    cards: { cover, wcover: cover, numbers, wwords, fandoms, wfandoms: fandoms, ships, wships: ships, characters, wchars: characters, tags, ratings, reread, longhaul, months, type, summary, wsummary: summary, wreach, wtop, wloved }
  });
})();
