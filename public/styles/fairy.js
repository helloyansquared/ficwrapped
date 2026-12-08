/* Fairy Garden: every card is a corner of a tiny enchanted woodland at dusk. Moss and fern greens rising into dusk teal,
   red toadstools with white spots and a few glowing golden ones, curling fern fronds, an old tree with a tiny arched fairy
   door in its root, fireflies, strings of warm fairy lights and dewdrops; the words sit in cream on little wooden signs and
   flat mossy stones. The progress is a string of fairy lights across the top, lit up to this card. The year is painted on
   a giant toadstool; the numbers stand on a signpost; fandoms are toadstools as tall as their counts; ships are two
   mushrooms sharing a ring of lights; characters are stepping stones with lanterns; tags are fireflies; the months are a
   fairy ring of twelve toadstools; the ratings are five kinds of mushroom; the reader type hangs above the fairy door.
   Generic woodland folklore, drawn here with paths: no characters, brands or products. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const root = typeof self !== "undefined" ? self : window;
  const SERIF = "Fraunces, Literata, Georgia, serif", BODY = "Literata, Georgia, serif", SANS = "'Bricolage Grotesque', system-ui, sans-serif";
  const fr = (s, w) => `${w || 700} ${Math.round(s)}px ${SERIF}`;
  const fr6 = s => fr(s, 600);
  const itl = s => `italic 400 ${Math.round(s)}px ${BODY}`;
  const lit = s => `400 ${Math.round(s)}px ${BODY}`;
  const br = (s, w) => `${w || 600} ${Math.round(s)}px ${SANS}`;
  // cards.js draws any string with letters outside its LATIN set in the system font, one fillText at a time.
  // A wrapped name or title that has such letters is set wholly in that same system font here, so its
  // lines don't switch typeface halfway (same test and same stack as cards.js)
  const LATIN = /^[\u0000-\u00ff\u0131\u0152\u0153\u02bb\u02bc\u02c6\u02da\u02dc\u0304\u0308\u2000-\u206f\u20ac\u2122\u2190-\u22ff\ufeff]*$/;
  const SYS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif';
  const sysOf = mk => z => { const f = mk(z), m = /^(.*?)(\d+(?:\.\d+)?px)\s/.exec(f); return m ? `${m[1]}${m[2]} ${SYS}` : f; };
  const one = (str, mk) => LATIN.test(String(str)) ? mk : sysOf(mk);

  const CREAM = "#f7efd8", INK = "#2b1d12", GLOW = "#ffd56a", SOFT = "#dbe9c6";
  const RED = "#c73b2d", REDD = "#84241a", REDL = "#e86a52";
  const GOLD = "#eaae3e", GOLDD = "#a5661a", GOLDL = "#fcdc8c";
  const STEM = "#ebdfc0", STEML = "#f8f1de", STEMD = "#ad9872", GILL = "#d9c59c";
  const WOOD = "#6e4a2e", WOODD = "#4a311c", WOODL = "#8d6140";
  const MOSS = "#3c6a33", MOSSD = "#244423", MOSSL = "#78a64c";
  const STONE = "#4e5d57", STONED = "#333e3a", STONEL = "#6f7c75";
  const BARK = "#3b2a1b", BARKD = "#241a10", TWINE = "#d4b278", IRON = "#26211c";
  const GROUND = 1744, TAU = Math.PI * 2;
  const RED_P = [REDL, RED, REDD, "#fdf6e6"], GOLD_P = [GOLDL, GOLD, GOLDD, "#fff5d6"];
  const SHADE = "rgba(50,8,4,0.58)", SHADE_W = "rgba(30,12,2,0.6)", SHADE_G = "rgba(255,238,196,0.55)";

  const plural = (n, a, b) => `${K.fmt(n)} ${n === 1 ? a : (b || a + "s")}`;
  const ell = (ctx, x, y, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot || 0, 0, TAU); };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const shortF = f => (root.FW && root.FW.shortFandom ? root.FW.shortFandom(f) : f);
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
  const bez = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  // text with a soft dark copy just under it, so it reads on a cap or on wood
  function lift(ctx, str, x, y, col, d, sh) { ctx.fillStyle = sh || SHADE; ctx.fillText(str, x + d * 0.5, y + d); ctx.fillStyle = col; ctx.fillText(str, x, y); }

  // ── light: two small sprites and a moss tile, each made once and reused ──
  let FLY = null, HAZE = null, MOSST = null;
  function fly() {
    if (FLY) return FLY;
    FLY = document.createElement("canvas"); FLY.width = FLY.height = 96;
    const g = FLY.getContext("2d"), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, "rgba(255,252,230,1)"); gr.addColorStop(0.07, "rgba(255,242,176,1)"); gr.addColorStop(0.2, "rgba(255,216,108,0.55)");
    gr.addColorStop(0.48, "rgba(255,198,82,0.15)"); gr.addColorStop(1, "rgba(255,186,70,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96); return FLY;
  }
  function haze() {
    if (HAZE) return HAZE;
    HAZE = document.createElement("canvas"); HAZE.width = HAZE.height = 64;
    const g = HAZE.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,214,122,0.62)"); gr.addColorStop(0.42, "rgba(255,200,104,0.25)"); gr.addColorStop(1, "rgba(255,190,96,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return HAZE;
  }
  function mossTile() {
    if (MOSST) return MOSST;
    const S = 128; MOSST = document.createElement("canvas"); MOSST.width = MOSST.height = S;
    const g = MOSST.getContext("2d"), r = K.rng("fairy-moss");
    for (let i = 0; i < 300; i++) {
      const x = r() * S, y = r() * S, rad = 1.2 + r() * 3, c = r();
      g.fillStyle = c < 0.45 ? "rgba(150,200,96,0.34)" : c < 0.82 ? "rgba(8,26,10,0.34)" : "rgba(214,232,150,0.3)";
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = x + ox, Y = y + oy; if (X < -5 || X > S + 5 || Y < -5 || Y > S + 5) continue; g.beginPath(); g.arc(X, Y, rad, 0, TAU); g.fill(); }
    }
    return MOSST;
  }
  const firefly = (ctx, x, y, r, a) => { const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (a == null ? 1 : a); ctx.drawImage(fly(), x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = ga; };
  const glowAt = (ctx, x, y, rx, ry, a) => { const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (a == null ? 1 : a); ctx.drawImage(haze(), x - rx, y - ry, 2 * rx, 2 * ry); ctx.globalAlpha = ga; };
  const mossFill = (ctx, x, y, w, h, a) => { ctx.save(); ctx.globalAlpha = a == null ? 0.75 : a; ctx.fillStyle = ctx.createPattern(mossTile(), "repeat"); ctx.fillRect(x, y, w, h); ctx.restore(); };
  const sparkle = (ctx, x, y, s, col) => K.shape(ctx, "sparkle", x, y, s, 0, col || "#fff4c8");

  // ── text ──
  function sz(ctx, str, maxW, size, mk, min) { let s = size; ctx.font = mk(s); while (s > (min || 20) && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = mk(s); } return s; }
  function wraps(ctx, str, maxW) {
    const words = String(str).split(/\s+/); let n = 1, cur = "", ok = true;
    for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // shrink until str wraps into at most n lines with no word cut (or min is reached), then give back the lines
  function fitLines(ctx, str, maxW, n, size, mk, min) {
    let s = size; ctx.font = mk(s);
    for (;;) { const r = wraps(ctx, str, maxW); if ((r.n <= n && r.ok) || s <= min) break; s -= 2; ctx.font = mk(s); }
    return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  // the same, and the block must also be no taller than maxH
  function fitBlock(ctx, str, maxW, maxLines, maxH, size, mk, min, lhK) {
    let s = size; mk = one(str, mk);
    for (;;) { ctx.font = mk(s); const r = wraps(ctx, str, maxW); if ((r.n <= maxLines && r.ok && r.n * s * lhK <= maxH) || s <= min) break; s -= 2; }
    ctx.font = mk(s); return { s, ls: K.lines(ctx, str, maxW, maxLines), lh: s * lhK, f: mk(s) };
  }
  // letter-spaced capitals, one character at a time (ctx.letterSpacing isn't on every phone)
  function spaced(ctx, str, x, y, gap, align) {
    const ch = [...str], ws = ch.map(c => ctx.measureText(c).width), total = ws.reduce((a, b) => a + b, 0) + gap * (ch.length - 1);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x; const ta = ctx.textAlign; ctx.textAlign = "left";
    ch.forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + gap; }); ctx.textAlign = ta; return total;
  }
  function note(ctx, str, y, n) {
    ctx.save(); ctx.fillStyle = CREAM; ctx.globalAlpha = 0.9; ctx.font = lit(28); ctx.textAlign = "left";
    const end = K.text(ctx, str, M, y, W - 2 * M, 38, n || 2); ctx.restore(); return end;
  }

  // ── toadstools ── P: [light, mid, dark, spot]
  function capDome(ctx, x, top, rim, hw, capH) {
    ctx.beginPath(); ctx.moveTo(x - hw, rim);
    ctx.bezierCurveTo(x - hw * 1.04, top + capH * 0.2, x - hw * 0.56, top, x, top);
    ctx.bezierCurveTo(x + hw * 0.56, top, x + hw * 1.04, top + capH * 0.2, x + hw, rim);
    ctx.bezierCurveTo(x + hw * 0.6, rim + capH * 0.09, x - hw * 0.6, rim + capH * 0.09, x - hw, rim); ctx.closePath();
  }
  // white warts that follow the curve of the cap; none inside avoid ([x0, y0, x1, y1], or a list of them)
  function warts(ctx, x, top, rim, hw, capH, cw, r, col, avoid, n, small, k) {
    k = k || 1;
    const placed = [], av = !avoid ? [] : Array.isArray(avoid[0]) ? avoid : [avoid];
    for (let t = 0; t < n * 9 && placed.length < n; t++) {
      const v = 0.1 + r() * 0.8, u = (r() * 2 - 1) * 0.93, half = hw * Math.sqrt(Math.max(0, 1 - v * v * 0.92));
      const px = x + u * half, py = rim - v * capH * 0.95, s = cw * k * (small ? 0.024 + r() * 0.02 : 0.034 + r() * 0.038) * (1 - 0.3 * Math.abs(u));
      if (av.some(a => px + s > a[0] && px - s < a[2] && py + s > a[1] && py - s < a[3])) continue;
      if (placed.some(p => Math.hypot(p[0] - px, p[1] - py) < p[2] + s + cw * 0.028 * k)) continue;
      placed.push([px, py, s, u, v]);
    }
    placed.forEach(([px, py, s, u, v]) => {
      const rx = s * (1 - 0.42 * u * u), ry = s * (0.9 - 0.42 * v), rot = u * 0.35;
      ctx.fillStyle = "rgba(60,8,4,0.26)"; ell(ctx, px + s * 0.1, py + s * 0.2, rx, ry, rot); ctx.fill();
      ctx.fillStyle = col; ell(ctx, px, py, rx, ry, rot); ctx.fill();
    });
  }
  function stemPath(ctx, x, rim, y, tw, bw) {
    const sh = y - rim;
    ctx.beginPath(); ctx.moveTo(x - tw, rim);
    ctx.bezierCurveTo(x - tw * 1.08, rim + sh * 0.45, x - bw * 1.12, y - sh * 0.2, x - bw, y - bw * 0.35);
    ctx.quadraticCurveTo(x - bw * 0.75, y + 2, x, y + 2); ctx.quadraticCurveTo(x + bw * 0.75, y + 2, x + bw, y - bw * 0.35);
    ctx.bezierCurveTo(x + bw * 1.12, y - sh * 0.2, x + tw * 1.08, rim + sh * 0.45, x + tw, rim); ctx.closePath();
  }
  function stem(ctx, x, rim, y, tw, bw, capH, lw, skirt) {
    const sh = y - rim;
    if (sh < 2) return;
    stemPath(ctx, x, rim, y, tw, bw); const sg = ctx.createLinearGradient(x - bw, 0, x + bw, 0); sg.addColorStop(0, STEML); sg.addColorStop(0.45, STEM); sg.addColorStop(1, STEMD); ctx.fillStyle = sg; ctx.fill();
    ctx.save(); stemPath(ctx, x, rim, y, tw, bw); ctx.clip();
    const uh = Math.min(sh, capH * 0.7), ug = ctx.createLinearGradient(0, rim, 0, rim + uh); ug.addColorStop(0, "rgba(80,52,24,0.5)"); ug.addColorStop(1, "rgba(80,52,24,0)"); ctx.fillStyle = ug; ctx.fillRect(x - bw * 2, rim, bw * 4, uh);
    ctx.strokeStyle = "rgba(140,108,70,0.32)"; ctx.lineWidth = Math.max(1, tw * 0.05); ctx.beginPath();
    [-0.5, 0.05, 0.45].forEach(d => { ctx.moveTo(x + d * tw, rim + sh * 0.25); ctx.quadraticCurveTo(x + d * bw * 1.1, rim + sh * 0.6, x + d * bw, y - 3); }); ctx.stroke();
    ctx.restore();
    stemPath(ctx, x, rim, y, tw, bw); ctx.strokeStyle = "rgba(26,18,11,0.5)"; ctx.lineWidth = lw; ctx.stroke();
    if (skirt && sh > capH * 0.7) { // the ring hanging under the cap
      const sy = rim + sh * 0.2, sw = tw * 1.4, d = Math.max(6, sh * 0.06);
      ctx.beginPath(); ctx.moveTo(x - tw * 1.04, sy - 4); ctx.quadraticCurveTo(x, sy + 5, x + tw * 1.04, sy - 4); ctx.lineTo(x + sw, sy + d);
      for (let i = 1; i <= 6; i++) { const xx = x + sw - 2 * sw * i / 6; ctx.quadraticCurveTo(xx + sw / 6, sy + d + Math.max(5, d * 0.6), xx, sy + d); }
      ctx.closePath(); ctx.fillStyle = "#f3eada"; ctx.fill(); ctx.strokeStyle = "rgba(26,18,11,0.4)"; ctx.lineWidth = lw * 0.8; ctx.stroke();
    }
  }
  // a toadstool with its foot at x, y: h tall in all, the cap cw wide.
  // o: {gold, P, seed, lean, capH, spots (count), spotK (their size), avoid, skirt, hl (where the shine sits, -1 left edge .. 0 middle)}
  function toadstool(ctx, x, y, h, cw, o) {
    o = o || {};
    const P = o.gold ? GOLD_P : (o.P || RED_P), r = K.rng("ts:" + (o.seed || "") + ":" + Math.round(cw) + ":" + Math.round(h));
    const capH = o.capH || Math.min(h * 0.6, cw * 0.5), top = y - h, rim = top + capH, hw = cw / 2;
    const tw = Math.max(4, cw * 0.13), bw = Math.max(6, cw * 0.17), lw = Math.max(1.6, Math.min(4, cw * 0.012)), hl = o.hl == null ? -0.32 : o.hl;
    ctx.save();
    if (o.lean) { ctx.translate(x, y); ctx.rotate(o.lean); ctx.translate(-x, -y); }
    ctx.fillStyle = "rgba(6,18,10,0.34)"; ell(ctx, x + cw * 0.03, y + 1, Math.max(bw * 2, cw * 0.34), Math.max(4, cw * 0.045)); ctx.fill();
    if (o.gold || o.glow) glowAt(ctx, x, top + capH * 0.6, cw * 1.05, cw * 0.85, o.gold ? 0.9 : 0.6);
    // the gills under the cap, seen from below
    const gy = rim + capH * 0.02, gry = Math.max(3, capH * 0.16);
    ell(ctx, x, gy, hw * 0.92, gry); ctx.fillStyle = GILL; ctx.fill();
    ctx.save(); ell(ctx, x, gy, hw * 0.92, gry); ctx.clip(); ctx.strokeStyle = "rgba(120,88,48,0.45)"; ctx.lineWidth = Math.max(1, cw * 0.005); ctx.beginPath();
    for (let i = -9; i <= 9; i++) { const a = Math.PI / 2 + i / 9 * 1.4; ctx.moveTo(x + Math.cos(a) * hw, gy + Math.sin(a) * gry * 1.1); ctx.lineTo(x + i / 9 * tw * 0.8, gy - gry * 0.3); }
    ctx.stroke(); ctx.restore();
    stem(ctx, x, rim, y, tw, bw, capH, lw, o.skirt !== false);
    capDome(ctx, x, top, rim, hw, capH);
    const cg = ctx.createRadialGradient(x + hw * hl, top + capH * 0.28, cw * 0.03, x + hw * hl * 0.3, top + capH * 0.45, cw * 0.7);
    cg.addColorStop(0, P[0]); cg.addColorStop(0.42, P[1]); cg.addColorStop(1, P[2]); ctx.fillStyle = cg; ctx.fill();
    const ns = o.spots == null ? Math.round(5 + cw / 45) : o.spots;
    ctx.save(); capDome(ctx, x, top, rim, hw, capH); ctx.clip();
    if (ns > 0) warts(ctx, x, top, rim, hw, capH, cw, r, P[3], o.avoid, ns, o.gold, o.spotK);
    // shine on the shoulder and a soft rolled lip
    ctx.strokeStyle = "rgba(255,248,232,0.28)"; ctx.lineWidth = Math.max(2, cw * 0.02); ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(x, top + capH * 0.95, capH * 0.8, Math.PI * 1.18, Math.PI * 1.36); ctx.stroke();
    ctx.strokeStyle = "rgba(255,236,214,0.24)"; ctx.lineWidth = Math.max(2, capH * 0.045); ctx.beginPath(); ctx.moveTo(x - hw * 0.94, rim - capH * 0.03); ctx.bezierCurveTo(x - hw * 0.6, rim + capH * 0.05, x + hw * 0.6, rim + capH * 0.05, x + hw * 0.94, rim - capH * 0.03); ctx.stroke();
    ctx.restore();
    capDome(ctx, x, top, rim, hw, capH); ctx.strokeStyle = "rgba(26,18,11,0.62)"; ctx.lineWidth = lw; ctx.stroke();
    ctx.restore();
    return { top, rim, capH, hw };
  }
  // a dewdrop: a clear bead with a bright glint
  function dew(ctx, x, y, r) {
    ctx.fillStyle = "rgba(220,240,236,0.22)"; ell(ctx, x, y, r, r * 0.92); ctx.fill();
    ctx.strokeStyle = "rgba(240,250,246,0.6)"; ctx.lineWidth = Math.max(1, r * 0.14); ctx.beginPath(); ctx.arc(x, y, r * 0.86, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.95)"; ell(ctx, x - r * 0.32, y - r * 0.34, r * 0.24, r * 0.2); ctx.fill();
  }
  function sprout(ctx, x, y, s) {
    ctx.strokeStyle = "#86b85e"; ctx.lineWidth = 4 * s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 3 * s, y - 24 * s, x + 2 * s, y - 40 * s); ctx.stroke();
    ctx.fillStyle = "#86b85e"; ell(ctx, x - 12 * s, y - 41 * s, 13 * s, 6 * s, -0.5); ctx.fill(); ell(ctx, x + 15 * s, y - 45 * s, 13 * s, 6 * s, 0.5); ctx.fill();
  }
  function tuft(ctx, x, y, w) { // a cushion of moss at a mushroom's foot
    const r = K.rng("tuft:" + Math.round(x) + ":" + Math.round(y)), ry = Math.max(6, w * 0.08);
    ctx.fillStyle = MOSSD; ell(ctx, x, y + 2, w * 0.5, ry); ctx.fill();
    ctx.fillStyle = MOSS; ctx.beginPath();
    for (let i = 0; i < 12; i++) { const px = x - w * 0.46 + (i + r()) * w * 0.077, pr = w * (0.025 + r() * 0.03), py = y - ry * 0.1 - r() * ry * 0.5; ctx.moveTo(px + pr, py); ctx.arc(px, py, pr, 0, TAU); }
    ctx.fill();
    ctx.fillStyle = "rgba(150,200,96,0.35)"; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const px = x - w * 0.4 + r() * w * 0.8, py = y - r() * ry * 0.6, pr = 1.5 + r() * 2.5; ctx.moveTo(px + pr, py); ctx.arc(px, py, pr, 0, TAU); }
    ctx.fill();
  }

  // ── fairy lights ──
  function bulb(ctx, x, y, s, on, ang) {
    ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang);
    if (on) firefly(ctx, 0, s * 1.3, s * 4.4, 0.95);
    ctx.fillStyle = IRON; ctx.fillRect(-s * 0.34, -s * 0.15, s * 0.68, s * 0.62);
    ctx.beginPath(); ctx.moveTo(-s * 0.36, s * 0.42); ctx.bezierCurveTo(-s * 0.78, s * 1.0, -s * 0.5, s * 1.95, 0, s * 2.15); ctx.bezierCurveTo(s * 0.5, s * 1.95, s * 0.78, s * 1.0, s * 0.36, s * 0.42); ctx.closePath();
    if (on) { ctx.fillStyle = "#ffe7a0"; ctx.fill(); ctx.fillStyle = "#fffbea"; ell(ctx, -s * 0.12, s * 1.1, s * 0.17, s * 0.38); ctx.fill(); }
    else { ctx.fillStyle = "rgba(14,20,16,0.55)"; ctx.fill(); ctx.strokeStyle = "rgba(255,236,200,0.3)"; ctx.lineWidth = Math.max(1, s * 0.12); ctx.stroke(); }
    ctx.restore();
  }
  // a string of n lights sagging from (x0, y0) to (x1, y1); on(i) says which are lit
  function lights(ctx, x0, y0, x1, y1, sag, n, s, on) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag * 2;
    ctx.strokeStyle = "#17110b"; ctx.lineWidth = Math.max(2, s * 0.22); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, a = 1 - t, bx = a * a * x0 + 2 * a * t * cx + t * t * x1, by = a * a * y0 + 2 * a * t * cy + t * t * y1;
      const dx = 2 * a * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * a * (cy - y0) + 2 * t * (y1 - cy);
      bulb(ctx, bx, by, s, on ? on(i) : true, Math.atan2(dy, dx) * 0.3 + (i % 2 ? 0.12 : -0.12));
    }
  }
  // a small hanging lantern; (x, y) is its ring, s scales a lantern about 70 px tall
  function lantern(ctx, x, y, s, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    glowAt(ctx, 0, 44, 86, 80, a == null ? 0.9 : a);
    ctx.strokeStyle = IRON; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 4, 5, 0, TAU); ctx.stroke();
    ctx.fillStyle = IRON; ctx.beginPath(); ctx.moveTo(-22, 24); ctx.quadraticCurveTo(-6, 18, 0, 8); ctx.quadraticCurveTo(6, 18, 22, 24); ctx.closePath(); ctx.fill();
    rr(ctx, -16, 24, 32, 40, 4); const g = ctx.createLinearGradient(0, 24, 0, 64); g.addColorStop(0, "#fff1b8"); g.addColorStop(1, "#f2b547"); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = "#fffdf0"; ell(ctx, 0, 44, 4, 8); ctx.fill();
    ctx.strokeStyle = IRON; ctx.lineWidth = 3; rr(ctx, -16, 24, 32, 40, 4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 24); ctx.lineTo(0, 36); ctx.moveTo(0, 54); ctx.lineTo(0, 64); ctx.stroke();
    ctx.fillStyle = IRON; rr(ctx, -19, 62, 38, 8, 3); ctx.fill();
    ctx.restore();
  }

  // ── plants ──
  // a fern frond: the stalk walks len from x, y heading ang and turning by bend; leaflets on both sides, one fill
  function fern(ctx, x, y, len, ang, bend, col, wid) {
    const N = 20, step = len / N, pts = []; let a = ang, px = x, py = y;
    for (let i = 0; i <= N; i++) { pts.push([px, py, a]); px += Math.cos(a) * step; py += Math.sin(a) * step; a += bend / N; }
    ctx.fillStyle = col; ctx.beginPath();
    for (let i = 1; i < N; i++) {
      const [X, Y, A] = pts[i], t = i / N, L = len * (wid || 0.2) * Math.min(1, t * 4) * Math.pow(1 - t, 0.75), wd = L * 0.26;
      for (const sd of [-1, 1]) {
        const pa = A + sd * 1.1, tx = X + Math.cos(pa) * L, ty = Y + Math.sin(pa) * L, nx = -Math.sin(pa) * wd, ny = Math.cos(pa) * wd;
        ctx.moveTo(X, Y); ctx.quadraticCurveTo((X + tx) / 2 + nx, (Y + ty) / 2 + ny, tx, ty); ctx.quadraticCurveTo((X + tx) / 2 - nx, (Y + ty) / 2 - ny, X, Y);
      }
    }
    ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, len * 0.009); ctx.lineCap = "round"; ctx.beginPath(); pts.forEach(([X, Y], i) => i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y)); ctx.stroke();
  }
  // a tuft of grass blades along y from x0 to x1, one fill
  function grass(ctx, x0, x1, y, hgt, n, col, r) {
    ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + r()) / n, hh = hgt * (0.5 + r() * 0.6), lean = (r() - 0.5) * hgt * 0.5;
      ctx.moveTo(x - 3, y); ctx.quadraticCurveTo(x + lean * 0.3, y - hh * 0.6, x + lean, y - hh); ctx.quadraticCurveTo(x + lean * 0.3 + 2, y - hh * 0.5, x + 3, y); }
    ctx.fill();
  }
  // a mossy mound centred on cx with its foot on y
  function mound(ctx, cx, y, rx, ry, seed) {
    const r = K.rng("mound:" + seed), n = Math.max(8, Math.round(rx / 24));
    ctx.beginPath(); ctx.moveTo(cx - rx, y);
    for (let i = 1; i <= n; i++) { const a0 = Math.PI + (i - 0.5) / n * Math.PI, a1 = Math.PI + i / n * Math.PI, j = 1.06 + r() * 0.12;
      ctx.quadraticCurveTo(cx + Math.cos(a0) * rx * j, y + Math.sin(a0) * ry * j, cx + Math.cos(a1) * rx, y + Math.sin(a1) * ry); }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, y - ry, 0, y); g.addColorStop(0, MOSSL); g.addColorStop(0.32, MOSS); g.addColorStop(1, MOSSD); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip(); mossFill(ctx, cx - rx, y - ry * 1.3, rx * 2, ry * 1.3, 0.7); ctx.restore();
  }
  // a mossy hummock with three toadstools and a fern, its foot at y
  function cluster(ctx, x, y, s, seed, flip) {
    const d = flip ? -1 : 1;
    fern(ctx, x + d * 330 * s, y + 20, 260 * s, d > 0 ? -1.2 : -1.95, d * 0.6, "#2f5f2e", 0.18);
    mound(ctx, x, y, 330 * s, 92 * s, "cl" + seed);
    toadstool(ctx, x - d * 80 * s, y, 190 * s, 150 * s, { seed: "c1" + seed, lean: -d * 0.08 });
    toadstool(ctx, x + d * 60 * s, y + 12 * s, 120 * s, 100 * s, { gold: true, seed: "c2" + seed, lean: d * 0.1 });
    toadstool(ctx, x + d * 152 * s, y + 20 * s, 76 * s, 64 * s, { seed: "c3" + seed, lean: d * 0.18, spots: 3 });
  }
  // a mossy branch across the card at y; things hang from it
  function branch(ctx, y) {
    const xs = [-30, 300, 720, W + 30], ys = [y + 24, y - 10, y + 16, y - 6];
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = BARKD; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(xs[0], ys[0]); ctx.bezierCurveTo(xs[1], ys[1], xs[2], ys[2], xs[3], ys[3]); ctx.stroke();
    ctx.strokeStyle = "#5c4330"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(xs[0], ys[0] - 9); ctx.bezierCurveTo(xs[1], ys[1] - 9, xs[2], ys[2] - 9, xs[3], ys[3] - 9); ctx.stroke();
    const r = K.rng("branch:" + y); ctx.fillStyle = MOSS; ctx.beginPath();
    for (let i = 0; i <= 30; i++) { const t = i / 30, bx = bez(t, xs[0], xs[1], xs[2], xs[3]), by = bez(t, ys[0], ys[1], ys[2], ys[3]) - 14, rad = 6 + r() * 9; if (r() < 0.3) continue; ctx.moveTo(bx + rad, by); ctx.arc(bx, by, rad, 0, TAU); }
    ctx.fill();
    [[0.08, 1], [0.3, -1], [0.55, 1], [0.86, -1], [0.95, 1]].forEach(([t, sd], i) => { const bx = bez(t, xs[0], xs[1], xs[2], xs[3]), by = bez(t, ys[0], ys[1], ys[2], ys[3]) + 12, a = Math.PI / 2 + sd * 0.5;
      ctx.fillStyle = i % 2 ? "#3f7a37" : "#2e5f2b"; ell(ctx, bx + Math.cos(a) * 22, by + Math.sin(a) * 22, 26, 10, a); ctx.fill(); });
    ctx.restore();
    return t => bez(t, ys[0], ys[1], ys[2], ys[3]);
  }

  // ── wood and stone ──
  // a wooden sign: a plank (or an arrow) with grain, a drop shadow and nails. o: {arrow: "left"|"right", r, nails: [x...] or false, nailY, seed}
  function board(ctx, x, y, w, h, o) {
    o = o || {};
    const r = K.rng("board:" + Math.round(x) + ":" + Math.round(y) + ":" + Math.round(w) + (o.seed || "")), tip = o.arrow ? Math.min(64, h * 0.55) : 0, rad = o.r == null ? 12 : o.r;
    const path = () => {
      ctx.beginPath();
      if (o.arrow === "right") { ctx.moveTo(x + rad, y); ctx.lineTo(x + w - tip, y); ctx.lineTo(x + w, y + h / 2); ctx.lineTo(x + w - tip, y + h); ctx.lineTo(x + rad, y + h); ctx.arcTo(x, y + h, x, y + h - rad, rad); ctx.lineTo(x, y + rad); ctx.arcTo(x, y, x + rad, y, rad); ctx.closePath(); }
      else if (o.arrow === "left") { ctx.moveTo(x + w - rad, y); ctx.lineTo(x + tip, y); ctx.lineTo(x, y + h / 2); ctx.lineTo(x + tip, y + h); ctx.lineTo(x + w - rad, y + h); ctx.arcTo(x + w, y + h, x + w, y + h - rad, rad); ctx.lineTo(x + w, y + rad); ctx.arcTo(x + w, y, x + w - rad, y, rad); ctx.closePath(); }
      else ctx.roundRect(x, y, w, h, rad);
    };
    ctx.save(); ctx.translate(7, 10); ctx.fillStyle = "rgba(4,12,7,0.42)"; path(); ctx.fill(); ctx.restore();
    path(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, WOODL); g.addColorStop(Math.min(0.3, 26 / h), WOOD); g.addColorStop(1, WOODD); ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip();
    ctx.strokeStyle = "rgba(34,20,9,0.3)"; ctx.lineWidth = 2; ctx.beginPath();
    const rows = Math.max(3, Math.round(h / 24));
    for (let i = 1; i < rows; i++) { let gx = x - 20; const gy = y + h * i / rows + (r() - 0.5) * 5; ctx.moveTo(gx, gy); while (gx < x + w + 20) { const nx = gx + 70 + r() * 130; ctx.quadraticCurveTo((gx + nx) / 2, gy + (r() - 0.5) * 9, nx, gy + (r() - 0.5) * 3); gx = nx; } }
    ctx.stroke();
    for (let i = 0; i < 2; i++) { const kx = x + 40 + r() * Math.max(10, w - 80), ky = y + h * (0.25 + r() * 0.5); ctx.strokeStyle = "rgba(34,20,9,0.26)"; ctx.lineWidth = 2; ell(ctx, kx, ky, 12 + r() * 8, 4 + r() * 2); ctx.stroke(); ell(ctx, kx, ky, 5, 1.6); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,226,180,0.24)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + (o.arrow === "left" ? tip : 8), y + 3); ctx.lineTo(x + w - (o.arrow === "right" ? tip : 8), y + 3); ctx.stroke();
    ctx.restore();
    path(); ctx.strokeStyle = "rgba(20,12,6,0.88)"; ctx.lineWidth = 3; ctx.stroke();
    const nails = o.nails === false ? [] : o.nails || [x + 20 + (o.arrow === "left" ? tip * 0.7 : 0), x + w - 20 - (o.arrow === "right" ? tip * 0.7 : 0)];
    nails.forEach(nx => { const ny = o.nailY || y + h / 2; ctx.fillStyle = "#2a2420"; ell(ctx, nx, ny, 5, 5); ctx.fill(); ctx.fillStyle = "rgba(255,240,220,0.45)"; ell(ctx, nx - 1.5, ny - 1.5, 1.8, 1.8); ctx.fill(); });
  }
  function post(ctx, x, y0, y1, w) {
    ctx.save(); rr(ctx, x - w / 2, y0, w, y1 - y0, 4); const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, WOODL); g.addColorStop(0.45, WOOD); g.addColorStop(1, WOODD); ctx.fillStyle = g; ctx.fill();
    ctx.clip(); ctx.strokeStyle = "rgba(30,18,8,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); [-0.25, 0.1, 0.3].forEach(d => { ctx.moveTo(x + d * w, y0); ctx.lineTo(x + d * w + 2, y1); }); ctx.stroke(); ctx.restore();
    rr(ctx, x - w / 2, y0, w, y1 - y0, 4); ctx.strokeStyle = "rgba(20,12,6,0.85)"; ctx.lineWidth = 3; ctx.stroke();
  }
  function rope(ctx, x0, y0, x1, y1) {
    ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "#5a4224"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 3, (y0 + y1) / 2, x1, y1); ctx.stroke();
    ctx.strokeStyle = TWINE; ctx.lineWidth = 3.4; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  // smooth closed path through the midpoints of pts
  function blob(ctx, pts) {
    const n = pts.length; ctx.beginPath();
    for (let i = 0; i <= n; i++) { const p = pts[i % n], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(p[0], p[1], mx, my); }
    ctx.closePath();
  }
  function stoneFill(ctx, path, y0, y1, mossy, r, x0, x1) {
    path(); const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, STONEL); g.addColorStop(Math.min(0.22, 30 / (y1 - y0)), STONE); g.addColorStop(1, STONED); ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip();
    [["rgba(16,24,20,0.32)", 0], ["rgba(170,184,174,0.22)", 1]].forEach(([col, j]) => { ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i < 26; i++) { const sx = x0 + r() * (x1 - x0), sy = y0 + r() * (y1 - y0), sr = 1.2 + r() * 2.6; ctx.moveTo(sx + sr, sy); ctx.arc(sx, sy, sr, 0, TAU); } ctx.fill(); });
    ctx.restore();
    if (mossy) {
      ctx.save(); path(); ctx.clip(); ctx.fillStyle = MOSS; ctx.beginPath();
      const side = r() < 0.5 ? 0 : 1, span = (x1 - x0) * 0.42, sx = side ? x1 - span : x0;
      for (let i = 0; i < 9; i++) { const mx = sx + r() * span, my = y0 + 2 + r() * 10, mr = 7 + r() * 9; ctx.moveTo(mx + mr, my); ctx.arc(mx, my, mr, 0, TAU); }
      ctx.fill(); ctx.restore();
    }
    path(); ctx.strokeStyle = "rgba(14,20,16,0.7)"; ctx.lineWidth = 2.5; ctx.stroke();
  }
  // a flat mossy stone centred on cx, cy
  function stone(ctx, cx, cy, w, h, seed, mossy) {
    const r = K.rng("stone:" + seed), n = 14, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, j = 1 + (r() - 0.5) * 0.12; pts.push([cx + Math.cos(a) * w / 2 * j, cy + Math.sin(a) * h / 2 * j]); }
    ctx.fillStyle = "rgba(4,12,7,0.4)"; ell(ctx, cx + 6, cy + h * 0.4, w * 0.52, h * 0.18); ctx.fill();
    stoneFill(ctx, () => blob(ctx, pts), cy - h / 2, cy + h / 2, mossy !== false, r, cx - w / 2, cx + w / 2);
  }
  // a stone slab: a rounded, slightly uneven rectangle
  function slab(ctx, x, y, w, h, seed) {
    const r = K.rng("slab:" + seed), j = () => (r() - 0.5) * 12, c = Math.min(40, h * 0.28);
    const pts = [[x + c * 0.3, y + c * 0.3], [x + w * 0.33, y + j()], [x + w * 0.66, y + j()], [x + w - c * 0.3, y + c * 0.3], [x + w + j(), y + h * 0.5], [x + w - c * 0.3, y + h - c * 0.3],
      [x + w * 0.66, y + h + j()], [x + w * 0.33, y + h + j()], [x + c * 0.3, y + h - c * 0.3], [x + j(), y + h * 0.5]];
    ctx.fillStyle = "rgba(4,12,7,0.42)"; ctx.save(); ctx.translate(7, 10); blob(ctx, pts); ctx.fill(); ctx.restore();
    stoneFill(ctx, () => blob(ctx, pts), y, y + h, true, r, x, x + w);
  }
  // a little shingled roof over a notice board
  function roof(ctx, x, y, w, h) {
    const path = () => { ctx.beginPath(); ctx.moveTo(x + 34, y); ctx.lineTo(x + w - 34, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };
    ctx.save(); ctx.translate(6, 8); ctx.fillStyle = "rgba(4,12,7,0.4)"; path(); ctx.fill(); ctx.restore();
    path(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#5a3a22"); g.addColorStop(1, "#3c2614"); ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.strokeStyle = "rgba(16,9,3,0.55)"; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let row = 0; row < 3; row++) { const yy = y + (row + 1) * h / 3; ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); for (let sx = x + (row % 2) * 22; sx < x + w; sx += 44) { ctx.moveTo(sx, yy); ctx.lineTo(sx, yy - h / 3); } }
    ctx.stroke(); ctx.restore();
    path(); ctx.strokeStyle = "rgba(16,9,3,0.9)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = MOSS; ctx.beginPath(); const r = K.rng("roof"); for (let i = 0; i < 16; i++) { const mx = x + 40 + r() * (w - 80), mr = 6 + r() * 10; ctx.moveTo(mx + mr, y + 2); ctx.arc(mx, y + 2, mr, 0, TAU); } ctx.fill();
  }
  // a short wide tree stump with roots; its cut top is an ellipse at top
  function stump(ctx, cx, top, bottom, w) {
    const hw = w / 2, ry = w * 0.12, r = K.rng("stump");
    const body = () => { ctx.beginPath(); ctx.moveTo(cx - hw, top); ctx.bezierCurveTo(cx - hw * 1.02, top + (bottom - top) * 0.6, cx - hw * 1.1, bottom - 30, cx - hw * 1.5, bottom); ctx.lineTo(cx + hw * 1.5, bottom); ctx.bezierCurveTo(cx + hw * 1.1, bottom - 30, cx + hw * 1.02, top + (bottom - top) * 0.6, cx + hw, top); ctx.closePath(); };
    ctx.fillStyle = "rgba(4,12,7,0.4)"; ell(ctx, cx + 10, bottom + 4, hw * 1.6, 20); ctx.fill();
    body(); const g = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0); g.addColorStop(0, "#5a412a"); g.addColorStop(0.5, BARK); g.addColorStop(1, BARKD); ctx.fillStyle = g; ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.strokeStyle = "rgba(14,8,3,0.5)"; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const x0 = cx - hw * 0.9 + i * hw * 0.2 + r() * 8; ctx.moveTo(x0, top); ctx.bezierCurveTo(x0 + (r() - 0.5) * 12, top + (bottom - top) * 0.5, x0 + (x0 - cx) * 0.2, bottom - 40, x0 + (x0 - cx) * 0.55, bottom); }
    ctx.stroke();
    ctx.fillStyle = MOSS; ctx.beginPath(); for (let i = 0; i < 18; i++) { const mx = cx - hw * 1.4 + r() * hw * 2.8, my = bottom - r() * 50, mr = 10 + r() * 14; ctx.moveTo(mx + mr, my); ctx.arc(mx, my, mr, 0, TAU); } ctx.fill();
    ctx.restore();
    body(); ctx.strokeStyle = "rgba(14,8,3,0.85)"; ctx.lineWidth = 3; ctx.stroke();
    ell(ctx, cx, top, hw, ry); ctx.fillStyle = "#b98a56"; ctx.fill();
    ctx.strokeStyle = "rgba(110,70,34,0.55)"; ctx.lineWidth = 2.5; for (let i = 1; i <= 4; i++) { ell(ctx, cx + 4, top, hw * i / 5, ry * i / 5); ctx.stroke(); }
    ell(ctx, cx, top, hw, ry); ctx.strokeStyle = BARKD; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = MOSS; ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + r() * 0.9), mx = cx + Math.cos(a) * hw, my = top + Math.sin(a) * ry, mr = 8 + r() * 10; ctx.moveTo(mx + mr, my); ctx.arc(mx, my, mr, 0, TAU); } ctx.fill();
  }
  // a small arched wooden door in a frame of stones, its round window lit, two stone steps
  function door(ctx, cx, by, w, h) {
    const x = cx - w / 2, rad = w / 2, top = by - h;
    const arch = d => { ctx.beginPath(); ctx.moveTo(x - d, by); ctx.lineTo(x - d, top + rad); ctx.arc(cx, top + rad, rad + d, Math.PI, 0); ctx.lineTo(x + w + d, by); ctx.closePath(); };
    glowAt(ctx, cx, by - h * 0.45, w * 1.5, h * 0.95, 0.5);
    arch(w * 0.14); ctx.fillStyle = "#6f7a72"; ctx.fill(); ctx.strokeStyle = "rgba(14,20,16,0.8)"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); arch(w * 0.14); ctx.clip(); ctx.strokeStyle = "rgba(20,26,22,0.6)"; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; ctx.moveTo(cx + Math.cos(a) * rad, top + rad + Math.sin(a) * rad); ctx.lineTo(cx + Math.cos(a) * (rad + w * 0.16), top + rad + Math.sin(a) * (rad + w * 0.16)); }
    for (let yy = top + rad + w * 0.26; yy < by; yy += w * 0.28) { ctx.moveTo(x - w * 0.16, yy); ctx.lineTo(x, yy); ctx.moveTo(x + w, yy); ctx.lineTo(x + w * 1.16, yy); }
    ctx.stroke(); ctx.restore();
    arch(0); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#b37a40"); g.addColorStop(1, "#7a4c25"); ctx.fillStyle = g; ctx.fill();
    ctx.save(); arch(0); ctx.clip(); ctx.strokeStyle = "rgba(50,28,10,0.55)"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 1; i < 4; i++) { ctx.moveTo(x + w * i / 4, top); ctx.lineTo(x + w * i / 4, by); } ctx.stroke();
    ctx.fillStyle = "#2c241e"; [top + h * 0.42, by - h * 0.2].forEach(yy => { ctx.fillRect(x, yy - w * 0.035, w * 0.62, w * 0.07); ell(ctx, x + w * 0.62, yy, w * 0.05, w * 0.05); ctx.fill(); });
    ctx.restore();
    arch(0); ctx.strokeStyle = "rgba(20,10,4,0.9)"; ctx.lineWidth = 2.5; ctx.stroke();
    const wy = top + rad * 0.95, wr = w * 0.2;
    ell(ctx, cx, wy, wr, wr); const wg = ctx.createRadialGradient(cx, wy, 0, cx, wy, wr); wg.addColorStop(0, "#fff3c0"); wg.addColorStop(1, "#f2b84c"); ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = "#2c241e"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - wr, wy); ctx.lineTo(cx + wr, wy); ctx.moveTo(cx, wy - wr); ctx.lineTo(cx, wy + wr); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#e8c15a"; ell(ctx, x + w * 0.8, by - h * 0.36, w * 0.045, w * 0.045); ctx.fill();
    ctx.fillStyle = "#5e6a63"; rr(ctx, x - w * 0.1, by - 4, w * 1.2, 14, 6); ctx.fill(); ctx.fillStyle = "#4b5650"; rr(ctx, x - w * 0.2, by + 8, w * 1.4, 14, 6); ctx.fill();
  }

  // ── the woodland around every card ──
  const SCENE = { cover: 0, numbers: 1, fandoms: 0, ships: 2, characters: 1, tags: 2, ratings: 0, reread: 1, longhaul: 2, months: 0, type: 1, summary: 2,
    wcover: 0, wwords: 1, wreach: 2, wtop: 1, wloved: 2, wfandoms: 0, wships: 2, wchars: 1, wsummary: 2 };
  // dusk teal at the top to moss green at the bottom; the lightest stop keeps small cream text above 6:1
  const SKY = [["#2c605c", "#28513f", "#1c3a2a"], ["#2f5b47", "#284c35", "#1b3624"], ["#28575a", "#22483f", "#183226"]];
  function sprig(ctx, x, y, dir) { // a leafy twig in a top corner, holding the end of the light string
    ctx.strokeStyle = BARK; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.quadraticCurveTo(x + dir * 30, y + 6, x + dir * 90, y + 10); ctx.stroke();
    [[0.25, -0.7, 34], [0.45, 0.9, 30], [0.62, -0.45, 38], [0.8, 0.75, 28], [1.0, 0.1, 34]].forEach(([t, a, L], i) => {
      const lx = x + dir * 90 * t, ly = y + 10 * t - 4, ang = dir > 0 ? a : Math.PI - a;
      ctx.fillStyle = i % 2 ? "#3f7a37" : "#2e5f2b"; ell(ctx, lx + Math.cos(ang) * L * 0.5, ly + Math.sin(ang) * L * 0.5, L * 0.5, L * 0.2, ang); ctx.fill();
    });
  }
  function groundBank(ctx, r) {
    fern(ctx, 34, GROUND + 50, 330, -1.62, -0.75, "#2b542a", 0.17); fern(ctx, W - 34, GROUND + 50, 320, -1.52, 0.75, "#2b542a", 0.17);
    fern(ctx, 120, GROUND + 60, 200, -1.9, -0.6, "#346433", 0.16); fern(ctx, W - 130, GROUND + 60, 210, -1.25, 0.6, "#346433", 0.16);
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, GROUND + 8);
    for (let x = 0; x < W; x += 54) ctx.quadraticCurveTo(x + 27, GROUND - 14 - r() * 16, x + 54, GROUND + (r() - 0.5) * 8);
    ctx.lineTo(W, H); ctx.closePath();
    const g = ctx.createLinearGradient(0, GROUND - 30, 0, H); g.addColorStop(0, "#4a7a3a"); g.addColorStop(0.3, MOSS); g.addColorStop(1, "#1a3620"); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip(); mossFill(ctx, 0, GROUND - 40, W, H - GROUND + 40, 0.85); ctx.restore();
    grass(ctx, 0, W, GROUND + 10, 34, 46, "#5b9442", r);
  }
  function progress(ctx, k) {
    sprig(ctx, 4, 24, 1); sprig(ctx, W - 4, 24, -1);
    lights(ctx, -14, 22, W + 14, 22, 24, Math.max(1, k.total), 10, i => i <= k.idx);
  }
  function headline(ctx, k) {
    ctx.fillStyle = CREAM; ctx.textAlign = "center";
    const s = sz(ctx, k.head, W - 2 * M, 34, one(k.head, itl), 22);
    if (ctx.measureText(k.head).width > W - 2 * M) K.lines(ctx, k.head, W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, W / 2, 132 + i * s * 1.25));
    else ctx.fillText(k.head, W / 2, 148);
    ctx.textAlign = "left";
  }
  function footer(ctx, k) {
    const clean = k.opts.clean, str = clean ? "FicWrapped" : "ficwrapped.yansquared.com";
    const mk = clean ? s => fr6(s) : s => br(s, 600); ctx.font = mk(clean ? 28 : 34);
    const tw = ctx.measureText(str).width, w = tw + (clean ? 64 : 80), h = clean ? 58 : 72, x = W / 2 - w / 2, y = clean ? 1808 : 1796;
    [x + w * 0.18, x + w * 0.82].forEach(px => post(ctx, px, y + h - 10, 1912, 16));
    board(ctx, x, y, w, h, { r: 10, seed: "foot", nails: false });
    ctx.font = mk(clean ? 28 : 34); ctx.fillStyle = CREAM; ctx.textAlign = "center"; ctx.fillText(str, W / 2, y + h / 2 + (clean ? 10 : 12)); ctx.textAlign = "left";
    grass(ctx, x + w * 0.1, x + w * 0.3, 1914, 22, 6, "#5b9442", K.rng("footgrass"));
  }
  function flies(ctx, r) {
    for (let i = 0; i < 10; i++) { const left = i % 2 === 0, x = left ? 18 + r() * 54 : W - 18 - r() * 54, y = 250 + r() * 1400; firefly(ctx, x, y, 11 + r() * 12, 0.5 + r() * 0.5); }
  }
  function frame(ctx, k) {
    const v = SKY[SCENE[k.id] == null ? 0 : SCENE[k.id]], r = K.rng("fairy-frame:" + k.id);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, v[0]); g.addColorStop(0.55, v[1]); g.addColorStop(1, v[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    glowAt(ctx, W / 2, 40, 760, 420, 0.14); // the last daylight, high between the trees
    groundBank(ctx, r);
    progress(ctx, k);
    headline(ctx, k);
    footer(ctx, k);
    flies(ctx, r);
  }

  // ── headings: Fraunces in cream; two lines are balanced. Gives back the y just under the last line ──
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M; ctx.fillStyle = CREAM; ctx.textAlign = "left";
    if (one) { const s = sz(ctx, str, maxW, 92, z => fr(z), 56); ctx.fillText(str, M, y); return y + s * 0.3; }
    let s1 = 92; ctx.font = fr(s1);
    while (s1 > 76 && ctx.measureText(str).width > maxW) { s1 -= 2; ctx.font = fr(s1); }
    if (ctx.measureText(str).width <= maxW) { ctx.fillText(str, M, y); return y + s1 * 0.3; }
    const { s } = fitLines(ctx, str, maxW, 2, 90, z => fr(z), 56), lh = Math.round(s * 1.08);
    let lo = maxW * 0.5, hi = maxW;
    for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2, r = wraps(ctx, str, mid); if (r.n <= 2 && r.ok) hi = mid; else lo = mid; }
    const ls = K.lines(ctx, str, hi + 1, 2); ls.forEach((l, i) => ctx.fillText(l, M, y + i * lh));
    return y + (ls.length - 1) * lh + s * 0.3;
  }
  function subtitle(ctx, str, y) { ctx.fillStyle = CREAM; ctx.textAlign = "left"; sz(ctx, str, W - 2 * M, 40, itl, 28); ctx.fillText(str, M, y); }

  // ── the cover: a cluster of toadstools on a mossy bank, the year painted on the biggest cap, a fairy door in a tree root ──
  function tree(ctx) {
    const r = K.rng("tree");
    const body = () => { ctx.beginPath(); ctx.moveTo(W - 40, -20); ctx.bezierCurveTo(W - 70, 240, W - 176, 560, W - 186, 860); ctx.bezierCurveTo(W - 192, 1060, W - 200, 1180, W - 214, 1290); ctx.bezierCurveTo(W - 236, 1400, W - 330, 1440, W - 410, 1482); ctx.lineTo(W + 20, 1482); ctx.lineTo(W + 20, -20); ctx.closePath(); };
    body(); const g = ctx.createLinearGradient(W - 260, 0, W, 0); g.addColorStop(0, "#4d3723"); g.addColorStop(0.5, BARK); g.addColorStop(1, BARKD); ctx.fillStyle = g; ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.strokeStyle = "rgba(14,8,3,0.5)"; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i < 9; i++) { const x0 = W - 166 + i * 20 + r() * 10; ctx.moveTo(x0 + 120 - i * 10, -20); ctx.bezierCurveTo(x0 - 6, 600, x0 - 20 - i * 4, 1100, x0 - 130 - i * 12, 1490); } ctx.stroke();
    ctx.fillStyle = MOSS; ctx.beginPath(); for (let i = 0; i < 16; i++) { const x = W - 400 + i * 26, y = 1480 - Math.max(0, 300 - i * 26) * 0.3 + r() * 8; ctx.moveTo(x + 14, y); ctx.arc(x, y, 12 + r() * 10, 0, TAU); } ctx.fill();
    ctx.restore();
    body(); ctx.strokeStyle = "rgba(14,8,3,0.8)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = IRON; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W - 186, 1128); ctx.lineTo(W - 214, 1128); ctx.lineTo(W - 214, 1146); ctx.stroke();
    lantern(ctx, W - 214, 1146, 0.9);
    door(ctx, W - 108, 1458, 134, 206);
  }
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", cx = 492, top = 432, rim = 828, cw = 904, base = 1356, hw = cw / 2, capH = rim - top;
    const yr = st.year === "all" ? "Ever" : String(st.year);
    tree(ctx);
    glowAt(ctx, cx, 650, 640, 470, 0.4);
    fern(ctx, 70, 1450, 430, -1.75, -0.6, "#2f5f2e", 0.19); fern(ctx, 330, 1440, 280, -1.25, 0.5, "#386c35", 0.18);
    mound(ctx, 450, 1468, 560, 128, "cover-bank");
    let ys = 252; ctx.font = fr(ys); while (ys > 110 && ctx.measureText(yr).width > 620) { ys -= 6; ctx.font = fr(ys); }
    const yw = ctx.measureText(yr).width, yb = 712, ytop = yb - ys * 0.72, tag = writer ? "on AO3, written." : "on AO3, wrapped.";
    ctx.font = itl(50); const tw = ctx.measureText(tag).width;
    toadstool(ctx, 138, 1440, 450, 236, { gold: true, seed: "cv-g1", lean: -0.1 });
    toadstool(ctx, cx, base, base - top, cw, { seed: "cover", capH, spots: 30, spotK: 0.6, hl: -0.66, avoid: [[cx - yw / 2 - 20, ytop - 18, cx + yw / 2 + 20, yb + 16], [cx - tw / 2 - 18, rim - 84, cx + tw / 2 + 18, rim + 40]] });
    toadstool(ctx, 300, 1478, 176, 126, { seed: "cv-r2", lean: 0.14 });
    toadstool(ctx, 700, 1470, 214, 156, { seed: "cv-r3", lean: -0.07 });
    toadstool(ctx, 806, 1486, 118, 92, { gold: true, seed: "cv-g2", lean: 0.12 });
    // the year and the line, painted on the cap
    ctx.textAlign = "center"; ctx.font = fr(ys); lift(ctx, yr, cx, yb, CREAM, 7);
    ctx.font = itl(50); lift(ctx, tag, cx, rim - 40, CREAM, 3);
    // fairy lights looped under the rim
    const pts = [-0.97, -0.5, 0, 0.5, 0.97].map(u => [cx + u * hw, rim + 6 + capH * 0.075 * (1 - u * u)]);
    for (let i = 0; i < 4; i++) lights(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 20, 4, 9);
    dew(ctx, cx - 330, 590, 11); dew(ctx, cx + 316, 566, 9);
    // the name above the cap
    ctx.fillStyle = CREAM; const nm = o.user ? `${o.user}'s` : "Your"; sz(ctx, nm, W - 2 * M, 66, fr6, 30); ctx.fillText(nm, W / 2, 352);
    [[70, 760, 13], [104, 1030, 10], [620, 1120, 12], [380, 1180, 9], [860, 1000, 11]].forEach(([x, y, s]) => firefly(ctx, x, y, s * 2.2, 0.9));
    // the sentence on a sign below the bank
    ctx.font = itl(44); const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${plural(st.works, "fic")}, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    const ls = K.lines(ctx, line, 700, 3), bh = 60 + ls.length * 56, by = Math.min(1550, 1730 - bh);
    [W / 2 - 300, W / 2 + 300].forEach(px => post(ctx, px, by + bh - 20, GROUND + 18, 22));
    board(ctx, W / 2 - 390, by, 780, bh, { seed: "cover-sign" });
    ctx.fillStyle = CREAM; ctx.font = itl(44); ls.forEach((l, i) => ctx.fillText(l, W / 2, by + 66 + i * 56));
    ctx.textAlign = "left";
    return C.violet;
  }

  // ── the numbers: a signpost, the big one on the top board, the rest on arrows ──
  function signpost(ctx, k, lead, big, unit, rows, foot) {
    const bx = 104, bw = W - 208, by = 396;
    const bs = sz(ctx, big, bw - 100, 290, z => fr(z), 100), bh = 96 + bs * 0.74 + 112;
    post(ctx, W / 2, by + bh - 40, 1556, 46);
    board(ctx, bx, by, bw, bh, { seed: "top" + k.id, nails: [bx + 26, bx + bw - 26], nailY: by + 26 });
    ctx.textAlign = "center"; ctx.fillStyle = CREAM; ctx.font = itl(48); ctx.fillText(lead, W / 2, by + 72);
    ctx.font = fr(bs); const yb = by + 96 + bs * 0.74; lift(ctx, big, W / 2, yb, GLOW, 6, SHADE_W);
    ctx.fillStyle = CREAM; sz(ctx, unit, bw - 80, 50, fr6, 30); ctx.fillText(unit, W / 2, yb + 76);
    let y = by + bh + 42; const ah = 114, gap = 26;
    rows.forEach(([a, b], i) => {
      const right = i % 2 === 0, aw = 780, ax = right ? W / 2 - 300 : W / 2 - 480;
      board(ctx, ax, y, aw, ah, { arrow: right ? "right" : "left", seed: "ar" + i + k.id });
      const bodyX = right ? ax + 34 : ax + 82, bodyW = aw - 116;
      let vs = 62, ls = 36, vw, lw;
      for (;;) { ctx.font = fr(vs); vw = ctx.measureText(a).width; ctx.font = lit(ls); lw = ctx.measureText(b).width; if (vw + 18 + lw <= bodyW || vs <= 34) break; vs -= 2; ls = Math.max(24, ls - 1); }
      const tx = bodyX + Math.max(0, (bodyW - vw - 18 - lw) / 2), ty = y + ah / 2 + vs * 0.34;
      ctx.textAlign = "left"; ctx.font = fr(vs); lift(ctx, a, tx, ty, GLOW, 3, SHADE_W); ctx.font = lit(ls); ctx.fillStyle = CREAM; ctx.fillText(b, tx + vw + 18, ty);
      y += ah + gap;
    });
    mound(ctx, W / 2, 1584, 300, 60, "post" + k.id);
    toadstool(ctx, W / 2 - 112, 1590, 128, 100, { seed: "p1" + k.id, lean: -0.1 });
    toadstool(ctx, W / 2 + 104, 1596, 92, 78, { gold: true, seed: "p2" + k.id, lean: 0.1 });
    toadstool(ctx, W / 2 + 186, 1600, 62, 54, { seed: "p3" + k.id, lean: 0.16, spots: 3 });
    fern(ctx, W / 2 - 250, 1600, 200, -1.9, -0.5, "#2f5f2e", 0.18);
    note(ctx, foot, 1646);
    ctx.textAlign = "left";
  }
  function numbers(ctx, st, o, k) {
    signpost(ctx, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
        [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]],
      K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
    return C.ink;
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    signpost(ctx, k, "You wrote", K.fmt(st.words), all ? "words on AO3" : `words in ${st.year}`,
      [[K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
        [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
        [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
      all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
    return C.ink;
  }

  // ── ranked lists: fandoms are toadstools as tall as their counts, ships two mushrooms in a ring of lights, characters stepping stones with lanterns ──
  function rank(ctx, list, y0, fg, accent, o, k) {
    o = o || {};
    const id = (k && k.id) || "", items = (list || []).slice(0, o.n || 5), n = items.length;
    if (!n) return y0;
    const label = o.label || (x => x.name), unit = o.unit || "fic", max = Math.max(1, ...items.map(x => x.n));
    const kind = /ship/.test(id) ? "ship" : /char/.test(id) ? "char" : "fandom";
    const rowH = Math.min(n <= 2 ? 300 : 280, (1712 - y0) / n), y1 = y0 + (n <= 2 ? 40 : 0), big = n <= 2;
    items.forEach((x, i) => {
      const f = x.n / max, top = y1 + i * rowH, foot = top + rowH - 20, flip = kind === "char" && i % 2 === 1;
      const ix = flip ? W - 200 : 200, sw = W - 2 * M - 236, sx = flip ? M : W - M - sw, sh = Math.min(rowH - 36, big ? 236 : 214), sy = top + (rowH - sh) / 2 - 2;
      if (kind === "fandom") {
        const h = (0.46 + 0.54 * f) * (rowH - 28), cw = 118 + 92 * f;
        tuft(ctx, ix, foot, cw * 0.9);
        toadstool(ctx, ix, foot, h, cw, { gold: i === 0, seed: "f" + i + id, lean: i % 2 ? 0.05 : -0.05 });
      } else if (kind === "ship") {
        const h = (0.5 + 0.42 * f) * (rowH - 34), cw = 94 + 34 * f;
        tuft(ctx, ix, foot, 190);
        toadstool(ctx, ix - 44, foot, h, cw, { gold: i === 0, seed: "sa" + i + id, lean: 0.2, skirt: false });
        toadstool(ctx, ix + 44, foot, h * 0.94, cw * 0.96, { seed: "sb" + i + id, lean: -0.2, skirt: false });
        // one ring of lights around the two of them
        const ry = 40, rx = 112, cy = foot - h * 0.62, nb = 9;
        ctx.strokeStyle = "#17110b"; ctx.lineWidth = 2.4; ell(ctx, ix, cy, rx, ry, -0.1); ctx.stroke();
        for (let j = 0; j < nb; j++) { const a = j / nb * TAU + 0.3, bx = ix + Math.cos(a) * rx * Math.cos(-0.1) - Math.sin(a) * ry * Math.sin(-0.1), by = cy + Math.cos(a) * rx * Math.sin(-0.1) + Math.sin(a) * ry * Math.cos(-0.1); bulb(ctx, bx, by, 6.5, true, (j % 2 ? 0.2 : -0.2)); }
      } else {
        const dir = flip ? -1 : 1, px = ix - dir * 46, hy = top + 26;
        ctx.strokeStyle = IRON; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(px, foot); ctx.lineTo(px, hy + 30); ctx.quadraticCurveTo(px, hy, px + dir * 30, hy); ctx.quadraticCurveTo(px + dir * 58, hy, px + dir * 58, hy + 14); ctx.stroke();
        tuft(ctx, px, foot, 90);
        lantern(ctx, px + dir * 58, hy + 14, 0.86 + 0.5 * f, 0.55 + 0.45 * f);
      }
      if (kind === "char") slab(ctx, sx, sy, sw, sh, "c" + i + id); else board(ctx, sx, sy, sw, sh, { seed: "r" + i + id });
      const pad = 34, nb = fitBlock(ctx, label(x), sw - 2 * pad, kind === "ship" ? 3 : 2, sh - 96, big ? 54 : 46, fr6, 26, 1.1);
      const blockH = (nb.ls.length - 1) * nb.lh + nb.s * 0.74 + 50, ty = sy + Math.max(14, (sh - blockH) / 2) + nb.s * 0.74;
      ctx.textAlign = "left"; ctx.fillStyle = CREAM; ctx.font = nb.f; nb.ls.forEach((l, j) => ctx.fillText(l, sx + pad, ty + j * nb.lh));
      ctx.fillStyle = GLOW; ctx.font = itl(30); ctx.fillText(plural(x.n, unit), sx + pad, ty + (nb.ls.length - 1) * nb.lh + 46);
      ctx.fillStyle = CREAM; ctx.globalAlpha = 0.6; ctx.font = br(20, 600); ctx.textAlign = "right"; ctx.fillText(`No. ${i + 1}`, sx + sw - 24, sy + sh - 18); ctx.globalAlpha = 1; ctx.textAlign = "left";
    });
    const end = y1 + n * rowH;
    if (end < 1420) { cluster(ctx, W / 2 + 150, 1680, 1, id); [[150, 1560, 12], [260, 1480, 9], [880, 1500, 10]].forEach(([fx, fy, s]) => firefly(ctx, fx, fy, s * 2.2, 0.9)); }
    return end;
  }
  function fandoms(ctx, st, o, k) {
    const writer = st.kind === "writer";
    heading(ctx, writer ? "Where you wrote" : "Where you lived", 330, k, true);
    subtitle(ctx, `${plural(st.fandoms.length, "fandom")} ${st.year === "all" ? "so far" : "in " + st.year}`, 420);
    rank(ctx, st.fandoms, 470, CREAM, GLOW, { n: 5, label: x => x.short, unit: writer ? "work" : "fic" }, k);
    return C.violet;
  }

  // ── tags: each one a firefly and its words ──
  function tags(ctx, st, o, k) {
    const writer = st.kind === "writer", maxW = W - 2 * M;
    heading(ctx, "Your tags, wrangled", 330, k, true);
    subtitle(ctx, writer ? "The additional tags you used most" : "The additional tags you read most", 420);
    const list = st.tags.slice(0, 14), max = Math.max(1, ...list.map(t => t.n)), rows = []; let row = { items: [], w: 0, s: 0 };
    list.forEach((t, i) => {
      const mk = z => fr(z, i < 3 ? 700 : 600), full = Math.round(36 + 40 * Math.sqrt(t.n / max)), least = Math.max(32, Math.round(full * 0.72));
      let size = full, lab = t.name.length > 60 ? t.name.slice(0, 59) + "…" : t.name;
      ctx.font = mk(size);
      // a long tag gets smaller before it loses any words
      while (ctx.measureText(lab).width + size * 0.7 > maxW && size > least) { size -= 2; ctx.font = mk(size); }
      const dot = size * 0.7;
      while (ctx.measureText(lab).width + dot > maxW && lab.length > 4) lab = lab.slice(0, -2) + "…";
      const w = ctx.measureText(lab).width + dot;
      if (row.items.length && row.w + 34 + w > maxW) { rows.push(row); row = { items: [], w: 0, s: 0 }; }
      row.w += (row.items.length ? 34 : 0) + w; row.s = Math.max(row.s, size); row.items.push({ lab, size, mk, w, dot, i });
    });
    if (row.items.length) rows.push(row);
    // a short list sits nearer the middle of the clearing instead of hugging the heading
    const tall = rows.reduce((h, rw) => h + rw.s * 1.26 + 30, 0);
    let y = 520 + Math.max(0, (1470 - 520 - tall) * 0.4);
    rows.forEach(rw => {
      if (y + rw.s * 0.9 > 1470) return;
      y += rw.s * 0.9; let x = W / 2 - rw.w / 2;
      rw.items.forEach(it => {
        firefly(ctx, x + it.dot * 0.3, y - it.size * 0.3, it.size * 0.56, 1);
        ctx.font = it.mk(it.size); ctx.fillStyle = it.i < 3 ? GLOW : (it.i % 2 ? SOFT : CREAM); ctx.fillText(it.lab, x + it.dot, y);
        x += it.w + 34;
      });
      y += rw.s * 0.36 + 30;
    });
    cluster(ctx, 300, 1640, 1, "tags");
    [[560, 1560, 10], [700, 1500, 13], [820, 1600, 9], [930, 1530, 11]].forEach(([x, y, s]) => firefly(ctx, x, y, s * 2.2, 0.9));
    return C.violet;
  }

  // ── ratings: five kinds of mushroom, each as tall as its count ──
  const KIND = {
    "General Audiences": { P: ["#c8e3a6", "#8dbb68", "#4f7d3a", "#eef6e0"], shape: "bun" },
    "Teen And Up Audiences": { P: ["#fde79a", "#ecc048", "#a97a18", "#fff6d2"], shape: "cone" },
    "Mature": { P: ["#f8c08a", "#e5873a", "#9c4c18", "#fbe2c4"], shape: "parasol" },
    "Explicit": { P: RED_P, shape: "agaric" },
    "Not Rated": { P: ["#e4e0ef", "#aca7c2", "#6b6582", "#f4f2fa"], shape: "bell" }
  };
  function mushroom(ctx, kind, x, y, h, cw, P, seed) {
    if (kind === "agaric") return toadstool(ctx, x, y, h, cw, { P, seed });
    const r = K.rng("mu:" + seed), lw = Math.max(1.6, Math.min(3.5, cw * 0.014)), hw = cw / 2;
    const capH = kind === "bun" ? Math.min(h * 0.55, cw * 0.46) : kind === "parasol" ? Math.min(h * 0.4, cw * 0.28) : kind === "bell" ? Math.min(h * 0.62, cw * 0.95) : Math.min(h * 0.5, cw * 0.78);
    const top = y - h, rim = top + capH;
    ctx.fillStyle = "rgba(6,18,10,0.34)"; ell(ctx, x + cw * 0.03, y + 1, cw * 0.36, Math.max(4, cw * 0.045)); ctx.fill();
    const tw = kind === "bun" ? cw * 0.2 : kind === "parasol" ? cw * 0.06 : cw * 0.1, bw = kind === "bun" ? cw * 0.27 : kind === "parasol" ? cw * 0.1 : cw * 0.13;
    stem(ctx, x, rim, y, tw, bw, capH, lw, kind === "parasol");
    const cap = () => {
      ctx.beginPath();
      if (kind === "bun") { ctx.moveTo(x - hw, rim - capH * 0.12); ctx.bezierCurveTo(x - hw * 1.06, top + capH * 0.1, x - hw * 0.5, top, x, top); ctx.bezierCurveTo(x + hw * 0.5, top, x + hw * 1.06, top + capH * 0.1, x + hw, rim - capH * 0.12); ctx.bezierCurveTo(x + hw * 0.96, rim + capH * 0.1, x - hw * 0.96, rim + capH * 0.1, x - hw, rim - capH * 0.12); }
      else if (kind === "parasol") { ctx.moveTo(x - hw, rim); ctx.quadraticCurveTo(x - hw * 0.55, top + capH * 0.42, x - hw * 0.2, top + capH * 0.3); ctx.quadraticCurveTo(x - hw * 0.12, top, x, top); ctx.quadraticCurveTo(x + hw * 0.12, top, x + hw * 0.2, top + capH * 0.3); ctx.quadraticCurveTo(x + hw * 0.55, top + capH * 0.42, x + hw, rim); ctx.quadraticCurveTo(x, rim + capH * 0.3, x - hw, rim); }
      else if (kind === "cone") { ctx.moveTo(x - hw, rim); ctx.bezierCurveTo(x - hw * 0.9, rim - capH * 0.45, x - hw * 0.3, top + capH * 0.12, x, top); ctx.bezierCurveTo(x + hw * 0.3, top + capH * 0.12, x + hw * 0.9, rim - capH * 0.45, x + hw, rim); ctx.quadraticCurveTo(x, rim + capH * 0.14, x - hw, rim); }
      else { ctx.moveTo(x - hw, rim); ctx.bezierCurveTo(x - hw * 1.05, top + capH * 0.35, x - hw * 0.62, top, x, top); ctx.bezierCurveTo(x + hw * 0.62, top, x + hw * 1.05, top + capH * 0.35, x + hw, rim);
        for (let i = 1; i <= 7; i++) { const xx = x + hw - 2 * hw * i / 7; ctx.lineTo(xx + hw / 7, rim + (i % 2 ? 8 : 0)); ctx.lineTo(xx, rim + (i % 2 ? 0 : 6)); } }
      ctx.closePath();
    };
    if (kind === "bun") { ell(ctx, x, rim - capH * 0.04, hw * 0.88, capH * 0.12); ctx.fillStyle = "#e9d98e"; ctx.fill(); }
    cap(); const cg = ctx.createRadialGradient(x - hw * 0.3, top + capH * 0.3, cw * 0.03, x - hw * 0.1, top + capH * 0.5, cw * 0.7); cg.addColorStop(0, P[0]); cg.addColorStop(0.45, P[1]); cg.addColorStop(1, P[2]); ctx.fillStyle = cg; ctx.fill();
    ctx.save(); cap(); ctx.clip();
    if (kind === "parasol") { ctx.fillStyle = P[2]; ctx.globalAlpha = 0.55; ctx.beginPath(); for (let i = 0; i < 22; i++) { const d = 0.25 + r() * 0.7, px = x + hw * d * (r() < 0.5 ? -1 : 1) * r(), py = top + capH * (0.25 + d * 0.55); ctx.moveTo(px - 6, py); ctx.lineTo(px + 6, py); ctx.lineTo(px, py + 7); ctx.closePath(); } ctx.fill(); ctx.globalAlpha = 1; ell(ctx, x, top + capH * 0.18, hw * 0.16, capH * 0.18); ctx.fillStyle = P[2]; ctx.fill(); }
    if (kind === "bell") { ctx.strokeStyle = "rgba(60,54,80,0.45)"; ctx.lineWidth = Math.max(1.5, cw * 0.015); ctx.beginPath(); for (let i = -5; i <= 5; i++) { const px = x + i / 5 * hw * 0.85; ctx.moveTo(px, rim); ctx.quadraticCurveTo(px * 0.8 + x * 0.2, top + capH * 0.45, x + i / 5 * hw * 0.3, top + capH * 0.12); } ctx.stroke();
      ctx.fillStyle = P[3]; ctx.globalAlpha = 0.8; for (let i = 0; i < 10; i++) { ell(ctx, x + (r() - 0.5) * hw * 1.3, top + capH * (0.3 + r() * 0.6), cw * 0.035, cw * 0.022, r()); ctx.fill(); } ctx.globalAlpha = 1; }
    if (kind === "cone") { ctx.strokeStyle = "rgba(120,80,20,0.35)"; ctx.lineWidth = Math.max(1.2, cw * 0.01); ctx.beginPath(); for (let i = -4; i <= 4; i++) { ctx.moveTo(x + i * hw * 0.04, top + capH * 0.1); ctx.quadraticCurveTo(x + i * hw * 0.16, top + capH * 0.6, x + i * hw * 0.22, rim + 2); } ctx.stroke();
      ctx.fillStyle = "#fff2c2"; ctx.globalAlpha = 0.7; ell(ctx, x, top + capH * 0.08, hw * 0.12, capH * 0.07); ctx.fill(); ctx.globalAlpha = 1; }
    if (kind === "bun") { ctx.fillStyle = "rgba(255,255,240,0.35)"; for (let i = 0; i < 8; i++) { ell(ctx, x + (r() - 0.5) * hw * 1.4, top + capH * (0.2 + r() * 0.5), cw * 0.02, cw * 0.014); ctx.fill(); } }
    ctx.strokeStyle = "rgba(255,248,232,0.3)"; ctx.lineWidth = Math.max(2, cw * 0.02); ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(x, top + capH * 0.95, capH * 0.8, Math.PI * 1.2, Math.PI * 1.4); ctx.stroke();
    ctx.restore();
    cap(); ctx.strokeStyle = "rgba(26,18,11,0.62)"; ctx.lineWidth = lw; ctx.stroke();
    return { top, rim, capH, hw };
  }
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k);
    const list = st.ratings, max = Math.max(1, ...list.map(r => r.n)), colW = (W - 2 * M) / Math.max(5, list.length), gy = 1290;
    mound(ctx, W / 2, gy + 44, 580, 74, "rbank");
    list.forEach((rt, i) => {
      const x = M + colW * (i + 0.5), kd = KIND[rt.name] || KIND["Not Rated"], f = rt.n / max, pct = base ? Math.round(rt.n / base * 100) : 0;
      mushroom(ctx, kd.shape, x, gy, rt.n > 0 ? 150 + 420 * f : 70, rt.n > 0 ? 116 + 84 * f : 76, kd.P, "r" + i);
      stone(ctx, x, gy + 104, colW - 8, 166, "rs" + i, true);
      const nm = K.RSHORT[rt.name] || rt.name, cnt = `${rt.n === 1 ? unit : unit + "s"} · ${pct}%`;
      ctx.textAlign = "center"; ctx.fillStyle = CREAM; sz(ctx, nm, colW - 36, 28, s => br(s, 600), 18); ctx.fillText(nm, x, gy + 64);
      ctx.fillStyle = GLOW; sz(ctx, K.fmt(rt.n), colW - 40, 50, z => fr(z), 26); ctx.fillText(K.fmt(rt.n), x, gy + 120);
      ctx.fillStyle = CREAM; sz(ctx, cnt, colW - 34, 24, s => br(s, 400), 16); ctx.fillText(cnt, x, gy + 156); ctx.textAlign = "left";
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("  ·  ");
    if (cats) { ctx.fillStyle = GLOW; ctx.font = itl(36); ctx.fillText("Categories", M, 1582); ctx.fillStyle = CREAM; ctx.font = fr6(40); K.text(ctx, cats, M, 1640, W - 2 * M, 50, 2); }
    return C.ink;
  }

  // ── months: a fairy ring of twelve toadstools, each as tall as its month, the month and count painted on its cap ──
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), max = Math.max(0, ...ms), b = max > 0 ? ms.indexOf(max) : -1, all = st.year === "all";
    heading(ctx, all ? "Month by month" : "Your reading year", 330, k, true);
    const sub = b < 0 ? K.lx("No visit dates to sort by month.") : `${all ? "Across the years, " : ""}${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`;
    ctx.fillStyle = CREAM; const fl = fitBlock(ctx, sub, W - 2 * M, 2, 100, 40, itl, 30, 1.2);
    fl.ls.forEach((l, i) => ctx.fillText(l, M, 408 + i * fl.lh));
    note(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), 408 + (fl.ls.length - 1) * fl.lh + 52, 3);
    const cx = W / 2, cy = 1236, rx = 392, ry = 326;
    // the ring of lusher grass the toadstools grow on, and the glow where the fairies dance
    glowAt(ctx, cx, cy + 10, rx * 0.95, ry * 0.85, 0.42);
    ctx.save(); ctx.lineWidth = 74; ctx.strokeStyle = "rgba(12,32,14,0.5)"; ell(ctx, cx, cy + 10, rx, ry); ctx.stroke();
    ctx.lineWidth = 34; ctx.strokeStyle = "rgba(104,160,72,0.3)"; ell(ctx, cx, cy, rx, ry); ctx.stroke(); ctx.restore();
    const rg = K.rng("ring-grass"); ctx.fillStyle = "rgba(120,176,80,0.75)"; ctx.beginPath();
    for (let i = 0; i < 64; i++) { const a = i / 64 * TAU + rg() * 0.05, gx = cx + Math.cos(a) * (rx + (rg() - 0.5) * 44), gy = cy + Math.sin(a) * (ry + (rg() - 0.5) * 36), hh = 14 + rg() * 16, ln = (rg() - 0.5) * 10;
      ctx.moveTo(gx - 3, gy); ctx.quadraticCurveTo(gx + ln * 0.3, gy - hh * 0.6, gx + ln, gy - hh); ctx.quadraticCurveTo(gx + ln * 0.3 + 2, gy - hh * 0.5, gx + 3, gy); }
    ctx.fill();
    [[cx - 130, cy - 70, 14], [cx + 70, cy - 130, 11], [cx + 150, cy + 10, 13], [cx - 20, cy + 60, 10], [cx - 210, cy + 50, 9], [cx + 10, cy - 30, 16]].forEach(([x, y, s]) => firefly(ctx, x, y, s * 2, 0.95));
    dew(ctx, cx - 70, cy + 130, 9); dew(ctx, cx + 120, cy + 110, 7);
    const items = ms.map((n, i) => { const a = -Math.PI / 2 + (i + 0.5) * Math.PI / 6, sn = Math.sin(a); return { i, n, x: cx + rx * Math.cos(a), y: cy + ry * sn, s: 0.82 + 0.18 * (1 + sn) / 2 }; }).sort((p, q) => p.y - q.y);
    items.forEach(it => {
      const f = max ? it.n / max : 0, s = it.s, busy = it.i === b, cw = 152 * s, capH = 88 * s, mon = K.MONTHS[it.i].toUpperCase();
      ctx.textAlign = "center";
      if (it.n > 0) {
        const h = capH + (20 + 90 * f) * s, top = it.y - h, rim = top + capH;
        toadstool(ctx, it.x, it.y, h, cw, { gold: busy, seed: "m" + it.i, capH, spots: 7, hl: -0.66, skirt: false, avoid: [it.x - cw * 0.34, top + capH * 0.14, it.x + cw * 0.34, rim + 4] });
        if (busy) { sparkle(ctx, it.x - cw * 0.6, top + 2, 24 * s); sparkle(ctx, it.x + cw * 0.62, top + capH * 0.3, 17 * s); }
        const tc = busy ? INK : CREAM, sh = busy ? SHADE_G : SHADE;
        ctx.font = br(19 * s, 600); ctx.fillStyle = tc; spaced(ctx, mon, it.x, top + capH * 0.43, 2.5 * s, "center");
        sz(ctx, K.fmt(it.n), cw * 0.74, 46 * s, z => fr(z), 18); lift(ctx, K.fmt(it.n), it.x, rim - capH * 0.07, tc, 2.4 * s, sh);
      } else { // nothing came up: a bare sprout behind a little stone that says 0
        sprout(ctx, it.x + 26 * s, it.y - 26 * s, s);
        stone(ctx, it.x, it.y, 140 * s, 88 * s, "m0" + it.i, true);
        ctx.fillStyle = CREAM; ctx.font = br(18 * s, 600); spaced(ctx, mon, it.x, it.y - 14 * s, 2.5 * s, "center");
        ctx.font = fr(44 * s); ctx.fillText("0", it.x, it.y + 32 * s);
      }
      ctx.textAlign = "left";
    });
    return C.violet;
  }

  // ── one work: its title on a sign hanging from a branch, its number painted on a toadstool ──
  function workCard(ctx, k, head, w, o) {
    const yh = heading(ctx, head, 330, k), by = Math.max(476, yh + 52);
    branch(ctx, by);
    const sx = 104, sw = W - 208, sy = by + 60;
    const tl = fitBlock(ctx, w.t, sw - 110, o.lines, o.lines * 66, 56, itl, 36, 1.18), subs = o.sub.filter(s => s && s[0]);
    const sh = 50 + (tl.ls.length - 1) * tl.lh + tl.s * 0.8 + subs.length * 52 + 46;
    rope(ctx, sx + 90, by + 8, sx + 90, sy + 22); rope(ctx, sx + sw - 90, by + 2, sx + sw - 90, sy + 22);
    board(ctx, sx, sy, sw, sh, { seed: "work" + k.id, nails: [sx + 90, sx + sw - 90], nailY: sy + 22 });
    ctx.textAlign = "center"; ctx.fillStyle = CREAM; ctx.font = tl.f;
    let ty = sy + 50 + tl.s * 0.8; tl.ls.forEach((l, i) => ctx.fillText(l, W / 2, ty + i * tl.lh)); ty += (tl.ls.length - 1) * tl.lh + 54;
    subs.forEach(([str, font, col]) => { ctx.font = font; ctx.fillStyle = col; ctx.fillText(K.lines(ctx, str, sw - 110, 1)[0] || "", W / 2, ty); ty += 52; });
    // the toadstool and its number
    const ctop = sy + sh + 66, avail = o.footMax - ctop, capH = Math.max(150, Math.min(250, avail * 0.6)), foot = Math.max(ctop + capH + 50, o.footMax), cw = Math.min(660, capH * 2.5), rim = ctop + capH;
    ctx.font = fr(170); const bs = sz(ctx, o.big, cw * 0.7, Math.min(170, capH * 0.7), z => fr(z), 56), bw = ctx.measureText(o.big).width;
    fern(ctx, W / 2 - cw * 0.62, foot + 10, 260, -1.95, -0.5, "#2f5f2e", 0.18); fern(ctx, W / 2 + cw * 0.6, foot + 10, 230, -1.2, 0.55, "#2f5f2e", 0.18);
    tuft(ctx, W / 2, foot, cw * 0.6);
    toadstool(ctx, W / 2, foot, foot - ctop, cw, { gold: o.gold, seed: "big" + k.id, capH, spots: 14, hl: -0.7, avoid: [W / 2 - bw / 2 - 26, rim - capH * 0.2 - bs * 0.74 - 20, W / 2 + bw / 2 + 26, rim + 20] });
    toadstool(ctx, W / 2 + cw * 0.46, foot + 8, Math.min(150, (foot - ctop) * 0.4), 96, { gold: !o.gold, seed: "small" + k.id, lean: 0.12, spots: 4 });
    ctx.textAlign = "center"; ctx.font = fr(bs); lift(ctx, o.big, W / 2, rim - capH * 0.2, o.gold ? INK : CREAM, 6, o.gold ? SHADE_G : SHADE);
    let y = foot + 76;
    if (o.unit) { ctx.fillStyle = CREAM; sz(ctx, o.unit, W - 2 * M, 52, fr6, 30); ctx.fillText(o.unit, W / 2, y); y += 62; }
    if (o.line) { ctx.fillStyle = CREAM; const ll = fitBlock(ctx, o.line, W - 2 * M, 2, 100, o.unit ? 38 : 46, o.unit ? itl : fr6, 28, 1.25); ll.ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * ll.lh)); }
    ctx.textAlign = "left";
    if (o.note) note(ctx, o.note, 1646);
  }
  function reread(ctx, st, o, k) {
    const w = st.reread;
    workCard(ctx, k, "The one you couldn't put down", w, {
      lines: 4, footMax: 1500, big: `${K.fmt(w.v)}×`, line: w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!",
      sub: [["by " + (w.a || []).join(", "), lit(36), CREAM], [(w.f || []).map(shortF).join(", "), br(32, 600), GLOW], [`${K.fmt(w.w)} words`, lit(32), SOFT]]
    });
    return C.violet;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    workCard(ctx, k, "Your most-read work", w, {
      lines: 3, footMax: 1350, big: K.fmt(w.h), unit: w.h === 1 ? "hit" : "hits", line: `${K.fmt(w.k)} kudos · ${plural(w.cm, "comment thread")} · ${plural(w.b, "bookmark")}`,
      note: st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`,
      sub: [[fandomLine(w), br(32, 600), GLOW]]
    });
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved;
    workCard(ctx, k, "The one they loved most", w, {
      lines: 3, footMax: 1350, gold: true, big: String(Math.round(w.k / w.h * 1000) / 10), unit: "kudos per 100 hits", line: `Across all the works on these cards, it was ${st.kph}.`,
      note: "Works with fewer than 100 hits are left out.", sub: [[fandomLine(w), br(32, 600), GLOW]]
    });
    return C.violet;
  }

  // ── the long haul: the word count on a fallen log, the share of works in progress on a slab ──
  function log(ctx, x, y, w, h) {
    const r = K.rng("log"), ex = x + h * 0.3, er = h * 0.3;
    ctx.fillStyle = "rgba(4,12,7,0.42)"; ell(ctx, x + w / 2 + 12, y + h + 4, w * 0.52, 18); ctx.fill();
    const body = () => { ctx.beginPath(); ctx.moveTo(ex, y); ctx.lineTo(x + w - h * 0.25, y); ctx.ellipse(x + w - h * 0.25, y + h / 2, h * 0.25, h / 2, 0, -Math.PI / 2, Math.PI / 2); ctx.lineTo(ex, y + h); ctx.closePath(); };
    body(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#7d5636"); g.addColorStop(0.25, WOOD); g.addColorStop(1, "#3e2816"); ctx.fillStyle = g; ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.strokeStyle = "rgba(24,13,5,0.4)"; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 1; i < 8; i++) { let gx = ex; const gy = y + h * i / 8; ctx.moveTo(gx, gy); while (gx < x + w) { const nx = gx + 60 + r() * 120; ctx.quadraticCurveTo((gx + nx) / 2, gy + (r() - 0.5) * 12, nx, gy + (r() - 0.5) * 4); gx = nx; } }
    ctx.stroke();
    ctx.fillStyle = MOSS; ctx.beginPath(); for (let i = 0; i < 34; i++) { const mx = ex + r() * (w - h * 0.5), my = y + 4 + r() * 12, mr = 8 + r() * 12; ctx.moveTo(mx + mr, my); ctx.arc(mx, my, mr, 0, TAU); } ctx.fill();
    ctx.restore();
    body(); ctx.strokeStyle = "rgba(16,9,3,0.85)"; ctx.lineWidth = 3; ctx.stroke();
    ell(ctx, ex, y + h / 2, er, h / 2); ctx.fillStyle = "#c79a62"; ctx.fill();
    ctx.strokeStyle = "rgba(122,80,40,0.6)"; ctx.lineWidth = 2.5; for (let i = 1; i <= 5; i++) { ell(ctx, ex + 2, y + h / 2 + 2, er * i / 6, h / 2 * i / 6); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(ex - er * 0.1, y + h / 2); ctx.lineTo(ex - er * 0.7, y + h * 0.3); ctx.stroke();
    ell(ctx, ex, y + h / 2, er, h / 2); ctx.strokeStyle = BARK; ctx.lineWidth = 9; ctx.stroke();
  }
  function longhaul(ctx, st, o, k) {
    const w = st.longest, wip = Math.round(st.wipShare * 100);
    heading(ctx, "The long haul", 330, k, true);
    subtitle(ctx, st.year === "all" ? "Your longest fic" : "Your longest fic this year", 420);
    const lx = 96, ly = 470, lw = W - 192, lh = 230;
    log(ctx, lx, ly, lw, lh);
    toadstool(ctx, lx + lw - 150, ly + 26, 110, 86, { seed: "log1", lean: 0.1, spots: 4 });
    toadstool(ctx, lx + lw - 84, ly + 22, 70, 58, { gold: true, seed: "log2", lean: 0.2, spots: 2 });
    const num = K.fmt(w.w), mid = lx + lh * 0.6 + (lw - lh * 0.6) / 2;
    ctx.textAlign = "center"; const ns = sz(ctx, num, lw - lh * 0.6 - 120, 184, z => fr(z), 70); lift(ctx, num, mid, ly + lh / 2 + ns * 0.36, CREAM, 6, SHADE_W);
    ctx.fillStyle = CREAM; ctx.font = itl(48); ctx.fillText("words", W / 2, ly + lh + 76);
    ctx.textAlign = "left";
    const tl = fitBlock(ctx, w.t, W - 2 * M, 3, 3 * 64, 54, itl, 36, 1.18); let y = ly + lh + 168;
    ctx.fillStyle = CREAM; tl.ls.forEach((l, i) => ctx.fillText(l, M, y + i * tl.lh)); y += (tl.ls.length - 1) * tl.lh + 56;
    ctx.fillStyle = GLOW; ctx.font = lit(36); ctx.fillText(K.lines(ctx, "by " + (w.a || []).join(", "), W - 2 * M, 1)[0], M, y);
    const sy = Math.max(y + 60, 1150), sh = 400, sx = M, sw = W - 2 * M;
    slab(ctx, sx, sy, sw, sh, "wip");
    ctx.fillStyle = GLOW; ctx.font = fr(132); ctx.fillText(`${wip}%`, sx + 56, sy + 150);
    ctx.fillStyle = CREAM; ctx.font = fr6(40); K.text(ctx, "of your fics were still works in progress. Brave.", sx + 56, sy + 226, sw - 112, 50, 2);
    ctx.font = lit(32); ctx.fillStyle = SOFT; ctx.fillText(K.lines(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, sw - 112, 1)[0], sx + 56, sy + 350);
    return C.violet;
  }

  // ── the reader type: on a sign hanging above the fairy door ──
  function type(ctx, st, o, k) {
    const t = st.type, writer = st.kind === "writer", name = t.name.replace(/^The /, "");
    ctx.fillStyle = CREAM; ctx.textAlign = "left"; ctx.font = fr6(52); ctx.fillText(writer ? "Your writer type" : "Your reader type", M, 326);
    branch(ctx, 396);
    const sx = 116, sw = W - 232, sy = 452, nb = fitBlock(ctx, name, sw - 100, 3, 3 * 118, 116, z => fr(z), 56, 1.02);
    const sh = 92 + (nb.ls.length - 1) * nb.lh + nb.s * 0.74 + 48;
    rope(ctx, sx + 90, 410, sx + 90, sy + 22); rope(ctx, sx + sw - 90, 402, sx + sw - 90, sy + 22);
    board(ctx, sx, sy, sw, sh, { seed: "type", nails: [sx + 90, sx + sw - 90], nailY: sy + 22 });
    ctx.textAlign = "center"; ctx.fillStyle = CREAM; ctx.font = itl(46); ctx.fillText("The", W / 2, sy + 70);
    ctx.font = fr(nb.s); nb.ls.forEach((l, i) => lift(ctx, l, W / 2, sy + 92 + nb.s * 0.74 + i * nb.lh, GLOW, 4, SHADE_W));
    // the fairy door in a stump below the sign
    const stTop = sy + sh + 120, stBot = 1300, dh = Math.max(120, Math.min(250, stBot - stTop - 40));
    glowAt(ctx, W / 2, (stTop + stBot) / 2, 420, 260, 0.35);
    stump(ctx, W / 2, stTop, stBot, 460);
    door(ctx, W / 2, stBot - 6, dh * 0.66, dh);
    toadstool(ctx, W / 2 + 300, stBot + 12, 130, 104, { seed: "ty1", lean: 0.1 });
    toadstool(ctx, W / 2 + 384, stBot + 16, 84, 70, { gold: true, seed: "ty2", lean: 0.2, spots: 3 });
    ctx.strokeStyle = IRON; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(W / 2 - 330, stBot + 14); ctx.lineTo(W / 2 - 330, stBot - 150); ctx.quadraticCurveTo(W / 2 - 330, stBot - 176, W / 2 - 300, stBot - 176); ctx.quadraticCurveTo(W / 2 - 274, stBot - 176, W / 2 - 274, stBot - 160); ctx.stroke();
    lantern(ctx, W / 2 - 274, stBot - 160, 0.9);
    fern(ctx, W / 2 - 420, stBot + 20, 240, -1.7, -0.5, "#2f5f2e", 0.18);
    [[W / 2 - 160, stTop - 60, 12], [W / 2 + 190, stTop - 30, 10], [W / 2 + 60, stTop - 90, 9]].forEach(([x, y, s]) => firefly(ctx, x, y, s * 2.2, 0.9));
    // what it means
    ctx.fillStyle = CREAM; const ll = fitBlock(ctx, t.line, W - 2 * M, 4, 4 * 58, 44, itl, 32, 1.28); let y = stBot + 100;
    ll.ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * ll.lh)); y += (ll.ls.length - 1) * ll.lh + 70;
    if (t.traits && t.traits.length) { ctx.fillStyle = GLOW; const tr = fitBlock(ctx, "With a side of: " + t.traits.join(", "), W - 2 * M, 2, 96, 36, s => br(s, 600), 26, 1.3); tr.ls.forEach((l, i) => ctx.fillText(l, W / 2, Math.min(y, 1690 - (tr.ls.length - 1) * tr.lh) + i * tr.lh)); }
    ctx.textAlign = "left";
    return C.violet;
  }

  // ── the summary: an AO3-style work header on a little notice board with a roof ──
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all";
    ctx.textAlign = "center"; ctx.fillStyle = CREAM; ctx.font = itl(44);
    ctx.fillText(writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), W / 2, 256);
    const bx = 86, bw = W - 172, by = 326, bh = 1330;
    [bx + 80, bx + bw - 80].forEach(px => post(ctx, px, by + bh - 40, GROUND + 16, 34));
    board(ctx, bx, by, bw, bh, { seed: "notice", nails: [bx + 30, bx + bw - 30], nailY: by + 34 });
    roof(ctx, bx - 30, by - 54, bw + 60, 72);
    lights(ctx, bx - 14, by + 18, bx + bw + 14, by + 18, 14, 13, 7);
    const L = bx + 50, R = bx + bw - 50, kw = 262; let y = by + 128;
    const row = (key, v) => { if (!v) return; ctx.textAlign = "left"; ctx.fillStyle = GLOW; ctx.font = br(30, 600); ctx.fillText(key, L, y); ctx.fillStyle = CREAM; ctx.font = one(v, lit)(34); const ny = K.text(ctx, v, L + kw, y, R - L - kw, 44, 3); y = Math.max(ny, y + 44) + 20; };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "");
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.strokeStyle = TWINE; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(L, y - 4); ctx.lineTo(R, y - 4); ctx.stroke(); ctx.setLineDash([]);
    y += 78;
    const nm = fitBlock(ctx, `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`, R - L, 2, 150, 64, z => fr(z), 34, 1.1);
    ctx.fillStyle = CREAM; nm.ls.forEach((l, i) => ctx.fillText(l, L, y + i * nm.lh)); y += (nm.ls.length - 1) * nm.lh + 56;
    ctx.font = itl(36); ctx.fillStyle = SOFT; ctx.fillText(K.lines(ctx, `${writer ? "Writer" : "Reader"} type: ${st.type.name.replace(/^The /, "")}`, R - L, 1)[0], L, y); y += 96;
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    const colW = (R - L) / 2, rowH = Math.min(120, (by + bh - 40 - y) / 2);
    stats.forEach(([key, v], i) => { const x = L + (i % 2) * colW, yy = y + Math.floor(i / 2) * rowH; ctx.fillStyle = GLOW; ctx.font = br(28, 600); ctx.fillText(key + ":", x, yy); ctx.fillStyle = CREAM; sz(ctx, v, colW - 24, 56, z => fr(z), 30); ctx.fillText(v, x, yy + 60); });
    return C.violet;
  }

  // ── what your readers did: each number on a toadstool cap, the caps stepping left and right ──
  function wreach(ctx, st, o, k) {
    heading(ctx, "Your readers showed up", 330, k);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    const y0 = 486, yEnd = st.userSubs ? 1476 : 1560, rowH = (yEnd - y0) / rows.length;
    rows.forEach(([n, label], i) => {
      const left = i % 2 === 0, cx = left ? 318 : W - 318, foot = y0 + (i + 1) * rowH - 6, h = rowH - 4, cw = 430, capH = Math.min(150, rowH * 0.62), top = foot - h, rim = top + capH, gold = i === 1;
      const num = K.fmt(n); ctx.textAlign = "center"; const ns = sz(ctx, num, cw * 0.7, Math.min(104, capH * 0.8), z => fr(z), 36), nw = ctx.measureText(num).width;
      tuft(ctx, cx, foot, 200);
      toadstool(ctx, cx, foot, h, cw, { gold, seed: "wr" + i, capH, spots: 9, hl: -0.72, skirt: false, avoid: [cx - nw / 2 - 20, rim - capH * 0.16 - ns * 0.74 - 14, cx + nw / 2 + 20, rim + 8] });
      ctx.font = fr(ns); lift(ctx, num, cx, rim - capH * 0.16, gold ? INK : CREAM, 4, gold ? SHADE_G : SHADE);
      ctx.textAlign = left ? "left" : "right"; ctx.fillStyle = CREAM; const lx = left ? cx + cw / 2 + 28 : cx - cw / 2 - 28;
      sz(ctx, label, W - 2 * M - (318 - M) - cw / 2 - 28, 52, fr6, 28); ctx.fillText(label, lx, top + capH * 0.66);
    });
    ctx.textAlign = "left";
    if (st.userSubs) { ctx.fillStyle = CREAM; ctx.font = itl(44); K.text(ctx, `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, 1546, W - 2 * M, 54, 2); }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, 1646);
    return C.violet;
  }

  F.addStyle("fairy", {
    label: "Fairy Garden",
    files: [["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }]],
    // ink and violet are the dusk woodland (cream text sits on them); the light slots are cream, lamplight, toadstool pink, moss and mist
    c: { ink: "#14281f", violet: "#1d4140", paper: "#f7efd8", sun: "#f8dc8a", coral: "#f3bfae", mint: "#d3e6c4", lilac: "#e4ece0", hot: "#a3302a" },
    font(size, weight, role, italic) {
      if (role === "serif" || italic) return itl(size);
      if (weight >= 800) return fr(size * 0.98, 700);
      if (weight >= 600) return fr6(size * 0.94);
      return `400 ${Math.round(size * 0.96)}px ${SANS}`;
    },
    heading,
    frame,
    over(ctx) { const g = ctx.createRadialGradient(W / 2, H * 0.46, 540, W / 2, H * 0.46, 1250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(3,10,6,0.26)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); },
    mark(ctx, x, y, s) { toadstool(ctx, x + s, y + s * 2, s * 2, s * 1.8, { seed: "mark", spots: 3, skirt: false }); },
    // a dark fill gets a wooden board; a light one a pale birch label, so dark text on it still reads
    panel(ctx, x, y, w, h, fill) {
      if (fill === C.ink || fill === C.violet) return board(ctx, x, y, w, h, { seed: "panel" });
      ctx.save(); ctx.translate(7, 10); ctx.fillStyle = "rgba(4,12,7,0.4)"; rr(ctx, x, y, w, h, 14); ctx.fill(); ctx.restore();
      rr(ctx, x, y, w, h, 14); ctx.fillStyle = "#f3ead2"; ctx.fill(); ctx.strokeStyle = WOODD; ctx.lineWidth = 4; ctx.stroke();
    },
    rank,
    cards: { cover, wcover: cover, numbers, wwords, fandoms, wfandoms: fandoms, tags, ratings, reread, longhaul, months, type, summary, wsummary: summary, wreach, wtop, wloved }
  });
})();
