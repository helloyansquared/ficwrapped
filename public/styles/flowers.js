/* Pressed Flowers: every card is a page from a flower-press journal. Cream and blush paper, pressed blooms, leaves,
   ferns and lavender drawn as loose watercolour (overlapping low-alpha washes, pigment pooling at the edges) under a
   fine ink line, patterned washi tape holding things down, specimen labels with a thin double rule, elegant italic
   serif with a script accent. The progress is a vine down the left margin that blooms card by card; rankings are
   specimen labels with a taped stem as long as the count; the months are a garden in two beds; the ratings one
   flowering stem with five blooms of increasing boldness. The dark cards are forest-green and plum mounts.
   Every flower is drawn here with bezier paths; no artwork, brand or product is copied. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const SERIF = "Literata, Georgia, serif", SCRIPT = "Allura, Literata, cursive";
  // pigments for the flowers (decoration only, never text)
  const PIG = { rose: "#d7839a", roseD: "#b0546f", blush: "#eeb9bd", lav: "#a596d2", lavD: "#7462a8", ochre: "#d8a33f", butter: "#ebcb63",
    sage: "#8fb087", sageD: "#5a7c55", fern: "#6d9560", sky: "#86a8d6", apricot: "#e8a171", cream: "#fbf6ec", plum: "#8d5684" };
  const INK = "#2c3b30";
  const dark = bg => bg === C.ink || bg === C.violet;
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; };
  const TAU = Math.PI * 2;

  // ── paper: one small fibre-and-speck tile, made once and reused ──
  let TILE = null;
  function paperTile() {
    if (TILE) return TILE;
    TILE = document.createElement("canvas"); TILE.width = TILE.height = 256;
    const g = TILE.getContext("2d"), r = K.rng("pressed-paper"); g.lineCap = "round";
    for (let i = 0; i < 150; i++) {
      const x = 12 + r() * 232, y = 12 + r() * 232, a = r() * Math.PI, l = 4 + r() * 12;
      g.strokeStyle = `rgba(118,86,58,${0.05 + r() * 0.08})`; g.lineWidth = 0.6 + r() * 0.9; g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l / 2 + (r() - 0.5) * 3, y + Math.sin(a) * l / 2 + (r() - 0.5) * 3, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    g.fillStyle = "rgba(110,78,50,0.09)"; g.beginPath();
    for (let i = 0; i < 240; i++) { const x = r() * 256, y = r() * 256, rr = 0.4 + r() * 1.1; g.moveTo(x + rr, y); g.arc(x, y, rr, 0, TAU); }
    g.fill();
    return TILE;
  }
  function grain(ctx, x, y, w, h, a, light) {
    ctx.save(); ctx.globalAlpha = a; if (light) ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = ctx.createPattern(paperTile(), "repeat"); ctx.fillRect(x, y, w, h); ctx.restore();
  }

  // ── watercolour ──
  // an irregular wash: a wobbly closed curve, laid down in a few translucent layers so the edges pool darker
  function blob(ctx, x, y, rx, ry, r) {
    const n = 24, ph = [r() * TAU, r() * TAU, r() * TAU], am = [0.1 + r() * 0.07, 0.05 + r() * 0.05, 0.03 + r() * 0.03], pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, f = 1 + am[0] * Math.sin(a * 2 + ph[0]) + am[1] * Math.sin(a * 3 + ph[1]) + am[2] * Math.sin(a * 5 + ph[2]); pts.push([x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f]); }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    ctx.beginPath(); const m0 = mid(pts[n - 1], pts[0]); ctx.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    ctx.closePath();
  }
  function wash(ctx, x, y, rx, ry, col, a, r, layers) {
    ctx.save(); ctx.lineJoin = "round";
    for (let l = 0; l < (layers || 3); l++) {
      blob(ctx, x + (r() - 0.5) * rx * 0.16, y + (r() - 0.5) * ry * 0.16, rx * (0.78 + r() * 0.26), ry * (0.78 + r() * 0.26), r);
      ctx.fillStyle = hexA(col, a); ctx.fill(); ctx.strokeStyle = hexA(col, a * 1.5); ctx.lineWidth = 1.5 + r() * 2; ctx.stroke();
    }
    ctx.restore();
  }

  // ── botanical drawing ──
  // a petal pointing up (-y) from the flower's centre; w is the half-width, notch a heart-shaped tip, b a sideways lean
  function petal(ctx, l, w, notch, b) {
    ctx.beginPath(); ctx.moveTo(0, 0);
    if (notch) {
      ctx.bezierCurveTo(w * 0.95 + b * 0.3, -l * 0.18, w + b, -l * 0.78, w * 0.42 + b, -l * 0.98);
      ctx.quadraticCurveTo(w * 0.12 + b, -l * 1.02, b, -l * (1 - notch));
      ctx.quadraticCurveTo(-w * 0.12 + b, -l * 1.02, -w * 0.42 + b, -l * 0.98);
      ctx.bezierCurveTo(-w + b, -l * 0.78, -w * 0.95 + b * 0.3, -l * 0.18, 0, 0);
    } else {
      ctx.bezierCurveTo(w + b * 0.3, -l * 0.22, w * 0.8 + b, -l * 0.86, b, -l);
      ctx.bezierCurveTo(-w * 0.8 + b, -l * 0.86, -w + b * 0.3, -l * 0.22, 0, 0);
    }
    ctx.closePath();
  }
  const inkOf = d => d ? "rgba(251,246,236,0.6)" : hexA(INK, 0.62);
  // a pressed bloom. o: {n, col, col2 (inner ring), a (wash strength), wid, notch, ring, rot, dark, cc (centre), ink (false = no line)}
  function bloom(ctx, x, y, R, o, r) {
    const n = o.n || 5, a = o.a == null ? 0.55 : o.a, ink = o.ink === false ? null : (o.ink || inkOf(o.dark));
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.lineJoin = "round";
    const rings = o.ring ? [[1, 0, o.col], [0.6, Math.PI / n, o.col2 || o.col]] : [[1, 0, o.col]];
    rings.forEach(([s, off, col]) => {
      const len = R * s, wid = len * (o.wid || 0.55);
      for (let i = 0; i < n; i++) {
        const ang = off + i / n * TAU + (r() - 0.5) * 0.16, l = len * (0.88 + r() * 0.2), wd = wid * (0.85 + r() * 0.3), b = (r() - 0.5) * wd * 0.35;
        ctx.save(); ctx.rotate(ang);
        const g = ctx.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, hexA(col, a * 0.4)); g.addColorStop(0.7, hexA(col, a)); g.addColorStop(1, hexA(col, a * 1.15));
        petal(ctx, l, wd, o.notch, b); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = hexA(col, a + 0.25); ctx.lineWidth = 1.3; ctx.stroke();
        if (ink && R > 24) { // fine veins
          ctx.strokeStyle = o.dark ? "rgba(255,255,255,0.22)" : hexA(INK, 0.18); ctx.lineWidth = 1; ctx.beginPath();
          for (const v of [-0.3, 0, 0.3]) { ctx.moveTo(0, -l * 0.15); ctx.quadraticCurveTo(wd * v * 0.5 + b * 0.3, -l * 0.5, wd * v + b * 0.7, -l * 0.8); }
          ctx.stroke();
        }
        if (ink) { ctx.translate((r() - 0.5) * 3, -1.5 - r() * 1.5); petal(ctx, l * 0.97, wd * 0.94, o.notch, b * 0.6); ctx.strokeStyle = ink; ctx.lineWidth = o.lw || Math.max(1, Math.min(2.2, R / 36)); ctx.stroke(); }
        ctx.restore();
      }
    });
    if (o.cc !== null) {
      const cr = Math.max(2.5, R * (o.cr || 0.17));
      ctx.fillStyle = hexA(o.cc || PIG.ochre, 0.95); ctx.beginPath(); ctx.arc(0, 0, cr, 0, TAU); ctx.fill();
      ctx.fillStyle = hexA(o.cd || "#7a4b1a", 0.8); ctx.beginPath();
      const dots = Math.round(5 + R / 5), dr = Math.max(0.9, R * 0.03);
      for (let i = 0; i < dots; i++) { const t = r() * TAU, dd = cr * (0.6 + r() * 0.8), px = Math.cos(t) * dd, py = Math.sin(t) * dd; ctx.moveTo(px + dr, py); ctx.arc(px, py, dr, 0, TAU); }
      ctx.fill();
    }
    ctx.restore();
  }
  // a leaf pointing along rot (0 = up), with a midrib and side veins in ink
  function leaf(ctx, x, y, len, wid, rot, col, a, r, ink) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const b = (r() - 0.5) * wid * 0.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(wid + b, -len * 0.25, wid * 0.75 + b, -len * 0.72, b * 0.5, -len); ctx.bezierCurveTo(-wid * 0.75 + b, -len * 0.72, -wid + b, -len * 0.25, 0, 0); ctx.closePath();
    const g = ctx.createLinearGradient(-wid, 0, wid, 0); g.addColorStop(0, hexA(col, a)); g.addColorStop(0.5, hexA(col, a * 0.55)); g.addColorStop(1, hexA(col, a * 0.92));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = hexA(col, a + 0.2); ctx.lineWidth = 1.2; ctx.stroke();
    if (ink && len > 22) {
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(0.8, Math.min(1.8, len / 45)); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(b * 0.6, -len * 0.5, b * 0.5, -len * 0.93);
      for (let i = 1; i <= 3; i++) { const t = i / 4.3, mx = b * 0.55 * t * 2 * (1 - t / 2); for (const s of [-1, 1]) { ctx.moveTo(mx, -len * t); ctx.quadraticCurveTo(mx + s * wid * 0.3, -len * (t + 0.05), mx + s * wid * 0.55, -len * (t + 0.16)); } }
      ctx.stroke();
    }
    ctx.restore();
  }
  const qpt = (q, t) => { const u = 1 - t; return [u * u * q[0] + 2 * u * t * q[2] + t * t * q[4], u * u * q[1] + 2 * u * t * q[3] + t * t * q[5], Math.atan2(2 * u * (q[3] - q[1]) + 2 * t * (q[5] - q[3]), 2 * u * (q[2] - q[0]) + 2 * t * (q[4] - q[2]))]; };
  function stem(ctx, q, col, lw) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[2], q[3], q[4], q[5]); ctx.stroke(); }
  // colours for the green parts, on paper or on a dark mount
  const greens = d => d ? { stem: "rgba(196,218,184,0.85)", leaf: "#a9c79c", fern: "#9fc391", a: 0.75, ink: "rgba(251,246,236,0.45)" } : { stem: hexA(PIG.sageD, 0.9), leaf: PIG.sage, fern: PIG.fern, a: 0.5, ink: hexA(INK, 0.5) };
  function leafy(ctx, q, size, n, d, r) {
    const g = greens(d); stem(ctx, q, g.stem, Math.max(2, size / 16));
    for (let i = 0; i < n; i++) { const t = 0.18 + 0.78 * i / Math.max(1, n - 1), [x, y, th] = qpt(q, t), s = size * (1 - t * 0.4);
      leaf(ctx, x, y, s, s * 0.36, th + Math.PI / 2 + (i % 2 ? 0.85 : -0.85), g.leaf, g.a, r, g.ink); }
    const [x, y, th] = qpt(q, 1); leaf(ctx, x, y, size * 0.62, size * 0.22, th + Math.PI / 2, g.leaf, g.a, r, g.ink);
  }
  function fern(ctx, q, size, d, r) {
    const g = greens(d); stem(ctx, q, g.stem, Math.max(1.6, size / 18));
    const n = 13;
    for (let i = 0; i < n; i++) { const t = 0.06 + 0.9 * i / n, [x, y, th] = qpt(q, t), s = size * (1 - t * 0.75) + 3;
      for (const sd of [-1, 1]) leaf(ctx, x, y, s, s * 0.32, th + Math.PI / 2 + sd * 1.15, g.fern, g.a, r, null); }
    const [x, y, th] = qpt(q, 0.99); leaf(ctx, x, y, size * 0.35, size * 0.12, th + Math.PI / 2, g.fern, g.a, r, null);
  }
  function lavender(ctx, q, size, d, r) {
    const g = greens(d); stem(ctx, q, g.stem, Math.max(1.6, size / 18));
    const col = d ? "#c4b6ec" : PIG.lav, edge = d ? "rgba(230,222,255,0.7)" : hexA(PIG.lavD, 0.6);
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const t = 0.52 + 0.47 * i / 17, [x, y, th] = qpt(q, t), sd = i % 2 ? 1 : -1, s = size * 0.24 * (1.15 - (t - 0.52)), off = size * 0.1 * sd;
      ctx.save(); ctx.translate(x + Math.cos(th + Math.PI / 2) * off, y + Math.sin(th + Math.PI / 2) * off); ctx.rotate(th + sd * 0.55);
      ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.52, 0, 0, TAU); ctx.fillStyle = hexA(col, d ? 0.85 : 0.62); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  function bud(ctx, x, y, s, rot, col, d, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 0.55, -s * 0.2, s * 0.4, -s * 0.85, 0, -s); ctx.bezierCurveTo(-s * 0.4, -s * 0.85, -s * 0.55, -s * 0.2, 0, 0);
    ctx.fillStyle = hexA(col, d ? 0.85 : 0.6); ctx.fill(); ctx.strokeStyle = inkOf(d); ctx.lineWidth = 1.2; ctx.stroke();
    const g = greens(d); ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(s * 0.35, -s * 0.2, s * 0.2, -s * 0.42); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-s * 0.35, -s * 0.2, -s * 0.2, -s * 0.42);
    ctx.strokeStyle = g.stem; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  function floret(ctx, x, y, R, col, d, r) { bloom(ctx, x, y, R, { n: 5, col, a: d ? 0.9 : 0.7, wid: 0.75, cc: PIG.butter, cr: 0.22, dark: d, lw: 1, rot: r() * TAU }, r); }
  // a pressed posy: stems gathered at (x, y), fanning out toward dir (radians; -PI/2 is up) about len long
  const ORDER = { fern: 0, leafy: 1, lavender: 2, forget: 3, bud: 4, daisy: 5, cosmos: 6, rose: 7 };
  function posy(ctx, x, y, dir, len, items, r, o) {
    o = o || {}; const d = !!o.dark, sc = len / 400, n = items.length, spread = o.spread || 0.55, g = greens(d);
    const list = items.map((t, i) => [t, i]).sort((p, q) => ORDER[p[0]] - ORDER[q[0]]);
    list.forEach(([t, i]) => {
      const a = dir + (n > 1 ? (i / (n - 1) - 0.5) * spread * 2 : 0) + (r() - 0.5) * 0.1;
      const L = len * (0.78 + r() * 0.25) * (t === "forget" || t === "bud" ? 0.7 : t === "fern" || t === "lavender" ? 1.08 : 1);
      const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, bow = (r() - 0.5) * L * 0.22;
      const q = [x, y, (x + ex) / 2 + Math.cos(a + Math.PI / 2) * bow, (y + ey) / 2 + Math.sin(a + Math.PI / 2) * bow, ex, ey];
      const th = qpt(q, 1)[2];
      if (t === "fern") fern(ctx, q, 46 * sc, d, r);
      else if (t === "leafy") leafy(ctx, q, 62 * sc, 6, d, r);
      else if (t === "lavender") lavender(ctx, q, 60 * sc, d, r);
      else {
        stem(ctx, q, g.stem, Math.max(2, 4 * sc));
        if (t !== "forget") { const [lx, ly, lt] = qpt(q, 0.45); leaf(ctx, lx, ly, 70 * sc, 24 * sc, lt + Math.PI / 2 + (i % 2 ? 0.8 : -0.8), g.leaf, g.a, r, g.ink); }
        if (t === "rose") bloom(ctx, ex, ey, 64 * sc, { n: 5, col: o.rose || (d ? "#efb3c0" : PIG.rose), col2: d ? "#e48aa2" : PIG.roseD, ring: true, notch: 0.1, wid: 0.62, a: d ? 0.88 : 0.55, dark: d, rot: r() * TAU }, r);
        else if (t === "cosmos") bloom(ctx, ex, ey, 54 * sc, { n: 8, col: o.cosmos || (d ? "#f3cdd2" : PIG.blush), notch: 0.12, wid: 0.36, a: d ? 0.88 : 0.62, dark: d, rot: r() * TAU }, r);
        else if (t === "daisy") bloom(ctx, ex, ey, 44 * sc, { n: 14, col: d ? "#fbf6ec" : "#fffdf8", wid: 0.2, a: 0.95, dark: d, cc: PIG.butter, cr: 0.26, rot: r() * TAU, ink: d ? "rgba(251,246,236,0.5)" : hexA(INK, 0.5) }, r);
        else if (t === "bud") bud(ctx, ex, ey, 34 * sc, th + Math.PI / 2, o.budCol || PIG.rose, d, r);
        else if (t === "forget") for (let j = 0; j < 4; j++) floret(ctx, ex + Math.cos(j * 1.7 + a) * 22 * sc, ey + Math.sin(j * 1.7 + a) * 22 * sc, 13 * sc, d ? "#a9c4ec" : PIG.sky, d, r);
      }
    });
  }
  // a few loose petals
  function petals(ctx, x, y, w, h, n, cols, d, r) {
    for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, l = 16 + r() * 16, col = cols[i % cols.length];
      ctx.save(); ctx.translate(px, py); ctx.rotate(r() * TAU); petal(ctx, l, l * 0.55, 0.12, (r() - 0.5) * 6);
      ctx.fillStyle = hexA(col, d ? 0.8 : 0.5); ctx.fill(); ctx.strokeStyle = hexA(col, d ? 0.95 : 0.75); ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
  }

  // ── washi tape: a translucent strip with a printed pattern and soft torn ends ──
  const TAPES = [["#e9b4bf", "dots"], ["#b7cfae", "stripes"], ["#c9bde6", "check"], ["#efd08f", "dots"], ["#f3c9b9", "flowers"], ["#aec7e4", "stripes"]];
  function tape(ctx, cx, cy, w, h, rot, kind, r, alpha) {
    const [col, pat] = TAPES[((kind % TAPES.length) + TAPES.length) % TAPES.length];
    const pts = [[-w / 2, -h / 2], [w / 2, -h / 2]];
    for (let i = 1; i < 7; i++) pts.push([w / 2 + (r() - 0.5) * 7, -h / 2 + h * i / 7]);
    pts.push([w / 2, h / 2], [-w / 2, h / 2]);
    for (let i = 6; i > 0; i--) pts.push([-w / 2 + (r() - 0.5) * 7, -h / 2 + h * i / 7]);
    const path = () => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); };
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.globalAlpha = alpha || 0.8; ctx.fillStyle = col; path(); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.globalAlpha = 0.55; ctx.fillStyle = "#fffaf4"; ctx.strokeStyle = "#fffaf4"; ctx.beginPath();
    if (pat === "dots") { for (let x = -w / 2 + 8; x < w / 2; x += 16) for (let y = -h / 2 + 8 + ((x / 16) % 2 ? 8 : 0); y < h / 2; y += 16) { ctx.moveTo(x + 2.6, y); ctx.arc(x, y, 2.6, 0, TAU); } ctx.fill(); }
    else if (pat === "stripes") { ctx.lineWidth = 5; for (let x = -w / 2 - h; x < w / 2 + h; x += 15) { ctx.moveTo(x, -h / 2); ctx.lineTo(x + h, h / 2); } ctx.stroke(); }
    else if (pat === "check") { ctx.globalAlpha = 0.32; for (let x = -w / 2; x < w / 2; x += 18) ctx.rect(x, -h / 2, 9, h); for (let y = -h / 2; y < h / 2; y += 18) ctx.rect(-w / 2, y, w, 9); ctx.fill(); }
    else { for (let x = -w / 2 + 14; x < w / 2; x += 26) { const y = ((x / 26) | 0) % 2 ? 6 : -6; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; ctx.moveTo(x + Math.cos(a) * 4 + 2.4, y + Math.sin(a) * 4); ctx.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 2.4, 0, TAU); } } ctx.fill(); }
    ctx.restore();
    ctx.globalAlpha = 0.25; ctx.fillStyle = "#ffffff"; ctx.fillRect(-w / 2, -h / 2, w, 3);
    ctx.restore();
  }

  // ── paper pieces ──
  // a sheet or specimen label: soft shadow, paper grain, an optional thin double rule
  function sheet(ctx, x, y, w, h, fill, rule) {
    ctx.save(); ctx.shadowColor = "rgba(60,36,30,0.24)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 7; ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); grain(ctx, x, y, w, h, 0.75); ctx.restore();
    if (rule) { const col = dark(fill) ? "rgba(251,246,236,0.6)" : hexA(C.ink, 0.6); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x + 13, y + 13, w - 26, h - 26); ctx.lineWidth = 1; ctx.strokeRect(x + 19, y + 19, w - 38, h - 38); }
  }
  // letter-spaced small capitals, one character at a time
  function spaced(ctx, str, x, y, gap, align) {
    const cs = [...str], ws = cs.map(ch => ctx.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + gap * (cs.length - 1);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x; const al = ctx.textAlign; ctx.textAlign = "left";
    cs.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + gap; }); ctx.textAlign = al; return total;
  }
  // shrink a font (a template with {s}) until the text fits
  function fitFont(ctx, str, maxW, size, min, tpl) { let s = size; ctx.font = tpl(s); while (ctx.measureText(str).width > maxW && s > min) { s -= 2; ctx.font = tpl(s); } return s; }
  const ital = s => `italic 400 ${s}px ${SERIF}`, semi = s => `600 ${s}px ${SERIF}`, reg = s => `400 ${s}px ${SERIF}`, script = s => `400 ${s}px ${SCRIPT}`;

  // the card title: big italic serif, a small sprig after it when there's room
  function heading(ctx, str, y, k, one) {
    const max = one ? 1 : 2; let size = 94;
    for (;;) { ctx.font = ital(size); if (K.lines(ctx, str, W - 2 * M, 9).length <= max || size <= 52) break; size -= 4; }
    const ls = K.lines(ctx, str, W - 2 * M, max), lh = Math.round(size * 1.06), col = ctx.fillStyle;
    ls.forEach((l, i) => ctx.fillText(l, M, y + i * lh));
    const last = ls[ls.length - 1], lw = ctx.measureText(last).width, ly = y + (ls.length - 1) * lh, d = k && dark(k.bg || "") || (typeof col === "string" && col.toLowerCase() === C.paper.toLowerCase());
    if (M + lw + 150 < W - M) { const r = K.rng("hs" + str); const x0 = M + lw + 34; leafy(ctx, [x0, ly - size * 0.18, x0 + 50, ly - size * 0.32 - 14, x0 + 104, ly - size * 0.5], 30, 4, d, r); floret(ctx, x0 + 108, ly - size * 0.52, 13, PIG.rose, d, r); }
    ctx.fillStyle = col;
    return y + ls.length * lh;
  }

  // progress: a vine climbing down the left margin; the cards so far have bloomed, this one is open, the rest are buds
  function progress(ctx, k, d) {
    const n = k.total, x = 46, y0 = 236, y1 = 1676, step = (y1 - y0) / Math.max(1, n - 1), r = K.rng("vine" + n), g = greens(d);
    ctx.strokeStyle = g.stem; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 10, y0 - 70);
    ctx.quadraticCurveTo(x + 6, y0 - 30, x, y0);
    for (let i = 0; i < n - 1; i++) { const ya = y0 + i * step, s = i % 2 ? 13 : -13; ctx.bezierCurveTo(x + s, ya + step * 0.35, x + s, ya + step * 0.65, x, ya + step); }
    ctx.quadraticCurveTo(x - 6, y1 + 30, x + 4, y1 + 64); ctx.stroke();
    for (let i = 0; i < n - 1; i++) { const ym = y0 + (i + 0.5) * step, s = i % 2 ? 1 : -1; leaf(ctx, x + s * 11, ym, 24, 8, s > 0 ? 1.95 : -1.95, g.leaf, d ? 0.85 : 0.65, r, null); }
    for (let i = 0; i < n; i++) {
      const y = y0 + i * step;
      if (i < k.idx) floret(ctx, x, y, 12, [PIG.rose, PIG.lav, PIG.ochre, PIG.sky][i % 4], d, r);
      else if (i === k.idx) bloom(ctx, x, y, 21, { n: 6, col: d ? "#f0b6c3" : PIG.rose, col2: PIG.roseD, ring: true, notch: 0.12, wid: 0.6, a: d ? 0.92 : 0.78, dark: d, rot: 0.3, lw: 1.1 }, r);
      else bud(ctx, x + 2, y + 8, 17, 0.25, d ? "#d7c9ee" : PIG.blush, d, r);
    }
  }
  // the headline, small italic at the top left; a long name shrinks first, then takes a second line
  function headline(ctx, k) {
    ctx.fillStyle = k.fg; const mw = W - 2 * M - 60;
    const s = fitFont(ctx, k.head, mw, 33, 22, ital);
    if (ctx.measureText(k.head).width <= mw) ctx.fillText(k.head, M, 132);
    else K.lines(ctx, k.head, mw, 2).forEach((l, i) => ctx.fillText(l, M, 118 + i * Math.round(s * 1.25)));
  }
  // the web address printed on a strip of washi tape
  function footer(ctx, k, d, r) {
    if (!k.opts.clean) {
      ctx.font = semi(30); const tw = ctx.measureText("ficwrapped.yansquared.com").width, w = tw + 110;
      tape(ctx, W / 2, 1846, w, 62, -0.012, 0, K.rng("foot"), 0.96);
      ctx.fillStyle = "#2a2622"; ctx.textAlign = "center"; ctx.fillText("ficwrapped.yansquared.com", W / 2, 1857); ctx.textAlign = "left";
    } else { ctx.fillStyle = k.fg; ctx.globalAlpha = 0.7; ctx.font = script(52); ctx.textAlign = "center"; ctx.fillText("FicWrapped", W / 2, 1862); ctx.textAlign = "left"; ctx.globalAlpha = 1; }
  }

  // ── ranked lists: each one a specimen label: the number in script, the name, and a pressed stem as long as the count,
  //    strapped down with a strip of washi tape, a bloom at its tip and the count beside it ──
  function vine(ctx, x0, y, len, col, r) {
    const g = greens(false); ctx.strokeStyle = g.stem; ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y);
    let x = x0, i = 0; while (x < x0 + len - 1) { const nx = Math.min(x0 + len, x + 64); ctx.quadraticCurveTo((x + nx) / 2, y + (i++ % 2 ? 6 : -6), nx, y); x = nx; } ctx.stroke();
    for (let t = x0 + 26, j = 0; t < x0 + len - 30; t += 38, j++) { const up = j % 2 === 0; leaf(ctx, t, y + (up ? -3 : 3), 32, 11, up ? 0.9 : 2.25, g.leaf, 0.6, r, g.ink); }
    bloom(ctx, x0 + len, y, 26, { n: 5, col, col2: PIG.roseD, a: 0.66, wid: 0.62, notch: 0.12, rot: r() * TAU, lw: 1.2 }, r);
  }
  const RANKCOL = [PIG.rose, PIG.lav, PIG.ochre, PIG.sky, PIG.apricot];
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n), n = items.length, max = items[0] ? items[0].n : 1, r = K.rng("rank" + (k ? k.id : "") + n);
    if (!n) return y;
    const bottom = 1716, lx = M - 10, lw = W - 2 * M + 20, inX = lx + 128, nameW = lx + lw - 44 - inX;
    let size = Math.round(o.size * 0.88), nl, hs;
    const layout = () => { ctx.font = semi(size); const lh = Math.round(size * 1.1); nl = items.map(x => K.lines(ctx, o.label(x), nameW, 2)); hs = nl.map(ls => 40 + size + (ls.length - 1) * lh + 104); return hs.reduce((a, b) => a + b, 0); };
    let tot = layout(); while (tot + 14 * (n - 1) > bottom - y && size > 32) { size -= 2; tot = layout(); }
    const gap = n > 1 ? Math.max(12, Math.min(46, (bottom - y - tot) / (n - 1))) : 0, lh = Math.round(size * 1.1);
    items.forEach((x, i) => {
      const h = hs[i], ox = i % 2 ? 10 : -6, rot = (i % 2 ? 1 : -1) * 0.005;
      ctx.save(); ctx.translate(lx + lw / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-(lx + lw / 2), -(y + h / 2));
      sheet(ctx, lx + ox, y, lw - 16, h, i % 2 ? "#f8efe0" : "#fffdf8", true);
      const b1 = y + 40 + size;
      ctx.fillStyle = C.hot; ctx.font = script(84); ctx.textAlign = "center"; ctx.fillText(String(i + 1), lx + ox + 70, b1 + 8); ctx.textAlign = "left";
      ctx.fillStyle = C.ink; ctx.font = semi(size); nl[i].forEach((l, j) => ctx.fillText(l, inX + ox, b1 + j * lh));
      const vy = b1 + (nl[i].length - 1) * lh + 50, cnt = `${K.fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`;
      ctx.font = ital(34); const cw = Math.min(ctx.measureText(cnt).width, 230), full = nameW - cw - 60, len = Math.max(44, full * x.n / max);
      vine(ctx, inX + ox + 4, vy, len, RANKCOL[i % RANKCOL.length], r);
      tape(ctx, inX + ox + 30, vy, 64, 26, 1.38, i + 1, r, 0.85);
      ctx.fillStyle = C.ink; ctx.font = ital(34); ctx.fillText(cnt, inX + ox + len + 44, vy + 12, 230);
      ctx.restore();
      y += h + gap;
    });
    // room left under a short list: a pressed spray lying across it
    const room = bottom - y;
    if (room > 230) posy(ctx, M + 40, bottom - 10, -0.3, Math.min(680, room / 0.6), ["fern", "leafy", "lavender", "rose", "cosmos", "daisy", "bud"], r, { spread: 0.3 });
    return y;
  }

  // one small pressed specimen centred on (x, y), about 130px across
  function specimen(ctx, kind, x, y, s, d, r) {
    const g = greens(d);
    if (kind === "rose") { leaf(ctx, x - 6, y + 22 * s, 52 * s, 18 * s, -2.3, g.leaf, g.a, r, g.ink); leaf(ctx, x + 8, y + 24 * s, 44 * s, 15 * s, 2.5, g.leaf, g.a, r, g.ink); bloom(ctx, x, y - 6 * s, 50 * s, { n: 5, col: d ? "#efb3c0" : PIG.rose, col2: d ? "#e48aa2" : PIG.roseD, ring: true, notch: 0.1, wid: 0.62, a: d ? 0.88 : 0.6, dark: d, rot: 0.4 }, r); }
    else if (kind === "lavender") { lavender(ctx, [x - 30 * s, y + 62 * s, x - 6 * s, y, x + 20 * s, y - 62 * s], 50 * s, d, r); lavender(ctx, [x - 20 * s, y + 64 * s, x + 14 * s, y + 10 * s, x + 50 * s, y - 40 * s], 44 * s, d, r); }
    else if (kind === "daisy") { leaf(ctx, x, y + 20 * s, 50 * s, 15 * s, 2.7, g.leaf, g.a, r, g.ink); bloom(ctx, x, y, 52 * s, { n: 15, col: d ? "#fbf6ec" : "#ffffff", wid: 0.2, a: 0.95, cc: PIG.butter, cr: 0.26, rot: 0.2, dark: d }, r); }
    else fern(ctx, [x - 34 * s, y + 62 * s, x - 4 * s, y + 4 * s, x + 40 * s, y - 62 * s], 34 * s, d, r);
  }

  // ── cards ──
  // the cover: the year in big italics over a tied posy, its stems tucked behind a specimen tag
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", r = K.rng("cover" + st.kind), cx = W / 2, g = greens(false);
    wash(ctx, cx, 560, 420, 250, "#fff8f2", 0.2, r, 3);
    ctx.fillStyle = C.ink; ctx.textAlign = "center";
    const who = o.user ? `${o.user}'s` : "Your"; fitFont(ctx, who, W - 2 * M - 80, 64, 28, ital); ctx.fillText(who, cx, 330);
    const yr = st.year === "all" ? "Ever" : String(st.year); fitFont(ctx, yr, W - 2 * M - 40, 300, 120, ital); ctx.fillText(yr, cx, 630);
    ctx.fillStyle = C.hot; ctx.font = script(124); ctx.fillText(writer ? "on AO3, written" : "on AO3, wrapped", cx, 790, W - 2 * M);
    ctx.textAlign = "left";
    // the posy, gathered and tied with a ribbon
    const gy = 1320;
    ctx.strokeStyle = g.stem; ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.beginPath();
    for (let i = 0; i < 7; i++) { const t = (i - 3) / 3; ctx.moveTo(cx + t * 8, gy); ctx.lineTo(cx + t * 40 + (r() - 0.5) * 6, gy + 130 + r() * 20); } ctx.stroke();
    posy(ctx, cx, gy, -Math.PI / 2, 430, ["fern", "lavender", "cosmos", "leafy", "rose", "daisy", "rose", "forget", "lavender", "cosmos", "fern"], r, { spread: 0.95 });
    // the specimen tag
    const tx = M + 50, ty = 1420, tw = W - 2 * M - 100, th = 236;
    sheet(ctx, tx, ty, tw, th, "#fffdf8", true);
    ctx.fillStyle = C.hot; ctx.font = semi(22); spaced(ctx, `HERBARIUM · AO3 · ${st.year === "all" ? "ALL TIME" : st.year}`, cx, ty + 66, 5, "center");
    ctx.fillStyle = C.ink; ctx.font = ital(38); ctx.textAlign = "center";
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    K.lines(ctx, line, tw - 100, 3).forEach((l, i) => ctx.fillText(l, cx, ty + 124 + i * 48));
    ctx.textAlign = "left";
    ribbon(ctx, cx, gy + 14, r);
    return C.coral;
  }

  // the totals: a big number with a posy beside it, then a column of pressed specimens, one per total
  function numbersCard(ctx, st, k, lead, big, after, rows, note) {
    const r = K.rng("num" + st.kind);
    ctx.fillStyle = C.paper; ctx.font = ital(58); ctx.fillText(lead, M, 350);
    const s = fitFont(ctx, big, W - 2 * M - 40, 300, 110, ital), by = 350 + Math.round(s * 0.82);
    ctx.fillStyle = C.sun; ctx.fillText(big, M - 6, by); const bw = ctx.measureText(big).width;
    ctx.fillStyle = C.paper; ctx.font = ital(54); ctx.fillText(after, M, by + 86);
    const room = W - 30 - (M + bw + 30);
    if (room > 220) posy(ctx, W - 64, by + 60, -2.2, Math.min(430, room * 1.05), ["fern", "lavender", "rose", "daisy", "cosmos", "bud"], r, { dark: true, spread: 0.5 });
    // a column of pressed specimens on the dark mount, a total beside each
    const y0 = by + 140, rh = Math.min(220, (1620 - y0) / 4), kinds = ["rose", "lavender", "daisy", "fern"];
    rows.forEach(([a, b], i) => {
      const cy = y0 + i * rh + rh / 2, tx = M + 170;
      specimen(ctx, kinds[i], M + 58, cy, 1, true, K.rng("spec" + i));
      ctx.fillStyle = C.paper; ctx.font = semi(76); ctx.fillText(a, tx, cy + 8, W - M - tx);
      ctx.fillStyle = C.sun; ctx.font = ital(40); ctx.fillText(b, tx + 2, cy + 64, W - M - tx);
    });
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.82; ctx.font = reg(28); K.text(ctx, note, M, 1660, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.ink;
  }
  function numbers(ctx, st, o, k) {
    const rows = [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]];
    return numbersCard(ctx, st, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const rows = [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
      [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]];
    return numbersCard(ctx, st, k, "You wrote", K.fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // ratings: a plate of five pressed blooms, bolder as the rating goes up, each as big as its count
  const RBLOOM = {
    "General Audiences": { col: "#b9dcae", n: 5, wid: 0.6, a: 0.78 },
    "Teen And Up Audiences": { col: "#f0d377", n: 6, wid: 0.55, a: 0.85, notch: 0.1 },
    "Mature": { col: "#f0a774", col2: "#d9784a", n: 7, wid: 0.55, a: 0.9, notch: 0.12, ring: true },
    "Explicit": { col: "#e0607a", col2: "#b23453", n: 9, wid: 0.5, a: 0.95, notch: 0.14, ring: true },
    "Not Rated": { col: "#c6bfdc", n: 13, wid: 0.22, a: 0.85 }
  };
  function ratings(ctx, st, o, k) {
    const r = K.rng("ratings" + st.kind), base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(x => x.n)), g = greens(true);
    ctx.fillStyle = C.paper; heading(ctx, "How spicy was your year?", 330, k);
    // one flowering stem up the middle: a bloom for each rating, alternating sides, its note on the other side of the stem
    const list = st.ratings.slice(0, 5), sx = W / 2, top = 560, step = 205, bot = top + (list.length - 1) * step;
    const q = [sx + 10, bot + 150, sx - 50, (top + bot) / 2, sx, top - 20];
    stem(ctx, q, g.stem, 4);
    for (let t = 0.1; t < 0.95; t += 0.11) { const [x, y, th] = qpt(q, t), sd = Math.round(t * 9) % 2 ? 1 : -1; leaf(ctx, x, y, 40, 13, th + Math.PI / 2 + sd * 0.9, g.leaf, 0.75, r, g.ink); }
    list.forEach((x, i) => {
      const left = i % 2 === 0, cy = top + i * step, t = 1 - (cy - top + 20) / (bot + 170 - top), [nx] = qpt(q, Math.max(0, Math.min(1, t)));
      const spec = RBLOOM[x.name] || RBLOOM["Not Rated"], R = x.n ? 30 + 80 * Math.sqrt(x.n / max) : 0, pct = base ? Math.round(x.n / base * 100) : 0;
      const cx = left ? 318 : W - 318;
      stem(ctx, [nx, cy + 46, (nx + cx) / 2, cy + 40, cx, cy], g.stem, 3);
      if (R) bloom(ctx, cx, cy, R, Object.assign({ dark: true, rot: r() * TAU, cc: x.name === "Explicit" ? "#5c1426" : PIG.butter, cd: x.name === "Explicit" ? "#f3c76a" : "#7a4b1a" }, spec), r);
      else bud(ctx, cx, cy + 12, 36, left ? -0.5 : 0.5, spec.col, true, r);
      const tx = left ? sx + 70 : sx - 70; ctx.textAlign = left ? "left" : "right"; ctx.fillStyle = C.paper;
      ctx.font = semi(42); ctx.fillText(K.RSHORT[x.name] || x.name, tx, cy - 4, 330);
      ctx.fillStyle = C.sun; ctx.font = ital(36); ctx.fillText(`${K.fmt(x.n)} · ${pct}%`, tx, cy + 42, 330); ctx.textAlign = "left";
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) { ctx.fillStyle = C.sun; ctx.font = script(62); ctx.fillText("Categories", M, 1592); ctx.fillStyle = C.paper; ctx.font = semi(40); K.text(ctx, cats, M, 1654, W - 2 * M, 50, 2); }
    return C.ink;
  }

  // the months: a garden in two beds, one flower a month; its height, size and petals follow the count, the count above it
  function months(ctx, st, o, k) {
    const r = K.rng("garden" + st.year), ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    ctx.fillStyle = C.ink; heading(ctx, "Your reading year", 330, k, true);
    ctx.font = ital(42); K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`, M, 428, W - 2 * M, 54, 2);
    const max = Math.max(1, ...ms), slot = (W - 2 * M) / 6, g = greens(false);
    const BEDS = [[1010, 330], [1490, 300]], COLS = [PIG.lav, PIG.ochre, PIG.sky, PIG.apricot, PIG.blush, PIG.plum];
    BEDS.forEach(([gy], bi) => { wash(ctx, W / 2, gy + 12, W / 2 - 40, 26, PIG.sage, 0.07, r, 3);
      ctx.strokeStyle = hexA(PIG.sageD, 0.7); ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath();
      for (let x = M - 30; x < W - M + 30; x += 9 + r() * 8) { const h = 8 + r() * 16, lean = (r() - 0.5) * 10; ctx.moveTo(x, gy + 6); ctx.quadraticCurveTo(x + lean * 0.3, gy - h * 0.5, x + lean, gy - h); }
      ctx.stroke(); });
    ms.forEach((n, i) => {
      const [gy, hmax] = BEDS[Math.floor(i / 6)], cx = M + slot * (i % 6) + slot / 2 + (r() - 0.5) * 10, f = n / max, busy = i === b && n > 0;
      const top = gy - (n ? 110 + (hmax - 110) * f : 66), R = n ? 18 + 40 * Math.sqrt(f) : 0, sway = (r() - 0.5) * 30;
      const q = [cx, gy + 4, cx + sway, (gy + top) / 2, cx + sway * 0.4, top];
      stem(ctx, q, g.stem, 3);
      const [lx, ly, lt] = qpt(q, 0.3); leaf(ctx, lx, ly, 30 + 14 * f, 11 + 4 * f, lt + Math.PI / 2 + (i % 2 ? 0.8 : -0.8), g.leaf, 0.55, r, g.ink);
      if (n > 0 && hmax * f > 120) { const [mx, my, mt] = qpt(q, 0.6); leaf(ctx, mx, my, 26, 9, mt + Math.PI / 2 + (i % 2 ? -0.8 : 0.8), g.leaf, 0.55, r, g.ink); }
      const fx = cx + sway * 0.4;
      if (n) bloom(ctx, fx, top, R, { n: 5 + Math.round(5 * f), col: busy ? PIG.rose : COLS[i % COLS.length], col2: PIG.roseD, ring: busy, notch: 0.12, wid: 0.62 - 0.2 * f, a: busy ? 0.7 : 0.55, rot: r() * TAU }, r);
      else bud(ctx, fx, top + 12, 26, sway * 0.01, PIG.blush, false, r);
      ctx.textAlign = "center";
      ctx.fillStyle = busy ? C.hot : C.ink; ctx.font = semi(busy ? 38 : 32); ctx.fillText(K.fmt(n), fx, top - (n ? R : 26) - 14, slot - 8);
      ctx.fillStyle = C.ink; ctx.font = ital(32); ctx.fillText(K.MONTHS[i], cx, gy + 50);
      ctx.textAlign = "left";
    });
    ctx.fillStyle = C.ink; ctx.globalAlpha = 0.78; ctx.font = reg(27);
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1624, W - 2 * M, 37, 3);
    ctx.globalAlpha = 1;
    return C.paper;
  }

  // tags: a flowing list, each tag as big as its count, pressed florets between them; a lavender bundle in the space left over
  function tags(ctx, st, o, k) {
    const r = K.rng("tags" + st.kind);
    ctx.fillStyle = C.ink; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.font = ital(42); ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 420, W - 2 * M);
    const list = st.tags.slice(0, 14), max = list[0] ? list[0].n : 1, cols = [C.ink, C.hot, C.violet], fl = [PIG.rose, PIG.lav, PIG.ochre, PIG.sky];
    let x = M, y = 560, last = y, prev = null;
    list.forEach((t, i) => {
      const size = Math.round(40 + 42 * Math.sqrt(t.n / max)); ctx.font = i < 3 ? semi(size) : ital(size);
      let label = t.name.length > 34 ? t.name.slice(0, 33) + "…" : t.name;
      while (ctx.measureText(label).width > W - 2 * M && label.length > 4) label = label.slice(0, -2) + "…";
      const w = ctx.measureText(label).width;
      if (x + w > W - M && x > M) { x = M; y += Math.round(size * 1.12) + 26; }
      if (y > 1600) return;
      if (prev) floret(ctx, prev[0], prev[1], 9, fl[i % 4], false, r);
      ctx.fillStyle = cols[i % 3]; ctx.fillText(label, x, y); last = y;
      x += w; prev = x + 26 < W - M ? [x + 24, y - size * 0.32] : null; x += 48;
    });
    if (last < 1290) { // a tied bundle of lavender, bottom right
      const bx = W - 250, byy = 1690, len = Math.min(440, 1690 - last - 120);
      posy(ctx, bx, byy, -1.95, len, ["lavender", "lavender", "leafy", "lavender", "lavender", "fern", "lavender"], r, { spread: 0.32 });
      ribbon(ctx, bx + Math.cos(-1.95) * len * 0.16, byy + Math.sin(-1.95) * len * 0.16, r);
    }
    return C.lilac;
  }
  function ribbon(ctx, x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.3); ctx.lineJoin = "round";
    const col = PIG.rose;
    const loop = s => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 40, -46, s * 92, -26, s * 70, 6); ctx.bezierCurveTo(s * 58, 22, s * 26, 12, 0, 0); ctx.closePath(); };
    const tail = s => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 24, 50, s * 18, 104); ctx.lineTo(s * 34, 96); ctx.quadraticCurveTo(s * 38, 48, s * 8, 0); ctx.closePath(); };
    for (const s of [-1, 1]) { loop(s); ctx.fillStyle = hexA(col, 0.6); ctx.fill(); ctx.strokeStyle = hexA(INK, 0.55); ctx.lineWidth = 1.5; ctx.stroke(); tail(s); ctx.fillStyle = hexA(col, 0.5); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 10, 0, 0, TAU); ctx.fillStyle = hexA(PIG.roseD, 0.8); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // the reader type: script lead-in, the name in big italics, the line on a taped specimen label, a posy in the corner
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), r = K.rng("type" + st.kind);
    posy(ctx, W - 50, 500, -2.15, 330, ["fern", "rose", "lavender", "cosmos", "leafy", "bud"], r, { spread: 0.38 });
    ctx.fillStyle = C.hot; ctx.font = script(92); ctx.fillText(st.kind === "writer" ? "your writer type" : "your reader type", M - 4, 360, 640);
    ctx.fillStyle = C.ink; ctx.font = ital(58); ctx.fillText("The", M, 490);
    let size = 140; ctx.font = ital(size);
    const tooWide = () => name.split(" ").some(w => ctx.measureText(w).width > W - 2 * M);
    while ((K.lines(ctx, name, W - 2 * M, 9).length > 3 || tooWide()) && size > 70) { size -= 6; ctx.font = ital(size); }
    let y = K.text(ctx, name, M, 490 + Math.round(size * 0.98), W - 2 * M, Math.round(size * 1.0), 3);
    ctx.font = ital(44); const ls = K.lines(ctx, t.line, W - 2 * M - 120, 4), lh = 210 + ls.length * 58;
    const ly = y + 10;
    F.STYLES.flowers.panel(ctx, M, ly, W - 2 * M, lh, C.paper, 0, true);
    ctx.fillStyle = C.ink; ctx.font = ital(44); ls.forEach((l, i) => ctx.fillText(l, M + 60, ly + 112 + i * 58));
    y = ly + lh;
    if (t.traits.length) { ctx.fillStyle = C.hot; ctx.font = script(64); ctx.fillText("with a side of", M, y + 96); ctx.fillStyle = C.ink; ctx.font = semi(40); y = K.text(ctx, t.traits.join(" · "), M, y + 160, W - 2 * M, 52, 2); }
    const room = 1720 - y;
    if (room > 240) posy(ctx, W - M - 20, 1716, -2.3, Math.min(460, room * 1.05), ["fern", "lavender", "cosmos", "rose", "leafy", "daisy", "bud"], r, { spread: 0.42 });
    return C.coral;
  }

  function reread(ctx, st, o, k) {
    const bg = K.CARDS.reread(ctx, st, o, k), w = st.reread, r = K.rng("reread");
    K.font(ctx, 64, 600, K.S, true); const tl = Math.min(4, K.lines(ctx, w.t, W - 2 * M - 100, 4).length), boxBottom = 560 + 360 + tl * 76;
    const room = 1470 - boxBottom;
    if (room > 200) posy(ctx, W - M + 10, 1480, -2.25, Math.min(440, room * 1.1), ["fern", "rose", "lavender", "cosmos", "leafy", "daisy"], r, { dark: dark(bg), spread: 0.45 });
    return bg;
  }

  // a posy tucked into the bottom right when a card leaves room under its content
  function tuck(ctx, top, d, seed) {
    const room = 1600 - top;
    if (room > 200) posy(ctx, W - M + 10, 1610, -2.25, Math.min(440, room * 1.1), ["fern", "rose", "lavender", "cosmos", "leafy", "daisy"], K.rng(seed), { dark: d, spread: 0.45 });
  }
  function workEnd(ctx, w) { // where the original's work card text ends (wtop, wloved)
    ctx.save(); K.font(ctx, 60, 600, K.S, true); const tl = Math.min(3, K.lines(ctx, w.t, W - 2 * M - 100, 3).length); ctx.restore();
    return 520 + 150 + tl * 72 + 56 - 40 + 430 + 60;
  }
  // readers: a pressed specimen beside each total
  function wreach(ctx, st, o, k) {
    ctx.fillStyle = C.ink; const hy = heading(ctx, "Your readers showed up", 330, k);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    const y0 = Math.max(hy + 30, 540), end = st.userSubs ? 1470 : 1570, rh = Math.min(200, (end - y0) / rows.length), kinds = ["rose", "daisy", "lavender", "fern", "rose"];
    rows.forEach(([n, label], i) => {
      const cy = y0 + i * rh + rh / 2, tx = M + 160;
      specimen(ctx, kinds[i], M + 56, cy, Math.min(0.85, rh / 200), false, K.rng("wr" + i));
      ctx.fillStyle = C.ink; fitFont(ctx, K.fmt(n), 470, 96, 48, semi); ctx.fillText(K.fmt(n), tx, cy + 32);
      const nw = Math.min(ctx.measureText(K.fmt(n)).width, 470); ctx.font = ital(44); ctx.fillText(label, tx + nw + 24, cy + 30, Math.max(120, W - M - (tx + nw + 24)));
    });
    if (st.userSubs) { ctx.fillStyle = C.hot; ctx.font = ital(46); K.text(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, end + 60, W - 2 * M, 56, 2); }
    ctx.fillStyle = C.ink; ctx.globalAlpha = 0.78; ctx.font = reg(28);
    K.text(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, M, 1650, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.sun;
  }
  function wtop(ctx, st, o, k) { const bg = K.CARDS.wtop(ctx, st, o, k); tuck(ctx, workEnd(ctx, st.topHits), dark(bg), "wtop"); return bg; }
  function wloved(ctx, st, o, k) { const bg = K.CARDS.wloved(ctx, st, o, k); tuck(ctx, workEnd(ctx, st.loved), dark(bg), "wloved"); return bg; }

  // the summary: the original's specimen sheet, but a long username shrinks to fit instead of being cut
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer";
    ctx.fillStyle = C.ink; ctx.font = ital(47);
    ctx.fillText(writer ? (st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`), M, 270);
    K.sticker(ctx, M, 320, W - 2 * M, 1300, C.paper, 10);
    let y = 420; const L = M + 40, R = W - M - 40, kw = 300;
    const row = (key, v, color) => { if (!v) return; ctx.fillStyle = C.ink; ctx.font = semi(29); ctx.fillText(key, L, y); ctx.fillStyle = color || C.violet; ctx.font = reg(33); const ny = K.text(ctx, v, L + kw, y, R - L - kw, 46, 3); y = Math.max(ny, y + 46) + 26; };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "", C.ink);
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(x => x.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(x => x.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(x => x.name).join(", "));
    y += 10; ctx.fillStyle = C.ink; ctx.fillRect(L, y - 20, R - L, 3); y += 50;
    const name = `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`; let sz = 60; ctx.font = semi(sz);
    while ((K.lines(ctx, name, R - L, 9).length > 2 || name.split(" ").some(w => ctx.measureText(w).width > R - L)) && sz > 26) { sz -= 2; ctx.font = semi(sz); }
    y = K.text(ctx, name, L, y, R - L, Math.round(sz * 1.1), 2);
    ctx.font = ital(37); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L, y + 10, R - L); y += 90;
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([key, v], i) => { const x = L + (i % 2) * ((R - L) / 2), yy = y + Math.floor(i / 2) * 110; ctx.fillStyle = C.ink; ctx.font = semi(27); ctx.fillText(key + ":", x, yy); fitFont(ctx, v, (R - L) / 2 - 20, 50, 30, semi); ctx.fillText(v, x, yy + 58); });
    return C.lilac;
  }

  F.addStyle("flowers", {
    label: "Pressed Flowers",
    // No safe(): the site's Literata and Bricolage are Latin subsets without Vietnamese, so a line with letters they lack
    // (Vietnamese, Chinese) is drawn whole in the system font, as in the other styles, rather than mixing fonts glyph by glyph
    files: [["Allura", "Allura-Regular.ttf"]],
    // ink and violet are the dark mounts (forest green, plum); the light slots are papers: cream, straw, blush, sage, lavender
    c: { ink: "#1f3a2e", violet: "#4a2442", paper: "#fbf6ec", sun: "#f2e3bf", coral: "#f6dfd8", mint: "#e0ead9", lilac: "#e8e2f1", hot: "#a3405a" },
    font(size, weight, role, italic) {
      if (role === "serif") return ital(Math.round(size * 1.02));
      if (weight >= 800) return size >= 100 ? ital(Math.round(size * 1.0)) : semi(Math.round(size * 0.92));
      if (weight >= 600) return semi(Math.round(size * 0.9));
      return reg(Math.round(size * 0.92));
    },
    heading,
    frame(ctx, k) {
      const d = dark(k.bg), r = K.rng("frame:" + k.id + k.st.kind);
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      if (d) {
        const gr = ctx.createRadialGradient(W / 2, H * 0.45, 120, W / 2, H * 0.45, 1150); gr.addColorStop(0, "rgba(255,255,255,0.06)"); gr.addColorStop(1, "rgba(0,0,0,0.22)"); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        grain(ctx, 0, 0, W, H, 0.35, true);
      } else {
        grain(ctx, 0, 0, W, H, 0.9);
        const cols = [PIG.blush, PIG.sage, PIG.lav];
        for (let i = 0; i < 3; i++) { const left = (i + (r() < 0.5 ? 0 : 1)) % 2 === 0; wash(ctx, left ? 30 + r() * 120 : W - 30 - r() * 120, 260 + r() * 1300, 170 + r() * 120, 150 + r() * 160, cols[(i + Math.floor(r() * 3)) % 3], 0.035, r, 3); }
      }
      // pressed things in the bottom corners and loose petals in the side margins (content never goes there)
      const SETS = [["fern", "leafy", "rose", "forget"], ["lavender", "lavender", "daisy", "leafy"], ["leafy", "cosmos", "bud", "fern"], ["fern", "daisy", "lavender", "forget"]];
      const si = Math.floor(r() * SETS.length);
      posy(ctx, 26, H - 6, -1.02, 175, SETS[si], r, { dark: d, spread: 0.36 });
      posy(ctx, W - 26, H - 6, -2.12, 160, SETS[(si + 2) % SETS.length], r, { dark: d, spread: 0.36 });
      petals(ctx, W - 70, 300, 56, 1300, 4, [PIG.rose, PIG.ochre, PIG.lav], d, r);
      posy(ctx, W - 14, 8, 1.95, 130, SETS[(si + 1) % SETS.length], r, { dark: d, spread: 0.3 });
      progress(ctx, k, d);
      headline(ctx, k);
      footer(ctx, k, d, r);
    },
    over(ctx, k) { grain(ctx, 0, 0, W, H, dark(k.bg) ? 0.12 : 0.22, dark(k.bg)); },
    // four petals in the four pigments
    mark(ctx, x, y, s) { const r = K.rng("mark"); [PIG.rose, PIG.lav, PIG.ochre, PIG.sage].forEach((c, i) => { ctx.save(); ctx.translate(x + s + 4, y + s + 4); ctx.rotate(i * Math.PI / 2 + 0.4); petal(ctx, s * 1.05, s * 0.55, 0.12, 0); ctx.fillStyle = hexA(c, 0.8); ctx.fill(); ctx.strokeStyle = hexA(INK, 0.6); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }); },
    // a specimen label; a sticker is taped down at both top corners
    panel(ctx, x, y, w, h, fill, rr, shadow) {
      const r = K.rng("panel" + x + y + w + h);
      // a sticker has a pressed sprig tucked behind its corner and one strip of tape across the top
      if (shadow) posy(ctx, x + w - 70, y + h - 60, 0.75, 150, ["leafy", "fern", "bud"], r, { spread: 0.35 });
      sheet(ctx, x, y, w, h, fill === C.sun || fill === C.paper || fill === C.coral ? (fill === C.sun ? "#f6ead0" : "#fffdf8") : fill, true);
      if (shadow) tape(ctx, x + w / 2 + (r() - 0.5) * 60, y + 2, 200, 48, (r() - 0.5) * 0.08, Math.floor(r() * 6), r);
    },
    rank,
    cards: { cover, numbers, wwords, ratings, months, tags, type, reread, wreach, wtop, wloved, summary, wsummary: summary }
  });
  F.STYLES.flowers.cards.wcover = cover;
})();
