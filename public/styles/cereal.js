/* Cereal Box: every card is a panel of a loud, glossy box of an invented breakfast cereal, FIC-O'S. Saturated primary
   fields with broad sunray stripes, wavy swoosh bands top and bottom edged with a milk-white stripe, the progress as a row
   of cereal O's, bubbly logo lettering drawn here with fat round strokes (navy outline, offset shadow, a gloss dash on
   each letter), a bowl of toasted O's with a spoon, a scalloped NEW EDITION seal, box small print. Numbers are a Fic Facts
   nutrition label, ranked lists are spoons whose handles are as long as the counts, the months are a back-of-box maze,
   the ratings a variety pack of mini boxes, the reader type a prize in a sealed packet, the tags an ingredients label,
   the summary a box-top coupon. Generic cereal-box conventions only: invented brand, no mascot, no real cereal's logo,
   colours or box layout. The path lettering is only ever used for fixed English words and digits, never for user data. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TXT = "'Bricolage Grotesque', system-ui, sans-serif";
  const B = (s, wt) => `${wt || 800} ${Math.round(s)}px ${TXT}`;
  const TAU = Math.PI * 2;
  const NAVY = "#17154a", WHITE = "#ffffff", MILK = "#fffaf0";
  const GOLD = "#f5b33c", GOLD_D = "#a95f1b", GOLD_L = "#ffe9ad", STEEL = "#e4e9f2", STEEL_D = "#b9c3d4";
  // the slot each card returns (hooks run before a card returns its colour, so they look it up here)
  const BG = { cover: "coral", wcover: "coral", numbers: "violet", wwords: "violet", fandoms: "sun", wfandoms: "sun", ships: "coral", wships: "coral",
    characters: "mint", wchars: "mint", tags: "lilac", ratings: "violet", reread: "coral", longhaul: "sun", months: "mint", type: "coral",
    summary: "lilac", wsummary: "lilac", wreach: "sun", wtop: "mint", wloved: "coral" };
  const dark = s => s === "ink" || s === "violet";
  const slotOf = k => (k && (BG[k.id] || k.slot)) || "sun";
  // heading letters per ground: [fill, shadow]
  const HEAD = { sun: ["violet", "coral"], coral: ["paper", "ink"], mint: ["violet", "paper"], lilac: ["violet", "paper"], violet: ["sun", "ink"], ink: ["sun", "coral"], paper: ["coral", "violet"] };
  const bandCol = s => dark(s) ? C.sun : C.violet, bandTxt = s => dark(s) ? NAVY : WHITE;
  const isW = st => st.kind === "writer";
  const unitOf = st => isW(st) ? "work" : "fic";
  const shortF = f => (typeof FW !== "undefined" && FW.shortFandom ? FW.shortFandom(f) : f);

  // ── bubble letters: our own monoline skeletons (cap height 100, baseline 0), stroked fat with round caps ──
  // [skeleton width, stroke, stroke, ...]; the first stroke carries the gloss dash
  const G = {
    A: [80, "M40 -100L0 0", "M40 -100L80 0", "M15 -32L65 -32"],
    B: [60, "M0 -100L0 0", "M0 -100L30 -100A24 25 0 0 1 30 -50L0 -50", "M0 -50L34 -50A26 25 0 0 1 34 0L0 0"],
    C: [76, "M42 -100A42 50 0 0 0 0 -50", "M0 -50A42 50 0 0 0 42 0", "M74 -84A42 50 0 0 0 42 -100", "M42 0A42 50 0 0 0 74 -16"],
    D: [64, "M0 -100L0 0", "M0 -100L14 -100A50 50 0 0 1 14 0L0 0"],
    E: [54, "M0 -100L0 0", "M0 -100L54 -100", "M0 -50L44 -50", "M0 0L54 0"],
    F: [52, "M0 -100L0 0", "M0 -100L52 -100", "M0 -50L42 -50"],
    G: [84, "M42 -100A42 50 0 0 0 0 -50", "M0 -50A42 50 0 0 0 42 0", "M74 -84A42 50 0 0 0 42 -100", "M42 0A42 50 0 0 0 84 -44L52 -44"],
    H: [62, "M0 -100L0 0", "M62 -100L62 0", "M0 -50L62 -50"],
    I: [0, "M0 -100L0 0"],
    J: [48, "M48 -100L48 -32A24 32 0 0 1 0 -32"],
    K: [62, "M0 -100L0 0", "M60 -100L4 -42", "M22 -62L62 0"],
    L: [50, "M0 -100L0 0L50 0"],
    M: [84, "M0 -100L0 0", "M0 -100L42 -40L84 -100L84 0"],
    N: [64, "M0 -100L0 0", "M0 -100L64 0", "M64 -100L64 0"],
    O: [84, "M42 -100A42 50 0 0 0 0 -50", "M0 -50A42 50 0 1 0 42 -100"],
    P: [58, "M0 -100L0 0", "M0 -100L30 -100A26 26 0 0 1 30 -48L0 -48"],
    Q: [84, "M42 -100A42 50 0 0 0 0 -50", "M0 -50A42 50 0 1 0 42 -100", "M52 -26L84 6"],
    R: [60, "M0 -100L0 0", "M0 -100L30 -100A26 26 0 0 1 30 -48L0 -48", "M26 -48L60 0"],
    S: [60, "M30 -100A28 25 0 0 0 2 -75", "M2 -75A28 25 0 0 0 30 -50", "M56 -88A28 25 0 0 0 30 -100", "M30 -50A30 25 0 0 1 60 -25", "M60 -25A30 25 0 0 1 30 0", "M30 0A30 25 0 0 1 4 -12"],
    T: [64, "M0 -100L64 -100", "M32 -100L32 0"],
    U: [62, "M0 -100L0 -34A31 34 0 0 0 62 -34L62 -100"],
    V: [74, "M0 -100L37 0L74 -100"],
    W: [104, "M0 -100L22 0L52 -70L82 0L104 -100"],
    X: [66, "M0 -100L66 0", "M66 -100L0 0"],
    Y: [70, "M0 -100L35 -48L70 -100", "M35 -48L35 0"],
    Z: [60, "M0 -100L60 -100L0 0L60 0"],
    0: [62, "M31 -100A31 50 0 0 0 0 -50", "M0 -50A31 50 0 1 0 31 -100"],
    1: [30, "M2 -78L30 -100L30 0"],
    2: [60, "M3 -76A28 27 0 1 1 54 -60L2 0L60 0"],
    3: [60, "M4 -86A28 25 0 1 1 30 -50", "M18 -50L30 -50", "M30 -50A30 25 0 0 1 60 -25", "M60 -25A30 25 0 0 1 30 0", "M30 0A30 25 0 0 1 2 -14"],
    4: [62, "M34 -100L0 -32L62 -32", "M46 -66L46 0"],
    5: [60, "M56 -100L8 -100L4 -56", "M4 -56Q14 -66 30 -66A30 33 0 0 1 60 -33", "M60 -33A30 33 0 0 1 30 0", "M30 0A30 33 0 0 1 2 -16"],
    6: [62, "M50 -98Q6 -84 0 -34", "M0 -31A31 31 0 1 0 62 -31A31 31 0 1 0 0 -31"],
    7: [60, "M0 -100L60 -100L20 0"],
    8: [60, "M30 -100A25 24 0 1 0 30 -52A25 24 0 1 0 30 -100", "M30 -52A30 26 0 1 0 30 0A30 26 0 1 0 30 -52"],
    9: [62, "M62 -69A31 31 0 1 0 0 -69A31 31 0 1 0 62 -69", "M62 -66Q58 -14 12 -2"],
    " ": [26], ",": [6, "M6 -6L0 16"], ".": [0, "M0 -1L0 0"], "'": [4, "M4 -100L0 -76"], "’": [4, "M4 -100L0 -76"],
    "?": [48, "M2 -74A24 26 0 1 1 40 -52Q26 -44 26 -28", "M26 -1L26 0"], "!": [0, "M0 -100L0 -32", "M0 -1L0 0"], "-": [34, "M0 -44L34 -44"],
    ":": [0, "M0 -62L0 -61", "M0 -1L0 0"], "%": [70, "M0 -80A14 14 0 1 0 28 -80A14 14 0 1 0 0 -80", "M42 -20A14 14 0 1 0 70 -20A14 14 0 1 0 42 -20", "M66 -100L4 0"],
    "×": [44, "M0 -72L44 -20", "M44 -72L0 -20"], "≈": [52, "M0 -60Q13 -72 26 -60T52 -60", "M0 -34Q13 -46 26 -34T52 -34"],
    "<": [40, "M40 -78L0 -50L40 -22"], "/": [44, "M44 -100L0 0"], "+": [48, "M0 -48L48 -48", "M24 -72L24 -24"], "#": [56, "M18 -96L10 -4", "M46 -96L38 -4", "M0 -66L56 -66", "M0 -34L56 -34"]
  };
  const GP = {};
  const gl = ch => GP[ch] || (GP[ch] = { w: G[ch][0], p: G[ch].slice(1).map(d => new Path2D(d)) });
  const canBub = str => [...String(str).toUpperCase()].every(ch => G[ch]);
  const SW = 26, OW = 9;
  function units(str, o) { const sw = o.sw || SW, tr = o.track == null ? 4 : o.track, cs = [...String(str).toUpperCase()]; return cs.reduce((a, ch, i) => a + gl(ch).w + sw + (i < cs.length - 1 ? tr : 0), 0); }
  // the width bub() will take at this cap size
  function bubW(ctx, str, size, o) {
    o = o || {}; const sw = o.sw || SW, ow = o.ow == null ? OW : o.ow, sh = o.sh || [5, 9], s = size / (100 + sw);
    if (!canBub(str)) { ctx.save(); ctx.font = B(size / 0.74); const w = ctx.measureText(String(str).toUpperCase()).width; ctx.restore(); return w + 2 * ow * s; }
    return (units(str, o) + 2 * ow + Math.abs(sh[0])) * s;
  }
  // draw at (x, y) = left (or centre / right) end of the baseline; size = height of the capitals without the outline
  function bub(ctx, str, x, y, size, o) {
    o = o || {}; str = String(str).toUpperCase();
    const sw = o.sw || SW, ow = o.ow == null ? OW : o.ow, tr = o.track == null ? 4 : o.track, sh = o.sh || [5, 9];
    let s = size / (100 + sw);
    if (!canBub(str)) return plainBub(ctx, str, x, y, size, o);
    const un = units(str, o);
    if (o.maxW) { const need = (un + 2 * ow + Math.abs(sh[0])) * s; if (need > o.maxW) s *= o.maxW / need; }
    const tw = un * s, al = o.align || "left", x0 = al === "center" ? x - tw / 2 : al === "right" ? x - tw : x, R = o.arc || 0, bo = o.bounce || 0;
    const pl = []; let u = 0;
    [...str].forEach((ch, i) => {
      const g = gl(ch), gw = g.w + sw, mid = x0 + (u + gw / 2) * s;
      let px = mid, py = y, rot = 0;
      if (R) { const ph = (mid - (x0 + tw / 2)) / R; px = x0 + tw / 2 + Math.sin(ph) * R; py = y + R - Math.cos(ph) * R; rot = ph; }
      if (bo) { rot += (i % 2 ? 1 : -1) * bo; py += (i % 2 ? -1 : 1) * bo * 50 * s; }
      pl.push({ g, px, py, rot });
      u += gw + tr;
    });
    const pass = (dx, dy, fn) => pl.forEach(L => { if (!L.g.p.length) return; ctx.save(); ctx.translate(L.px + dx, L.py + dy); ctx.rotate(L.rot); ctx.scale(s, s); ctx.translate(-L.g.w / 2, -sw / 2); fn(L.g); ctx.restore(); });
    const all = g => g.p.forEach(p => ctx.stroke(p));
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.setLineDash([]);
    if (o.shadow) { ctx.strokeStyle = o.shadow; ctx.lineWidth = sw + 2 * ow; pass(sh[0] * s, sh[1] * s, all); }
    ctx.strokeStyle = o.line || NAVY; ctx.lineWidth = sw + 2 * ow; pass(0, 0, all);
    ctx.strokeStyle = o.fill || WHITE; ctx.lineWidth = sw; pass(0, 0, all);
    if (o.gloss !== false) {
      ctx.strokeStyle = o.glossCol || "rgba(255,255,255,0.9)"; ctx.lineWidth = sw * 0.26; ctx.setLineDash([22, 1e4]); ctx.lineDashOffset = -8;
      pass(-sw * 0.15 * s, -sw * 0.19 * s, g => ctx.stroke(g.p[0])); ctx.setLineDash([]);
    }
    ctx.restore();
    return { w: tw, s, size: s * (100 + sw) };
  }
  // a string the skeletons don't cover: the same outline, shadow and fill on Bricolage Grotesque
  function plainBub(ctx, str, x, y, size, o) {
    let fs = size / 0.74; const ow = (o.ow == null ? OW : o.ow) * size / 126, sh = (o.sh || [5, 9]).map(v => v * size / 126);
    ctx.save(); ctx.font = B(fs); let w = ctx.measureText(str).width;
    if (o.maxW && w + 2 * ow > o.maxW) { fs *= (o.maxW - 2 * ow) / w; ctx.font = B(fs); w = ctx.measureText(str).width; }
    const x0 = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x; ctx.textAlign = "left"; ctx.lineJoin = "round";
    if (o.shadow) { ctx.strokeStyle = ctx.fillStyle = o.shadow; ctx.lineWidth = 2 * ow; ctx.strokeText(str, x0 + sh[0], y + sh[1]); ctx.fillText(str, x0 + sh[0], y + sh[1]); }
    ctx.strokeStyle = o.line || NAVY; ctx.lineWidth = 2 * ow; ctx.strokeText(str, x0, y); ctx.fillStyle = o.fill || WHITE; ctx.fillText(str, x0, y);
    ctx.restore(); return { w, s: 1, size };
  }

  // ── cereal things ──
  // one toasted O, seen at a tilt (q = how round it looks)
  function ring(ctx, x, y, r, q, rot) {
    const t = r * 0.52, rr = r - t / 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.lineCap = "round";
    ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * q, 0, 0, TAU); ctx.lineWidth = t + Math.max(3, r * 0.16); ctx.strokeStyle = GOLD_D; ctx.stroke();
    ctx.lineWidth = t; ctx.strokeStyle = GOLD; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * q, 0, Math.PI * 1.08, Math.PI * 1.42); ctx.lineWidth = t * 0.34; ctx.strokeStyle = GOLD_L; ctx.stroke();
    ctx.restore();
  }
  // a heap of O's on a rim: positions back to front
  function heapOf(rnd, cx, rimY, a, h, r) {
    const out = [], rowH = r * 1.0, rows = Math.max(0, Math.round(h / rowH));
    for (let j = rows; j >= 0; j--) {
      const t = rows ? j / (rows + 0.7) : 0, half = a * 0.94 * Math.sqrt(Math.max(0.02, 1 - t * t)), y = rimY - j * rowH;
      const n = Math.max(1, Math.round(half * 2 / (r * 1.5)));
      for (let i = 0; i < n; i++) out.push([cx - half + (i + 0.5) * (2 * half / n) + (rnd() - 0.5) * r * 0.6, y + (rnd() - 0.5) * r * 0.5, r * (0.88 + rnd() * 0.24), 0.5 + rnd() * 0.45, (rnd() - 0.5) * 1.1]);
    }
    return out;
  }
  // a bowl: rim ellipse at rimY, half-width a, body depth d. o: {body, stripe, heap (px above the rim), r (O size), rnd, spoon: [x, y] handle end, front: fn drawn on the body}
  function bowl(ctx, cx, rimY, a, d, o) {
    o = o || {}; const b = a * 0.18, rnd = o.rnd || K.rng("bowl"), lw = Math.max(3, a * 0.02);
    ctx.save(); ctx.lineJoin = "round";
    // foot
    ctx.beginPath(); ctx.roundRect(cx - a * 0.36, rimY + d - 14, a * 0.72, 34 * a / 360 + 16, 12); ctx.fillStyle = o.body || C.violet; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = NAVY; ctx.stroke();
    // milk surface inside the rim
    ctx.beginPath(); ctx.ellipse(cx, rimY, a, b, 0, 0, TAU); ctx.fillStyle = MILK; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = NAVY; ctx.stroke();
    const rs = o.heap > 0 ? heapOf(rnd, cx, rimY + b * 0.3, a * 0.9, o.heap, o.r || 22) : [];
    const back = rs.filter(p => p[1] < rimY - (o.r || 22) * 0.6), front = rs.filter(p => p[1] >= rimY - (o.r || 22) * 0.6);
    back.forEach(p => ring(ctx, ...p));
    if (o.spoon) spoon(ctx, cx + a * 0.32, rimY - Math.min(o.heap || 0, a * 0.3) * 0.5, o.spoon[0], o.spoon[1], a / 380);
    front.forEach(p => ring(ctx, ...p));
    // body: the front lip of the rim down round the bottom
    const body = () => { ctx.beginPath(); ctx.moveTo(cx - a, rimY); ctx.ellipse(cx, rimY, a, b, 0, Math.PI, 0, true); ctx.ellipse(cx, rimY, a, d, 0, 0, Math.PI, false); ctx.closePath(); };
    body(); ctx.fillStyle = o.body || C.violet; ctx.fill();
    ctx.save(); body(); ctx.clip();
    ctx.beginPath(); ctx.ellipse(cx, rimY + d * 0.3, a, b + d * 0.06, 0, 0, Math.PI); ctx.lineWidth = d * 0.13; ctx.strokeStyle = o.stripe || WHITE; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, rimY, a * 0.84, d * 0.8, 0, Math.PI * 0.6, Math.PI * 0.86); ctx.lineWidth = Math.max(6, a * 0.045); ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.stroke();
    if (o.front) o.front();
    ctx.restore();
    body(); ctx.lineWidth = lw * 1.3; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.restore();
  }
  // a spoon from its bowl (bx, by) to the end of its handle (ex, ey); s scales it
  function spoon(ctx, bx, by, ex, ey, s) {
    const an = Math.atan2(ey - by, ex - bx), L = Math.hypot(ex - bx, ey - by);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(an); ctx.lineJoin = "round";
    const rx = 70 * s, ry = 48 * s, n0 = 9 * s, n1 = 17 * s, x0 = rx * 0.8;
    const shape = () => { ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 0.22, Math.PI * 1.78); ctx.lineTo(x0 + 30 * s, -n0); ctx.lineTo(L - n1, -n1); ctx.arc(L - n1, 0, n1, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x0 + 30 * s, n0); ctx.closePath(); };
    shape(); ctx.fillStyle = STEEL; ctx.fill(); ctx.lineWidth = 6 * s + 1; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(4 * s, 2 * s, rx * 0.74, ry * 0.66, 0, 0, TAU); ctx.fillStyle = STEEL_D; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0 + 40 * s, -n0 * 0.35); ctx.lineTo(L - n1 * 1.2, -n1 * 0.4); ctx.lineWidth = 5 * s; ctx.lineCap = "round"; ctx.strokeStyle = WHITE; ctx.stroke();
    ctx.restore();
  }
  // a scalloped flash, with whatever draw() puts inside it (drawn centred on 0, 0, already rotated)
  function seal(ctx, cx, cy, R, rot, fill, draw) {
    const n = 18, pts = a => [Math.cos(a), Math.sin(a)];
    const path = (r) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, am = (a0 + a1) / 2, [c0, s0] = pts(a0), [cm, sm] = pts(am), [c1, s1] = pts(a1); if (!i) ctx.moveTo(c0 * r * 0.92, s0 * r * 0.92); ctx.quadraticCurveTo(cm * r * 1.12, sm * r * 1.12, c1 * r * 0.92, s1 * r * 0.92); } ctx.closePath(); };
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.save(); ctx.translate(8, 10); path(R); ctx.fillStyle = NAVY; ctx.fill(); ctx.restore();
    path(R); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0, TAU); ctx.lineWidth = 3; ctx.stroke();
    if (draw) draw();
    ctx.restore();
  }
  // broad sunray stripes from (cx, cy)
  function rays(ctx, cx, cy, n, col, a0) {
    const st = TAU / n; ctx.save(); ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < n; i += 2) { const a = (a0 || 0) + i * st; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 2600, cy + Math.sin(a) * 2600); ctx.lineTo(cx + Math.cos(a + st) * 2600, cy + Math.sin(a + st) * 2600); ctx.closePath(); }
    ctx.fill(); ctx.restore();
  }
  // a rounded label: text centred on (cx, cy)
  function pill(ctx, cx, cy, str, size, o) {
    o = o || {}; const maxW = o.maxW || W - 2 * M; let s = size; ctx.font = B(s, o.wt);
    while (ctx.measureText(str).width > maxW - s * 1.3 && s > (o.min || 20)) { s -= 2; ctx.font = B(s, o.wt); }
    const tw = Math.min(ctx.measureText(str).width, maxW - s * 1.3), w = tw + s * 1.3, h = s * 1.55;
    ctx.save(); if (o.rot) { ctx.translate(cx, cy); ctx.rotate(o.rot); ctx.translate(-cx, -cy); }
    ctx.beginPath(); ctx.roundRect(cx - w / 2 + 6, cy - h / 2 + 8, w, h, h / 2); ctx.fillStyle = NAVY; ctx.fill();
    ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fillStyle = o.bg || WHITE; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.fillStyle = o.fg || NAVY; ctx.textAlign = "center"; ctx.fillText(str, cx, cy + s * 0.35, maxW - s * 1.3); ctx.textAlign = "left";
    ctx.restore(); return { w, h };
  }
  // largest size (down to min) at which str fits maxW
  function fitSize(ctx, str, maxW, size, wt, min) { let s = size; ctx.font = B(s, wt); while (ctx.measureText(str).width > maxW && s > (min || 20)) { s -= 2; ctx.font = B(s, wt); } return s; }

  // ── the box chrome ──
  function waveTop(ctx, yl, yr, col) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, yr); ctx.bezierCurveTo(W * 0.66, yr + 50, W * 0.34, yl - 50, 0, yl); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function waveBot(ctx, yl, yr, col) { ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, H); ctx.lineTo(W, yr); ctx.bezierCurveTo(W * 0.66, yr - 46, W * 0.34, yl + 46, 0, yl); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  const netWt = st => `NET WT ${K.fmt(st.works)} ${(isW(st) ? "work" : "fic").toUpperCase()}${st.works === 1 ? "" : "S"} (${K.fmt(st.words)} WORDS)`;
  function frame(ctx, k) {
    const slot = slotOf(k), bg = k.bg, band = bandCol(slot), bt = bandTxt(slot), st = k.st;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const rc = RAY[k.id] || [W / 2, 1060];
    rays(ctx, rc[0], rc[1], 22, K.mix(bg, WHITE, dark(slot) ? 0.07 : 0.2), 0.05);
    // top band: the progress as O's, the headline
    waveTop(ctx, 214, 196, MILK); waveTop(ctx, 196, 178, band);
    const n = Math.max(1, k.total || 1), gap = Math.min(46, (W - 2 * M) / n), x0 = W / 2 - (n - 1) * gap / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * gap;
      if (i <= k.idx) ring(ctx, x, 54, i === k.idx ? 18 : 15, 1, 0);
      else { ctx.beginPath(); ctx.arc(x, 54, 11, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = bt; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1; }
    }
    ctx.fillStyle = bt; fitSize(ctx, k.head, W - 2 * M, 36, 800, 20); ctx.textAlign = "center"; ctx.fillText(k.head, W / 2, 136, W - 2 * M); ctx.textAlign = "left";
    // bottom band: small print, the address, a little logo
    waveBot(ctx, 1742, 1726, MILK); waveBot(ctx, 1758, 1742, band);
    ctx.fillStyle = bt; ctx.font = B(22);
    const sp = (k.id === "cover" || k.id === "wcover" || (k.idx % 2)) ? netWt(st) : "PART OF A BALANCED READING DIET";
    ctx.fillText(sp, M, 1822, W - 2 * M - 230);
    if (!k.opts.clean) { fitSize(ctx, "ficwrapped.yansquared.com", W - 2 * M - 250, 42, 800, 28); ctx.fillText("ficwrapped.yansquared.com", M, 1878); }
    else { ctx.globalAlpha = 0.75; ctx.font = B(30, 600); ctx.fillText("FicWrapped", M, 1876); ctx.globalAlpha = 1; }
    bub(ctx, "FIC-O'S", W - M, 1880, 50, { align: "right", fill: dark(slot) ? C.coral : C.sun, shadow: dark(slot) ? C.violet : NAVY, sh: [4, 7], ow: 8 });
  }
  const RAY = { cover: [540, 1270], wcover: [540, 1270] };

  // a card title in bubble letters: one line if it fits big enough, else two balanced lines
  const ONE = { fandoms: 1, wfandoms: 1 };
  function heading(ctx, str, y, k, one) {
    const slot = slotOf(k), hc = HEAD[slot] || HEAD.sun, o = { fill: C[hc[0]], shadow: C[hc[1]], bounce: 0.025 }, mw = W - 2 * M;
    let size = 84, ls = [str];
    const fits = (l, s) => bubW(ctx, l, s, o) <= mw;
    ctx.save();
    if (one || ONE[k && k.id] || fits(str, 62)) { while (size > 40 && !fits(str, size)) size -= 2; }
    else {
      const ws = str.split(" "); let best = null;
      for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" "), m = Math.max(bubW(ctx, a, 84, o), bubW(ctx, b, 84, o)); if (!best || m < best[0]) best = [m, a, b]; }
      if (best) ls = [best[1], best[2]];
      while (size > 44 && !ls.every(l => fits(l, size))) size -= 2;
    }
    const lh = Math.max(98, size * 1.2);
    ls.forEach((l, i) => bub(ctx, l, M, y + i * lh, size, Object.assign({ maxW: mw }, o)));
    ctx.restore();
    return y + ls.length * 100;
  }

  // ── ranked lists: spoons. The rank sits in the spoon's bowl, the handle is as long as the count ──
  function hspoon(ctx, x, cy, len, f, num, fg) {
    const rx = 58 * f, ry = 40 * f, bx = x + rx + 4, n0 = 9 * f, n1 = 15 * f, hx0 = bx + rx * 0.82, hx1 = hx0 + 26 * f + len;
    ctx.save(); ctx.lineJoin = "round";
    const shape = () => { ctx.beginPath(); ctx.ellipse(bx, cy, rx, ry, 0, Math.PI * 0.2, Math.PI * 1.8); ctx.lineTo(hx0 + 18 * f, cy - n0); ctx.lineTo(hx1 - n1, cy - n1); ctx.arc(hx1 - n1, cy, n1, -Math.PI / 2, Math.PI / 2); ctx.lineTo(hx0 + 18 * f, cy + n0); ctx.closePath(); };
    ctx.save(); ctx.translate(7, 9); shape(); ctx.fillStyle = NAVY; ctx.fill(); ctx.restore();
    shape(); ctx.fillStyle = STEEL; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(bx + 3 * f, cy + 2 * f, rx * 0.76, ry * 0.66, 0, 0, TAU); ctx.fillStyle = STEEL_D; ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx0 + 30 * f, cy - n0 * 0.3); ctx.lineTo(hx1 - n1 * 1.3, cy - n1 * 0.45); ctx.lineWidth = 4.5 * f; ctx.lineCap = "round"; ctx.strokeStyle = WHITE; ctx.stroke();
    ctx.fillStyle = NAVY; ctx.font = B(50 * f); ctx.textAlign = "center"; ctx.fillText(num, bx + 2, cy + 17 * f); ctx.textAlign = "left";
    ctx.restore();
    return hx1;
  }
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n), max = Math.max(1, items[0] ? items[0].n : 1), bottom = 1700;
    const cnt = it => `${K.fmt(it.n)} ${o.unit}${it.n === 1 ? "" : "s"}`;
    let f = 1.25, L;
    for (;;) {
      const ns = Math.round(o.size * 0.9 * f), lh = Math.round(ns * 1.1), sh = Math.round(100 * f), gap = Math.round(34 * f);
      ctx.font = B(ns);
      const rows = items.map(it => { const ls = K.lines(ctx, o.label(it), W - 2 * M, 2); return { ls, h: ls.length * lh + sh }; });
      const tot = rows.reduce((a, b) => a + b.h, 0) + gap * Math.max(0, items.length - 1);
      L = { ns, lh, sh, gap, tot, rows };
      if (tot <= bottom - y || f <= 0.7) break;
      f -= 0.05;
    }
    const extra = Math.max(0, bottom - y - L.tot), spare = items.length > 1 ? Math.min(40, extra / items.length) : 0;
    ctx.font = B(36 * f); const cw = Math.max(...items.map(it => ctx.measureText(cnt(it)).width), 0);
    const hmax = W - M - cw - 30 - (M + 2 * 58 * f + 4 + 26 * f + 58 * f * 0.82) - 10;
    items.forEach((it, i) => {
      const r = L.rows[i];
      ctx.fillStyle = fg; ctx.font = B(L.ns); r.ls.forEach((l, j) => ctx.fillText(l, M, y + L.ns * 0.86 + j * L.lh, W - 2 * M));
      const cy = y + r.ls.length * L.lh + L.sh * 0.5;
      const end = hspoon(ctx, M, cy, Math.max(20, hmax * it.n / max), f, String(i + 1), fg);
      ctx.fillStyle = fg; ctx.font = B(36 * f); ctx.fillText(cnt(it), end + 22, cy + 13 * f);
      y += r.h + L.gap + spare;
    });
    // a short list leaves room: a bowl of O's fills it
    const room = bottom - y + 20;
    if (room > 330) { const a = Math.min(300, room * 0.75); bowl(ctx, W / 2, y + room * 0.42 + a * 0.1, a, a * 0.62, { heap: a * 0.5, r: a * 0.07, rnd: K.rng("rankbowl" + (k && k.id)), body: slotOf(k) === "coral" ? C.violet : C.coral }); }
    return y;
  }

  // ── cards ──
  function cover(ctx, st, o, k) {
    const writer = isW(st), all = st.year === "all", r = k.rnd;
    // whose box
    pill(ctx, W / 2, 292, o.user ? `${o.user}'s` : (writer ? "Your own" : "Your very own"), 50, { maxW: W - 2 * M, min: 22, rot: -0.02 });
    // the wordmark, arched
    bub(ctx, "FIC-O'S", W / 2, 590, 196, { align: "center", arc: 1150, fill: C.sun, shadow: NAVY, sh: [7, 12], sw: 28, ow: 10, maxW: W - 2 * M });
    pill(ctx, W / 2, 694, writer ? "ON AO3, WRITTEN" : "ON AO3, WRAPPED", 38, { bg: C.violet, fg: WHITE });
    ctx.fillStyle = NAVY; ctx.font = B(30, 600); ctx.textAlign = "center"; ctx.fillText(writer ? "Toasted whole-plot writing rings" : "Toasted whole-plot reading rings", W / 2, 776); ctx.textAlign = "left";
    // the bowl, heaped, with a spoon in it
    bowl(ctx, 540, 1246, 372, 232, { heap: 230, r: 30, rnd: K.rng("cover-heap"), spoon: [948, 900], body: C.violet });
    // loose O's and the small print that goes with them
    ring(ctx, 132, 1080, 34, 0.8, 0.5); ring(ctx, 960, 1060, 26, 0.6, -0.4); ring(ctx, 120, 1452, 48, 0.9, 0.3);
    ctx.fillStyle = NAVY; ctx.font = B(21); ctx.fillText("ENLARGED TO", 70, 1528); ctx.fillText("SHOW TEXTURE", 70, 1552);
    ctx.textAlign = "right"; ctx.fillText("SERVING SUGGESTION", W - M + 30, 1540); ctx.textAlign = "left";
    // the edition flash
    const yr = all ? "ALL-TIME" : String(st.year);
    seal(ctx, 196, 930, 124, -0.16, C.sun, () => {
      ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = B(26); ctx.fillText(writer ? "WRITER'S" : "NEW", 0, -42);
      if (all) { ctx.font = B(34); ctx.fillText("ALL-TIME", 0, 12); } else bub(ctx, yr, 0, 26, 52, { align: "center", fill: C.coral, shadow: null, ow: 8, maxW: 170 });
      ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = B(26); ctx.fillText("EDITION", 0, 66); ctx.textAlign = "left";
    });
    // what's in the box
    const line = writer ? `${K.plural(st.works, "work")} ${all ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.font = B(38, 800); const ls = K.lines(ctx, line, W - 2 * M - 80, 3), ph = 40 + ls.length * 48;
    F.STYLES.cereal.panel(ctx, M, 1592, W - 2 * M, ph, WHITE, 26, true);
    ctx.fillStyle = NAVY; ctx.textAlign = "center"; ls.forEach((l, i) => ctx.fillText(l, W / 2, 1592 + 56 + i * 48)); ctx.textAlign = "left";
    return C.coral;
  }

  // ── numbers: a Fic Facts nutrition label on the box's side panel ──
  function facts(ctx, st, k) {
    const writer = isW(st), all = st.year === "all", base = Math.max(1, writer ? st.matched : st.works), unit = unitOf(st);
    const tg = st.tags.slice(0, 3).filter(t => t.n > 0);
    const x0 = 116, x1 = W - 116, L = x0 + 36, R = x1 - 36, top = 262, bottom = 1702;
    const pl = (n, one, many) => `${K.fmt(n)} ${n === 1 ? one : many}`;
    const serv = writer ? `${pl(st.works, "serving", "servings")} ${all ? "posted" : "posted or updated in " + st.year}` : `${pl(st.works, "serving", "servings")} ${all ? "all time" : "per year"}`;
    const size = `1 ${unit} (${K.fmt(st.avgWords)} words)`;
    const amount = writer ? (all ? "Amount written, all time" : `Amount written in ${st.year}`) : (all ? "Amount, all time" : "Amount per year");
    const hero = writer ? ["Words written", K.fmt(st.words)] : [st.works === 1 ? K.lx("Fic opened") : K.lx("Fics opened"), K.fmt(st.works)];
    const rows = writer
      ? [[all ? "Works" : "Works posted or updated", K.fmt(st.works)], ["Novels' worth", st.novels >= 1 ? `≈ ${st.novels}` : "< 1"], [st.fandoms.length === 1 ? "Fandom" : "Fandoms", K.fmt(st.fandoms.length)]]
      : [["Words", K.fmt(st.words)], [st.novels === 1 ? "Novel's worth" : "Novels' worth", st.novels >= 1 ? `≈ ${st.novels}` : "< 1"], [st.hours === 1 ? "Hour of reading" : "Hours of reading", K.fmt(st.hours)], [st.visits === 1 ? K.lx("Visit") : K.lx("Visits"), K.fmt(st.visits)]];
    const note = (tg.length ? `* % Daily Value: the share of your ${writer ? "works" : "fics"} carrying each tag. ` : "") +
      (writer ? (all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`) : K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
    // drawn twice: once to measure at a scale u, once for real
    const run = (u, draw) => {
      let y = top + 30 * u;
      const rule = (lw, gap) => { if (draw) { ctx.fillStyle = NAVY; ctx.fillRect(L, y + gap * u, R - L, lw * u); } y += (lw + 2 * gap) * u; };
      // a row with its label on the left and its amount on the right; both shrink together when they meet
      const lr = (a, b, sz, wa, wb, h) => {
        if (draw) {
          let f = sz * u; ctx.font = B(f, wa); const aw = ctx.measureText(a).width; ctx.font = B(f, wb); const bw = ctx.measureText(b).width;
          if (aw + bw + 28 > R - L) f *= (R - L - 28) / (aw + bw);
          ctx.fillStyle = NAVY; ctx.font = B(f, wa); ctx.fillText(a, L, y + h * u * 0.74, R - L); ctx.font = B(f, wb); ctx.textAlign = "right"; ctx.fillText(b, R, y + h * u * 0.74); ctx.textAlign = "left";
        }
        y += h * u;
      };
      if (draw) { ctx.fillStyle = NAVY; ctx.font = B(112 * u); ctx.fillText("Fic Facts", L - 4, y + 96 * u, R - L); }
      y += 108 * u;
      if (writer) { if (draw) { ctx.font = B(28 * u); ctx.fillText("WRITER'S EDITION", L, y + 26 * u); } y += 38 * u; }
      rule(4, 6);
      if (draw) { ctx.font = B(36 * u, 400); ctx.fillText(serv, L, y + 38 * u, R - L); } y += 50 * u;
      lr("Serving size", size, 40, 800, 800, 54);
      rule(22, 6);
      if (draw) { ctx.font = B(28 * u); ctx.fillText(amount, L, y + 30 * u, R - L); } y += 38 * u;
      lr(hero[0], hero[1], 70, 800, 800, 96);
      rule(12, 4);
      if (tg.length) { if (draw) { ctx.font = B(26 * u); ctx.textAlign = "right"; ctx.fillText("% Daily Value*", R, y + 30 * u); ctx.textAlign = "left"; } y += 40 * u; }
      rows.forEach((r, i) => { if (i || tg.length) rule(2, 0); lr(r[0], r[1], 38, 800, 400, 62); });
      if (tg.length) {
        rule(14, 4);
        tg.forEach((t, i) => {
          if (i) rule(2, 0);
          const pct = `${Math.round(t.n / base * 100)}%`, cnt = ` ${K.fmt(t.n)} ${unit}${t.n === 1 ? "" : "s"}`;
          if (draw) {
            ctx.fillStyle = NAVY; ctx.font = B(38 * u); const pw = ctx.measureText(pct).width; ctx.textAlign = "right"; ctx.fillText(pct, R, y + 62 * u * 0.74); ctx.textAlign = "left";
            ctx.font = B(32 * u, 400); const cw = ctx.measureText(cnt).width; ctx.font = B(38 * u);
            const room = R - L - pw - 30 - cw; let lab = t.name; while (ctx.measureText(lab).width > room && lab.length > 3) lab = lab.slice(0, -2).trimEnd() + "…";
            ctx.fillText(lab, L, y + 62 * u * 0.74); const lw = ctx.measureText(lab).width; ctx.font = B(32 * u, 400); ctx.fillText(cnt, L + lw, y + 62 * u * 0.74);
          }
          y += 62 * u;
        });
      }
      rule(10, 4);
      ctx.font = B(25 * u, 400); const ls = K.lines(ctx, note, R - L, 4);
      if (draw) { ctx.fillStyle = NAVY; ls.forEach((l, i) => ctx.fillText(l, L, y + 30 * u + i * 33 * u)); }
      y += (14 + ls.length * 33) * u + 30 * u;
      return y;
    };
    let u = 1.22; while (u > 0.7 && run(u, false) > bottom) u -= 0.02;
    const end = run(u, false), y0 = top + Math.max(0, (bottom - end) / 2);
    ctx.save(); ctx.translate(0, y0 - top);
    ctx.fillStyle = NAVY; ctx.fillRect(x0 + 12, top + 14, x1 - x0, end - top);
    ctx.fillStyle = WHITE; ctx.fillRect(x0, top, x1 - x0, end - top); ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.strokeRect(x0, top, x1 - x0, end - top);
    run(u, true);
    ctx.restore();
    return C.violet;
  }
  const numbers = (ctx, st, o, k) => facts(ctx, st, k);

  // ── tags: the ingredients panel, with the allergy line ──
  function tags(ctx, st, o, k) {
    const writer = isW(st);
    heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.fillStyle = NAVY; ctx.font = B(36, 600); ctx.fillText(writer ? "The additional tags you used most" : "The additional tags you read most", M, 418, W - 2 * M);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), x0 = M - 8, x1 = W - M + 8, L = x0 + 40, R = x1 - 40, top = 466;
    // lay the tags out like an ingredients list: comma after each, size by count, as big as the panel allows
    const COL = [C.violet, C.hot, NAVY];
    const lay = m => {
      const toks = [], rowsH = [0]; let x = L, row = 0, cut = false;
      list.forEach((t, i) => {
        const s = Math.round((34 + 38 * Math.sqrt(t.n / max)) * m), wt = i < 3 ? 800 : 600; ctx.font = B(s, wt);
        let lab = t.name.length > 34 ? t.name.slice(0, 33) + "…" : t.name; const tail = i < list.length - 1 ? "," : ".";
        while (ctx.measureText(lab + tail).width > R - L && lab.length > 4) { lab = lab.slice(0, -2) + "…"; cut = true; }
        const w = ctx.measureText(lab + tail).width;
        if (x + w > R && x > L) { x = L; row++; rowsH.push(0); }
        toks.push({ lab, s, wt, x, row, col: COL[i % 3], name: t.name }); rowsH[row] = Math.max(rowsH[row], s); x += w + 16 * m;
      });
      let yy = top + 104; const base = rowsH.map(h => (yy += h + 16 * m));
      // keep whole rows down to y 1500
      const keep = toks.filter(t => base[t.row] < 1500), lastY = keep.length ? base[keep[keep.length - 1].row] : top + 140;
      const c1 = list[0] && list[0].name, c2 = list[1] && list[1].name, tr = keep.length > 3 ? keep[keep.length - 1] : null;
      ctx.font = B(32); const contains = list.length ? K.lines(ctx, `CONTAINS: ${c1}${c2 ? " AND " + c2 : ""}.`.toUpperCase(), R - L, 2) : [];
      ctx.font = B(28, 600); const may = tr ? K.lines(ctx, `May contain traces of ${tr.name}.`, R - L, 2) : [];
      const bot = lastY + 60 + contains.length * 42 + (may.length ? 16 + may.length * 36 : 0) + 40;
      return { keep, base, lastY, contains, may, bot, cut };
    };
    let m = 1.7, Lo = lay(m);
    while (m > 0.8 && (Lo.bot > 1430 || (Lo.cut && m > 1.001))) { m -= 0.05; Lo = lay(m); }
    const { keep, base, lastY, contains, may, bot } = Lo;
    F.STYLES.cereal.panel(ctx, x0, top, x1 - x0, bot - top, WHITE, 22, true);
    ctx.fillStyle = NAVY; ctx.font = B(40); ctx.fillText("INGREDIENTS:", L, top + 74);
    keep.forEach((t, i) => {
      const by = base[t.row]; ctx.font = B(t.s, t.wt); ctx.fillStyle = t.col; ctx.fillText(t.lab, t.x, by);
      ctx.fillStyle = NAVY; ctx.fillText(i === keep.length - 1 ? "." : ",", t.x + ctx.measureText(t.lab).width, by);
    });
    let cy = lastY + 30; ctx.fillStyle = NAVY; ctx.fillRect(L, cy, R - L, 5); cy += 52;
    ctx.font = B(32); contains.forEach((l, i) => ctx.fillText(l, L, cy + i * 42)); cy += contains.length * 42 + 6;
    ctx.font = B(28, 600); may.forEach((l, i) => ctx.fillText(l, L, cy + i * 36));
    // the room left: a bowl when there is a lot of it, else a seal and a loose O
    const room = 1700 - bot;
    if (room > 440) {
      const a = Math.min(270, room * 0.5);
      bowl(ctx, W / 2 - 70, bot + room * 0.5, a, a * 0.62, { heap: a * 0.5, r: a * 0.075, rnd: K.rng("tagbowl"), body: C.violet });
      seal(ctx, W - M - 120, bot + 150, 120, 0.14, C.sun, () => { ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = B(24); ctx.fillText("MADE WITH", 0, -26); ctx.font = B(36); ctx.fillText("REAL", 0, 12); ctx.fillText("TROPES", 0, 48); ctx.textAlign = "left"; });
    } else if (room > 230) {
      const R2 = Math.min(150, room * 0.42);
      seal(ctx, W - M - R2 - 10, bot + room / 2 + 10, R2, 0.14, C.sun, () => { ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = B(R2 * 0.2); ctx.fillText("MADE WITH", 0, -R2 * 0.22); ctx.font = B(R2 * 0.3); ctx.fillText("REAL", 0, R2 * 0.1); ctx.fillText("TROPES", 0, R2 * 0.4); ctx.textAlign = "left"; });
      ring(ctx, M + 110, bot + room / 2 + 6, Math.min(80, room * 0.24), 0.85, -0.4);
    }
    return C.lilac;
  }

  // ── ratings: a variety pack of five mini boxes, as tall as their counts ──
  const CODE = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  function miniBox(ctx, x, y, w, h, d, col, code, rnd) {
    ctx.save(); ctx.lineJoin = "round"; ctx.lineWidth = 5; ctx.strokeStyle = NAVY;
    const face = (pts, fill) => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); };
    face([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], K.mix(col, "#000000", 0.28));
    face([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], K.mix(col, WHITE, 0.45));
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = col; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    rays(ctx, x + w / 2, y + h * 0.62, 14, K.mix(col, WHITE, 0.22), 0.2);
    ctx.beginPath(); ctx.moveTo(x, y + h - 34); ctx.bezierCurveTo(x + w * 0.4, y + h - 52, x + w * 0.6, y + h - 22, x + w, y + h - 40); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fillStyle = NAVY; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(x + 10, y + 8, 9, h - 56);
    if (h > 290) bowl(ctx, x + w / 2, y + h - 100, w * 0.32, w * 0.22, { heap: w * 0.16, r: w * 0.05, rnd, body: C.violet });
    ctx.restore();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.stroke();
    bub(ctx, code, x + w / 2, y + 86, 62, { align: "center", fill: WHITE, shadow: NAVY, sh: [4, 7], maxW: w - 16 });
    ctx.restore();
  }
  function ratings(ctx, st, o, k) {
    const writer = isW(st), base = writer ? st.matched : st.works, rs = st.ratings.slice(0, 5), max = Math.max(1, ...rs.map(r => r.n)), unit = unitOf(st);
    heading(ctx, "How spicy was your year?", 330, k, false);
    pill(ctx, W / 2, 500, "VARIETY PACK · FIVE FLAVORS", 30, { bg: C.sun, fg: NAVY });
    const floor = 1290, top = 640, minH = 200, slotW = (W - 2 * M) / rs.length, d = 20, bw = slotW - d - 16;
    // the shelf
    ctx.fillStyle = K.mix(C.violet, "#000000", 0.35); ctx.fillRect(M - 30, floor, W - 2 * M + 60, 26); ctx.fillStyle = WHITE; ctx.globalAlpha = 0.5; ctx.fillRect(M - 30, floor, W - 2 * M + 60, 5); ctx.globalAlpha = 1;
    rs.forEach((r, i) => {
      const h = minH + (floor - top - minH) * r.n / max, x = M + i * slotW + 4, pct = base ? Math.round(r.n / base * 100) : 0;
      ctx.save(); if (!r.n) ctx.globalAlpha = 0.6;
      miniBox(ctx, x, floor - h, bw, h, d, K.RCOL[r.name] || C.NR, CODE[r.name] || "?", K.rng("mini" + i));
      ctx.restore();
      const cx = x + (bw + d) / 2;
      ctx.textAlign = "center"; ctx.fillStyle = WHITE; ctx.font = B(fitSize(ctx, K.RSHORT[r.name] || r.name, slotW - 6, 30, 800, 20)); ctx.fillText(K.RSHORT[r.name] || r.name, cx, floor + 76, slotW - 6);
      ctx.fillStyle = C.sun; fitSize(ctx, `${pct}%`, slotW - 8, 52, 800, 26); ctx.fillText(`${pct}%`, cx, floor + 136);
      ctx.fillStyle = WHITE; fitSize(ctx, `${K.fmt(r.n)} ${unit}${r.n === 1 ? "" : "s"}`, slotW - 8, 28, 600, 18); ctx.fillText(`${K.fmt(r.n)} ${unit}${r.n === 1 ? "" : "s"}`, cx, floor + 176, slotW - 8);
      ctx.textAlign = "left";
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) {
      ctx.font = B(36); const ls = K.lines(ctx, cats, W - 2 * M - 80, 2), h = 74 + ls.length * 46;
      F.STYLES.cereal.panel(ctx, M, 1700 - h, W - 2 * M, h, WHITE, 22, true);
      ctx.fillStyle = C.hot; ctx.font = B(24); ctx.fillText("CATEGORIES", M + 40, 1700 - h + 40);
      ctx.fillStyle = NAVY; ctx.font = B(36); ls.forEach((l, i) => ctx.fillText(l, M + 40, 1700 - h + 86 + i * 46));
    }
    return C.violet;
  }

  // ── months: a back-of-box maze. The spoon goes through every month on its way to the bowl ──
  const MZ = { c: 6, r: 7, cell: 130 };
  let MAZE = null;
  function mazeOf() {
    if (MAZE) return MAZE;
    const { c: cols, r: rows } = MZ, n = cols * rows;
    for (let seed = 0; seed < 60; seed++) {
      const rnd = K.rng("cereal-maze-" + seed), seen = new Uint8Array(n), Rw = new Uint8Array(n).fill(1), Dw = new Uint8Array(n).fill(1), stack = [0]; seen[0] = 1;
      while (stack.length) {
        const cur = stack[stack.length - 1], cx = cur % cols, cy = (cur / cols) | 0, nb = [];
        if (cx > 0 && !seen[cur - 1]) nb.push([cur - 1, "L"]); if (cx < cols - 1 && !seen[cur + 1]) nb.push([cur + 1, "R"]);
        if (cy > 0 && !seen[cur - cols]) nb.push([cur - cols, "U"]); if (cy < rows - 1 && !seen[cur + cols]) nb.push([cur + cols, "D"]);
        if (!nb.length) { stack.pop(); continue; }
        const [nx, dir] = nb[Math.floor(rnd() * nb.length)];
        if (dir === "R") Rw[cur] = 0; else if (dir === "L") Rw[nx] = 0; else if (dir === "D") Dw[cur] = 0; else Dw[nx] = 0;
        seen[nx] = 1; stack.push(nx);
      }
      // the way through, from the top-left cell to the bottom-right one
      const prev = new Int16Array(n).fill(-1), q = [0]; prev[0] = 0;
      while (q.length) { const cur = q.shift(), cx = cur % cols; const go = (nx, open) => { if (open && prev[nx] < 0) { prev[nx] = cur; q.push(nx); } };
        if (cx < cols - 1) go(cur + 1, !Rw[cur]); if (cx > 0) go(cur - 1, !Rw[cur - 1]); if (cur + cols < n) go(cur + cols, !Dw[cur]); if (cur - cols >= 0) go(cur - cols, !Dw[cur - cols]); }
      const path = []; for (let p = n - 1; ; p = prev[p]) { path.unshift(p); if (!p) break; }
      if (path.length >= 30) { MAZE = { Rw, Dw, path }; return MAZE; }
    }
    return MAZE;
  }
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), max = Math.max(0, ...ms), b = max ? (ms[st.busiest] === max ? st.busiest : ms.indexOf(max)) : -1;
    heading(ctx, "Your reading year", 330, k, true);
    ctx.fillStyle = NAVY; ctx.font = B(36, 600);
    K.text(ctx, b >= 0 ? `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.` : K.lx("A quiet year on the History page."), M, 412, W - 2 * M, 44, 2);
    const { c: cols, r: rows, cell } = MZ, mz = mazeOf(), px0 = M - 14, px1 = W - M + 14, ptop = 486, pbot = 1704;
    F.STYLES.cereal.panel(ctx, px0, ptop, px1 - px0, pbot - ptop, WHITE, 26, true);
    const gx = (W - cols * cell) / 2, gy = 632, cc = i => [gx + (i % cols) * cell + cell / 2, gy + Math.floor(i / cols) * cell + cell / 2];
    ctx.fillStyle = C.hot; ctx.font = B(26); ctx.fillText("BACK-OF-BOX MAZE", gx + 170, 542);
    ctx.fillStyle = NAVY; ctx.font = B(26, 600); ctx.fillText("Steer the spoon through your year to the bowl.", gx + 170, 576, px1 - gx - 200);
    // the solution, dashed, under everything
    const pts = [[cc(0)[0], gy - 40]].concat(mz.path.map(cc), [[cc(cols * rows - 1)[0], gy + rows * cell + 30]]);
    ctx.save(); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.setLineDash([2, 20]); ctx.strokeStyle = C.coral; ctx.stroke(); ctx.restore();
    // the walls
    ctx.save(); ctx.beginPath();
    for (let i = 0; i < cols * rows; i++) { const x = gx + (i % cols) * cell, y = gy + Math.floor(i / cols) * cell;
      if (mz.Rw[i] && i % cols < cols - 1) { ctx.moveTo(x + cell, y); ctx.lineTo(x + cell, y + cell); }
      if (mz.Dw[i] && i + cols < cols * rows) { ctx.moveTo(x, y + cell); ctx.lineTo(x + cell, y + cell); } }
    ctx.moveTo(gx + cell, gy); ctx.lineTo(gx + cols * cell, gy); ctx.lineTo(gx + cols * cell, gy + rows * cell); ctx.moveTo(gx + (cols - 1) * cell, gy + rows * cell); ctx.lineTo(gx, gy + rows * cell); ctx.lineTo(gx, gy);
    ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = C.violet; ctx.stroke(); ctx.restore();
    // start: the spoon; finish: the bowl
    spoon(ctx, gx + cell * 0.5, gy - 30, gx + 14, gy - 106, 0.42);
    // twelve O's along the way, one per month, each with its count
    const L = mz.path.length;
    ms.forEach((n, i) => {
      const [x, y] = cc(mz.path[Math.round(i * (L - 1) / 11)]), big = i === b, rr = 52;
      ctx.save(); ctx.beginPath(); ctx.arc(x + 4, y + 6, rr, 0, TAU); ctx.fillStyle = NAVY; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, rr - 9, 0, TAU); ctx.fillStyle = big ? C.sun : MILK; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, rr - 9, 0, TAU); ctx.lineWidth = 18; ctx.strokeStyle = big ? C.coral : n ? GOLD : "#d8d2c4"; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, rr - 18, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, rr - 9, Math.PI * 1.1, Math.PI * 1.4); ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.stroke();
      ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = B(21); ctx.fillText(K.MONTHS[i].toUpperCase(), x, y - 6);
      fitSize(ctx, K.fmt(n), 60, 32, 800, 18); ctx.fillText(K.fmt(n), x, y + 25); ctx.textAlign = "left";
      ctx.restore();
    });
    const fx = cc(cols * rows - 1)[0], fy = gy + rows * cell;
    bowl(ctx, fx, fy + 30, 58, 40, { heap: 26, r: 8, rnd: K.rng("finish"), body: C.coral });
    ctx.fillStyle = NAVY; ctx.font = B(22); ctx.textAlign = "right"; ctx.fillText("FINISH", fx - 72, fy + 28); ctx.textAlign = "left";
    ctx.font = B(22); ctx.fillText("START", gx + cell * 0.5 + 46, gy - 16);
    ctx.fillStyle = NAVY; ctx.font = B(24, 400);
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), gx, fy + 68, fx - 96 - gx, 30, 3);
    return C.mint;
  }

  // ── reader / writer type: the prize in a sealed packet ──
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), writer = isW(st);
    bub(ctx, "PRIZE INSIDE", W / 2, 352, 104, { align: "center", arc: 1300, fill: C.sun, shadow: NAVY, sh: [6, 11], maxW: W - 2 * M });
    // the collector card: measured first, the packet is sized round it
    const cx0 = 176, cw = W - 352;
    ctx.font = B(120); let s = 120, nl = K.lines(ctx, name, cw - 90, 9);
    const words = name.split(/\s+/);
    while ((nl.length > 3 || words.some(w => ctx.measureText(w).width > cw - 90)) && s > 56) { s -= 6; ctx.font = B(s); nl = K.lines(ctx, name, cw - 90, 9); }
    nl = K.lines(ctx, name, cw - 90, 3);
    ctx.font = B(42, 600); const tl = K.lines(ctx, t.line, cw - 90, 4);
    const ch = 330 + nl.length * s * 1.02 + tl.length * 54;
    const tr = t.traits.slice(0, 2), below = tr.length ? 176 : 0, pph = ch + 190, group = pph + below;
    const px = 112, pw = W - 224, py = 446 + Math.max(0, (1580 - 446 - group) / 2), cy0 = py + 95;
    // the packet: cellophane with crimped seals top and bottom
    ctx.save();
    ctx.beginPath(); ctx.roundRect(px + 12, py + 14, pw, pph, 30); ctx.fillStyle = "rgba(23,21,74,0.35)"; ctx.fill();
    ctx.beginPath(); ctx.roundRect(px, py, pw, pph, 30); ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fill();
    ctx.save(); ctx.clip();
    [[py, 58], [py + pph - 58, 58]].forEach(([y, h]) => { ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fillRect(px, y, pw, h); ctx.strokeStyle = "rgba(23,21,74,0.3)"; ctx.lineWidth = 3; ctx.beginPath(); for (let x = px + 14; x < px + pw; x += 14) { ctx.moveTo(x, y + 10); ctx.lineTo(x, y + h - 10); } ctx.stroke(); });
    ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.beginPath(); ctx.moveTo(px, py + 300); ctx.lineTo(px + 300, py); ctx.lineTo(px + 420, py); ctx.lineTo(px, py + 420); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px + pw, py + pph - 420); ctx.lineTo(px + pw - 360, py + pph); ctx.lineTo(px + pw - 300, py + pph); ctx.lineTo(px + pw, py + pph - 360); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(px, py, pw, pph, 30); ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.restore();
    // the card, a little crooked in its packet
    ctx.save(); ctx.translate(W / 2, cy0 + ch / 2); ctx.rotate(-0.025); ctx.translate(-W / 2, -(cy0 + ch / 2));
    ctx.beginPath(); ctx.roundRect(cx0, cy0, cw, ch, 26); ctx.fillStyle = WHITE; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx0, cy0, cw, ch, 26); ctx.clip(); ctx.fillStyle = C.violet; ctx.fillRect(cx0, cy0, cw, 96); rays(ctx, W / 2, cy0 + 300, 18, "rgba(31,76,204,0.06)", 0); ctx.restore();
    ctx.beginPath(); ctx.moveTo(cx0, cy0 + 96); ctx.lineTo(cx0 + cw, cy0 + 96); ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.fillStyle = WHITE; ctx.font = B(34); ctx.textAlign = "center"; ctx.fillText(writer ? "YOUR WRITER TYPE" : "YOUR READER TYPE", W / 2, cy0 + 62);
    ctx.fillStyle = C.hot; ctx.font = B(42, 600); ctx.fillText("The", W / 2, cy0 + 174);
    ctx.fillStyle = NAVY; ctx.font = B(s); nl.forEach((l, i) => ctx.fillText(l, W / 2, cy0 + 196 + s * 0.86 + i * s * 1.02));
    let y = cy0 + 196 + nl.length * s * 1.02 + 34;
    for (let i = -3; i <= 3; i++) ring(ctx, W / 2 + i * 44, y, 13, 1, 0);
    y += 70; ctx.font = B(42, 600); ctx.fillStyle = NAVY; tl.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 54)); ctx.textAlign = "left";
    ctx.restore();
    // a FREE flash on the packet's corner
    seal(ctx, px + pw - 40, py + 34, 78, 0.2, C.sun, () => bub(ctx, "FREE", 0, 20, 40, { align: "center", fill: C.coral, shadow: null, ow: 7, maxW: 120, gloss: false }));
    // bonus stickers: the runner-up types
    const yb = py + pph;
    if (tr.length) {
      ctx.fillStyle = NAVY; ctx.font = B(30); ctx.textAlign = "center"; ctx.fillText("BONUS STICKERS:", W / 2, yb + 70); ctx.textAlign = "left";
      ctx.font = B(32); const ws = tr.map(x => Math.min(ctx.measureText(x).width + 50, W - 2 * M)), tot = ws.reduce((a, b) => a + b, 0) + 24 * (ws.length - 1);
      if (tot <= W - 2 * M) { let x = W / 2 - tot / 2; tr.forEach((x2, i) => { pill(ctx, x + ws[i] / 2, yb + 132, x2, 32, { bg: i ? C.sun : C.mint, rot: i ? 0.03 : -0.03 }); x += ws[i] + 24; }); }
      else tr.forEach((x2, i) => pill(ctx, W / 2, yb + 124 + i * 62, x2, 30, { bg: i ? C.sun : C.mint, maxW: W - 2 * M }));
    }
    ctx.fillStyle = NAVY; ctx.font = B(24); ctx.textAlign = "center"; ctx.fillText(`ONE PRIZE PER ${writer ? "WRITER" : "READER"}. PRIZE SHOWN ACTUAL SIZE.`, W / 2, 1668, W - 2 * M); ctx.textAlign = "left";
    return C.coral;
  }

  // ── reread: second helpings ──
  function reread(ctx, st, o, k) {
    const w = st.reread, v = w.v, fl = (w.f || []).map(shortF).join(", ");
    heading(ctx, "The one you couldn't put down", 330, k, false);
    ctx.font = B(52); const tl = K.lines(ctx, w.t, W - 2 * M - 90, 3);
    const top = 500, ph = 56 + tl.length * 60 + 48 + (fl ? 44 : 0) + 56;
    F.STYLES.cereal.panel(ctx, M, top, W - 2 * M, ph, WHITE, 26, true);
    ctx.fillStyle = NAVY; ctx.font = B(52); let y = top + 30; tl.forEach((l, i) => ctx.fillText(l, M + 45, y + 52 + i * 60)); y += 52 + (tl.length - 1) * 60;
    ctx.font = B(34, 600); y = K.text(ctx, "by " + w.a.join(", "), M + 45, y + 52, W - 2 * M - 90, 44, 1);
    if (fl) { ctx.fillStyle = C.violet; y = K.text(ctx, fl, M + 45, y, W - 2 * M - 90, 44, 1); }
    ctx.fillStyle = NAVY; ctx.font = B(30, 400); ctx.fillText(`${K.fmt(w.w)} words`, M + 45, y + 2);
    // the bowl, with the visits on it
    const by = Math.max(top + ph + 350, 1230), a = 350, d = 236;
    bowl(ctx, W / 2, by, a, d, { heap: 200, r: 27, rnd: K.rng("reread"), body: C.violet, spoon: [W / 2 - 340, by - 340], front: () => bub(ctx, `${K.fmt(v)}×`, W / 2, by + d * 0.74, 124, { align: "center", fill: C.sun, shadow: NAVY, maxW: a * 1.3 }) });
    seal(ctx, W - M - 100, Math.max(top + ph + 130, by - 270), 108, 0.16, C.sun, () => { ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = B(25); ctx.fillText(v > 1 ? "SECOND" : "ONE", 0, -10); ctx.fillText(v > 1 ? "HELPINGS" : "BOWL EACH", 0, 22); ctx.textAlign = "left"; });
    ctx.fillStyle = NAVY; ctx.font = B(44); ctx.textAlign = "center";
    ctx.fillText(v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint.", W / 2, Math.min(1690, by + d + 112), W - 2 * M); ctx.textAlign = "left";
    return C.coral;
  }

  // ── the long haul: family size ──
  function longhaul(ctx, st, o, k) {
    const w = st.longest, all = st.year === "all";
    heading(ctx, "The long haul", 330, k, true);
    ctx.fillStyle = NAVY; ctx.font = B(36, 600); ctx.fillText(all ? "Your longest fic" : "Your longest fic this year", M, 414);
    const r = bub(ctx, K.fmt(w.w), M - 4, 650, 178, { fill: C.violet, shadow: C.coral, sh: [7, 12], maxW: W - 2 * M - 230 });
    bub(ctx, w.w === 1 ? "WORD" : "WORDS", M, 750, 66, { fill: WHITE, shadow: NAVY });
    seal(ctx, W - M - 104, 560, 112, 0.18, C.coral, () => { ctx.fillStyle = WHITE; ctx.textAlign = "center"; ctx.font = B(34); ctx.fillText("FAMILY", 0, -6); ctx.fillText("SIZE", 0, 32); ctx.textAlign = "left"; });
    ctx.fillStyle = NAVY; ctx.font = B(50); const y = K.text(ctx, w.t, M, 860, W - 2 * M, 60, 3);
    ctx.font = B(34, 600); K.text(ctx, "by " + w.a.join(", "), M, y + 6, W - 2 * M, 44, 1);
    const top = 1130, h = 440;
    F.STYLES.cereal.panel(ctx, M, top, W - 2 * M, h, WHITE, 26, true);
    bub(ctx, `${Math.round(st.wipShare * 100)}%`, M + 44, top + 168, 116, { fill: C.coral, shadow: NAVY });
    ctx.fillStyle = NAVY; ctx.font = B(40); K.text(ctx, "of your fics were still works in progress. Brave.", M + 44, top + 246, W - 2 * M - 88, 50, 2);
    ctx.font = B(32, 600); ctx.fillText(`${K.plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, M + 44, top + 380, W - 2 * M - 88);
    ctx.font = B(24); ctx.fillText("SOLD BY WORD COUNT, NOT BY VOLUME. CONTENTS MAY SETTLE.", M, 1650, W - 2 * M);
    return C.sun;
  }

  // ── summary: a box top to clip and save ──
  function scissors(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.fillStyle = WHITE; ctx.strokeStyle = NAVY; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(70, -26); ctx.lineTo(74, -20); ctx.lineTo(6, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(70, 26); ctx.lineTo(74, 20); ctx.lineTo(6, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    [[-26, -18], [-26, 18]].forEach(([a, b]) => { ctx.beginPath(); ctx.ellipse(a, b, 20, 14, b < 0 ? -0.4 : 0.4, 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = C.coral; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke(); });
    ctx.beginPath(); ctx.arc(2, 0, 4, 0, TAU); ctx.fillStyle = NAVY; ctx.fill();
    ctx.restore();
  }
  function summary(ctx, st, o, k) {
    const writer = isW(st), all = st.year === "all";
    bub(ctx, "SAVE THIS BOX TOP", W / 2, 336, 70, { align: "center", fill: C.violet, shadow: WHITE, maxW: W - 2 * M, bounce: 0.02 });
    const x0 = M - 20, x1 = W - M + 20, top = 392, bot = 1700, L = x0 + 46, R = x1 - 46;
    ctx.save(); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.roundRect(x0, top, x1 - x0, bot - top, 18); ctx.fill();
    ctx.setLineDash([22, 14]); ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.stroke(); ctx.restore();
    // the proof-of-purchase strip
    ctx.beginPath(); ctx.roundRect(x0 + 20, top + 20, x1 - x0 - 40, 74, 12); ctx.fillStyle = C.violet; ctx.fill();
    ctx.fillStyle = WHITE; ctx.font = B(32); ctx.fillText("PROOF OF READING", L, top + 69);
    ctx.fillStyle = C.sun; ctx.font = B(24); ctx.textAlign = "right"; ctx.fillText("CLIP AND KEEP", R, top + 67); ctx.textAlign = "left";
    scissors(ctx, x0 + 300 + 160, top, 0.8, 0);
    ctx.fillStyle = NAVY; ctx.font = B(34, 600); ctx.fillText(writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), L, top + 150, R - L);
    let y = top + 214; const kw = 270;
    const row = (key, v, col) => { if (!v) return; ctx.fillStyle = NAVY; ctx.font = B(28); ctx.fillText(key, L, y); ctx.fillStyle = col || C.violet; ctx.font = B(32, 600); const ny = K.text(ctx, v, L + kw, y, R - L - kw, 42, 3); y = Math.max(ny, y + 42) + 18; };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "", NAVY);
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
    y += 2; for (let x = L + 16; x < R; x += 46) ring(ctx, x, y, 11, 1, 0); y += 72;
    // the name: smaller rather than cut when one word of it is wider than the coupon
    const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`; let ns = 58; ctx.font = B(ns);
    while (ns > 30 && nm.split(/\s+/).some(w => ctx.measureText(w).width > R - L)) { ns -= 2; ctx.font = B(ns); }
    ctx.fillStyle = NAVY; y = K.text(ctx, nm, L, y, R - L, Math.round(ns * 1.1), 2);
    ctx.font = B(34, 600); ctx.fillStyle = C.hot; ctx.fillText(`${writer ? "Writer" : "Reader"} type: ${st.type.name.replace(/^The /, "")}`, L, y + 8, R - L); y += 46;
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    // the stats on a yellow block: two rows of two, or one row of four when the name took the room
    const bt = y + 6, bb = bot - 22, room = bb - bt, two = room >= 236;
    ctx.beginPath(); ctx.roundRect(x0 + 20, bt, x1 - x0 - 40, bb - bt, 14); ctx.fillStyle = C.sun; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.stroke();
    const cols = two ? 2 : 4, colW = (R - L) / cols, rh = two ? (room - 20) / 2 : room, ds = two ? 54 : 44;
    stats.forEach(([kk, v], i) => {
      const x = L + (i % cols) * colW, yy = bt + 20 + Math.floor(i / cols) * rh + (rh - 20 - (30 + ds + 18)) / 2;
      ctx.fillStyle = NAVY; ctx.font = B(fitSize(ctx, kk.toUpperCase(), colW - 16, 24, 800, 16)); ctx.fillText(kk.toUpperCase(), x, yy + 24, colW - 16);
      bub(ctx, v, x, yy + 34 + ds, ds, { fill: i % 3 ? C.coral : C.violet, shadow: null, ow: 8, maxW: colW - 20 });
    });
    return C.lilac;
  }

  // ── writer cards ──
  function wreach(ctx, st, o, k) {
    heading(ctx, "Your readers showed up", 330, k, false);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    let y = 600; const step = rows.length > 4 ? 170 : 196;
    rows.forEach(([n, label], i) => {
      ring(ctx, M + 34, y - 40, 36, 0.9, i * 0.6);
      const r = bub(ctx, K.fmt(n), M + 92, y, 104, { fill: [C.violet, C.coral, WHITE, C.violet, C.coral][i], shadow: NAVY, maxW: 520 });
      ctx.fillStyle = NAVY; ctx.font = B(fitSize(ctx, label, W - M - (M + 92 + r.w + 40), 46, 800, 26)); ctx.fillText(label, M + 92 + r.w + 40, y - 8, W - M - (M + 92 + r.w + 40));
      y += step;
    });
    ctx.fillStyle = NAVY;
    if (st.userSubs) { ctx.font = B(40, 600); K.text(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, y - 20, W - 2 * M, 50, 2); }
    ctx.font = B(26, 400); K.text(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, M, 1630, W - 2 * M, 34, 2);
    return C.sun;
  }
  // the writer's top works: the work on a panel, the number on a big seal
  function workPage(ctx, st, k, head, w, big, top3, unit, line, note, slot) {
    heading(ctx, head, 330, k, false);
    const fl = (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
    ctx.font = B(52); const tl = K.lines(ctx, w.t, W - 2 * M - 90, 3), top = 500, ph = 60 + tl.length * 60 + (fl ? 50 : 0) + 30;
    F.STYLES.cereal.panel(ctx, M, top, W - 2 * M, ph, WHITE, 26, true);
    ctx.fillStyle = NAVY; ctx.font = B(52); tl.forEach((l, i) => ctx.fillText(l, M + 45, top + 82 + i * 60));
    if (fl) { ctx.fillStyle = C.violet; ctx.font = B(34, 600); ctx.fillText(fl, M + 45, top + 82 + tl.length * 60 - 4, W - 2 * M - 90); }
    const R = 250, cy = Math.max(top + ph + R + 50, 1130);
    seal(ctx, W / 2, cy, R, -0.06, slot === "sun" ? WHITE : C.sun, () => {
      ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = B(30); ctx.fillText(top3, 0, -R * 0.42);
      bub(ctx, big, 0, R * 0.2, 130, { align: "center", fill: C.coral, shadow: NAVY, maxW: R * 1.45 });
      ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = B(fitSize(ctx, unit.toUpperCase(), R * 1.08, 32, 800, 18)); ctx.fillText(unit.toUpperCase(), 0, R * 0.45); ctx.textAlign = "left";
    });
    // the line breaks between its " · " parts, not inside them
    ctx.fillStyle = NAVY; ctx.font = B(38); ctx.textAlign = "center";
    const parts = line.split(" · "), out = [];
    parts.forEach(pt => { const t = out.length ? out[out.length - 1] + " · " + pt : pt; if (out.length && ctx.measureText(t).width <= W - 2 * M) out[out.length - 1] = t; else out.push(pt); });
    out.slice(0, 3).forEach((l, i) => ctx.fillText(l, W / 2, cy + R + 80 + i * 48, W - 2 * M)); ctx.textAlign = "left";
    ctx.font = B(26, 400); K.text(ctx, note, M, 1640, W - 2 * M, 34, 2);
    return C[slot];
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    return workPage(ctx, st, k, "Your most-read work", w, K.fmt(w.h), "MOST READ", w.h === 1 ? "hit" : "hits", `${K.fmt(w.k)} kudos · ${K.plural(w.cm, "comment thread")} · ${K.plural(w.b, "bookmark")}`,
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, "mint");
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, r = Math.round(w.k / w.h * 1000) / 10;
    return workPage(ctx, st, k, "The one they loved most", w, String(r), "MOST LOVED", "kudos per 100 hits", `Across all the works on these cards, it was ${st.kph}.`, "Works with fewer than 100 hits are left out.", "coral");
  }

  F.addStyle("cereal", {
    label: "Cereal Box",
    // ink is navy print ink, violet royal blue; the light slots are box colours: milk, sunshine yellow, tomato red, apple green, strawberry pink
    c: { ink: "#17154a", violet: "#1f4ccc", paper: "#fffaf0", sun: "#ffd21a", coral: "#fc4c2e", mint: "#5ccf5c", lilac: "#ff9fcf", hot: "#c20f35" },
    // No safe(): only the site's Bricolage Grotesque is used for text, a Latin subset without Vietnamese, so a line with
    // letters it lacks (Vietnamese, Chinese) is drawn whole in the system font, as in the other styles
    font(size, weight, role) {
      if (role === "serif") return `600 ${Math.round(size * 0.92)}px ${TXT}`;
      if (weight >= 700) return `800 ${Math.round(size * 0.96)}px ${TXT}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.96)}px ${TXT}`;
      return `400 ${Math.round(size)}px ${TXT}`;
    },
    heading, frame, rank,
    over(ctx, k) {
      // the box's glossy edges: a shine down the left fold, a shade down the right
      let g = ctx.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "rgba(255,255,255,0.26)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, H);
      g = ctx.createLinearGradient(W - 64, 0, W, 0); g.addColorStop(0, "rgba(10,8,40,0)"); g.addColorStop(1, "rgba(10,8,40,0.2)"); ctx.fillStyle = g; ctx.fillRect(W - 64, 0, 64, H);
    },
    mark(ctx, x, y, s) { ring(ctx, x + s, y + s, s, 1, 0); },
    panel(ctx, x, y, w, h, fill, r, shadow) {
      const rad = Math.max(18, r == null ? 30 : r);
      ctx.save();
      if (shadow) { ctx.beginPath(); ctx.roundRect(x + 10, y + 12, w, h, rad); ctx.fillStyle = NAVY; ctx.fill(); }
      ctx.beginPath(); ctx.roundRect(x, y, w, h, rad); ctx.fillStyle = fill === C.paper ? WHITE : fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.stroke();
      if (fill !== C.paper && fill !== WHITE) { ctx.beginPath(); ctx.moveTo(x + 20, y + rad + 30); ctx.quadraticCurveTo(x + 20, y + 20, x + rad + 34, y + 20); ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.stroke(); }
      ctx.restore();
    },
    cards: { cover, numbers, wwords: numbers, tags, ratings, months, type, reread, longhaul, summary, wsummary: summary, wreach, wtop, wloved }
  });
  F.STYLES.cereal.cards.wcover = cover;
})();
