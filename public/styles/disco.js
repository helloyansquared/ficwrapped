/* Disco Ball: a year-end party. Every card is a dark purple club room: a mirror ball of small square mirror tiles hangs
   from the ceiling and throws wide cones and square flecks of magenta, cyan and gold light, marquee bulbs count the cards,
   and a light-up dance floor runs along the foot. Headings are neon-tube script, big numbers are lit letters; the cover's
   year sits on a marquee sign ringed with bulbs, the numbers are panels of the dance floor, ranked lists are a VIP list on
   a lit sign, the tags a wall of neon signs, the months twelve stage spotlights whose beams are as long as their counts,
   the ratings five mirror balls as big as theirs, the reader type a neon sign on a brick wall.
   Generic party lighting drawn here with paths; no club, brand, sign or product copied. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2;
  const NEON = "Pacifico, 'Bricolage Grotesque', cursive", BIG = "'Big Shoulders Display', 'Bricolage Grotesque', sans-serif", BODY = "'Bricolage Grotesque', system-ui, sans-serif";
  // the room, and the colours of light in it
  const ROOM = "#1a0f2e", ROOM2 = "#21103b", DEEP = "#0d0618", GLASS = "#140a27", DARK = "#1a0f2e";
  const MAG = "#ff3fcf", CYAN = "#3be6ff", GOLD = "#ffc84a", VIO = "#a874ff", PINKW = "#ffe3f7";
  const TXT = "#fbf4ff", SUB = "#d9cbf3";

  // ── text ──
  const big = s => `800 ${Math.round(s)}px ${BIG}`, body = (s, w) => `${w || 400} ${Math.round(s)}px ${BODY}`, neonF = s => `${Math.round(s)}px ${NEON}`;
  const semi = s => body(s, 600);
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  const rgba = (hex, a) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; };
  // the characters the renderer's guard draws in the style's own fonts; anything else is redrawn in the system font
  const PLAIN = /^[\u0000-ÿıŒœʻʼˆ˚˜̄̈ -⁯€™←-⋿﻿]*$/;
  const glyphs = s => String(s).match(/\P{M}\p{M}*/gu) || [];
  // the largest size (down to min) at which str fits maxW. Width grows with the size, so the first guess is nearly always
  // right: setting a font is slow on phones, so this sets it two or three times, not twenty.
  function fitF(ctx, str, maxW, size, f, min) {
    min = min || 20; ctx.font = f(size); const w0 = ctx.measureText(str).width;
    if (w0 <= maxW) return size;
    let s = Math.max(min, Math.floor(size * maxW / w0)); ctx.font = f(s);
    while (s > min && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = f(s); }
    return s;
  }
  function wraps(ctx, str, maxW) {
    const words = String(str).split(/\s+/); let n = 1, cur = "", ok = true;
    for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // shrink until str wraps into at most n lines with no word cut (jumping close first), then give back the lines
  function fitLines(ctx, str, maxW, n, size, f, min) {
    let s = size; ctx.font = f(s); let w = wraps(ctx, str, maxW);
    if (!(w.n <= n && w.ok) && s > min) {
      const words = String(str).split(/\s+/), tot = ctx.measureText(str).width, lw = Math.max(1, ...words.map(x => ctx.measureText(x).width));
      s = Math.max(min, Math.min(s - 2, Math.floor(s * Math.min(maxW * n / (tot * 1.1), maxW / lw)))); ctx.font = f(s);
      for (;;) { w = wraps(ctx, str, maxW); if ((w.n <= n && w.ok) || s <= min) break; s -= 2; ctx.font = f(s); }
    }
    return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  // the same words in two lines of about equal width, each within maxW (in the current font); null when they don't go
  function balance2(ctx, str, maxW) {
    const ws = String(str).split(/\s+/); let best = null;
    for (let i = 1; i < ws.length; i++) {
      const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" "), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
      if (m <= maxW && (!best || m < best.m)) best = { ls: [a, b], m };
    }
    return best && best.ls;
  }
  function ctext(ctx, str, x, y, maxW, lh, n) {
    const ls = K.lines(ctx, str, maxW, n || 9), al = ctx.textAlign; ctx.textAlign = "center";
    ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); ctx.textAlign = al; return y + ls.length * lh;
  }
  // letter-spaced capitals, one character at a time (no ctx.letterSpacing on iPhone)
  function spaced(ctx, str, x, y, gap, align) {
    const gs = glyphs(str), ws = gs.map(g => ctx.measureText(g).width), tot = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, gs.length - 1), al = ctx.textAlign;
    ctx.textAlign = "left"; let cx = align === "center" ? x - tot / 2 : align === "right" ? x - tot : x;
    gs.forEach((g, i) => { ctx.fillText(g, cx, y); cx += ws[i] + gap; });
    ctx.textAlign = al; return tot;
  }
  // spaced capitals in the display face, the gap and then the size cut down to fit maxW
  function caps(ctx, str, x, y, size, gap, maxW, align) {
    ctx.font = big(size); const gs = glyphs(str), n = Math.max(1, gs.length - 1), sum = gs.reduce((a, g) => a + ctx.measureText(g).width, 0);
    let g = gap;
    if (sum + g * n > maxW) { g = Math.max(1, Math.floor((maxW - sum) / n)); if (sum + g * n > maxW) ctx.font = big(Math.max(14, Math.floor(size * (maxW - n) / sum))); }
    return spaced(ctx, str, x, y, g, align);
  }

  // a soft oval of light (plain alpha): behind lit letters, under beams, round balls
  function blob(ctx, x, y, rx, ry, col, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.5, rgba(col, a * 0.4)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, 2 * rx, 2 * rx); ctx.restore();
  }
  // a soft dark pool behind a line of small text where the light is brightest, so the line stays readable over the beams
  function shade(ctx, cx, cy, hw, hh, a) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, hh / hw);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, hw); g.addColorStop(0, `rgba(10,4,20,${a})`); g.addColorStop(0.72, `rgba(10,4,20,${a * 0.85})`); g.addColorStop(1, "rgba(10,4,20,0)");
    ctx.fillStyle = g; ctx.fillRect(-hw, -hw, 2 * hw, 2 * hw); ctx.restore();
  }
  // a neon tube in the shape of the text: a soft glow, a wide faint stroke, the coloured tube, a pale hot core (no shadowBlur)
  function neon(ctx, str, x, y, size, col, maxW, f, glow) {
    ctx.save(); ctx.font = (f || neonF)(size); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const mw = maxW || 5000;
    if (glow !== false) {
      const w = Math.min(mw, ctx.measureText(str).width), al = ctx.textAlign, cx = al === "center" ? x : (al === "right" || al === "end") ? x - w / 2 : x + w / 2;
      blob(ctx, cx, y - size * 0.3, w / 2 + size * 0.6, size * 0.9, col, 0.22);
    }
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.3; ctx.lineWidth = Math.max(4, size * 0.16); ctx.strokeText(str, x, y, mw);
    ctx.globalAlpha = 1; ctx.lineWidth = Math.max(2, size * 0.05); ctx.strokeText(str, x, y, mw);
    ctx.fillStyle = K.mix(col, "#ffffff", 0.8); ctx.fillText(str, x, y, mw);
    ctx.restore();
  }
  // big lit letters: a blob of light behind, a coloured rim, a white-hot fill that warms into the colour at the foot
  function lit(ctx, str, x, y, size, col, maxW, align, glow) {
    ctx.save(); ctx.font = big(size); ctx.textAlign = align || "center";
    const w = Math.min(maxW || 5000, ctx.measureText(str).width), cx = align === "left" ? x + w / 2 : align === "right" ? x - w / 2 : x;
    if (glow !== false) blob(ctx, cx, y - size * 0.36, w * 0.62 + size * 0.3, size * 0.62, col, 0.4);
    ctx.lineJoin = "round"; ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, size * 0.045); ctx.strokeText(str, x, y, maxW || 5000);
    const g = ctx.createLinearGradient(0, y - size * 0.72, 0, y); g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, K.mix(col, "#ffffff", 0.85)); g.addColorStop(1, K.mix(col, "#ffffff", 0.55));
    ctx.fillStyle = g; ctx.fillText(str, x, y, maxW || 5000);
    ctx.restore();
  }
  // a name in neon script while it stays big enough to read, else in the grotesque (and always for other alphabets)
  function nameNeon(ctx, str, x, y, maxW, size, col) {
    if (PLAIN.test(str)) { const s = fitF(ctx, str, maxW, size, neonF, 20); if (s >= size * 0.66 && ctx.measureText(str).width <= maxW) { neon(ctx, str, x, y, s, col, maxW); return s; } }
    const s = fitF(ctx, str, maxW, Math.round(size * 0.62), semi, 24); neon(ctx, str, x, y, s, col, maxW, semi); return s;
  }

  // ── the mirror ball: square tiles in latitude bands on a tilted sphere, bucketed by shade so a ball is a dozen fills.
  // Built once per tile size and reused at any radius.
  const SHADE = ["#2f2943", "#4b4562", "#6b6683", "#8e89a6", "#b2aec6", "#d3d0e2", "#efedf7"];
  const BALLS = {};
  function ballPaths(bands, seed) {
    const key = bands + ":" + seed; if (BALLS[key]) return BALLS[key];
    const r = K.rng("ball:" + key), tilt = 0.42, ct = Math.cos(tilt), sn = Math.sin(tilt), spin = r() * TAU;
    const Ln = Math.hypot(-0.55, 0.6, 0.58), Lx = -0.55 / Ln, Ly = 0.6 / Ln, Lz = 0.58 / Ln;
    const shades = SHADE.map(() => new Path2D()), tints = [new Path2D(), new Path2D(), new Path2D()], hot = new Path2D(), gap = 0.13;
    const pt = (p, t) => { const x = Math.cos(p) * Math.cos(t), y = Math.sin(p), z = Math.cos(p) * Math.sin(t); return [x, y * ct - z * sn, y * sn + z * ct]; };
    for (let i = 0; i < bands; i++) {
      const dp = Math.PI / bands, p0 = -Math.PI / 2 + i * dp, pm = p0 + dp / 2, n = Math.max(4, Math.round(2 * bands * Math.cos(pm))), dt = TAU / n, off = spin + i * 0.37 * dt;
      for (let j = 0; j < n; j++) {
        const t0 = off + j * dt, c = pt(pm, t0 + dt / 2);
        if (c[2] < 0.06) continue;
        const pa = p0 + dp * gap / 2, pb = p0 + dp * (1 - gap / 2), ta = t0 + dt * gap / 2, tb = t0 + dt * (1 - gap / 2);
        const q = [pt(pa, ta), pt(pa, tb), pt(pb, tb), pt(pb, ta)];
        const lam = Math.max(0, c[0] * Lx + c[1] * Ly + c[2] * Lz), nz = c[2];
        const spec = Math.max(0, 2 * nz * c[0] * Lx + 2 * nz * c[1] * Ly + (2 * nz * nz - 1) * Lz);
        const v = 0.1 + 0.62 * lam + 0.3 * (r() - 0.5) + 0.14 * nz, jitter = r();
        let path;
        if (spec > 0.975) path = hot;
        else if (jitter < 0.085) path = tints[c[0] < -0.25 ? 0 : c[0] > 0.25 ? 1 : 2];
        else path = shades[Math.max(0, Math.min(SHADE.length - 1, Math.floor(v * SHADE.length)))];
        path.moveTo(q[0][0], -q[0][1]); for (let m = 1; m < 4; m++) path.lineTo(q[m][0], -q[m][1]); path.closePath();
      }
    }
    return (BALLS[key] = { shades, tints, hot });
  }
  // tint: the colours its tiles reflect (left side, right side, middle)
  function ball(ctx, cx, cy, R, o) {
    o = o || {}; const B = ballPaths(o.bands || 14, o.seed || "a"), tint = o.tint || [MAG, CYAN, GOLD];
    ctx.save();
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R);
    g.addColorStop(0, "#4a4360"); g.addColorStop(1, "#0f0b19");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    ctx.translate(cx, cy); ctx.scale(R, R);
    B.shades.forEach((p, i) => { ctx.fillStyle = SHADE[i]; ctx.fill(p); });
    B.tints.forEach((p, i) => { ctx.fillStyle = K.mix(tint[i], "#ffffff", 0.22); ctx.fill(p); });
    ctx.fillStyle = "#ffffff"; ctx.fill(B.hot);
    ctx.restore();
    // the glint: a soft white blob and a long four-point star on the upper left
    const gx = cx - R * 0.38, gy = cy - R * 0.42;
    blob(ctx, gx, gy, R * 0.42, R * 0.42, "#ffffff", 0.5);
    star(ctx, gx, gy, R * 0.55, "#ffffff");
    if (o.glints !== false && R > 60) { star(ctx, cx + R * 0.46, cy + R * 0.2, R * 0.16, PINKW); star(ctx, cx - R * 0.05, cy + R * 0.55, R * 0.12, "#e8fbff"); }
  }
  // a long thin four-point glint
  function star(ctx, x, y, s, col) {
    const t = s * 0.07; ctx.save(); ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + t, y - t, x + s, y); ctx.quadraticCurveTo(x + t, y + t, x, y + s); ctx.quadraticCurveTo(x - t, y + t, x - s, y); ctx.quadraticCurveTo(x - t, y - t, x, y - s);
    ctx.fill(); ctx.restore();
  }
  // the chain a ball hangs from: links face-on and edge-on in turn, and a cap on the ball
  function chain(ctx, x, y0, y1) {
    ctx.save(); ctx.beginPath();
    for (let y = y0 + 6, i = 0; y < y1 - 6; y += 12, i++) { if (i % 2) { ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); } else { ctx.moveTo(x + 4.5, y); ctx.ellipse(x, y, 4.5, 7.5, 0, 0, TAU); } }
    ctx.lineCap = "round"; ctx.strokeStyle = "#120b1e"; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = "#a59dbd"; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = "#6d6687"; ctx.beginPath(); ctx.roundRect(x - 9, y1 - 8, 18, 12, 4); ctx.fill();
    ctx.restore();
  }

  // ── light in the room (frame only: drawn "lighter" so it adds up against the dark) ──
  function cone(ctx, x0, y0, x1, y1, w0, w1, col, a) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.5, rgba(col, a * 0.45)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); ctx.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); ctx.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); ctx.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2);
    ctx.closePath(); ctx.fill();
  }
  function beam(ctx, x0, y0, x1, y1, w0, w1, col, a) { cone(ctx, x0, y0, x1, y1, w0 * 2.2, w1 * 1.7, col, a * 0.45); cone(ctx, x0, y0, x1, y1, w0, w1 * 0.75, col, a); }
  // the flecks of light a mirror ball throws: little squares on rings round it, each a hot core in a soft square of its
  // colour; bright in the margins and the ceiling, faint where text goes
  function flecks(ctx, k, cx, cy, n) {
    const r = K.rng("flecks:" + k.id), cols = [PINKW, CYAN, MAG, GOLD], P = cols.map(() => [[new Path2D(), new Path2D()], [new Path2D(), new Path2D()]]), glints = [];
    const rings = [230, 360, 520, 700, 900, 1120, 1360, 1620].map(v => v + (r() - 0.5) * 60);
    const sq = (p, x, y, w, h, rot) => { const c = Math.cos(rot), s = Math.sin(rot), a = w / 2, b = h / 2; p.moveTo(x - c * a + s * b, y - s * a - c * b); p.lineTo(x + c * a + s * b, y + s * a - c * b); p.lineTo(x + c * a - s * b, y + s * a + c * b); p.lineTo(x - c * a - s * b, y - s * a + c * b); p.closePath(); };
    for (let i = 0; i < n; i++) {
      const a = -0.5 + r() * (Math.PI + 1), rad = rings[Math.floor(r() * rings.length)] + (r() - 0.5) * 24, x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      if (x < -20 || x > W + 20 || y < 78 || y > 1770) continue;
      const s = 7 + r() * 9, e = 0.7 + r() * 0.4, rot = a + Math.PI / 2, ci = r() < 0.45 ? 0 : r() < 0.4 ? 1 : r() < 0.6 ? 2 : 3;
      const t = x > 70 && x < W - 70 && y > 168 ? 1 : 0;
      sq(P[ci][t][0], x, y, s * 2.6, s * e * 2.6, rot); sq(P[ci][t][1], x, y, s, s * e, rot);
      if (!t && s > 12 && glints.length < 3) glints.push([x, y, s]);
    }
    P.forEach((pp, i) => [[0.2, 0.8], [0.06, 0.2]].forEach(([ha, ca], t) => { ctx.fillStyle = rgba(cols[i], ha); ctx.fill(pp[t][0]); ctx.fillStyle = rgba(K.mix(cols[i], "#ffffff", 0.5), ca); ctx.fill(pp[t][1]); }));
    glints.forEach(([x, y, s]) => star(ctx, x, y, s * 1.5, "#ffffff")); // the brightest few catch the eye as glints
  }

  // ── marquee bulbs: one small sprite, drawn once ──
  let BULB = null;
  function bulbTile() {
    if (BULB) return BULB;
    BULB = document.createElement("canvas"); BULB.width = BULB.height = 64; const g = BULB.getContext("2d");
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.2, "#fff4fb"); rg.addColorStop(0.3, "rgba(255,196,238,0.8)"); rg.addColorStop(0.5, "rgba(255,120,214,0.28)"); rg.addColorStop(1, "rgba(255,90,200,0)");
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    return BULB;
  }
  // bulbs at points; on(i) says which are lit. s is a bulb's radius
  function bulbs(ctx, pts, s, on) {
    ctx.save(); ctx.beginPath(); pts.forEach(([x, y]) => { ctx.moveTo(x + s + 3, y); ctx.arc(x, y, s + 3, 0, TAU); });
    ctx.fillStyle = "#0b0614"; ctx.fill(); ctx.strokeStyle = "rgba(190,170,230,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); pts.forEach(([x, y], i) => { if (!on(i)) { ctx.moveTo(x + s * 0.7, y); ctx.arc(x, y, s * 0.7, 0, TAU); } });
    ctx.fillStyle = "#3a2d52"; ctx.fill();
    const t = bulbTile(); pts.forEach(([x, y], i) => { if (on(i)) ctx.drawImage(t, x - s * 3, y - s * 3, s * 6, s * 6); });
    ctx.restore();
  }
  // points round a rectangle's edge, about step apart, one in every corner
  function rectPts(x, y, w, h, step) {
    const pts = [], nx = Math.max(2, Math.round(w / step)), ny = Math.max(2, Math.round(h / step));
    for (let i = 0; i < nx; i++) pts.push([x + w * i / nx, y]);
    for (let i = 0; i < ny; i++) pts.push([x + w, y + h * i / ny]);
    for (let i = 0; i < nx; i++) pts.push([x + w - w * i / nx, y + h]);
    for (let i = 0; i < ny; i++) pts.push([x, y + h - h * i / ny]);
    return pts;
  }
  // a marquee sign: a metal frame studded with bulbs round a dark glass face edged in a coloured light
  function marquee(ctx, x, y, w, h, col, o) {
    o = o || {}; const b = o.band || 34;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18);
    const mg = ctx.createLinearGradient(0, y, 0, y + h); mg.addColorStop(0, "#4b3a6c"); mg.addColorStop(1, "#271a3f"); ctx.fillStyle = mg; ctx.fill();
    ctx.strokeStyle = "#0b0614"; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x + b, y + b, w - 2 * b, h - 2 * b, 8);
    const fg = ctx.createLinearGradient(0, y + b, 0, y + h - b); fg.addColorStop(0, "#22113f"); fg.addColorStop(1, GLASS); ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = rgba(col, 0.25); ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    if (o.bulbs !== false) bulbs(ctx, rectPts(x + b / 2, y + b / 2, w - b, h - b, o.step || 46), o.s || 8, () => true);
  }
  // a neon tube along a path: a wide faint glow, the coloured tube, a white core
  function tube(ctx, path, col, w) {
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = col;
    ctx.globalAlpha = 0.22; ctx.lineWidth = w * 3.4; ctx.stroke(path);
    ctx.globalAlpha = 1; ctx.lineWidth = w; ctx.stroke(path);
    ctx.strokeStyle = K.mix(col, "#ffffff", 0.75); ctx.lineWidth = Math.max(1.2, w * 0.36); ctx.stroke(path);
    ctx.restore();
  }

  // ── the dance floor, in perspective. u runs across (0..cols), v from the front edge (0) to the back (rows) ──
  function floorGeom(xL, xR, yF, yB, cols, rows, g) {
    const zB = 1 + g * rows, yH = (yB * zB - yF) / (zB - 1), cx = (xL + xR) / 2, tw = (xR - xL) / cols;
    const P = (u, v) => { const z = 1 + g * v; return [cx + (u - cols / 2) * tw / z, yH + (yF - yH) / z]; };
    return { P, cols, rows, tw, g, cx, yF, yH };
  }
  function quad(p, a, b, c, d) { p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); p.lineTo(c[0], c[1]); p.lineTo(d[0], d[1]); p.closePath(); }
  function tilePath(p, G, u, v, i) { quad(p, G.P(u + i, v + i), G.P(u + 1 - i, v + i), G.P(u + 1 - i, v + 1 - i), G.P(u + i, v + 1 - i)); }
  // pick(u, v): the colour a panel is lit, or null when it is off. A lit panel is a rim, its colour, and a hot middle;
  // a panel that carries a number (pick gives [colour]) is hot almost to its edge, so the number sits on one even light.
  function drawFloor(ctx, G, pick) {
    ctx.save();
    const ed = new Path2D(); quad(ed, G.P(0, 0), G.P(G.cols, 0), G.P(G.cols, G.rows), G.P(0, G.rows)); ctx.fillStyle = "#08040f"; ctx.fill(ed);
    const off = new Path2D(), lit = new Map();
    for (let v = 0; v < G.rows; v++) for (let u = 0; u < G.cols; u++) {
      const c = pick(u, v);
      if (!c) { tilePath(off, G, u, v, 0.045); continue; }
      const stat = Array.isArray(c), col = stat ? c[0] : c, key = col + (stat ? "*" : "");
      if (!lit.has(key)) lit.set(key, [new Path2D(), new Path2D(), new Path2D(), col]);
      const L = lit.get(key); tilePath(L[0], G, u, v, 0.045); tilePath(L[1], G, u, v, stat ? 0.09 : 0.15); tilePath(L[2], G, u, v, stat ? 0.14 : 0.3);
    }
    ctx.fillStyle = "#231539"; ctx.fill(off); ctx.strokeStyle = "rgba(170,140,230,0.16)"; ctx.lineWidth = 1.5; ctx.stroke(off);
    lit.forEach(L => { const col = L[3]; ctx.fillStyle = K.mix(col, DARK, 0.3); ctx.fill(L[0]); ctx.fillStyle = col; ctx.fill(L[1]); ctx.fillStyle = K.mix(col, "#ffffff", 0.55); ctx.fill(L[2]); });
    ctx.restore();
  }
  // the frame of a panel's middle for text lying on it: across as the floor narrows, squashed a little and slanted like
  // the panel's sides (sq: how much the text is squashed at the front)
  function tileXf(G, uc, vc, sq) {
    const z = 1 + G.g * vc, [ex, ey] = G.P(uc, vc), X = (uc - G.cols / 2) * G.tw, d = sq / z;
    return [1 / z, 0, X / (G.yF - G.yH) * d, d, ex, ey];
  }

  // ── stage hardware ──
  // a lighting truss: two rails and a zigzag of struts
  function truss(ctx, x0, x1, y, h) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x0, y + h); ctx.lineTo(x1, y + h);
    for (let x = x0, i = 0; x < x1; x += h, i++) { ctx.moveTo(x, i % 2 ? y + h : y); ctx.lineTo(Math.min(x1, x + h), i % 2 ? y : y + h); }
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#0b0614"; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = "#8a82a3"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.restore();
  }
  // a stage spotlight hanging from a yoke at (x, y), turned by rot (0 is straight down); on lights the lens
  function can(ctx, x, y, s, col, on, rot) {
    ctx.save(); ctx.translate(x, y);
    ctx.lineCap = "round"; ctx.strokeStyle = "#0b0614"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, s * 0.22); ctx.stroke();
    ctx.strokeStyle = "#8a82a3"; ctx.lineWidth = 3; ctx.stroke();
    ctx.translate(0, s * 0.3); ctx.rotate(rot || 0);
    ctx.strokeStyle = "#0b0614"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-s * 0.62, s * 0.36); ctx.lineTo(-s * 0.62, -s * 0.08); ctx.lineTo(s * 0.62, -s * 0.08); ctx.lineTo(s * 0.62, s * 0.36); ctx.stroke();
    ctx.strokeStyle = "#8a82a3"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.06); ctx.lineTo(s * 0.42, s * 0.06); ctx.lineTo(s * 0.5, s * 0.88); ctx.lineTo(-s * 0.5, s * 0.88); ctx.closePath();
    const g = ctx.createLinearGradient(-s * 0.5, 0, s * 0.5, 0); g.addColorStop(0, "#463b5e"); g.addColorStop(0.45, "#2a2140"); g.addColorStop(1, "#151022");
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "#0b0614"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * 0.88, s * 0.5, s * 0.13, 0, 0, TAU); ctx.fillStyle = on ? K.mix(col, "#ffffff", 0.6) : "#2a2140"; ctx.fill(); ctx.strokeStyle = "#0b0614"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  // a beam inside a card, straight down (plain alpha: a card is drawn on its own canvas, then laid over the room)
  function shaft(ctx, x, y0, y1, w0, w1, col, a) {
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, a * 0.35));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w0 / 2, y0); ctx.lineTo(x + w0 / 2, y0); ctx.lineTo(x + w1 / 2, y1); ctx.lineTo(x - w1 / 2, y1); ctx.closePath(); ctx.fill();
  }
  // a dark glass sign with a coloured light round its edge (and bulbs on a metal band when bulbs is set)
  function sign(ctx, x, y, w, h, col, withBulbs, plate) {
    if (withBulbs) marquee(ctx, x, y, w, h, col, { band: 26, s: 7, step: 44 });
    else {
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 16);
      const fg = ctx.createLinearGradient(0, y, 0, y + h); fg.addColorStop(0, "rgba(40,20,74,0.92)"); fg.addColorStop(1, "rgba(16,8,32,0.94)"); ctx.fillStyle = fg; ctx.fill();
      ctx.restore();
      const p = new Path2D(); p.roundRect(x + 6, y + 6, w - 12, h - 12, 12); tube(ctx, p, col, 4);
    }
    if (plate) { // the sign's name on a little plate across its top edge
      ctx.save(); ctx.font = big(34); const tw = Math.min(w - 120, glyphs(plate).reduce((a, g) => a + ctx.measureText(g).width, 0) + 7 * glyphs(plate).length) + 64, px = x + w / 2 - tw / 2, py = y - 30;
      ctx.beginPath(); ctx.roundRect(px, py, tw, 58, 29); ctx.fillStyle = "#0d0618"; ctx.fill();
      const pp = new Path2D(); pp.roundRect(px + 3, py + 3, tw - 6, 52, 26); tube(ctx, pp, col, 3);
      ctx.fillStyle = K.mix(col, "#ffffff", 0.6); caps(ctx, plate, x + w / 2, py + 42, 34, 7, tw - 50, "center");
      ctx.restore();
    }
  }

  // ── each card's two lights ──
  const LIGHTS = {
    cover: [MAG, CYAN], wcover: [MAG, CYAN], numbers: [CYAN, MAG], wwords: [CYAN, MAG], fandoms: [MAG, CYAN], wfandoms: [MAG, CYAN],
    ships: [CYAN, MAG], wships: [CYAN, MAG], characters: [VIO, CYAN], wchars: [VIO, CYAN], tags: [CYAN, VIO], ratings: [MAG, VIO],
    reread: [MAG, GOLD], wtop: [MAG, GOLD], wloved: [CYAN, MAG], longhaul: [CYAN, GOLD], months: [VIO, MAG], wreach: [GOLD, MAG],
    type: [MAG, CYAN], summary: [CYAN, MAG], wsummary: [CYAN, MAG]
  };
  const lights = k => (k && LIGHTS[k.id]) || [MAG, CYAN];
  const COVER = { x: W / 2, y: 418, r: 226 };
  const isCover = k => k.id === "cover" || k.id === "wcover";

  // a card title in neon script, centred: one line when one is set, else up to two, shrunk rather than cut.
  // Returns the y just under it.
  function heading(ctx, str, y, k, one) {
    const col = lights(k)[0], maxW = W - 2 * M;
    ctx.save(); ctx.textAlign = "center";
    const s1 = fitF(ctx, str, maxW, 96, neonF, 52);
    if (one || s1 >= 84) { neon(ctx, str, W / 2, y, s1, col, maxW); ctx.restore(); return y + Math.round(s1 * 0.42); }
    const f = fitLines(ctx, str, maxW, 2, 96, neonF, 56), lh = Math.round(f.s * 1.16), ls = (f.ls.length === 2 && balance2(ctx, str, maxW)) || f.ls;
    ls.forEach((l, i) => neon(ctx, l, W / 2, y + i * lh, f.s, col, maxW));
    ctx.restore();
    return y + (ls.length - 1) * lh + Math.round(f.s * 0.42);
  }
  const NOTE_MONTHS = st => String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.");
  function note(ctx, str, y) { ctx.save(); ctx.fillStyle = SUB; ctx.font = body(28); ctext(ctx, str, W / 2, y, W - 2 * M, 38, 3); ctx.restore(); }
  // a centred line under a heading: one line if it fits a little smaller, else two of about equal width.
  // Returns the baseline of its last line.
  function sub(ctx, str, y, maxW) {
    maxW = maxW || W - 2 * M; const bf = s => body(s);
    ctx.save(); ctx.fillStyle = SUB; ctx.textAlign = "center";
    let s = fitF(ctx, str, maxW, 40, bf, 34), ls = [str];
    if (ctx.measureText(str).width > maxW) { const f = fitLines(ctx, str, maxW, 2, 40, bf, 30); s = f.s; ls = (f.ls.length === 2 && balance2(ctx, str, maxW)) || f.ls; }
    const lh = Math.round(s * 1.25);
    ls.forEach((l, i) => { shade(ctx, W / 2, y + i * lh - s * 0.32, ctx.measureText(l).width / 2 + 90, s * 1.05, 0.55); ctx.fillText(l, W / 2, y + i * lh); }); ctx.restore();
    return y + (ls.length - 1) * lh;
  }

  // ── frame: the room, its light, the floor along the foot, the bulbs that count the cards ──
  function frame(ctx, k) {
    const cov = isCover(k), Lt = lights(k), r = K.rng("frame:" + k.id), bx = W / 2, by = cov ? COVER.y : 118;
    ctx.save();
    ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
    const hz = ctx.createRadialGradient(bx, by, 20, W / 2, H * 0.45, 1450);
    hz.addColorStop(0, "rgba(160,90,255,0.34)"); hz.addColorStop(0.35, "rgba(90,40,170,0.14)"); hz.addColorStop(1, "rgba(3,0,10,0.62)");
    ctx.fillStyle = hz; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    // three wide cones from the ball, never an even fan: one long to each side and one steep, the sides swapped per card
    const sd = r() < 0.5 ? 1 : -1, R0 = cov ? COVER.r * 0.4 : 16;
    beam(ctx, bx - sd * R0, by, bx - sd * (700 + r() * 200), 1500 + r() * 300, 26, 360, Lt[0], 0.26);
    beam(ctx, bx + sd * R0, by, bx + sd * (680 + r() * 220), 900 + r() * 400, 22, 300, Lt[1], 0.24);
    beam(ctx, bx + sd * R0 * 0.3, by, bx + sd * (120 + r() * 200), 1900, 18, 240, "#ffffff", 0.1);
    if (cov) { const g = ctx.createRadialGradient(bx, by, COVER.r * 0.8, bx, by, COVER.r * 1.9); g.addColorStop(0, "rgba(255,220,250,0.3)"); g.addColorStop(1, "rgba(255,120,220,0)"); ctx.fillStyle = g; ctx.fillRect(0, by - COVER.r * 2, W, COVER.r * 4); }
    flecks(ctx, k, bx, by, cov ? 170 : 140);
    ctx.globalCompositeOperation = "source-over";
    // the headline sits where the beams leave the ball, the brightest part of the room: a dark pool behind it
    ctx.font = semi(fitF(ctx, k.head, W - 2 * M, 32, semi, 20)); const hw = ctx.measureText(k.head).width;
    if (!cov) shade(ctx, W / 2, 205, hw / 2 + 110, 46, 0.66);
    floorStrip(ctx, k);
    if (!cov) { chain(ctx, bx, 0, by - 46); ball(ctx, bx, by, 50, { bands: 11, seed: "frame", tint: Lt.concat([GOLD]) }); }
    progress(ctx, k);
    // the headline under the small ball; on the cover, where the name is already big, it sits low, above the floor
    ctx.fillStyle = cov ? TXT : SUB; ctx.textAlign = "center"; ctx.font = semi(fitF(ctx, k.head, W - 2 * M, 32, semi, 20)); ctx.fillText(k.head, W / 2, cov ? 1440 : 216);
    ctx.restore();
  }
  // the floor strip along the foot, and the dark stage lip under it with the address
  function floorStrip(ctx, k) {
    const G = floorGeom(-80, W + 80, 1852, 1774, 9, 2, 0.34), r = K.rng("strip:" + k.id), cols = [MAG, CYAN, GOLD, VIO];
    drawFloor(ctx, G, () => r() < 0.5 ? cols[Math.floor(r() * 4)] : null);
    ctx.fillStyle = DEEP; ctx.fillRect(0, 1852, W, H - 1852); ctx.fillStyle = "rgba(255,230,250,0.22)"; ctx.fillRect(0, 1852, W, 2);
    ctx.textAlign = "center";
    if (!k.opts.clean) { ctx.fillStyle = TXT; ctx.font = semi(36); ctx.fillText("ficwrapped.yansquared.com", W / 2, 1899); }
    else { ctx.fillStyle = SUB; ctx.font = neonF(30); ctx.fillText("FicWrapped", W / 2, 1898); }
  }
  // the card count as marquee bulbs either side of the chain: lit up to this card, this one a size bigger
  function progress(ctx, k) {
    const n = Math.max(1, k.total), y = 46, nl = Math.ceil(n / 2), pts = [];
    const place = (a, b, m) => { for (let i = 0; i < m; i++) pts.push([m === 1 ? (a + b) / 2 : a + (b - a) * i / (m - 1), y]); };
    place(96, W / 2 - 92, nl); place(W / 2 + 92, W - 96, n - nl);
    bulbs(ctx, pts.filter((p, i) => i !== k.idx), 9, i => i < k.idx);
    if (pts[k.idx]) bulbs(ctx, [pts[k.idx]], 13, () => true);
  }

  // ── cards ──
  // the cover: the big ball, the name in neon, the year on a marquee sign, a dance floor under it all
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", B = COVER;
    chain(ctx, B.x, 0, B.y - B.r + 4);
    ball(ctx, B.x, B.y, B.r, { bands: 22, seed: "cover" });
    ctx.save(); ctx.textAlign = "center";
    nameNeon(ctx, o.user ? `${o.user}'s` : "Your", W / 2, 772, W - 2 * M, 84, MAG);
    const sx = 92, sy = 820, sw = W - 184, sh = 372;
    marquee(ctx, sx, sy, sw, sh, CYAN);
    const yr = st.year === "all" ? "EVER" : String(st.year), ys = fitF(ctx, yr, sw - 160, 262, big, 120);
    lit(ctx, yr, W / 2, sy + 236, ys, MAG, sw - 160);
    ctx.fillStyle = TXT; caps(ctx, writer ? "ON AO3, WRITTEN." : "ON AO3, WRAPPED.", W / 2, sy + sh - 62, 46, 9, sw - 140, "center");
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.fillStyle = TXT; ctx.font = body(40); const cl = K.lines(ctx, line, W - 2 * M - 20, 3), cb = cl.length === 2 && balance2(ctx, line, W - 2 * M - 20);
    (cb || cl).forEach((l, i) => ctx.fillText(l, W / 2, 1268 + i * 50));
    ctx.restore();
    const G = floorGeom(-260, W + 260, 1852, 1488, 7, 5, 0.42), r = K.rng("coverfloor"), cols = [MAG, CYAN, VIO, GOLD, MAG, CYAN];
    drawFloor(ctx, G, (u, v) => (u + v) % 2 || r() < 0.25 ? cols[Math.floor(r() * cols.length)] : null);
    return C.violet;
  }

  // ── the numbers: the big one in lit letters, the other four on lit panels of a dance floor ──
  function tally(ctx, k, lead, bigN, unit, rows, foot) {
    const Lt = lights(k);
    ctx.save(); ctx.textAlign = "center";
    neon(ctx, lead, W / 2, 352, 76, Lt[0], W - 2 * M);
    const s = fitF(ctx, bigN, W - 2 * M, 300, big, 110); lit(ctx, bigN, W / 2, 650, s, Lt[0], W - 2 * M);
    ctx.fillStyle = TXT; caps(ctx, unit.toUpperCase(), W / 2, 736, 50, 8, W - 2 * M, "center");
    ctx.restore();
    note(ctx, foot, 806);
    statFloor(ctx, k, 960, rows, [MAG, CYAN, GOLD, VIO]);
    return C.ink;
  }
  // a dance floor whose four middle panels carry the numbers (the back two smaller, as the floor goes away); the other
  // panels glow dimmer, at random
  function statFloor(ctx, k, yB, rows, SC) {
    const G = floorGeom(-230, W + 230, 1852, yB, 4, 3, 0.24), r = K.rng("statfloor:" + k.id), dim = [MAG, CYAN, VIO, GOLD].map(c => K.mix(c, DARK, 0.5));
    const SPOT = [[1, 1], [2, 1], [1, 0], [2, 0]];
    drawFloor(ctx, G, (u, v) => { const i = SPOT.findIndex(([a, b]) => a === u && b === v); if (i >= 0 && i < rows.length) return [SC[i]]; return r() < 0.45 ? dim[Math.floor(r() * 4)] : null; });
    rows.forEach(([a, b], i) => {
      const [u, v] = SPOT[i]; ctx.save(); ctx.transform(...tileXf(G, u + 0.5, v + 0.5, 0.9)); ctx.textAlign = "center"; ctx.fillStyle = DARK;
      fitF(ctx, a, G.tw * 0.64, 112, big, 40); ctx.fillText(a, 0, 6);
      // the label on one line if it fits a little smaller, else two even ones
      let s = fitF(ctx, b, G.tw * 0.66, 40, semi, 34), ls = [b];
      if (ctx.measureText(b).width > G.tw * 0.66) { const f = fitLines(ctx, b, G.tw * 0.66, 2, 40, semi, 26); s = f.s; ls = (f.ls.length === 2 && balance2(ctx, b, G.tw * 0.66)) || f.ls; }
      ls.forEach((l, j) => ctx.fillText(l, 0, 56 + j * Math.round(s * 1.1)));
      ctx.restore();
    });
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

  // ── ranked lists: a VIP list on a lit sign; each name with a light tube as long as its share of the top one ──
  const TUBES = [MAG, CYAN, GOLD, VIO, MAG];
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n); if (!items.length) return y;
    const max = Math.max(1, items[0].n), bottom = 1730, sx = M - 46, sw = W - 2 * M + 92, x0 = M + 78, unit = n => `${K.fmt(n)} ${o.unit}${n === 1 ? "" : "s"}`;
    const ml = items.length <= 3 ? 3 : 2, top = y + 74;
    let sc = items.length <= 3 ? 1.3 : items.length === 4 ? 1.18 : 1.08, L;
    for (;;) {
      const ns = Math.round(o.size * 0.92 * sc), lh = Math.round(ns * 1.12), cs = Math.round(34 * Math.min(1.15, sc)), gap = Math.round(40 * sc), bar = 36;
      ctx.font = semi(ns);
      const rows = items.map(it => { const ls = K.lines(ctx, o.label(it), W - M - 20 - x0, ml); return { ls, h: ls.length * lh + 18 + bar }; });
      const tot = rows.reduce((s, r) => s + r.h, 0) + gap * (rows.length - 1);
      L = { ns, lh, cs, gap, bar, rows, tot };
      const cut = sc > 0.9 && items.some(it => { const w = wraps(ctx, o.label(it), W - M - 20 - x0); return w.n > ml || !w.ok; });
      if (sc <= 0.74 || (top + tot + 70 <= bottom && !cut)) break;
      sc -= 0.05;
    }
    // a short list leaves room under the sign for the velvet rope at the door
    const h = L.tot + 140, free = bottom - (top - 74) - h, rope = free >= 330, sy = top - 74 + Math.max(0, Math.min(120, (rope ? free - 230 : free) * 0.35));
    sign(ctx, sx, sy, sw, h, lights(k)[0], false, o.sign || "VIP LIST");
    if (rope) velvet(ctx, sy + h + (bottom - (sy + h) - 190) / 2, 190);
    let yy = sy + 92;
    ctx.save(); ctx.font = big(L.cs); const cmax = Math.max(...items.map(it => ctx.measureText(unit(it.n)).width)); ctx.restore();
    const full = Math.max(160, W - M - 24 - x0 - cmax - 26);
    items.forEach((it, i) => {
      const { ls, h: rh } = L.rows[i], col = TUBES[i % TUBES.length], my = yy + rh / 2 - 6;
      // the place, in a ring of light
      const ring = new Path2D(); ring.arc(M + 18, my, 28, 0, TAU); tube(ctx, ring, col, 3.5);
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = TXT; ctx.font = big(36); ctx.fillText(String(i + 1), M + 18, my + 13);
      ctx.textAlign = "left"; ctx.fillStyle = TXT; ctx.font = semi(L.ns); ls.forEach((l, j) => ctx.fillText(l, x0, yy + L.ns * 0.82 + j * L.lh));
      const by = yy + ls.length * L.lh + 18 + L.bar / 2 - 6, len = Math.max(44, full * it.n / max), p = new Path2D(); p.moveTo(x0 + 6, by); p.lineTo(x0 + len, by);
      tube(ctx, p, col, 9);
      ctx.fillStyle = TXT; ctx.font = big(L.cs); ctx.fillText(unit(it.n), x0 + len + 26, by + L.cs * 0.36);
      ctx.restore();
      yy += rh + L.gap;
    });
    return sy + h;
  }
  // a velvet rope on three chrome posts, as at a club door; y is the tops of the posts, h their height
  function velvet(ctx, y, h) {
    const xs = [M + 10, W / 2, W - M - 10], base = y + h;
    ctx.save();
    ctx.fillStyle = "rgba(4,0,12,0.5)"; ctx.beginPath(); xs.forEach(x => { ctx.moveTo(x + 70, base + 4); ctx.ellipse(x, base + 4, 70, 15, 0, 0, TAU); }); ctx.fill();
    const rope = new Path2D(); for (let i = 0; i < 2; i++) { const a = xs[i] + 16, b = xs[i + 1] - 16; rope.moveTo(a, y + 30); rope.quadraticCurveTo((a + b) / 2, y + 30 + h * 0.9, b, y + 30); }
    ctx.lineCap = "round"; ctx.strokeStyle = "#3d0629"; ctx.lineWidth = 24; ctx.stroke(rope);
    ctx.strokeStyle = "#a3155f"; ctx.lineWidth = 15; ctx.stroke(rope);
    ctx.translate(0, -4); ctx.strokeStyle = "rgba(255,160,215,0.6)"; ctx.lineWidth = 4; ctx.stroke(rope); ctx.translate(0, 4);
    xs.forEach(x => {
      const g = ctx.createLinearGradient(x - 50, 0, x + 50, 0); g.addColorStop(0, "#433c58"); g.addColorStop(0.4, "#f4f1fb"); g.addColorStop(0.55, "#b9b3cc"); g.addColorStop(1, "#2f2943");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, base - 6, 46, 13, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 30, base - 8); ctx.quadraticCurveTo(x - 10, base - 22, x - 9, base - 40); ctx.lineTo(x - 9, y + 22); ctx.lineTo(x + 9, y + 22); ctx.lineTo(x + 9, base - 40); ctx.quadraticCurveTo(x + 10, base - 22, x + 30, base - 8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y + 14, 17, 0, TAU); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x - 6, y + 8, 5, 0, TAU); ctx.fill();
    });
    ctx.restore();
  }
  function ranked(ctx, k, title, sub0, plate, list, ro, bg) {
    let y = heading(ctx, title, 330, k, false);
    if (sub0) y = sub(ctx, sub0, y + 50);
    const o = Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54, sign: plate }, ro);
    if (list.length) rank(ctx, list, y + 40, TXT, null, o, k);
    else { ctx.save(); ctx.fillStyle = SUB; ctx.font = body(44); ctx.textAlign = "center"; ctx.fillText("Nothing tagged here yet", W / 2, y + 260); ctx.restore(); }
    return bg;
  }
  const yearSub = (st, n, unit, all) => `${plural(n, unit)} ${st.year === "all" ? all : "this year"}`;
  const fandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you lived", yearSub(st, st.fandoms.length, "fandom", "in all"), "VIP LIST", st.fandoms, { label: x => x.short }, C.ink);
  const ships = (ctx, st, o, k) => ranked(ctx, k, "The ships you sailed", "", "COUPLES' SKATE", st.ships, { size: 50 }, C.violet);
  const characters = (ctx, st, o, k) => ranked(ctx, k, "Who you kept coming back to", "", "HEADLINERS", st.chars, {}, C.ink);
  const wfandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you wrote", yearSub(st, st.fandoms.length, "fandom", "so far"), "VIP LIST", st.fandoms, { label: x => x.short, unit: "work" }, C.ink);
  const wships = (ctx, st, o, k) => ranked(ctx, k, "The ships you wrote", "", "COUPLES' SKATE", st.ships, { size: 50, unit: "work" }, C.violet);
  const wchars = (ctx, st, o, k) => ranked(ctx, k, "Who you wrote about", "", "HEADLINERS", st.chars, { unit: "work" }, C.ink);

  // ── the tags: a wall of neon signs, each as big as how often the tag came up ──
  function tags(ctx, st, o, k) {
    const hy = heading(ctx, "Your tags, wrangled", 330, k, true);
    const y0 = sub(ctx, st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", hy + 50);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), maxW = W - 2 * M + 40, gap = 22, COLS = [MAG, CYAN, GOLD, VIO];
    const top = y0 + 70, lim = 1730;
    // the biggest of three sizes at which every sign fits above the floor
    const lay = sc => {
      const pieces = list.map((t, i) => {
        let s = Math.round((36 + 30 * Math.sqrt(t.n / max)) * sc); const pad = s * 0.8, room = maxW - 2 * pad; let lb = t.name;
        s = fitF(ctx, lb, room, s, semi, 28);
        if (ctx.measureText(lb).width > room) { while (lb.length > 1 && ctx.measureText(lb + "…").width > room) lb = lb.slice(0, -1); lb = lb.trimEnd() + "…"; }
        return { s, lb, w: ctx.measureText(lb).width + 2 * pad, h: Math.round(s * 1.9), col: COLS[i % 4] };
      });
      const rows = []; let cur = [], cw = 0;
      pieces.forEach(p => { if (cur.length && cw + gap + p.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + p.w; cur.push(p); });
      if (cur.length) rows.push(cur);
      const fit = []; let tot = 0;
      for (const row of rows) { const rh = Math.max(...row.map(p => p.h)); if (top + tot + rh > lim) break; fit.push(row); tot += rh + 34; }
      return { fitRows: fit, tot, all: fit.length === rows.length };
    };
    let L = null; for (const sc of [1.2, 1.1, 1]) { L = lay(sc); if (L.all) break; }
    const { fitRows, tot } = L;
    let y = top + Math.max(0, (lim - top - tot) * 0.35);
    for (const row of fitRows) {
      const rh = Math.max(...row.map(p => p.h)), used = row.reduce((s, p) => s + p.w, 0) + gap * (row.length - 1); let x = W / 2 - used / 2;
      row.forEach(p => {
        const py = y + (rh - p.h) / 2;
        ctx.save(); ctx.beginPath(); ctx.roundRect(x, py, p.w, p.h, p.h / 2); ctx.fillStyle = rgba(p.col, 0.12); ctx.fill(); ctx.fillStyle = "rgba(13,6,24,0.55)"; ctx.fill(); ctx.restore();
        const tp = new Path2D(); tp.roundRect(x + 4, py + 4, p.w - 8, p.h - 8, (p.h - 8) / 2); tube(ctx, tp, p.col, 3.5);
        ctx.save(); ctx.fillStyle = TXT; ctx.font = semi(p.s); ctx.textAlign = "center"; ctx.fillText(p.lb, x + p.w / 2, py + p.h / 2 + p.s * 0.35); ctx.restore();
        x += p.w + gap;
      });
      y += rh + 34;
    }
    return C.violet;
  }

  // ── the ratings: five mirror balls hanging from a truss, each as big as its count ──
  const RLIGHT = { "General Audiences": "#3ddc97", "Teen And Up Audiences": "#ffd23f", "Mature": "#ff9f43", "Explicit": "#ff4d5e", "Not Rated": "#c4bfdb" };
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k, false);
    const ty = Math.max(hy + 70, 520), max = Math.max(1, ...st.ratings.map(r => r.n));
    truss(ctx, M - 50, W - M + 50, ty, 24);
    const POS = [[210, ty + 250], [540, ty + 250], [870, ty + 250], [375, ty + 690], [705, ty + 690]];
    st.ratings.slice(0, 5).forEach((r, i) => {
      const [x, cy] = POS[i], f = Math.sqrt(r.n / max), R = Math.round(54 + 64 * f), col = RLIGHT[r.name] || "#c4bfdb", pct = base ? Math.round(r.n / base * 100) : 0;
      chain(ctx, x, ty + 24, cy - R + 4);
      blob(ctx, x, cy, R * 1.9, R * 1.9, col, 0.3);
      ball(ctx, x, cy, R, { bands: 12, seed: "r" + (i % 2), tint: [col, col, "#ffffff"] });
      ctx.save(); ctx.textAlign = "center";
      ctx.fillStyle = col; caps(ctx, (K.RSHORT[r.name] || r.name).toUpperCase(), x, cy + 156, 32, 4, 300, "center");
      lit(ctx, `${pct}%`, x, cy + 224, 66, col, 300, "center", false);
      ctx.fillStyle = SUB; ctx.font = body(30); ctx.fillText(plural(r.n, unit), x, cy + 266, 300);
      ctx.restore();
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) { ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CYAN; caps(ctx, "CATEGORIES", W / 2, ty + 1110, 34, 6, 600, "center"); ctx.fillStyle = TXT; ctx.font = semi(40); ctext(ctx, cats, W / 2, ty + 1166, W - 2 * M, 50, 2); ctx.restore(); }
    return C.violet;
  }

  // ── the one you couldn't put down: a spotlight on its title, the visits in lit letters under it ──
  function reread(ctx, st, o, k) {
    const w = st.reread, Lt = lights(k), mw = W - 2 * M - 80;
    const hy = heading(ctx, "The one you couldn't put down", 330, k, false);
    const fl = (w.f || []).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
    ctx.save(); ctx.font = semi(60); let tl = K.lines(ctx, w.t, mw, 4); if (tl.length === 2) tl = balance2(ctx, w.t, mw) || tl; ctx.restore();
    const sh = 266 + (tl.length - 1) * 70 + (fl ? 50 : 0), vs = `${K.fmt(w.v)}×`;
    ctx.save(); const ns = fitF(ctx, vs, W - 2 * M, 300, big, 120); ctx.restore();
    const blk = 130 + sh + 70 + ns * 0.74 + 130, y0 = hy + 20 + Math.max(0, Math.min(150, (1730 - hy - 20 - blk) / 2)), sy = y0 + 130;
    // the can on a short truss, its beam opening down over the sign
    truss(ctx, W / 2 - 180, W / 2 + 180, y0, 20);
    shaft(ctx, W / 2, y0 + 78, sy + sh * 0.55, 60, W - 2 * M + 60, Lt[0], 0.22);
    can(ctx, W / 2, y0 + 20, 46, Lt[0], true);
    sign(ctx, M - 30, sy, W - 2 * M + 60, sh, Lt[0], true);
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = TXT; ctx.font = semi(60);
    let y = sy + 104; tl.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 70)); y += (tl.length - 1) * 70 + 54;
    ctx.fillStyle = SUB; ctx.font = body(36); ctx.fillText(K.lines(ctx, w.a && w.a.length ? "by " + w.a.join(", ") : "", mw, 1)[0] || "", W / 2, y);
    if (fl) { y += 50; ctx.fillStyle = CYAN; ctx.font = semi(34); ctx.fillText(K.lines(ctx, fl, mw, 1)[0] || "", W / 2, y); }
    ctx.fillStyle = SUB; ctx.font = body(32); ctx.fillText(`${K.fmt(w.w)} words`, W / 2, y + 52);
    ctx.restore();
    const ny = sy + sh + 70 + ns * 0.74;
    lit(ctx, vs, W / 2, ny, ns, Lt[0], W - 2 * M);
    ctx.save(); ctx.fillStyle = TXT; ctx.font = semi(48); ctext(ctx, w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", W / 2, ny + 88, W - 2 * M, 58, 2); ctx.restore();
    return C.ink;
  }

  // ── the long haul: the word count on a marquee, the share still in progress as a ring of bulbs ──
  function longhaul(ctx, st, o, k) {
    const w = st.longest, Lt = lights(k), n = K.fmt(w.w);
    const hy = heading(ctx, "The long haul", 330, k, true);
    const y0 = sub(ctx, st.year === "all" ? "Your longest fic" : "Your longest fic this year", hy + 50);
    const sy = y0 + 44, sh = 330;
    marquee(ctx, M - 30, sy, W - 2 * M + 60, sh, Lt[0], { band: 30, s: 7 });
    ctx.save(); const s = fitF(ctx, n, W - 2 * M - 120, 210, big, 80); ctx.restore();
    lit(ctx, n, W / 2, sy + 216, s, Lt[0], W - 2 * M - 120);
    ctx.save(); ctx.fillStyle = TXT; ctx.textAlign = "center"; caps(ctx, w.w === 1 ? "WORD" : "WORDS", W / 2, sy + sh - 54, 42, 10, 400, "center");
    ctx.font = semi(54); const tl = K.lines(ctx, w.t, W - 2 * M, 3); let y = sy + sh + 96; tl.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 64)); y += (tl.length - 1) * 64 + 54;
    ctx.fillStyle = SUB; ctx.font = body(36); ctx.fillText(K.lines(ctx, w.a && w.a.length ? "by " + w.a.join(", ") : "", W - 2 * M, 1)[0] || "", W / 2, y);
    ctx.restore();
    // the ring: one bulb lit for every fortieth of the fics still in progress
    const pct = Math.round(st.wipShare * 100), R = 156, nb = 40, on = Math.round(st.wipShare * nb), cx = M + R - 16, pts = [];
    const cy = Math.round(Math.max(y + 70 + R, Math.min(1730 - R - 10, (y + 1730) / 2 + 20)));
    for (let i = 0; i < nb; i++) { const a = -Math.PI / 2 + i * TAU / nb; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
    blob(ctx, cx, cy, R * 1.45, R * 1.45, Lt[1], 0.2);
    bulbs(ctx, pts, 8, i => i < on);
    lit(ctx, `${pct}%`, cx, cy + 34, fitF(ctx, `${pct}%`, 2 * R - 80, 100, big, 40), Lt[1], 2 * R - 80, "center", false);
    const tx = cx + R + 54, tw = W - M + 20 - tx;
    ctx.save(); ctx.fillStyle = TXT; ctx.font = semi(44); const ty = K.text(ctx, "of your fics were still works in progress. Brave.", tx, cy - 50, tw, 54, 3);
    ctx.fillStyle = SUB; ctx.font = body(32); K.text(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, tx, ty + 16, tw, 42, 2);
    ctx.restore();
    return C.violet;
  }

  // ── the months: twelve spotlights on two trusses, each beam as long and bright as its month's count ──
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    const hy = heading(ctx, st.year === "all" ? "Your months on AO3" : "Your reading year", 330, k, true);
    sub(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, hy + 50);
    const max = Math.max(1, ...ms), cw = (W - 2 * M) / 6, COL = [MAG, CYAN, VIO, GOLD, CYAN, MAG], L0 = 60, L1 = 300;
    [[0, 588], [6, 1110]].forEach(([i0, ty]) => {
      truss(ctx, M - 50, W - M + 50, ty, 24);
      for (let j = 0; j < 6; j++) {
        const i = i0 + j, n = ms[i], x = M + (j + 0.5) * cw, ly = ty + 24 + 44, busy = i === b && n > 0, col = busy ? "#ffffff" : COL[j];
        const len = n ? L0 + (L1 - L0) * n / max : 0, a = 0.22 + 0.5 * n / max;
        if (n) { shaft(ctx, x, ly, ly + len, 40, 128, col, a); blob(ctx, x, ly + len, 80, 20, col, Math.min(0.9, a + 0.2)); }
        can(ctx, x, ty + 24, 40, col, n > 0);
        ctx.fillStyle = busy ? "#ffffff" : SUB; ctx.textAlign = "center"; ctx.font = big(30); spaced(ctx, K.MONTHS[i].toUpperCase(), x, ty - 16, 3, "center");
        ctx.fillStyle = TXT; const cy = ly + (n ? len : L0 * 0.6) + 70; fitF(ctx, K.fmt(n), cw - 20, 66, big, 30); ctx.fillText(K.fmt(n), x, cy);
        if (busy) star(ctx, x + 52, cy - 58, 16, "#ffffff");
      }
    });
    note(ctx, NOTE_MONTHS(st), 1636);
    return C.ink;
  }

  // ── the reader type: a neon sign on a brick wall ──
  let BRICK = null;
  function brickTile() {
    if (BRICK) return BRICK;
    BRICK = document.createElement("canvas"); BRICK.width = 128; BRICK.height = 64; const g = BRICK.getContext("2d"), r = K.rng("bricks");
    g.fillStyle = "#120a20"; g.fillRect(0, 0, 128, 64);
    for (let row = 0; row < 2; row++) for (let i = -1; i < 2; i++) { const x = i * 64 + (row ? 32 : 0) + 2, y = row * 32 + 2; g.fillStyle = ["#2a1744", "#2f1a4a", "#26143f", "#321c4f"][Math.floor(r() * 4)]; g.fillRect(x, y, 60, 28); g.fillStyle = "rgba(255,255,255,0.04)"; g.fillRect(x, y, 60, 4); }
    return BRICK;
  }
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), Lt = lights(k);
    shade(ctx, W / 2, 296, 330, 48, 0.62);
    ctx.save(); ctx.fillStyle = K.mix(Lt[1], "#ffffff", 0.35); caps(ctx, st.kind === "writer" ? "YOUR WRITER TYPE" : "YOUR READER TYPE", W / 2, 310, 40, 8, W - 2 * M, "center"); ctx.restore();
    // the wall, lit from the sign
    const wy = 360, wh = 900;
    ctx.save(); ctx.beginPath(); ctx.rect(0, wy, W, wh); ctx.clip();
    ctx.globalAlpha = 0.85; ctx.fillStyle = ctx.createPattern(brickTile(), "repeat"); ctx.fillRect(0, wy, W, wh); ctx.globalAlpha = 1;
    const v = ctx.createLinearGradient(0, wy, 0, wy + wh); v.addColorStop(0, "rgba(26,15,46,1)"); v.addColorStop(0.18, "rgba(26,15,46,0)"); v.addColorStop(0.82, "rgba(26,15,46,0)"); v.addColorStop(1, "rgba(26,15,46,1)");
    ctx.fillStyle = v; ctx.fillRect(0, wy, W, wh);
    ctx.restore();
    // the words, fitted in up to three lines
    const f = fitLines(ctx, name, W - 2 * M - 80, 3, 124, neonF, 60), lh = Math.round(f.s * 1.12);
    const block = 70 + f.ls.length * lh, top = wy + (wh - block) / 2 - 20;
    blob(ctx, W / 2, top + block / 2 + 20, 520, 360, Lt[0], 0.28);
    const fp = new Path2D(); fp.roundRect(M - 34, top - 40, W - 2 * M + 68, block + 120, 60); tube(ctx, fp, Lt[1], 5);
    [[M + 60, top - 40], [W - M - 60, top - 40]].forEach(([x, y]) => { ctx.save(); ctx.strokeStyle = "#8a82a3"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, wy - 60); ctx.lineTo(x, y - 4); ctx.stroke(); ctx.restore(); });
    ctx.save(); ctx.textAlign = "center"; neon(ctx, "The", W / 2, top + 48, 58, Lt[1], 400, null, false);
    f.ls.forEach((l, i) => neon(ctx, l, W / 2, top + 70 + (i + 0.78) * lh, f.s, Lt[0], W - 2 * M - 80, null, false));
    ctx.restore();
    ctx.save(); ctx.fillStyle = TXT; ctx.font = body(44); ctx.textAlign = "center"; let y = ctext(ctx, t.line, W / 2, wy + wh + 70, W - 2 * M, 58, 4);
    if (t.traits.length) { ctx.fillStyle = Lt[1]; caps(ctx, "WITH A SIDE OF", W / 2, y + 40, 32, 6, W - 2 * M, "center"); ctx.fillStyle = TXT; ctx.font = semi(40); ctext(ctx, t.traits.join(" · "), W / 2, y + 100, W - 2 * M, 50, 2); }
    ctx.restore();
    return C.ink;
  }

  // ── the summary: the whole year on one lit sign ──
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all", Lt = lights(k), x = M - 40, y = 286, w = W - 2 * M + 80, h = 1430;
    marquee(ctx, x, y, w, h, Lt[0], { band: 28, s: 7, step: 48 });
    ctx.save(); ctx.textAlign = "center";
    neon(ctx, writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), W / 2, y + 128, 54, Lt[0], w - 140);
    ctx.restore();
    let yy = y + 236; const L = x + 70, R = x + w - 70, kw = 250, lim = y + 800;
    const row = (key, v, col) => {
      if (!v || yy > lim) return; ctx.textAlign = "left"; ctx.fillStyle = col; caps(ctx, key.toUpperCase(), L, yy, 30, 3, kw - 20, "left");
      ctx.fillStyle = TXT; ctx.font = body(33); const ny = K.text(ctx, v, L + kw, yy, R - L - kw, 43, Math.min(3, 1 + Math.floor((lim - yy) / 43))); yy = Math.max(ny, yy + 43) + 22;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    ctx.save();
    row("Rating", topR && topR.n ? topR.name : "", Lt[1]);
    row("Fandoms", st.fandoms.slice(0, 4).map(f => f.short).join(", "), Lt[0]);
    row("Relationships", st.ships.slice(0, 3).map(s => s.name).join(", "), Lt[1]);
    row("Characters", st.chars.slice(0, 4).map(s => s.name).join(", "), Lt[0]);
    row("Additional tags", st.tags.slice(0, 6).map(s => s.name).join(", "), Lt[1]);
    ctx.restore();
    const dv = y + 872, lp = new Path2D(); lp.moveTo(L, dv); lp.lineTo(R, dv); tube(ctx, lp, Lt[1], 4);
    ctx.save(); ctx.textAlign = "center";
    nameNeon(ctx, `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`, W / 2, dv + 116, w - 140, 84, Lt[0]);
    ctx.fillStyle = SUB; ctx.font = body(38); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), W / 2, dv + 184, w - 140);
    ctx.restore();
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    const cw = (R - L) / 4;
    stats.forEach(([a, b], i) => {
      const cx = L + cw * (i + 0.5), cy = dv + 300;
      if (i) { const sp = new Path2D(); sp.moveTo(L + cw * i, cy - 70); sp.lineTo(L + cw * i, cy + 50); tube(ctx, sp, i % 2 ? Lt[0] : Lt[1], 2.5); }
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = SUB; caps(ctx, a.toUpperCase(), cx, cy - 34, 26, 3, cw - 24, "center"); ctx.restore();
      ctx.save(); const s = fitF(ctx, b, cw - 26, 66, big, 28); ctx.restore(); lit(ctx, b, cx, cy + 40, s, [Lt[0], Lt[1]][i % 2], cw - 26, "center", false);
    });
    return writer ? C.violet : C.ink;
  }

  // ── writer cards ──
  function wreach(ctx, st, o, k) {
    const Lt = lights(k), hy = heading(ctx, "Your readers showed up", 330, k, false);
    const s = fitF(ctx, K.fmt(st.hits), W - 2 * M, 240, big, 90);
    lit(ctx, K.fmt(st.hits), W / 2, hy + 270, s, Lt[0], W - 2 * M);
    ctx.save(); ctx.fillStyle = TXT; ctx.textAlign = "center"; caps(ctx, st.hits === 1 ? "HIT" : "HITS", W / 2, hy + 350, 50, 10, 400, "center");
    let y = hy + 350;
    if (st.userSubs) { ctx.font = semi(40); ctx.fillStyle = TXT; y = ctext(ctx, `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, W / 2, y + 70, W - 2 * M, 50, 2) - 50; }
    ctx.restore();
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, y + 62);
    const rows = [[K.fmt(st.kudos), "kudos"], [K.fmt(st.comments), st.comments === 1 ? "comment thread" : "comment threads"], [K.fmt(st.bookmarks), st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([K.fmt(st.subs), st.subs === 1 ? "subscription" : "subscriptions"]);
    statFloor(ctx, k, Math.max(1040, y + 200), rows, [GOLD, MAG, CYAN, VIO]);
    return C.ink;
  }
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
  // a work on stage: a spotlight on a short truss, the title on a lit sign under it, the number in lit letters under
  // that, its label and a line or two; the block sits in the middle of the room, above the footnote
  function onStage(ctx, k, w, hy, num, label, rows, foot) {
    const Lt = lights(k), fl = fandomLine(w), mw = W - 2 * M - 80;
    ctx.save(); ctx.font = semi(60); let tl = K.lines(ctx, w.t, mw, 3); if (tl.length === 2) tl = balance2(ctx, w.t, mw) || tl; ctx.restore();
    const sh = 172 + (tl.length - 1) * 70 + (fl ? 56 : 0);
    // the lines under the number: the counts on one line if they fit a little smaller, else broken at a " · ";
    // a sentence in two even lines
    ctx.save(); const ns = fitF(ctx, num, W - 2 * M, 290, big, 90);
    const rl = rows.map((r, i) => {
      const f = i ? (s => body(s)) : semi, s = fitF(ctx, r, W - 2 * M, 40, f, 34);
      if (ctx.measureText(r).width <= W - 2 * M) return { s, f, ls: [r] };
      ctx.font = f(40); const ps = r.split(" · ");
      if (ps.length > 1) { let best = null; for (let j = 1; j < ps.length; j++) { const a = ps.slice(0, j).join(" · ") + " ·", b = ps.slice(j).join(" · "), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (m <= W - 2 * M && (!best || m < best.m)) best = { ls: [a, b], m }; } if (best) return { s: 40, f, ls: best.ls }; }
      return { s: 40, f, ls: balance2(ctx, r, W - 2 * M) || K.lines(ctx, r, W - 2 * M, 2) };
    });
    ctx.restore();
    const rh = rl.reduce((s, l) => s + l.ls.length * 52 + 18, 0), blk = 130 + sh + 76 + ns * 0.74 + 84 + 40 + rh;
    const y0 = hy + 20 + Math.max(0, Math.min(190, (1610 - hy - 20 - blk) / 2)), sy = y0 + 130;
    truss(ctx, W / 2 - 180, W / 2 + 180, y0, 20);
    shaft(ctx, W / 2, y0 + 78, sy + sh * 0.55, 60, W - 2 * M + 60, Lt[0], 0.22);
    can(ctx, W / 2, y0 + 20, 46, Lt[0], true);
    sign(ctx, M - 30, sy, W - 2 * M + 60, sh, Lt[0], true);
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = TXT; ctx.font = semi(60); tl.forEach((l, i) => ctx.fillText(l, W / 2, sy + 104 + i * 70));
    if (fl) { ctx.fillStyle = CYAN; ctx.font = semi(36); ctx.fillText(K.lines(ctx, fl, mw, 1)[0] || "", W / 2, sy + 104 + (tl.length - 1) * 70 + 62); }
    ctx.restore();
    const ny = sy + sh + 76 + ns * 0.74;
    lit(ctx, num, W / 2, ny, ns, Lt[0], W - 2 * M);
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = TXT; caps(ctx, label, W / 2, ny + 84, 46, 8, W - 2 * M, "center");
    let y = ny + 84 + 40 + 40;
    rl.forEach((r, i) => { ctx.fillStyle = i ? SUB : TXT; ctx.font = r.f(r.s); r.ls.forEach((l, j) => ctx.fillText(l, W / 2, y + j * 52)); y += r.ls.length * 52 + 18; });
    ctx.restore();
    note(ctx, foot, 1664);
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits, hy = heading(ctx, "Your most-read work", 330, k, false);
    onStage(ctx, k, w, hy, K.fmt(w.h), w.h === 1 ? "HIT" : "HITS", [`${K.fmt(w.k)} kudos · ${plural(w.cm, "comment thread")} · ${plural(w.b, "bookmark")}`],
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`);
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rate = Math.round(w.k / w.h * 1000) / 10, hy = heading(ctx, "The one they loved most", 330, k, false);
    onStage(ctx, k, w, hy, String(rate), "KUDOS PER 100 HITS", [`${K.fmt(w.k)} kudos · ${plural(w.h, "hit")}`, `Across all the works on these cards, it was ${st.kph}.`],
      "Works with fewer than 100 hits are left out.");
    return C.ink;
  }

  F.addStyle("disco", {
    label: "Disco Ball",
    files: [["Pacifico", "Pacifico-Regular.ttf"], ["Big Shoulders Display", "big-shoulders-display-latin-800-normal.woff2", { weight: "800" }]],
    // ink and violet are the dark room; paper, sun, coral, mint, lilac are its lights (pale pink-white, gold, pink, cyan,
    // lavender); hot is the magenta used for text on lilac
    c: { ink: ROOM, violet: ROOM2, paper: "#fff4fd", sun: "#ffdc7a", coral: "#ffa6e4", mint: "#a8f4ff", lilac: "#e7ddff", hot: "#b3127e" },
    font(size, weight, role) {
      if (weight >= 800) return big(size * 1.08);
      if (role === "serif") return body(size * 0.92);
      return body(size * 0.92, weight >= 600 ? 600 : 400);
    },
    heading,
    frame,
    mark() {},
    // the boxes the default card code draws (no card here uses them): the colour asked for, edged in a neon tube
    panel(ctx, x, y, w, h, fill, r) {
      const rr = r == null ? 18 : r; ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, rr); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
      const p = new Path2D(); p.roundRect(x - 6, y - 6, w + 12, h + 12, rr + 6); tube(ctx, p, MAG, 4);
    },
    rank,
    cards: { cover, wcover: cover, numbers, wwords, fandoms, ships, characters, wfandoms, wships, wchars, tags, ratings, reread, longhaul, months, type, summary, wsummary: summary, wreach, wtop, wloved }
  });
})();
