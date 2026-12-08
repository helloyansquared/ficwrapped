/* Mermaid: every card is under the sea in mermaid colours. A full-bleed field of overlapping fish scales (one cached
   tile, glazed light and dark over an aqua-teal to blue-violet gradient), soft light rays from above, clear bubbles
   rising. Big numbers sit in fan scallop shells and on frosted sea glass, ranked lists are bubbles sized by their
   counts with the names on sea-glass pebbles, the months are a bed of twelve shells, the ratings five tinted shells,
   the reader type lies in an open clam with a single pearl. Generic sea motifs drawn here with paths; no character,
   brand or product. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2, HALF = 1.04;
  const DISP = "Fraunces, Literata, 'Bricolage Grotesque', serif";
  const SCRIPT = "Pacifico, 'Bricolage Grotesque', cursive";
  const BODY = "'Bricolage Grotesque', system-ui, sans-serif";
  const SERIF = "Literata, 'Bricolage Grotesque', serif";
  // type colours: cream on the water, deep sea ink on glass and shell; sea-glass tints; coral and sand accents
  const CREAM = "#fff5e4", DEEP = "#10304a", DEEP2 = "#24436b";
  const FOAM = "#d8f3eb", AQUA = "#cde9f2", LAVG = "#e3def6", BLUSH = "#fde3da", SANDG = "#f6e8ca";
  const GLASS = [FOAM, AQUA, LAVG, BLUSH, SANDG];
  const CORAL = "#ff8a72", CORAL_D = "#a5382b", PEARL = "#fbf4ef";
  // shell colours: [hinge, body, rim, rib]
  const SH = {
    cream: ["#d6a274", "#fdebdc", "#ffd7c3", "#c27a60"], pink: ["#d38e80", "#fde3de", "#f8c3c2", "#bb625d"],
    coral: ["#c35f4a", "#ffcbb9", "#ffa287", "#ad4636"], sand: ["#b99c78", "#f3e7d2", "#e7d5b3", "#a2845f"],
    lilac: ["#a48db6", "#eee6f9", "#dbcef0", "#8b73a3"]
  };
  // the water behind each card colour: [top-left, middle, bottom-right, slant]. Aqua-teal to blue-violet, mid value
  const FIELD = {
    ink: ["#16708a", "#255193", "#3a3c88", 0.35], violet: ["#1b7f96", "#2f60a6", "#4b47a1", 0.25],
    paper: ["#198698", "#296eaa", "#4552a6", 0.2], sun: ["#1d8a9c", "#2e72ad", "#4858a8", 0.3],
    coral: ["#1b7e97", "#3461aa", "#5549a2", 0.15], mint: ["#17829a", "#2868a8", "#3f4fa0", 0.4],
    lilac: ["#2977a6", "#3e5fae", "#5a4ba6", 0.25]
  };

  // ── type ──
  // Sizes snap to a short ladder (2 px steps up to 40, 4 px up to 100, 8 px above). Every size a font is first set at
  // costs the browser a font set-up (about 1 ms each, 4 ms on a slow phone), so fitting jumps straight to the size it
  // needs, measured once at the largest size, instead of trying sizes one by one.
  const LAD = s => s <= 40 ? 2 : s <= 100 ? 4 : 8;
  const QR = s => { const st = LAD(s); return Math.max(8, Math.round(s / st) * st); };
  const QF = s => { let q = QR(s); while (q > s && q > 8) q -= LAD(q - 0.001); return q; };
  const disp = (s, w) => `${w || 700} ${QR(s)}px ${DISP}`, disp6 = s => disp(s, 600);
  const script = s => `${QR(s)}px ${SCRIPT}`;
  const body = (s, w) => `${w || 400} ${QR(s)}px ${BODY}`, body6 = s => body(s, 600);
  const ital = s => `italic ${QR(s)}px ${SERIF}`;
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  const glyphs = s => String(s).match(/\P{M}\p{M}*/gu) || [];
  // the largest ladder size (down to min) at which str fits in maxW; the font is left set at it
  function fitF(ctx, str, maxW, size, f, min) {
    let s = QF(size); ctx.font = f(s); const w = ctx.measureText(str).width;
    if (w <= maxW) return s;
    s = Math.max(QR(min || 20), QF(s * maxW / w * 0.99)); ctx.font = f(s); return s;
  }
  // word wrap without cutting words: how many lines, and whether every word fits on a line by itself
  function wraps(ctx, str, maxW) {
    const words = String(str).split(/\s+/); let n = 1, cur = "", ok = true;
    for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // step a font down the ladder until str wraps into at most n lines with no word cut (or min is reached), then give
  // back the lines. Widths are measured once, at the starting size, and scaled
  function fitLines(ctx, str, maxW, n, size, f, min) {
    const s0 = QF(size); let s = s0; ctx.font = f(s0);
    for (;;) { const w = wraps(ctx, str, maxW * s0 / s); if ((w.n <= n && w.ok) || s <= min) break; s = QF(s - 0.5); }
    ctx.font = f(s); return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  // one size for a set of strings: the largest ladder size (down to min) at which every one of them fits in maxW
  function oneSize(ctx, strs, maxW, size, f, min) {
    const s0 = QF(size); ctx.font = f(s0); const w = Math.max(1, ...strs.map(t => ctx.measureText(t).width));
    return w <= maxW ? s0 : Math.max(QR(min || 20), QF(s0 * maxW / w * 0.99));
  }
  function draw1(ctx, str, x, y, maxW) { if (maxW) ctx.fillText(str, x, y, maxW); else ctx.fillText(str, x, y); }
  // centred lines; returns the baseline under the last one
  function ctext(ctx, str, x, y, maxW, lh, n) {
    const ls = K.lines(ctx, str, maxW, n || 9), al = ctx.textAlign; ctx.textAlign = "center";
    ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); ctx.textAlign = al; return y + ls.length * lh;
  }
  // type on the open water: a soft dark halo under the letters keeps them clear of the scales
  function say(ctx, str, x, y, maxW, hw) {
    ctx.save(); ctx.lineJoin = "round"; ctx.lineWidth = hw || 8; ctx.strokeStyle = "rgba(8,22,58,0.45)";
    if (maxW) ctx.strokeText(str, x, y, maxW); else ctx.strokeText(str, x, y);
    ctx.restore(); draw1(ctx, str, x, y, maxW);
  }
  function sayLines(ctx, str, x, y, maxW, lh, n, hw) { const ls = K.lines(ctx, str, maxW, n || 9); ls.forEach((l, i) => say(ctx, l, x, y + i * lh, maxW, hw)); return y + ls.length * lh; }
  // letter-spaced capitals, one character at a time (no ctx.letterSpacing on iPhone)
  function spaced(ctx, str, x, y, gap, halo) {
    const gs = glyphs(str), ws = gs.map(g => ctx.measureText(g).width), tot = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, gs.length - 1), al = ctx.textAlign;
    ctx.textAlign = "left"; let cx = x - tot / 2;
    gs.forEach((g, i) => { if (halo) say(ctx, g, cx, y, 0, halo); else ctx.fillText(g, cx, y); cx += ws[i] + gap; });
    ctx.textAlign = al; return tot;
  }

  // ── the scales: one tile, drawn once. Rows go down from the bottom up so each row covers the tops of the row below,
  // in grey; then the grey turns into two glazes, pale aqua above mid-grey and deep indigo below it, so the same tile
  // lies over any of the water gradients ──
  let SCALE = null;
  function scaleTile() {
    if (SCALE) return SCALE;
    const r = 52, s = 44, tw = 2 * r, th = 2 * s;
    const c = document.createElement("canvas"); c.width = tw; c.height = th; const g = c.getContext("2d");
    g.fillStyle = "#808080"; g.fillRect(0, 0, tw, th);
    for (let j = 3; j >= -2; j--) {
      const cy = j * s, off = ((j % 2) + 2) % 2 ? r : 0;
      for (let i = -1; i <= 2; i++) {
        const cx = i * 2 * r + off, gr = g.createLinearGradient(0, cy - r, 0, cy + r);
        gr.addColorStop(0, "#404040"); gr.addColorStop(0.42, "#747474"); gr.addColorStop(0.8, "#a0a0a0"); gr.addColorStop(1, "#b4b4b4");
        g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
        g.lineWidth = 3; g.strokeStyle = "#d4d4d4"; g.beginPath(); g.arc(cx, cy, r - 4.5, 0.16 * Math.PI, 0.84 * Math.PI); g.stroke();
        g.lineWidth = 2.5; g.strokeStyle = "#3a3a3a"; g.beginPath(); g.arc(cx, cy, r - 1.2, 0, TAU); g.stroke();
      }
    }
    const d = g.getImageData(0, 0, tw, th), p = d.data;
    for (let q = 0; q < p.length; q += 4) {
      const v = p[q] - 128;
      if (v >= 0) { p[q] = 206; p[q + 1] = 255; p[q + 2] = 246; p[q + 3] = Math.min(255, Math.round(v * 1.4)); }
      else { p[q] = 10; p[q + 1] = 14; p[q + 2] = 58; p[q + 3] = Math.min(255, Math.round(-v * 1.3)); }
    }
    g.putImageData(d, 0, 0);
    return (SCALE = c);
  }
  // frosted sea glass: a fine grain, drawn once
  let FROST = null;
  function frostTile() {
    if (FROST) return FROST;
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), d = g.createImageData(64, 64), r = K.rng("mermaid-frost");
    for (let i = 0; i < d.data.length; i += 4) {
      const v = r();
      if (v > 0.84) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = Math.round((v - 0.84) * 800); }
      else if (v < 0.07) { d.data[i] = 30; d.data[i + 1] = 70; d.data[i + 2] = 90; d.data[i + 3] = Math.round((0.07 - v) * 600); }
    }
    g.putImageData(d, 0, 0); return (FROST = c);
  }

  // ── the water ──
  function field(ctx, k) {
    const f = FIELD[k.slot] || FIELD.violet, r = k.rnd;
    const g = ctx.createLinearGradient(0, 0, W * f[3], H); g.addColorStop(0, f[0]); g.addColorStop(0.5, f[1]); g.addColorStop(1, f[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // the sheen that moves over a tail: an aqua band and a fainter rose one
    const sh = ctx.createLinearGradient(W, 0, 0, H * 0.95);
    sh.addColorStop(0, "rgba(140,255,236,0)"); sh.addColorStop(0.28, "rgba(140,255,236,0.13)"); sh.addColorStop(0.46, "rgba(140,255,236,0)");
    sh.addColorStop(0.64, "rgba(255,176,220,0.08)"); sh.addColorStop(0.82, "rgba(255,176,220,0)");
    ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
    ctx.save(); const ox = Math.floor(r() * 104), oy = Math.floor(r() * 88); ctx.translate(-ox, -oy);
    ctx.fillStyle = ctx.createPattern(scaleTile(), "repeat"); ctx.fillRect(0, 0, W + ox, H + oy); ctx.restore();
    // open water: deeper and calmer at the top, where the title goes, and at the foot, where the notes go
    const v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, "rgba(9,24,62,0.62)"); v.addColorStop(0.13, "rgba(9,24,62,0.46)"); v.addColorStop(0.21, "rgba(9,24,62,0.3)"); v.addColorStop(0.32, "rgba(9,24,62,0)");
    v.addColorStop(0.8, "rgba(9,24,62,0)"); v.addColorStop(0.855, "rgba(9,24,62,0.44)"); v.addColorStop(0.92, "rgba(9,24,62,0.58)"); v.addColorStop(1, "rgba(9,24,62,0.74)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // light from the surface, slanting down
    const lg = ctx.createLinearGradient(0, 0, 0, 1400); lg.addColorStop(0, "rgba(206,255,246,0.15)"); lg.addColorStop(1, "rgba(206,255,246,0)");
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const x0 = 170 + i * 250 + (r() - 0.5) * 110, w0 = 34 + r() * 46, x1 = x0 - 260 + r() * 120, w1 = w0 * (2.4 + r() * 1.2);
      ctx.moveTo(x0 - w0 / 2, 0); ctx.lineTo(x0 + w0 / 2, 0); ctx.lineTo(x1 + w1 / 2, 1400); ctx.lineTo(x1 - w1 / 2, 1400); ctx.closePath();
    }
    ctx.fillStyle = lg; ctx.fill();
  }
  // little bubbles rising up both margins (rings of uneven size, staggered)
  function sideBubbles(ctx, k) {
    const r = k.rnd, rings = [];
    [0, 1].forEach(side => {
      let y = 1720 - r() * 160, i = 0;
      while (y > 250) { const rad = i % 3 === 0 ? 11 + r() * 13 : 4 + r() * 7; rings.push([(side ? W - 44 : 44) + Math.sin(y / 85 + side * 2.4) * 15 + (r() - 0.5) * 8, y, rad]); y -= 60 + r() * 150; i++; }
    });
    ringsDraw(ctx, rings);
  }
  // bold: the rings that count something (one per visit) get a heavier rim than the ones that are only water
  function ringsDraw(ctx, rings, bold) {
    ctx.save(); ctx.beginPath(); rings.forEach(([x, y, rad]) => { ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, TAU); });
    ctx.fillStyle = bold ? "rgba(210,255,248,0.18)" : "rgba(210,255,248,0.08)"; ctx.fill();
    ctx.strokeStyle = bold ? "rgba(235,255,252,0.95)" : "rgba(225,255,250,0.7)"; ctx.lineWidth = bold ? 3.5 : 2; ctx.stroke();
    ctx.beginPath(); rings.forEach(([x, y, rad]) => { if (rad > 6) { ctx.moveTo(x - rad * 0.62 + rad * 0.2, y - rad * 0.3); ctx.arc(x - rad * 0.32, y - rad * 0.32, rad * 0.2, 0, TAU); } });
    ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fill(); ctx.restore();
  }

  // ── shells ──
  // a fan scallop's outline: hinge at (x, y), opening upward, n ribs each ending in a round scallop
  function fanPath(ctx, x, y, R, n, half) {
    const a0 = -Math.PI / 2 - half, step = 2 * half / n, c = 2 * R * Math.sin(step / 2);
    ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a0) * R, y + Math.sin(a0) * R);
    for (let i = 0; i < n; i++) {
      const a = a0 + i * step, b = a + step, m = (a + b) / 2, q = R * Math.cos(step / 2) + c * 0.95;
      ctx.quadraticCurveTo(x + Math.cos(m) * q, y + Math.sin(m) * q, x + Math.cos(b) * R, y + Math.sin(b) * R);
    }
    ctx.closePath();
  }
  // a fan scallop shell: ears at the hinge, ribs, grooves, growth lines. col = [hinge, body, rim, rib]
  function scallop(ctx, x, y, R, o) {
    o = o || {}; const n = o.n || 11, half = o.half || HALF, col = o.col || SH.cream, a0 = -Math.PI / 2 - half, step = 2 * half / n;
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (o.shadow !== false) { ctx.beginPath(); fanPath(ctx, x + 3 + R * 0.02, y + 6 + R * 0.035, R, n, half); ctx.fillStyle = "rgba(5,14,44,0.32)"; ctx.fill(); }
    // the ears: two little wings along the hinge line
    ctx.beginPath();
    [-1, 1].forEach(m => { ctx.moveTo(x, y + R * 0.03); ctx.lineTo(x + m * R * 0.21, y + R * 0.025); ctx.quadraticCurveTo(x + m * R * 0.26, y - R * 0.07, x + m * R * 0.18, y - R * 0.13); ctx.lineTo(x, y - R * 0.08); ctx.closePath(); });
    ctx.fillStyle = K.mix(col[0], col[1], 0.45); ctx.fill(); ctx.strokeStyle = K.mix(col[3], "#2c1612", 0.3); ctx.globalAlpha = 0.5; ctx.lineWidth = Math.max(1.2, R * 0.008); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.beginPath(); fanPath(ctx, x, y, R, n, half);
    const g = ctx.createRadialGradient(x, y, R * 0.04, x, y, R * 1.1);
    g.addColorStop(0, col[0]); g.addColorStop(0.22, K.mix(col[0], col[1], 0.72)); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    // every other rib a shade deeper
    ctx.beginPath();
    for (let i = 0; i < n; i += 2) { const a = a0 + i * step; ctx.moveTo(x, y); ctx.arc(x, y, R * 1.3, a, a + step); ctx.closePath(); }
    ctx.fillStyle = col[3]; ctx.globalAlpha = o.ribA || 0.11; ctx.fill();
    // the grooves between ribs, each lit along one side
    ctx.beginPath(); const p0 = 0.15, p1 = 1.05;
    for (let i = 1; i < n; i++) { const a = a0 + i * step; ctx.moveTo(x + Math.cos(a) * R * p0, y + Math.sin(a) * R * p0); ctx.lineTo(x + Math.cos(a) * R * p1, y + Math.sin(a) * R * p1); }
    ctx.strokeStyle = col[3]; ctx.globalAlpha = o.grooveA || 0.38; ctx.lineWidth = Math.max(1.2, R * 0.011); ctx.stroke();
    ctx.beginPath(); const d = Math.min(0.02, 3 / R);
    for (let i = 1; i < n; i++) { const a = a0 + i * step + d; ctx.moveTo(x + Math.cos(a) * R * 0.22, y + Math.sin(a) * R * 0.22); ctx.lineTo(x + Math.cos(a) * R * p1, y + Math.sin(a) * R * p1); }
    ctx.strokeStyle = "#ffffff"; ctx.globalAlpha = 0.5; ctx.lineWidth = Math.max(1, R * 0.008); ctx.stroke();
    // growth lines
    ctx.beginPath(); [0.4, 0.62, 0.83].forEach(t => { ctx.moveTo(x + Math.cos(a0) * R * t, y + Math.sin(a0) * R * t); ctx.arc(x, y, R * t, a0, a0 + 2 * half); });
    ctx.strokeStyle = col[3]; ctx.globalAlpha = 0.15; ctx.lineWidth = Math.max(1, R * 0.006); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); fanPath(ctx, x, y, R, n, half); ctx.strokeStyle = K.mix(col[3], "#2c1612", 0.3); ctx.globalAlpha = 0.6; ctx.lineWidth = Math.max(1.4, R * 0.009); ctx.stroke();
    ctx.restore();
  }
  // where text can go inside a fan opening upward: the width at height h above the hinge
  function fanWidth(R, half, h) { const arc = h < R ? 2 * Math.sqrt(R * R - h * h) : 0, edge = 2 * h / Math.tan(Math.PI / 2 - half); return Math.min(arc, edge); }
  // a plump starfish
  function starfish(ctx, x, y, R, rot, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = "round";
    const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const path = () => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); };
    ctx.save(); ctx.translate(3, 6); path(); ctx.fillStyle = "rgba(5,14,44,0.3)"; ctx.fill(); ctx.lineWidth = R * 0.34; ctx.strokeStyle = "rgba(5,14,44,0.3)"; ctx.stroke(); ctx.restore();
    path(); const g = ctx.createRadialGradient(-R * 0.2, -R * 0.2, 0, 0, 0, R * 1.1); g.addColorStop(0, K.mix(col, "#ffffff", 0.35)); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = R * 0.34; ctx.strokeStyle = col; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; [0.3, 0.55, 0.8].forEach(t => { const px = Math.cos(a) * R * t, py = Math.sin(a) * R * t, rr = R * (0.07 - t * 0.03); ctx.moveTo(px + rr, py); ctx.arc(px, py, rr, 0, TAU); }); }
    ctx.fillStyle = "rgba(255,240,225,0.75)"; ctx.fill();
    ctx.restore();
  }

  // ── bubbles: a thin bright rim, the scales behind calmed as through a lens, one crescent of light and a glint ──
  function bubble(ctx, x, y, r, o) {
    o = o || {};
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    const g = ctx.createRadialGradient(x, y - r * 0.15, r * 0.2, x, y, r);
    g.addColorStop(0, "rgba(8,24,62,0.7)"); g.addColorStop(0.82, "rgba(8,24,62,0.6)"); g.addColorStop(1, "rgba(150,232,236,0.3)");
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = Math.max(2, r * 0.022); ctx.strokeStyle = "rgba(226,255,250,0.92)"; ctx.stroke();
    ctx.lineCap = "round"; ctx.lineWidth = Math.max(2.5, r * 0.045); ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath(); ctx.arc(x, y, r * 0.85, Math.PI * 1.1, Math.PI * 1.4); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 0.73, Math.max(2.5, r * 0.05), 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ── sea glass: a frosted, worn pebble of pale glass; content by the caller ──
  function seaGlass(ctx, x, y, w, h, tint, o) {
    o = o || {}; const r = K.rng("sg" + Math.round(x) + ":" + Math.round(y) + ":" + Math.round(w)), lim = Math.min(w, h) / 2, base = o.round || 44;
    const rad = [0, 1, 2, 3].map(() => Math.min(lim, base * (0.55 + r() * 0.9)));
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 6, y + 10, w, h, rad); ctx.fillStyle = "rgba(5,14,44,0.3)"; ctx.fill();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, rad); ctx.fillStyle = tint; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.globalAlpha = 0.55; ctx.fillStyle = ctx.createPattern(frostTile(), "repeat"); ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(x, y, x + w * 0.35, y + h); g.addColorStop(0, "rgba(255,255,255,0.5)"); g.addColorStop(0.4, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(20,70,90,0.07)");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(x + 5, y + 5, w - 10, h - 10, rad.map(v => Math.max(0, v - 5))); ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, rad); ctx.strokeStyle = "rgba(16,60,84,0.35)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // ── frame pieces ──
  // progress: a row of little shells, filled up to this card, this one in coral
  function progress(ctx, k) {
    const n = Math.max(1, k.total), gap = Math.min(52, (W - 2 * M) / n), x0 = W / 2 - gap * (n - 1) / 2, y = 84;
    ctx.save(); ctx.lineJoin = "round";
    const done = new Path2D(), todo = new Path2D();
    for (let i = 0; i < n; i++) { if (i === k.idx) continue; const p = i < k.idx ? done : todo; fanPath(p, x0 + i * gap, y, 17, 7, 1.15); }
    ctx.fillStyle = CREAM; ctx.fill(done);
    ctx.strokeStyle = "rgba(255,245,228,0.7)"; ctx.lineWidth = 2.2; ctx.stroke(todo);
    const cur = new Path2D(); fanPath(cur, x0 + k.idx * gap, y + 3, 22, 7, 1.15); ctx.fillStyle = CORAL; ctx.fill(cur); ctx.strokeStyle = CREAM; ctx.lineWidth = 2; ctx.stroke(cur);
    ctx.restore();
  }
  // a card's crest: a little scallop centred over its title
  function crest(ctx, x, y) { scallop(ctx, x, y, 40, { n: 9, col: SH.cream, shadow: false }); }
  // a card title: centred, cream on the water, up to two lines (one when one is set), shrunk rather than cut
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M; ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM;
    const s1 = fitF(ctx, str, maxW, 92, disp, 58);
    let ls, s, lh;
    if (one || (s1 >= 80 && ctx.measureText(str).width <= maxW)) { s = s1; ls = [str]; lh = s; }
    else { const f = fitLines(ctx, str, maxW, 2, 92, disp, 60); s = f.s; ls = f.ls; lh = Math.round(s * 1.02); }
    crest(ctx, W / 2, y - s * 0.78 - 18);
    ctx.font = disp(s); ls.forEach((l, i) => say(ctx, l, W / 2, y + i * lh, maxW, Math.max(8, s * 0.12)));
    ctx.restore();
    return y + (ls.length - 1) * lh + 72;
  }
  // a small note at the foot, in the calm deep water
  const NOTE_MONTHS = st => String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.");
  function note(ctx, str, y) { ctx.save(); ctx.fillStyle = CREAM; ctx.font = body(28); ctx.textAlign = "center"; sayLines(ctx, str, W / 2, y || 1668, W - 2 * M, 38, 2, 6); ctx.restore(); }
  // a subtitle under a card title: one line if it fits down to 38 px, otherwise two at 44
  function sub(ctx, str, y) {
    ctx.save(); ctx.fillStyle = CREAM; ctx.textAlign = "center"; let yy;
    fitF(ctx, str, W - 2 * M, 44, ital, 38);
    if (ctx.measureText(str).width <= W - 2 * M) { say(ctx, str, W / 2, y, W - 2 * M, 7); yy = y + 54; }
    else { ctx.font = ital(44); yy = sayLines(ctx, str, W / 2, y, W - 2 * M, 54, 2, 7); }
    ctx.restore(); return yy;
  }

  // ── cards ──
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
  // the cover: a big scallop shell holding the year, the name above it in the open water
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", cx = W / 2, hy = 1180, R = 548, half = 1.06;
    ctx.save(); ctx.textAlign = "center";
    const nm = o.user ? `${o.user}'s` : "Your";
    ctx.fillStyle = CREAM; const ns = fitF(ctx, nm, W - 2 * M, 100, script, 40); say(ctx, nm, cx, 420, W - 2 * M, Math.max(8, ns * 0.12));
    ringsDraw(ctx, [[132, 640, 22], [104, 566, 9], [160, 520, 13], [948, 600, 18], [984, 530, 8], [920, 476, 11], [126, 430, 7], [956, 400, 6]]);
    scallop(ctx, cx, hy, R, { n: 13, half, col: SH.cream, ribA: 0.1, grooveA: 0.3 });
    const yr = st.year === "all" ? "Ever" : String(st.year);
    ctx.fillStyle = DEEP; fitF(ctx, yr, fanWidth(R, half, 420) - 70, 250, disp, 120); ctx.fillText(yr, cx, 950);
    ctx.fillStyle = DEEP2; fitF(ctx, writer ? "on AO3, written." : "on AO3, wrapped.", fanWidth(R, half, 175) - 50, 52, ital, 30); ctx.fillText(writer ? "on AO3, written." : "on AO3, wrapped.", cx, 1034);
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.`
      : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.font = ital(46); const tl = K.lines(ctx, line, W - 2 * M - 120, 3), ph = 64 + tl.length * 58;
    seaGlass(ctx, M + 10, 1290, W - 2 * M - 20, ph, FOAM, { round: 60 });
    ctx.fillStyle = DEEP; tl.forEach((l, i) => ctx.fillText(l, cx, 1290 + 72 + i * 58));
    ctx.restore();
    starfish(ctx, 196, 1652, 62, -0.25, CORAL);
    scallop(ctx, 884, 1716, 86, { n: 9, col: SH.pink });
    ringsDraw(ctx, [[300, 1604, 10], [330, 1544, 6], [760, 1622, 12], [790, 1560, 7], [800, 1504, 5]]);
    return C.violet;
  }

  // ── ranked lists: a bubble for each, as big as its count with the count inside; the name beside it on a piece of
  // sea glass. The bubbles zigzag up the card like a rising stream. Ships get a second little bubble with a heart ──
  function heartPath(ctx, x, y, s) {
    ctx.moveTo(x, y + s * 0.85); ctx.bezierCurveTo(x - s * 0.25, y + s * 0.65, x - s, y + s * 0.2, x - s, y - s * 0.3);
    ctx.bezierCurveTo(x - s, y - s * 0.68, x - s * 0.7, y - s * 0.88, x - s * 0.45, y - s * 0.88); ctx.bezierCurveTo(x - s * 0.24, y - s * 0.88, x - s * 0.08, y - s * 0.75, x, y - s * 0.58);
    ctx.bezierCurveTo(x + s * 0.08, y - s * 0.75, x + s * 0.24, y - s * 0.88, x + s * 0.45, y - s * 0.88); ctx.bezierCurveTo(x + s * 0.7, y - s * 0.88, x + s, y - s * 0.68, x + s, y - s * 0.3);
    ctx.bezierCurveTo(x + s, y + s * 0.2, x + s * 0.25, y + s * 0.65, x, y + s * 0.85); ctx.closePath();
  }
  // the number in a bubble, centred, with a small word under it
  function bubbleNum(ctx, x, y, r, num, unit) {
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM;
    const s = fitF(ctx, num, r * 1.45, Math.round(r * 0.7), disp, 30), us = Math.max(26, Math.round(r * 0.2)), uy = s * 0.36 + us * 1.15;
    const top = y - (s * 0.72 + uy) / 2;
    ctx.fillText(num, x, top + s * 0.72);
    if (unit) { fitF(ctx, unit, r * 1.5, us, body6, 22); ctx.fillText(unit, x, top + s * 0.72 + uy); }
    ctx.restore();
  }
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n); if (!items.length) return y;
    const max = Math.max(1, items[0].n), bottom = 1700, twin = !!(k && /ships/.test(k.id)), n = items.length;
    let sc = 1, L;
    for (;;) {
      const rMax = Math.round((n === 1 ? 170 : n === 2 ? 150 : n === 3 ? 132 : 116) * sc), rMin = Math.round(74 * Math.max(0.86, sc));
      const fs = Math.max(40, Math.round(48 * Math.min(1.08, sc))), lh = Math.round(fs * 1.1), gap = Math.round(24 * sc);
      const lw = W - 2 * M - 2 * rMax - 34;
      ctx.font = disp6(fs);
      const rows = items.map(it => { const r = rMin + (rMax - rMin) * Math.sqrt(it.n / max), lab = o.label(it), nl = twin && lab.length > 40 ? 3 : 2;
        const ls = K.lines(ctx, lab, lw - 64, nl), ph = 52 + 36 + ls.length * lh; return { r, ls, ph, h: Math.max(2 * r + 10, ph) }; });
      const tot = rows.reduce((s, q) => s + q.h, 0) + gap * (n - 1);
      L = { rMax, fs, lh, gap, lw, rows, tot };
      if (y + tot <= bottom || sc <= 0.72) break;
      sc -= 0.04;
    }
    let yy = y + Math.max(0, (bottom - y - L.tot) * 0.42);
    const centres = [];
    items.forEach((it, i) => {
      const row = L.rows[i], left = i % 2 === 0, bx = left ? M + L.rMax : W - M - L.rMax, by = yy + row.h / 2;
      const px = left ? W - M - L.lw : M, py = by - row.ph / 2;
      centres.push([bx, by, row.r]);
      seaGlass(ctx, px, py, L.lw, row.ph, GLASS[i % GLASS.length], { round: 40 });
      ctx.save(); ctx.textAlign = "left"; ctx.fillStyle = CORAL_D; ctx.font = body6(27); ctx.fillText(`No. ${i + 1}`, px + 34, py + 54);
      ctx.fillStyle = DEEP; ctx.font = disp6(L.fs); row.ls.forEach((l, j) => ctx.fillText(l, px + 34, py + 54 + 18 + L.fs * 0.86 + j * L.lh));
      ctx.restore();
      yy += row.h + L.gap;
    });
    const trail = [];
    for (let i = 0; i + 1 < centres.length; i++) {
      const [x0, y0, r0] = centres[i], [x1, y1, r1] = centres[i + 1];
      for (let t = 1; t <= 3; t++) { const f = t / 4, x = x0 + (x1 - x0) * f, y2 = y0 + (y1 - y0) * f, d = Math.hypot(x - x0, y2 - y0), e = Math.hypot(x - x1, y2 - y1); if (d > r0 + 14 && e > r1 + 14) trail.push([x + (t % 2 ? 10 : -10), y2, 5 + (3 - t) * 2]); }
    }
    ringsDraw(ctx, trail);
    items.forEach((it, i) => {
      const [bx, by, r] = centres[i], left = i % 2 === 0;
      if (twin) { const sx = bx + (left ? 1 : -1) * r * 0.78, sy = by - r * 0.74, sr = r * 0.4; bubble(ctx, sx, sy, sr); ctx.save(); ctx.beginPath(); heartPath(ctx, sx, sy + sr * 0.05, sr * 0.42); ctx.fillStyle = CORAL; ctx.fill(); ctx.restore(); }
      bubble(ctx, bx, by, r);
      bubbleNum(ctx, bx, by, r, K.fmt(it.n), `${o.unit}${it.n === 1 ? "" : "s"}`);
    });
    return yy;
  }
  function ranked(ctx, k, title, subline, list, ro, bg) {
    const hy = heading(ctx, title, 330, k, false);
    const y = subline ? sub(ctx, subline, hy) : hy - 40;
    const o = Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54 }, ro);
    if (list.length) rank(ctx, list, y + 26, CREAM, null, o, k);
    else { ctx.save(); ctx.fillStyle = CREAM; ctx.font = ital(48); ctx.textAlign = "center"; say(ctx, "Nothing tagged here yet", W / 2, y + 220); ctx.restore(); }
    return bg;
  }
  const yearSub = (st, n, unit, all) => `${plural(n, unit)} ${st.year === "all" ? all : "this year"}`;
  const fandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you lived", yearSub(st, st.fandoms.length, "fandom", "in all"), st.fandoms, { label: x => x.short }, C.paper);
  const ships = (ctx, st, o, k) => ranked(ctx, k, "The ships you sailed", "", st.ships, { size: 50 }, C.coral);
  const characters = (ctx, st, o, k) => ranked(ctx, k, "Who you kept coming back to", "", st.chars, {}, C.mint);
  const wfandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you wrote", yearSub(st, st.fandoms.length, "fandom", "so far"), st.fandoms, { label: x => x.short, unit: "work" }, C.paper);
  const wships = (ctx, st, o, k) => ranked(ctx, k, "The ships you wrote", "", st.ships, { size: 50, unit: "work" }, C.coral);
  const wchars = (ctx, st, o, k) => ranked(ctx, k, "Who you wrote about", "", st.chars, { unit: "work" }, C.mint);

  // ── the big numbers: a slab of sea glass for the main count, four pebbles for the rest ──
  function tally(ctx, k, lead, big, unit, rows, foot) {
    const cx = W / 2;
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM;
    const ls = fitF(ctx, lead, W - 2 * M, 80, script, 44); say(ctx, lead, cx, 346, W - 2 * M, Math.max(8, ls * 0.12));
    seaGlass(ctx, M, 406, W - 2 * M, 376, AQUA, { round: 80 });
    ctx.fillStyle = DEEP; fitF(ctx, big, W - 2 * M - 140, 236, disp, 90); ctx.fillText(big, cx, 652);
    ctx.fillStyle = DEEP2; fitF(ctx, unit, W - 2 * M - 160, 54, ital, 30); ctx.fillText(unit, cx, 738);
    ctx.restore();
    scallop(ctx, W - M - 30, 444, 66, { n: 9, col: SH.pink });
    const PB = [FOAM, BLUSH, LAVG, SANDG], ROT = [-0.018, 0.014, 0.012, -0.016];
    rows.forEach(([a, b], i) => {
      const pw = 424, ph = 300, px = i % 2 ? W - M - pw : M, py = 836 + Math.floor(i / 2) * 334, pcx = px + pw / 2;
      ctx.save(); ctx.translate(pcx, py + ph / 2); ctx.rotate(ROT[i]); ctx.translate(-pcx, -(py + ph / 2));
      seaGlass(ctx, px, py, pw, ph, PB[i], { round: 70 });
      ctx.textAlign = "center"; ctx.fillStyle = DEEP; fitF(ctx, a, pw - 80, 104, disp, 44); ctx.fillText(a, pcx, py + 148);
      ctx.fillStyle = DEEP2; ctx.font = body(36); K.lines(ctx, b, pw - 70, 2).forEach((l, j) => ctx.fillText(l, pcx, py + 210 + j * 42));
      ctx.restore();
    });
    ringsDraw(ctx, [[540, 1540, 16], [512, 1484, 9], [548, 1440, 6], [300, 1560, 7], [790, 1574, 10]]);
    note(ctx, foot, 1668);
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

  // ── the tags: pieces of sea glass, as big as how often each came up ──
  function tags(ctx, st, o, k) {
    const hy = heading(ctx, "Your tags, wrangled", 330, k, true);
    const y0 = sub(ctx, st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", hy);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), maxW = W - 2 * M, gap = 18, r = K.rng("tags:" + st.kind);
    const pieces = list.map((t, i) => {
      // sized by count on the ladder; a name too long for the card drops to the size that fits (32 at least), then is cut
      let s = QR(38 + 30 * Math.sqrt(t.n / max)), lb = t.name; ctx.font = disp6(s); const w0 = ctx.measureText(lb).width;
      if (w0 + 1.8 * s > maxW) { s = Math.max(32, QF(maxW / (w0 / s + 1.8) * 0.99)); ctx.font = disp6(s); }
      const room = maxW - 1.8 * s;
      if (ctx.measureText(lb).width > room) { while (lb.length > 1 && ctx.measureText(lb + "…").width > room) lb = lb.slice(0, -1); lb = lb.trimEnd() + "…"; }
      return { s, lb, w: ctx.measureText(lb).width + 1.8 * s, h: Math.round(s * 2.05), tint: GLASS[(i * 3) % 5], rot: (r() - 0.5) * 0.07 };
    });
    const rows = []; let cur = [], cw = 0;
    pieces.forEach(p => { if (cur.length && cw + gap + p.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + p.w; cur.push(p); });
    if (cur.length) rows.push(cur);
    const top = y0 + 40, fitRows = []; let tot = 0;
    for (const row of rows) { const rh = Math.max(...row.map(p => p.h)); if (top + tot + rh > 1700) break; fitRows.push(row); tot += rh + 26; }
    let y = top + Math.max(0, (1700 - top - tot) * 0.42);
    for (const row of fitRows) {
      const rh = Math.max(...row.map(p => p.h)), used = row.reduce((s, p) => s + p.w, 0) + gap * (row.length - 1); let x = W / 2 - used / 2;
      row.forEach(p => {
        ctx.save(); ctx.translate(x + p.w / 2, y + rh / 2); ctx.rotate(p.rot);
        seaGlass(ctx, -p.w / 2, -p.h / 2, p.w, p.h, p.tint, { round: p.h * 0.48 });
        ctx.fillStyle = DEEP; ctx.font = disp6(p.s); ctx.textAlign = "center"; ctx.fillText(p.lb, 0, p.s * 0.34);
        ctx.restore(); x += p.w + gap;
      });
      y += rh + 26;
    }
    return C.lilac;
  }

  // ── the ratings: five shells tinted in the ratings' colours, each as big as its count, the share on the shell ──
  const RC = { "General Audiences": "#3ddc97", "Teen And Up Audiences": "#ffd23f", "Mature": "#ff9f43", "Explicit": "#ff4d5e", "Not Rated": "#b8b3cc" };
  const tintSh = c => [K.mix(c, "#6b4430", 0.35), K.mix("#fff4e8", c, 0.2), K.mix("#fff4e8", c, 0.42), K.mix(c, "#3a2420", 0.42)];
  function glassStrip(ctx, y, h, label, text, tint) {
    seaGlass(ctx, M, y, W - 2 * M, h, tint || FOAM, { round: 50 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CORAL_D; ctx.font = script(34); ctx.fillText(label, W / 2, y + 62);
    ctx.fillStyle = DEEP; ctx.font = body6(36); ctext(ctx, text, W / 2, y + 112, W - 2 * M - 80, 46, 2); ctx.restore();
  }
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k, false);
    const list = st.ratings, max = Math.max(1, ...list.map(r => r.n)), top = hy - 30, bottom = 1450, rh = (bottom - top) / Math.max(1, list.length);
    // every share the same size, sized to fit the smallest shell
    const pcts = list.map(r => `${base ? Math.round(r.n / base * 100) : 0}%`), ps = oneSize(ctx, pcts, fanWidth(92, HALF, 92 * 0.42) - 12, 56, disp, 26);
    list.forEach((r, i) => {
      const left = i % 2 === 0, f = Math.sqrt(r.n / max), R = 92 + 56 * f, sx = left ? M + 140 : W - M - 140, mid = top + rh * (i + 0.5), hinge = mid + R * 0.5;
      scallop(ctx, sx, hinge, R, { n: 9, col: tintSh(RC[r.name] || "#b8b3cc") });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP; ctx.font = disp(ps); ctx.fillText(pcts[i], sx, hinge - R * 0.42); ctx.restore();
      const tw = 500, th = 128, tx = left ? sx + 172 : sx - 172 - tw, ty = mid - th / 2;
      seaGlass(ctx, tx, ty, tw, th, GLASS[i % 5], { round: 50 });
      ctx.save(); ctx.textAlign = left ? "left" : "right"; const lx = left ? tx + 36 : tx + tw - 36;
      ctx.fillStyle = DEEP; ctx.font = disp6(46); ctx.fillText(K.RSHORT[r.name] || r.name, lx, ty + 60, tw - 72);
      ctx.fillStyle = DEEP2; ctx.font = body(32); ctx.fillText(plural(r.n, unit), lx, ty + 104, tw - 72);
      ctx.restore();
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) glassStrip(ctx, 1488, 172, "Categories", cats, LAVG);
    return C.violet;
  }

  // ── the months: a bed of twelve shells, each as big as its month; the count on the shell, the month on a tag ──
  const MONTH_SH = [SH.cream, SH.pink, SH.sand, SH.lilac];
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0, max = Math.max(1, ...ms);
    const hy = heading(ctx, st.year === "all" ? "Your months on AO3" : "Your reading year", 330, k, true);
    const y0 = sub(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, hy);
    const top = Math.max(y0 + 6, 540), bottom = 1612, rh = (bottom - top) / 4, cw = (W - 2 * M) / 3;
    // every count the same size, a 0 as big as the rest: one size for all twelve, fitted to the smallest shell
    const cs = oneSize(ctx, ms.map(n => K.fmt(n)), fanWidth(86, HALF, 86 * 0.38) - 12, 56, disp, 26);
    ms.forEach((n, i) => {
      const cx = M + cw * (i % 3 + 0.5), row = Math.floor(i / 3), R = 86 + 44 * Math.sqrt(n / max), hinge = top + rh * (row + 1) - 66, busy = i === b && n > 0;
      scallop(ctx, cx, hinge, R, { n: 9, col: busy ? SH.coral : n ? MONTH_SH[(i + row) % 4] : SH.sand });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP; ctx.font = disp(cs); ctx.fillText(K.fmt(n), cx, hinge - 0.38 * R); ctx.restore();
      const tw = 132, th = 46, tx = cx - tw / 2, ty = hinge + 16;
      seaGlass(ctx, tx, ty, tw, th, busy ? BLUSH : FOAM, { round: 22 });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = busy ? CORAL_D : DEEP; ctx.font = body6(27); ctx.fillText(K.MONTHS[i], cx, ty + 33); ctx.restore();
      if (busy) starfish(ctx, cx + R * 0.86, hinge - R * 0.86, 24, 0.3, CORAL);
    });
    note(ctx, NOTE_MONTHS(st), 1668);
    return C.paper;
  }

  // ── a work on a slab of sea glass: the title, then the lines under it ──
  function workGlass(ctx, title, subs, n, ts, tint) {
    ts = ts || 58; const x = M, w = W - 2 * M, lh = Math.round(ts * 1.14); ctx.font = ital(ts); const tl = K.lines(ctx, title, w - 120, n || 3);
    const ss = subs.filter(s => s && s[0]), top = Math.round(40 + ts * 0.86), h = top + (tl.length - 1) * lh + ss.length * 50 + 50;
    return { h, draw(y) {
      seaGlass(ctx, x, y, w, h, tint || FOAM, { round: 56 });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP; ctx.font = ital(ts);
      tl.forEach((l, i) => ctx.fillText(l, W / 2, y + top + i * lh));
      let yy = y + top + (tl.length - 1) * lh + 54;
      ss.forEach(([str, col, f]) => { ctx.fillStyle = col || DEEP2; ctx.font = f || body(34); ctx.fillText(K.lines(ctx, str, w - 120, 1)[0] || "", W / 2, yy); yy += 50; });
      ctx.restore(); return y + h;
    } };
  }
  // the most-visited fic, and a bubble rising for every visit
  function reread(ctx, st, o, k) {
    const w = st.reread, v = Math.max(1, w.v || 1);
    const hy = heading(ctx, "The one you couldn't put down", 330, k, false);
    const fl = (w.f || []).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
    const yb = workGlass(ctx, w.t, [[w.a && w.a.length ? "by " + w.a.join(", ") : "", DEEP2, body(36)], [fl, CORAL_D, body6(34)], [`${K.fmt(w.w)} words`, DEEP2, body(32)]], 4, 60).draw(hy - 20);
    const br = 165, bx = M + br + 4, by = Math.min(Math.max(yb + 56 + br, 1040), 1240);
    const tx = bx + br + 40, tw = W - M - tx, msg = w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!";
    ctx.font = disp6(48); const ml = K.lines(ctx, msg, tw - 72, 3), mh = Math.max(200, 96 + ml.length * 58);
    // the stream: one ring per visit (the first forty), in a loose plume that rises from the sea floor on the right into
    // the big bubble. Placed at random along the curve and across it, mostly small with a few large, never touching,
    // so they never line up into a string of beads
    const n = Math.min(40, v), r = K.rng("visits:" + v), rings = [];
    const P = [[W - M - 80, 1630], [W - M - 30, by + br + 250], [bx + br + 230, by + br + 120], [bx + br * 0.8, by + br * 1.02]];
    const bez = (t, i) => { const u = 1 - t; return u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]; };
    const pts = []; let len = 0;
    for (let s = 0; s <= 120; s++) { const t = s / 120, p = [bez(t, 0), bez(t, 1)]; if (pts.length) { const q = pts[pts.length - 1]; len += Math.hypot(p[0] - q[0], p[1] - q[1]); } pts.push([p[0], p[1], len]); }
    const big = n <= 9 ? 1.25 : n <= 24 ? 1 : 0.82, gx0 = tx - 10, gy0 = by - mh / 2 - 10, gy1 = by + mh / 2 + 10;
    const free = (x, y, rad) => x - rad > 26 && x + rad < W - 26 && y + rad < 1652 && y - rad > yb + 24 && Math.hypot(x - bx, y - by) > br + rad + 10
      && !(x + rad > gx0 && y + rad > gy0 && y - rad < gy1) && rings.every(([x2, y2, r2]) => Math.hypot(x - x2, y - y2) > rad + r2 + 6);
    for (let i = 0; i < n; i++) {
      const q = r(); let rad = n <= 4 ? 15 + r() * 11 : n <= 12 ? (q < 0.3 ? 16 + r() * 8 : 8 + r() * 6) : big * (q < 0.14 ? 17 + r() * 8 : q < 0.42 ? 10 + r() * 5 : 4.5 + r() * 4.5), spot = null;
      for (let tries = 0; tries < 80 && !spot; tries++) {
        const f = 0.03 + 0.94 * r(), d = len * f; let j = 0; while (j < pts.length - 2 && pts[j + 1][2] < d) j++;
        const [x0, y0] = pts[j], [x1, y1] = pts[j + 1], nl = Math.hypot(x1 - x0, y1 - y0) || 1, off = (r() - 0.5) * 2 * (26 + 92 * Math.sin(Math.PI * f));
        const x = x0 - (y1 - y0) / nl * off, y = y0 + (x1 - x0) / nl * off;
        if (free(x, y, rad)) spot = [x, y, rad]; else if (tries > 50) rad = Math.max(4, rad * 0.9);
      }
      if (!spot) { const [x0, y0] = pts[Math.round((pts.length - 1) * (i + 0.5) / n)]; spot = [x0, y0, 4]; }
      rings.push(spot);
    }
    ringsDraw(ctx, rings, true);
    bubble(ctx, bx, by, br);
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM; const vs = fitF(ctx, `${K.fmt(w.v)}×`, br * 1.5, 140, disp, 50); ctx.fillText(`${K.fmt(w.v)}×`, bx, by + vs * 0.34); ctx.restore();
    seaGlass(ctx, tx, by - mh / 2, tw, mh, BLUSH, { round: 50 });
    ctx.save(); ctx.fillStyle = DEEP; ctx.font = disp6(48); ml.forEach((l, i) => ctx.fillText(l, tx + 36, by - (ml.length - 1) * 29 + 17 + i * 58)); ctx.restore();
    note(ctx, v > 40 ? "A bubble for every visit (the first forty)." : v > 1 ? "A bubble for every visit." : "One visit, one bubble.", 1700);
    return C.ink;
  }

  // ── the long haul: the word count in a big shell, the fic on sea glass, the share still in progress in a bubble ──
  function longhaul(ctx, st, o, k) {
    const w = st.longest, cx = W / 2;
    const hy = heading(ctx, "The long haul", 330, k, true);
    const y0 = sub(ctx, st.year === "all" ? "Your longest fic" : "Your longest fic this year", hy);
    const R = 420, half = 1.06, hinge = y0 + 470;
    scallop(ctx, cx, hinge, R, { n: 11, half, col: SH.pink });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP;
    fitF(ctx, K.fmt(w.w), fanWidth(R, half, 290) - 50, 170, disp, 70); ctx.fillText(K.fmt(w.w), cx, hinge - 160);
    ctx.fillStyle = DEEP2; ctx.font = ital(48); ctx.fillText(w.w === 1 ? "word" : "words", cx, hinge - 84);
    ctx.restore();
    const yb = workGlass(ctx, w.t, [[w.a && w.a.length ? "by " + w.a.join(", ") : "", DEEP2, body(34)]], 3, 52).draw(hinge + 44);
    const py = Math.max(yb + 36, 1380), ph = Math.min(250, 1646 - py), br = Math.min(126, ph / 2 + 20), bx = M + br, bcy = py + ph / 2;
    const tx = bx + br + 30;
    seaGlass(ctx, tx - 60, py, W - M - tx + 60, ph, SANDG, { round: 46 });
    bubble(ctx, bx, bcy, br);
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM; fitF(ctx, `${Math.round(st.wipShare * 100)}%`, br * 1.5, 92, disp, 40); ctx.fillText(`${Math.round(st.wipShare * 100)}%`, bx, bcy + 32); ctx.restore();
    ctx.save(); ctx.fillStyle = DEEP; ctx.font = disp6(40); const ty = K.text(ctx, "of your fics were still works in progress. Brave.", tx, py + 66, W - M - tx - 36, 48, 2);
    ctx.fillStyle = DEEP2; ctx.font = body(30); K.text(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, tx, ty + 8, W - M - tx - 36, 38, 2); ctx.restore();
    return C.sun;
  }

  // ── the reader type: an open clam, the type read on the nacre of its lid, a single pearl in its bowl ──
  function valvePath(p, cx, hy, rw, rh) {
    const ey = hy - rh * 0.52;
    p.moveTo(cx, hy);
    p.bezierCurveTo(cx - rw * 0.5, hy - rh * 0.01, cx - rw, ey + rh * 0.26, cx - rw, ey);
    p.ellipse(cx, ey, rw, rh * 0.48, 0, Math.PI, TAU);
    p.bezierCurveTo(cx + rw, ey + rh * 0.26, cx + rw * 0.5, hy - rh * 0.01, cx, hy);
    p.closePath();
  }
  function nacre(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#fdf6f4"); g.addColorStop(0.3, "#f9e4ea"); g.addColorStop(0.55, "#e6f1f1"); g.addColorStop(0.8, "#efe8f8"); g.addColorStop(1, "#fbefe6");
    return g;
  }
  function pearl(ctx, x, y, r) {
    ctx.save();
    ctx.beginPath(); ctx.ellipse(x + r * 0.08, y + r * 0.9, r * 0.92, r * 0.24, 0, 0, TAU); ctx.fillStyle = "rgba(70,30,50,0.28)"; ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, "#fbf4f0"); g.addColorStop(0.78, "#e7dae4"); g.addColorStop(1, "#b5a2ba");
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.lineCap = "round"; ctx.lineWidth = r * 0.1; ctx.strokeStyle = "rgba(255,190,210,0.4)"; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0.12 * Math.PI, 0.62 * Math.PI); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.95)"; ctx.beginPath(); ctx.ellipse(x - r * 0.36, y - r * 0.42, r * 0.2, r * 0.13, -0.7, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function clam(ctx, cx, hy, rw, rh) {
    ctx.save(); ctx.lineJoin = "round";
    // the lid, swung open: its outside rim, then the nacre inside it, a few growth lines
    const lid = new Path2D(); valvePath(lid, cx, hy, rw, rh);
    ctx.save(); ctx.translate(6, 10); ctx.fillStyle = "rgba(5,14,44,0.32)"; ctx.fill(lid); ctx.restore();
    const og = ctx.createLinearGradient(cx - rw, hy - rh, cx + rw, hy); og.addColorStop(0, "#f6cdb0"); og.addColorStop(1, "#d99a7c");
    ctx.fillStyle = og; ctx.fill(lid);
    const inner = new Path2D(); valvePath(inner, cx, hy - 10, rw - 24, rh - 34);
    ctx.fillStyle = nacre(ctx, cx - rw, hy - rh, cx + rw, hy); ctx.fill(inner);
    ctx.save(); ctx.clip(inner);
    ctx.beginPath(); [0.82, 0.64].forEach(t => { const ey = hy - 10 - (rh - 34) * 0.52; ctx.moveTo(cx - (rw - 24) * t, ey); ctx.ellipse(cx, ey, (rw - 24) * t, (rh - 34) * 0.48 * t, 0, Math.PI, TAU); });
    ctx.strokeStyle = "rgba(190,140,160,0.22)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "rgba(120,60,50,0.55)"; ctx.lineWidth = 2.5; ctx.stroke(lid);
    // the bowl in front: its outside with growth ridges, and its open mouth lined with nacre
    const ly = hy + 14, orx = rw * 1.02, ory = rh * 0.115, bd = rh * 0.34;
    const bowl = new Path2D(); bowl.ellipse(cx, ly, orx, ory, 0, 0, Math.PI);
    bowl.bezierCurveTo(cx - orx * 0.96, ly + bd * 0.86, cx - orx * 0.46, ly + bd, cx, ly + bd); bowl.bezierCurveTo(cx + orx * 0.46, ly + bd, cx + orx * 0.96, ly + bd * 0.86, cx + orx, ly); bowl.closePath();
    ctx.save(); ctx.translate(6, 10); ctx.fillStyle = "rgba(5,14,44,0.32)"; ctx.fill(bowl); ctx.restore();
    const bg = ctx.createLinearGradient(0, ly, 0, ly + bd); bg.addColorStop(0, "#f8d5bb"); bg.addColorStop(1, "#d6957a"); ctx.fillStyle = bg; ctx.fill(bowl);
    ctx.save(); ctx.clip(bowl); ctx.beginPath();
    [0.3, 0.52, 0.74].forEach(t => { const yy = ly + bd * t; ctx.moveTo(cx - orx, yy - bd * 0.25); ctx.quadraticCurveTo(cx, yy + bd * 0.32, cx + orx, yy - bd * 0.25); });
    ctx.strokeStyle = "rgba(150,80,60,0.3)"; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    ctx.strokeStyle = "rgba(120,60,50,0.55)"; ctx.lineWidth = 2.5; ctx.stroke(bowl);
    ctx.beginPath(); ctx.ellipse(cx, ly, orx - 16, ory - 8, 0, 0, TAU);
    const mg = ctx.createLinearGradient(0, ly - ory, 0, ly + ory); mg.addColorStop(0, "#e9c9d6"); mg.addColorStop(1, "#fbf0ee"); ctx.fillStyle = mg; ctx.fill();
    ctx.restore();
    pearl(ctx, cx, ly - 6, Math.min(72, rw * 0.17));
  }
  function type(ctx, st, o, k) {
    const t = st.type, cx = W / 2, name = t.name.replace(/^The /, ""), hy = 1100, rw = 430, rh = 690;
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = body6(30); spaced(ctx, st.kind === "writer" ? "YOUR WRITER TYPE" : "YOUR READER TYPE", cx, 304, 7, 5); ctx.restore();
    ringsDraw(ctx, [[150, 520, 16], [124, 460, 8], [930, 600, 13], [960, 540, 7], [944, 380, 10]]);
    clam(ctx, cx, hy, rw, rh);
    // the type, read on the lid
    const f = fitLines(ctx, name, 2 * rw - 230, 3, 116, disp, 60), lh = Math.round(f.s * 1.0);
    const block = 64 + f.ls.length * lh, y = hy - rh * 0.56 - block / 2 + 46;
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CORAL_D; ctx.font = script(56); ctx.fillText("The", cx, y);
    ctx.fillStyle = DEEP; ctx.font = disp(f.s); f.ls.forEach((l, i) => ctx.fillText(l, cx, y + 34 + f.s * 0.8 + i * lh)); ctx.restore();
    // the line and the traits, on sea glass below
    ctx.font = ital(42); const tl = K.lines(ctx, t.line, W - 2 * M - 100, 4);
    ctx.font = body6(32); const tr = t.traits.length ? K.lines(ctx, "With a side of: " + t.traits.join(", "), W - 2 * M - 100, 2) : [];
    const ph = 54 + tl.length * 52 + (tr.length ? 18 + tr.length * 42 : 0) + 30, py = Math.min(hy + rh * 0.34 + 46, 1700 - ph);
    seaGlass(ctx, M, py, W - 2 * M, ph, FOAM, { round: 56 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP; ctx.font = ital(42); tl.forEach((l, i) => ctx.fillText(l, cx, py + 64 + i * 52));
    ctx.fillStyle = CORAL_D; ctx.font = body6(32); tr.forEach((l, i) => ctx.fillText(l, cx, py + 64 + tl.length * 52 + 14 + i * 42)); ctx.restore();
    return C.coral;
  }

  // ── the summary: everything on one big slab of sea glass ──
  function wave(ctx, x0, x1, y, col) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); for (let x = x0; x <= x1; x += 6) { const yy = y + Math.sin((x - x0) / 24) * 6; x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); ctx.restore(); }
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all", x = M - 16, y = 300, w = W - 2 * M + 32, h = 1350;
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = ital(46); ctx.textAlign = "center";
    say(ctx, writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), W / 2, 262, W - 2 * M, 7);
    ctx.restore();
    seaGlass(ctx, x, y, w, h, "#fbf4ea", { round: 64 });
    let yy = y + 100; const L = x + 54, R = x + w - 54, kw = 270, lim = y + 760;
    const row = (key, v) => {
      if (!v || yy > lim) return; ctx.textAlign = "left"; ctx.fillStyle = CORAL_D; fitF(ctx, key, kw - 22, 34, disp, 24); ctx.fillText(key, L, yy);
      ctx.fillStyle = DEEP; ctx.font = body(34); const ny = K.text(ctx, v, L + kw, yy, R - L - kw, 44, Math.min(3, 1 + Math.floor((lim - yy) / 44))); yy = Math.max(ny, yy + 44) + 24;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    ctx.save();
    row("Rating", topR && topR.n ? topR.name : "");
    row("Fandoms", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional tags", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.restore();
    const dv = y + 838;
    wave(ctx, L, W / 2 - 60, dv, "rgba(36,67,107,0.45)"); wave(ctx, W / 2 + 60, R, dv, "rgba(36,67,107,0.45)");
    scallop(ctx, W / 2, dv + 16, 34, { n: 7, col: SH.coral, shadow: false });
    const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`;
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP; fitF(ctx, nm, w - 110, 72, script, 38); ctx.fillText(nm, W / 2, dv + 118, w - 110);
    ctx.fillStyle = DEEP2; ctx.font = ital(38); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), W / 2, dv + 180, w - 110);
    ctx.restore();
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([a, b], i) => {
      const sx = L + (i % 2) * ((R - L) / 2), sy = dv + 262 + Math.floor(i / 2) * 120;
      scallop(ctx, sx + 30, sy + 4, 34, { n: 7, col: MONTH_SH[i], shadow: false });
      ctx.save(); ctx.textAlign = "left"; ctx.fillStyle = CORAL_D; ctx.font = body6(28); ctx.fillText(a, sx + 80, sy - 30);
      ctx.fillStyle = DEEP; fitF(ctx, b, (R - L) / 2 - 100, 56, disp, 30); ctx.fillText(b, sx + 80, sy + 26); ctx.restore();
    });
    return C.lilac;
  }

  // ── writer cards ──
  // circles in a zigzag down the middle: each as high as it can sit without touching the one before or the one two
  // before; all shrunk if they run past bottom, then centred in the room left
  function zigzag(rs, top, bottom, dx, gap) {
    let s = 1, out = [];
    for (let tries = 0; tries < 40; tries++) {
      out = [];
      rs.forEach((r0, i) => {
        const r = r0 * s, x = rs.length > 1 ? W / 2 + (i % 2 ? dx / 2 : -dx / 2) : W / 2; let y = top + r;
        if (i > 0) { const p = out[i - 1], d = p.r + r + gap, ddx = Math.abs(x - p.x); y = Math.max(y, p.y + Math.max(0.5 * (p.r + r), Math.sqrt(Math.max(0, d * d - ddx * ddx)))); }
        if (i > 1) { const p = out[i - 2]; y = Math.max(y, p.y + p.r + r + gap); }
        out.push({ x, y, r });
      });
      const last = out[out.length - 1];
      if (last.y + last.r <= bottom) break;
      s *= 0.96;
    }
    const last = out[out.length - 1], spare = Math.max(0, bottom - (last.y + last.r));
    out.forEach(p => { p.y += spare * 0.45; });
    return out;
  }
  function wreach(ctx, st, o, k) {
    const hy = heading(ctx, "Your readers showed up", 330, k, false);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    const max = Math.max(1, ...rows.map(r => r[0])), rs = rows.map(([n]) => 122 + 82 * Math.sqrt(n / max));
    const bottom = st.userSubs ? 1460 : 1600, pos = zigzag(rs, hy - 20, bottom, 330, 24);
    const trail = [];
    for (let i = 0; i + 1 < pos.length; i++) { const a = pos[i], b = pos[i + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (Math.hypot(mx - a.x, my - a.y) > a.r + 18 && Math.hypot(mx - b.x, my - b.y) > b.r + 18) trail.push([mx, my, 8]); }
    ringsDraw(ctx, trail);
    rows.forEach(([n, lb], i) => {
      const p = pos[i]; bubble(ctx, p.x, p.y, p.r);
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM;
      const s = fitF(ctx, K.fmt(n), p.r * 1.5, Math.round(p.r * 0.56), disp, 30); ctx.fillText(K.fmt(n), p.x, p.y + s * 0.18);
      fitF(ctx, lb, p.r * 1.5, Math.max(26, Math.round(p.r * 0.19)), body6, 22); ctx.fillText(lb, p.x, p.y + s * 0.18 + Math.max(40, p.r * 0.3));
      ctx.restore();
    });
    if (st.userSubs) { seaGlass(ctx, M, 1500, W - 2 * M, 110, BLUSH, { round: 46 }); ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP; fitF(ctx, `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, W - 2 * M - 80, 42, disp6, 28); ctx.fillText(`And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, W / 2, 1570); ctx.restore(); }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, 1676);
    return C.sun;
  }
  // a work on sea glass, its big number in a scallop shell, smaller ones on pebbles
  function shellStat(ctx, k, title, w, big, cap, pebbles, foot, line) {
    const hy = heading(ctx, title, 330, k, false);
    const yb = workGlass(ctx, w.t, [[fandomLine(w), CORAL_D, body6(34)]], 3, 56).draw(hy - 20);
    // the shell, the pebbles and the line under it, as one group centred in the room left
    const half = 1.06, below = 40 + 170 + (line ? 124 : 0), top = yb + 34, room = 1640 - top;
    const R = Math.max(300, Math.min(470, (room - below) / 1.08)), hinge = top + Math.max(0, room - R * 1.08 - below) * 0.45 + R * 1.08;
    scallop(ctx, W / 2, hinge, R, { n: 11, half, col: SH.cream, grooveA: 0.24, ribA: 0.08 });
    // the number where the fan is wide, its word under it
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP; fitF(ctx, big, fanWidth(R, half, R * 0.42) - 60, Math.round(R * 0.42), disp, 60); ctx.fillText(big, W / 2, hinge - R * 0.42);
    ctx.fillStyle = DEEP2; fitF(ctx, cap, fanWidth(R, half, R * 0.23) - 40, 46, ital, 26); ctx.fillText(cap, W / 2, hinge - R * 0.23); ctx.restore();
    const n = pebbles.length, pw = n === 3 ? 278 : 400, gx = (W - 2 * M - n * pw) / Math.max(1, n - 1), py = hinge + 40, ph = 170;
    pebbles.forEach(([a, b], i) => {
      const px = M + i * (pw + gx), pcx = px + pw / 2;
      seaGlass(ctx, px, py, pw, ph, GLASS[(i + 1) % 5], { round: 50 });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = DEEP; fitF(ctx, a, pw - 50, 72, disp, 34); ctx.fillText(a, pcx, py + 88);
      ctx.fillStyle = DEEP2; fitF(ctx, b, pw - 40, 30, body, 22); ctx.fillText(b, pcx, py + 134); ctx.restore();
    });
    if (line) { ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM; ctx.font = disp6(40); sayLines(ctx, line, W / 2, py + ph + 70, W - 2 * M, 48, 2, 7); ctx.restore(); }
    note(ctx, foot, 1676);
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    shellStat(ctx, k, "Your most-read work", w, K.fmt(w.h), w.h === 1 ? "hit" : "hits",
      [[K.fmt(w.k), "kudos"], [K.fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads"], [K.fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks"]],
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`);
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rate = Math.round(w.k / w.h * 1000) / 10;
    shellStat(ctx, k, "The one they loved most", w, String(rate), "kudos per 100 hits", [[K.fmt(w.k), "kudos"], [K.fmt(w.h), w.h === 1 ? "hit" : "hits"]],
      "Works with fewer than 100 hits are left out.", `Across all the works on these cards, it was ${st.kph}.`);
    return C.coral;
  }

  F.addStyle("mermaid", {
    label: "Mermaid",
    files: [["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }], ["Pacifico", "Pacifico-Regular.ttf"]],
    // ink and violet are deep water (cream type on them); paper, sun, coral, mint and lilac are cream, sand, pale coral,
    // seafoam and pale lavender; hot is the deep coral used for text on lilac
    c: { ink: "#14294a", violet: "#383c8c", paper: "#fff6e6", sun: "#f4e3be", coral: "#ffd1c3", mint: "#d3f0ec", lilac: "#e3dff6", hot: "#a5382b" },
    font(size, weight, role, italic) {
      if (role === "serif") return ital(size);
      if (weight >= 800) return disp(size);
      if (weight >= 600) return body6(size * 0.92);
      return body(size * 0.92);
    },
    heading,
    frame(ctx, k) {
      ctx.save();
      field(ctx, k);
      sideBubbles(ctx, k);
      progress(ctx, k);
      ctx.fillStyle = CREAM; ctx.textAlign = "center";
      fitF(ctx, k.head, W - 2 * M, 36, ital, 22); say(ctx, k.head, W / 2, 156, W - 2 * M, 6);
      if (!k.opts.clean) { ctx.font = body6(38); say(ctx, "ficwrapped.yansquared.com", W / 2, 1874, W - 2 * M, 7); }
      else { ctx.globalAlpha = 0.85; ctx.font = script(40); ctx.fillText("FicWrapped", W / 2, 1876); }
      ctx.restore();
    },
    mark() {},
    panel(ctx, x, y, w, h, fill) { seaGlass(ctx, x, y, w, h, fill === C.paper || !fill ? FOAM : fill); },
    rank,
    cards: { cover, wcover: cover, numbers, wwords, fandoms, ships, characters, wfandoms, wships, wchars, tags, ratings, months, reread, longhaul, type, summary, wsummary: summary, wreach, wtop, wloved }
  });
})();
