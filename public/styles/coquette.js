/* Coquette: every card is a full-bleed field of fine vertical candy stripes (cream, blush, rose, powder blue; burgundy
   and cherry satin for the dark cards), a satin bow at the top with the progress strung on a pearl strand, and eyelet
   lace with a threaded ribbon along the foot. Big numbers sit in pearl-rimmed cameos and lockets, ranked lists on satin
   ribbon tabs, the months hang from a charm bracelet, the ratings are five cameos, the reader type is read in an oval
   vanity mirror edged with lace. Generic romantic motifs drawn here with paths; no brand, product or pattern copied.
   Hearts only as small accents. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2;
  const DISP = "'Instrument Serif', Literata, serif", SCRIPT = "Allura, Literata, cursive", BODY = "Literata, serif";
  // palette: burgundy and cherry satin (the dark slots), cream, blush, rose, powder blue and lavender stripes (the light ones)
  const BURG = "#4a0e23", CHERRY = "#962040", CREAM = "#fff5ef", BLUSH = "#f9dbe0", ROSE = "#f3c0cc", POWDER = "#dce7f2", LAV = "#f1e0ef", HOT = "#b01c4b";
  const RED = "#a8173d", PINK = "#f0a1b6", DUSTY = "#e38aa3", LACE = "#fffaf5", CAMEO = "#fff8f2";
  const METAL = "#d9a6ae", METAL_DK = "#93606b", METAL_LT = "#f7e0e4";
  const STRIPE = { [BURG]: "#5c1634", [CHERRY]: "#a82c4e", [CREAM]: "#f9d6dd", [BLUSH]: "#f4c4d0", [ROSE]: "#fad6de", [POWDER]: "#c9d9ea", [LAV]: "#e8cfe5" };

  // ── text ──
  const disp = s => `${Math.round(s)}px ${DISP}`, dispI = s => `italic ${Math.round(s)}px ${DISP}`, script = s => `${Math.round(s)}px ${SCRIPT}`;
  const body = (s, w) => `${w === 600 ? 600 : 400} ${Math.round(s)}px ${BODY}`, bodyI = s => `italic ${Math.round(s)}px ${BODY}`;
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  const dark = c => c === C.ink || c === C.violet;
  const inkOn = bg => K.contrast(BURG, bg) >= K.contrast(CREAM, bg) ? BURG : CREAM;
  // the characters the renderer's guard lets through in the style's own fonts (its LATIN test). A name with anything else
  // is redrawn in the system font, so it goes in the serif at a smaller size instead of the script.
  const PLAIN = /^[\u0000-\u00ff\u0131\u0152\u0153\u02bb\u02bc\u02c6\u02da\u02dc\u0304\u0308\u2000-\u206f\u20ac\u2122\u2190-\u22ff\ufeff]*$/;
  const glyphs = s => String(s).match(/\P{M}\p{M}*/gu) || [];
  // the largest size (down to min) at which str fits in maxW
  function fitF(ctx, str, maxW, size, f, min) { let s = size; ctx.font = f(s); while (s > (min || 20) && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = f(s); } return s; }
  // word wrap without cutting words: how many lines, and whether every word fits on a line by itself
  function wraps(ctx, str, maxW) {
    const words = String(str).split(/\s+/); let n = 1, cur = "", ok = true;
    for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // shrink a font until str wraps into at most n lines with no word cut, then give back the lines
  function fitLines(ctx, str, maxW, n, size, f, min) {
    let s = size; ctx.font = f(s);
    for (;;) { const w = wraps(ctx, str, maxW); if ((w.n <= n && w.ok) || s <= min) break; s -= 2; ctx.font = f(s); }
    return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  // centred lines; returns the baseline under the last one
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

  // ── ovals ──
  const ellPer = (a, b) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
  // n points spaced evenly by arc length round an ellipse, starting at the top and going clockwise: [x, y, angle]
  function ovalPts(cx, cy, rx, ry, n, off) {
    const S = 240, acc = [0]; let px = 0, py = -ry;
    for (let i = 1; i <= S; i++) { const a = i / S * TAU, x = rx * Math.sin(a), y = -ry * Math.cos(a); acc.push(acc[i - 1] + Math.hypot(x - px, y - py)); px = x; py = y; }
    const tot = acc[S], out = []; let j = 0;
    for (let q = 0; q < n; q++) {
      const L = tot * (q + (off || 0)) / n; while (j < S - 1 && acc[j + 1] < L) j++;
      const a = (j + (L - acc[j]) / Math.max(1e-6, acc[j + 1] - acc[j])) / S * TAU; out.push([cx + rx * Math.sin(a), cy - ry * Math.cos(a), a]);
    }
    return out;
  }

  // ── pearls: two small sprites (white and blush), drawn once and reused ──
  let PT = null;
  function pearlTiles() {
    if (PT) return PT;
    const mk = t => {
      const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d");
      const sg = g.createRadialGradient(52, 56, 6, 52, 56, 42); sg.addColorStop(0, "rgba(55,5,22,0.42)"); sg.addColorStop(0.6, "rgba(55,5,22,0.16)"); sg.addColorStop(1, "rgba(55,5,22,0)");
      g.fillStyle = sg; g.fillRect(0, 0, 96, 96);
      const pg = g.createRadialGradient(33, 31, 2, 45, 45, 38); pg.addColorStop(0, "#ffffff"); pg.addColorStop(0.4, t); pg.addColorStop(0.82, K.mix(t, "#b8949c", 0.45)); pg.addColorStop(1, K.mix(t, "#7a5560", 0.62));
      g.fillStyle = pg; g.beginPath(); g.arc(45, 45, 37, 0, TAU); g.fill();
      g.strokeStyle = "rgba(255,228,234,0.7)"; g.lineWidth = 4; g.beginPath(); g.arc(45, 45, 29, 0.18 * Math.PI, 0.8 * Math.PI); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.ellipse(32, 30, 8.5, 5.5, -0.7, 0, TAU); g.fill();
      return c;
    };
    return (PT = [mk("#fbf3ec"), mk("#f6c6d2")]);
  }
  function pearl(ctx, x, y, r, pink) { const z = r / 37; ctx.drawImage(pearlTiles()[pink ? 1 : 0], x - 45 * z, y - 45 * z, 96 * z, 96 * z); }
  function pearlRing(ctx, cx, cy, rx, ry, pr, pink) { const n = Math.max(10, Math.floor(ellPer(rx, ry) / (pr * 2.08))); ovalPts(cx, cy, rx, ry, n, 0.5).forEach(([x, y]) => pearl(ctx, x, y, pr, pink)); }
  // seed pearls along a quadratic curve, every step pixels
  function pearlSwag(ctx, x0, y0, xc, yc, x1, y1, r, step, skip) {
    let prev = null, acc = 0, next = 0;
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xc + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * yc + t * t * y1;
      if (prev) acc += Math.hypot(x - prev[0], y - prev[1]); prev = [x, y];
      if (acc >= next) { if (!skip || !skip(x, y)) pearl(ctx, x, y, r); next += step; }
    }
  }

  // ── the satin bow: two loops, a knot, two tails with swallowtail ends, a sheen. s is half the bow's width.
  // o.tail stretches the tails, o.spread splays them; o.part "tails" or "top" draws only that half (to tuck something between)
  function bow(ctx, x, y, s, col, o) {
    o = o || {}; const T = o.tail == null ? 1 : o.tail, X = o.spread || 1, part = o.part || "all", soft = o.shadow == null ? s >= 110 : o.shadow;
    const lt = K.mix(col, "#ffffff", 0.42), dk = K.mix(col, "#1c0009", 0.36), dd = K.mix(col, "#1c0009", 0.6);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const shade = on => {
      ctx.shadowColor = !on ? "rgba(0,0,0,0)" : soft ? "rgba(45,0,15,0.32)" : "rgba(45,0,15,0.22)";
      ctx.shadowBlur = on && soft ? s * 0.09 : 0; ctx.shadowOffsetX = on && !soft ? s * 0.02 : 0; ctx.shadowOffsetY = on ? s * (soft ? 0.045 : 0.05) : 0;
    };
    if (part !== "top") [-1, 1].forEach(m => {
      ctx.beginPath(); ctx.moveTo(m * -0.05, 0.03);
      ctx.bezierCurveTo(m * 0.08, 0.38 * T, m * 0.27 * X, 0.8 * T, m * 0.37 * X, 1.18 * T);
      ctx.lineTo(m * 0.53 * X, 1.03 * T); ctx.lineTo(m * 0.7 * X, 1.12 * T);
      ctx.bezierCurveTo(m * 0.6 * X, 0.72 * T, m * 0.4, 0.32 * T, m * 0.21, -0.02);
      ctx.closePath();
      const g = ctx.createLinearGradient(m * 0.04, 0, m * 0.66 * X, 0.2); g.addColorStop(0, dk); g.addColorStop(0.42, col); g.addColorStop(0.7, lt); g.addColorStop(1, col);
      shade(true); ctx.fillStyle = g; ctx.fill(); shade(false);
      ctx.strokeStyle = dd; ctx.lineWidth = 0.013; ctx.stroke();
      // the twist part-way down, where the back of the ribbon shows
      ctx.beginPath(); ctx.moveTo(m * 0.2 * X, 0.62 * T); ctx.bezierCurveTo(m * 0.3 * X, 0.6 * T, m * 0.42 * X, 0.56 * T, m * 0.5 * X, 0.58 * T);
      ctx.lineTo(m * 0.55 * X, 0.72 * T); ctx.bezierCurveTo(m * 0.44 * X, 0.7 * T, m * 0.32 * X, 0.74 * T, m * 0.24 * X, 0.77 * T); ctx.closePath();
      ctx.fillStyle = dk; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.32)"; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(m * 0.12, 0.1); ctx.bezierCurveTo(m * 0.2 * X, 0.4 * T, m * 0.36 * X, 0.86 * T, m * 0.5 * X, 1.02 * T); ctx.stroke();
    });
    if (part !== "tails") {
      [-1, 1].forEach(m => {
        ctx.beginPath(); ctx.moveTo(m * 0.06, -0.11);
        ctx.bezierCurveTo(m * 0.22, -0.6, m * 0.84, -0.74, m * 1.0, -0.4);
        ctx.bezierCurveTo(m * 1.1, -0.16, m * 1.02, 0.2, m * 0.8, 0.27);
        ctx.bezierCurveTo(m * 0.56, 0.34, m * 0.26, 0.22, m * 0.06, 0.11);
        ctx.closePath();
        const g = ctx.createRadialGradient(m * 0.58, -0.38, 0.04, m * 0.5, -0.12, 0.78); g.addColorStop(0, lt); g.addColorStop(0.5, col); g.addColorStop(1, dk);
        shade(true); ctx.fillStyle = g; ctx.fill(); shade(false);
        ctx.strokeStyle = dd; ctx.lineWidth = 0.013; ctx.stroke();
        // the opening at the outer end, where you see into the loop
        ctx.beginPath(); ctx.moveTo(m * 0.99, -0.38); ctx.bezierCurveTo(m * 0.87, -0.2, m * 0.85, 0.06, m * 0.8, 0.25); ctx.bezierCurveTo(m * 0.98, 0.16, m * 1.07, -0.12, m * 0.99, -0.38); ctx.closePath();
        ctx.fillStyle = dd; ctx.fill();
        // pleats gathered into the knot, and the light along the top of the loop
        ctx.strokeStyle = dk; ctx.lineWidth = 0.022; ctx.globalAlpha = 0.75;
        ctx.beginPath(); ctx.moveTo(m * 0.12, -0.05); ctx.quadraticCurveTo(m * 0.42, -0.25, m * 0.72, -0.25); ctx.moveTo(m * 0.12, 0.06); ctx.quadraticCurveTo(m * 0.42, 0.1, m * 0.66, 0.17); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(m * 0.2, -0.36); ctx.bezierCurveTo(m * 0.38, -0.56, m * 0.74, -0.6, m * 0.92, -0.44); ctx.stroke();
      });
      ctx.beginPath(); ctx.ellipse(0, 0, 0.17, 0.2, 0, 0, TAU);
      const kg = ctx.createLinearGradient(-0.17, -0.2, 0.17, 0.2); kg.addColorStop(0, lt); kg.addColorStop(0.5, col); kg.addColorStop(1, dk);
      shade(true); ctx.fillStyle = kg; ctx.fill(); shade(false); ctx.strokeStyle = dd; ctx.lineWidth = 0.013; ctx.stroke();
      ctx.strokeStyle = dk; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.06, -0.17); ctx.quadraticCurveTo(-0.1, 0, -0.06, 0.17); ctx.moveTo(0.06, -0.17); ctx.quadraticCurveTo(0.1, 0, 0.06, 0.17); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-0.07, -0.12); ctx.quadraticCurveTo(0, -0.16, 0.07, -0.12); ctx.stroke();
    }
    ctx.restore();
  }
  // a long ribbon tail along a cubic curve p (four points), w0 wide at the top and w1 at its swallowtail end, with a twist
  function longTail(ctx, p, w0, w1, col) {
    const N = 48, L = [], R = [], u = t => 1 - t;
    const at = t => [0, 1].map(j => u(t) ** 3 * p[0][j] + 3 * u(t) ** 2 * t * p[1][j] + 3 * u(t) * t * t * p[2][j] + t ** 3 * p[3][j]);
    const tan = t => [0, 1].map(j => 3 * u(t) ** 2 * (p[1][j] - p[0][j]) + 6 * u(t) * t * (p[2][j] - p[1][j]) + 3 * t * t * (p[3][j] - p[2][j]));
    const C0 = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, [x, y] = at(t), [tx, ty] = tan(t), l = Math.hypot(tx, ty) || 1, w = (w0 + (w1 - w0) * t) / 2, nx = -ty / l, ny = tx / l;
      L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]); C0.push([x + nx * w * 0.18, y + ny * w * 0.18]);
    }
    const [ex, ey] = at(1), [tx, ty] = tan(1), tl = Math.hypot(tx, ty) || 1, nb = [ex - tx / tl * w1 * 0.6, ey - ty / tl * w1 * 0.6];
    const outline = () => { ctx.beginPath(); L.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineTo(nb[0], nb[1]); for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); };
    const dk = K.mix(col, "#1c0009", 0.36), dd = K.mix(col, "#1c0009", 0.6);
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    outline(); ctx.shadowColor = "rgba(45,0,15,0.3)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8; ctx.fillStyle = col; ctx.fill(); ctx.shadowColor = "rgba(0,0,0,0)";
    ctx.save(); ctx.clip();
    // the far half in shade, the twist where the back shows, a sheen down the near half
    ctx.beginPath(); R.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = N; i >= 0; i--) ctx.lineTo(C0[i][0], C0[i][1]); ctx.closePath(); ctx.fillStyle = dk; ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1;
    const a = Math.round(N * 0.48), b = Math.round(N * 0.6);
    ctx.beginPath(); ctx.moveTo(L[a][0], L[a][1]); ctx.lineTo(R[a + 2][0], R[a + 2][1]); ctx.lineTo(R[b + 2][0], R[b + 2][1]); ctx.lineTo(L[b][0], L[b][1]); ctx.closePath(); ctx.fillStyle = dd; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = w0 * 0.22; ctx.beginPath(); C0.forEach(([x, y], i) => { if (i < a - 1 || i > b + 2) { if (i === 0 || i === b + 3) ctx.moveTo(x, y); else ctx.lineTo(x, y); } }); ctx.stroke();
    ctx.restore();
    outline(); ctx.strokeStyle = dd; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
  }
  // a small heart, only ever as an accent
  function heart(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 12, s / 12); ctx.beginPath();
    ctx.moveTo(0, 10.5); ctx.bezierCurveTo(-3, 8, -12, 2.5, -12, -3.5); ctx.bezierCurveTo(-12, -8, -8.5, -10.5, -5.5, -10.5); ctx.bezierCurveTo(-3, -10.5, -1, -9, 0, -7);
    ctx.bezierCurveTo(1, -9, 3, -10.5, 5.5, -10.5); ctx.bezierCurveTo(8.5, -10.5, 12, -8, 12, -3.5); ctx.bezierCurveTo(12, 2.5, 3, 8, 0, 10.5); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.beginPath(); ctx.ellipse(-5.5, -5, 2.6, 1.6, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ── lace ──
  // a hole in the current path (filled evenodd): an ellipse, and a five-petal eyelet flower
  function hole(ctx, x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot || 0), y + rx * Math.sin(rot || 0)); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
  function flowerHole(ctx, x, y, s) {
    hole(ctx, x, y, s * 0.24, s * 0.24);
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; hole(ctx, x + Math.cos(a) * s * 0.64, y + Math.sin(a) * s * 0.64, s * 0.32, s * 0.15, a); }
  }
  // the foot of every card: eyelet lace with scallops along its top, a ribbon threaded through it, the address on it
  function laceFoot(ctx, k) {
    const top = 1802, r = 27, n = Math.ceil(W / (2 * r)) + 1, x0 = (W - n * 2 * r) / 2, d = dark(k.bg), sy = top + 24;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x0 - 4, H + 6); ctx.lineTo(x0 - 4, top);
    for (let i = 0; i < n; i++) ctx.arc(x0 + (2 * i + 1) * r, top, r, Math.PI, 0);
    ctx.lineTo(W + 4, top); ctx.lineTo(W + 4, H + 6); ctx.closePath();
    for (let i = 0; i < n; i++) { const cx = x0 + (2 * i + 1) * r; flowerHole(ctx, cx, top - 10, 12); ctx.moveTo(cx + 3, sy - 12); ctx.roundRect(cx - 3.5, sy - 12, 7, 24, 3.5); }
    ctx.shadowColor = "rgba(45,0,15,0.32)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = -2;
    ctx.fillStyle = LACE; ctx.fill("evenodd"); ctx.shadowColor = "rgba(0,0,0,0)";
    ctx.strokeStyle = "rgba(150,80,98,0.45)"; ctx.lineWidth = 1.3; ctx.stroke();
    // picots: little loops just outside the scallops
    ctx.beginPath(); for (let i = 0; i < n; i++) { const cx = x0 + (2 * i + 1) * r; ctx.moveTo(cx - r - 5, top); ctx.arc(cx, top, r + 5, Math.PI, 0); }
    ctx.setLineDash([0.1, 9]); ctx.lineCap = "round"; ctx.lineWidth = 5; ctx.strokeStyle = d ? LACE : "rgba(170,95,112,0.6)"; ctx.stroke(); ctx.setLineDash([]);
    // a stitched line inside the scallops
    ctx.beginPath(); for (let i = 0; i < n; i++) { const cx = x0 + (2 * i + 1) * r; ctx.moveTo(cx - r + 7, top); ctx.arc(cx, top, r - 7, Math.PI, 0); }
    ctx.setLineDash([3, 4]); ctx.lineWidth = 1.4; ctx.strokeStyle = "rgba(160,90,105,0.5)"; ctx.stroke(); ctx.setLineDash([]);
    // the ribbon: over one gap, under the next
    for (let i = 0; i < n - 1; i += 2) {
      const a = x0 + (2 * i + 1) * r + 2, b = x0 + (2 * i + 3) * r - 2;
      const g = ctx.createLinearGradient(0, sy - 8, 0, sy + 8); g.addColorStop(0, K.mix(RED, "#ffffff", 0.35)); g.addColorStop(0.45, RED); g.addColorStop(1, K.mix(RED, "#1c0009", 0.3));
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(a, sy - 8, b - a, 16, 3); ctx.fill();
    }
    ctx.textAlign = "center";
    if (!k.opts.clean) { ctx.fillStyle = BURG; ctx.font = disp(46); ctx.fillText("ficwrapped.yansquared.com", W / 2, 1888); }
    else { ctx.fillStyle = RED; ctx.globalAlpha = 0.85; ctx.font = script(56); ctx.fillText("FicWrapped", W / 2, 1892); }
    ctx.restore();
  }
  // scallops bulging out round a rectangle (a lace doily's edge), with an eyelet in each scallop
  function doilyPath(ctx, x, y, w, h, r) {
    const nx = Math.max(2, Math.round(w / (2 * r))), ny = Math.max(2, Math.round(h / (2 * r))), sx = w / nx, sy = h / ny, holes = [];
    ctx.moveTo(x, y);
    for (let i = 0; i < nx; i++) { ctx.arc(x + sx * (i + 0.5), y, sx / 2, Math.PI, 0); holes.push([x + sx * (i + 0.5), y - sx * 0.2]); }
    for (let i = 0; i < ny; i++) { ctx.arc(x + w, y + sy * (i + 0.5), sy / 2, -Math.PI / 2, Math.PI / 2); holes.push([x + w + sy * 0.2, y + sy * (i + 0.5)]); }
    for (let i = 0; i < nx; i++) { ctx.arc(x + w - sx * (i + 0.5), y + h, sx / 2, 0, Math.PI); holes.push([x + w - sx * (i + 0.5), y + h + sx * 0.2]); }
    for (let i = 0; i < ny; i++) { ctx.arc(x, y + h - sy * (i + 0.5), sy / 2, Math.PI / 2, Math.PI * 1.5); holes.push([x - sy * 0.2, y + h - sy * (i + 0.5)]); }
    ctx.closePath();
    return holes;
  }
  // a lace-edged card: the doily border, a dotted stitch line inside it; the content goes on the solid middle
  function doily(ctx, x, y, w, h, o) {
    o = o || {}; const r = o.r || 20;
    ctx.save();
    ctx.beginPath(); const holes = doilyPath(ctx, x, y, w, h, r); holes.forEach(([hx, hy]) => hole(ctx, hx, hy, r * 0.22, r * 0.22));
    ctx.shadowColor = "rgba(45,0,15,0.3)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.fillStyle = o.fill || LACE; ctx.fill("evenodd");
    ctx.shadowColor = "rgba(0,0,0,0)"; ctx.strokeStyle = "rgba(150,80,98,0.4)"; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(168,23,61,0.4)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(x + 14, y + 14, w - 28, h - 28, 6); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  // a ruffle of eyelet lace round an oval (rx, ry is its inner edge), d deep
  function laceOval(ctx, cx, cy, rx, ry, d) {
    const n = Math.max(18, Math.round(ellPer(rx + d, ry + d) / 50)), P = ovalPts(0, 0, rx + d * 0.66, ry + d * 0.66, n), Q = ovalPts(0, 0, rx + d * 1.32, ry + d * 1.32, n, 0.5);
    ctx.save(); ctx.translate(cx, cy); ctx.beginPath();
    P.forEach(([x, y], i) => { const [x2, y2] = P[(i + 1) % n], [qx, qy] = Q[i]; if (!i) ctx.moveTo(x, y); ctx.quadraticCurveTo(qx, qy, x2, y2); });
    ctx.closePath(); ctx.moveTo(rx - 2, 0); ctx.ellipse(0, 0, rx - 2, ry - 2, 0, 0, TAU);
    ovalPts(0, 0, rx + d * 0.72, ry + d * 0.72, n, 0.5).forEach(([x, y, a]) => flowerHole(ctx, x, y, d * 0.3));
    ovalPts(0, 0, rx + d * 0.28, ry + d * 0.28, n * 2).forEach(([x, y]) => hole(ctx, x, y, 3.2, 3.2));
    ctx.shadowColor = "rgba(45,0,15,0.3)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; ctx.fillStyle = LACE; ctx.fill("evenodd");
    ctx.shadowColor = "rgba(0,0,0,0)"; ctx.strokeStyle = "rgba(150,80,98,0.4)"; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.restore();
  }

  // ── cameos and lockets: a rose-metal bezel ringed with pearls, a shell ground, an engraved line; content by the caller ──
  function cameo(ctx, cx, cy, rx, ry, o) {
    o = o || {}; const fill = o.fill || CAMEO, pr = o.pr || Math.max(7, Math.min(15, Math.min(rx, ry) * 0.06)), b = pr * 1.75;
    ctx.save();
    if (o.soft !== false) { ctx.shadowColor = "rgba(45,0,15,0.36)"; ctx.shadowBlur = Math.min(26, rx * 0.12); ctx.shadowOffsetY = Math.min(12, rx * 0.05); }
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + b, ry + b, 0, 0, TAU);
    const mg = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); mg.addColorStop(0, METAL_LT); mg.addColorStop(0.45, METAL); mg.addColorStop(1, METAL_DK);
    ctx.fillStyle = mg; ctx.fill(); ctx.shadowColor = "rgba(0,0,0,0)";
    const g = ctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.35, 0, cx, cy, Math.max(rx, ry) * 1.05); g.addColorStop(0, K.mix(fill, "#ffffff", 0.55)); g.addColorStop(0.7, fill); g.addColorStop(1, K.mix(fill, "#5a1a2c", 0.14));
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(90,20,45,0.45)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = o.line || "rgba(150,60,85,0.3)"; ctx.lineWidth = o.line ? 5 : 2; ctx.beginPath(); ctx.ellipse(cx, cy, rx - 11, ry - 11, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    if (o.pearls !== false) pearlRing(ctx, cx, cy, rx + b * 0.52, ry + b * 0.52, pr, o.pink);
    if (o.bow) bow(ctx, cx, cy - ry - b * 0.7, o.bowS || Math.max(40, rx * 0.36), o.bow, { tail: 0.8, spread: 1.1 });
  }

  // ── a length of satin ribbon lying flat: swallowtail-cut right end (both ends with o.both), a sheen, woven edges ──
  function ribbon(ctx, x, y, w, h, col, o) {
    o = o || {}; const n = o.flat ? 0 : (o.notch || Math.min(h * 0.5, w * 0.22)), lt = K.mix(col, "#ffffff", 0.34), dk = K.mix(col, "#1c0009", 0.28);
    const path = () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); if (n) ctx.lineTo(x + w - n, y + h / 2); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); if (o.both && n) ctx.lineTo(x + n, y + h / 2); ctx.closePath(); };
    ctx.save(); path();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, lt); g.addColorStop(0.3, col); g.addColorStop(0.78, col); g.addColorStop(1, dk);
    if (o.soft !== false) { ctx.save(); ctx.translate(2, 5); path(); ctx.fillStyle = "rgba(45,0,15,0.2)"; ctx.fill(); ctx.restore(); path(); }
    ctx.fillStyle = g; ctx.fill();
    if (o.edge) { ctx.strokeStyle = o.edge; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.clip(); ctx.strokeStyle = "rgba(255,255,255,0.42)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + 4.5); ctx.lineTo(x + w, y + 4.5); ctx.moveTo(x, y + h - 4.5); ctx.lineTo(x + w, y + h - 4.5); ctx.stroke();
    ctx.restore();
  }

  // ── the field: fine vertical candy stripes and a satin sheen ──
  function field(ctx, bg) {
    const d = dark(bg);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); for (let x = 12; x < W; x += 40) ctx.rect(x, 0, 20, H); ctx.fillStyle = STRIPE[bg] || K.mix(bg, "#ffffff", 0.35); ctx.fill();
    ctx.beginPath(); for (let x = 31; x < W; x += 40) ctx.rect(x, 0, 2, H); ctx.fillStyle = d ? "rgba(255,255,255,0.07)" : "rgba(168,23,61,0.07)"; ctx.fill();
    const g = ctx.createLinearGradient(0, 0, W, H * 0.7);
    g.addColorStop(0, `rgba(255,255,255,${d ? 0.1 : 0.2})`); g.addColorStop(0.32, "rgba(255,255,255,0)"); g.addColorStop(0.6, `rgba(255,255,255,${d ? 0.07 : 0.12})`); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (d) { const v = ctx.createRadialGradient(W / 2, H * 0.45, 420, W / 2, H * 0.45, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(20,0,8,0.3)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
  }
  // the progress: a pearl strand across the top held by the bow, a big pearl for each card (the ones so far lustrous, this
  // one blush, the rest empty settings), seed pearls between. The cover has no small bow: its big one is below.
  function strand(ctx, k, big) {
    const d = dark(k.bg), n = Math.max(1, k.total), y = 58, gap = 118, xs = [];
    const place = (a, b, m) => { for (let i = 0; i < m; i++) xs.push(m === 1 ? (a + b) / 2 : a + (b - a) * i / (m - 1)); };
    if (big) place(96, W - 96, n); else { const nl = Math.ceil(n / 2); place(96, W / 2 - gap, nl); place(W / 2 + gap, W - 96, n - nl); }
    ctx.save();
    ctx.strokeStyle = d ? "rgba(255,235,240,0.5)" : "rgba(110,25,50,0.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = 7.5; x < W; x += 15) if (!xs.some(p => Math.abs(p - x) < 24) && (big || Math.abs(x - W / 2) > 64)) pearl(ctx, x, y, 4.8);
    xs.forEach((x, i) => {
      if (i < k.idx) pearl(ctx, x, y, 13);
      else if (i === k.idx) pearl(ctx, x, y, 17, true);
      else { ctx.fillStyle = d ? "rgba(255,240,244,0.16)" : "rgba(255,255,255,0.55)"; ctx.strokeStyle = d ? "rgba(255,235,240,0.55)" : "rgba(110,25,50,0.42)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 9.5, 0, TAU); ctx.fill(); ctx.stroke(); }
    });
    ctx.restore();
    if (!big) bow(ctx, W / 2, y + 2, 84, d ? PINK : RED, { tail: 0.82, spread: 1.15, shadow: false });
  }

  // a card title: centred, up to two lines (one when one is set), shrunk rather than cut
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M; ctx.save(); ctx.textAlign = "center";
    const s1 = fitF(ctx, str, maxW, 100, disp, 56);
    if (one || (s1 >= 84 && ctx.measureText(str).width <= maxW)) { ctx.fillText(str, W / 2, y, maxW); ctx.restore(); return y + 92; }
    const { s, ls } = fitLines(ctx, str, maxW, 2, 100, disp, 60), lh = Math.round(s * 0.98);
    ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * lh)); ctx.restore();
    return y + ls.length * lh;
  }
  const NOTE_MONTHS = st => String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.");
  function note(ctx, str, col, y) { ctx.save(); ctx.fillStyle = col; ctx.font = body(28); ctext(ctx, str, W / 2, y || 1662, W - 2 * M, 38, 2); ctx.restore(); }

  // ── cards ──
  // the cover: a big satin bow tied on a pearl-rimmed cameo; its tails run down behind it
  // a name: the script while it stays big enough to read, else the serif italic, which reads better small. A name in
  // another alphabet goes in the serif and the guard redraws it in the system font at the same size.
  function nameFit(ctx, str, maxW, size, floor) {
    if (!PLAIN.test(str)) return fitF(ctx, str, maxW, Math.round(size * 0.6), disp, 24);
    const s = fitF(ctx, str, maxW, size, script, floor);
    if (ctx.measureText(str).width <= maxW) return s;
    return fitF(ctx, str, maxW, Math.round(size * 0.6), dispI, 24);
  }
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", cx = W / 2, cy = 905, rx = 312, ry = 402, by = 418, bs = 340;
    [-1, 1].forEach(m => longTail(ctx, [[cx + m * 30, by + 30], [cx + m * 250, by + 150], [cx + m * 470, by + 300], [cx + m * 372, 1330]], 74, 100, RED));
    cameo(ctx, cx, cy, rx, ry, { pr: 15 });
    bow(ctx, cx, by, bs, RED, { part: "top" });
    ctx.save(); ctx.textAlign = "center";
    const nm = o.user ? `${o.user}'s` : "Your";
    ctx.fillStyle = RED; nameFit(ctx, nm, 2 * rx - 136, 104, 52); ctx.fillText(nm, cx, cy - 192);
    const yr = st.year === "all" ? "Ever" : String(st.year);
    ctx.fillStyle = BURG; fitF(ctx, yr, 2 * rx - 130, 300, disp, 120); ctx.fillText(yr, cx, cy + 96);
    ctx.font = dispI(64); ctx.fillText(writer ? "on AO3, written." : "on AO3, wrapped.", cx, cy + 192);
    heart(ctx, cx, cy + 262, 15, RED);
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.`
      : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.fillStyle = BURG; ctx.font = dispI(50); ctext(ctx, line, cx, cy + ry + 120, W - 2 * M - 40, 60, 3);
    ctx.restore();
    // a swag of pearls under it all, caught up in the middle with a little bow
    pearlSwag(ctx, 60, 1640, 300, 1760, W / 2, 1668, 7, 17);
    pearlSwag(ctx, W / 2, 1668, W - 300, 1760, W - 60, 1640, 7, 17);
    bow(ctx, W / 2, 1664, 58, RED, { tail: 0.75, spread: 1.1, shadow: false });
    return C.sun;
  }

  // ── the months: one charm bracelet snaking down the card, a charm for each month as big as its count ──
  // fine chain along quadratic segments [x0, y0, xc, yc, x1, y1]: little links, face-on and edge-on in turn, a pearl every few
  function chain(ctx, segs, every) {
    const pts = []; let acc = 0, next = 0, prev = null;
    segs.forEach(([x0, y0, xc, yc, x1, y1]) => {
      for (let i = 0; i <= 150; i++) {
        const t = i / 150, u = 1 - t, x = u * u * x0 + 2 * u * t * xc + t * t * x1, y = u * u * y0 + 2 * u * t * yc + t * t * y1;
        if (prev) acc += Math.hypot(x - prev[0], y - prev[1]); prev = [x, y];
        if (acc >= next) { pts.push([x, y, Math.atan2(2 * u * (yc - y0) + 2 * t * (y1 - yc), 2 * u * (xc - x0) + 2 * t * (x1 - xc))]); next += 13; }
      }
    });
    const bead = i => every && i % every === every >> 1;
    ctx.save();
    pts.forEach(([x, y, a], i) => {
      if (bead(i)) return;
      ctx.beginPath(); ctx.ellipse(x, y, 9, i % 2 ? 2.6 : 5.6, a, 0, TAU);
      ctx.strokeStyle = METAL_DK; ctx.lineWidth = 4.2; ctx.stroke(); ctx.strokeStyle = i % 2 ? METAL : METAL_LT; ctx.lineWidth = 2; ctx.stroke();
    });
    ctx.restore();
    pts.forEach(([x, y], i) => { if (bead(i)) pearl(ctx, x, y, 8.5); });
  }
  // the charm shapes, centred on 0,0 at size r (k grows the outline): an oval locket, a padlock, a teardrop.
  // top: where the jump ring holds it; face: the middle of the room for the month and its count
  const CHARM = [
    { top: r => -1.1 * r, face: () => 0, path(ctx, r, k) { ctx.ellipse(0, 0, 0.9 * r + k, 1.1 * r + k, 0, 0, TAU); } },
    { top: r => -1.18 * r, face: r => 0.16 * r, path(ctx, r, k) { ctx.roundRect(-0.88 * r - k, -0.56 * r - k, 1.76 * r + 2 * k, 1.46 * r + 2 * k, 0.32 * r + k); } },
    { top: r => -1.24 * r, face: r => 0.24 * r, path(ctx, r, k) {
      const s = r + k; ctx.moveTo(0, -1.24 * s); ctx.bezierCurveTo(0.36 * s, -0.8 * s, 0.98 * s, -0.32 * s, 0.98 * s, 0.22 * s);
      ctx.bezierCurveTo(0.98 * s, 0.78 * s, 0.54 * s, 1.08 * s, 0, 1.08 * s); ctx.bezierCurveTo(-0.54 * s, 1.08 * s, -0.98 * s, 0.78 * s, -0.98 * s, 0.22 * s);
      ctx.bezierCurveTo(-0.98 * s, -0.32 * s, -0.36 * s, -0.8 * s, 0, -1.24 * s); ctx.closePath(); } }
  ];
  // a charm hanging on a jump ring from (x, ay), tilted a little; text(faceY) writes on it in its own frame
  function charm(ctx, x, ay, r, shape, fill, rot, text) {
    const S = CHARM[shape], drop = 12 - (shape === 1 ? -1.18 * r : S.top(r + 9));
    ctx.save(); ctx.translate(x, ay + 4); ctx.rotate(rot || 0);
    ctx.lineWidth = 4.5; ctx.strokeStyle = METAL_DK; ctx.beginPath(); ctx.ellipse(0, 6, 6.5, 11, 0, 0, TAU); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = METAL_LT; ctx.stroke();
    ctx.translate(0, drop);
    const mg = ctx.createLinearGradient(-r, -r, r, r); mg.addColorStop(0, METAL_LT); mg.addColorStop(0.5, METAL); mg.addColorStop(1, METAL_DK);
    if (shape === 1) { // the padlock's shackle
      ctx.lineCap = "butt"; ctx.strokeStyle = METAL_DK; ctx.lineWidth = 0.2 * r; ctx.beginPath(); ctx.arc(0, -0.56 * r, 0.52 * r, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = mg; ctx.lineWidth = 0.13 * r; ctx.stroke();
    }
    ctx.save(); ctx.translate(4, 7); ctx.beginPath(); S.path(ctx, r, 9); ctx.fillStyle = "rgba(45,0,15,0.22)"; ctx.fill(); ctx.restore();
    ctx.beginPath(); S.path(ctx, r, 9); ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = "rgba(90,30,50,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); S.path(ctx, r, 0);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r * 1.15); g.addColorStop(0, K.mix(fill, "#ffffff", 0.5)); g.addColorStop(0.7, fill); g.addColorStop(1, K.mix(fill, "#3c0a1a", 0.12));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "rgba(90,30,50,0.45)"; ctx.lineWidth = 1.5; ctx.stroke();
    if (shape === 0) { ctx.strokeStyle = "rgba(150,60,85,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 0.9 * r - 9, 1.1 * r - 9, 0, 0, TAU); ctx.stroke(); }
    if (text) text(S.face(r));
    ctx.restore();
  }
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0, r0 = K.rng("charms:" + st.kind);
    ctx.fillStyle = RED; const hy = heading(ctx, st.year === "all" ? "Your months on AO3" : "Your reading year", 330, k, true);
    ctx.fillStyle = BURG; ctx.font = dispI(44); ctext(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, W / 2, hy + 2, W - 2 * M, 52, 2);
    const max = Math.max(1, ...ms), FILL = [CAMEO, "#fde4ea", "#e4edf8", "#f6e4f1"], x0 = M - 34, x1 = W - M + 34, sag = 28, Y = [552, 914, 1276];
    // the bracelet: three swags joined by turns at the sides, a ring at one end and a toggle bar at the other
    chain(ctx, [[x0, Y[0], W / 2, Y[0] + 2 * sag, x1, Y[0]], [x1, Y[0], x1 + 84, (Y[0] + Y[1]) / 2, x1, Y[1]], [x1, Y[1], W / 2, Y[1] + 2 * sag, x0, Y[1]],
      [x0, Y[1], x0 - 84, (Y[1] + Y[2]) / 2, x0, Y[2]], [x0, Y[2], W / 2, Y[2] + 2 * sag, x1, Y[2]]], 9);
    ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = METAL_DK; ctx.beginPath(); ctx.arc(x0 - 16, Y[0], 15, 0, TAU); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = METAL_LT; ctx.stroke();
    ctx.translate(x1 + 12, Y[2]); ctx.rotate(Math.PI / 2); ctx.fillStyle = METAL; ctx.strokeStyle = METAL_DK; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-22, -5, 44, 10, 5); ctx.fill(); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 12; i++) {
      const q = Math.floor(i / 4), j = i % 4, n = ms[i], x = M + (j + 0.5) * (W - 2 * M) / 4, t = (x - x0) / (x1 - x0), ay = Y[q] + 4 * sag * t * (1 - t);
      const r = 72 + 30 * Math.sqrt(n / max), busy = i === b && n > 0, cs = Math.round(60 + 0.2 * r);
      charm(ctx, x, ay, r, (i + q) % 3, busy ? RED : FILL[i % 4], (r0() - 0.5) * 0.12, fy => {
        ctx.textAlign = "center"; ctx.fillStyle = busy ? CREAM : BURG;
        const s = fitF(ctx, K.fmt(n), r * 1.4, cs, disp, 30), by = fy + 0.36 * s + 6; ctx.fillText(K.fmt(n), 0, by);
        ctx.font = dispI(Math.round(30 + 0.04 * r)); ctx.fillText(K.MONTHS[i], 0, by - 0.7 * s - 10);
      });
      if (busy) bow(ctx, x, ay + 2, 36, PINK, { tail: 0.7, shadow: false });
    }
    note(ctx, NOTE_MONTHS(st), BURG);
    return C.paper;
  }

  // ── the ratings: five cameos as big as their counts, each named on a ribbon tab ──
  const RIN = { "General Audiences": "#d4efdf", "Teen And Up Audiences": "#fbf0c8", "Mature": "#fddcc6", "Explicit": "#f9ccd2", "Not Rated": "#e6e3ee" };
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    ctx.fillStyle = CREAM; const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k, false);
    const max = Math.max(1, ...st.ratings.map(r => r.n)), r1 = Math.max(hy + 300, 800), r2 = r1 + 452;
    const POS = [[222, r1], [540, r1], [858, r1], [386, r2], [694, r2]];
    st.ratings.forEach((r, i) => {
      const [x, cy] = POS[i] || [540, r2], f = Math.sqrt(r.n / max), rx = 92 + 48 * f, ry = rx * 1.2, pct = base ? Math.round(r.n / base * 100) : 0;
      cameo(ctx, x, cy, rx, ry, { fill: RIN[r.name] || CAMEO, pr: Math.max(7, rx * 0.075), line: K.RCOL[r.name] });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG;
      fitF(ctx, `${pct}%`, rx * 1.5, rx * 0.74, disp, 30); ctx.fillText(`${pct}%`, x, cy + rx * 0.14);
      const cnt = plural(r.n, unit); fitF(ctx, cnt, rx * 1.46, Math.max(26, rx * 0.22), s => body(s, 600), 22); ctx.fillText(cnt, x, cy + rx * 0.14 + Math.max(42, rx * 0.36));
      const nm = K.RSHORT[r.name] || r.name; ctx.font = body(28, 600); const tw = ctx.measureText(nm).width + 64, ty = cy + ry + 32;
      ribbon(ctx, x - tw / 2, ty, tw, 46, PINK, { both: true }); ctx.fillStyle = BURG; ctx.fillText(nm, x, ty + 33);
      ctx.restore();
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) { ctx.save(); ctx.fillStyle = CREAM; ctx.font = dispI(42); ctx.textAlign = "center"; ctx.fillText("Categories", W / 2, r2 + 330); ctx.font = body(40, 600); ctext(ctx, cats, W / 2, r2 + 388, W - 2 * M, 50, 2); ctx.restore(); }
    return C.violet;
  }

  // ── ranked lists on satin ribbon tabs ──
  // the name, then a ribbon as long as its share of the top one with the count on it; a pearl for each place on a strand
  // down the left, its number small. A short list is drawn bigger.
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n); if (!items.length) return y;
    const d = fg === CREAM, max = Math.max(1, items[0].n), bottom = 1700, x0 = M + 76, fullW = W - M - x0;
    const RIB = d ? [PINK, LACE, PINK, LACE, PINK] : [RED, DUSTY, BURG, PINK, RED];
    const ml = items.length <= 3 ? 3 : 2;
    let sc = items.length <= 3 ? 1.6 : items.length === 4 ? 1.5 : 1.36, L;
    for (;;) {
      const ns = Math.round(o.size * 1.1 * sc), lh = Math.round(ns * 1.0), rh = Math.round(48 * Math.min(1.15, sc)), gap = Math.round(44 * sc), cs = Math.round(31 * Math.min(1.12, sc));
      ctx.font = disp(ns);
      const rows = items.map(it => { const ls = K.lines(ctx, o.label(it), fullW, ml); return { ls, h: ls.length * lh + 12 + rh }; });
      const tot = rows.reduce((s, r) => s + r.h, 0) + gap * (rows.length - 1);
      L = { ns, lh, rh, gap, cs, rows, tot };
      const cut = sc > 1 && items.some(it => { const w = wraps(ctx, o.label(it), fullW); return w.n > ml || !w.ok; });
      if (sc <= 0.78 || (y + tot <= bottom && !cut)) break;
      sc -= 0.04;
    }
    if (y + L.tot < bottom - 40) y += Math.min(420, (bottom - y - L.tot) * 0.42);
    const mids = [];
    ctx.save(); ctx.textAlign = "left";
    items.forEach((it, i) => {
      const { ls, h } = L.rows[i], ry = y + ls.length * L.lh + 12;
      ctx.fillStyle = fg; ctx.font = disp(L.ns); ls.forEach((l, j) => ctx.fillText(l, x0, y + L.ns * 0.78 + j * L.lh));
      const cnt = `${K.fmt(it.n)} ${o.unit}${it.n === 1 ? "" : "s"}`; ctx.font = body(L.cs, 600); const cw = ctx.measureText(cnt).width;
      const len = Math.max(130, fullW * it.n / max), col = RIB[i % RIB.length], inside = len - L.rh * 0.5 - 36 >= cw;
      ribbon(ctx, x0, ry, len, L.rh, col, { edge: col === LACE ? "rgba(168,23,61,0.4)" : null });
      ctx.fillStyle = inside ? inkOn(col) : fg; ctx.textAlign = inside ? "right" : "left";
      ctx.fillText(cnt, inside ? x0 + len - L.rh * 0.5 - 16 : x0 + len + 14, ry + L.rh / 2 + L.cs * 0.35);
      ctx.textAlign = "left";
      mids.push(y + h / 2);
      y += h + L.gap;
    });
    ctx.restore();
    const px = M + 22;
    if (mids.length > 1) for (let yy = mids[0]; yy <= mids[mids.length - 1]; yy += 14) if (!mids.some(m => Math.abs(m - yy) < 28)) pearl(ctx, px, yy, 4.6);
    mids.forEach((m, i) => { pearl(ctx, px, m, 22, i === 0); ctx.save(); ctx.fillStyle = BURG; ctx.font = disp(24); ctx.textAlign = "center"; ctx.fillText(String(i + 1), px, m + 8); ctx.restore(); });
    return y;
  }
  function ranked(ctx, k, title, sub, list, ro, bg) {
    ctx.fillStyle = RED; const y = heading(ctx, title, 330, k, false);
    let y2 = y - 30;
    if (sub) { ctx.save(); ctx.fillStyle = BURG; ctx.font = dispI(44); ctx.textAlign = "center"; ctx.fillText(sub, W / 2, y + 4, W - 2 * M); ctx.restore(); y2 = y + 30; }
    const o = Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54 }, ro);
    if (list.length) rank(ctx, list, y2 + 60, BURG, null, o, k);
    else { ctx.save(); ctx.fillStyle = BURG; ctx.font = dispI(48); ctx.textAlign = "center"; ctx.fillText("Nothing tagged here yet", W / 2, y2 + 220); ctx.restore(); }
    return bg;
  }
  const yearSub = (st, n, unit, all) => `${plural(n, unit)} ${st.year === "all" ? all : "this year"}`;
  const fandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you lived", yearSub(st, st.fandoms.length, "fandom", "in all"), st.fandoms, { label: x => x.short }, C.paper);
  const ships = (ctx, st, o, k) => ranked(ctx, k, "The ships you sailed", "", st.ships, { size: 50 }, C.coral);
  const characters = (ctx, st, o, k) => ranked(ctx, k, "Who you kept coming back to", "", st.chars, {}, C.mint);
  const wfandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you wrote", yearSub(st, st.fandoms.length, "fandom", "so far"), st.fandoms, { label: x => x.short, unit: "work" }, C.paper);
  const wships = (ctx, st, o, k) => ranked(ctx, k, "The ships you wrote", "", st.ships, { size: 50, unit: "work" }, C.coral);
  const wchars = (ctx, st, o, k) => ranked(ctx, k, "Who you wrote about", "", st.chars, { unit: "work" }, C.mint);

  // ── the numbers: the big one in a cameo under a bow, the rest in four lockets ──
  function tally(ctx, k, lead, big, unit, rows, foot) {
    const cx = W / 2, cy = 618, rx = 320, ry = 268;
    cameo(ctx, cx, cy, rx, ry, { pr: 14, bow: PINK, bowS: 120 });
    ctx.save(); ctx.textAlign = "center";
    ctx.fillStyle = BURG; ctx.font = dispI(56); ctx.fillText(lead, cx, cy - 130);
    ctx.fillStyle = RED; fitF(ctx, big, 2 * rx - 130, 250, disp, 90); ctx.fillText(big, cx, cy + 82);
    ctx.fillStyle = BURG; fitF(ctx, unit, 2 * rx - 170, 54, dispI, 30); ctx.fillText(unit, cx, cy + 168);
    ctx.restore();
    const FL = [BLUSH, CAMEO, POWDER, LAV];
    rows.forEach(([a, b], i) => {
      const lx = i % 2 ? 772 : 308, ly = 1112 + Math.floor(i / 2) * 318, lrx = 200, lry = 124;
      cameo(ctx, lx, ly, lrx, lry, { fill: FL[i], pr: 9, soft: false, bow: PINK, bowS: 42 });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG; fitF(ctx, a, 2 * lrx - 90, 96, disp, 40); ctx.fillText(a, lx, ly + 18);
      ctx.font = dispI(34); K.lines(ctx, b, 2 * lrx - 110, 2).forEach((l, j) => ctx.fillText(l, lx, ly + 64 + j * 36)); ctx.restore();
    });
    note(ctx, foot, CREAM, 1664);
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

  // ── the tags: snipped lengths of ribbon, as big as how often each came up ──
  function tags(ctx, st, o, k) {
    ctx.fillStyle = RED; const hy = heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.save(); ctx.fillStyle = BURG; ctx.font = dispI(44); ctx.textAlign = "center"; ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", W / 2, hy + 4, W - 2 * M); ctx.restore();
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), maxW = W - 2 * M, gap = 18, r = k.rnd;
    const pieces = list.map((t, i) => {
      let s = Math.round(46 + 34 * Math.sqrt(t.n / max)); ctx.font = disp(s);
      const lim = () => maxW - s * 1.9; let lb = t.name;
      while (s > 34 && ctx.measureText(lb).width > lim()) { s -= 2; ctx.font = disp(s); }
      if (ctx.measureText(lb).width > lim()) { while (lb.length > 1 && ctx.measureText(lb + "…").width > lim()) lb = lb.slice(0, -1); lb = lb.trimEnd() + "…"; }
      return { s, lb, w: ctx.measureText(lb).width + s * 1.9, h: Math.round(s * 1.42), col: i < 3 ? RED : i < 7 ? PINK : LACE, rot: (r() - 0.5) * 0.05 };
    });
    const rows = []; let cur = [], cw = 0;
    pieces.forEach(p => { if (cur.length && cw + gap + p.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + p.w; cur.push(p); });
    if (cur.length) rows.push(cur);
    const top = hy + 80, fitRows = []; let tot = 0;
    for (const row of rows) { const rh = Math.max(...row.map(p => p.h)); if (top + tot + rh > 1712) break; fitRows.push(row); tot += rh + 30; }
    let y = top + Math.max(0, (1712 - top - tot) * 0.4);
    for (const row of fitRows) {
      const rh = Math.max(...row.map(p => p.h));
      const used = row.reduce((s, p) => s + p.w, 0) + gap * (row.length - 1); let x = W / 2 - used / 2;
      row.forEach(p => {
        ctx.save(); ctx.translate(x + p.w / 2, y + rh / 2); ctx.rotate(p.rot);
        ribbon(ctx, -p.w / 2, -p.h / 2, p.w, p.h, p.col, { both: true, notch: p.h * 0.36, edge: p.col === LACE ? "rgba(168,23,61,0.45)" : null });
        ctx.fillStyle = inkOn(p.col); ctx.font = disp(p.s); ctx.textAlign = "center"; ctx.fillText(p.lb, 0, p.s * 0.33);
        ctx.restore(); x += p.w + gap;
      });
      y += rh + 30;
    }
    return C.lilac;
  }

  // ── the reader type, read in an oval vanity mirror edged with lace, a bow on top ──
  function type(ctx, st, o, k) {
    const t = st.type, cx = W / 2, name = t.name.replace(/^The /, ""), cy = 930, rx = 350, ry = 460;
    ctx.save(); ctx.fillStyle = BURG; ctx.font = body(28, 600); spaced(ctx, st.kind === "writer" ? "YOUR WRITER TYPE" : "YOUR READER TYPE", cx, 272, 7, "center"); ctx.restore();
    laceOval(ctx, cx, cy, rx + 16, ry + 16, 50);
    ctx.save(); ctx.shadowColor = "rgba(45,0,15,0.3)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + 22, ry + 22, 0, 0, TAU);
    const mg = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); mg.addColorStop(0, METAL_LT); mg.addColorStop(0.5, METAL); mg.addColorStop(1, METAL_DK); ctx.fillStyle = mg; ctx.fill(); ctx.restore();
    // the glass: silvered, a blush reflection low down, two glints
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.clip();
    const g = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx * 0.6, cy + ry); g.addColorStop(0, "#fbfcfe"); g.addColorStop(0.45, "#e9ecf3"); g.addColorStop(1, "#d3d9e4");
    ctx.fillStyle = g; ctx.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry);
    const p = ctx.createRadialGradient(cx, cy + ry, 0, cx, cy + ry, ry * 1.1); p.addColorStop(0, "rgba(246,186,203,0.5)"); p.addColorStop(1, "rgba(246,186,203,0)"); ctx.fillStyle = p; ctx.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry);
    ctx.translate(cx, cy); ctx.rotate(-0.62); ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(-rx * 1.6, -ry * 0.62, rx * 3.2, 54); ctx.fillRect(-rx * 1.6, -ry * 0.62 + 80, rx * 3.2, 16);
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(-rx * 1.6, ry * 0.5, rx * 3.2, 30);
    ctx.restore();
    ctx.strokeStyle = "rgba(90,30,50,0.45)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
    pearlRing(ctx, cx, cy, rx + 11, ry + 11, 9);
    bow(ctx, cx, cy - ry - 32, 150, RED, { tail: 0.95, spread: 1.25 });
    // in the glass: "The", the name, the line, centred
    const f = fitLines(ctx, name, 2 * rx - 150, 3, 124, disp, 64), lh = Math.round(f.s * 0.98);
    ctx.font = dispI(44); const tl = K.lines(ctx, t.line, 2 * rx - 130, 4);
    const block = 58 + 26 + f.ls.length * lh + 34 + tl.length * 54; let y = cy - block / 2 + 46;
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG; ctx.font = dispI(58); ctx.fillText("The", cx, y); y += 26 + f.s * 0.8;
    ctx.fillStyle = RED; ctx.font = disp(f.s); f.ls.forEach((l, i) => ctx.fillText(l, cx, y + i * lh)); y += (f.ls.length - 1) * lh + 34 + 44;
    ctx.fillStyle = BURG; ctx.font = dispI(44); tl.forEach((l, i) => ctx.fillText(l, cx, y + i * 54));
    if (t.traits.length) { ctx.font = dispI(40); ctx.fillText("With a side of:", cx, cy + ry + 128); ctx.font = body(38, 600); ctext(ctx, t.traits.join(" · "), cx, cy + ry + 182, W - 2 * M, 48, 2); }
    ctx.restore();
    return C.coral;
  }

  // ── a work on a lace doily: the title, then the lines under it; returns the doily's foot ──
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
  function workDoily(ctx, title, subs, n, ts) {
    ts = ts || 60; const x = M, w = W - 2 * M, lh = Math.round(ts * 1.13); ctx.font = dispI(ts); const tl = K.lines(ctx, title, w - 130, n || 3);
    const ss = subs.filter(s => s && s[0]), top = Math.round(ts * 1.66), h = top + 4 + (tl.length - 1) * lh + ss.length * 50 + 96;
    return { h, draw(y) {
      doily(ctx, x, y, w, h, { r: 20 });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG; ctx.font = dispI(ts);
      tl.forEach((l, i) => ctx.fillText(l, W / 2, y + top + i * lh));
      let yy = y + top + (tl.length - 1) * lh + 60;
      ss.forEach(([str, col, f]) => { ctx.fillStyle = col || BURG; ctx.font = f || body(34); ctx.fillText(K.lines(ctx, str, w - 130, 1)[0] || "", W / 2, yy); yy += 50; });
      ctx.restore(); return y + h;
    } };
  }
  // the most-visited fic, and a pearl strung for every visit
  function reread(ctx, st, o, k) {
    const w = st.reread, v = Math.max(1, w.v || 1);
    ctx.fillStyle = CREAM; const hy = heading(ctx, "The one you couldn't put down", 330, k, false);
    const fl = (w.f || []).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
    const D = workDoily(ctx, w.t, [[(w.a && w.a.length ? "by " + w.a.join(", ") : "")], [fl, RED, body(34, 600)], [`${K.fmt(w.w)} words`, BURG, body(30)]], 4, 66);
    const top = hy + 24, gap = Math.max(40, Math.min(140, (1712 - top - D.h - 446 - 150) / 3));
    const cy = D.draw(top + gap * 0.4) + gap + 76 + 186, cx = M + 170;
    cameo(ctx, cx, cy, 160, 186, { pr: 11, bow: PINK, bowS: 72 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = RED; fitF(ctx, `${K.fmt(w.v)}×`, 250, 170, disp, 60); ctx.fillText(`${K.fmt(w.v)}×`, cx, cy + 56);
    ctx.fillStyle = CREAM; ctx.textAlign = "left"; ctx.font = body(50, 600); K.text(ctx, w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", M + 388, cy - 26, W - M - (M + 388), 62, 3);
    ctx.restore();
    const n = Math.min(40, v), sy = Math.min(cy + 186 + gap + 10, 1640), sp = Math.min(46, (W - 2 * M) / Math.max(1, n)), pr = Math.min(17, sp * 0.42), x0 = W / 2 - sp * (n - 1) / 2;
    ctx.save(); ctx.strokeStyle = "rgba(255,235,240,0.45)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M - 30, sy - 4); ctx.quadraticCurveTo(W / 2, sy + 52, W - M + 30, sy - 4); ctx.stroke(); ctx.restore();
    for (let i = 0; i < n; i++) { const x = x0 + i * sp, t = (x - (M - 30)) / (W - 2 * M + 60); pearl(ctx, x, sy - 4 + 56 * t * (1 - t), pr, i === n - 1); }
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = dispI(34); ctx.textAlign = "center"; ctx.fillText(v > 40 ? "a pearl for every visit (the first forty)" : v > 1 ? "a pearl for every visit" : "one visit, one pearl", W / 2, sy + 84); ctx.restore();
    return C.ink;
  }

  // ── the long haul: the word count on a wide satin sash, the share still in progress in a cameo on a doily ──
  function sash(ctx, y, h, col) {
    const x0 = M - 34, x1 = W - M + 34, dk = K.mix(col, "#1c0009", 0.38), dd = K.mix(col, "#1c0009", 0.58), off = Math.round(h * 0.24);
    [-1, 1].forEach(m => {
      const a = m < 0 ? x0 + 54 : x1 - 54, e = m < 0 ? 6 : W - 6;
      ctx.beginPath(); ctx.moveTo(a, y + off); ctx.lineTo(e, y + off); ctx.lineTo(e - m * 58, y + off + h / 2); ctx.lineTo(e, y + off + h); ctx.lineTo(a, y + off + h); ctx.closePath();
      ctx.fillStyle = dk; ctx.fill();
      ctx.beginPath(); ctx.moveTo(m < 0 ? x0 : x1, y + h); ctx.lineTo(a, y + off + h); ctx.lineTo(a, y + h); ctx.closePath(); ctx.fillStyle = dd; ctx.fill();
    });
    ribbon(ctx, x0, y, x1 - x0, h, col, { flat: true });
  }
  function longhaul(ctx, st, o, k) {
    const w = st.longest;
    ctx.fillStyle = RED; const hy = heading(ctx, "The long haul", 330, k, true);
    ctx.save(); ctx.fillStyle = BURG; ctx.font = dispI(44); ctx.textAlign = "center"; ctx.fillText(st.year === "all" ? "Your longest fic" : "Your longest fic this year", W / 2, hy + 4); ctx.restore();
    const sy = hy + 66, sh = 220;
    sash(ctx, sy, sh, RED);
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM; fitF(ctx, K.fmt(w.w), W - 2 * M - 100, 176, disp, 80); ctx.fillText(K.fmt(w.w), W / 2, sy + sh * 0.74);
    ctx.fillStyle = BURG; ctx.font = dispI(50); ctx.fillText(w.w === 1 ? "word" : "words", W / 2, sy + sh + 112);
    ctx.font = dispI(54); const tl = K.lines(ctx, w.t, W - 2 * M, 3); let y = sy + sh + 200; tl.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 64)); y += (tl.length - 1) * 64 + 56;
    ctx.font = body(34); ctx.fillText(K.lines(ctx, (w.a && w.a.length ? "by " + w.a.join(", ") : ""), W - 2 * M, 1)[0] || "", W / 2, y);
    ctx.restore();
    const dy = Math.max(y + 70, 1190), dh = Math.min(430, 1700 - dy);
    doily(ctx, M, dy, W - 2 * M, dh, { r: 20 });
    const ccx = M + 176, ccy = dy + dh / 2;
    cameo(ctx, ccx, ccy, 118, Math.min(140, dh / 2 - 44), { pr: 8, soft: false, fill: BLUSH });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = RED; fitF(ctx, `${Math.round(st.wipShare * 100)}%`, 190, 100, disp, 50); ctx.fillText(`${Math.round(st.wipShare * 100)}%`, ccx, ccy + 34);
    ctx.textAlign = "left"; ctx.fillStyle = BURG; ctx.font = body(40, 600); const ty = K.text(ctx, "of your fics were still works in progress. Brave.", M + 340, dy + dh / 2 - 60, W - M - 50 - (M + 340), 50, 3);
    ctx.font = body(30); K.text(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, M + 340, ty + 16, W - M - 50 - (M + 340), 40, 2);
    ctx.restore();
    return C.sun;
  }

  // ── the summary: a lace dance card under a bow, the totals in four lockets ──
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all", x = M, y = 300, w = W - 2 * M, h = 1330;
    doily(ctx, x, y, w, h, { r: 22 });
    bow(ctx, W / 2, y + 4, 96, RED, { tail: 0.8, spread: 1.15 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = RED; ctx.font = dispI(48);
    ctx.fillText(writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), W / 2, y + 196, w - 120);
    ctx.restore();
    let yy = y + 280; const L = x + 56, R = x + w - 56, kw = 252, lim = y + 770;
    const row = (key, v) => {
      if (!v || yy > lim) return; ctx.textAlign = "left"; ctx.fillStyle = RED; ctx.font = dispI(38); ctx.fillText(key, L, yy);
      ctx.fillStyle = BURG; ctx.font = body(32); const ny = K.text(ctx, v, L + kw, yy, R - L - kw, 42, Math.min(3, 1 + Math.floor((lim - yy) / 42))); yy = Math.max(ny, yy + 42) + 20;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    ctx.save();
    row("Rating", topR && topR.n ? topR.name : "");
    row("Fandoms", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional tags", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.restore();
    const dv = y + 850;
    for (let px = L + 6; px < R; px += 15) if (Math.abs(px - W / 2) > 30) pearl(ctx, px, dv, 4.6);
    heart(ctx, W / 2, dv, 13, RED);
    const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`;
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = RED;
    nameFit(ctx, nm, w - 110, 92, 54);
    ctx.fillText(nm, W / 2, dv + 112);
    ctx.fillStyle = BURG; ctx.font = dispI(40); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), W / 2, dv + 172, w - 110);
    ctx.restore();
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([a, b], i) => {
      const lx = x + 44 + (w - 88) * (i + 0.5) / 4, ly = dv + 334, lrx = 90, lry = 102;
      cameo(ctx, lx, ly, lrx, lry, { fill: [BLUSH, CAMEO, POWDER, LAV][i], pr: 7, soft: false });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG; fitF(ctx, a, 2 * lrx - 44, 28, dispI, 18); ctx.fillText(a, lx, ly - 26);
      ctx.fillStyle = RED; fitF(ctx, b, 2 * lrx - 36, 58, disp, 26); ctx.fillText(b, lx, ly + 36); ctx.restore();
    });
    return C.lilac;
  }

  // ── writer cards ──
  function wreach(ctx, st, o, k) {
    ctx.fillStyle = RED; const hy = heading(ctx, "Your readers showed up", 330, k, false);
    const rows = [[st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    const cy = hy + 262;
    cameo(ctx, W / 2, cy, 310, 186, { pr: 12, bow: RED, bowS: 92 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = RED; fitF(ctx, K.fmt(st.hits), 480, 170, disp, 70); ctx.fillText(K.fmt(st.hits), W / 2, cy + 40);
    ctx.fillStyle = BURG; ctx.font = dispI(50); ctx.fillText(st.hits === 1 ? "hit" : "hits", W / 2, cy + 120); ctx.restore();
    const FL = [BLUSH, CAMEO, POWDER, LAV];
    rows.forEach(([n, lb], i) => {
      const last = rows.length % 2 && i === rows.length - 1, lx = last ? W / 2 : i % 2 ? 772 : 308, ly = cy + 420 + Math.floor(i / 2) * 300;
      cameo(ctx, lx, ly, 196, 118, { fill: FL[i], pr: 9, soft: false, bow: PINK, bowS: 40 });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG; fitF(ctx, K.fmt(n), 300, 92, disp, 40); ctx.fillText(K.fmt(n), lx, ly + 16);
      fitF(ctx, lb, 290, 36, dispI, 24); ctx.fillText(lb, lx, ly + 64); ctx.restore();
    });
    if (st.userSubs) { ctx.save(); ctx.fillStyle = BURG; ctx.font = dispI(42); ctx.textAlign = "center"; ctx.fillText(`And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, W / 2, Math.min(cy + 420 + Math.ceil(rows.length / 2) * 300 - 50, 1600), W - 2 * M); ctx.restore(); }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, BURG);
    return C.paper;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    ctx.fillStyle = CREAM; const hy = heading(ctx, "Your most-read work", 330, k, false);
    const yb = workDoily(ctx, w.t, [[fandomLine(w), RED, body(34, 600)]], 3).draw(hy + 40);
    const cy = Math.max(yb + 300, 1000);
    cameo(ctx, W / 2, cy, 300, 168, { pr: 12, bow: PINK, bowS: 80 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = RED; fitF(ctx, K.fmt(w.h), 460, 150, disp, 60); ctx.fillText(K.fmt(w.h), W / 2, cy + 34);
    ctx.fillStyle = BURG; ctx.font = dispI(48); ctx.fillText(w.h === 1 ? "hit" : "hits", W / 2, cy + 108); ctx.restore();
    [[K.fmt(w.k), "kudos"], [K.fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads"], [K.fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks"]].forEach(([a, b], i) => {
      const lx = M + (W - 2 * M) * (i + 0.5) / 3, ly = cy + 384;
      cameo(ctx, lx, ly, 128, 112, { fill: [BLUSH, CAMEO, POWDER][i], pr: 8, soft: false, bow: PINK, bowS: 36 });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG; fitF(ctx, a, 200, 72, disp, 34); ctx.fillText(a, lx, ly + 14);
      fitF(ctx, b, 190, 30, dispI, 20); ctx.fillText(b, lx, ly + 58); ctx.restore();
    });
    note(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, CREAM);
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rate = Math.round(w.k / w.h * 1000) / 10;
    ctx.fillStyle = RED; const hy = heading(ctx, "The one they loved most", 330, k, false);
    const yb = workDoily(ctx, w.t, [[fandomLine(w), RED, body(34, 600)]], 3).draw(hy + 40);
    const cy = Math.max(yb + 290, 990);
    cameo(ctx, W / 2, cy, 300, 180, { pr: 12, bow: RED, bowS: 86 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = RED; fitF(ctx, String(rate), 440, 170, disp, 70); ctx.fillText(String(rate), W / 2, cy + 40);
    ctx.fillStyle = BURG; ctx.font = dispI(46); ctx.fillText("kudos per 100 hits", W / 2, cy + 118); ctx.restore();
    [[K.fmt(w.k), "kudos"], [K.fmt(w.h), w.h === 1 ? "hit" : "hits"]].forEach(([a, b], i) => {
      const lx = i ? 742 : 338, ly = cy + 340;
      cameo(ctx, lx, ly, 146, 98, { fill: i ? POWDER : BLUSH, pr: 8, soft: false, bow: PINK, bowS: 36 });
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG; fitF(ctx, a, 220, 76, disp, 34); ctx.fillText(a, lx, ly + 14);
      ctx.font = dispI(32); ctx.fillText(b, lx, ly + 58); ctx.restore();
    });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = BURG; ctx.font = dispI(44); ctext(ctx, `Across all the works on these cards, it was ${st.kph}.`, W / 2, Math.min(cy + 538, 1568), W - 2 * M, 54, 2); ctx.restore();
    note(ctx, "Works with fewer than 100 hits are left out.", BURG);
    return C.coral;
  }

  F.addStyle("coquette", {
    label: "Coquette",
    files: [["Instrument Serif", "instrument-serif-latin-400-normal.woff2", { weight: "400" }], ["Instrument Serif", "instrument-serif-latin-400-italic.woff2", { weight: "400", style: "italic" }],
      ["Allura", "Allura-Regular.ttf"]],
    // ink and violet are burgundy and cherry satin; paper, sun, coral, mint, lilac are cream, blush, rose, powder blue and
    // lavender stripes; hot is the raspberry used for text on lilac
    c: { ink: BURG, violet: CHERRY, paper: CREAM, sun: BLUSH, coral: ROSE, mint: POWDER, lilac: LAV, hot: HOT },
    font(size, weight, role, italic) {
      if (role === "serif") return `${italic ? "italic " : ""}${Math.round(size * 1.08)}px ${DISP}`;
      if (weight >= 800) return disp(size * 1.06);
      if (weight >= 600) return body(size * 0.9, 600);
      return body(size * 0.9);
    },
    heading,
    frame(ctx, k) {
      const d = dark(k.bg), big = k.id === "cover" || k.id === "wcover";
      ctx.save();
      field(ctx, k.bg);
      strand(ctx, k, big);
      ctx.fillStyle = d ? CREAM : BURG; ctx.textAlign = "center";
      fitF(ctx, k.head, W - 2 * M, 40, dispI, 22); ctx.fillText(k.head, W / 2, big ? 138 : 182);
      laceFoot(ctx, k);
      ctx.restore();
    },
    mark() {},
    panel(ctx, x, y, w, h, fill) { doily(ctx, x, y, w, h, { fill: fill === C.paper || !fill ? LACE : fill }); },
    rank,
    cards: { cover, wcover: cover, numbers, wwords, fandoms, ships, characters, wfandoms, wships, wchars, tags, ratings, reread, longhaul, months, type, summary, wsummary: summary, wreach, wtop, wloved }
  });
})();
