/* Porcelain: every card is a table laid with blue-and-white china, seen from above on a linen tablecloth. Round white
   plates with cobalt rims painted by hand (a diamond lattice, flower garlands, hanging drapes, leafy vines, rings of dots,
   a solid band with white flowers left in reserve), a soft glaze shine, and the numbers painted in the middle of the
   plates. The cover is a big platter with the year; the months are twelve plates on a wooden plate rack, each as big as
   its count; the ratings are five teacups as big as theirs, the tea stronger the spicier the rating; ranked lists are
   plates and teacups; the reader type is read from the tea leaves in a cup.
   Generic ornament only: no named china pattern, maker's mark or brand. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2;
  const NUM = "Fraunces, Literata, serif";
  const DISP = "'Instrument Serif', Literata, serif";
  const BODY = "Literata, serif";
  // cobalt for the painting, a lighter wash for its fills, the glaze, and the text colours
  const COB = "#1f3d96", DEEP = "#172d72", WASH = "#7590d4", PALE = "#d3ddf3", GLAZE = "#fdfdfb";
  const INK = "#1b2550", CREAM = "#fbf8f1", HOT = "#a3324f", MUTE = "#5d6f9e";
  // the tablecloths: indigo and mulberry (dark), flax, rose, sage and a blue-grey linen (light)
  const CLOTH = { ink: INK, violet: "#5a2944", paper: CREAM, sun: "#d9c8a7", coral: "#cfa29d", mint: "#a7b89c", lilac: "#bcc4d8" };
  const TEA = "#6b3f22";
  const dark = c => c === C.ink || c === C.violet;
  const fNum = (s, w) => `${w || 700} ${Math.round(s)}px ${NUM}`;
  const fDisp = s => `italic ${Math.round(s)}px ${DISP}`;
  const fBody = (s, w) => `${w || 400} ${Math.round(s)}px ${BODY}`;
  const fIt = s => `italic ${Math.round(s)}px ${BODY}`;
  const plural = (n, one, many) => `${K.fmt(n)} ${n === 1 ? one : (many || one + "s")}`;

  // ── text ──
  // the largest size (down to min) at which str fits in maxW
  function fitF(ctx, str, maxW, size, f, min) { let s = size; ctx.font = f(s); while (s > (min || 16) && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = f(s); } return s; }
  // word wrap without cutting words: how many lines, and whether every word fits on a line by itself
  function wraps(ctx, str, maxW) {
    const words = String(str).split(/\s+/); let n = 1, cur = "", ok = true;
    for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // shrink until str wraps into at most n lines with no word cut, then give back the lines
  function wrapFit(ctx, str, maxW, n, size, f, min) {
    let s = size; ctx.font = f(s);
    for (;;) { const w = wraps(ctx, str, maxW); if ((w.n <= n && w.ok) || s <= min) break; s -= 2; ctx.font = f(s); }
    return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  // wrap text into a circle of radius R: each line as wide as the circle is at its height; the biggest size that fits wins
  // words to wrap; with brk a line may also break after a hyphen or a slash ("Enemies-to-" / "Lovers")
  function toks(str, brk) {
    const out = [];
    String(str).split(/\s+/).filter(Boolean).forEach(w => (brk ? w.replace(/([-\/])(?=.)/g, "$1\u0001").split("\u0001") : [w]).forEach((p, i) => out.push({ t: p, g: i ? "" : " " })));
    return out;
  }
  // past min it keeps shrinking rather than spill out of the circle
  function inCircle(ctx, str, cy, R, max, min, f, lk, brk) {
    const words = toks(str, brk);
    for (let s = max; s >= 12; s -= 2) {
      ctx.font = f(s); const lh = s * (lk || 1.2);
      for (let n = 1; n <= 7; n++) {
        if (n * lh > 2 * R * 0.94) break;
        const top = cy - n * lh / 2, widths = [];
        for (let i = 0; i < n; i++) { const d = Math.max(Math.abs(top + i * lh - cy), Math.abs(top + (i + 1) * lh - cy)); widths.push(d >= R ? 0 : 2 * Math.sqrt(R * R - d * d)); }
        const ls = []; let cur = "", ok = true;
        for (const w of words) {
          const t = cur ? cur + w.g + w.t : w.t;
          if (ctx.measureText(t).width <= widths[ls.length]) { cur = t; continue; }
          if (!cur) { ok = false; break; }
          ls.push(cur); cur = w.t;
          if (ls.length >= n || ctx.measureText(w.t).width > widths[ls.length]) { ok = false; break; }
        }
        if (ok && cur) ls.push(cur);
        if (ok && ls.length === n) return { s, lh, ls, top, f };
      }
    }
    ctx.font = f(min); const lh = min * (lk || 1.2), ls = K.lines(ctx, str, R * 1.5, 4);
    return { s: min, lh, ls, top: cy - ls.length * lh / 2, f };
  }
  function drawLines(ctx, b, cx) { ctx.save(); ctx.textAlign = "center"; if (b.f) ctx.font = b.f(b.s); b.ls.forEach((l, i) => ctx.fillText(l, cx, b.top + i * b.lh + b.lh / 2 + b.s * 0.32)); ctx.restore(); }

  // ── the linen: warp and weft threads with a few slubs, one small tile made once ──
  let TILE = null;
  function linen() {
    if (TILE) return TILE;
    const S = 128; TILE = document.createElement("canvas"); TILE.width = TILE.height = S;
    const g = TILE.getContext("2d"), r = K.rng("porcelain:linen");
    for (let y = 0; y < S; y += 4) { g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.1})`; g.fillRect(0, y, S, 2); g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.06})`; g.fillRect(0, y + 2, S, 1); }
    for (let x = 0; x < S; x += 4) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.06})`; g.fillRect(x, 0, 1, S); g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.07})`; g.fillRect(x + 2, 0, 1, S); }
    for (let i = 0; i < 30; i++) {
      const v = r() < 0.55, p = Math.floor(r() * 32) * 4, q = r() * S, l = 8 + r() * 30, a = 0.06 + r() * 0.1;
      g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a + 0.05})`;
      for (const o of [0, -S]) { if (v) g.fillRect(p, q + o, 2, l); else g.fillRect(q + o, p, l, 2); }
    }
    return TILE;
  }

  // ── outlines: a closed edge sampled evenly along its length, each point with the inward normal ──
  function circlePts(cx, cy, r, n) {
    const p = []; n = n || Math.max(120, Math.min(720, Math.round(r * 1.6)));
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * TAU / n, c = Math.cos(a), s = Math.sin(a); p.push({ x: cx + c * r, y: cy + s * r, nx: -c, ny: -s }); }
    p.len = TAU * r; return p;
  }
  function polyPts(poly, n) {
    const segs = []; let L = 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, l, L]); L += l; });
    n = n || Math.max(160, Math.min(900, Math.round(L / 5)));
    const p = []; let j = 0;
    for (let i = 0; i < n; i++) {
      const d = i * L / n; while (j < segs.length - 1 && segs[j][3] + segs[j][2] <= d) j++;
      const [a, b, l, s0] = segs[j], t = l ? (d - s0) / l : 0; p.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t });
    }
    const cx = poly.reduce((s, q) => s + q[0], 0) / poly.length, cy = poly.reduce((s, q) => s + q[1], 0) / poly.length;
    p.forEach((q, i) => {
      const a = p[(i - 2 + n) % n], b = p[(i + 2) % n]; let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (nx * (cx - q.x) + ny * (cy - q.y) < 0) { nx = -nx; ny = -ny; } q.nx = nx; q.ny = ny;
    });
    p.len = L; return p;
  }
  // a point d in from the edge, a share u of the way round (between samples it interpolates, so drapes come out smooth)
  const at = (P, u, d) => {
    const L = P.length, f = ((u * L) % L + L) % L, i = Math.floor(f) % L, t = f - Math.floor(f), a = P[i], c = P[(i + 1) % L];
    const x = a.x + (c.x - a.x) * t, y = a.y + (c.y - a.y) * t, nx = a.nx + (c.nx - a.nx) * t, ny = a.ny + (c.ny - a.ny) * t;
    return [x + nx * d, y + ny * d, { x, y, nx, ny }];
  };
  const count = (P, step) => Math.max(6, Math.round(P.len / step));
  function contour(ctx, P, d, rev) { const n = P.length; for (let k = 0; k <= n; k++) { const q = P[rev ? (n - k) % n : k % n], x = q.x + q.nx * d, y = q.y + q.ny * d; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
  function ring(ctx, P, d, lw, col) { ctx.beginPath(); contour(ctx, P, d); ctx.strokeStyle = col || COB; ctx.lineWidth = lw; ctx.stroke(); }
  function solid(ctx, P, dA, dB, col) { ctx.beginPath(); contour(ctx, P, dA); contour(ctx, P, dB, true); ctx.fillStyle = col || COB; ctx.fill(); }
  function dotRow(ctx, P, d, step, rad, col, ph) {
    const n = count(P, step), p = new Path2D();
    for (let i = 0; i < n; i++) { const [x, y] = at(P, (i + (ph || 0)) / n, d); p.moveTo(x + rad, y); p.arc(x, y, rad, 0, TAU); }
    ctx.fillStyle = col || COB; ctx.fill(p);
  }
  // an almond leaf from (x, y) along (dx, dy)
  function leaf(p, x, y, dx, dy, len, wid) {
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const tx = x + dx * len, ty = y + dy * len, mx = x + dx * len * 0.5, my = y + dy * len * 0.5, px = -dy * wid, py = dx * wid;
    p.moveTo(x, y); p.quadraticCurveTo(mx + px, my + py, tx, ty); p.quadraticCurveTo(mx - px, my - py, x, y); p.closePath();
  }
  function flower(p, x, y, sz, rot, petals) { const n = petals || 5; for (let k = 0; k < n; k++) { const a = rot + k / n * TAU, px = x + Math.cos(a) * sz * 0.45, py = y + Math.sin(a) * sz * 0.45; p.moveTo(px + sz * 0.38, py); p.arc(px, py, sz * 0.38, 0, TAU); } }

  // ── the painted borders ──
  // a diamond lattice on a pale wash, a dot in every diamond
  function lattice(ctx, P, dA, dB, cell, lw) {
    const n = count(P, cell);
    solid(ctx, P, dA, dB, PALE);
    const p = new Path2D(), dots = new Path2D(), dr = Math.max(1.6, (dB - dA) * 0.07);
    for (let i = 0; i < n; i++) {
      let a = at(P, i / n, dA), b = at(P, (i + 1) / n, dB); p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]);
      a = at(P, i / n, dB); b = at(P, (i + 1) / n, dA); p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]);
      const [x, y] = at(P, i / n, (dA + dB) / 2); dots.moveTo(x + dr, y); dots.arc(x, y, dr, 0, TAU);
    }
    ctx.strokeStyle = COB; ctx.lineWidth = lw; ctx.stroke(p); ctx.fillStyle = DEEP; ctx.fill(dots);
    ring(ctx, P, dA, lw * 1.5); ring(ctx, P, dB, lw * 1.5);
  }
  // a waving vine with five-petal flowers on its crests and pairs of leaves in its troughs
  function garland(ctx, P, dA, dB, step) {
    const n = count(P, step), dm = (dA + dB) / 2, amp = (dB - dA) * 0.2, sz = (dB - dA) * 0.42, L = P.length;
    ctx.beginPath();
    for (let i = 0; i <= L; i++) { const q = P[i % L], d = dm + Math.sin(i / L * n * TAU) * amp; const x = q.x + q.nx * d, y = q.y + q.ny * d; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = DEEP; ctx.lineWidth = Math.max(1.2, sz * 0.1); ctx.stroke();
    const fl = new Path2D(), mid = new Path2D(), lv = new Path2D();
    for (let i = 0; i < n; i++) {
      const [x, y] = at(P, (i + 0.25) / n, dm + amp); flower(fl, x, y, sz, i * 0.7); mid.moveTo(x + sz * 0.2, y); mid.arc(x, y, sz * 0.2, 0, TAU);
      const [x2, y2, q] = at(P, (i + 0.75) / n, dm - amp), tx = -q.ny, ty = q.nx;
      leaf(lv, x2, y2, tx + q.nx * 0.5, ty + q.ny * 0.5, sz * 0.95, sz * 0.28); leaf(lv, x2, y2, -tx + q.nx * 0.5, -ty + q.ny * 0.5, sz * 0.95, sz * 0.28);
    }
    ctx.fillStyle = WASH; ctx.fill(fl); ctx.strokeStyle = DEEP; ctx.lineWidth = Math.max(1, sz * 0.07); ctx.stroke(fl);
    ctx.fillStyle = DEEP; ctx.fill(mid); ctx.fillStyle = COB; ctx.fill(lv);
  }
  // drapes hanging in from a band, long and short in turn, each with a bead under its point
  function drapes(ctx, P, dA, dB, step) {
    const n = count(P, step) & ~1 || 6, p = new Path2D(), inner = new Path2D(), beads = new Path2D(), m = 22;
    for (let i = 0; i < n; i++) {
      const long = i % 2 === 0, depth = (dB - dA) * (long ? 0.86 : 0.5);
      const prof = u => 0.62 * Math.sin(Math.PI * u) + 0.38 * Math.pow(Math.max(0, 1 - Math.abs(u - 0.5) * 3.4), 1.4);
      for (let t = 0; t <= m; t++) { const u = t / m, [x, y] = at(P, (i + u) / n, dA + depth * prof(u) - 1); t ? p.lineTo(x, y) : p.moveTo(x, y); }
      p.closePath();
      if (long) {
        for (let t = 0; t <= m; t++) { const u = 0.18 + 0.64 * t / m, [x, y] = at(P, (i + u) / n, dA + depth * 0.62 * prof((u - 0.18) / 0.64)); t ? inner.lineTo(x, y) : inner.moveTo(x, y); }
        // a midrib, so the long ones read as painted leaves
        const [vx, vy] = at(P, (i + 0.5) / n, dA + 2), [wx, wy] = at(P, (i + 0.5) / n, dA + depth * 0.8); inner.moveTo(vx, vy); inner.lineTo(wx, wy);
      }
      const br = Math.max(2, (dB - dA) * (long ? 0.06 : 0.045)), [bx, by] = at(P, (i + 0.5) / n, dA + depth + br * 2.2); beads.moveTo(bx + br, by); beads.arc(bx, by, br, 0, TAU);
    }
    ctx.fillStyle = WASH; ctx.fill(p); ctx.strokeStyle = DEEP; ctx.lineWidth = Math.max(1.2, (dB - dA) * 0.025); ctx.stroke(p); ctx.stroke(inner);
    ctx.fillStyle = DEEP; ctx.fill(beads);
  }
  // a leafy vine without flowers, with berries
  function vine(ctx, P, dA, dB, step) {
    const n = count(P, step), dm = (dA + dB) / 2, amp = (dB - dA) * 0.14, sz = (dB - dA) * 0.36, L = P.length;
    ctx.beginPath();
    for (let i = 0; i <= L; i++) { const q = P[i % L], d = dm + Math.sin(i / L * n * TAU) * amp; const x = q.x + q.nx * d, y = q.y + q.ny * d; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = DEEP; ctx.lineWidth = Math.max(1.2, sz * 0.12); ctx.stroke();
    const lv = new Path2D(), be = new Path2D();
    for (let i = 0; i < n * 2; i++) {
      const s = i % 2 ? 1 : -1, [x, y, q] = at(P, (i / 2 + 0.1) / n, dm + Math.sin((i / 2 + 0.1) * TAU) * amp), tx = -q.ny, ty = q.nx;
      leaf(lv, x, y, tx + s * q.nx * 1.1, ty + s * q.ny * 1.1, sz * 1.05, sz * 0.3);
      if (i % 2) { const [bx, by] = at(P, (i / 2 + 0.35) / n, dm - s * (dB - dA) * 0.32), br = Math.max(1.5, sz * 0.13); be.moveTo(bx + br, by); be.arc(bx, by, br, 0, TAU); }
    }
    ctx.fillStyle = COB; ctx.fill(lv); ctx.fillStyle = DEEP; ctx.fill(be);
  }
  // white four-petal flowers left in reserve on a cobalt band, white dots between them
  function reserve(ctx, P, d, step, sz) {
    const n = count(P, step), pet = new Path2D(), mid = new Path2D();
    for (let i = 0; i < n; i++) {
      const [x, y, q] = at(P, i / n, d), a0 = Math.atan2(q.ny, q.nx) + Math.PI / 4;
      for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2, px = x + Math.cos(a) * sz * 0.5, py = y + Math.sin(a) * sz * 0.5; pet.moveTo(px + sz * 0.34, py); pet.arc(px, py, sz * 0.34, 0, TAU); }
      mid.moveTo(x + sz * 0.15, y); mid.arc(x, y, sz * 0.15, 0, TAU);
      const [x2, y2] = at(P, (i + 0.5) / n, d), dr = sz * 0.16; pet.moveTo(x2 + dr, y2); pet.arc(x2, y2, dr, 0, TAU);
    }
    ctx.fillStyle = GLAZE; ctx.fill(pet); ctx.fillStyle = COB; ctx.fill(mid);
  }
  // the rim designs: D is the rim's width, everything is placed in from the outer edge
  const RIMS = {
    band(ctx, P, D) { solid(ctx, P, D * 0.07, D * 0.5); reserve(ctx, P, D * 0.285, D * 0.6, D * 0.27); ring(ctx, P, D * 0.62, Math.max(1.4, D * 0.03)); dotRow(ctx, P, D * 0.78, D * 0.3, Math.max(1.6, D * 0.045)); },
    lattice(ctx, P, D) { ring(ctx, P, D * 0.05, Math.max(1.5, D * 0.04)); lattice(ctx, P, D * 0.16, D * 0.72, D * 0.3, Math.max(1, D * 0.022)); ring(ctx, P, D * 0.86, Math.max(1, D * 0.02)); },
    garland(ctx, P, D) { ring(ctx, P, D * 0.05, Math.max(1.5, D * 0.04)); dotRow(ctx, P, D * 0.15, D * 0.15, Math.max(1.3, D * 0.03)); garland(ctx, P, D * 0.24, D * 0.8, D * 0.85); ring(ctx, P, D * 0.9, Math.max(1, D * 0.02)); },
    drapes(ctx, P, D) { solid(ctx, P, D * 0.04, D * 0.17); drapes(ctx, P, D * 0.17, D * 0.92, D * 0.62); },
    vine(ctx, P, D) { ring(ctx, P, D * 0.06, Math.max(1.5, D * 0.05)); vine(ctx, P, D * 0.2, D * 0.82, D * 0.7); ring(ctx, P, D * 0.9, Math.max(1, D * 0.02)); },
    dots(ctx, P, D) { ring(ctx, P, D * 0.06, Math.max(1.5, D * 0.05)); dotRow(ctx, P, D * 0.3, D * 0.3, Math.max(2, D * 0.075)); dotRow(ctx, P, D * 0.55, D * 0.3, Math.max(1.3, D * 0.035), COB, 0.5); ring(ctx, P, D * 0.78, Math.max(1, D * 0.02)); },
    plain(ctx, P, D) { ring(ctx, P, D * 0.1, Math.max(1.2, D * 0.025), MUTE); },
    grand(ctx, P, D) { solid(ctx, P, D * 0.03, D * 0.24); reserve(ctx, P, D * 0.135, D * 0.36, D * 0.15); drapes(ctx, P, D * 0.24, D * 0.7, D * 0.66); garland(ctx, P, D * 0.7, D * 0.94, D * 0.42); ring(ctx, P, D * 0.985, Math.max(1, D * 0.012)); }
  };
  const PATS = ["band", "garland", "lattice", "drapes", "vine", "dots"];

  // ── china ──
  // a soft shadow under a round piece, without a blur: one radial gradient
  function softShadow(ctx, x, y, r, a) {
    const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.1);
    g.addColorStop(0, `rgba(36,20,30,${a})`); g.addColorStop(1, "rgba(36,20,30,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.1, 0, TAU); ctx.fill();
  }
  // a round plate: o.rim (share of the radius), o.pat (rim design), o.blur (a real shadow, for the big pieces),
  // o.well (a colour to paint the well), o.shine (default on)
  function plate(ctx, cx, cy, r, o) {
    o = o || {}; const D = r * (o.rim || 0.26), rw = r - D;
    ctx.save();
    if (o.blur) { ctx.save(); ctx.shadowColor = "rgba(40,22,32,0.4)"; ctx.shadowBlur = Math.min(50, r * 0.12); ctx.shadowOffsetX = r * 0.012; ctx.shadowOffsetY = Math.min(28, r * 0.05); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = GLAZE; ctx.fill(); ctx.restore(); }
    else softShadow(ctx, cx + r * 0.025, cy + r * 0.06, r, o.shadow == null ? 0.34 : o.shadow);
    let g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.38, r * 0.05, cx, cy, r * 1.02);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.72, "#f8f9fb"); g.addColorStop(1, "#e1e6ef");
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    // the slope down into the well
    g = ctx.createRadialGradient(cx, cy, rw - D * 0.12, cx, cy, rw + D * 0.25);
    g.addColorStop(0, "rgba(110,128,170,0)"); g.addColorStop(0.32, "rgba(110,128,170,0.2)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.beginPath(); ctx.arc(cx, cy, rw + D * 0.25, 0, TAU); ctx.arc(cx, cy, rw - D * 0.12, 0, TAU, true); ctx.fillStyle = g; ctx.fill();
    if (o.well) { ctx.beginPath(); ctx.arc(cx, cy, rw - D * 0.06, 0, TAU); ctx.fillStyle = o.well; ctx.fill(); ctx.strokeStyle = GLAZE; ctx.lineWidth = Math.max(1.5, D * 0.05); ctx.beginPath(); ctx.arc(cx, cy, rw - D * 0.2, 0, TAU); ctx.stroke(); }
    const P = circlePts(cx, cy, r);
    (RIMS[o.pat] || RIMS.band)(ctx, P, D);
    ctx.strokeStyle = "rgba(23,45,114,0.3)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r - 0.75, 0, TAU); ctx.stroke();
    if (o.shine !== false) shine(ctx, cx, cy, r, D);
    ctx.restore();
    return rw;
  }
  // the glaze catching the light: a soft streak across the upper left of the rim and a small glint
  function shine(ctx, cx, cy, r, D) {
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.62)"; ctx.lineWidth = Math.max(3, D * 0.2);
    ctx.beginPath(); ctx.arc(cx, cy, r - D * 0.42, Math.PI * 1.1, Math.PI * 1.36); ctx.stroke();
    ctx.lineWidth = Math.max(2, D * 0.09); ctx.beginPath(); ctx.arc(cx, cy, r - D * 0.42, Math.PI * 1.42, Math.PI * 1.47); ctx.stroke();
    ctx.restore();
  }
  // a platter with canted corners (an octagon); returns the well's box
  function platter(ctx, x, y, w, h, o) {
    o = o || {}; const c = o.cut || Math.min(w, h) * 0.2, D = o.rimW || Math.min(w, h) * 0.12;
    const poly = [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
    const path = () => { ctx.beginPath(); poly.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); };
    ctx.save();
    ctx.save(); ctx.shadowColor = "rgba(40,22,32,0.4)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20; path(); ctx.fillStyle = GLAZE; ctx.fill(); ctx.restore();
    let g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, "#f7f8fb"); g.addColorStop(1, "#e3e8f0");
    path(); ctx.fillStyle = g; ctx.fill();
    const P = polyPts(poly);
    ctx.save(); ctx.globalAlpha = 0.9; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(110,128,170,0.18)"; ctx.lineWidth = D * 0.22; ctx.beginPath(); contour(ctx, P, D * 1.05); ctx.stroke(); ctx.restore();
    (RIMS[o.pat] || RIMS.lattice)(ctx, P, D);
    path(); ctx.strokeStyle = "rgba(23,45,114,0.3)"; ctx.lineWidth = 1.5; ctx.stroke();
    // a streak of light across the top left corner
    ctx.save(); path(); ctx.clip(); ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineCap = "round"; ctx.lineWidth = D * 0.2;
    ctx.beginPath(); ctx.moveTo(x + c * 0.25 + D * 0.4, y + c * 1.3); ctx.lineTo(x + c * 1.3, y + c * 0.25 + D * 0.4); ctx.stroke(); ctx.restore();
    ctx.restore();
    return { x: x + D, y: y + D, w: w - 2 * D, h: h - 2 * D, D };
  }
  // a teacup seen from above, on its saucer: o.tea (colour, or null for an empty cup), o.handle (angle), o.saucer (false: none)
  function cupTop(ctx, cx, cy, r, o) {
    o = o || {}; const ha = o.handle == null ? -0.45 : o.handle;
    if (o.saucer !== false) plate(ctx, cx, cy, r * 1.45, { pat: o.pat || "dots", rim: 0.3, blur: o.blur });
    softShadow(ctx, cx + r * 0.05, cy + r * 0.1, r * 1.02, 0.4);
    // the handle
    const hx = cx + Math.cos(ha) * r * 1.1, hy = cy + Math.sin(ha) * r * 1.1, hr = r * 0.27;
    ctx.save(); ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(hx, hy, hr, ha - 2.2, ha + 2.2); ctx.strokeStyle = DEEP; ctx.lineWidth = r * 0.17; ctx.stroke();
    ctx.beginPath(); ctx.arc(hx, hy, hr, ha - 2.2, ha + 2.2); ctx.strokeStyle = GLAZE; ctx.lineWidth = r * 0.11; ctx.stroke();
    ctx.restore();
    // the lip, a band painted just inside it, the inside, the tea
    let g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#dfe5ef");
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "rgba(23,45,114,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();
    const P = circlePts(cx, cy, r);
    const lw = 1 - (o.inner || 0.74);
    ring(ctx, P, r * lw * 0.135, Math.max(1.5, r * 0.03));
    solid(ctx, P, r * lw * 0.35, r * lw * 0.65); dotRow(ctx, P, r * lw * 0.83, r * 0.16, Math.max(1.2, r * 0.025));
    const ri = r * (1 - lw);
    g = ctx.createRadialGradient(cx + r * 0.08, cy + r * 0.1, ri * 0.2, cx, cy, ri);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#d3dae8");
    ctx.beginPath(); ctx.arc(cx, cy, ri, 0, TAU); ctx.fillStyle = g; ctx.fill();
    if (o.tea) {
      const rt = ri * 0.9; g = ctx.createRadialGradient(cx - rt * 0.25, cy - rt * 0.3, rt * 0.1, cx, cy, rt);
      g.addColorStop(0, K.mix(o.tea, "#ffffff", 0.18)); g.addColorStop(1, K.mix(o.tea, "#000000", 0.25));
      ctx.beginPath(); ctx.arc(cx, cy, rt, 0, TAU); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = Math.max(1.5, rt * 0.05); ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(cx, cy, rt * 0.8, Math.PI * 1.12, Math.PI * 1.38); ctx.stroke();
    }
    return ri * 0.9;
  }
  // a teacup from the side, standing on its saucer: by is the saucer's middle, a half the cup's width.
  // o.tea (colour, or null for an empty cup), o.letter (painted in a cartouche on the front)
  function cupSide(ctx, cx, by, a, o) {
    o = o || {}; const ry = a * 0.25, rimY = by - a * 1.12, footY = by - a * 0.08;
    ctx.save();
    // the saucer
    ctx.fillStyle = "rgba(20,8,16,0.32)"; ctx.beginPath(); ctx.ellipse(cx + a * 0.06, by + a * 0.13, a * 1.5, a * 0.38, 0, 0, TAU); ctx.fill();
    let g = ctx.createLinearGradient(0, by - a * 0.34, 0, by + a * 0.34); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#d5dce9");
    ctx.beginPath(); ctx.ellipse(cx, by, a * 1.45, a * 0.34, 0, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "rgba(23,45,114,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();
    const sd = new Path2D(); for (let i = 0; i < 30; i++) { const t = i / 30 * TAU, x = cx + Math.cos(t) * a * 1.3, y = by + Math.sin(t) * a * 0.295, rr = a * 0.036; sd.moveTo(x + rr, y); sd.ellipse(x, y, rr, rr * 0.6, 0, 0, TAU); }
    ctx.fillStyle = COB; ctx.fill(sd);
    ctx.beginPath(); ctx.ellipse(cx, by - a * 0.02, a * 1.38, a * 0.32, 0, 0, TAU); ctx.strokeStyle = COB; ctx.lineWidth = Math.max(1.2, a * 0.018); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, by - a * 0.03, a * 0.8, a * 0.17, 0, 0, TAU); ctx.fillStyle = "rgba(100,120,165,0.18)"; ctx.fill();
    // the handle, behind the body's edge
    const hp = () => { ctx.beginPath(); ctx.moveTo(cx + a * 0.9, rimY + a * 0.24); ctx.bezierCurveTo(cx + a * 1.62, rimY + a * 0.04, cx + a * 1.6, by - a * 0.62, cx + a * 0.62, by - a * 0.34); };
    ctx.lineCap = "round";
    hp(); ctx.strokeStyle = DEEP; ctx.lineWidth = a * 0.21; ctx.stroke();
    hp(); ctx.strokeStyle = GLAZE; ctx.lineWidth = a * 0.14; ctx.stroke();
    hp(); ctx.strokeStyle = COB; ctx.lineWidth = a * 0.035; ctx.stroke();
    // the foot and the bowl
    ctx.beginPath(); ctx.ellipse(cx, footY, a * 0.44, a * 0.09, 0, 0, TAU); ctx.fillStyle = "#e3e8f1"; ctx.fill(); ctx.strokeStyle = "rgba(23,45,114,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();
    const body = () => { ctx.beginPath(); ctx.moveTo(cx - a, rimY); ctx.bezierCurveTo(cx - a, rimY + a * 0.74, cx - a * 0.66, footY - a * 0.08, cx - a * 0.42, footY - a * 0.03); ctx.lineTo(cx + a * 0.42, footY - a * 0.03); ctx.bezierCurveTo(cx + a * 0.66, footY - a * 0.08, cx + a, rimY + a * 0.74, cx + a, rimY); ctx.ellipse(cx, rimY, a, ry, 0, 0, Math.PI, false); ctx.closePath(); };
    g = ctx.createLinearGradient(cx - a, 0, cx + a, 0); g.addColorStop(0, "#c6d0e4"); g.addColorStop(0.24, "#ffffff"); g.addColorStop(0.58, "#f4f6fa"); g.addColorStop(1, "#bcc7de");
    body(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); body(); ctx.clip();
    // a band under the rim with little scallops hanging from it
    ctx.beginPath(); ctx.ellipse(cx, rimY + a * 0.09, a * 1.03, ry, 0, 0, Math.PI, false); ctx.ellipse(cx, rimY + a * 0.24, a * 1.03, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fillStyle = COB; ctx.fill();
    const sc = new Path2D(); for (let i = 1; i < 14; i++) { const t = Math.PI * i / 14, x = cx + Math.cos(t) * a, y = rimY + a * 0.24 + Math.sin(t) * ry, rr = a * 0.065; sc.moveTo(x + rr, y); sc.arc(x, y, rr, 0, TAU); }
    ctx.fillStyle = WASH; ctx.fill(sc);
    // a band round the foot
    ctx.beginPath(); ctx.ellipse(cx, footY - a * 0.13, a * 0.8, a * 0.11, 0, 0, Math.PI, false); ctx.strokeStyle = COB; ctx.lineWidth = Math.max(1.5, a * 0.04); ctx.stroke();
    const ly = rimY + a * 0.66;
    if (o.letter) {
      ctx.beginPath(); ctx.ellipse(cx, ly, a * 0.3, a * 0.23, 0, 0, TAU); ctx.fillStyle = GLAZE; ctx.fill(); ctx.strokeStyle = COB; ctx.lineWidth = Math.max(1.5, a * 0.035); ctx.stroke();
      const lv = new Path2D(); leaf(lv, cx - a * 0.32, ly, -1, -0.3, a * 0.2, a * 0.06); leaf(lv, cx - a * 0.32, ly, -1, 0.35, a * 0.2, a * 0.06); leaf(lv, cx + a * 0.32, ly, 1, -0.3, a * 0.2, a * 0.06); leaf(lv, cx + a * 0.32, ly, 1, 0.35, a * 0.2, a * 0.06);
      ctx.fillStyle = COB; ctx.fill(lv);
      ctx.fillStyle = COB; ctx.textAlign = "center"; ctx.font = fNum(a * (o.letter.length > 1 ? 0.26 : 0.34), 600); ctx.fillText(o.letter, cx, ly + a * (o.letter.length > 1 ? 0.09 : 0.12));
    } else { const fl = new Path2D(); flower(fl, cx, ly, a * 0.22, 0.3); ctx.fillStyle = WASH; ctx.fill(fl); ctx.strokeStyle = DEEP; ctx.lineWidth = 1.2; ctx.stroke(fl); }
    ctx.restore();
    body(); ctx.strokeStyle = "rgba(23,45,114,0.6)"; ctx.lineWidth = 2; ctx.stroke();
    // the rim, and the tea (or the empty inside)
    ctx.beginPath(); ctx.ellipse(cx, rimY, a, ry, 0, 0, TAU); ctx.fillStyle = "#f3f5fa"; ctx.fill(); ctx.strokeStyle = "rgba(23,45,114,0.6)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, rimY + ry * 0.06, a * 0.91, ry * 0.8, 0, 0, TAU);
    if (o.tea) {
      g = ctx.createLinearGradient(0, rimY - ry, 0, rimY + ry); g.addColorStop(0, K.mix(o.tea, "#000000", 0.3)); g.addColorStop(1, K.mix(o.tea, "#ffffff", 0.1));
      ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - a * 0.25, rimY - ry * 0.05, a * 0.28, ry * 0.18, 0, 0, TAU); ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fill();
    } else { g = ctx.createLinearGradient(0, rimY - ry, 0, rimY + ry); g.addColorStop(0, "#c3cce0"); g.addColorStop(1, "#ffffff"); ctx.fillStyle = g; ctx.fill(); }
    ctx.restore();
  }
  // wood for the plate rack
  function plank(ctx, x, y, w, h, r) {
    ctx.save();
    ctx.fillStyle = "rgba(20,10,5,0.3)"; ctx.fillRect(x + 4, y + h, w, 10);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#94694a"); g.addColorStop(0.16, "#76503a"); g.addColorStop(1, "#56392a");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(25,12,5,0.28)"; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < 5; i++) { const yy = y + h * (0.22 + r() * 0.7); ctx.moveTo(x, yy); for (let xx = x; xx <= x + w; xx += 60) ctx.lineTo(xx, yy + Math.sin(xx * 0.01 + i) * 1.6); }
    ctx.stroke(); ctx.restore();
  }
  function dowel(ctx, x, y, w, h) {
    ctx.save(); ctx.fillStyle = "rgba(20,10,5,0.28)"; ctx.fillRect(x, y + h, w, 6);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#a57a57"); g.addColorStop(0.4, "#86603f"); g.addColorStop(1, "#5a3c2a");
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.restore();
  }
  // a small painted branch, for the footer and the odd corner
  function sprig(ctx, x, y, s, col, dir) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.4 / s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-22, -4, -46, 4); ctx.stroke();
    const p = new Path2D(); leaf(p, -12, -1, -0.6, -1, 15, 4.5); leaf(p, -24, 0, -0.5, 1, 14, 4.2); leaf(p, -35, 2, -0.7, -1, 13, 4);
    ctx.fill(p); ctx.beginPath(); ctx.arc(-50, 5, 4.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ── frame ──
  function progress(ctx, k, d) {
    const n = Math.max(1, k.total), step = Math.min(48, (W - 2 * M) / n), x0 = W / 2 - (n - 1) * step / 2, y = 62;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      if (i <= k.idx) {
        const r = i === k.idx ? 15 : 11.5;
        ctx.fillStyle = "rgba(25,12,22,0.28)"; ctx.beginPath(); ctx.arc(x + 1.5, y + 3, r, 0, TAU); ctx.fill();
        ctx.fillStyle = GLAZE; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.strokeStyle = COB; ctx.lineWidth = i === k.idx ? 4 : 2.5; ctx.beginPath(); ctx.arc(x, y, r - 3, 0, TAU); ctx.stroke();
        if (i === k.idx) { ctx.fillStyle = COB; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill(); }
      } else { ctx.strokeStyle = d ? "rgba(251,248,241,0.5)" : "rgba(27,37,80,0.42)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke(); }
    }
  }
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M; ctx.save(); ctx.textAlign = "center";
    const s = fitF(ctx, str, maxW, 104, fDisp, 50);
    if (one || s >= 86) { ctx.fillText(str, W / 2, y); ctx.restore(); return y + 34; }
    const r = wrapFit(ctx, str, maxW, 2, 104, fDisp, 60), lh = Math.round(r.s * 0.98);
    r.ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * lh)); ctx.restore();
    return y + (r.ls.length - 1) * lh + 34;
  }
  // an italic line (or two) under a heading
  function sub(ctx, str, y, col, size) { ctx.save(); ctx.fillStyle = col; ctx.textAlign = "center"; const r = wrapFit(ctx, str, W - 2 * M, 2, size || 42, fIt, 30); r.ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * r.s * 1.25)); ctx.restore(); return y + (r.ls.length - 1) * r.s * 1.25; }
  // the small print, at full strength (the cloth is mid-toned)
  function note(ctx, str, col, y) { ctx.save(); ctx.fillStyle = col; ctx.textAlign = "center"; ctx.font = fBody(28); K.lines(ctx, str, W - 2 * M, 3).forEach((l, i) => ctx.fillText(l, W / 2, (y || 1690) + i * 38)); ctx.restore(); }

  // ── cards ──
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", cx = 540, cy = 742, R = 462, rw = plate(ctx, cx, cy, R, { pat: "grand", rim: 0.25, blur: true });
    ctx.save(); ctx.textAlign = "center";
    // whose: user data, shrunk to fit the well where it sits
    const who = o.user ? `${o.user}'s` : "Your", ny = cy - 182, chordAt = y => 2 * Math.sqrt(Math.max(0, rw * rw - (y - cy) * (y - cy))) - 48;
    ctx.fillStyle = INK;
    let cut = -1; for (let i = 2; i < who.length - 2; i++) if (/[_.\-]/.test(who[i - 1]) && (cut < 0 || Math.abs(i - who.length / 2) < Math.abs(cut - who.length / 2))) cut = i;
    if (fitF(ctx, who, chordAt(ny - 52), 74, fDisp, 16) >= 44 || cut < 0) ctx.fillText(who, cx, ny);
    else {
      const a = who.slice(0, cut), b2 = who.slice(cut);
      for (let s = 66; s >= 16; s -= 2) {
        ctx.font = fDisp(s); const lh = s * 1.1;
        if (s === 16 || (ctx.measureText(a).width <= chordAt(ny - lh - s * 0.7) && ctx.measureText(b2).width <= chordAt(ny - s * 0.7))) { ctx.fillText(a, cx, ny - lh); ctx.fillText(b2, cx, ny); break; }
      }
    }
    const yr = st.year === "all" ? "Ever" : String(st.year);
    ctx.fillStyle = COB; fitF(ctx, yr, 2 * rw - 150, 268, fNum, 120); ctx.fillText(yr, cx, cy + 90);
    ctx.fillStyle = INK; ctx.font = fDisp(70); ctx.fillText(writer ? "on AO3, written." : "on AO3, wrapped.", cx, cy + 190);
    sprig(ctx, cx - 12, cy + 236, 1, COB, 1); sprig(ctx, cx + 12, cy + 236, 1, COB, -1);
    ctx.restore();
    // a side plate with the totals on it, and a cup of tea
    const px = 318, py = 1462, pr = 236, prw = plate(ctx, px, py, pr, { pat: "lattice", rim: 0.23 });
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.fillStyle = INK; drawLines(ctx, inCircle(ctx, line, py, prw - 16, 42, 24, fIt, 1.25), px);
    cupTop(ctx, 792, 1500, 116, { tea: TEA, handle: -0.5, pat: "garland" });
    return C.coral;
  }

  // the months: twelve plates standing on a wooden rack, each as big as its count (an empty month is a plain plate saying 0)
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 ? st.busiest : 0, max = Math.max(1, ...ms), r = k.rnd;
    ctx.fillStyle = INK; heading(ctx, st.year === "all" ? "Month by month" : "Your reading year", 318, k, true);
    sub(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, 398, INK, 40);
    const top = 470, rowH = 288, rMax = 114, rMin = 76, xs = [W / 2 - 296, W / 2, W / 2 + 296], shelf = q => top + 252 + q * rowH;
    // the rack's two posts
    [[46, 34], [W - 80, 34]].forEach(([x, w]) => {
      ctx.save(); ctx.fillStyle = "rgba(20,10,5,0.25)"; ctx.fillRect(x + 6, top + 16, w, shelf(3) + 40 - top); ctx.restore();
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#8a6145"); g.addColorStop(0.5, "#6b4a33"); g.addColorStop(1, "#4f3424");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, top + 6, w, shelf(3) + 46 - top - 6, 6); ctx.fill();
    });
    for (let q = 0; q < 4; q++) {
      const sy = shelf(q);
      for (let j = 0; j < 3; j++) {
        const i = q * 3 + j, n = ms[i], rr = rMin + (rMax - rMin) * Math.sqrt(n / max), cx = xs[j], cy = sy - rr + 6, busy = i === b && n > 0;
        const rw = plate(ctx, cx, cy, rr, { pat: n ? PATS[(i * 5) % PATS.length] : "plain", rim: 0.27, well: busy ? COB : null, shadow: 0.38 });
        // the count, near the same size on every plate so an empty month's 0 reads like the rest
        const s = 66 + 12 * Math.sqrt(n / max), ty = cy - rr * 0.1 + s * 0.2, str = K.fmt(n);
        ctx.fillStyle = busy ? GLAZE : n ? COB : MUTE; fitF(ctx, str, rw * 1.6, s, fNum, 28);
        ctx.textAlign = "center"; ctx.fillText(str, cx, ty);
        ctx.fillStyle = busy ? GLAZE : INK; ctx.font = fIt(24); ctx.fillText(n === 1 ? "fic" : "fics", cx, ty + 30); ctx.textAlign = "left";
      }
      dowel(ctx, 52, sy - 26, W - 104, 13);
      plank(ctx, 40, sy, W - 80, 44, r);
      ctx.fillStyle = CREAM; ctx.font = fBody(26, 600); ctx.textAlign = "center";
      for (let j = 0; j < 3; j++) ctx.fillText(K.MONTHS_LONG[q * 3 + j], xs[j], sy + 31);
      ctx.textAlign = "left";
    }
    note(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), INK, 1698);
    return C.mint;
  }

  // the ratings: five teacups, each as big as its count, the tea stronger the spicier the rating (an empty cup for none)
  const BREW = { "General Audiences": "#b9c77a", "Teen And Up Audiences": "#d8a240", "Mature": "#b0602a", "Explicit": "#6a2216", "Not Rated": "#cdbca6" };
  const RCODE = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    ctx.fillStyle = CREAM; const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 318, k);
    sub(ctx, "The spicier the rating, the stronger the tea.", hy + 52, CREAM, 38);
    const max = Math.max(1, ...st.ratings.map(r => r.n)), aMin = 56, aMax = 118;
    const spots = [[205, 790], [540, 790], [875, 790], [372, 1268], [708, 1268]];
    st.ratings.slice(0, 5).forEach((r, i) => {
      const [x, by] = spots[i], a = aMin + (aMax - aMin) * Math.sqrt(r.n / max), pct = base ? Math.round(r.n / base * 100) : 0;
      cupSide(ctx, x - a * 0.12, by, a, { tea: r.n ? BREW[r.name] : null, letter: RCODE[r.name] });
      const ly = by + aMax * 0.34 + 52;
      ctx.fillStyle = CREAM; ctx.textAlign = "center";
      fitF(ctx, K.RSHORT[r.name] || r.name, 290, 32, s => fBody(s, 600), 22); ctx.fillText(K.RSHORT[r.name] || r.name, x, ly);
      ctx.font = fNum(66); ctx.fillText(`${pct}%`, x, ly + 74);
      ctx.font = fIt(28); ctx.fillText(plural(r.n, unit), x, ly + 116, 290);
      ctx.textAlign = "left";
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) { ctx.fillStyle = CREAM; ctx.textAlign = "center"; ctx.font = fDisp(44); ctx.fillText("Categories", W / 2, 1620); ctx.font = fBody(40, 600); K.lines(ctx, cats, W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, W / 2, 1680 + i * 50)); ctx.textAlign = "left"; }
    return C.violet;
  }

  // ── more china: a teapot from the side, tea leaves ──
  function teapot(ctx, cx, cy, s) {
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const edge = "rgba(23,45,114,0.6)";
    const side = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, "#c6d0e4"); g.addColorStop(0.3, "#ffffff"); g.addColorStop(0.62, "#f3f5fa"); g.addColorStop(1, "#b9c4dc"); return g; };
    ctx.fillStyle = "rgba(10,4,14,0.34)"; ctx.beginPath(); ctx.ellipse(cx + s * 0.12, cy + s * 0.84, s * 1.3, s * 0.17, 0, 0, TAU); ctx.fill();
    // the foot
    ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy + s * 0.66); ctx.lineTo(cx - s * 0.56, cy + s * 0.84); ctx.ellipse(cx, cy + s * 0.84, s * 0.56, s * 0.07, 0, Math.PI, 0, true); ctx.lineTo(cx + s * 0.5, cy + s * 0.66); ctx.closePath();
    ctx.fillStyle = side(cx - s * 0.56, cx + s * 0.56); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
    // the spout, from the body's lower left up to its tip, with a cobalt band at the tip
    ctx.beginPath(); ctx.moveTo(cx - s * 0.7, cy + s * 0.24); ctx.bezierCurveTo(cx - s * 1.12, cy + s * 0.14, cx - s * 1.22, cy - s * 0.38, cx - s * 1.52, cy - s * 0.64);
    ctx.lineTo(cx - s * 1.4, cy - s * 0.76); ctx.bezierCurveTo(cx - s * 1.14, cy - s * 0.52, cx - s * 0.98, cy - s * 0.22, cx - s * 0.72, cy - s * 0.2); ctx.closePath();
    ctx.fillStyle = side(cx - s * 1.52, cx - s * 0.7); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s * 1.47, cy - s * 0.6); ctx.lineTo(cx - s * 1.36, cy - s * 0.72); ctx.strokeStyle = COB; ctx.lineWidth = s * 0.08; ctx.stroke();
    // the handle
    const hp = () => { ctx.beginPath(); ctx.moveTo(cx + s * 0.8, cy - s * 0.44); ctx.bezierCurveTo(cx + s * 1.58, cy - s * 0.64, cx + s * 1.62, cy + s * 0.34, cx + s * 0.82, cy + s * 0.4); };
    hp(); ctx.strokeStyle = DEEP; ctx.lineWidth = s * 0.2; ctx.stroke(); hp(); ctx.strokeStyle = GLAZE; ctx.lineWidth = s * 0.13; ctx.stroke(); hp(); ctx.strokeStyle = COB; ctx.lineWidth = s * 0.03; ctx.stroke();
    // the body, and what is painted on it: a band round the shoulder with scallops, a spray of flowers, a line above the foot
    const body = () => { ctx.beginPath(); ctx.ellipse(cx, cy, s, s * 0.8, 0, 0, TAU); };
    let g = ctx.createRadialGradient(cx - s * 0.38, cy - s * 0.32, s * 0.08, cx, cy, s * 1.05); g.addColorStop(0, "#ffffff"); g.addColorStop(0.7, "#eef1f7"); g.addColorStop(1, "#b8c3da");
    body(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); body(); ctx.clip();
    ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.58, s * 1.12, s * 0.24, 0, 0, Math.PI); ctx.ellipse(cx, cy - s * 0.44, s * 1.12, s * 0.24, 0, Math.PI, 0, true); ctx.closePath(); ctx.fillStyle = COB; ctx.fill();
    const sc = new Path2D(); for (let i = 1; i < 16; i++) { const t = Math.PI * i / 16, x = cx + Math.cos(t) * s * 1.12, y = cy - s * 0.44 + Math.sin(t) * s * 0.24, rr = s * 0.055; sc.moveTo(x + rr, y); sc.arc(x, y, rr, 0, TAU); }
    ctx.fillStyle = WASH; ctx.fill(sc);
    const fl = new Path2D(), lv = new Path2D(), mid = new Path2D();
    [[0.0, 0.12, 0.3, 0.2], [0.4, -0.04, 0.2, 1.1], [-0.42, 0.26, 0.17, 2.3]].forEach(([dx, dy, z, rot]) => { const x = cx + dx * s, y = cy + dy * s; flower(fl, x, y, z * s, rot); mid.moveTo(x + z * s * 0.22, y); mid.arc(x, y, z * s * 0.22, 0, TAU); });
    [[-0.22, 0.02, -1, -0.5], [0.2, 0.22, 1, 0.4], [0.18, -0.1, 0.8, -0.9], [-0.25, 0.3, -0.9, 0.6], [0.55, 0.16, 0.6, 0.8]].forEach(([dx, dy, ux, uy]) => leaf(lv, cx + dx * s, cy + dy * s, ux, uy, s * 0.26, s * 0.075));
    ctx.fillStyle = WASH; ctx.fill(fl); ctx.strokeStyle = DEEP; ctx.lineWidth = Math.max(1.2, s * 0.012); ctx.stroke(fl); ctx.fillStyle = DEEP; ctx.fill(mid); ctx.fillStyle = COB; ctx.fill(lv);
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.52, s * 1.12, s * 0.2, 0, 0, Math.PI); ctx.strokeStyle = COB; ctx.lineWidth = s * 0.045; ctx.stroke();
    ctx.restore();
    body(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
    // the lid: a low dome on its rim, a knob on top
    ctx.beginPath(); ctx.moveTo(cx - s * 0.44, cy - s * 0.7); ctx.bezierCurveTo(cx - s * 0.4, cy - s * 0.98, cx + s * 0.4, cy - s * 0.98, cx + s * 0.44, cy - s * 0.7); ctx.closePath();
    ctx.fillStyle = side(cx - s * 0.44, cx + s * 0.44); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.7, s * 0.47, s * 0.075, 0, 0, TAU); ctx.fillStyle = "#eef1f7"; ctx.fill(); ctx.strokeStyle = COB; ctx.lineWidth = s * 0.03; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.84, s * 0.34, s * 0.05, 0, 0, Math.PI); ctx.strokeStyle = COB; ctx.lineWidth = s * 0.022; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - s * 1.0, s * 0.1, s * 0.08, 0, 0, TAU); ctx.fillStyle = side(cx - s * 0.1, cx + s * 0.1); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
    // a streak of light
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = s * 0.06; ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.82, s * 0.62, 0, Math.PI * 1.08, Math.PI * 1.3); ctx.stroke();
    ctx.restore();
  }
  // tea leaves left round the wall of a cup whose inside has radius R (a few strays further in)
  function leaves(ctx, cx, cy, R, r) {
    const a1 = new Path2D(), a2 = new Path2D(), sp = new Path2D(), n = 7;
    for (let c = 0; c < n; c++) {
      const ca = (c + 0.2 + r() * 0.6) / n * TAU, cd = R * (0.86 + r() * 0.05);
      for (let i = 0; i < 12; i++) {
        const a = ca + (r() - 0.5) * 0.34, d = cd + (r() - 0.5) * R * 0.09, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, len = 10 + r() * 15, ang = r() * TAU;
        leaf(i % 3 ? a1 : a2, x, y, Math.cos(ang), Math.sin(ang), len, len * 0.34);
      }
    }
    for (let i = 0; i < 46; i++) { const a = r() * TAU, d = R * (0.84 + r() * 0.12), sx = cx + Math.cos(a) * d, sy = cy + Math.sin(a) * d, sr = 1.3 + r() * 2.2; sp.moveTo(sx + sr, sy); sp.arc(sx, sy, sr, 0, TAU); }
    ctx.fillStyle = "#3b2313"; ctx.fill(a1); ctx.fillStyle = "#6e4627"; ctx.fill(a2); ctx.fillStyle = "#4a2e18"; ctx.fill(sp);
  }

  // a number and what it counts, in the well of a plate (centred on cx, cy, the well's radius rw)
  function onPlate(ctx, cx, cy, rw, num, label, o) {
    o = o || {}; const col = o.col || COB, lcol = o.lcol || INK;
    ctx.save(); ctx.textAlign = "center";
    ctx.font = fIt(30); const lb = label ? wrapFit(ctx, label, rw * 1.45, 2, o.ls || 32, fIt, 20) : null, lh = lb ? lb.s * 1.18 : 0;
    const big = Math.min(o.size || rw * 0.62, 170); ctx.fillStyle = col; const s = fitF(ctx, num, rw * 1.72, big, f => fNum(f, o.w || 700), 26);
    const block = s * 0.72 + (lb ? 18 + lb.ls.length * lh : 0), top = cy - block / 2 + (o.dy || 0);
    ctx.fillText(num, cx, top + s * 0.72);
    if (lb) { ctx.fillStyle = lcol; ctx.font = fIt(lb.s); lb.ls.forEach((l, i) => ctx.fillText(l, cx, top + s * 0.72 + 18 + lh * 0.8 + i * lh)); }
    ctx.restore();
  }

  // ranked lists: a column of plates (teacups for the ships), each as big as its count, the count painted in the middle,
  // the name beside it. A list of one gets one big plate in the middle of the card.
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n || 5); if (!items.length) return y;
    const id = (k && k.id) || "", cups = /ships/.test(id), max = Math.max(1, items[0].n), n = items.length, bottom = 1740;
    const unit = it => it.n === 1 ? o.unit : o.unit + "s", pat = i => PATS[(i * 2 + id.length) % PATS.length];
    const vessel = (it, i, x, cy, r) => {
      if (cups) { const ri = cupTop(ctx, x, cy, r / 1.45, { tea: TEA, handle: 0.55, pat: pat(i) }); onPlate(ctx, x, cy, ri * 1.04, K.fmt(it.n), unit(it), { col: CREAM, lcol: CREAM, size: ri * 0.82, ls: Math.max(20, ri * 0.34) }); }
      else { const rw = plate(ctx, x, cy, r, { pat: pat(i), rim: 0.27 }); onPlate(ctx, x, cy, rw, K.fmt(it.n), unit(it), { size: rw * 0.7, ls: Math.max(22, rw * 0.3) }); }
    };
    if (n === 1) {
      const it = items[0], r = 250;
      ctx.save(); const t = wrapFit(ctx, o.label(it), W - 2 * M, 3, 64, s => fBody(s, 600), 36); ctx.restore();
      const cy = y + Math.max(40, (bottom - y - (2 * r + 150 + t.ls.length * t.s * 1.16)) * 0.42) + r;
      vessel(it, 0, W / 2, cy, r);
      ctx.save(); ctx.fillStyle = fg; ctx.textAlign = "center";
      ctx.font = fIt(30); ctx.fillText("No. 1", W / 2, cy + r + 74); ctx.font = fBody(t.s, 600);
      t.ls.forEach((l, j) => ctx.fillText(l, W / 2, cy + r + 150 + j * t.s * 1.16));
      ctx.restore();
      return cy + r + 150 + t.ls.length * t.s * 1.16;
    }
    const few = n <= 3, rowH = Math.min(few ? 380 : n === 4 ? 300 : 262, (bottom - y) / n), rMax = Math.min(few ? 160 : n === 4 ? 128 : 118, rowH * 0.45), rMin = rMax * 0.64;
    const x0 = M + rMax, tx = M + 2 * rMax + 44, tw = W - M - tx, y1 = y + Math.max(0, (bottom - y - rowH * n) * 0.3);
    items.forEach((it, i) => {
      const r = rMin + (rMax - rMin) * Math.sqrt(it.n / max), cy = y1 + rowH * (i + 0.5);
      vessel(it, i, x0, cy, r);
      ctx.fillStyle = fg; const lab = o.label(it), s1 = fitF(ctx, lab, tw, 52, s => fBody(s, 600), 46);
      let t = ctx.measureText(lab).width <= tw ? { s: s1, ls: [lab] } : wrapFit(ctx, lab, tw, 2, 52, s => fBody(s, 600), 36);
      if (few && (t.ls.length > 2 || wraps(ctx, lab, tw).n > 2)) t = wrapFit(ctx, lab, tw, 3, 46, s => fBody(s, 600), 30);
      const lh = t.s * 1.16, rk = 34;
      const top = cy - (rk + (t.ls.length - 1) * lh + t.s * 0.74) / 2;
      ctx.font = fIt(28); ctx.fillText(`No. ${i + 1}`, tx, top + 20);
      ctx.font = fBody(t.s, 600); t.ls.forEach((l, j) => ctx.fillText(l, tx, top + rk + t.s * 0.74 + j * lh));
    });
    return y1 + rowH * n;
  }
  function listCard(ctx, k, title, subline, list, opts, col) {
    ctx.fillStyle = INK; let y = heading(ctx, title, 318, k);
    if (subline) y = sub(ctx, subline, y + 52, INK, 40);
    rank(ctx, list, y + 46, INK, null, Object.assign({ n: 5, label: x => x.name, unit: "fic" }, opts), k);
    return col;
  }
  const howMany = st => `${plural(st.fandoms.length, "fandom")} ${st.year === "all" ? "so far" : "this year"}`;
  const fandoms = (ctx, st, o, k) => listCard(ctx, k, "Where you lived", howMany(st), st.fandoms, { label: x => x.short }, C.sun);
  const ships = (ctx, st, o, k) => listCard(ctx, k, "The ships you sailed", "", st.ships, {}, C.coral);
  const characters = (ctx, st, o, k) => listCard(ctx, k, "Who you kept coming back to", "", st.chars, {}, C.mint);
  const wfandoms = (ctx, st, o, k) => listCard(ctx, k, "Where you wrote", howMany(st), st.fandoms, { label: x => x.short, unit: "work" }, C.sun);
  const wships = (ctx, st, o, k) => listCard(ctx, k, "The ships you wrote", "", st.ships, { unit: "work" }, C.coral);
  const wchars = (ctx, st, o, k) => listCard(ctx, k, "Who you wrote about", "", st.chars, { unit: "work" }, C.mint);

  // the numbers: the big count in a dinner plate, the rest on four side plates
  function tally(ctx, k, lead, big, after, rows, foot) {
    const cx = 540, cy = 586, R = 318, rw = plate(ctx, cx, cy, R, { pat: "lattice", rim: 0.24, blur: true });
    ctx.save(); ctx.textAlign = "center";
    ctx.fillStyle = INK; ctx.font = fDisp(60); ctx.fillText(lead, cx, cy - 122);
    ctx.fillStyle = COB; fitF(ctx, big, 2 * rw - 50, 210, fNum, 60); ctx.fillText(big, cx, cy + 70);
    ctx.fillStyle = INK; fitF(ctx, after, 2 * rw - 130, 56, fDisp, 34); ctx.fillText(after, cx, cy + 152);
    ctx.restore();
    const spots = [[290, 1096, "garland"], [790, 1080, "drapes"], [290, 1466, "vine"], [790, 1450, "band"]], r = 178;
    rows.forEach(([a, b], i) => { const [x, y, pat] = spots[i], w = plate(ctx, x, y, r, { pat, rim: 0.26 }); onPlate(ctx, x, y, w, a, b, { size: 82 }); });
    note(ctx, foot, CREAM, 1704);
    return C.ink;
  }
  function numbers(ctx, st, o, k) {
    return tally(ctx, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]],
      K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    return tally(ctx, k, "You wrote", K.fmt(st.words), all ? "words on AO3" : `words in ${st.year}`,
      [[K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
        [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
      all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // the tags: painted across one big plate, each as big as how often it came up, small flowers between them
  function tags(ctx, st, o, k) {
    ctx.fillStyle = INK; heading(ctx, "Your tags, wrangled", 318, k, true);
    sub(ctx, st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", 398, INK, 40);
    const cx = 540, cy = 1062, R = 476, rw = plate(ctx, cx, cy, R, { pat: "garland", rim: 0.17, blur: true }) - 22;
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), gap = 46;
    const sized = list.map((t, i) => ({ t, i, s: Math.round(38 + 30 * Math.sqrt(t.n / max)), f: i < 3 ? (s => fNum(s, 700)) : (s => fBody(s, 600)) }));
    const chord = (y0, y1) => { const d = Math.max(Math.abs(y0 - cy), Math.abs(y1 - cy)); return d >= rw ? 0 : 2 * Math.sqrt(rw * rw - d * d); };
    // lay the lines out from a top edge; returns the lines and where they end
    const layout = top => {
      const q = sized.slice(), rows = []; let y = top, i = 0;
      while (i < q.length) {
        const lh = q[i].s * 1.32, wmax = chord(y, y + lh) - 20; if (wmax < 160) { if (y > cy) break; y += 20; continue; }
        const row = []; let used = 0;
        while (i < q.length) {
          const d = q[i], nm = d.part || d.t.name.replace(/\s+/g, " ").trim(), lo = Math.max(30, Math.round(d.s * 0.75)); let s = d.s, lb = nm; ctx.font = d.f(s);
          while (ctx.measureText(lb).width > wmax && s > lo) { s -= 2; ctx.font = d.f(s); }
          if (ctx.measureText(lb).width > wmax) {
            if (row.length) break;
            lb = K.lines(ctx, nm, wmax, 2)[0]; const rest = nm.slice(lb.length).trim();
            if (rest) q.splice(i + 1, 0, Object.assign({}, d, { part: rest, s }));
          }
          const w = ctx.measureText(lb).width;
          if (row.length && used + gap + w > wmax) break;
          row.push({ d, s, lb, w }); used += (row.length > 1 ? gap : 0) + w; i++;
        }
        const rh = Math.max(...row.map(x => x.s)) * 1.32;
        rows.push({ row, used, y, rh }); y += rh;
        if (y > cy + rw - 40) break;
      }
      return { rows, end: y, all: i >= q.length };
    };
    const centred = () => { let top = cy - 260, L = layout(top); for (let it = 0; it < 4; it++) { top = cy - (L.end - top) / 2; L = layout(top); } return L; };
    let L = centred();
    while (!L.all && sized.length > 3) { sized.pop(); L = centred(); }
    const COLS = [COB, INK, HOT];
    L.rows.forEach(({ row, used, y, rh }) => {
      if (y + rh > cy + rw + 4) return;
      let x = cx - used / 2; const base = y + rh * 0.72;
      row.forEach((e, j) => {
        ctx.font = e.d.f(e.s); ctx.fillStyle = COLS[e.d.i % 3]; ctx.fillText(e.lb, x, base);
        x += e.w;
        if (j < row.length - 1) { const fl = new Path2D(); flower(fl, x + gap / 2, base - e.s * 0.3, 15, e.d.i); ctx.fillStyle = WASH; ctx.fill(fl); ctx.fillStyle = DEEP; ctx.beginPath(); ctx.arc(x + gap / 2, base - e.s * 0.3, 3.2, 0, TAU); ctx.fill(); x += gap; }
      });
    });
    cupTop(ctx, 930, 1640, 74, { tea: TEA, handle: 2.6, pat: "dots" });
    return C.lilac;
  }

  // the reader type, read from the leaves left in a cup
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), the = name !== t.name, writer = st.kind === "writer", r = K.rng("leaves:" + t.name);
    ctx.fillStyle = INK; heading(ctx, writer ? "Your writer type" : "Your reader type", 318, k, true);
    sub(ctx, "as read in the tea leaves", 398, INK, 40);
    const cx = 540, cy = 912, cr = 352;
    plate(ctx, cx, cy, cr * 1.25, { pat: "drapes", rim: 0.2, blur: true });
    const ri = cupTop(ctx, cx, cy, cr, { saucer: false, handle: -0.38, inner: 0.8 }) / 0.9;
    // a tide line where the tea stood, then the leaves
    ctx.save(); ctx.strokeStyle = "rgba(150,96,44,0.28)"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, ri * 0.95, 0, TAU); ctx.stroke(); ctx.restore();
    leaves(ctx, cx, cy, ri, r);
    ctx.save(); ctx.textAlign = "center";
    const b = inCircle(ctx, name, cy + (the ? 30 : 0), ri * 0.72, 110, 40, s => fNum(s, 700), 1.04, true);
    if (the) { ctx.fillStyle = INK; ctx.font = fDisp(60); ctx.fillText("The", cx, b.top - 10); }
    ctx.fillStyle = COB; drawLines(ctx, b, cx);
    ctx.restore();
    ctx.save(); ctx.fillStyle = INK; ctx.textAlign = "center";
    const y0 = 1452, tl = wrapFit(ctx, t.line, W - 2 * M, 4, 48, fDisp, 34); tl.ls.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * tl.s * 1.12));
    if (t.traits && t.traits.length) { const y = y0 + tl.ls.length * tl.s * 1.12 + 30; ctx.font = fIt(32); ctx.fillText("With a side of:", W / 2, y); ctx.font = fBody(38, 600); K.lines(ctx, t.traits.join(" · "), W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, W / 2, y + 52 + i * 48)); }
    ctx.restore();
    return C.coral;
  }

  // a work's title, its author and fandom, on a platter; returns the platter's foot
  function workPlatter(ctx, y, title, subs, pat) {
    ctx.font = fDisp(62); const tl = wrapFit(ctx, title, W - 2 * M - 120, 3, 64, fDisp, 44), lh = tl.s * 1.08;
    const s2 = subs.filter(s => s && s[0]), h = 120 + tl.ls.length * lh + s2.length * 50 + 70;
    const box = platter(ctx, 66, y, W - 132, h, { pat: pat || "lattice", rimW: 52 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = INK; ctx.font = fDisp(tl.s);
    let yy = y + 52 + 62 + tl.s * 0.72; tl.ls.forEach((l, i) => ctx.fillText(l, W / 2, yy + i * lh)); yy += (tl.ls.length - 1) * lh + 58;
    s2.forEach(([str, col, f]) => { ctx.fillStyle = col || INK; ctx.font = f || fBody(34); ctx.fillText(K.lines(ctx, str, box.w - 60, 1)[0] || "", W / 2, yy); yy += 50; });
    ctx.restore();
    return y + h;
  }
  const short = f => typeof FW !== "undefined" && FW.shortFandom ? FW.shortFandom(f) : f;
  const fandomsOf = w => (w.f || []).map(short).join(", ");
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(short).join(", ");

  // the reread: the work on a platter, the teapot that kept being refilled, and a cup for every visit
  function reread(ctx, st, o, k) {
    const w = st.reread, v = Math.max(1, w.v);
    ctx.fillStyle = CREAM; const hy = heading(ctx, "The one you couldn't put down", 318, k);
    const yb = workPlatter(ctx, hy + 40, w.t, [["by " + w.a.join(", "), INK], [fandomsOf(w), HOT, fBody(34, 600)], [`${K.fmt(w.w)} words`, INK, fBody(30)]]);
    const ty = Math.max(yb + 230, 1220);
    teapot(ctx, 300, ty, 150);
    ctx.save(); ctx.fillStyle = CREAM; ctx.textAlign = "center";
    const str = `${K.fmt(w.v)}×`; fitF(ctx, str, 420, 210, fNum, 90); ctx.fillText(str, 770, ty + 40);
    ctx.font = fDisp(52); ctx.fillText(w.v > 1 ? "visits." : "visit.", 770, ty + 110);
    ctx.font = fIt(34); ctx.fillText(w.v > 1 ? "You kept coming back." : "Every fic got one visit. Restraint!", 770, ty + 160, 470);
    ctx.restore();
    // a cup for every visit (up to twelve)
    const nCups = Math.min(12, v), cr = nCups <= 4 ? 46 : 30, step = Math.min(cr * 2.6, (W - 2 * M) / nCups), x0 = W / 2 - (nCups - 1) * step / 2, cyy = Math.min(1700, ty + 300);
    for (let i = 0; i < nCups; i++) cupTop(ctx, x0 + i * step, cyy, cr, { tea: TEA, saucer: false, handle: -0.6 });
    return C.ink;
  }

  // the long haul: the word count on a long platter, the title under it, two plates for the rest
  function longhaul(ctx, st, o, k) {
    const w = st.longest, all = st.year === "all";
    ctx.fillStyle = INK; heading(ctx, "The long haul", 318, k, true);
    sub(ctx, all ? "Your longest fic" : "Your longest fic this year", 398, INK, 40);
    const box = platter(ctx, 60, 450, W - 120, 400, { pat: "drapes", rimW: 66, cut: 84 });
    ctx.save(); ctx.textAlign = "center";
    ctx.fillStyle = COB; const s = fitF(ctx, K.fmt(w.w), box.w - 110, 160, fNum, 70), nb = box.y + (box.h - s * 0.92 - 44) / 2 + s * 0.72;
    ctx.fillText(K.fmt(w.w), W / 2, nb);
    ctx.fillStyle = INK; ctx.font = fDisp(48); ctx.fillText(w.w === 1 ? "word" : "words", W / 2, nb + s * 0.2 + 40);
    ctx.font = fDisp(56); const tl = wrapFit(ctx, w.t, W - 2 * M, 3, 58, fDisp, 40), lh = tl.s * 1.08;
    let y = 952; tl.ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * lh)); y += (tl.ls.length - 1) * lh + 52;
    ctx.font = fBody(34); ctx.fillText(K.lines(ctx, "by " + w.a.join(", "), W - 2 * M, 1)[0], W / 2, y);
    ctx.restore();
    const py = Math.max(y + 250, 1340);
    let rw = plate(ctx, 300, py, 212, { pat: "garland", rim: 0.25 });
    onPlate(ctx, 300, py, rw, `${Math.round(st.wipShare * 100)}%`, "still works in progress. Brave.", { size: 104, ls: 30 });
    rw = plate(ctx, 790, py + 14, 184, { pat: "dots", rim: 0.26 });
    onPlate(ctx, 790, py + 14, rw, K.fmt(st.oneshots), st.oneshots === 1 ? "oneshot" : "oneshots", { size: 96 });
    ctx.save(); ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.font = fIt(36); ctx.fillText(`The average fic ran ${plural(st.avgWords, "word")}.`, W / 2, Math.min(1760, py + 286), W - 2 * M); ctx.restore();
    return C.sun;
  }

  // the summary: everything on one big platter, a cup of tea at its corner
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all";
    const ttl = writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`);
    ctx.save(); ctx.fillStyle = INK; ctx.textAlign = "center"; fitF(ctx, ttl, W - 2 * M, 66, fDisp, 40); ctx.fillText(ttl, W / 2, 264); ctx.restore();
    const box = platter(ctx, 54, 300, W - 108, 1224, { pat: "garland", rimW: 64, cut: 110 });
    const L = box.x + 34, R = box.x + box.w - 34, kw = 290, lim = box.y + box.h - 470;
    let y = box.y + 70;
    const row = (key, v, col) => {
      if (!v || y > lim) return; ctx.fillStyle = INK; fitF(ctx, key, kw - 18, 30, s => fNum(s, 600), 20); ctx.fillText(key, L, y);
      ctx.fillStyle = col || COB; ctx.font = fBody(33); const ny = K.text(ctx, v, L + kw, y, R - L - kw, 44, Math.min(3, 1 + Math.floor((lim - y) / 44))); y = Math.max(ny, y + 44) + 24;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "", INK);
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
    const ry = box.y + box.h - 410;
    ctx.strokeStyle = COB; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L, ry); ctx.lineTo(R, ry); ctx.stroke();
    const fl = new Path2D(); flower(fl, W / 2, ry, 22, 0.3); ctx.fillStyle = GLAZE; ctx.beginPath(); ctx.arc(W / 2, ry, 26, 0, TAU); ctx.fill(); ctx.fillStyle = WASH; ctx.fill(fl); ctx.fillStyle = DEEP; ctx.beginPath(); ctx.arc(W / 2, ry, 4.5, 0, TAU); ctx.fill();
    ctx.fillStyle = INK; const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`; fitF(ctx, nm, R - L, 64, fNum, 30); ctx.fillText(nm, L, ry + 82, R - L);
    ctx.font = fIt(34); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L, ry + 134, R - L);
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([a, b], i) => {
      const x = L + (i % 2) * ((R - L) / 2), yy = ry + 210 + Math.floor(i / 2) * 104;
      ctx.fillStyle = INK; ctx.font = fIt(28); ctx.fillText(a, x, yy);
      ctx.fillStyle = COB; fitF(ctx, b, (R - L) / 2 - 30, 54, fNum, 30); ctx.fillText(b, x, yy + 56);
    });
    cupTop(ctx, 900, 1640, 92, { tea: TEA, handle: 2.4, pat: "garland" });
    return C.lilac;
  }

  // writer: the readers' numbers, each on its own plate
  function wreach(ctx, st, o, k) {
    ctx.fillStyle = INK; heading(ctx, "Your readers showed up", 318, k);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    const spots = [[330, 690, 225, "band"], [790, 720, 185, "garland"], [250, 1145, 158, "lattice"], [575, 1215, 155, "drapes"], [880, 1140, 140, "vine"]];
    rows.forEach(([n, lb], i) => { const [x, y, r, pat] = spots[i], rw = plate(ctx, x, y, r, { pat, rim: 0.25, blur: i === 0 }); onPlate(ctx, x, y, rw, K.fmt(n), lb, { size: i ? 92 : 120 }); });
    if (rows.length === 4) cupTop(ctx, 880, 1140, 84, { tea: TEA, handle: 2.5, pat: "vine" });
    if (st.userSubs) { ctx.save(); ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.font = fDisp(48); K.lines(ctx, `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, W / 2, 1490 + i * 54)); ctx.restore(); }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, INK, 1690);
    return C.sun;
  }
  // writer: a work on a platter, its big number on a dinner plate, the rest on side plates
  function workCard(ctx, k, title, w, bigN, bigL, minis, line, foot, col, light) {
    const ink = light ? INK : CREAM;
    ctx.fillStyle = ink; const hy = heading(ctx, title, 318, k);
    const yb = workPlatter(ctx, hy + 40, w.t, [[fandomLine(w), HOT, fBody(34, 600)]]);
    const py = yb + 40 + 196, rw = plate(ctx, W / 2, py, 196, { pat: "band", rim: 0.25, blur: true });
    onPlate(ctx, W / 2, py, rw, bigN, bigL, { size: 116 });
    const sy = Math.min(py + 196 + 60 + 136, 1570), xs = minis.length === 3 ? [210, 540, 870] : [330, 750];
    minis.forEach(([a, b], i) => { const x = xs[i], rr = plate(ctx, x, sy, 136, { pat: ["garland", "lattice", "vine"][i], rim: 0.26 }); onPlate(ctx, x, sy, rr, a, b, { size: 70, ls: 26 }); });
    if (line) { ctx.save(); ctx.fillStyle = ink; ctx.textAlign = "center"; ctx.font = fIt(38); K.lines(ctx, line, W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, W / 2, sy + 136 + 70 + i * 46)); ctx.restore(); }
    note(ctx, foot, ink, 1740);
    return col;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    return workCard(ctx, k, "Your most-read work", w, K.fmt(w.h), w.h === 1 ? "hit" : "hits", [[K.fmt(w.k), "kudos"], [K.fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads"], [K.fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks"]], "",
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, C.violet, false);
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rr = Math.round(w.k / w.h * 1000) / 10;
    return workCard(ctx, k, "The one they loved most", w, String(rr), "kudos per 100 hits", [[K.fmt(w.k), "kudos"], [K.fmt(w.h), w.h === 1 ? "hit" : "hits"]],
      `Across all the works on these cards, it was ${st.kph}.`, "Works with fewer than 100 hits are left out.", C.coral, true);
  }

  F.addStyle("porcelain", {
    label: "Porcelain",
    files: [["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }],
      ["Instrument Serif", "instrument-serif-latin-400-italic.woff2", { weight: "400", style: "italic" }]],
    // ink and violet are indigo and mulberry tablecloths, the light slots are flax, rose, sage and blue-grey linen; text sits
    // on the white glaze or on the cloth in ink (or cream on the dark cloths)
    c: { ink: INK, violet: CLOTH.violet, paper: CREAM, sun: CLOTH.sun, coral: CLOTH.coral, mint: CLOTH.mint, lilac: CLOTH.lilac, hot: HOT },
    font(size, weight, role, italic) {
      if (role === "serif") return italic ? (size >= 36 ? fDisp(size * 1.12) : fIt(size)) : fBody(size, weight >= 600 ? 600 : 400);
      if (weight >= 800) return fNum(size * 0.96);
      return fBody(size, weight >= 600 ? 600 : 400);
    },
    heading,
    frame(ctx, k) {
      const d = dark(k.bg);
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = d ? 0.6 : 0.85; ctx.fillStyle = ctx.createPattern(linen(), "repeat"); ctx.fillRect(0, 0, W, H); ctx.restore();
      // daylight across the table: a little brighter at the top left, a little deeper at the far corner
      const g = ctx.createRadialGradient(W * 0.28, H * 0.2, 80, W * 0.5, H * 0.52, 1250);
      g.addColorStop(0, d ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.14)"); g.addColorStop(0.6, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(40,18,24,0.14)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      progress(ctx, k, d);
      ctx.fillStyle = k.fg; ctx.textAlign = "center"; fitF(ctx, k.head, W - 2 * M, 34, fIt, 18); ctx.fillText(k.head, W / 2, 146, W - 2 * M); ctx.textAlign = "left";
      const fy = 1858, col = d ? CREAM : COB;
      if (!k.opts.clean) {
        ctx.font = fBody(36, 600); const url = "ficwrapped.yansquared.com", uw = ctx.measureText(url).width;
        ctx.fillStyle = k.fg; ctx.textAlign = "center"; ctx.fillText(url, W / 2, fy); ctx.textAlign = "left";
        sprig(ctx, W / 2 - uw / 2 - 24, fy - 12, 0.9, col, 1); sprig(ctx, W / 2 + uw / 2 + 24, fy - 12, 0.9, col, -1);
      } else { ctx.fillStyle = k.fg; ctx.globalAlpha = 0.85; ctx.font = fDisp(42); ctx.textAlign = "center"; ctx.fillText("FicWrapped", W / 2, fy); ctx.textAlign = "left"; ctx.globalAlpha = 1; }
    },
    mark() {},
    // the boxes the stock cards draw: a white tile with a cobalt border
    panel(ctx, x, y, w, h, fill, r, shadow) {
      ctx.save(); if (shadow) { ctx.shadowColor = "rgba(40,22,32,0.35)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; }
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fillStyle = GLAZE; ctx.fill(); ctx.restore();
      ctx.save(); ctx.strokeStyle = COB; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x + 10, y + 10, w - 20, h - 20, 9); ctx.stroke(); ctx.restore();
    },
    rank,
    cards: { cover, numbers, fandoms, ships, characters, tags, ratings, reread, longhaul, months, type, summary,
      wwords, wreach, wtop, wloved, wfandoms, wships, wchars, wsummary: summary }
  });
  F.STYLES.porcelain.cards.wcover = cover;
})();
