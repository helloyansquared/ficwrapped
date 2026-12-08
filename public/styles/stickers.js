/* Sticker Sheet: every card is a sheet of die-cut vinyl stickers on a pale mint or sky-blue backing printed with a fine
   grid. Chunky stickers in saturated candy colours (stars, strawberries, cherries, planets, moons, sparkles, bolts,
   flowers, round and pill badges) with thick white die-cut borders, a small lifted shadow, a printed shine mark, kiss-cut
   lines, empty kiss-cut spots where a sticker was used, a peeled corner here and there, one small holo sticker per card.
   Big numbers are alphabet stickers, titles are die-cut word stickers. Generic stationery pastiche: no brand, no
   mascot; the only faces are dot eyes on fruit and stars. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const FAM = "Fredoka, 'Bricolage Grotesque', system-ui, sans-serif";
  // every text size is taken down to the nearest step of a short ladder, so cards share the browser's cached letters
  const LAD = [16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 40, 44, 48, 52, 58, 64, 70, 76, 84, 92, 100, 112, 124];
  const snapS = s => { if (s > 124) return Math.round(s); let v = Math.round(s); for (let i = LAD.length - 1; i >= 0; i--) if (LAD[i] <= s + 0.01) { v = LAD[i]; break; } return v; };
  const fr = (s, w) => `${w || 500} ${snapS(s)}px ${FAM}`;
  const TAU = Math.PI * 2;
  const NAVY = "#1d2250", WHITE = "#ffffff";
  // candy vinyl, and the text colour that reads on each (checked: 4.5:1 or better for body text)
  const V = { cherry: "#d91a3a", cobalt: "#2b50d8", grape: "#7a3ccf", tang: "#ff7b1c", sun: "#ffc928", leaf: "#1fa85a", bubble: "#ff5b9e", sky: "#1fa3e8" };
  const ON = { cherry: WHITE, cobalt: WHITE, grape: WHITE, tang: NAVY, sun: NAVY, leaf: NAVY, bubble: NAVY, sky: NAVY };
  const onOf = col => { for (const n in V) if (V[n] === col) return ON[n]; return NAVY; };
  const BACK = { mint: "#bce8d2", sky: "#c0dcf6" };
  const GRID = { mint: "#93cdb0", sky: "#93bae4" };
  const SH = "rgba(20,36,70,0.22)", CUT = "rgba(29,34,80,0.3)";
  // the backing alternates mint, sky, mint... along the deck
  const backOf = k => (k && k.idx >= 0 && k.idx % 2) ? "sky" : "mint";
  const backCol = k => C[backOf(k) === "sky" ? "lilac" : "mint"];
  const isW = st => st.kind === "writer";

  // ── paths ──
  function rrectP(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); const p = new Path2D(); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; }
  function circleP(x, y, r, p) { p = p || new Path2D(); p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); p.closePath(); return p; }
  function ellP(x, y, rx, ry, rot, p) { p = p || new Path2D(); p.ellipse(x, y, rx, ry, rot || 0, 0, TAU); p.closePath(); return p; }
  function starP(x, y, r, inner, n, rot, p) {
    p = p || new Path2D(); n = n || 5; inner = inner || 0.5; rot = rot == null ? -Math.PI / 2 : rot;
    for (let i = 0; i < 2 * n; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? inner : 1, px = x + Math.cos(a) * r * q, py = y + Math.sin(a) * r * q; i ? p.lineTo(px, py) : p.moveTo(px, py); }
    p.closePath(); return p;
  }
  function sparkleP(x, y, r, pinch, p) {
    p = p || new Path2D(); const q = pinch || 0.16;
    p.moveTo(x, y - r); p.quadraticCurveTo(x + r * q, y - r * q, x + r, y); p.quadraticCurveTo(x + r * q, y + r * q, x, y + r);
    p.quadraticCurveTo(x - r * q, y + r * q, x - r, y); p.quadraticCurveTo(x - r * q, y - r * q, x, y - r); p.closePath(); return p;
  }
  function heartP(x, y, s, p) {
    p = p || new Path2D(); const P = (a, b) => [x + a * s / 24, y + b * s / 24];
    p.moveTo(...P(0, 10.5)); p.bezierCurveTo(...P(-3, 8), ...P(-12, 2.5), ...P(-12, -3.5)); p.bezierCurveTo(...P(-12, -8), ...P(-8.5, -10.5), ...P(-5.5, -10.5));
    p.bezierCurveTo(...P(-3, -10.5), ...P(-1, -9), ...P(0, -7)); p.bezierCurveTo(...P(1, -9), ...P(3, -10.5), ...P(5.5, -10.5));
    p.bezierCurveTo(...P(8.5, -10.5), ...P(12, -8), ...P(12, -3.5)); p.bezierCurveTo(...P(12, 2.5), ...P(3, 8), ...P(0, 10.5)); p.closePath(); return p;
  }
  // a crescent moon of radius r, its hollow facing angle phi
  function moonP(x, y, r, phi, p) {
    p = p || new Path2D(); const d = 0.5 * r, r2 = 0.85 * r, a1 = Math.acos((d * d + r * r - r2 * r2) / (2 * d * r)), ix = r * Math.cos(a1), iy = r * Math.sin(a1), a2 = Math.atan2(iy, ix - d);
    const cx2 = x + d * Math.cos(phi), cy2 = y + d * Math.sin(phi);
    p.moveTo(x + Math.cos(phi + a1) * r, y + Math.sin(phi + a1) * r);
    p.arc(x, y, r, phi + a1, phi - a1 + TAU, false); p.arc(cx2, cy2, r2, phi - a2, phi + a2, true); p.closePath(); return p;
  }
  function boltP(x, y, s, p) {
    p = p || new Path2D(); const pts = [[0.12, -0.5], [-0.3, 0.07], [-0.04, 0.07], [-0.16, 0.5], [0.3, -0.12], [0.05, -0.12], [0.22, -0.5]];
    pts.forEach(([a, b], i) => i ? p.lineTo(x + a * s, y + b * s) : p.moveTo(x + a * s, y + b * s)); p.closePath(); return p;
  }
  function berryP(x, y, s, p) { // the strawberry's body, s tall, centred on x, y
    p = p || new Path2D(); const u = s;
    p.moveTo(x, y + 0.5 * u); p.bezierCurveTo(x - 0.27 * u, y + 0.46 * u, x - 0.5 * u, y + 0.12 * u, x - 0.47 * u, y - 0.15 * u);
    p.bezierCurveTo(x - 0.44 * u, y - 0.41 * u, x - 0.2 * u, y - 0.45 * u, x, y - 0.38 * u); p.bezierCurveTo(x + 0.2 * u, y - 0.45 * u, x + 0.44 * u, y - 0.41 * u, x + 0.47 * u, y - 0.15 * u);
    p.bezierCurveTo(x + 0.5 * u, y + 0.12 * u, x + 0.27 * u, y + 0.46 * u, x, y + 0.5 * u); p.closePath(); return p;
  }
  function calyxP(x, y, s, p) { // the leafy cap: a flat five-point star on the top of the berry
    p = p || new Path2D(); const cx = x, cy = y - 0.37 * s, rx = 0.3 * s, ry = 0.17 * s;
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.42 : 1, px = cx + Math.cos(a) * rx * q, py = cy + Math.sin(a) * ry * q + (i % 2 ? 0 : (Math.abs(Math.cos(a)) > 0.5 ? ry * 0.5 : 0)); i ? p.lineTo(px, py) : p.moveTo(px, py); }
    p.closePath(); return p;
  }
  function flowerP(x, y, r, n, p, q) { p = p || new Path2D(); n = n || 6; const pr = r * (q || 0.42), d = r - pr; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * TAU / n; circleP(x + Math.cos(a) * d, y + Math.sin(a) * d, pr, p); } circleP(x, y, d * 0.95, p); return p; }

  // ── the die-cut sticker ──
  // parts: [Path2D, ...] or [[Path2D, strokeWidth], ...] (a stroked line such as a stem). o.b: the white border, o.round: corner
  // softening, o.lift: shadow offset (0 = flat on the sheet), o.line: a navy keyline round the art.
  function forParts(ctx, parts, extra, fill) {
    parts.forEach(pt => {
      const p = pt instanceof Path2D ? pt : pt[0], sw = pt instanceof Path2D ? 0 : pt[1];
      ctx.lineWidth = Math.max(0.01, sw + extra); ctx.stroke(p); if (fill && !sw) ctx.fill(p);
    });
  }
  function die(ctx, parts, art, o) {
    o = o || {}; if (parts instanceof Path2D) parts = [parts];
    const b = o.b == null ? 14 : o.b, rd = o.round || 0, lw = 2 * (b + rd), lift = o.lift == null ? 7 : o.lift;
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (lift) { ctx.save(); ctx.translate(lift * 0.4, lift); ctx.fillStyle = ctx.strokeStyle = SH; forParts(ctx, parts, lw + 3, true); ctx.restore(); }
    ctx.strokeStyle = CUT; forParts(ctx, parts, lw + 3.5, false);
    ctx.fillStyle = ctx.strokeStyle = WHITE; forParts(ctx, parts, lw, true);
    if (o.line) { ctx.strokeStyle = NAVY; ctx.fillStyle = NAVY; forParts(ctx, parts, 2 * rd + 2 * o.line, true); }
    if (typeof art === "string") { ctx.fillStyle = ctx.strokeStyle = art; forParts(ctx, parts, 2 * rd, true); }
    else if (art) art(ctx);
    ctx.restore();
  }
  // where a sticker has already been used: only its kiss-cut line is left on the backing. p is the outline at full size.
  function ghost(ctx, p) {
    ctx.save(); ctx.lineJoin = "round";
    ctx.fillStyle = "rgba(255,255,255,0.42)"; ctx.fill(p);
    ctx.strokeStyle = "rgba(29,34,80,0.5)"; ctx.lineWidth = 3; ctx.setLineDash([11, 8]); ctx.stroke(p);
    ctx.restore();
  }
  // a printed shine: a short arc and a dot, white
  function shine(ctx, x, y, r, a0, col) {
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = col || "rgba(255,255,255,0.88)"; ctx.lineCap = "round"; ctx.lineWidth = Math.max(3, r * 0.17);
    const a = a0 == null ? Math.PI * 1.1 : a0;
    ctx.beginPath(); ctx.arc(x, y, r, a, a + 0.42); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + Math.cos(a + 0.68) * r, y + Math.sin(a + 0.68) * r, Math.max(2.4, r * 0.09), 0, TAU); ctx.fill();
    ctx.restore();
  }
  // dot eyes, a smile and two blush marks; s is half the gap between the eyes
  function face(ctx, x, y, s, sleepy) {
    ctx.save(); ctx.fillStyle = NAVY; ctx.strokeStyle = NAVY; ctx.lineCap = "round";
    if (sleepy) { ctx.lineWidth = s * 0.24; [-1, 1].forEach(d => { ctx.beginPath(); ctx.arc(x + d * s, y - s * 0.1, s * 0.32, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }); }
    else [-1, 1].forEach(d => { ctx.beginPath(); ctx.ellipse(x + d * s, y, s * 0.26, s * 0.32, 0, 0, TAU); ctx.fill(); });
    ctx.lineWidth = s * 0.22; ctx.beginPath(); ctx.arc(x, y + s * 0.18, s * 0.42, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    ctx.fillStyle = "rgba(255,110,150,0.6)"; [-1, 1].forEach(d => { ctx.beginPath(); ctx.ellipse(x + d * s * 1.75, y + s * 0.5, s * 0.42, s * 0.24, 0, 0, TAU); ctx.fill(); });
    ctx.restore();
  }
  // the one holo sticker on a card: a rainbow foil clipped to its shape
  function holo(ctx, p, x0, y0, x1, y1) {
    ctx.save(); ctx.clip(p);
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    [["#ff6f9f", 0], ["#ffc93d", 0.2], ["#62e39a", 0.38], ["#52c3ff", 0.56], ["#9b7bff", 0.74], ["#ff7fc4", 0.9], ["#ffd25a", 1]].forEach(([c, t]) => g.addColorStop(t, c));
    ctx.fillStyle = g; ctx.fillRect(Math.min(x0, x1) - 400, Math.min(y0, y1) - 400, Math.abs(x1 - x0) + 800, Math.abs(y1 - y0) + 800);
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 10; ctx.beginPath();
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    [0.22, 0.3, 0.62].forEach((t, i) => { const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t; ctx.moveTo(cx - uy * 600, cy + ux * 600); ctx.lineTo(cx + uy * 600, cy - ux * 600); if (i === 1) ctx.lineWidth = 10; });
    ctx.stroke(); ctx.restore();
  }

  // ── stickers ──
  function star(ctx, x, y, r, col, o) {
    o = o || {}; const p = starP(x, y, r, o.inner || 0.52, 5, -Math.PI / 2 + (o.rot || 0));
    die(ctx, p, c => { c.fillStyle = c.strokeStyle = col; c.lineWidth = r * 0.16; c.stroke(p); c.fill(p);
      if (o.holo) holo(c, p, x - r, y - r, x + r, y + r);
      if (o.face) face(c, x, y + r * 0.08, r * 0.17, o.sleepy);
      if (!o.holo) shine(c, x, y, r * 0.5, Math.PI * 1.05); }, { b: o.b || Math.max(8, r * 0.14), round: r * 0.08, lift: o.lift, line: o.line });
    return p;
  }
  function sparkle(ctx, x, y, r, col, o) {
    o = o || {}; const p = sparkleP(x, y, r, 0.18);
    die(ctx, p, col, { b: (o && o.b) || Math.max(7, r * 0.16), round: r * 0.04, lift: o.lift == null ? 5 : o.lift });
    return p;
  }
  function heart(ctx, x, y, s, col, o) {
    o = o || {}; const p = heartP(x, y, s);
    die(ctx, p, c => { c.fillStyle = col; c.fill(p); shine(c, x - s * 0.16, y - s * 0.06, s * 0.2, Math.PI * 1.05); }, { b: Math.max(7, s * 0.12), lift: o.lift == null ? 5 : o.lift });
    return p;
  }
  function berry(ctx, x, y, s, o) {
    o = o || {}; const body = berryP(x, y, s), cap = calyxP(x, y, s), stem = new Path2D(); stem.moveTo(x, y - 0.4 * s); stem.quadraticCurveTo(x + 0.02 * s, y - 0.52 * s, x + 0.08 * s, y - 0.58 * s);
    die(ctx, [body, cap, [stem, s * 0.07]], c => {
      c.fillStyle = V.cherry; c.fill(body);
      c.fillStyle = "rgba(255,240,180,0.95)";
      [[-0.28, -0.12], [0, -0.2], [0.28, -0.12], [-0.34, 0.08], [0.34, 0.08], [-0.16, 0.28], [0.16, 0.28], [0, 0.38], [-0.18, 0.04], [0.18, 0.04]].forEach(([a, b], i) => {
        if (o.face && b > -0.05 && b < 0.2 && Math.abs(a) < 0.25) return;
        c.beginPath(); c.ellipse(x + a * s, y + b * s, s * 0.022, s * 0.034, a * 0.8, 0, TAU); c.fill(); });
      c.fillStyle = V.leaf; c.fill(cap); c.strokeStyle = V.leaf; c.lineWidth = s * 0.07; c.lineCap = "round"; c.stroke(stem);
      if (o.face) face(c, x, y + s * 0.06, s * 0.085, o.sleepy);
      shine(c, x - s * 0.06, y + s * 0.02, s * 0.3, Math.PI * 1.08); }, { b: Math.max(8, s * 0.1), lift: o.lift });
  }
  function planet(ctx, x, y, r, col, ring, o) {
    o = o || {}; const tilt = o.tilt == null ? -0.3 : o.tilt, rx = r * 1.75, ry = r * 0.46, rw = r * 0.2;
    const outline = [circleP(x, y, r), ellP(x, y, rx + rw / 2, ry + rw / 2, tilt)];
    die(ctx, outline, c => {
      c.lineCap = "round"; c.strokeStyle = ring; c.lineWidth = rw; c.beginPath(); c.ellipse(x, y, rx, ry, tilt, Math.PI, TAU); c.stroke();
      const ball = circleP(x, y, r); c.fillStyle = col; c.fill(ball);
      c.save(); c.clip(ball); c.fillStyle = "rgba(255,255,255,0.22)"; c.beginPath(); c.ellipse(x - r * 0.2, y + r * 0.35, r * 0.9, r * 0.16, tilt, 0, TAU); c.fill(); c.restore();
      if (o.face) face(c, x, y - r * 0.12, r * 0.17, o.sleepy);
      c.strokeStyle = ring; c.lineWidth = rw; c.beginPath(); c.ellipse(x, y, rx, ry, tilt, 0, Math.PI); c.stroke();
      shine(c, x, y, r * 0.66, Math.PI * 1.06); }, { b: o.b || Math.max(8, r * 0.16), lift: o.lift });
  }
  function moon(ctx, x, y, r, col, o) {
    o = o || {}; const p = moonP(x, y, r, o.phi == null ? -0.5 : o.phi);
    die(ctx, p, c => { c.fillStyle = col; c.fill(p); if (o.face) face(c, x - r * 0.48, y + r * 0.05, r * 0.11, true); }, { b: Math.max(8, r * 0.16), round: r * 0.03, lift: o.lift });
  }
  function bolt(ctx, x, y, s, col, o) {
    o = o || {}; const p = boltP(x, y, s);
    die(ctx, p, c => { c.fillStyle = c.strokeStyle = col; c.lineWidth = s * 0.05; c.stroke(p); c.fill(p); }, { b: Math.max(8, s * 0.09), round: s * 0.025, lift: o.lift });
  }
  function cherries(ctx, x, y, s, o) {
    o = o || {}; const a = [x - 0.24 * s, y + 0.22 * s], b = [x + 0.22 * s, y + 0.27 * s], r = 0.2 * s, top = [x + 0.06 * s, y - 0.38 * s];
    const stems = new Path2D(); stems.moveTo(a[0] + r * 0.1, a[1] - r * 0.9); stems.quadraticCurveTo(a[0] + 0.02 * s, y - 0.2 * s, top[0], top[1]); stems.moveTo(b[0], b[1] - r * 0.9); stems.quadraticCurveTo(b[0] + 0.02 * s, y - 0.12 * s, top[0], top[1]);
    const leaf = ellP(top[0] + 0.15 * s, top[1] - 0.02 * s, 0.17 * s, 0.07 * s, -0.4);
    die(ctx, [circleP(a[0], a[1], r), circleP(b[0], b[1], r), leaf, [stems, s * 0.045]], c => {
      c.strokeStyle = "#6b3b1f"; c.lineWidth = s * 0.045; c.lineCap = "round"; c.stroke(stems);
      c.fillStyle = V.leaf; c.fill(leaf);
      [a, b].forEach(([px, py], i) => { c.fillStyle = i ? V.cherry : "#e8334f"; c.fill(circleP(px, py, r)); shine(c, px, py, r * 0.62, Math.PI * 1.08); }); }, { b: Math.max(8, s * 0.08), lift: o.lift });
  }
  function flower(ctx, x, y, r, col, mid, o) {
    o = o || {}; const p = flowerP(x, y, r, 6);
    die(ctx, p, c => { c.fillStyle = col; c.fill(p); const m = circleP(x, y, (r - r * 0.42) * 0.95); c.fillStyle = mid || WHITE; c.fill(m); if (o.face) face(c, x, y, r * 0.09); }, { b: o.b || Math.max(8, r * 0.13), lift: o.lift });
  }

  // a label sticker (white unless o.fill), turned by o.rot about its middle. o.peel ("br", "tr", "bl", "tl") lifts one corner;
  // o.edge draws a printed keyline; o.draw(ctx) adds the contents in the label's own frame.
  function label(ctx, x, y, w, h, o) {
    o = o || {}; const r = o.r == null ? 24 : o.r, cx = x + w / 2, cy = y + h / 2, lift = o.lift == null ? 7 : o.lift;
    ctx.save();
    // turns come from a short list, so the browser can reuse the text it has already drawn at that angle
    if (o.rot) { ctx.translate(cx, cy); ctx.rotate(Math.sign(o.rot) * (Math.abs(o.rot) > 0.016 ? 0.022 : 0.012)); ctx.translate(-cx, -cy); }
    let A, B, Cn, n;
    if (o.peel) {
      const s = Math.min(o.peelSize || 66, w * 0.4, h * 0.7), right = o.peel[1] === "r", bottom = o.peel[0] === "b";
      Cn = [right ? x + w : x, bottom ? y + h : y]; n = [right ? -1 : 1, bottom ? -1 : 1];
      A = [Cn[0] + n[0] * s, Cn[1]]; B = [Cn[0], Cn[1] + n[1] * s];
      const dx = B[0] - A[0], dy = B[1] - A[1], P = new Path2D(), N = 4000;
      P.moveTo(A[0] - dx * 6, A[1] - dy * 6); P.lineTo(B[0] + dx * 6, B[1] + dy * 6); P.lineTo(B[0] + dx * 6 + n[0] * N, B[1] + dy * 6 + n[1] * N); P.lineTo(A[0] - dx * 6 + n[0] * N, A[1] - dy * 6 + n[1] * N); P.closePath();
      ctx.save(); ctx.clip(P);
    }
    const p = rrectP(x, y, w, h, r);
    die(ctx, p, c => { c.fillStyle = o.fill || WHITE; c.fill(p); if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = o.edgeW || 4; c.stroke(rrectP(x + 12, y + 12, w - 24, h - 24, Math.max(6, r - 10))); } }, { b: 0, lift });
    if (o.draw) o.draw(ctx);
    if (o.peel) {
      ctx.restore();
      // the kiss-cut line left on the backing under the lifted corner
      ctx.save(); const T = new Path2D(); T.moveTo(A[0], A[1]); T.lineTo(B[0], B[1]); T.lineTo(Cn[0] - n[0] * 40, Cn[1] - n[1] * 40); T.closePath(); ctx.clip(T);
      ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fill(p); ctx.strokeStyle = CUT; ctx.lineWidth = 2.5; ctx.stroke(p); ctx.restore();
      // the flap, folded back over the face, with its shadow
      const Cp = [A[0] + B[0] - Cn[0], A[1] + B[1] - Cn[1]], tipR = Math.min(r * 0.8, 18);
      const flap = (ox, oy) => { const f = new Path2D(); f.moveTo(A[0] + ox * 0.2, A[1] + oy * 0.2); f.lineTo(B[0] + ox * 0.2, B[1] + oy * 0.2); f.arcTo(Cp[0] + ox, Cp[1] + oy, A[0] + ox, A[1] + oy, tipR); f.lineTo(A[0] + ox * 0.2, A[1] + oy * 0.2); f.closePath(); return f; };
      ctx.fillStyle = "rgba(20,36,70,0.2)"; ctx.fill(flap(n[0] * 7, n[1] * 9));
      const g = ctx.createLinearGradient((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Cp[0], Cp[1]); g.addColorStop(0, "#f7f9fb"); g.addColorStop(1, "#d9e0e7");
      const f = flap(0, 0); ctx.fillStyle = g; ctx.fill(f); ctx.strokeStyle = "rgba(29,34,80,0.22)"; ctx.lineWidth = 2; ctx.stroke(f);
    }
    ctx.restore();
  }
  // a pill sticker with a word on it; returns its width. x is the left edge, y the middle.
  function pill(ctx, str, x, y, size, col, o) {
    o = o || {}; ctx.font = fr(size, o.wt || 600); const tw = Math.min(ctx.measureText(str).width, o.maxW ? o.maxW - size * 1.1 : 1e9), h = Math.round(size * 1.62), w = tw + size * 1.1;
    const p = rrectP(x, y - h / 2, w, h, h / 2);
    die(ctx, p, col, { b: o.b == null ? Math.max(6, size * 0.2) : o.b, lift: o.lift == null ? 5 : o.lift });
    ctx.fillStyle = o.txt || onOf(col); ctx.textAlign = "left"; ctx.fillText(str, x + size * 0.55, y + size * 0.35, tw + 1);
    return w;
  }

  // ── lettering ──
  // die-cut word sticker: the white border follows the letters. Strokes every line's contour before any face.
  function wordSticker(ctx, lines, x, ys, size, col, o) {
    o = o || {}; const b = o.b || Math.max(7, size * 0.28), lift = o.lift == null ? Math.max(4, size * 0.06) : o.lift, wt = o.wt || 700;
    ctx.save(); ctx.font = fr(size, wt); ctx.textAlign = o.align || "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.miterLimit = 2;
    const each = fn => lines.forEach((l, i) => fn(l, x, ys[i]));
    if (lift) { ctx.strokeStyle = SH; ctx.lineWidth = 2 * b + 3.5; each((l, lx, ly) => ctx.strokeText(l, lx + lift * 0.4, ly + lift)); }
    ctx.strokeStyle = CUT; ctx.lineWidth = 2 * b + 3.5; each((l, lx, ly) => ctx.strokeText(l, lx, ly));
    ctx.strokeStyle = WHITE; ctx.lineWidth = 2 * b; each((l, lx, ly) => ctx.strokeText(l, lx, ly));
    ctx.fillStyle = col; each((l, lx, ly) => ctx.fillText(l, lx, ly));
    ctx.restore();
  }
  // alphabet stickers: every character its own sticker, a little turned, the colours taking turns
  const DIGS = [V.cherry, V.cobalt, V.grape, V.tang, V.leaf];
  function alphaLayout(ctx, str, size) {
    ctx.font = fr(REF, 700); const chars = [...String(str)], k = size / REF, b = size * 0.13, gap = b * 0.3;
    const ws = chars.map(ch => ctx.measureText(ch).width * k);
    return { chars, ws, b, gap, w: ws.reduce((a, v) => a + v, 0) + gap * Math.max(0, chars.length - 1) };
  }
  // the biggest size (a multiple of 4, from min to size) at which the stickers, borders included, fit in maxW
  function alphaFit(ctx, str, maxW, size, min) { const L = alphaLayout(ctx, str, REF), per = (L.w + 2 * L.b) / REF; return Math.max(min || 60, Math.min(size, Math.floor(maxW / per / 4) * 4)); }
  function alpha(ctx, str, x, y, size, o) {
    o = o || {}; const L = alphaLayout(ctx, str, size), cols = o.cols || DIGS, r = o.rnd || K.rng("alpha" + str);
    let gx = o.align === "center" ? x - L.w / 2 : o.align === "right" ? x - L.w : x;
    ctx.save(); ctx.font = fr(size, 700); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.miterLimit = 2;
    L.chars.forEach((ch, i) => {
      const w = L.ws[i], col = cols[(i + (o.shift || 0)) % cols.length], rot = Math.round((r() - 0.5) * 4) / 4 * (o.tilt == null ? 0.12 : o.tilt), dy = (r() - 0.5) * size * (o.bob == null ? 0.04 : o.bob);
      if (ch !== " ") {
        ctx.save(); ctx.translate(gx + w / 2, y - size * 0.36 + dy); ctx.rotate(rot); ctx.translate(-w / 2, size * 0.36);
        const lift = Math.max(5, size * 0.035);
        ctx.strokeStyle = SH; ctx.lineWidth = 2 * L.b + 4; ctx.strokeText(ch, lift * 0.4, lift);
        ctx.strokeStyle = CUT; ctx.lineWidth = 2 * L.b + 4; ctx.strokeText(ch, 0, 0);
        ctx.strokeStyle = ctx.fillStyle = WHITE; ctx.lineWidth = 2 * L.b; ctx.strokeText(ch, 0, 0);
        ctx.fillStyle = col; ctx.fillText(ch, 0, 0);
        ctx.restore();
      }
      gx += w + L.gap;
    });
    ctx.restore();
    return L.w;
  }

  // ── text helpers ──
  // Text is measured once at a reference size and scaled. Trying size after size would make the browser build a font for
  // every one of them, and that is what makes a card slow the first time it is drawn.
  const REF = 100;
  function wref(ctx, str, w) { ctx.font = fr(REF, w); return ctx.measureText(str).width; }
  // the biggest even size from min to size at which str fits in maxW; leaves ctx.font set to it
  function sz(ctx, str, maxW, size, w, min) {
    const r = wref(ctx, str, w) / REF; let s = Math.round(size);
    if (r * s > maxW) s = Math.max(min || 20, Math.floor(maxW / r / 2) * 2);
    ctx.font = fr(s, w); return s;
  }
  // how many lines str wraps to at this size, and whether every word fits on a line
  function wrapsAt(ctx, str, maxW, size, w) {
    ctx.font = fr(REF, w); const k = size / REF, sp = ctx.measureText(" ").width * k, lim = maxW * 0.985; let n = 1, cur = 0, ok = true;
    for (const wd of String(str).split(/\s+/)) { const ww = ctx.measureText(wd).width * k; if (ww > lim) ok = false; if (cur && cur + sp + ww > lim) { n++; cur = ww; } else cur = cur ? cur + sp + ww : ww; }
    return { n, ok };
  }
  function fitLines(ctx, str, maxW, n, size, w, min) {
    let s = Math.round(size / 2) * 2;
    while (s > min) { const r = wrapsAt(ctx, str, maxW, s, w); if (r.n <= n && r.ok) break; s -= 2; }
    ctx.font = fr(s, w); return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  // a name on at most two lines; a name with a word too long for a line (most usernames) is broken between characters
  function nameLines(ctx, str, maxW) {
    const fl = fitLines(ctx, str, maxW, 2, 76, 600, 40);
    if (wrapsAt(ctx, str, maxW, fl.s, 600).ok) return fl;
    const s = Math.max(30, Math.min(76, Math.floor(maxW * 2 * 0.94 / (wref(ctx, str, 600) / REF) / 2) * 2)); ctx.font = fr(s, 600);
    const ls = [""]; for (const ch of [...String(str)]) { const t = ls[ls.length - 1] + ch; if (ctx.measureText(t).width > maxW && ls[ls.length - 1]) ls.push(ch); else ls[ls.length - 1] = t; }
    if (ls.length > 2) { ls.length = 2; let l = ls[1]; while (ctx.measureText(l + "…").width > maxW && l.length) l = l.slice(0, -1); ls[1] = l + "…"; }
    return { s, ls };
  }
  // letter-spaced caps, one character at a time
  function spaced(ctx, str, x, y, gap, align) {
    const ch = [...str], ws = ch.map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (ch.length - 1);
    let cx = align === "center" ? x - tot / 2 : align === "right" ? x - tot : x; const al = ctx.textAlign; ctx.textAlign = "left";
    ch.forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + gap; }); ctx.textAlign = al; return tot;
  }

  // ── the sheet ──
  function frame(ctx, k) {
    const sky = k.bg === C.lilac, base = k.bg, grid = sky ? GRID.sky : GRID.mint;
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    // the printed grid (fine lines every 40 px, a stronger one every fourth)
    const X0 = 26, Y0 = 26, X1 = W - 26, Y1 = H - 26, step = 40, RR = 34;
    ctx.save(); ctx.strokeStyle = grid; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = X0 + 20; x < X1; x += step) { ctx.moveTo(x, Y0); ctx.lineTo(x, Y1); }
    for (let y = Y0 + 20; y < Y1; y += step) { ctx.moveTo(X0, y); ctx.lineTo(X1, y); }
    ctx.stroke();
    ctx.strokeStyle = K.mix(grid, NAVY, 0.1); ctx.lineWidth = 3; ctx.beginPath();
    for (let x = X0 + 20; x < X1; x += step * 4) { ctx.moveTo(x, Y0); ctx.lineTo(x, Y1); }
    for (let y = Y0 + 20; y < Y1; y += step * 4) { ctx.moveTo(X0, y); ctx.lineTo(X1, y); }
    ctx.stroke();
    // the plain margin outside the sheet's cut line: four strips and the four rounded corners
    ctx.fillStyle = K.mix(base, NAVY, 0.06);
    ctx.fillRect(0, 0, W, Y0); ctx.fillRect(0, Y1, W, H - Y1); ctx.fillRect(0, Y0, X0, Y1 - Y0); ctx.fillRect(X1, Y0, W - X1, Y1 - Y0);
    const cn = new Path2D();
    [[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X1, Y1, -1, -1], [X0, Y1, 1, -1]].forEach(([x, y, dx, dy]) => { cn.moveTo(x - dx, y - dy); cn.lineTo(x + dx * RR, y - dy); cn.lineTo(x + dx * RR, y); cn.arcTo(x, y, x, y + dy * RR, RR); cn.lineTo(x - dx, y + dy * RR); cn.closePath(); });
    ctx.fill(cn);
    ctx.strokeStyle = "rgba(29,34,80,0.32)"; ctx.lineWidth = 2.5; ctx.stroke(rrectP(X0, Y0, X1 - X0, Y1 - Y0, RR)); ctx.restore();
    progress(ctx, k); headline(ctx, k); footer(ctx, k);
  }
  // progress: a strip of little colour-code dots, the ones up to this card stuck on, the rest still to come
  function progress(ctx, k) {
    const n = Math.max(1, k.total || 1), step = Math.min(58, (W - 2 * M - 40) / n), x0 = W / 2 - step * (n - 1) / 2, cols = [V.cherry, V.tang, V.sun, V.leaf, V.sky, V.cobalt, V.grape, V.bubble];
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step, y = 70, r = i === k.idx ? 17 : 13, p = circleP(x, y, r);
      if (i <= k.idx) die(ctx, p, cols[i % cols.length], { b: 5, lift: 3 });
      else { ctx.save(); ctx.strokeStyle = "rgba(29,34,80,0.38)"; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.stroke(circleP(x, y, r + 5)); ctx.restore(); }
    }
  }
  function headline(ctx, k) {
    ctx.save(); ctx.fillStyle = NAVY; ctx.textAlign = "center";
    const s = sz(ctx, k.head, W - 2 * M - 20, 34, 600, 24);
    if (ctx.measureText(k.head).width > W - 2 * M - 20) K.lines(ctx, k.head, W - 2 * M - 20, 2).forEach((l, i) => ctx.fillText(l, W / 2, 132 + i * s * 1.2));
    else ctx.fillText(k.head, W / 2, 140);
    ctx.restore();
  }
  function footer(ctx, k) {
    const clean = k.opts.clean, str = clean ? "FicWrapped" : "ficwrapped.yansquared.com", fs = clean ? 30 : 38;
    ctx.save(); ctx.font = fr(fs, 600); const tw = ctx.measureText(str).width, w = tw + 90, h = clean ? 62 : 76, x = W / 2 - w / 2 + 16, y = H - 58 - h;
    die(ctx, rrectP(x, y, w, h, h / 2), c => { c.fillStyle = WHITE; c.fill(rrectP(x, y, w, h, h / 2)); c.strokeStyle = V.cobalt; c.lineWidth = 3; c.stroke(rrectP(x + 8, y + 8, w - 16, h - 16, h / 2 - 8)); }, { b: 0, lift: 5 });
    ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.fillText(str, x + w / 2, y + h / 2 + fs * 0.35);
    star(ctx, x - 6, y + h / 2, clean ? 30 : 36, V.sun, { rot: -0.2, lift: 4 });
    ctx.restore();
  }

  // ── a card title: a die-cut word sticker, one line, or two if it must ──
  const TITLE = [V.cobalt, V.cherry, V.grape];
  const HLAD = [92, 84, 76, 70, 64, 58, 52, 48];
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M - 20, col = (k && k.titleCol) || TITLE[Math.max(0, k ? k.idx : 0) % 3];
    const r = wref(ctx, str, 700) / REF;
    // sizes come from a short ladder, so the headings on different cards share the browser's cached lettering
    const snap = s => HLAD.find(v => v <= s) || 48;
    if (r * 70 <= maxW || one) {
      const s = snap(Math.max(one ? 48 : 70, Math.min(92, maxW / r)));
      wordSticker(ctx, [str], M + 6, [y], s, col); return y + Math.round(s * 1.12);
    }
    const f0 = fitLines(ctx, str, maxW, 2, 88, 700, 52), s2 = snap(f0.s); ctx.font = fr(s2, 700);
    const fl = { s: s2, ls: s2 === f0.s ? f0.ls : K.lines(ctx, str, maxW, 2) }, lh = Math.round(fl.s * 1.12);
    wordSticker(ctx, fl.ls, M + 6, fl.ls.map((l, i) => y + i * lh), fl.s, col);
    return y + fl.ls.length * lh;
  }

  // decorative stickers: [kind, x, y, size, colour, options]
  function deco(ctx, list) {
    list.forEach(([kind, x, y, s, col, op]) => {
      op = op || {};
      if (kind === "star") star(ctx, x, y, s, col, op);
      else if (kind === "sparkle") sparkle(ctx, x, y, s, col, op);
      else if (kind === "heart") heart(ctx, x, y, s, col, op);
      else if (kind === "berry") berry(ctx, x, y, s, op);
      else if (kind === "planet") planet(ctx, x, y, s, col, op.ring || V.sun, op);
      else if (kind === "moon") moon(ctx, x, y, s, col, op);
      else if (kind === "bolt") bolt(ctx, x, y, s, col, op);
      else if (kind === "cherries") cherries(ctx, x, y, s, op);
      else if (kind === "flower") flower(ctx, x, y, s, col, op.mid || V.sun, op);
      else if (kind === "ghost") ghost(ctx, op.circle ? circleP(x, y, s) : starP(x, y, s, 0.55, 5, -Math.PI / 2 + (op.rot || 0)));
    });
  }
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;

  // ── cover: the owner's name label, the year in alphabet stickers, a die-cut "on AO3, wrapped." ──
  function cover(ctx, st, o, k) {
    const writer = isW(st), cx = W / 2;
    const nm = o.user ? `${o.user}'s` : "Your";
    const fl = nameLines(ctx, nm, W - 2 * M - 150), nlh = Math.round(fl.s * 1.16);
    ctx.font = fr(fl.s, 600); const tw = Math.max(...fl.ls.map(l => ctx.measureText(l).width));
    const lw = Math.min(W - 2 * M - 30, tw + 130), lh = 64 + fl.ls.length * nlh, ly = 236;
    const yr = st.year === "all" ? "Ever" : String(st.year), ys = alphaFit(ctx, yr, W - 2 * M + 60, 360, 160);
    const wTxt = writer ? "on AO3, written." : "on AO3, wrapped.", ws = sz(ctx, wTxt, W - 2 * M - 60, 84, 700, 50);
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${plural(st.works, "fic")}, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    const sw = W - 2 * M - 40; ctx.font = fr(46, 500); const sl = K.lines(ctx, line, sw - 110, 3), sh = 70 + sl.length * 60;
    // stack it all, then share the spare height between the gaps
    const hYear = ys * 0.98, hWord = ws * 1.3, DECO = 240, gaps = [44, 40, 60, 46], weight = [0.18, 0.12, 0.45, 0.25];
    const spare = Math.max(0, 1745 - ly - (lh + hYear + hWord + sh + DECO + gaps.reduce((a, b) => a + b, 0)));
    const g = gaps.map((v, i) => v + spare * weight[i]);
    const yb = ly + lh + g[0] + ys * 0.85, wb = yb + ys * 0.13 + g[1] + ws * 0.9, sy = wb + ws * 0.4 + g[2], by = sy + sh + g[3] + DECO / 2;
    label(ctx, cx - lw / 2, ly, lw, lh, { rot: -0.025, edge: V.cherry, draw: c => { c.fillStyle = NAVY; c.textAlign = "center"; c.font = fr(fl.s, 600); fl.ls.forEach((l, i) => c.fillText(l, cx, ly + 30 + fl.s * 0.8 + i * nlh, lw - 90)); c.textAlign = "left"; } });
    star(ctx, cx - lw / 2 - 4, ly + 6, 54, V.sun, { face: true, rot: -0.15 });
    alpha(ctx, yr, cx, yb, ys, { align: "center", rnd: K.rng("cover-year" + yr), cols: [V.cherry, V.cobalt, V.grape, V.tang] });
    wordSticker(ctx, [wTxt], cx, [wb], ws, V.cobalt, { align: "center" });
    // the year's numbers on a label, peeled at one corner
    label(ctx, cx - sw / 2, sy, sw, sh, { rot: 0.018, peel: "br", edge: V.sky, draw: c => { c.fillStyle = NAVY; c.font = fr(46, 500); c.textAlign = "center"; sl.forEach((l, i) => c.fillText(l, cx, sy + 36 + 46 * 0.8 + i * 60)); c.textAlign = "left"; } });
    // a sheet's worth of extras round the edges
    const mid = (wb + ws * 0.4 + sy) / 2;
    if (sy - (wb + ws * 0.4) > 150) deco(ctx, [["moon", 205, mid + 4, 48, V.sun, { face: true }], ["sparkle", 330, mid - 22, 26, V.sky], ["heart", 760, mid + 8, 50, V.bubble], ["sparkle", 870, mid - 12, 30, V.leaf], ["star", 470, mid + 14, 30, V.tang, { rot: 0.3 }]]);
    deco(ctx, [["ghost", 150, by - 6, 62, null, { rot: 0.2 }], ["berry", 330, by - 6, 196, null, { face: true }], ["planet", 610, by + 8, 74, V.grape, { face: true, ring: V.sun }],
      ["cherries", 872, by - 18, 176], ["sparkle", 958, yb - ys * 0.86, 40, V.sky], ["sparkle", 116, yb + 30, 34, V.bubble], ["bolt", 940, wb + 20, 124, V.tang, {}],
      ["star", 136, wb - 4, 46, WHITE, { holo: true, rot: 0.2 }], ["heart", 770, ly + lh + 16, 50, V.cherry]]);
    return backCol(k);
  }

  // ── shared bits for the cards ──
  const RCOL = { "General Audiences": V.leaf, "Teen And Up Audiences": V.sun, "Mature": V.tang, "Explicit": V.cherry, "Not Rated": "#aaa6cc" };
  const RCODE = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  const RING = [V.cobalt, V.cherry, V.grape, V.tang, V.leaf, V.sky, V.bubble, V.sun];
  const shortF = f => (typeof FW !== "undefined" && FW.shortFandom ? FW.shortFandom(f) : f);
  function note(ctx, str, y, w) { ctx.save(); ctx.fillStyle = NAVY; ctx.globalAlpha = 0.86; ctx.font = fr(28, 500); K.text(ctx, str, M, y, w || W - 2 * M, 38, 3); ctx.restore(); }
  // a subtitle printed on the backing; gives back the baseline of its last line
  function sub(ctx, str, y, size, w) {
    ctx.save(); ctx.fillStyle = NAVY; const fl = fitLines(ctx, str, w || W - 2 * M, 2, size || 40, 500, 30), lh = Math.round(fl.s * 1.22);
    ctx.font = fr(fl.s, 500); fl.ls.forEach((l, i) => ctx.fillText(l, M, y + i * lh)); ctx.restore(); return y + (fl.ls.length - 1) * lh;
  }
  // a count printed on a sticker: the number big, its unit small under it, centred on x, cy
  function valueOn(ctx, val, unit, x, cy, maxW, vsize, col, usize) {
    vsize = Math.round(vsize / 4) * 4; const vs = sz(ctx, val, maxW, vsize, 700, 18), us = unit ? Math.round((usize || Math.max(20, Math.min(32, vsize * 0.4))) / 2) * 2 : 0, h = vs * 0.72 + (unit ? us * 1.15 + 4 : 0), top = cy - h / 2;
    ctx.fillStyle = col; ctx.textAlign = "center"; ctx.font = fr(vs, 700); ctx.fillText(val, x, top + vs * 0.72);
    if (unit) { ctx.font = fr(us, 600); ctx.fillText(unit, x, top + vs * 0.72 + 4 + us * 1.02, maxW + 10); }
    ctx.textAlign = "left"; return vs;
  }
  // a round dot sticker with a count on it
  function dot(ctx, x, y, r, col, val, unit, o) {
    o = o || {}; const p = circleP(x, y, r), txt = o.holo ? NAVY : onOf(col);
    die(ctx, p, c => { c.fillStyle = col; c.fill(p); if (o.holo) holo(c, p, x - r, y - r, x + r, y + r); else shine(c, x, y, r * 0.76, Math.PI * 1.12); }, { b: o.b || Math.max(9, r * 0.12), lift: o.lift });
    if (o.mon) { ctx.fillStyle = txt; ctx.textAlign = "center"; ctx.font = fr(o.ms || 24, 600); spaced(ctx, o.mon, x, y - r * 0.44, 3, "center"); ctx.textAlign = "left"; }
    if (val != null) valueOn(ctx, val, unit, x, y + (o.mon ? r * 0.16 : 0), r * 1.42, o.vs || r * 0.6, txt);
  }
  // a rounded star sticker with a count on it
  function starCount(ctx, x, y, r, col, val, unit, o) {
    o = o || {}; const p = starP(x, y, r, 0.56, 5, -Math.PI / 2 + (o.rot || 0)), txt = onOf(col);
    die(ctx, p, c => { c.fillStyle = c.strokeStyle = col; c.lineWidth = r * 0.16; c.stroke(p); c.fill(p); shine(c, x, y, r * 0.52, Math.PI * 1.02); }, { b: Math.max(9, r * 0.12), round: r * 0.08, lift: o.lift });
    valueOn(ctx, val, unit, x, y + r * 0.1, r * 0.86, r * 0.5, txt, Math.max(18, r * 0.17));
  }
  // a flower sticker with a count in its middle
  function flowerCount(ctx, x, y, r, col, val, unit) {
    const p = flowerP(x, y, r, 8, null, 0.3), mr = r * 0.7 * 0.95 - 4;
    die(ctx, p, c => { c.fillStyle = col; c.fill(p); c.fillStyle = WHITE; c.fill(circleP(x, y, mr)); c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([7, 6]); c.stroke(circleP(x, y, mr - 9)); c.setLineDash([]); }, { b: Math.max(9, r * 0.11) });
    valueOn(ctx, val, unit, x, y, mr * 1.5, mr * 0.8, NAVY, Math.max(18, mr * 0.28));
  }
  // two overlapping dot stickers for a ship, the count on the front one
  // the two stickers sit on a diagonal, the second one stuck half over the first
  function pairCount(ctx, x, y, r, cols, val, unit) {
    const ax = x - r * 0.3, ay = y - r * 0.22, bx = x + r * 0.3, by = y + r * 0.22, pa = circleP(ax, ay, r), pb = circleP(bx, by, r);
    die(ctx, pa, c => { c.fillStyle = cols[0]; c.fill(pa); shine(c, ax, ay, r * 0.74, Math.PI * 1.12); }, { b: Math.max(8, r * 0.12) });
    die(ctx, pb, c => { c.fillStyle = cols[1]; c.fill(pb); }, { b: Math.max(8, r * 0.12), lift: 5 });
    valueOn(ctx, val, unit, bx, by, r * 1.4, r * 0.62, onOf(cols[1]));
    heart(ctx, x + r * 0.5, y - r * 0.92, Math.max(30, r * 0.46), V.bubble, { lift: 3 });
  }
  // a big count in alphabet stickers, fitted to maxW, left-aligned at x (or centred)
  function bigNum(ctx, str, x, y, maxW, size, o) { const s = alphaFit(ctx, str, maxW, size, 90); alpha(ctx, str, x, y, s, o); return s; }

  // ── ranked lists: a sticker per entry, as big as its count, the name on a label beside it ──
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n || 5); if (!items.length) return y;
    const id = k ? k.id : "", kind = /ship/.test(id) ? "pair" : /char/.test(id) ? "flower" : "dot";
    const n = items.length, max = Math.max(1, items[0].n), bottom = 1730;
    const PAIRS = [[V.cherry, V.cobalt], [V.grape, V.sun], [V.tang, V.sky], [V.leaf, V.bubble], [V.cobalt, V.tang]], COLS = [V.cobalt, V.cherry, V.grape, V.tang, V.leaf];
    const unitOf = it => it.n === 1 ? o.unit : o.unit + "s", maxL = kind === "pair" ? 3 : 2;
    const rOf = (it, a, b) => a + (b - a) * Math.sqrt(it.n / max), wide = kind === "pair" ? 2.62 : 2;
    const put = (i, it, x, cy, r) => {
      const val = K.fmt(it.n), u = unitOf(it);
      if (kind === "pair") pairCount(ctx, x, cy, r, PAIRS[i % 5], val, u);
      else if (kind === "flower") flowerCount(ctx, x, cy, r, COLS[i % 5], val, u);
      else dot(ctx, x, cy, r, COLS[i % 5], val, u);
    };
    const keyline = i => kind === "pair" ? PAIRS[i % 5][1] : COLS[i % 5];
    // the biggest even name size (from start down to 34) at which every name wraps into ml lines without cutting a word
    const nameSize = (start, w, ml) => { let ns = Math.round(start / 2) * 2; while (ns > 34 && items.some(it => { const r = wrapsAt(ctx, o.label(it), w, ns, 600); return r.n > ml || !r.ok; })) ns -= 2; return ns; };
    const nLines = (it, w, ns, ml) => Math.min(ml, wrapsAt(ctx, o.label(it), w, ns, 600).n);
    const nameLabel = (i, it, x, ty, w, h, ns, ls, lh, rot, center) => label(ctx, x, ty, w, h, { rot, edge: keyline(i), r: 22, draw: c => {
      c.fillStyle = keyline(i) === V.sun ? NAVY : K.mix(keyline(i), NAVY, 0.25); c.font = fr(24, 600); c.textAlign = center ? "center" : "left"; spaced(c, `NO. ${i + 1}`, center ? x + w / 2 : x + 34, ty + 50, 3, center ? "center" : "left");
      c.fillStyle = NAVY; c.font = fr(ns, 600); ls.forEach((l, j) => c.fillText(l, center ? x + w / 2 : x + 34, ty + 62 + ns * 0.82 + j * lh, w - 60)); c.textAlign = "left"; } });
    if (n === 1) {
      // just one: a big sticker in the middle, its label under it
      const it = items[0], cw = W - 2 * M, rmax = kind === "pair" ? 120 : 170;
      const ns = nameSize(o.size * 1.2, cw - 70, 3); ctx.font = fr(ns, 600);
      const ls = K.lines(ctx, o.label(it), cw - 70, 3), lh = Math.round(ns * 1.14);
      const th = 62 + ls.length * lh + 34, sh = 2 * rmax + 40, tot = sh + 50 + th, top = y + Math.max(0, (bottom - y - tot) * 0.4), cy = top + rmax + 14;
      put(0, it, W / 2, cy, rmax);
      nameLabel(0, it, M, top + sh + 50, cw, th, ns, ls, lh, -0.012, true);
      return top + tot;
    }
    // three to five: a zigzag down the sheet. Stickers take turns left and right, so a row's sticker can reach up and down
    // past its neighbours' labels; only a sticker and the label on its own side of the next row must clear each other.
    const grow = n === 2 ? 1.3 : n === 3 ? 1.2 : n === 4 ? 1.1 : 1;
    let rmax = kind === "pair" ? Math.min(112, 100 * grow) : 130 * grow, rmin = (kind === "pair" ? 66 : 80) * Math.min(grow, 1.15), ns0 = o.size * 0.9, L = null;
    const ext = r => kind === "pair" ? r * 1.24 + 14 : r + Math.max(9, r * 0.12) + 6;
    for (let t = 0; t < 18; t++) {
      const sw = wide * rmax + 34, lw = W - 2 * M - sw - 20, ns = nameSize(ns0, lw - 64, maxL), lh = Math.round(ns * 1.14);
      const rows = items.map(it => { const r = rOf(it, rmin, rmax), th = 62 + nLines(it, lw - 64, ns, maxL) * lh + 28; return { r, th, e: ext(r) }; });
      const gap = 18, pitch = rows.slice(1).map((b, i) => { const a = rows[i]; return Math.max(a.e + b.th / 2, a.th / 2 + b.e, (a.th + b.th) / 2) + gap; });
      const top = Math.max(rows[0].e, rows[0].th / 2), bot = Math.max(rows[n - 1].e, rows[n - 1].th / 2), tot = top + pitch.reduce((a, b) => a + b, 0) + bot;
      L = { sw, lw, ns, lh, rows, pitch, top, tot };
      if (y + tot <= bottom) break;
      rmax *= 0.95; rmin *= 0.95; ns0 = Math.max(30, ns0 - 2);
    }
    let cy = y + Math.max(0, Math.min(240, (bottom - y - L.tot) * 0.4)) + L.top;
    ctx.font = fr(L.ns, 600); L.rows.forEach((R, i) => { R.ls = K.lines(ctx, o.label(items[i]), L.lw - 64, maxL); });
    items.forEach((it, i) => {
      const R = L.rows[i], left = i % 2 === 0, sx = left ? M + L.sw / 2 - 6 : W - M - L.sw / 2 + 6, lx = left ? M + L.sw + 20 : M;
      nameLabel(i, it, lx, cy - R.th / 2, L.lw, R.th, L.ns, R.ls, L.lh, left ? 0.01 : -0.01, false);
      put(i, it, sx, cy, R.r);
      if (i < n - 1) cy += L.pitch[i];
    });
    return cy + Math.max(L.rows[n - 1].e, L.rows[n - 1].th / 2);
  }
  const sofar = st => st.year === "all" ? "so far" : "this year";
  function fandoms(ctx, st, o, k) {
    heading(ctx, isW(st) ? "Where you wrote" : "Where you lived", 330, k);
    sub(ctx, `${plural(st.fandoms.length, "fandom")} ${sofar(st)}`, 420);
    rank(ctx, st.fandoms, 500, NAVY, WHITE, { n: 5, label: x => x.short, unit: isW(st) ? "work" : "fic", size: 54 }, k);
    return backCol(k);
  }
  function ships(ctx, st, o, k) {
    heading(ctx, isW(st) ? "The ships you wrote" : "The ships you sailed", 330, k);
    rank(ctx, st.ships, 470, NAVY, WHITE, { n: 5, label: x => x.name, unit: isW(st) ? "work" : "fic", size: 50 }, k);
    return backCol(k);
  }
  function characters(ctx, st, o, k) {
    const y = heading(ctx, isW(st) ? "Who you wrote about" : "Who you kept coming back to", 330, k);
    rank(ctx, st.chars, Math.max(470, y + 40), NAVY, WHITE, { n: 5, label: x => x.name, unit: isW(st) ? "work" : "fic", size: 54 }, k);
    return backCol(k);
  }

  // ── numbers: the big count in alphabet stickers, four badges round it ──
  function badge(ctx, x, y, w, h, col, val, lab, o) {
    o = o || {}; const txt = onOf(col), cx = x + w / 2;
    label(ctx, x, y, w, h, { fill: col, rot: o.rot || 0, r: 30, peel: o.peel, lift: 8, draw: c => {
      shine(c, x + 46, y + 46, 26, Math.PI * 1.05);
      c.fillStyle = txt; c.textAlign = "center"; const vs = sz(c, val, w - 60, o.vs || 74, 700, 30); c.fillText(val, cx, y + h * 0.5 + vs * 0.18);
      c.font = fr(30, 500); const ls = K.lines(c, lab, w - 50, 2); ls.forEach((l, i) => c.fillText(l, cx, y + h * 0.5 + vs * 0.18 + 46 + i * 36)); c.textAlign = "left"; } });
  }
  function numbersCard(ctx, st, k, lead, big, unit, rows, foot) {
    const cx = W / 2;
    ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = fr(56, 600); ctx.fillText(lead, cx, 330); ctx.textAlign = "left";
    const s = bigNum(ctx, big, cx, 640, W - 2 * M + 40, 300, { align: "center", rnd: K.rng("num" + big), cols: [V.cherry, V.cobalt, V.grape, V.tang, V.leaf] });
    const ub = 640 + s * 0.13 + 108; ctx.font = fr(64, 700); const us = sz(ctx, unit, W - 2 * M - 60, 64, 700, 40);
    wordSticker(ctx, [unit], cx, [ub], us, V.cherry, { align: "center" });
    const gx = 30, bw = (W - 2 * M - gx) / 2, bh = 268, y0 = Math.max(ub + 76, 890), COLS = [V.cobalt, V.sun, V.grape, V.leaf];
    rows.forEach(([v, l], i) => badge(ctx, M + (i % 2) * (bw + gx), y0 + Math.floor(i / 2) * (bh + 44), bw, bh, COLS[i], v, l, { rot: [-0.025, 0.02, 0.018, -0.022][i], peel: i === 3 ? "br" : null, vs: v.length > 9 ? 64 : 80 }));
    const yb = y0 + 2 * bh + 44;
    deco(ctx, [["sparkle", 112, 300, 34, V.sky], ["star", 968, 318, 44, V.sun, { face: true, rot: 0.2 }], ["heart", 110, ub - 20, 46, V.bubble], ["bolt", 975, ub - 40, 110, V.tang],
      ["star", 980, yb + 60, 42, WHITE, { holo: true, rot: -0.1 }], ["sparkle", 120, yb + 56, 30, V.grape]]);
    note(ctx, foot, Math.max(yb + 130, 1630));
    return backCol(k);
  }
  function numbers(ctx, st, o, k) {
    return numbersCard(ctx, st, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]],
      K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    return numbersCard(ctx, st, k, "You wrote", K.fmt(st.words), all ? "words on AO3" : `words in ${st.year}`,
      [[K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
      all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // ── months: a sticker chart, one round sticker per month as big as its count; an empty month is an empty spot ──
  const MCOL = [V.cherry, V.tang, V.sun, V.leaf, V.sky, V.cobalt, V.grape, V.bubble, V.cherry, V.tang, V.leaf, V.cobalt];
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), max = Math.max(0, ...ms), b = max > 0 ? (ms[st.busiest] === max ? st.busiest : ms.indexOf(max)) : -1, all = st.year === "all";
    heading(ctx, all ? "Month by month" : "Your reading year", 330, k, true);
    const sb = sub(ctx, b < 0 ? K.lx("No visit dates to sort by month.") : `${all ? "Across the years, " : ""}${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, 412, 40);
    const top = sb + 50, bottomY = 1572, cw = (W - 2 * M) / 3, ch = (bottomY - top) / 4, rmax = Math.min(112, ch / 2 - 18), rmin = rmax * 0.66, mfs = Math.round(Math.max(24, rmax * 0.27) / 2) * 2;
    ms.forEach((n, i) => {
      const cx = M + cw * (i % 3 + 0.5), cy = top + ch * (Math.floor(i / 3) + 0.5), mon = K.MONTHS[i].toUpperCase();
      if (n > 0) dot(ctx, cx, cy, rmin + (rmax - rmin) * Math.sqrt(n / max), MCOL[i], K.fmt(n), n === 1 ? "fic" : "fics", { mon, vs: rmax * 0.56, ms: mfs });
      else {
        const r = rmin + 6; ghost(ctx, circleP(cx, cy, r + 12));
        ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = fr(mfs, 600); spaced(ctx, mon, cx, cy - r * 0.44, 3, "center");
        valueOn(ctx, "0", "fics", cx, cy + r * 0.16, r * 1.4, rmax * 0.56, NAVY); ctx.textAlign = "left";
      }
    });
    // the biggest month wears the card's one small holo sticker
    if (b >= 0) { const cx = M + cw * (b % 3 + 0.5), cy = top + ch * (Math.floor(b / 3) + 0.5), r = rmax; star(ctx, cx + r * 0.8, cy - r * 0.74, 36, WHITE, { holo: true, rot: 0.25, lift: 4 }); }
    note(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), 1640);
    return backCol(k);
  }

  // ── ratings: five star stickers, each as big as its count ──
  function ratings(ctx, st, o, k) {
    const writer = isW(st), base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    const y = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k);
    const rs = st.ratings.slice(0, 5), max = Math.max(1, ...rs.map(r => r.n));
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`);
    // a zigzag of star stickers down the sheet, each as big as its count, a name label stuck across its lower points
    const RMAX = 150, RMIN = 84, top = Math.max(y + 24, 440), bottom = cats.length ? 1478 : 1700;
    const step = Math.min(215, (bottom - top - RMAX - 0.8 * RMAX - 44) / Math.max(1, rs.length - 1)), xs = [M + 214, W - M - 214];
    const at = rs.map((r, i) => ({ r, i, x: xs[i % 2], cy: top + RMAX + i * step + (i === 0 ? 0 : 0), rad: r.n > 0 ? RMIN + (RMAX - RMIN) * Math.sqrt(r.n / max) : RMIN }));
    at.forEach(({ r, i, x, cy, rad }) => {
      if (r.n > 0) starCount(ctx, x, cy, rad, RCOL[r.name] || V.sky, K.fmt(r.n), r.n === 1 ? unit : unit + "s", { rot: (i % 2 ? 0.1 : -0.08) });
      else { ghost(ctx, starP(x, cy, rad + 12, 0.56, 5, -Math.PI / 2)); valueOn(ctx, "0", unit + "s", x, cy + rad * 0.1, rad * 0.86, rad * 0.5, NAVY, Math.max(18, rad * 0.17)); }
    });
    at.forEach(({ r, x, cy, rad }) => {
      const pct = base ? Math.round(r.n / base * 100) : 0, t = `${K.RSHORT[r.name] || r.name} · ${pct}%`;
      ctx.font = fr(34, 600); const tw = ctx.measureText(t).width + 37, lx = Math.max(M - 20, Math.min(W - M + 20 - tw, x - tw / 2));
      pill(ctx, t, lx, cy + rad * 0.8 + 8, 34, WHITE, { txt: NAVY, b: 0, lift: 4 });
    });
    if (cats.length) {
      let yy = 1580, x = M; ctx.fillStyle = NAVY; ctx.font = fr(32, 600); ctx.fillText("Categories", M, yy - 50);
      cats.forEach((c, i) => { ctx.font = fr(36, 600); const w = ctx.measureText(c).width + 40; if (x + w > W - M) { x = M; yy += 72; } if (yy > 1660) return; pill(ctx, c, x, yy, 36, RING[(i + 2) % RING.length]); x += w + 28; });
    }
    return backCol(k);
  }

  // ── tags: every tag a pill sticker, as big as how often it came up ──
  function tags(ctx, st, o, k) {
    heading(ctx, "Your tags, wrangled", 330, k, true);
    sub(ctx, isW(st) ? "The additional tags you used most" : "The additional tags you read most", 420);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), maxW = W - 2 * M, top = 520, bottom = 1560, r = K.rng("tags" + list.length);
    // each tag measured once at the reference size; the sizes are tried in arithmetic, and only the chosen one is set
    const refs = list.map(t => wref(ctx, t.name, 600) / REF), lim = maxW - 20;
    let f = list.length <= 5 ? 1.55 : list.length <= 9 ? 1.3 : 1.12, rows, hgt;
    for (;;) {
      const items = list.map((t, i) => {
        let s = Math.round((30 + 30 * Math.sqrt(t.n / max)) * f / 2) * 2; if (s * (refs[i] + 1.1) > lim) s = Math.max(26, Math.floor(lim / (refs[i] + 1.1) / 2) * 2);
        return { i, s, str: t.name, w: Math.min(lim, s * (refs[i] + 1.1)), h: Math.round(s * 1.62) };
      });
      rows = []; let cur = [], cw = 0;
      items.forEach(d => { if (cur.length && cw + 30 + d.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? 30 : 0) + d.w; cur.push(d); });
      if (cur.length) rows.push(cur);
      hgt = rows.reduce((a, row) => a + Math.max(...row.map(d => d.h)) + 34, 0);
      if (top + hgt <= bottom || f <= 0.6) break;
      f -= 0.05;
    }
    // a tag too long for a line even at the smallest size loses its end
    rows.forEach(row => row.forEach(d => {
      ctx.font = fr(d.s, 600); let str = d.str;
      if (ctx.measureText(str).width + d.s * 1.1 > lim) { while (ctx.measureText(str + "…").width + d.s * 1.1 > lim && str.length > 4) str = str.slice(0, -1); str = str.replace(/[\s,.;:-]+$/, "") + "…"; }
      d.str = str; d.w = ctx.measureText(str).width + d.s * 1.1;
    }));
    let y = top;
    rows.forEach(row => {
      const rh = Math.max(...row.map(d => d.h)), tw = row.reduce((a, d) => a + d.w, 0) + 30 * (row.length - 1); let x = W / 2 - tw / 2;
      row.forEach(d => {
        const rot = Math.round((r() - 0.5) * 2) * 0.022; ctx.save(); ctx.translate(x + d.w / 2, y + rh / 2); ctx.rotate(rot);
        pill(ctx, d.str, -d.w / 2, 0, d.s, RING[d.i % RING.length], { b: Math.max(7, d.s * 0.2) }); ctx.restore();
        x += d.w + 30;
      });
      y += rh + 34;
    });
    if (bottom - y > 160) deco(ctx, [["berry", 250, Math.min(1640, y + 120), 150, null, { face: true }], ["sparkle", 420, Math.min(1600, y + 70), 30, V.sky], ["planet", 820, Math.min(1640, y + 110), 60, V.cobalt, { ring: V.bubble }], ["star", 600, Math.min(1660, y + 130), 40, V.sun, { rot: 0.3 }]]);
    else deco(ctx, [["sparkle", 975, 430, 30, V.sky]]);
    return backCol(k);
  }

  // ── reader type: one big badge sticker ──
  function type(ctx, st, o, k) {
    const t = st.type, writer = isW(st), name = t.name.replace(/^The /, ""), cx = W / 2;
    ctx.font = fr(40, 600); const cap = writer ? "Your writer type" : "Your reader type", pw = ctx.measureText(cap).width + 44;
    // measure the label and the traits first, so the spare height can go between the pieces
    ctx.font = fr(40, 500); const tl0 = K.lines(ctx, t.line, W - 2 * M - 190, 4), lab0 = 70 + tl0.length * 52;
    let trRows = 0; { let x = M; ctx.font = fr(36, 600); t.traits.slice(0, 3).forEach((tr, i) => { const w = Math.min(W - 2 * M, ctx.measureText(tr).width + 40); if (!i || x + w > W - M) { trRows++; x = M; } x += w + 26; }); }
    const R = 326, need = 2 * R + 48 + 60 + lab0 + (trRows ? 70 + 52 + trRows * 72 : 0), spare = Math.max(0, 1730 - 330 - need);
    const g = trRows ? 1 : 1.5; // no traits: the spare height goes between the pieces instead of under them
    pill(ctx, cap, cx - pw / 2, 290 + spare * 0.2 * g, 40, V.grape);
    const by = 340 + spare * 0.3 * g + R + 30, p = circleP(cx, by, R);
    die(ctx, p, c => {
      c.fillStyle = V.cobalt; c.fill(p);
      c.fillStyle = "rgba(255,255,255,0.9)"; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; c.beginPath(); c.arc(cx + Math.cos(a) * (R - 32), by + Math.sin(a) * (R - 32), 6, 0, TAU); c.fill(); }
      c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 3; c.stroke(circleP(cx, by, R - 56));
      shine(c, cx, by, R * 0.8, Math.PI * 1.12);
    }, { b: 24, lift: 12 });
    const fl = fitLines(ctx, name, 2 * R - 170, 3, 112, 700, 52), lh = Math.round(fl.s * 1.02), blk = 46 + fl.ls.length * lh, y0 = by - blk / 2;
    ctx.fillStyle = WHITE; ctx.font = fr(34, 600); ctx.textAlign = "center"; spaced(ctx, "THE", cx, y0 + 26, 8, "center");
    ctx.font = fr(fl.s, 700); fl.ls.forEach((l, i) => ctx.fillText(l, cx, y0 + 46 + fl.s * 0.78 + i * lh, 2 * R - 150)); ctx.textAlign = "left";
    star(ctx, cx + R * 0.78, by - R * 0.74, 58, WHITE, { holo: true, rot: 0.2 });
    deco(ctx, [["sparkle", cx - R * 0.86, by - R * 0.66, 36, V.sun], ["heart", cx - R * 0.92, by + R * 0.62, 50, V.bubble], ["sparkle", cx + R * 0.95, by + R * 0.5, 28, V.tang]]);
    // the line on a label, and the traits as pills
    const tl = tl0, lhh = lab0, ly = by + R + 60 + spare * 0.25 * g;
    label(ctx, M, ly, W - 2 * M, lhh, { rot: -0.012, edge: V.cherry, peel: "tr", draw: c => { c.fillStyle = NAVY; c.font = fr(40, 500); c.textAlign = "center"; tl.forEach((l, i) => c.fillText(l, cx, ly + 36 + 40 * 0.8 + i * 52)); c.textAlign = "left"; } });
    if (t.traits.length) {
      let yy = ly + lhh + 70 + spare * 0.1; ctx.fillStyle = NAVY; ctx.font = fr(32, 600); ctx.fillText("with a side of", M, yy); yy += 52; let x = M;
      t.traits.slice(0, 3).forEach((tr, i) => { ctx.font = fr(36, 600); const w = Math.min(W - 2 * M, ctx.measureText(tr).width + 40); if (x + w > W - M) { x = M; yy += 72; } if (yy > 1720) return; pill(ctx, tr, x, yy, 36, [V.tang, V.leaf, V.cherry][i], { maxW: W - 2 * M }); x += w + 26; });
    }
    return backCol(k);
  }

  // ── a fic on a label sticker ──
  function ficLabel(ctx, y, title, subs, o) {
    o = o || {}; const x = M, w = W - 2 * M; ctx.font = fr(56, 600); const tl = K.lines(ctx, title, w - 100, 3);
    const ok = subs.filter(s => s && s[0]), h = 70 + tl.length * 66 + ok.length * 50 + 30;
    label(ctx, x, y, w, h, { rot: o.rot || -0.012, edge: o.edge || V.grape, peel: o.peel, draw: c => {
      c.fillStyle = NAVY; c.font = fr(56, 600); tl.forEach((l, i) => c.fillText(l, x + 50, y + 54 + 56 * 0.8 + i * 66, w - 100));
      let yy = y + 54 + 56 * 0.8 + (tl.length - 1) * 66 + 58;
      ok.forEach(([str, col, f]) => { c.fillStyle = col || NAVY; c.font = f || fr(36, 500); K.text(c, str, x + 50, yy, w - 100, 46, 1); yy += 50; }); } });
    return y + h;
  }
  function reread(ctx, st, o, k) {
    const w = st.reread, y = heading(ctx, "The one you couldn't put down", 330, k);
    const yb = ficLabel(ctx, Math.max(y + 50, 560), w.t, [["by " + w.a.join(", ")], [(w.f || []).map(shortF).join(", "), V.cherry, fr(36, 600)], [`${K.fmt(w.w)} words`, NAVY, fr(32, 500)]], { peel: "br" });
    const str = `${K.fmt(w.v)}×`, s = alphaFit(ctx, str, W - 2 * M - 250, 330, 120), line = w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!";
    // the count and its line, in the middle of the room left under the label
    const blk = s * 0.86 + 130, by = yb + Math.max(60, (1730 - yb - blk) * 0.45) + s * 0.76;
    alpha(ctx, str, M - 6, by, s, { rnd: K.rng("reread" + str), cols: [V.cherry, V.grape, V.cobalt] });
    ctx.fillStyle = NAVY; ctx.font = fr(46, 600); K.text(ctx, line, M, by + s * 0.13 + 86, W - 2 * M, 54, 2);
    deco(ctx, [["berry", 860, by - s * 0.36, 190, null, { face: true, sleepy: true }], ["sparkle", 735, by - s * 0.86, 34, V.sky], ["heart", 985, by + 26, 46, V.bubble], ["moon", 150, yb + 64, 40, V.sun, {}]]);
    return backCol(k);
  }
  function longhaul(ctx, st, o, k) {
    const w = st.longest;
    heading(ctx, "The long haul", 330, k, true);
    sub(ctx, st.year === "all" ? "Your longest fic" : "Your longest fic this year", 420);
    const by = 700, s = bigNum(ctx, K.fmt(w.w), M - 6, by, W - 2 * M + 30, 250, { rnd: K.rng("long" + w.w), cols: [V.cobalt, V.tang, V.cherry, V.grape, V.leaf] });
    const ub = by + s * 0.13 + 96; wordSticker(ctx, ["words"], M + 6, [ub], 64, V.cherry);
    const yb = ficLabel(ctx, ub + 70, w.t, [["by " + w.a.join(", "), NAVY, fr(36, 500)]], { edge: V.cobalt, rot: 0.01 });
    // the works-in-progress share on a round badge
    const r = 124, cy = Math.max(yb + 60 + r, 1360), cx = M + r + 10, pct = `${Math.round(st.wipShare * 100)}%`;
    dot(ctx, cx, cy, r, V.grape, pct, null, { vs: 92 });
    ctx.fillStyle = NAVY; ctx.font = fr(42, 600); const ty = K.text(ctx, "of your fics were still works in progress. Brave.", cx + r + 40, cy - 30, W - M - (cx + r + 40), 50, 3);
    ctx.font = fr(32, 500); K.text(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, M, Math.max(ty + 20, cy + r + 80), W - 2 * M, 42, 2);
    deco(ctx, [["bolt", 975, 360, 110, V.sun], ["sparkle", 980, ub - 30, 32, V.sky]]);
    return backCol(k);
  }

  // ── summary: the whole year on one big label, four round stickers under it ──
  function summary(ctx, st, o, k) {
    const writer = isW(st), x = M, w = W - 2 * M, y = 300, h = 1060;
    const hd = writer ? (st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`);
    ctx.fillStyle = NAVY; sz(ctx, hd, w - 120, 46, 600, 30); ctx.fillText(hd, M, 262);
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    label(ctx, x, y, w, h, { edge: V.cobalt, rot: 0.008, draw: c => {
      let yy = y + 96; const L = x + 50, R = x + w - 50, kw = 290, lim = y + h - 260;
      const row = (key, v, col) => {
        if (!v || yy > lim) return; c.fillStyle = NAVY; c.font = fr(30, 600); c.fillText(key, L, yy);
        c.fillStyle = col || V.cobalt; c.font = fr(34, 500); const ny = K.text(c, v, L + kw, yy, R - L - kw, 44, Math.min(3, 1 + Math.floor((lim - yy) / 44))); yy = Math.max(ny, yy + 44) + 24;
      };
      row("Rating:", topR && topR.n ? topR.name : "", NAVY);
      row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
      row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
      row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
      row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
      c.fillStyle = V.cobalt; c.fillRect(L, y + h - 214, R - L, 4);
      const nm = `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`; c.fillStyle = NAVY; sz(c, nm, R - L, 64, 700, 34); c.fillText(nm, L, y + h - 120, R - L);
      c.font = fr(36, 500); c.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L, y + h - 58, R - L);
    } });
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    const gw = w / 4, r = 98, cy = y + h + 60 + r, COLS = [V.cherry, V.cobalt, V.grape, V.tang];
    stats.forEach(([a, v], i) => { dot(ctx, x + gw * (i + 0.5), cy + (i % 2 ? 14 : -6), r, COLS[i], v, a, { vs: 50 }); });
    return backCol(k);
  }

  // ── writer cards ──
  function wreach(ctx, st, o, k) {
    heading(ctx, "Your readers showed up", 330, k);
    const four = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    const extra = st.subs || st.userSubs, gx = 30, bw = (W - 2 * M - gx) / 2, bh = 250, y0 = extra ? 560 : 620, COLS = [V.cobalt, V.cherry, V.sun, V.leaf];
    four.forEach(([n, l], i) => badge(ctx, M + (i % 2) * (bw + gx), y0 + Math.floor(i / 2) * (bh + 44), bw, bh, COLS[i], K.fmt(n), l, { rot: [-0.02, 0.022, 0.016, -0.02][i], peel: i === 1 ? "tr" : null, vs: 84 }));
    let y = y0 + 2 * bh + 44 + 60;
    if (extra) {
      const h = 170; label(ctx, M, y, W - 2 * M, h, { edge: V.grape, rot: -0.01, draw: c => {
        let yy = y + 74;
        if (st.subs) { c.fillStyle = NAVY; c.font = fr(64, 700); const sv = K.fmt(st.subs); c.fillText(sv, M + 44, yy + 8); const sw = c.measureText(sv).width; c.font = fr(40, 600); c.fillText(st.subs === 1 ? "subscription" : "subscriptions", M + 64 + sw, yy + 4, W - 2 * M - sw - 120); yy += 58; }
        if (st.userSubs) { c.fillStyle = NAVY; c.font = fr(st.subs ? 34 : 42, 500); c.fillText(`${st.subs ? "And " : ""}${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M + 44, st.subs ? yy + 6 : y + 98, W - 2 * M - 90); }
      } });
      y += h + 40;
    }
    deco(ctx, [["star", 960, 470, 44, V.sun, { face: true, rot: 0.2 }], ["sparkle", 860, 440, 26, V.sky]]);
    if (y < 1500) deco(ctx, [["cherries", 300, Math.min(1560, y + 110), 150], ["planet", 700, Math.min(1560, y + 110), 56, V.grape, { face: true }], ["star", 520, Math.min(1580, y + 120), 42, WHITE, { holo: true }]]);
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, 1650);
    return backCol(k);
  }
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
  function workCard(ctx, st, k, head, w, big, unit, line, foot) {
    const y = heading(ctx, head, 330, k);
    const yb = ficLabel(ctx, Math.max(y + 50, 540), w.t, [[fandomLine(w), V.cherry, fr(36, 600)]], { peel: "br" });
    const s = alphaFit(ctx, big, W - 2 * M, 280, 90); ctx.font = fr(40, 500); const nl = K.lines(ctx, line, W - 2 * M, 3).length;
    // the count, its unit and the line under it, set in the middle of the room between the label and the note
    const blk = s * 0.86 + 100 + 60 + nl * 50, by = yb + Math.max(70, (1610 - yb - blk) * 0.42) + s * 0.76;
    alpha(ctx, big, M - 6, by, s, { rnd: K.rng("work" + big), cols: [V.grape, V.cobalt, V.cherry, V.tang] });
    const ub = by + s * 0.13 + 90; wordSticker(ctx, [unit], M + 6, [ub], 64, V.cobalt);
    ctx.fillStyle = NAVY; ctx.font = fr(40, 500); K.text(ctx, line, M, ub + 90, W - 2 * M, 50, 3);
    deco(ctx, [["sparkle", 980, by - s * 0.8, 34, V.sky], ["star", 960, ub - 10, 46, V.sun, { face: true }]]);
    note(ctx, foot, 1650);
    return backCol(k);
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    return workCard(ctx, st, k, "Your most-read work", w, K.fmt(w.h), w.h === 1 ? "hit" : "hits", `${K.fmt(w.k)} kudos · ${plural(w.cm, "comment thread")} · ${plural(w.b, "bookmark")}`,
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`);
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, r = Math.round(w.k / w.h * 1000) / 10;
    return workCard(ctx, st, k, "The one they loved most", w, String(r), "kudos per 100 hits", `Across all the works on these cards, it was ${st.kph}.`, "Works with fewer than 100 hits are left out.");
  }

  F.addStyle("stickers", {
    label: "Sticker Sheet",
    files: [["Fredoka", "Fredoka-Variable.ttf", { weight: "300 700" }]],
    c: { ink: NAVY, violet: "#3a2a8f", paper: "#ffffff", sun: "#fff1c4", coral: "#ffdfe6", mint: BACK.mint, lilac: BACK.sky, hot: "#b3122f" },
    font(size, weight, role) {
      if (role === "serif") return fr(size * 0.94, 500);
      if (weight >= 800) return fr(size * 0.96, 700);
      if (weight >= 600) return fr(size * 0.97, 600);
      return fr(size, 500);
    },
    frame,
    heading,
    rank,
    panel(ctx, x, y, w, h, fill, r) { label(ctx, x, y, w, h, { fill: fill === C.paper || fill === C.sun ? WHITE : fill, r: r == null ? 24 : r }); },
    mark(ctx, x, y, s) { star(ctx, x + s, y + s, s, V.sun, { lift: 3 }); },
    cards: { cover, numbers, wwords, fandoms, wfandoms: fandoms, ships, wships: ships, characters, wchars: characters, tags, ratings, months, type, reread, longhaul, summary, wsummary: summary, wreach, wtop, wloved }
  });
  F.STYLES.stickers.cards.wcover = cover;
})();
