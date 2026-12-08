/* Shoujo Manga: every card is a page from a romance manga in the soft shoujo look. Black ink and grey screentone on
   white paper with one spot colour, rose pink, used sparingly. Each page opens out of solid black that fades through
   gradation tone; thin panel borders and white gutters; fine focus lines and urchin flashes round the big numbers; roses
   and blossoms in thin ink lines; four-point sparkles and bubbles; narration boxes in an italic serif.
   No characters or faces of any kind. Generic shoujo conventions only: no real manga, series or publisher copied. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2;
  const INK = "#16131a", PAPER = "#ffffff", ROSE = "#ec4f86", ROSE_T = "#d6336c";
  const DISP = "'Instrument Serif', Literata, serif", NUM = "Fraunces, 'Instrument Serif', Literata, serif";
  const NARR = "Literata, serif", DATA = "'Bricolage Grotesque', system-ui, sans-serif";
  const disp = s => `${Math.round(s)}px ${DISP}`, dispI = s => `italic ${Math.round(s)}px ${DISP}`;
  const num = s => `700 ${Math.round(s)}px ${NUM}`, narr = s => `italic ${Math.round(s)}px ${NARR}`;
  const data = (s, w) => `${w || 400} ${Math.round(s)}px ${DATA}`, data6 = s => data(s, 600);
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  const DARKS = { reread: 1 }; // pages printed in solid black (hooks run before a card returns its colour, so they look here)
  const BAND = 176, FADE = 470, FOOT = 1822, FOOTFADE = 1744; // the black band at the top and the tone fading out of it; the black foot

  // ── text ──
  // The first use of a font at a new size costs the browser real work (several ms on a slow phone, more with a halo),
  // so a fitted size comes from one measurement at 100px, scaled and snapped down to a short ladder of sizes, instead of
  // trying size after size.
  const LADDER = [20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 104, 112, 120, 130, 140, 150, 160, 180, 200, 220, 240, 260, 280, 300];
  const snap = (z, min) => { let r = LADDER[0]; for (const v of LADDER) if (v <= z) r = v; return Math.max(min || 0, r); };
  const W100 = new Map(), REF = new Map([[dispI, 104], [disp, 64], [num, 80], [narr, 44], [data6, 40]]);
  function w100(ctx, f, str) { const ref = REF.get(f) || 100, key = f(ref) + "|" + str; let w = W100.get(key); if (w === undefined) { ctx.font = f(ref); w = ctx.measureText(str).width * 100 / ref; W100.set(key, w); } return w; }
  // the size, at most `size`, at which str fits in maxW; sets ctx.font and returns the size
  function fitF(ctx, str, maxW, size, f, min) { const w = w100(ctx, f, str) * size / 100, z = w <= maxW ? size : snap(size * maxW / w * 0.985, min); ctx.font = f(z); return z; }
  // the guard in cards.js draws a whole string in the system font when any of it is outside this set
  const LATIN = /^[\u0000-\u00ff\u0131\u0152\u0153\u02bb\u02bc\u02c6\u02da\u02dc\u0304\u0308\u2000-\u206f\u20ac\u2122\u2190-\u22ff\ufeff]*$/; // the same test as the guard
  // how str wraps at size z, worked out from its words' widths at 100px: { n: lines, ok: every word fits on a line }
  function wrapsAt(ctx, f, str, maxW, z) {
    const q = z / 100 * 1.015, words = String(str).split(/\s+/); let n = 1, ok = true;
    if (!LATIN.test(String(str))) { // mixed scripts: measure whole lines, as K.lines does, so each line gets the font it will be drawn in
      let cur = "";
      for (const wd of words) { if (w100(ctx, f, wd) * q > maxW) ok = false; const t = cur ? cur + " " + wd : wd; if (!cur || w100(ctx, f, t) * q <= maxW) cur = t; else { n++; cur = wd; } }
      return { n, ok };
    }
    const sp = w100(ctx, f, " ") * q; let cur = -1;
    for (const wd of words) { const x = w100(ctx, f, wd) * q; if (x > maxW) ok = false; if (cur < 0) cur = x; else if (cur + sp + x > maxW) { n++; cur = x; } else cur += sp + x; }
    return { n, ok };
  }
  // the biggest ladder size, at most `size`, at which str wraps into at most n lines with no word cut; sets ctx.font
  function fitLines(ctx, str, maxW, n, size, f, min) {
    const good = z => { const w = wrapsAt(ctx, f, str, maxW, z); return w.n <= n && w.ok; };
    let z = size;
    if (!good(z)) { z = min; for (let i = LADDER.length - 1; i >= 0; i--) { const v = LADDER[i]; if (v < size && v >= min && good(v)) { z = v; break; } } }
    ctx.font = f(z); return { s: z, ls: K.lines(ctx, str, maxW, n) };
  }
  // text with a white halo round the letters (the letterer's trick for type over screentone); the font is set by the caller
  function say(ctx, str, x, y, o) {
    o = o || {}; ctx.save(); ctx.textAlign = o.align || "left";
    if (o.halo !== false) { ctx.lineJoin = "round"; ctx.miterLimit = 2; ctx.lineWidth = o.hw || 10; ctx.strokeStyle = o.hc || PAPER; if (o.maxW) ctx.strokeText(str, x, y, o.maxW); else ctx.strokeText(str, x, y); }
    ctx.fillStyle = o.col || INK; if (o.maxW) ctx.fillText(str, x, y, o.maxW); else ctx.fillText(str, x, y);
    ctx.restore();
  }
  function sayLines(ctx, ls, x, y, lh, o) { ls.forEach((l, i) => say(ctx, l, x, y + i * lh, o)); return y + ls.length * lh; }

  // ── screentone: dots on a 45-degree grid (rows Q apart), one small tile per dot size, drawn once and reused ──
  // seven levels: four dot sizes, two tiles of ink with holes between the dots (dots merging), then solid ink
  const Q = 7, TS = 126, DOTS = [1.25, 2.1, 3.0, 3.95], HOLES = [3.5, 2.2], NL = DOTS.length + HOLES.length + 1;
  let TILES = null; const PATS = new WeakMap();
  function tiles() {
    if (TILES) return TILES;
    const mk = (r, hole) => {
      const c = document.createElement("canvas"); c.width = c.height = TS; const g = c.getContext("2d");
      if (hole) { g.fillStyle = INK; g.fillRect(0, 0, TS, TS); g.globalCompositeOperation = "destination-out"; }
      g.fillStyle = INK; g.beginPath();
      for (let j = -1; j <= TS / Q; j++) for (let i = -1; i <= TS / (2 * Q); i++) {
        const x = i * 2 * Q + (j & 1 ? Q : 0) + (hole ? Q : 0), y = j * Q + Q / 2;
        g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU);
      }
      g.fill(); return c;
    };
    return (TILES = DOTS.map(r => mk(r)).concat(HOLES.map(r => mk(r, true))));
  }
  function pats(ctx) { let p = PATS.get(ctx); if (!p) { p = tiles().map(t => ctx.createPattern(t, "repeat")); p.push(INK); PATS.set(ctx, p); } return p; }
  // fill a rectangle at tone level L (0..NL): the level below at full strength, the one above faded in
  function lvl(ctx, P, L, x, y, w, h) {
    if (L <= 0.02) return;
    const i = Math.min(NL, L), f = Math.floor(i);
    if (f >= 1) { ctx.globalAlpha = 1; ctx.fillStyle = P[f - 1]; ctx.fillRect(x, y, w, h); }
    if (f < NL && i - f > 0.02) { ctx.globalAlpha = i - f; ctx.fillStyle = P[f]; ctx.fillRect(x, y, w, h); }
  }
  // gradation tone over a rectangle, t0 at the start to t1 at the end (0..1, 1 is solid ink), down the page or across it
  // with o.x; drawn in bands two dot rows wide, snapped to the rows. o.ease shapes the fade.
  function tone(ctx, x, y, w, h, t0, t1, o) {
    o = o || {}; const P = pats(ctx), across = !!o.x, len = across ? w : h, start = across ? x : y, e = o.ease || (u => u);
    if (len <= 0) return;
    ctx.save();
    for (let b = Math.floor(start / Q) * Q; b < start + len; b += 2 * Q) {
      const a0 = Math.max(start, b), a1 = Math.min(start + len, b + 2 * Q); if (a1 <= a0) continue;
      const t = t0 + (t1 - t0) * e(((a0 + a1) / 2 - start) / len);
      if (across) lvl(ctx, P, t * NL, a0, y, a1 - a0, h); else lvl(ctx, P, t * NL, x, a0, w, a1 - a0);
    }
    ctx.restore();
  }
  // fill the current path with a flat tone level (0..1)
  function toneFill(ctx, t) {
    const P = pats(ctx), L = Math.min(NL, t * NL), f = Math.floor(L); ctx.save();
    if (f >= 1) { ctx.fillStyle = P[f - 1]; ctx.fill(); }
    if (f < NL && L - f > 0.02) { ctx.globalAlpha = L - f; ctx.fillStyle = P[f]; ctx.fill(); }
    ctx.restore();
  }

  // ── focus lines: fine wedges radiating from round an ellipse, all in one path. Out to the edges, or with o.out
  // only as far as that many times the ellipse (an urchin flash) ──
  function focus(ctx, cx, cy, rx, ry, n, seed, o) {
    o = o || {}; const r = K.rng("focus" + seed), wk = o.w || 1, jag = o.jag == null ? 0.3 : o.jag;
    ctx.save(); ctx.fillStyle = o.col || INK; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i + r() * 0.9) / n * TAU, w = (0.04 + r() * 0.2) * wk * TAU / n, k0 = 1 + r() * jag, ca = Math.cos(a), sa = Math.sin(a);
      const fx = o.out ? rx * o.out * (0.72 + r() * 0.5) : 2400, fy = o.out ? ry * o.out * (0.72 + r() * 0.5) : 2400, ww = o.out ? w * 1.15 : w;
      ctx.moveTo(cx + ca * rx * k0, cy + sa * ry * k0);
      ctx.lineTo(cx + Math.cos(a - ww) * fx, cy + Math.sin(a - ww) * fy); ctx.lineTo(cx + Math.cos(a + ww) * fx, cy + Math.sin(a + ww) * fy); ctx.closePath();
    }
    ctx.fill(); ctx.restore();
  }
  // speed lines: fine horizontal strokes streaming across a rectangle, tapered at the trailing end
  function speed(ctx, x, y, w, h, seed, o) {
    o = o || {}; const r = K.rng("speed" + seed), n = o.n || 70;
    ctx.save(); ctx.fillStyle = o.col || INK; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const yy = y + r() * h, len = w * (0.25 + r() * 0.6), x1 = x + w + 20 - r() * w * 0.3, t = 1 + r() * 4.5;
      ctx.moveTo(x1 - len, yy); ctx.lineTo(x1, yy - t / 2); ctx.lineTo(x1, yy + t / 2); ctx.closePath();
    }
    ctx.fill(); ctx.restore();
  }

  // ── sparkles, bubbles, blossoms, petals ──
  // a four-point sparkle: long fine points, a short diagonal pair; white with an ink outline unless told otherwise
  function sparkle(ctx, x, y, s, o) {
    o = o || {}; const line = o.line === undefined ? INK : o.line;
    const star = (r, k) => { ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * k, -r * k, r, 0); ctx.quadraticCurveTo(r * k, r * k, 0, r); ctx.quadraticCurveTo(-r * k, r * k, -r, 0); ctx.quadraticCurveTo(-r * k, -r * k, 0, -r); ctx.closePath(); };
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.beginPath(); star(s, 0.1);
    ctx.rotate(Math.PI / 4); star(s * 0.44, 0.13); ctx.rotate(-Math.PI / 4);
    if (line) { ctx.lineJoin = "round"; ctx.lineWidth = o.lw || Math.max(1.6, s * 0.045); ctx.strokeStyle = line; ctx.stroke(); }
    ctx.fillStyle = o.fill || PAPER; ctx.fill();
    ctx.restore();
  }
  // a soap bubble: a thin ring, a curved glint inside its upper left
  function bubble(ctx, x, y, r, o) {
    o = o || {}; const line = o.line || INK;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (o.fill !== null) { ctx.fillStyle = o.fill || PAPER; ctx.fill(); }
    ctx.lineWidth = Math.max(1.6, r * 0.06); ctx.strokeStyle = line; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.66, Math.PI * 1.06, Math.PI * 1.44); ctx.lineCap = "round"; ctx.lineWidth = Math.max(2, r * 0.11); ctx.stroke();
    ctx.restore();
  }
  // a five-petal blossom with a notch in each petal, stamens round its centre (o.eye: the centre's radius, for a number in it)
  function blossom(ctx, x, y, s, rot, o) {
    o = o || {}; const fill = o.fill || PAPER, line = o.line || INK, eye = o.eye || 0.14;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), P = (r, t) => [ca * r * s - sa * t * s, sa * r * s + ca * t * s];
      const p = [P(0.1, -0.07), P(0.5, -0.66), P(1.04, -0.5), P(0.98, -0.15), P(0.82, 0), P(0.98, 0.15), P(1.04, 0.5), P(0.5, 0.66), P(0.1, 0.07)];
      ctx.moveTo(p[0][0], p[0][1]); ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]); ctx.lineTo(p[4][0], p[4][1]); ctx.lineTo(p[5][0], p[5][1]);
      ctx.bezierCurveTo(p[6][0], p[6][1], p[7][0], p[7][1], p[8][0], p[8][1]); ctx.closePath();
    }
    ctx.fillStyle = fill; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = o.lw || Math.max(1.4, s * 0.07); ctx.strokeStyle = line; ctx.stroke();
    if (s >= 14 && eye < 0.3) { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2 + Math.PI / 5; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42); } ctx.lineWidth = Math.max(1, s * 0.045); ctx.stroke();
      ctx.fillStyle = line; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2 + Math.PI / 5; ctx.beginPath(); ctx.arc(Math.cos(a) * s * 0.44, Math.sin(a) * s * 0.44, s * 0.06, 0, TAU); ctx.fill(); } }
    ctx.beginPath(); ctx.arc(0, 0, s * eye, 0, TAU); ctx.fillStyle = o.eyeFill || (eye < 0.3 ? fill : PAPER); ctx.fill(); ctx.lineWidth = Math.max(1.2, s * 0.06); ctx.stroke();
    ctx.restore();
  }
  // a single falling petal
  function petal(ctx, x, y, s, rot, o) {
    o = o || {}; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath();
    ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.9, -s * 0.7, s * 0.7, s * 0.6, 0, s); ctx.bezierCurveTo(-s * 0.3, s * 0.5, -s * 0.2, s * 0.3, -s * 0.12, s * 0.5);
    ctx.bezierCurveTo(-s * 0.8, s * 0.2, -s * 0.8, -s * 0.6, 0, -s); ctx.closePath();
    ctx.fillStyle = o.fill || PAPER; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = Math.max(1.4, s * 0.08); ctx.strokeStyle = o.line || INK; ctx.stroke();
    ctx.restore();
  }

  // ── roses, in thin ink lines: white (or rose-pink) petals with ink outlines, toned in the hollows ──
  // seen three-quarter on; stage 0 is a closed bud, 1 a bud starting to open (both side on), 2 to 4 add rings of petals
  function petalPath(ctx, a, r0, r1, hw, sq) {
    const P = (r, t) => [Math.cos(t) * r, Math.sin(t) * r * sq];
    const p = [P(r0, a - hw * 0.55), P(r1 * 0.8, a - hw * 1.28), P(r1 * 1.05, a - hw * 0.85), P(r1, a - hw * 0.3), P(r1 * 1.1, a), P(r1, a + hw * 0.3), P(r1 * 1.05, a + hw * 0.85), P(r1 * 0.8, a + hw * 1.28), P(r0, a + hw * 0.55)];
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]); ctx.quadraticCurveTo(p[4][0], p[4][1], p[5][0], p[5][1]);
    ctx.bezierCurveTo(p[6][0], p[6][1], p[7][0], p[7][1], p[8][0], p[8][1]); ctx.closePath();
    return P;
  }
  function leaf(ctx, x, y, len, ang, o) {
    o = o || {}; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const w = len * 0.36;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(len * 0.3, -w, len * 0.75, -w * 0.8, len, 0); ctx.bezierCurveTo(len * 0.75, w * 0.8, len * 0.3, w, 0, 0); ctx.closePath();
    ctx.fillStyle = o.fill || PAPER; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = o.lw || Math.max(1.6, len * 0.03); ctx.strokeStyle = o.line || INK; ctx.stroke();
    if (!o.dark) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.bezierCurveTo(len * 0.75, w * 0.8, len * 0.3, w, 0, 0); ctx.closePath(); toneFill(ctx, 0.3); }
    ctx.beginPath(); ctx.moveTo(len * 0.04, 0); ctx.quadraticCurveTo(len * 0.5, -w * 0.08, len * 0.92, 0); ctx.stroke();
    ctx.restore();
  }
  function rose(ctx, x, y, s, o) {
    o = o || {}; const st = o.stage == null ? 4 : o.stage, rot = o.rot || 0, fill = o.fill || PAPER, line = o.line || INK, lw = o.lw || Math.max(1.6, s * 0.028), dark = !!o.dark;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.lineWidth = lw; ctx.strokeStyle = line;
    const shade = t => { if (!dark) toneFill(ctx, t); };
    if (st <= 1) { // a bud from the side: a teardrop of wrapped petals in a cup of sepals, on a short stem
      ctx.rotate((o.tilt || 0));
      ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.quadraticCurveTo(s * 0.06, s * 1.0, -s * 0.08, s * 1.36); ctx.lineWidth = lw * 1.4; ctx.stroke(); ctx.lineWidth = lw;
      const h = s * (st ? 1.0 : 0.92), w = s * (st ? 0.66 : 0.5);
      ctx.beginPath(); ctx.moveTo(0, -h * 0.62); ctx.bezierCurveTo(w * 0.9, -h * 0.42, w, h * 0.28, 0, h * 0.5); ctx.bezierCurveTo(-w, h * 0.28, -w * 0.9, -h * 0.42, 0, -h * 0.62); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); ctx.beginPath(); ctx.rect(0, -h, w * 2, h * 2); shade(0.3); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-w * 0.55, -h * 0.3); ctx.quadraticCurveTo(w * 0.1, -h * 0.05, w * 0.42, h * 0.38); ctx.moveTo(w * 0.5, -h * 0.36); ctx.quadraticCurveTo(-w * 0.05, -h * 0.12, -w * 0.38, h * 0.36); ctx.stroke();
      if (st) { // opening: the top petals flare out, a curl in the middle
        [-1, 1].forEach(m => { ctx.beginPath(); ctx.moveTo(m * w * 0.15, -h * 0.58); ctx.quadraticCurveTo(m * w * 0.95, -h * 0.85, m * w * 1.02, -h * 0.4); ctx.quadraticCurveTo(m * w * 0.75, -h * 0.5, m * w * 0.5, -h * 0.38); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); });
        ctx.beginPath(); ctx.arc(0, -h * 0.55, w * 0.22, Math.PI * 0.9, Math.PI * 2.3); ctx.stroke();
      }
      ctx.beginPath(); [-1, 0, 1].forEach(m => { ctx.moveTo(0, h * 0.5); ctx.quadraticCurveTo(m * w * 0.9, h * 0.3, m * w * 1.05 + (m ? 0 : w * 0.1), -h * (m ? 0.05 : -0.1)); ctx.quadraticCurveTo(m * w * 0.5, h * 0.4, 0, h * 0.62); });
      ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      ctx.restore(); return;
    }
    const sq = 0.8, rings = [[4, 5, 1.0, 0.31, 0.6], [3, 5, 0.8, 0.3, 0.6], [2, 4, 0.6, 0.24, 0.62]];
    rings.forEach(([need, n, r1, r0, hwk], ri) => {
      if (st < need) return;
      const sc = s * (st === 2 ? 1.25 : st === 3 ? 1.08 : 1);
      for (let i = 0; i < n; i++) {
        const a = rot + (i + ri * 0.5) * TAU / n + (ri === 2 ? 0.26 : 0), P = petalPath(ctx, a, sc * r0, sc * r1, TAU / n * hwk, sq);
        ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
        if (Math.sin(a) < -0.2) shade(0.22); // the petals on the far side in shadow
        const l0 = P(sc * r1 * 0.82, a - TAU / n * hwk * 0.55), l1 = P(sc * r1 * 0.98, a), l2 = P(sc * r1 * 0.82, a + TAU / n * hwk * 0.55);
        ctx.beginPath(); ctx.moveTo(l0[0], l0[1]); ctx.quadraticCurveTo(l1[0], l1[1], l2[0], l2[1]); ctx.stroke(); // the rolled lip
      }
    });
    // the cup in the middle: toned, a curl of wrapped petals
    const cs = s * (st === 2 ? 0.52 : st === 3 ? 0.44 : 0.38), cy = -s * 0.04;
    ctx.beginPath(); ctx.ellipse(0, cy, cs, cs * sq, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); shade(0.42); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cs * 0.12, cy - cs * 0.1, cs * 0.5, cs * 0.42 * sq, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cs * 0.12, cy - cs * 0.1, cs * 0.22, rot + 0.6, rot + 4.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(-cs * 0.04, cy, cs * 0.78, rot + 2.2, rot + 4.6); ctx.moveTo(cs * 0.06 + cs * 0.72 * Math.cos(rot + 5.4), cy - cs * 0.08 + cs * 0.72 * Math.sin(rot + 5.4)); ctx.arc(cs * 0.06, cy - cs * 0.08, cs * 0.72, rot + 5.4, rot + 7.4); ctx.stroke();
    ctx.restore();
  }
  // a spray of roses with leaves: items are [dx, dy, size, stage, pink, leaves]
  function spray(ctx, x, y, items, o) {
    o = o || {}; const r = K.rng("spray" + x + "," + y), dk = { dark: o.dark, line: o.line, fill: o.fill };
    items.forEach(([dx, dy, s, st, pink, lf]) => { for (let i = 0; i < (lf || 0); i++) leaf(ctx, x + dx, y + dy, s * (1.1 + r() * 0.4), (o.leafA || 0) + i * 1.9 + r() * 0.6, dk); });
    items.forEach(([dx, dy, s, st, pink]) => rose(ctx, x + dx, y + dy, s, { stage: st, rot: r() * TAU, tilt: (r() - 0.5) * 0.8, fill: pink ? ROSE : (o.fill || PAPER), line: o.line, dark: o.dark }));
  }
  // two roses, one white and one pink, whose stems twist round each other twice on the way down to a knot of leaves
  function twine(ctx, x, y, s, o) {
    o = o || {}; const line = o.line || INK, top = y - s * 1.05, bot = y + s * 1.25;
    ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = Math.max(2.4, s * 0.042); ctx.strokeStyle = line;
    [-1, 1].forEach(m => { ctx.beginPath(); for (let i = 0; i <= 48; i++) { const t = i / 48, yy = bot + (top - bot) * t, amp = s * (0.2 - 0.12 * t), xx = x + m * (Math.sin(t * Math.PI * 4) * amp + t * t * s * 0.52); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); });
    ctx.restore();
    leaf(ctx, x, bot, s * 0.6, 2.35, o); leaf(ctx, x, bot - s * 0.1, s * 0.5, 0.05, o); leaf(ctx, x + s * 0.16, y + s * 0.25, s * 0.42, -0.25, o);
    rose(ctx, x - s * 0.52, top, s * 0.56, { rot: 0.4, fill: o.fill, line, dark: o.dark });
    rose(ctx, x + s * 0.56, top + s * 0.08, s * 0.5, { rot: 2.1, fill: ROSE, line, dark: o.dark });
    sparkle(ctx, x + s * 0.04, top - s * 0.58, s * 0.24, { line: o.dark ? null : INK });
  }

  // ── panels and narration boxes ──
  function nbox(ctx, x, y, w, h, o) { o = o || {}; ctx.save(); ctx.fillStyle = o.fill || PAPER; ctx.fillRect(x, y, w, h); ctx.lineWidth = o.lw || 3; ctx.strokeStyle = o.line || INK; ctx.strokeRect(x, y, w, h); ctx.restore(); }
  // a panel: white, the art clipped inside it, then the thin border
  function pane(ctx, x, y, w, h, art, o) {
    o = o || {}; ctx.save(); ctx.fillStyle = o.fill || PAPER; ctx.fillRect(x, y, w, h);
    if (art) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); art(); ctx.restore(); }
    ctx.lineWidth = o.lw || 3; ctx.strokeStyle = o.line || INK; ctx.strokeRect(x, y, w, h); ctx.restore();
  }
  const clipPage = ctx => { ctx.beginPath(); ctx.rect(0, BAND, W, FOOT - BAND); ctx.clip(); };

  // ── a card title: an italic display serif on one line if it fits at 84px or more (or when asked), else two; shrunk
  // rather than cut; a pink sparkle after ──
  function heading(ctx, str, y, k, one, mw) {
    const dark = !!DARKS[k && k.id], maxW = mw || W - 2 * M - 30, col = dark ? PAPER : INK;
    let ls, s;
    if (one || w100(ctx, dispI, str) * 0.84 <= maxW) { s = fitF(ctx, str, maxW, 104, dispI, 56); ls = [str]; }
    else { const f = fitLines(ctx, str, maxW, 2, 104, dispI, 60); s = f.s; ls = f.ls; }
    ctx.font = dispI(s); const lh = Math.round(s * 0.98);
    sayLines(ctx, ls, M, y, lh, { col, halo: !dark, hw: 12 });
    const lw = w100(ctx, dispI, ls[ls.length - 1]) * s / 100, sx = M + lw + 40, sy = y + (ls.length - 1) * lh - s * 0.42;
    if (sx < W - 50) sparkle(ctx, sx, sy, 26, { fill: ROSE, line: dark ? null : INK });
    return y + ls.length * lh;
  }
  // narration (Literata italic) with a halo; returns the baseline after it
  function narration(ctx, str, x, y, maxW, size, o) {
    o = o || {}; ctx.font = narr(size); const ls = K.lines(ctx, str, maxW, o.n || 2), lh = Math.round(size * 1.28);
    return sayLines(ctx, ls, x, y, lh, { col: o.col || INK, halo: o.halo, align: o.align, hw: 9 });
  }
  // a line of narration in its own box (shrunk to one line); returns the box
  function captionBox(ctx, str, x, y, size, o) {
    o = o || {}; const maxW = o.maxW || W - 2 * M; const s = fitF(ctx, str, maxW - 64, size, narr, 26), w = Math.min(maxW, ctx.measureText(str).width + 64), h = Math.round(s * 1.75);
    const bx = o.right ? x - w : x; nbox(ctx, bx, y, w, h); ctx.font = narr(s); say(ctx, str, bx + 32, y + h / 2 + s * 0.34, { halo: false });
    return { x: bx, y, w, h };
  }
  const NOTE_MONTHS = st => String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.");
  function note(ctx, str, y, dark) { ctx.save(); ctx.font = data(28); const ls = K.lines(ctx, str, W - 2 * M, 2); ls.forEach((l, i) => say(ctx, l, W / 2, y + i * 38, { align: "center", col: dark ? PAPER : INK, halo: false })); ctx.restore(); }
  // a big number in Fraunces; a "≈" or "<" in front comes out smaller in the narration face
  function bigNum(ctx, str, x, y, size, maxW, o) {
    o = o || {}; const m = /^([≈<]) (.*)$/.exec(str), sign = m ? m[1] : "", body = m ? m[2] : str;
    const per = w100(ctx, num, body) / 100 + (sign ? w100(ctx, narr, sign) / 100 * 0.55 + 0.12 : 0); // width per px of size
    const z = per * size <= maxW ? size : snap(maxW / per * 0.985, o.min || 40), zs = snap(z * 0.55);
    const a = sign ? w100(ctx, narr, sign) * zs / 100 + z * 0.12 : 0, tot = a + w100(ctx, num, body) * z / 100;
    const x0 = o.align === "center" ? x - tot / 2 : o.align === "right" ? x - tot : x;
    if (sign) { ctx.font = narr(zs); say(ctx, sign, x0, y - z * 0.1, { col: o.col, halo: o.halo, hw: o.hw || 10 }); }
    ctx.font = num(z); say(ctx, body, x0 + a, y, { col: o.col, halo: o.halo, hw: o.hw || 12 });
    return { s: z, w: tot, x: x0 };
  }

  // ── the page: solid black at the top fading through gradation tone, a sprig of blossoms for the progress, the black foot ──
  function frame(ctx, k) {
    const dark = k.bg === C.ink || k.bg === C.violet, cov = k.id === "cover" || k.id === "wcover", band = cov ? 250 : BAND, fade = cov ? 820 : FADE, r = K.rng("page:" + k.id);
    ctx.save();
    ctx.fillStyle = dark ? INK : PAPER; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, band); ctx.fillRect(0, FOOT, W, H - FOOT);
    if (!dark) { tone(ctx, 0, band, W, fade - band, 1, 0, { ease: u => Math.pow(u, 0.55) }); tone(ctx, 0, FOOTFADE, W, FOOT - FOOTFADE, 0, 0.62, { ease: u => u * u }); }
    // white sparkles in the black corners, clear of the headline and the progress sprig
    const spots = [[56, 54, 22], [42, 126, 12], [90, 166, 9], [W - 60, 62, 26], [W - 106, 28, 10], [W - 44, 136, 12], [W - 116, 170, 8], [34, 206, 13], [W - 36, 214, 10]];
    if (cov) spots.push([70, 222, 18], [150, 238, 9], [W - 92, 230, 22], [W - 200, 214, 10], [46, 300, 12], [W - 50, 320, 14]);
    spots.forEach(([x, y, z]) => sparkle(ctx, x + (r() - 0.5) * 12, y + (r() - 0.5) * 10, z * (0.85 + r() * 0.3), { line: null, rot: (r() - 0.5) * 0.3 }));
    // progress: a sprig of blossoms, open for the pages so far, pink for this one, buds still to come
    const n = Math.max(1, k.total), step = Math.min(66, (W - 2 * M - 40) / n), x0 = W / 2 - step * (n - 1) / 2, py = 60;
    ctx.strokeStyle = PAPER; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0 - 40, py + 4);
    for (let i = 0; i <= n; i++) ctx.quadraticCurveTo(x0 + (i - 0.5) * step, py + (i % 2 ? -12 : 14), x0 + Math.min(i, n - 1) * step + (i === n ? 40 : 0), py + 4);
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      if (i < k.idx) blossom(ctx, x, py, 17, i * 0.7, { fill: PAPER, line: INK, eyeFill: INK });
      else if (i === k.idx) blossom(ctx, x, py, 24, 0.3, { fill: ROSE, line: PAPER, eyeFill: PAPER, lw: 2.5 });
      else { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(x, py + 3, 6, 8, 0.4, 0, TAU); ctx.fill(); }
    }
    ctx.fillStyle = PAPER; ctx.textAlign = "center"; fitF(ctx, k.head, W - 2 * M, 40, dispI, 22); ctx.fillText(k.head, W / 2, 140);
    // the foot: the address in white on the black, a sparkle either side
    if (!k.opts.clean) { const s = fitF(ctx, "ficwrapped.yansquared.com", W - 2 * M - 120, 40, data6, 28); ctx.fillText("ficwrapped.yansquared.com", W / 2, 1886);
      const tw = ctx.measureText("ficwrapped.yansquared.com").width / 2 + 40; sparkle(ctx, W / 2 - tw, 1873, 16 + s * 0.1, { line: null }); sparkle(ctx, W / 2 + tw, 1873, 16 + s * 0.1, { line: null }); }
    else { ctx.globalAlpha = 0.85; ctx.font = dispI(44); ctx.fillText("FicWrapped", W / 2, 1886); ctx.globalAlpha = 1; }
    ctx.restore();
  }

  // ── the cover: a splash page. The name, the year and "on AO3, wrapped." in a white flash with focus lines all round it,
  // roses breaking in from two corners, bubbles rising, the totals in a narration box ──
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", cx = W / 2, cy = 960, rx = 452, ry = 292;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 250, W, FOOT - 250); ctx.clip();
    focus(ctx, cx, cy, rx, ry, 230, "cover", { jag: 0.26, w: 0.8 });
    ctx.restore();
    spray(ctx, 150, 640, [[-40, -10, 104, 4, false, 2], [86, 40, 70, 3, true, 1], [-10, 112, 48, 1, false, 0]], { leafA: 2.2 });
    spray(ctx, 935, 1270, [[0, 0, 112, 4, false, 2], [-120, 46, 64, 3, false, 1], [-40, -104, 44, 1, true, 0]], { leafA: -0.6 });
    [[96, 1420, 34], [150, 1330, 18], [70, 1270, 12], [190, 1440, 10], [118, 1190, 24]].forEach(([x, y, s]) => bubble(ctx, x, y, s));
    [[870, 560, 30], [960, 700, 16], [210, 860, 14]].forEach(([x, y, s]) => sparkle(ctx, x, y, s));
    const nm = o.user ? `${o.user}'s` : "Your";
    fitF(ctx, nm, 2 * rx - 210, 84, dispI, 30); say(ctx, nm, cx, cy - 168, { align: "center", hw: 12 });
    const yr = st.year === "all" ? "Ever" : String(st.year);
    fitF(ctx, yr, 2 * rx - 160, 240, num, 120); say(ctx, yr, cx, cy + 74, { align: "center", hw: 14 });
    ctx.font = narr(56); say(ctx, writer ? "on AO3, written." : "on AO3, wrapped.", cx, cy + 168, { align: "center", hw: 12 });
    sparkle(ctx, cx + 300, cy - 92, 46, { fill: ROSE }); sparkle(ctx, cx + 352, cy - 30, 18);
    [[300, 1330, 16, 0.4, 1], [520, 1300, 12, -0.6, 0], [700, 1350, 14, 1.2, 1], [400, 1380, 10, 2.2, 0]].forEach(([x, y, s, a, p]) => petal(ctx, x, y, s, a, { fill: p ? ROSE : PAPER }));
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.`
      : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.font = narr(48); const ls = K.lines(ctx, line, W - 2 * M - 100, 3), bh = 70 + ls.length * 60, by = 1420;
    nbox(ctx, M, by, W - 2 * M, bh);
    ls.forEach((l, i) => say(ctx, l, W / 2, by + 78 + i * 60, { align: "center", halo: false }));
    blossom(ctx, M + 6, by + 4, 26, 0.4, { fill: ROSE }); blossom(ctx, W - M - 8, by + bh - 6, 20, 1.1);
    return C.paper;
  }

  // ── the numbers: the big one in an urchin flash with roses, the rest in narration boxes stepping down the page ──
  function cascade(ctx, rows, y0, step, seed) {
    const bw = 640, bh = Math.min(150, step - 8);
    rows.forEach(([a, b], i) => {
      const x = i % 2 ? W - 50 - bw : 50, y = y0 + i * step;
      nbox(ctx, x, y, bw, bh);
      bigNum(ctx, a, x + 34, y + 84, 80, bw - 68, { halo: false, min: 40 });
      ctx.font = narr(36); say(ctx, K.lines(ctx, b, bw - 68, 1)[0] || "", x + 36, y + 128, { halo: false });
      // something in the gap beside each box
      const gx = i % 2 ? 50 + (W - 100 - bw) / 2 - 10 : W - 50 - (W - 100 - bw) / 2 + 10, gy = y + bh / 2;
      if (i % 4 === 0) spray(ctx, gx + 20, gy - 4, [[0, 0, 62, 4, false, 2], [-70, 50, 36, 1, false, 0]], { leafA: 2.4 });
      else if (i % 4 === 1) [[0, -20, 30], [-70, 30, 16], [60, 46, 20], [-20, 70, 10]].forEach(([dx, dy, s]) => bubble(ctx, gx + dx, gy + dy, s));
      else if (i % 4 === 2) { sparkle(ctx, gx - 30, gy - 10, 42, { fill: ROSE }); sparkle(ctx, gx + 50, gy + 40, 20); sparkle(ctx, gx + 40, gy - 50, 12); }
      else [[0, 0, 26, 0.4, 1], [-80, 34, 18, 1.4, 0], [70, -40, 16, 2.6, 0]].forEach(([dx, dy, s, a, p]) => blossom(ctx, gx + dx, gy + dy, s, a, { fill: p ? ROSE : PAPER }));
    });
  }
  // the big count in a panel of fine focus lines, roses breaking out of two corners; the rest in boxes stepping down
  function tally(ctx, k, lead, big, unit, rows, foot) {
    const px = 50, py = 300, pw = W - 100, ph = 640, cx = W / 2, cy = py + ph / 2 + 6;
    pane(ctx, px, py, pw, ph, () => { tone(ctx, px, py, pw, 150, 0.32, 0, { ease: u => Math.sqrt(u) }); focus(ctx, cx, cy, 360, 190, 280, k.id, { out: 2.0, jag: 0.2 }); });
    bigNum(ctx, big, cx, cy + 70, 300, 760, { align: "center", hw: 14 });
    ctx.font = narr(56); say(ctx, unit, cx, cy + 160, { align: "center", hw: 12, maxW: 720 });
    ctx.save(); ctx.translate(612, py + 116); ctx.rotate(-0.14); ctx.font = dispI(64); say(ctx, "ba-dum", 0, 0, { col: ROSE_T, hw: 12 }); ctx.restore();
    sparkle(ctx, 190, py + 170, 30); sparkle(ctx, 236, py + 228, 12); sparkle(ctx, 880, py + ph - 110, 22);
    spray(ctx, W - 92, py + 26, [[0, 0, 72, 4, true, 2], [-96, -10, 40, 1, false, 0]], { leafA: 2.6 });
    spray(ctx, 96, py + ph - 34, [[0, 0, 76, 4, false, 2], [96, 18, 44, 3, false, 0]], { leafA: 3.3 });
    captionBox(ctx, lead, M - 40, py - 58, 48);
    cascade(ctx, rows, 1022, 152, k.id);
    note(ctx, foot, 1680);
    return C.paper;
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

  // ── the months: twelve panels stepping down either side of a rose vine, each toned as dark as its count, with a sparkle as big ──
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    const hy = heading(ctx, st.year === "all" ? "Your months on AO3" : "Your reading year", 330, k, true);
    narration(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, M, hy + 6, W - 2 * M, 40, { halo: true });
    const max = Math.max(1, ...ms), X0 = 46, X1 = W - 46, gut = 70, pw = (X1 - X0 - gut) / 2, top = 532, bot = 1634, G = 18;
    const ph = (bot - top - 5.5 * G) / 6.5, step = (ph + G) / 2, vx = W / 2, r = K.rng("vine");
    // the vine down the middle, a leaf at every other turn
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(vx, top - 30);
    for (let i = 0; i <= 12; i++) ctx.quadraticCurveTo(vx + (i % 2 ? 22 : -22), top + (i - 0.5) * step + ph / 2, vx, top + i * step + ph / 2);
    ctx.stroke(); ctx.restore();
    for (let i = 0; i < 12; i++) leaf(ctx, vx + (i % 2 ? 4 : -4), top + i * step + ph / 2 + step / 2, 34, i % 2 ? -0.5 : Math.PI + 0.5);
    ms.forEach((n, i) => {
      const left = i % 2 === 0, x = left ? X0 : X1 - pw, y = top + i * step, f = n / max, busy = i === b && n > 0, t = 0.1 + 0.52 * f;
      pane(ctx, x, y, pw, ph, () => { if (n) tone(ctx, x, y, pw, ph, left ? 0 : t, left ? t : 0, { x: true, ease: left ? (u => u * u) : (u => 1 - (1 - u) * (1 - u)) }); }, { lw: busy ? 4.5 : 3 });
      const sx = left ? x + pw - 74 : x + 74, sy = y + ph / 2;
      if (n) sparkle(ctx, sx, sy, 18 + 46 * Math.sqrt(f), { fill: busy ? ROSE : PAPER, line: INK });
      else bubble(ctx, sx, sy, 16);
      const tx = left ? x + 26 : x + pw - 26, al = left ? "left" : "right";
      ctx.font = dispI(44); say(ctx, K.MONTHS_LONG[i], tx, y + 54, { align: al, hw: 10 });
      const cnt = K.fmt(n), unit = n === 1 ? "fic" : "fics"; ctx.font = data(28, 600); const uw = ctx.measureText(unit).width;
      fitF(ctx, cnt, pw - 210, 80, num, 40); const nw = ctx.measureText(cnt).width;
      if (left) { say(ctx, cnt, tx, y + ph - 22, { hw: 10 }); ctx.font = data(28, 600); say(ctx, unit, tx + nw + 12, y + ph - 24, { hw: 8 }); }
      else { say(ctx, cnt, tx - uw - 12, y + ph - 22, { align: "right", hw: 10 }); ctx.font = data(28, 600); say(ctx, unit, tx, y + ph - 24, { align: "right", hw: 8 }); }
      // the month's blossom on the vine
      if (busy) blossom(ctx, vx, y + ph / 2, 30, 0.3, { fill: ROSE }); else blossom(ctx, vx, y + ph / 2, n ? 17 : 11, i * 0.8 + r(), { fill: PAPER });
    });
    note(ctx, NOTE_MONTHS(st), 1680);
    return C.paper;
  }

  // ── the ratings: a manga page of five panels with a rose in each, a closed bud for none and a full bloom for the
  // most. The rating read most gets the big panel across the top, the other four share the row below in their usual order ──
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k, false);
    const rs = st.ratings.slice(0, 5), max = Math.max(1, ...rs.map(r => r.n)), big = rs.reduce((a, x, i) => x.n > rs[a].n ? i : a, 0);
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    const top = Math.max(hy + 44, 500), bot = cats ? 1500 : 1680, G = 22, X0 = 50, X1 = W - 50;
    const bigH = Math.round((bot - top - 2 * G) * 0.4), smH = (bot - top - bigH - 2 * G) / 2, smW = (X1 - X0 - G) / 2;
    const pct = x => `${base ? Math.round(x.n / base * 100) : 0}%`, stage = x => x.n ? 1 + Math.round(3 * x.n / max) : 0;
    const bloom = (x, i, cx, cy, sz) => { const g = stage(x), pink = i === big && x.n > 0;
      if (g <= 1) rose(ctx, cx, cy - sz * 0.3, sz * 0.62, { stage: g, tilt: -0.25 + i * 0.12, fill: pink ? ROSE : PAPER });
      else { leaf(ctx, cx, cy, sz * 0.9, 2.5 + i); rose(ctx, cx, cy, sz * (0.55 + 0.15 * g), { stage: g, rot: i * 1.3, fill: pink ? ROSE : PAPER }); } };
    // the big panel
    const b = rs[big];
    pane(ctx, X0, top, X1 - X0, bigH, () => { if (b.n) tone(ctx, X0, top, X1 - X0, bigH, 0, 0.18 + 0.2 * b.n / max, { x: true, ease: u => u * u }); });
    bloom(b, big, X0 + 190, top + bigH / 2 + 6, 124);
    ctx.font = dispI(72); say(ctx, K.RSHORT[b.name] || b.name, X0 + 380, top + 104, { halo: false, maxW: X1 - X0 - 420 });
    ctx.font = data(28, 600); say(ctx, plural(b.n, unit), X0 + 384, top + 152, { halo: false });
    fitF(ctx, pct(b), X1 - X0 - 440, 200, num, 80); say(ctx, pct(b), X1 - 40, top + bigH - 44, { align: "right", hw: 14 });
    sparkle(ctx, X0 + 330, top + 60, 24, { fill: b.n ? ROSE : PAPER }); sparkle(ctx, X0 + 300, top + bigH - 70, 12);
    // the four small panels
    let j = 0;
    rs.forEach((x, i) => {
      if (i === big) return;
      const px = X0 + (j % 2) * (smW + G), py = top + bigH + G + (j >> 1) * (smH + G); j++;
      pane(ctx, px, py, smW, smH, () => { if (x.n) tone(ctx, px, py, smW, smH, 0, 0.14 + 0.24 * x.n / max, { x: true, ease: u => u * u }); });
      bloom(x, i, px + 104, py + smH / 2 + 12, 88);
      ctx.font = dispI(48); say(ctx, K.RSHORT[x.name] || x.name, px + 196, py + 68, { halo: false, maxW: smW - 220 });
      ctx.font = data(28, 600); say(ctx, plural(x.n, unit), px + 198, py + 110, { halo: false });
      fitF(ctx, pct(x), smW - 230, 104, num, 48); say(ctx, pct(x), px + smW - 30, py + smH - 36, { align: "right", hw: 12 });
    });
    if (cats) {
      const by = 1528, bh = 132; nbox(ctx, 50, by, W - 100, bh);
      ctx.font = dispI(40); say(ctx, "Categories", 84, by + 50, { halo: false });
      ctx.font = data(32, 600); K.lines(ctx, cats, W - 168, 2).slice(0, 1).forEach((l, i) => say(ctx, l, 84, by + 100 + i * 42, { halo: false }));
    }
    return C.paper;
  }

  // ── ranked lists: thin-bordered caption boxes down the page, staggered; a blossom with the place, the name, and a
  // shooting star as long as the count's share of the top one, the count at its end. A short list is drawn bigger. ──
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n); if (!items.length) return y;
    const max = Math.max(1, items[0].n), bottom = o.bottom || 1700, X0 = 52, BW = W - 2 * X0 - 44, pad = 62;
    const base = o.size * 1.04, tw = BW - pad - 40, lab = items.map(it => o.label(it));
    let ns = snap(base * (items.length <= 2 ? 1.7 : items.length === 3 ? 1.55 : items.length === 4 ? 1.4 : 1.26)), L;
    for (;;) {
      const sc = ns / base, lh = Math.round(ns * 1.02), gap = Math.round(26 * sc), bar = Math.round(58 * Math.min(1.25, sc)), cs = sc > 1.2 ? 36 : 32;
      const ws = lab.map(l => wrapsAt(ctx, disp, l, tw, ns)), tot = ws.reduce((a, w) => a + 30 + Math.min(2, w.n) * lh + bar, 0) + gap * (items.length - 1);
      L = { ns, lh, gap, bar, cs, tot };
      const i = LADDER.indexOf(ns);
      if (i <= 0 || ns <= 36 || (y + tot <= bottom && (sc <= 1 || ws.every(w => w.n <= 2 && w.ok)))) break;
      ns = LADDER[i - 1];
    }
    ctx.font = disp(L.ns); L.rows = lab.map(l => { const ls = K.lines(ctx, l, tw, 2); return { ls, h: 30 + ls.length * L.lh + L.bar }; });
    L.tot = L.rows.reduce((a, r) => a + r.h, 0) + L.gap * (items.length - 1);
    // room to spare: open the gaps a little and drop the list toward the middle of what is left
    const spare = bottom - y - L.tot; if (spare > 30 && items.length > 1) { const add = Math.min(36, spare * 0.45 / (items.length - 1)); L.gap += add; L.tot += add * (items.length - 1); }
    if (y + L.tot < bottom - 30) y += Math.min(items.length <= 2 ? 220 : 120, (bottom - y - L.tot) * 0.4);
    items.forEach((it, i) => {
      const { ls, h } = L.rows[i], x = X0 + (i % 2 ? 44 : 0), first = i === 0, f = it.n / max;
      nbox(ctx, x, y, BW, h, { lw: first ? 4 : 3 });
      ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 2, BW - 4, h - 4); ctx.clip(); tone(ctx, x + BW * 0.55, y, BW * 0.45, h, 0, 0.1 + 0.18 * f, { x: true, ease: u => u * u }); ctx.restore();
      const tx = x + pad;
      ctx.font = disp(L.ns); ls.forEach((l, j) => say(ctx, l, tx, y + 18 + L.ns * 0.82 + j * L.lh, { halo: false }));
      const cnt = `${K.fmt(it.n)} ${o.unit}${it.n === 1 ? "" : "s"}`; ctx.font = data(L.cs, 600); const cw = ctx.measureText(cnt).width;
      const by = y + h - L.bar * 0.46, span = BW - pad - cw - 110, len = Math.max(30, span * f);
      ctx.save(); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(tx, by); ctx.lineTo(tx + len, by - 5); ctx.lineTo(tx + len, by + 5); ctx.closePath(); ctx.fill(); ctx.restore();
      sparkle(ctx, tx + len, by, 22, { fill: first ? ROSE : PAPER });
      say(ctx, cnt, tx + len + 34, by + L.cs * 0.36, { hw: 8 });
      blossom(ctx, x + 2, y + 4, 30, i * 0.9, { fill: first ? ROSE : PAPER, eye: 0.48 });
      ctx.save(); ctx.font = data(24, 800); ctx.textAlign = "center"; ctx.fillStyle = INK; ctx.fillText(String(i + 1), x + 2, y + 13); ctx.restore();
      y += h + L.gap;
    });
    return y - L.gap;
  }
  function ranked(ctx, k, title, sub, list, ro, deco) {
    const y = heading(ctx, title, 330, k, false, deco && deco.mw);
    let y2 = y - 20;
    if (sub) { narration(ctx, sub, M, y + 6, (deco && deco.mw) || W - 2 * M, 44, { halo: true }); y2 = y + 40; }
    if (deco) deco.draw();
    const o = Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54 }, ro);
    const end = list.length ? rank(ctx, list, Math.max(y2 + 60, deco && deco.y || 0), INK, null, o, k) : narration(ctx, "Nothing tagged here yet", M, y2 + 200, W - 2 * M, 48, { halo: true });
    // a short list leaves paper at the foot: roses drift up into it
    if (end < 1440) { const fy = Math.min(1600, (end + 1720) / 2); spray(ctx, W - 170, fy, [[0, 0, 84, 4, false, 2], [-110, 46, 50, 3, true, 1], [30, -104, 40, 1, false, 0]], { leafA: 2.8 });
      [[150, fy + 40, 30], [214, fy - 20, 14], [110, fy - 70, 10]].forEach(([x, y, r]) => bubble(ctx, x, y, r)); petal(ctx, W / 2 - 60, fy + 20, 16, 0.6, { fill: ROSE }); petal(ctx, W / 2 + 70, fy - 40, 12, 2.1); }
    return C.paper;
  }
  const yearSub = (st, n, unit, all) => `${plural(n, unit)} ${st.year === "all" ? all : "this year"}`;
  const roseCorner = ctx => ({ mw: 720, draw: () => spray(ctx, 935, 345, [[0, 0, 78, 4, false, 2], [-104, 40, 50, 3, true, 1], [10, 108, 36, 1, false, 0]], { leafA: 2.5 }) });
  const twinCorner = ctx => ({ mw: 640, y: 600, draw: () => twine(ctx, 905, 400, 104) });
  const budCorner = ctx => ({ mw: 730, draw: () => { [[930, 300, 40, 0.3, 1], [1000, 380, 26, 1.2, 0], [880, 400, 22, 2.1, 0]].forEach(([x, y, s, a, p]) => blossom(ctx, x, y, s, a, { fill: p ? ROSE : PAPER }));
    sparkle(ctx, 1010, 268, 22); sparkle(ctx, 840, 330, 12); bubble(ctx, 960, 460, 16); bubble(ctx, 1012, 440, 8); } });
  const fandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you lived", yearSub(st, st.fandoms.length, "fandom", "in all"), st.fandoms, { label: x => x.short }, roseCorner(ctx));
  const ships = (ctx, st, o, k) => ranked(ctx, k, "The ships you sailed", "", st.ships, { size: 50 }, twinCorner(ctx));
  const characters = (ctx, st, o, k) => ranked(ctx, k, "Who you kept coming back to", "", st.chars, {}, budCorner(ctx));
  const wfandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you wrote", yearSub(st, st.fandoms.length, "fandom", "so far"), st.fandoms, { label: x => x.short, unit: "work" }, roseCorner(ctx));
  const wships = (ctx, st, o, k) => ranked(ctx, k, "The ships you wrote", "", st.ships, { size: 50, unit: "work" }, twinCorner(ctx));
  const wchars = (ctx, st, o, k) => ranked(ctx, k, "Who you wrote about", "", st.chars, { unit: "work" }, budCorner(ctx));

  // ── the tags: thoughts floating free, in an italic serif as big as how often each came up, sparkles between ──
  function tags(ctx, st, o, k) {
    const hy = heading(ctx, "Your tags, wrangled", 330, k, true);
    narration(ctx, st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, hy + 6, W - 2 * M, 44, { halo: true });
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), maxW = W - 2 * M, gap = 64;
    const pieces = list.map((t, i) => {
      const f = t.n / max; let lb = t.name, s = fitF(ctx, lb, maxW, i === 0 || f > 0.8 ? 92 : f > 0.55 ? 76 : f > 0.35 ? 64 : 56, dispI, 34); // four sizes
      if (ctx.measureText(lb).width > maxW) { while (lb.length > 1 && ctx.measureText(lb + "…").width > maxW) lb = lb.slice(0, -1); lb = lb.trimEnd() + "…"; }
      return { s, lb, w: ctx.measureText(lb).width, i };
    });
    const rows = []; let cur = [], cw = 0;
    pieces.forEach(p => { if (cur.length && cw + gap + p.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + p.w; cur.push(p); });
    if (cur.length) rows.push(cur);
    const top = hy + 110, lim = 1700, fit = []; let tot = 0;
    for (const row of rows) { const rh = Math.max(...row.map(p => p.s)) * 1.3; if (top + tot + rh > lim) break; fit.push([row, rh]); tot += rh + 22; }
    let y = top + Math.max(0, (lim - top - tot) * 0.45);
    // the thoughts drift in a soft glow: tone closing in from both sides of the page, fine focus lines at the far edges
    const gy = y - 40, gh = Math.min(tot + 80, 1712 - gy);
    pane(ctx, 50, gy, W - 100, gh, () => { tone(ctx, 50, gy, 250, gh, 0.32, 0, { x: true, ease: u => Math.sqrt(u) }); tone(ctx, W - 300, gy, 250, gh, 0, 0.32, { x: true, ease: u => u * u });
      focus(ctx, W / 2, gy + gh / 2, 520, gh * 0.56, 130, "tags", { jag: 0.14, w: 0.7 }); });
    fit.forEach(([row, rh]) => {
      const used = row.reduce((s, p) => s + p.w, 0) + gap * (row.length - 1); let x = W / 2 - used / 2; const by = y + rh * 0.74;
      row.forEach((p, j) => {
        ctx.font = dispI(p.s); say(ctx, p.lb, x, by, { col: p.i === 0 ? ROSE_T : INK, halo: false });
        if (j < row.length - 1) sparkle(ctx, x + p.w + gap / 2, by - p.s * 0.3, 12 + (p.i % 3) * 3, { fill: p.i % 4 === 1 ? ROSE : PAPER });
        x += p.w + gap;
      });
      y += rh + 22;
    });
    spray(ctx, 110, 1640, [[0, 0, 70, 4, false, 2], [90, 30, 40, 1, true, 0]], { leafA: -0.8 });
    [[960, 1590, 34], [1010, 1660, 14], [900, 1680, 18]].forEach(([x, yy, s]) => bubble(ctx, x, yy, s));
    return C.paper;
  }

  // ── the one you couldn't put down: a black page; the fic in a white narration box, the visits in white with white
  // roses, and a sparkle for every visit ──
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
  // a work in a narration box: its title, then lines under it; returns the box's foot
  function workBox(ctx, title, subs, y, ts, n) {
    const x = 50, w = W - 100; ctx.font = narr(ts); const tl = K.lines(ctx, title, w - 110, n || 3), lh = Math.round(ts * 1.2), ss = subs.filter(s => s && s[0]);
    const h = 58 + tl.length * lh + ss.length * 48 + 18;
    nbox(ctx, x, y, w, h, { lw: 3.5 }); ctx.save(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.strokeRect(x + 10, y + 10, w - 20, h - 20); ctx.restore();
    ctx.font = narr(ts); tl.forEach((l, i) => say(ctx, l, x + 52, y + 36 + ts * 0.9 + i * lh, { halo: false }));
    let yy = y + 36 + ts * 0.9 + (tl.length - 1) * lh + 54;
    ss.forEach(([str, col, f]) => { ctx.font = f || data(32); say(ctx, K.lines(ctx, str, w - 110, 1)[0] || "", x + 52, yy, { col: col || INK, halo: false }); yy += 48; });
    sparkle(ctx, x + w - 4, y + 6, 30, { fill: ROSE }); blossom(ctx, x + 4, y + h - 4, 22, 0.5);
    return y + h;
  }
  function reread(ctx, st, o, k) {
    const w = st.reread, v = Math.max(1, w.v || 1);
    const hy = heading(ctx, "The one you couldn't put down", 330, k, false);
    const fl = (w.f || []).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
    const yb = workBox(ctx, w.t, [[(w.a && w.a.length ? "by " + w.a.join(", ") : "")], [fl, ROSE_T, data(32, 600)], [`${K.fmt(w.w)} words`, INK, data(28)]], hy + 40, 56, 4);
    const cy = Math.max(yb + 170, Math.min(1250, (yb + 1700) / 2 - 40));
    spray(ctx, 140, cy - 50, [[0, 0, 92, 4, false, 2], [70, 90, 48, 3, false, 1]], { leafA: 2.2, dark: true, fill: INK, line: PAPER });
    spray(ctx, 960, cy + 40, [[0, 0, 66, 4, true, 1], [-20, -96, 38, 1, false, 0]], { leafA: -0.8, dark: true, fill: INK, line: PAPER });
    bigNum(ctx, `${K.fmt(w.v)}×`, W / 2, cy + 80, 240, 560, { align: "center", col: PAPER, halo: false });
    sparkle(ctx, W / 2 + 220, cy - 100, 40, { fill: ROSE, line: null }); sparkle(ctx, W / 2 - 250, cy - 60, 22, { line: null });
    ctx.font = narr(48); say(ctx, w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", W / 2, cy + 170, { align: "center", col: PAPER, halo: false, maxW: W - 2 * M });
    const n = Math.min(40, v), sy = Math.min(cy + 280, 1600), sp = Math.min(46, (W - 2 * M) / Math.max(1, n)), x0 = W / 2 - sp * (n - 1) / 2;
    for (let i = 0; i < n; i++) sparkle(ctx, x0 + i * sp, sy + Math.sin(i * 0.9) * 8, Math.min(16, sp * 0.4) * (i === n - 1 ? 1.5 : 1), { fill: i === n - 1 ? ROSE : PAPER, line: null });
    ctx.font = narr(32); say(ctx, v > 40 ? "a sparkle for every visit (the first forty)" : v > 1 ? "a sparkle for every visit" : "one visit, one sparkle", W / 2, sy + 66, { align: "center", col: PAPER, halo: false });
    // petals falling past the foot of the page, white line bubbles rising
    [[150, 1700, 16, 0.5, 0], [300, 1745, 12, 2.0, 1], [860, 1690, 14, 1.2, 0], [960, 1752, 10, 2.8, 0]].forEach(([x, y, s, a, p]) => petal(ctx, x, y, s, a, { fill: p ? ROSE : INK, line: PAPER }));
    [[70, 1640, 22], [110, 1580, 10], [1010, 1600, 16]].forEach(([x, y, s]) => bubble(ctx, x, y, s, { fill: null, line: PAPER }));
    return C.ink;
  }

  // ── the long haul: the word count racing across a panel of speed lines, the fic under it, the works in progress in a box ──
  function longhaul(ctx, st, o, k) {
    const w = st.longest;
    const hy = heading(ctx, "The long haul", 330, k, true);
    narration(ctx, st.year === "all" ? "Your longest fic" : "Your longest fic this year", M, hy + 6, W - 2 * M, 44, { halo: true });
    // the count races across a panel of speed lines streaming in from the right
    const py = hy + 70, ph = 392;
    pane(ctx, 50, py, W - 100, ph, () => { tone(ctx, 50, py, W - 100, ph, 0, 0.26, { x: true, ease: u => u * u }); speed(ctx, 50, py, W - 100, ph, "long", { n: 60 }); });
    bigNum(ctx, K.fmt(w.w), W / 2, py + ph / 2 + 30, 220, W - 240, { align: "center", hw: 16 });
    ctx.font = narr(48); say(ctx, w.w === 1 ? "word" : "words", W / 2, py + ph / 2 + 128, { align: "center", hw: 14 });
    sparkle(ctx, W - 120, py + 46, 36, { fill: ROSE }); sparkle(ctx, W - 172, py + 96, 14);
    const yb = workBox(ctx, w.t, [[w.a && w.a.length ? "by " + w.a.join(", ") : ""]], py + ph + 56, 56, 3);
    const dy = Math.max(yb + 64, 1250), dh = Math.min(390, 1700 - dy);
    pane(ctx, 50, dy, W - 100, dh, () => tone(ctx, 50, dy, W - 100, dh, 0.26, 0, { ease: u => Math.sqrt(u) }));
    leaf(ctx, 70, dy + 10, 76, 2.7); rose(ctx, 70, dy + 10, 62, { rot: 0.7 }); rose(ctx, W - 76, dy + dh - 8, 34, { stage: 1, tilt: 0.5 });
    const pc = `${Math.round(st.wipShare * 100)}%`; bigNum(ctx, pc, 140, dy + dh * 0.5 + 42, 130, 310, { hw: 14 });
    ctx.font = data(40, 600); const ty = sayLines(ctx, K.lines(ctx, "of your fics were still works in progress. Brave.", W - 100 - 480, 3), 480, dy + dh * 0.5 - 46, 50, { hw: 8 });
    ctx.font = data(28); sayLines(ctx, K.lines(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, W - 100 - 480, 2), 480, ty + 10, 40, { hw: 8 });
    return C.paper;
  }

  // ── the reader type: a splash page; the name crowned with a wreath of roses, focus lines to the edges, narration boxes ──
  function wreath(ctx, cx, cy, rx, ry, seed) {
    const r = K.rng("wreath" + seed), n = 12;
    // the vine: two thin stems wound round the ring
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath();
    [0, 1].forEach(j => { for (let i = 0; i <= 144; i++) { const a = i / 144 * TAU, q = 1 + Math.sin(a * 9 + j * Math.PI) * 0.03, x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } });
    ctx.stroke(); ctx.restore();
    for (let i = 0; i < 2 * n; i++) { const a = (i + 0.5) / (2 * n) * TAU - Math.PI / 2; leaf(ctx, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 46 + r() * 18, a + (i % 2 ? 1.75 : -1.75) + (r() - 0.5) * 0.6); }
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU - Math.PI / 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, big = i % 2 === 0;
      if (i % 3 === 2) rose(ctx, x, y - 12, 38, { stage: 1, tilt: a + Math.PI / 2 });
      else rose(ctx, x, y, i === 0 ? 74 : big ? 60 : 46, { stage: big ? 4 : 3, rot: r() * TAU, fill: i === 0 ? ROSE : PAPER });
    }
  }
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), cx = W / 2, cy = 880, rx = 360, ry = 310;
    ctx.save(); clipPage(ctx); focus(ctx, cx, cy, rx + 80, ry + 80, 250, "type", { jag: 0.2, w: 0.9 }); ctx.restore();
    ctx.save(); ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 40, ry + 40, 0, 0, TAU); ctx.fill(); ctx.restore();
    wreath(ctx, cx, cy, rx, ry, st.kind);
    captionBox(ctx, st.kind === "writer" ? "Your writer type" : "Your reader type", M - 40, 226, 48);
    const f = fitLines(ctx, name, 2 * rx - 150, 3, 130, dispI, 56), lh = Math.round(f.s * 0.96);
    const block = 70 + f.ls.length * lh; let y = cy - block / 2 + 50;
    ctx.font = narr(56); say(ctx, "The", cx, y, { align: "center", halo: false }); y += 20 + f.s * 0.8;
    ctx.font = dispI(f.s); f.ls.forEach((l, i) => say(ctx, l, cx, y + i * lh, { align: "center", halo: false }));
    sparkle(ctx, cx + rx - 40, cy - ry + 70, 34, { fill: ROSE }); sparkle(ctx, cx - rx + 60, cy + ry - 60, 22);
    ctx.font = narr(44); const tl = K.lines(ctx, t.line, W - 2 * M - 80, 4), bh = 56 + tl.length * 58, by = cy + ry + 110;
    nbox(ctx, M - 30, by, W - 2 * M + 60, bh); tl.forEach((l, i) => say(ctx, l, W / 2, by + 70 + i * 58, { align: "center", halo: false }));
    if (t.traits.length) {
      ctx.font = data(32, 600); const tr = K.lines(ctx, "With a side of: " + t.traits.join(", "), W - 2 * M - 40, 2), th = 40 + tr.length * 46, ty = Math.min(by + bh + 30, 1712 - th);
      nbox(ctx, W - 50 - Math.min(W - 100, Math.max(...tr.map(l => ctx.measureText(l).width)) + 64), ty, Math.min(W - 100, Math.max(...tr.map(l => ctx.measureText(l).width)) + 64), th);
      tr.forEach((l, i) => say(ctx, l, W - 82, ty + 50 + i * 46, { align: "right", halo: false }));
    }
    return C.paper;
  }

  // ── the summary: a profile page in a double-ruled panel, roses at two corners, the totals in four small boxes ──
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all", x = 56, y = 222, w = W - 112, h = 1430;
    nbox(ctx, x, y, w, h, { lw: 4 }); ctx.save(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.strokeRect(x + 12, y + 12, w - 24, h - 24); ctx.restore();
    tone(ctx, x + 14, y + 14, w - 28, 150, 0.3, 0, { ease: u => Math.sqrt(u) });
    ctx.font = dispI(64); say(ctx, writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), W / 2, y + 118, { align: "center", hw: 12, maxW: w - 160 });
    let yy = y + 230; const L = x + 60, R = x + w - 60, kw = 270, lim = y + 860;
    const row = (key, v) => {
      if (!v || yy > lim) return; ctx.font = dispI(40); say(ctx, key, L, yy, { halo: false });
      ctx.font = data(32); const ls = K.lines(ctx, v, R - L - kw, Math.min(3, 1 + Math.floor((lim - yy) / 42))); ls.forEach((l, i) => say(ctx, l, L + kw, yy + i * 42, { halo: false }));
      yy += Math.max(1, ls.length) * 42 + 26;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating", topR && topR.n ? topR.name : "");
    row("Fandoms", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional tags", st.tags.slice(0, 6).map(s => s.name).join(", "));
    const dv = y + 935;
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L, dv); ctx.lineTo(W / 2 - 50, dv); ctx.moveTo(W / 2 + 50, dv); ctx.lineTo(R, dv); ctx.stroke(); ctx.restore();
    blossom(ctx, W / 2, dv, 26, 0.3, { fill: ROSE });
    const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`;
    fitF(ctx, nm, w - 140, 96, dispI, 30); say(ctx, nm, W / 2, dv + 116, { align: "center", halo: false });
    ctx.font = narr(36); say(ctx, (writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), W / 2, dv + 178, { align: "center", halo: false, maxW: w - 120 });
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    const bw = (w - 120 - 3 * 18) / 4;
    stats.forEach(([a, b], i) => {
      const bx = x + 60 + i * (bw + 18), by = dv + 236;
      pane(ctx, bx, by, bw, 196, () => tone(ctx, bx, by, bw, 196, 0, 0.22, { ease: u => u * u }));
      ctx.font = dispI(32); say(ctx, a, bx + bw / 2, by + 54, { align: "center", hw: 8, maxW: bw - 20 });
      fitF(ctx, b, bw - 24, 56, num, 24); say(ctx, b, bx + bw / 2, by + 144, { align: "center", hw: 10 });
    });
    leaf(ctx, x + 30, y + 30, 84, 0.9); rose(ctx, x + 30, y + 30, 70, { rot: 1.1, fill: ROSE }); rose(ctx, x + 96, y + 14, 40, { stage: 3, rot: 2.2 });
    leaf(ctx, x + w - 30, y + h - 30, 88, -2.3); rose(ctx, x + w - 30, y + h - 30, 76, { rot: 2.6 }); rose(ctx, x + w - 104, y + h + 2, 38, { stage: 1, tilt: 0.6 });
    return C.paper;
  }

  // ── writer cards ──
  // a panel of fine focus lines round a big number, its unit under it, roses breaking out of two corners
  function flashPanel(ctx, py, ph, big, unit, size, seed) {
    const cx = W / 2, cy = py + ph / 2 + 4;
    pane(ctx, 50, py, W - 100, ph, () => { tone(ctx, 50, py, W - 100, 130, 0.3, 0, { ease: u => Math.sqrt(u) }); focus(ctx, cx, cy, 350, Math.min(180, ph * 0.3), 260, seed, { out: 2.0, jag: 0.2 }); });
    bigNum(ctx, big, cx, cy + size * 0.24, size, 760, { align: "center", hw: 14 });
    ctx.font = narr(56); say(ctx, unit, cx, cy + size * 0.24 + 86, { align: "center", hw: 12, maxW: 720 });
    spray(ctx, W - 92, py + 24, [[0, 0, 68, 4, true, 2], [-92, -8, 38, 1, false, 0]], { leafA: 2.6 });
    spray(ctx, 96, py + ph - 30, [[0, 0, 64, 4, false, 2], [88, 16, 38, 3, false, 0]], { leafA: 3.3 });
    sparkle(ctx, 200, py + 120, 26); sparkle(ctx, 880, py + ph - 90, 20);
  }
  function wreach(ctx, st, o, k) {
    const hy = heading(ctx, "Your readers showed up", 330, k, false);
    const rows = [[K.fmt(st.kudos), "kudos"], [K.fmt(st.comments), st.comments === 1 ? "comment thread" : "comment threads"], [K.fmt(st.bookmarks), st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([K.fmt(st.subs), st.subs === 1 ? "subscription" : "subscriptions"]);
    const py = hy + 34, ph = rows.length > 3 ? 450 : 520;
    flashPanel(ctx, py, ph, K.fmt(st.hits), st.hits === 1 ? "hit" : "hits", 220, "wreach");
    const y0 = py + ph + 40, end = st.userSubs ? 1590 : 1650, step = Math.min(160, Math.floor((end - y0) / rows.length));
    cascade(ctx, rows, y0, step, "wreach");
    if (st.userSubs) narration(ctx, `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, W / 2, y0 + rows.length * step + 34, W - 2 * M, 40, { align: "center", halo: false, n: 1 });
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, 1680);
    return C.paper;
  }
  function workPage(ctx, st, k, head, w, big, unit, line, foot) {
    const hy = heading(ctx, head, 330, k, false);
    const yb = workBox(ctx, w.t, [[fandomLine(w), ROSE_T, data(32, 600)]], hy + 40, 56, 3);
    const py = yb + 56, ph = Math.max(460, Math.min(720, 1470 - py));
    flashPanel(ctx, py, ph, big, unit, 220, k.id);
    narration(ctx, line, W / 2, Math.min(py + ph + 78, 1620), W - 2 * M, 40, { align: "center", halo: false, n: 2 });
    note(ctx, foot, 1680);
    return C.paper;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    return workPage(ctx, st, k, "Your most-read work", w, K.fmt(w.h), w.h === 1 ? "hit" : "hits", `${K.fmt(w.k)} kudos · ${plural(w.cm, "comment thread")} · ${plural(w.b, "bookmark")}`,
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`);
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rate = Math.round(w.k / w.h * 1000) / 10;
    return workPage(ctx, st, k, "The one they loved most", w, String(rate), "kudos per 100 hits", `Across all the works on these cards, it was ${st.kph}.`, "Works with fewer than 100 hits are left out.");
  }

  F.addStyle("shoujo", {
    label: "Shoujo Manga",
    files: [["Instrument Serif", "instrument-serif-latin-400-normal.woff2", { weight: "400" }], ["Instrument Serif", "instrument-serif-latin-400-italic.woff2", { weight: "400", style: "italic" }],
      ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }]],
    // every page is white paper and black ink (ink and violet are black pages); the light slots are all paper white
    c: { ink: INK, violet: "#2a2530", paper: PAPER, sun: "#fffdfd", coral: "#fffcfd", mint: "#fdfdff", lilac: "#fcfbfd", hot: ROSE_T },
    font(size, weight, role, italic) {
      if (role === "serif") return narr(size * 0.95);
      if (weight >= 800) return num(size * 0.96);
      if (weight >= 600) return data(size * 0.94, 600);
      return data(size * 0.94);
    },
    heading,
    frame,
    mark() {},
    panel(ctx, x, y, w, h) { nbox(ctx, x, y, w, h); },
    rank,
    cards: { cover, wcover: cover, numbers, wwords, fandoms, ships, characters, wfandoms, wships, wchars, tags, ratings, reread, longhaul, months, type, summary, wsummary: summary, wreach, wtop, wloved }
  });
})();
