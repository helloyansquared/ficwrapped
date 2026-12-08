/* Fantasy Map: every card is a hand-drawn sea chart of the reading year. A mid-tone sea engraved with wave marks and
   faint rhumb lines; parchment islands with shaded coasts and waterlines; hatched mountains and tree clusters; a compass
   rose, scroll cartouches for titles, label plates, a dotted voyage route, a ship and a friendly sea serpent.
   Fandoms are islands sized by their counts (coastlines seeded from the names, so the same data always draws the same
   world), ships are two islands joined by a ferry, the year is a voyage through twelve ports, ratings are five realms
   with their shields. Lettering in IM Fell English; every number in Fraunces (Fell's old-style 1 and 0 read as I and o);
   small notes in Literata. Generic map conventions only: no real map, place, atlas or publisher. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, C } = K;
  const root = typeof self !== "undefined" ? self : window;
  const FELL = "'IM Fell English', Literata, 'Bricolage Grotesque', serif";
  const NUM = "Fraunces, Literata, 'Bricolage Grotesque', serif";
  const LIT = "Literata, 'Bricolage Grotesque', serif";
  const INK = "#33251a", INK2 = "#5e4833", RED = "#a3361e", CREAM = "#fbf2dc", BLUE = "#2c5a64";
  const PARCH = "#f2e3bf", PARCH_L = "#f9efd6", PARCH_D = "#dcc391";
  const LEAF = "#93b07f", LEAF_D = "#5d7c50", HULL = "#7b5234", SERP = "#7fa58a", SERP_L = "#d3e2b6", SAND = "#d1a85c";
  const TAU = Math.PI * 2, SAFE = [46, 214, W - 46, 1786];
  // the sea: mid-tone (40-46% grey in grayscale), one tone per card so the deck shifts as it is swiped
  const TONE = { teal: "#4f8189", green: "#4d8377", slate: "#587a94", deep: "#466f7f" };
  const SEA = { cover: "teal", numbers: "deep", fandoms: "green", ships: "slate", characters: "teal", tags: "green", ratings: "deep", reread: "slate",
    longhaul: "teal", months: "green", type: "slate", summary: "deep", wcover: "teal", wwords: "deep", wreach: "green", wtop: "slate", wloved: "teal",
    wfandoms: "green", wships: "slate", wchars: "teal", wsummary: "deep" };
  const seaOf = id => TONE[SEA[id]] || TONE.teal;
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  // ── type ──
  const fell = (ctx, z, it) => { ctx.font = `${it ? "italic " : ""}400 ${Math.round(z)}px ${FELL}`; };
  const num = (ctx, z, wt) => { ctx.font = `${wt || 700} ${Math.round(z)}px ${NUM}`; };
  const lit = (ctx, z, wt, it) => { ctx.font = `${it ? "italic " : ""}${wt || 400} ${Math.round(z)}px ${LIT}`; };
  // cream lettering straight on the sea, with a dark halo so it stays readable on every sea tone
  function seaText(ctx, s, x, y, z, it) {
    fell(ctx, z, it); ctx.save(); ctx.shadowColor = "rgba(6,26,32,0.95)"; ctx.shadowBlur = 12; ctx.fillStyle = CREAM; ctx.textAlign = "center";
    ctx.fillText(s, x, y); ctx.fillText(s, x, y); ctx.shadowBlur = 0; ctx.fillText(s, x, y); ctx.restore();
  }
  function say(ctx, s, x, y, col, align, maxW) { ctx.fillStyle = col || INK; ctx.textAlign = align || "left"; if (maxW) ctx.fillText(s, x, y, maxW); else ctx.fillText(s, x, y); ctx.textAlign = "left"; }
  // the biggest size (z down to min) at which s wraps into max lines of maxW with no word cut
  function fitLines(ctx, s, maxW, max, z, min, set) {
    s = String(s); let size = z;
    for (;;) {
      set(size);
      if ((K.lines(ctx, s, maxW, 99).length <= max && s.split(/\s+/).every(w => ctx.measureText(w).width <= maxW)) || size <= min) break;
      size -= size > 80 ? 4 : 2;
    }
    set(size); return { z: size, ls: K.lines(ctx, s, maxW, max) };
  }
  function fit1(ctx, s, maxW, z, min, set) { let size = z; set(size); while (ctx.measureText(s).width > maxW && size > min) { size -= size > 80 ? 4 : 1; set(size); } return size; }
  // letter-spaced fixed text (never user data), one character at a time
  function spaced(ctx, s, x, y, gap, align, col) {
    const cs = [...s], ws = cs.map(c => ctx.measureText(c).width), w = ws.reduce((a, b) => a + b, 0) + gap * (cs.length - 1);
    let cx = align === "center" ? x - w / 2 : align === "right" ? x - w : x; ctx.fillStyle = col || INK; ctx.textAlign = "left";
    cs.forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + gap; }); return w;
  }
  // Fell's figures are old-style (1 reads as I, 0 as o), so a number inside Fell text is set in Fraunces
  function numRuns(s) {
    s = String(s); const out = [], re = /\d(?:[\d,.]*\d)?/g; let m, last = 0;
    while ((m = re.exec(s))) { if (m.index > last) out.push([s.slice(last, m.index), 0]); out.push([m[0], 1]); last = m.index + m[0].length; }
    if (last < s.length) out.push([s.slice(last), 0]); return out;
  }
  const runFont = (ctx, z, d, it) => d ? num(ctx, z * 0.84, 600) : fell(ctx, z, it);
  function mixW(ctx, s, z, it) { let w = 0; for (const [t, d] of numRuns(s)) { runFont(ctx, z, d, it); w += ctx.measureText(t).width; } return w; }
  function mixDraw(ctx, s, x, y, z, it, col, align) {
    const w = mixW(ctx, s, z, it); let cx = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    ctx.fillStyle = col || INK; ctx.textAlign = "left";
    for (const [t, d] of numRuns(s)) { runFont(ctx, z, d, it); ctx.fillText(t, cx, y); cx += ctx.measureText(t).width; }
    return w;
  }
  // wrap into at most max lines of maxW; the last line ends in … when there is more
  function mixLines(ctx, s, maxW, max, z, it) {
    const out = []; let cur = "";
    for (const wd of String(s).split(/\s+/).filter(Boolean)) { const t = cur ? cur + " " + wd : wd; if (!cur || mixW(ctx, t, z, it) <= maxW) cur = t; else { out.push(cur); cur = wd; } }
    if (cur) out.push(cur);
    for (let i = 0; i < out.length; i++) while (mixW(ctx, out[i], z, it) > maxW && out[i].length > 1) out[i] = out[i].slice(0, -1);
    if (out.length > max) { out.length = max; let l = out[max - 1]; while (mixW(ctx, l + "…", z, it) > maxW && l.length) l = l.slice(0, -1); out[max - 1] = l.replace(/[\s,.;:]+$/, "") + "…"; }
    return out;
  }
  function mixFit(ctx, s, maxW, max, z, min, it) {
    let size = z;
    for (;;) {
      if ((mixLines(ctx, s, maxW, 99, size, it).length <= max && String(s).split(/\s+/).every(w => mixW(ctx, w, size, it) <= maxW)) || size <= min) break;
      size -= size > 80 ? 4 : 2;
    }
    return { z: size, ls: mixLines(ctx, s, maxW, max, size, it) };
  }
  const shortF = f => root.FW ? root.FW.shortFandom(f) : f;
  const unitOf = (n, one, many) => n === 1 ? one : (many || one + "s");
  const yearWord = st => st.year === "all" ? "so far" : "this year";

  // ── parchment: one small speckle tile, made once ──
  let TILE = null;
  function tile() {
    if (TILE) return TILE;
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = K.rng("parchment");
    for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(110,78,36,${0.05 + r() * 0.1})`; g.beginPath(); g.arc(r() * 128, r() * 128, 0.5 + r() * 1.2, 0, TAU); g.fill(); }
    g.lineCap = "round";
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(120,88,46,${0.05 + r() * 0.08})`; g.lineWidth = 0.6 + r(); const x = r() * 128, y = r() * 128, a = r() * Math.PI, l = 4 + r() * 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return (TILE = c);
  }
  function grain(ctx, x, y, w, h, a) { const p = ctx.createPattern(tile(), "repeat"); if (!p) return; ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = p; ctx.fillRect(x, y, w, h); ctx.restore(); }
  function stains(ctx, x, y, w, h, r, n) {
    for (let i = 0; i < n; i++) {
      const cx = x + r() * w, cy = y + r() * h, rad = 30 + r() * Math.min(w, h) * 0.45, g = ctx.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad);
      g.addColorStop(0, "rgba(168,118,48,0.11)"); g.addColorStop(1, "rgba(168,118,48,0)"); ctx.fillStyle = g; ctx.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
    }
  }

  // ── land ──
  // a coastline round a rounded rectangle (the room kept for text): the shore runs `margin` outside it, wobbling by seeded
  // harmonics with a few capes and bays, and never past the card's safe area. The same seed always gives the same coast.
  // A zero-size rectangle gives a round isle. base keeps each point's foot and normal, so waterlines can follow the shore.
  function coast(x0, y0, x1, y1, margin, seed, o) {
    o = o || {};
    const r = K.rng("coast:" + seed), w = Math.max(0, x1 - x0), h = Math.max(0, y1 - y0), rr = Math.min(o.rr == null ? 60 : o.rr, w / 2, h / 2);
    const sx = w - 2 * rr, sy = h - 2 * rr, ca = Math.PI / 2 * (rr + margin), seg = [sx, ca, sy, ca, sx, ca, sy, ca], P = seg.reduce((a, b) => a + b, 0);
    const amp = o.amp == null ? margin * 0.5 : o.amp, harm = [], capes = [], bd = o.bound || SAFE;
    for (let q = 2; q <= 14; q++) harm.push([q, amp * (0.4 + r() * 0.8) / Math.pow(q, 0.8), r() * TAU]);
    for (let i = 0, nc = o.capes == null ? 3 : o.capes; i < nc; i++) capes.push([r(), (r() < 0.65 ? 1 : -0.55) * margin * (o.cape || 1) * (0.45 + r() * 0.55), 0.02 + r() * 0.04]);
    const n = Math.max(56, Math.min(620, Math.round(P / (o.step || 7)))), pts = [], base = [];
    for (let i = 0; i < n; i++) {
      const u = i / n; let t = u * P, s = 0;
      while (s < 7 && t > seg[s]) { t -= seg[s]; s++; }
      const f = seg[s] ? t / seg[s] : 0; let px, py, nx, ny, a;
      switch (s) {
        case 0: px = x0 + rr + f * sx; py = y0; nx = 0; ny = -1; break;
        case 1: a = -Math.PI / 2 + f * Math.PI / 2; nx = Math.cos(a); ny = Math.sin(a); px = x1 - rr + rr * nx; py = y0 + rr + rr * ny; break;
        case 2: px = x1; py = y0 + rr + f * sy; nx = 1; ny = 0; break;
        case 3: a = f * Math.PI / 2; nx = Math.cos(a); ny = Math.sin(a); px = x1 - rr + rr * nx; py = y1 - rr + rr * ny; break;
        case 4: px = x1 - rr - f * sx; py = y1; nx = 0; ny = 1; break;
        case 5: a = Math.PI / 2 + f * Math.PI / 2; nx = Math.cos(a); ny = Math.sin(a); px = x0 + rr + rr * nx; py = y1 - rr + rr * ny; break;
        case 6: px = x0; py = y1 - rr - f * sy; nx = -1; ny = 0; break;
        default: a = Math.PI + f * Math.PI / 2; nx = Math.cos(a); ny = Math.sin(a); px = x0 + rr + rr * nx; py = y0 + rr + rr * ny;
      }
      let d = margin;
      for (const [q, am, ph] of harm) d += am * Math.sin(TAU * q * u + ph);
      for (const [c0, am, wd] of capes) { let du = Math.abs(u - c0); du = Math.min(du, 1 - du); d += am * Math.exp(-du * du / (2 * wd * wd)); }
      d = Math.max(margin * (o.min == null ? 0.45 : o.min), d);
      if (nx > 1e-6) d = Math.min(d, (bd[2] - px) / nx); if (nx < -1e-6) d = Math.min(d, (bd[0] - px) / nx);
      if (ny > 1e-6) d = Math.min(d, (bd[3] - py) / ny); if (ny < -1e-6) d = Math.min(d, (bd[1] - py) / ny);
      base.push([px, py, nx, ny, d]);
      const dj = d + (r() - 0.5) * (o.jit == null ? 2.4 : o.jit); pts.push([px + nx * dj, py + ny * dj]);
    }
    return { pts, base, x0, y0, x1, y1, seed };
  }
  const ring = (isl, off) => isl.base.map(([px, py, nx, ny, d]) => [px + nx * (d + off), py + ny * (d + off)]);
  function trace(ctx, P) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); }
  function inside(P, x, y) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }
    return c;
  }
  function bbox(P) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return { x0: a, y0: b, x1: c, y1: d }; }
  // the water round a group of isles: a pale shallows band and three engraved waterlines following each shore,
  // drawn for every isle before any land so neighbouring waters merge
  function water(ctx, list, tone) {
    const line = K.mix(tone, "#12303a", 0.4), band = K.mix(tone, "#eef3e3", 0.15);
    ctx.save(); ctx.beginPath(); ctx.rect(30, 30, W - 60, H - 60); ctx.clip(); ctx.lineJoin = "round";
    list.forEach(isl => { trace(ctx, ring(isl, 26 * (isl.sc || 1))); ctx.fillStyle = band; ctx.fill(); });
    ctx.strokeStyle = line;
    [[44, 1.3], [26, 1.7], [13, 2.1]].forEach(([off, lw]) => { ctx.lineWidth = lw; list.forEach(isl => { trace(ctx, ring(isl, off * (isl.sc || 1))); ctx.stroke(); }); });
    ctx.restore();
  }
  // the land: parchment, a pale wash along the shore, a darker line just inside it, the coast inked
  function land(ctx, isl, o) {
    o = o || {}; const b = bbox(isl.pts), r = K.rng("land:" + isl.seed);
    ctx.save(); trace(ctx, isl.pts); ctx.fillStyle = o.fill || PARCH; ctx.fill(); ctx.clip();
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, R = Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, "rgba(255,251,238,0.42)"); g.addColorStop(1, "rgba(150,108,48,0.1)");
    ctx.fillStyle = g; ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    grain(ctx, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 0.9);
    if (R > 120) stains(ctx, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, r, 2);
    ctx.lineJoin = "round";
    trace(ctx, isl.pts); ctx.strokeStyle = o.wash || "rgba(150,168,104,0.34)"; ctx.lineWidth = (isl.sc || 1) < 1 ? 10 : 34; ctx.stroke();
    trace(ctx, isl.pts); ctx.strokeStyle = "rgba(96,70,36,0.24)"; ctx.lineWidth = (isl.sc || 1) < 1 ? 5 : 11; ctx.stroke();
    ctx.restore();
    if (o.outline === false) return;
    trace(ctx, isl.pts); ctx.strokeStyle = INK; ctx.lineWidth = (isl.sc || 1) < 1 ? 2.2 : 3; ctx.lineJoin = "round"; ctx.stroke();
  }
  function isles(ctx, list, tone, o) { list = list.filter(Boolean); water(ctx, list, tone); if (o && o.between) o.between(); list.forEach(isl => land(ctx, isl, isl.o)); }

  // ── map symbols ──
  function mountain(ctx, x, y, s) {
    const px = x + s * 0.06, py = y - s, lx = x - s * 0.62, rx = x + s * 0.62;
    const shape = () => { ctx.beginPath(); ctx.moveTo(lx, y); ctx.quadraticCurveTo(x - s * 0.26, y - s * 0.55, px, py); ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.52, rx, y); };
    shape(); ctx.closePath(); ctx.fillStyle = PARCH_L; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = INK2; ctx.lineWidth = Math.max(1, s * 0.035); ctx.beginPath();
    for (let i = 1; i <= 6; i++) { const t = i / 7, sx = px + (rx - px) * t, sy = py + (y - py) * t * t * 0.9; ctx.moveTo(sx, sy); ctx.lineTo(sx - s * 0.1, y + 2); }
    ctx.stroke(); ctx.restore();
    shape(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.05); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke();
  }
  function tree(ctx, x, y, s, pine) {
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.3, s * 0.065); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.38); ctx.stroke();
    ctx.beginPath();
    if (pine) { ctx.moveTo(x, y - s * 1.08); ctx.lineTo(x + s * 0.3, y - s * 0.3); ctx.lineTo(x - s * 0.3, y - s * 0.3); ctx.closePath(); }
    else ctx.arc(x, y - s * 0.64, s * 0.31, 0, TAU);
    ctx.fillStyle = LEAF; ctx.fill(); ctx.stroke();
    ctx.beginPath(); if (pine) { ctx.moveTo(x + s * 0.04, y - s * 0.9); ctx.lineTo(x + s * 0.2, y - s * 0.38); } else ctx.arc(x + s * 0.05, y - s * 0.64, s * 0.2, -1.1, 1.3);
    ctx.strokeStyle = LEAF_D; ctx.lineWidth = Math.max(1.2, s * 0.06); ctx.stroke();
  }
  // mountains and trees on an isle, kept off the rectangles in o.keep (where text goes)
  function decorate(ctx, isl, o) {
    o = o || {};
    const r = K.rng("deco:" + isl.seed), b = bbox(isl.pts), step = o.step || 46, keep = o.keep || [], items = [], ph = [r() * 9, r() * 9];
    const clear = (x, y, s) => inside(isl.pts, x - s * 0.75, y + 2) && inside(isl.pts, x + s * 0.75, y + 2) && inside(isl.pts, x, y - s * 1.15) && inside(isl.pts, x, y + s * 0.3) &&
      !keep.some(q => x + s * 0.7 > q[0] && x - s * 0.7 < q[2] && y + s * 0.3 > q[1] && y - s * 1.15 < q[3]);
    for (let y = b.y0 + step * 0.7; y < b.y1; y += step * 0.78) for (let x = b.x0 + step * 0.5; x < b.x1; x += step) {
      const px = x + (r() - 0.5) * step * 0.8, py = y + (r() - 0.5) * step * 0.5, field = Math.sin(px / 150 + ph[0]) + 0.8 * Math.sin(py / 120 + ph[1]);
      const kind = o.kind || (field > 0.3 ? "m" : field < -0.25 ? "t" : r() < 0.45 ? "t" : null);
      if (!kind || r() < (o.skip == null ? 0.25 : o.skip)) continue;
      const s = kind === "m" ? (o.ms || 46) * (0.75 + r() * 0.5) : (o.ts || 30) * (0.8 + r() * 0.4);
      if (clear(px, py, s)) items.push([py, px, kind, s, r() < 0.4]);
    }
    items.sort((a, c) => a[0] - c[0]).forEach(([y, x, kind, s, pine]) => kind === "m" ? mountain(ctx, x, y, s) : tree(ctx, x, y, s, pine));
    return items.length;
  }
  function compass(ctx, x, y, R, o) {
    o = o || {};
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = "rgba(249,239,214,0.92)"; ctx.fill(); ctx.lineWidth = Math.max(2, R * 0.025); ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.86, 0, TAU); ctx.lineWidth = Math.max(1, R * 0.012); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, l = i % 8 === 0 ? 0.14 : i % 2 === 0 ? 0.09 : 0.05; ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R); ctx.lineTo(Math.cos(a) * R * (1 - l), Math.sin(a) * R * (1 - l)); } ctx.stroke();
    const point = (a, len, wid, dark) => {
      const c = Math.cos(a), s = Math.sin(a), px = -s * wid, py = c * wid, tx = c * len, ty = s * len;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(tx, ty); ctx.lineTo(px, py); ctx.closePath(); ctx.fillStyle = dark; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(tx, ty); ctx.lineTo(-px, -py); ctx.closePath(); ctx.fillStyle = CREAM; ctx.fill();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty); ctx.lineTo(-px, -py); ctx.moveTo(0, 0); ctx.lineTo(tx, ty); ctx.lineWidth = Math.max(1, R * 0.013); ctx.strokeStyle = INK; ctx.stroke();
    };
    for (let i = 0; i < 8; i++) point((i + 0.5) / 8 * TAU - Math.PI / 2, R * 0.5, R * 0.07, INK2);
    for (let i = 0; i < 4; i++) point((i + 0.5) / 4 * TAU - Math.PI / 2, R * 0.7, R * 0.11, RED);
    for (let i = 0; i < 4; i++) point(i / 4 * TAU - Math.PI / 2, R * 0.98, R * 0.14, INK);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.07, 0, TAU); ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, R * 0.015); ctx.stroke();
    if (o.n !== false) seaText(ctx, "N", 0, -R * 1.07, Math.max(30, R * 0.34));
    ctx.restore();
  }
  function ship(ctx, x, y, s, flip) {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(250,242,220,0.75)"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-66, 4); ctx.quadraticCurveTo(-96, 9, -128, 4); ctx.moveTo(-60, 11); ctx.quadraticCurveTo(-86, 18, -112, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-64, -24); ctx.lineTo(60, -24); ctx.quadraticCurveTo(52, 2, 32, 7); ctx.lineTo(-44, 7); ctx.quadraticCurveTo(-60, -2, -64, -24); ctx.closePath();
    ctx.fillStyle = HULL; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, -14); ctx.lineTo(56, -14); ctx.strokeStyle = "rgba(250,240,215,0.65)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, -24); ctx.lineTo(-4, -132); ctx.moveTo(-40, -24); ctx.lineTo(-40, -96); ctx.moveTo(56, -22); ctx.lineTo(90, -38); ctx.stroke();
    const sail = (mx, top, bot, half) => { ctx.beginPath(); ctx.moveTo(mx - half, top); ctx.lineTo(mx + half, top); ctx.quadraticCurveTo(mx + half + 11, (top + bot) / 2, mx + half, bot); ctx.lineTo(mx - half, bot); ctx.quadraticCurveTo(mx - half + 9, (top + bot) / 2, mx - half, top); ctx.closePath(); ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(); };
    sail(-40, -90, -36, 19); sail(-4, -122, -80, 26); sail(-4, -74, -32, 32);
    ctx.beginPath(); ctx.moveTo(-4, -132); ctx.lineTo(24, -125); ctx.lineTo(-4, -117); ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }
  // a friendly sea serpent: two humps out of the water, a neck and a round-eyed head, a tail fin
  function serpent(ctx, x, y, s, flip) {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const hump = (cx, w, h, t) => {
      ctx.beginPath(); ctx.ellipse(cx, 0, w / 2, h, 0, Math.PI, TAU); ctx.ellipse(cx, 0, w / 2 - t, h - t, 0, TAU, Math.PI, true); ctx.closePath();
      ctx.fillStyle = SERP; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); for (let i = 1; i < 5; i++) { const a = Math.PI + i / 5 * Math.PI; ctx.moveTo(cx + Math.cos(a) * (w / 2 - t), Math.sin(a) * (h - t)); ctx.lineTo(cx + Math.cos(a) * (w / 2 - t * 0.45), Math.sin(a) * (h - t * 0.45)); }
      ctx.strokeStyle = INK2; ctx.lineWidth = 1.6; ctx.stroke();
    };
    ctx.beginPath(); ctx.moveTo(-150, 0); ctx.quadraticCurveTo(-160, -34, -186, -44); ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.stroke(); ctx.strokeStyle = SERP; ctx.lineWidth = 11; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-182, -42); ctx.lineTo(-214, -66); ctx.lineTo(-204, -34); ctx.closePath(); ctx.fillStyle = SERP_L; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    hump(-112, 74, 54, 21); hump(-30, 84, 68, 23);
    ctx.beginPath(); ctx.moveTo(40, 4); ctx.bezierCurveTo(38, -50, 58, -92, 96, -102); ctx.strokeStyle = INK; ctx.lineWidth = 31; ctx.stroke(); ctx.strokeStyle = SERP; ctx.lineWidth = 25; ctx.stroke();
    ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    [[44, -40], [50, -66], [64, -88]].forEach(([fx, fy]) => { ctx.beginPath(); ctx.moveTo(fx - 12, fy + 6); ctx.lineTo(fx - 26, fy - 8); ctx.lineTo(fx - 6, fy - 8); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    ctx.beginPath(); ctx.ellipse(110, -104, 36, 23, -0.12, 0, TAU); ctx.fillStyle = SERP; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(108, -112, 8.5, 0, TAU); ctx.fillStyle = CREAM; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(110, -111, 4, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.arc(132, -108, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(118, -94); ctx.quadraticCurveTo(130, -88, 141, -97); ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = "rgba(250,242,220,0.8)"; ctx.lineWidth = 2.4; ctx.beginPath();
    [[-150, 22], [-112, 40], [-30, 46], [40, 30]].forEach(([wx, ww]) => { ctx.moveTo(wx - ww, 6); ctx.quadraticCurveTo(wx, 13, wx + ww, 6); });
    ctx.stroke(); ctx.restore();
  }
  function flag(ctx, x, y, s, col) {
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.07);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * 0.35, y - s * 0.95, x + s * 0.62, y - s * 0.82); ctx.quadraticCurveTo(x + s * 0.35, y - s * 0.72, x, y - s * 0.62); ctx.closePath();
    ctx.fillStyle = col || RED; ctx.fill(); ctx.lineWidth = Math.max(1.4, s * 0.04); ctx.stroke(); ctx.restore();
  }
  function keep(ctx, x, y, s) {
    const w = s * 0.46, h = s * 0.6, x0 = x - w / 2, t = y - h, m = w / 5;
    ctx.save(); ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0, t);
    for (let i = 0; i < 5; i++) { const a = x0 + i * m; if (i % 2 === 0) { ctx.lineTo(a, t - m); ctx.lineTo(a + m, t - m); ctx.lineTo(a + m, t); } else ctx.lineTo(a + m, t); }
    ctx.lineTo(x0 + w, y); ctx.closePath(); ctx.fillStyle = PARCH_L; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.045); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w * 0.16, y); ctx.lineTo(x - w * 0.16, y - h * 0.3); ctx.arc(x, y - h * 0.3, w * 0.16, Math.PI, 0); ctx.lineTo(x + w * 0.16, y); ctx.closePath(); ctx.fillStyle = INK2; ctx.fill();
    ctx.fillRect(x - s * 0.025, t + h * 0.2, s * 0.05, h * 0.18); ctx.restore();
    flag(ctx, x, t - m, s * 0.42, RED);
  }
  function lighthouse(ctx, x, y, s) {
    const bw = s * 0.3, tw = s * 0.19, h = s * 0.72, t = y - h;
    ctx.save(); ctx.lineJoin = "round";
    ctx.fillStyle = "rgba(255,240,180,0.5)"; ctx.beginPath(); ctx.moveTo(x, t - s * 0.1); ctx.lineTo(x - s * 0.7, t - s * 0.32); ctx.lineTo(x - s * 0.7, t + s * 0.06); ctx.closePath();
    ctx.moveTo(x, t - s * 0.1); ctx.lineTo(x + s * 0.7, t - s * 0.32); ctx.lineTo(x + s * 0.7, t + s * 0.06); ctx.closePath(); ctx.fill();
    const body = () => { ctx.beginPath(); ctx.moveTo(x - bw / 2, y); ctx.lineTo(x - tw / 2, t); ctx.lineTo(x + tw / 2, t); ctx.lineTo(x + bw / 2, y); ctx.closePath(); };
    body(); ctx.fillStyle = PARCH_L; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = RED; for (let i = 0; i < 3; i++) ctx.fillRect(x - bw, t + h * (0.14 + i * 0.3), bw * 2, h * 0.13); ctx.restore();
    body(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.04); ctx.stroke();
    ctx.fillStyle = "#f3d36b"; ctx.fillRect(x - tw * 0.55, t - s * 0.15, tw * 1.1, s * 0.15); ctx.strokeRect(x - tw * 0.55, t - s * 0.15, tw * 1.1, s * 0.15);
    ctx.beginPath(); ctx.moveTo(x - tw * 0.8, t - s * 0.15); ctx.lineTo(x, t - s * 0.3); ctx.lineTo(x + tw * 0.8, t - s * 0.15); ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function hourglass(ctx, x, y, s) {
    const w = s * 0.24, h = s * 0.7, t = y - h - s * 0.08;
    ctx.save(); ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.04);
    ctx.beginPath(); ctx.moveTo(x - w, t); ctx.lineTo(x + w, t); ctx.lineTo(x + w * 0.14, t + h / 2); ctx.lineTo(x + w, t + h); ctx.lineTo(x - w, t + h); ctx.lineTo(x - w * 0.14, t + h / 2); ctx.closePath(); ctx.fillStyle = CREAM; ctx.fill(); ctx.stroke();
    ctx.fillStyle = SAND; ctx.beginPath(); ctx.moveTo(x - w * 0.7, t + h - 2); ctx.lineTo(x + w * 0.7, t + h - 2); ctx.lineTo(x, t + h * 0.72); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - w * 0.62, t + h * 0.16); ctx.lineTo(x + w * 0.62, t + h * 0.16); ctx.lineTo(x, t + h * 0.44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = HULL; [t - s * 0.08, t + h].forEach(yy => { ctx.fillRect(x - w * 1.35, yy, w * 2.7, s * 0.08); ctx.strokeRect(x - w * 1.35, yy, w * 2.7, s * 0.08); });
    ctx.restore();
  }
  function anchor(ctx, x, y, s) {
    ctx.save(); ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineCap = "round"; ctx.lineWidth = Math.max(3, s * 0.075); const t = y - s;
    ctx.beginPath(); ctx.arc(x, t + s * 0.1, s * 0.085, 0, TAU); ctx.moveTo(x, t + s * 0.19); ctx.lineTo(x, y - s * 0.05); ctx.moveTo(x - s * 0.24, t + s * 0.3); ctx.lineTo(x + s * 0.24, t + s * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - s * 0.4, s * 0.36, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
    [0.18, 0.82].forEach(f => { const a = f * Math.PI, ex = x + Math.cos(a) * s * 0.36, ey = y - s * 0.4 + Math.sin(a) * s * 0.36, sg = f < 0.5 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(ex, ey - s * 0.14); ctx.lineTo(ex + sg * s * 0.09, ey + s * 0.03); ctx.lineTo(ex - sg * s * 0.07, ey + s * 0.02); ctx.closePath(); ctx.fill(); });
    ctx.restore();
  }
  function quill(ctx, x, y, s) {
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.04);
    ctx.beginPath(); ctx.roundRect(x - s * 0.42, y - s * 0.26, s * 0.36, s * 0.26, 5); ctx.fillStyle = INK2; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.24, y - s * 0.2); ctx.bezierCurveTo(x - s * 0.2, y - s * 0.6, x + s * 0.06, y - s * 0.92, x + s * 0.4, y - s * 1.02);
    ctx.bezierCurveTo(x + s * 0.26, y - s * 0.64, x + s * 0.04, y - s * 0.4, x - s * 0.24, y - s * 0.2); ctx.closePath(); ctx.fillStyle = CREAM; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.24, y - s * 0.2); ctx.quadraticCurveTo(x + s * 0.02, y - s * 0.6, x + s * 0.38, y - s * 1.0); ctx.stroke();
    ctx.restore();
  }
  function book(ctx, x, y, s) {
    ctx.save(); ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.04); const t = y - s * 0.62;
    [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo(x, t + s * 0.08); ctx.quadraticCurveTo(x + sg * s * 0.2, t - s * 0.02, x + sg * s * 0.46, t + s * 0.02); ctx.lineTo(x + sg * s * 0.46, y - s * 0.06); ctx.quadraticCurveTo(x + sg * s * 0.2, y - s * 0.1, x, y); ctx.closePath(); ctx.fillStyle = CREAM; ctx.fill(); ctx.stroke();
      ctx.beginPath(); for (let i = 1; i <= 3; i++) { const yy = t + s * 0.1 + i * s * 0.1; ctx.moveTo(x + sg * s * 0.08, yy + s * 0.02); ctx.lineTo(x + sg * s * 0.38, yy); } ctx.lineWidth = Math.max(1, s * 0.02); ctx.stroke(); ctx.lineWidth = Math.max(1.8, s * 0.04); });
    ctx.restore();
  }
  function heart(ctx, x, y, s) { K.shape(ctx, "heart", x, y - s * 0.45, s * 0.98, 0, INK); K.shape(ctx, "heart", x, y - s * 0.45, s * 0.84, 0, RED); }
  function icon(ctx, name, x, y, s) {
    if (name === "peaks") { mountain(ctx, x - s * 0.16, y, s * 0.78); mountain(ctx, x + s * 0.24, y + 2, s * 0.56); }
    else if (name === "keep") keep(ctx, x, y, s * 1.1);
    else if (name === "glass") hourglass(ctx, x, y, s);
    else if (name === "anchor") anchor(ctx, x, y, s * 0.92);
    else if (name === "ship") ship(ctx, x + s * 0.05, y - s * 0.12, s / 150);
    else if (name === "quill") quill(ctx, x, y, s);
    else if (name === "flag") flag(ctx, x - s * 0.18, y, s * 0.9, RED);
    else if (name === "heart") heart(ctx, x, y - s * 0.08, s * 0.72);
    else if (name === "light") lighthouse(ctx, x, y, s * 1.05);
    else if (name === "book") book(ctx, x, y - s * 0.12, s * 0.95);
  }
  // a voyage: a dashed route through points, each leg bowed a little; a pale underline keeps it visible on sea and land
  function voyage(ctx, pts, seed, o) {
    o = o || {}; const r = K.rng("route:" + seed);
    ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, bow = (o.bow == null ? (r() - 0.5) * 0.5 : o.bow * (i % 2 ? 1 : -1)) * l;
      ctx.quadraticCurveTo((ax + bx) / 2 - dy / l * bow, (ay + by) / 2 + dx / l * bow, bx, by);
    }
    ctx.lineCap = "round"; ctx.setLineDash(o.dash || [15, 12]);
    ctx.strokeStyle = o.under || "rgba(251,242,220,0.85)"; ctx.lineWidth = (o.lw || 4) + 4; ctx.stroke();
    ctx.strokeStyle = o.col || RED; ctx.lineWidth = o.lw || 4; ctx.stroke(); ctx.restore();
  }
  function xmark(ctx, x, y, s) {
    ctx.save(); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
    ctx.strokeStyle = CREAM; ctx.lineWidth = s * 0.5 + 6; ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = s * 0.5; ctx.stroke(); ctx.restore();
  }
  function medal(ctx, x, y, r, s) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = PARCH_L; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r - 5, 0, TAU); ctx.lineWidth = 1; ctx.stroke();
    fell(ctx, r * (s.length > 2 ? 0.74 : 0.95)); say(ctx, s, x, y + r * 0.32, INK, "center");
  }

  // ── paper pieces: plates, ribbons, scrolls (all parchment, so text on them is ink on cream) ──
  function platePath(ctx, x, y, w, h, c) {
    ctx.beginPath(); ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.arc(x + w, y, c, Math.PI, Math.PI / 2, true); ctx.lineTo(x + w, y + h - c);
    ctx.arc(x + w, y + h, c, Math.PI * 1.5, Math.PI, true); ctx.lineTo(x + c, y + h); ctx.arc(x, y + h, c, 0, Math.PI * 1.5, true); ctx.lineTo(x, y + c); ctx.arc(x, y, c, Math.PI / 2, 0, true); ctx.closePath();
  }
  // a label plate with cut-in corners and a double rule
  function plate(ctx, x, y, w, h, o) {
    o = o || {}; const c = Math.min(o.cut == null ? 13 : o.cut, w / 4, h / 4);
    ctx.save(); ctx.shadowColor = "rgba(10,32,38,0.34)"; ctx.shadowBlur = o.blur == null ? 14 : o.blur; ctx.shadowOffsetY = 5; platePath(ctx, x, y, w, h, c); ctx.fillStyle = o.fill || PARCH_L; ctx.fill(); ctx.restore();
    ctx.save(); platePath(ctx, x, y, w, h, c); ctx.clip(); grain(ctx, x, y, w, h, 0.7); ctx.restore();
    platePath(ctx, x, y, w, h, c); ctx.strokeStyle = o.line || INK; ctx.lineWidth = 2.6; ctx.stroke();
    if (w > 60 && h > 40) { platePath(ctx, x + 6, y + 6, w - 12, h - 12, Math.max(3, c - 4)); ctx.lineWidth = 1.1; ctx.stroke(); }
  }
  // a banderole: a band with forked tails folded behind it
  function ribbon(ctx, cx, cy, w, h) {
    const x0 = cx - w / 2, x1 = cx + w / 2, t = h * 0.95, d = h * 0.3, top = cy - h / 2;
    ctx.save(); ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    [[x0, -1], [x1, 1]].forEach(([ex, sg]) => {
      ctx.beginPath(); ctx.moveTo(ex - sg * h * 0.45, top + d); ctx.lineTo(ex + sg * t, top + d); ctx.lineTo(ex + sg * (t - h * 0.32), top + d + h / 2); ctx.lineTo(ex + sg * t, top + d + h); ctx.lineTo(ex - sg * h * 0.45, top + d + h); ctx.closePath();
      ctx.fillStyle = PARCH_D; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex, top + h); ctx.lineTo(ex + sg * h * 0.42, top + d + h); ctx.lineTo(ex + sg * h * 0.42, top + h); ctx.closePath(); ctx.fillStyle = "#b99a61"; ctx.fill(); ctx.stroke();
    });
    ctx.save(); ctx.shadowColor = "rgba(10,32,38,0.3)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.fillStyle = PARCH_L; ctx.fillRect(x0, top, w, h); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top, w, h); ctx.clip(); grain(ctx, x0, top, w, h, 0.7); ctx.restore();
    ctx.strokeRect(x0, top, w, h); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + 8, top + 6); ctx.lineTo(x1 - 8, top + 6); ctx.moveTo(x0 + 8, top + h - 6); ctx.lineTo(x1 - 8, top + h - 6); ctx.stroke();
    ctx.restore();
  }
  // a scroll cartouche: the sheet, with a roll at each end
  function scroll(ctx, x, y, w, h, seed) {
    const rw = 32, ov = 18, r = K.rng("scroll:" + seed);
    ctx.save(); ctx.shadowColor = "rgba(10,32,38,0.4)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.fillStyle = PARCH; ctx.fillRect(x + rw / 2, y, w - rw, h); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x + rw / 2, y, w - rw, h); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(255,251,238,0.55)"); g.addColorStop(0.6, "rgba(255,251,238,0)"); g.addColorStop(1, "rgba(150,108,48,0.14)");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h); grain(ctx, x, y, w, h, 0.85); stains(ctx, x, y, w, h, r, 3);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.strokeRect(x + rw / 2, y, w - rw, h);
    ctx.lineWidth = 1.2; ctx.strokeRect(x + rw / 2 + 16, y + 13, w - rw - 32, h - 26);
    [x + rw / 2, x + w - rw / 2].forEach(cx => {
      const gx = ctx.createLinearGradient(cx - rw / 2, 0, cx + rw / 2, 0); gx.addColorStop(0, "#c2a46a"); gx.addColorStop(0.42, "#f8ecce"); gx.addColorStop(1, "#b08e55");
      ctx.beginPath(); ctx.roundRect(cx - rw / 2, y - ov, rw, h + 2 * ov, rw / 2); ctx.fillStyle = gx; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      [y - ov + rw / 2, y + h + ov - rw / 2].forEach(cy => { ctx.beginPath(); ctx.arc(cx, cy, rw * 0.3, 0, TAU); ctx.lineWidth = 1.6; ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 1.5, cy, rw * 0.12, 0, TAU); ctx.stroke(); });
    });
  }
  // a card title in a scroll: at most 2 lines (1 when one); y is the first baseline; returns the y under the scroll
  function title(ctx, str, y, one, o) {
    o = o || {}; const maxW = o.maxW || 780;
    const { z, ls } = mixFit(ctx, str, maxW, one ? 1 : 2, o.z || 84, 44, false);
    const lh = Math.round(z * 1.04), tw = Math.max(...ls.map(l => mixW(ctx, l, z, false))), w = Math.min(960, Math.max(540, tw + 170));
    const top = y - z * 0.74 - 40, h = z * 0.74 + (ls.length - 1) * lh + z * 0.22 + 72;
    scroll(ctx, W / 2 - w / 2, top, w, h, str);
    ls.forEach((l, i) => mixDraw(ctx, l, W / 2, y + i * lh, z, false, INK, "center"));
    return top + h;
  }
  // a line of italic on a plate (subtitles, notes); returns the y under it. o.lit: Literata, for small print
  function notePlate(ctx, str, y, o) {
    o = o || {}; const maxW = o.maxW || 820, it = o.it !== false;
    let z, ls, tw;
    if (o.lit) { ({ z, ls } = fitLines(ctx, str, maxW, o.max || 3, o.z || 27, o.min || 20, q => lit(ctx, q))); tw = Math.max(...ls.map(l => ctx.measureText(l).width)); }
    else { ({ z, ls } = mixFit(ctx, str, maxW, o.max || 2, o.z || 40, o.min || 26, it)); tw = Math.max(...ls.map(l => mixW(ctx, l, z, it))); }
    const lh = Math.round(z * (o.lh || 1.22)), w = Math.min(W - 120, Math.max(o.minW || 0, tw + 90)), h = z * 0.95 + (ls.length - 1) * lh + 44;
    plate(ctx, W / 2 - w / 2, y, w, h, { cut: 12 });
    ls.forEach((l, i) => { const by = y + 22 + z * 0.78 + i * lh; if (o.lit) { lit(ctx, z); say(ctx, l, W / 2, by, o.col || INK, "center"); } else mixDraw(ctx, l, W / 2, by, z, it, o.col || INK, "center"); });
    return y + h;
  }
  const noteH = (ctx, str, o) => { o = o || {}; if (o.lit) { const { z, ls } = fitLines(ctx, str, o.maxW || 820, o.max || 3, o.z || 27, o.min || 20, q => lit(ctx, q)); return z * 0.95 + (ls.length - 1) * Math.round(z * (o.lh || 1.22)) + 44; } const { z, ls } = mixFit(ctx, str, o.maxW || 820, o.max || 2, o.z || 40, o.min || 26, o.it !== false); return z * 0.95 + (ls.length - 1) * Math.round(z * (o.lh || 1.22)) + 44; };
  // small print at the foot of a card, in Literata
  const foot = (ctx, str) => { const o = { lit: true, z: 25, max: 3, min: 19, maxW: 860, lh: 1.34 }; notePlate(ctx, str, 1782 - noteH(ctx, str, o), o); };

  // ── the sea and the frame ──
  function seaField(ctx, k) {
    const tone = seaOf(k.id), r = K.rng("sea:" + k.id);
    ctx.fillStyle = tone; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.18, W / 2, H * 0.5, H * 0.78); g.addColorStop(0, "rgba(255,252,236,0.07)"); g.addColorStop(1, "rgba(6,26,32,0.26)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.strokeStyle = "rgba(244,236,210,0.13)"; ctx.lineWidth = 1.5; ctx.beginPath();
    [[W * (0.2 + r() * 0.2), H * (0.3 + r() * 0.1)], [W * (0.6 + r() * 0.2), H * (0.7 + r() * 0.1)]].forEach(([cx, cy]) => {
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 2400, cy + Math.sin(a) * 2400); }
    });
    ctx.stroke(); ctx.restore();
    ctx.save(); ctx.lineCap = "round"; ctx.beginPath();
    for (let y = 60, row = 0; y < H; y += 38, row++) for (let x = (row % 2) * 46 - 20; x < W + 40; x += 92) {
      if (r() < 0.42) continue;
      const jx = x + (r() - 0.5) * 50, jy = y + (r() - 0.5) * 12, s = 7 + r() * 6;
      ctx.moveTo(jx - 2 * s, jy); ctx.quadraticCurveTo(jx - s, jy - s, jx, jy); ctx.quadraticCurveTo(jx + s, jy - s, jx + 2 * s, jy);
    }
    ctx.strokeStyle = K.mix(tone, "#f4efd8", 0.34); ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
  }
  // the neatline: a graduated border, alternate blocks inked, like a chart's degree scale (no numbers)
  function neatline(ctx) {
    const o = 14, b = 14, x0 = o, y0 = o, x1 = W - o, y1 = H - o, step = 56;
    ctx.fillStyle = PARCH; ctx.fillRect(0, 0, W, o + b); ctx.fillRect(0, H - o - b, W, o + b); ctx.fillRect(0, 0, o + b, H); ctx.fillRect(W - o - b, 0, o + b, H);
    ctx.fillStyle = INK;
    for (let x = x0 + b, i = 0; x < x1 - b; x += step, i++) if (i % 2) { const w = Math.min(step, x1 - b - x); ctx.fillRect(x, y0 + 4, w, b - 8); ctx.fillRect(x, y1 - b + 4, w, b - 8); }
    for (let y = y0 + b, i = 0; y < y1 - b; y += step, i++) if (i % 2) { const h = Math.min(step, y1 - b - y); ctx.fillRect(x0 + 4, y, b - 8, h); ctx.fillRect(x1 - b + 4, y, b - 8, h); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.lineWidth = 1.6; ctx.strokeRect(x0 + b, y0 + b, x1 - x0 - 2 * b, y1 - y0 - 2 * b);
    [[x0, y0], [x1 - b, y0], [x0, y1 - b], [x1 - b, y1 - b]].forEach(([x, y]) => { ctx.fillStyle = INK; ctx.fillRect(x, y, b, b); });
  }
  // progress: the deck as a voyage along the top, a little ship at this card
  function progress(ctx, k) {
    const n = Math.max(1, k.total || 1), x0 = 168, x1 = W - 168, y = 84, step = n > 1 ? (x1 - x0) / (n - 1) : 0, cur = k.idx;
    ctx.save(); ctx.lineCap = "round";
    if (cur > 0) { ctx.setLineDash([12, 10]); ctx.strokeStyle = "rgba(251,242,220,0.9)"; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + step * cur, y); ctx.stroke(); }
    ctx.setLineDash([2, 11]); ctx.strokeStyle = "rgba(251,242,220,0.55)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + step * Math.max(0, cur), y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < n; i++) {
      if (i === cur) continue; const x = x0 + step * i; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU);
      if (i < cur) { ctx.fillStyle = CREAM; ctx.fill(); } else { ctx.strokeStyle = "rgba(251,242,220,0.75)"; ctx.lineWidth = 2.4; ctx.stroke(); }
    }
    ctx.restore();
    if (cur >= 0) ship(ctx, x0 + step * cur, y + 8, 0.36);
  }
  // the headline on a banderole: one line if it fits at 22px, else two
  function headline(ctx, s, y) {
    const maxW = 790; let z = fit1(ctx, s, maxW, 34, 22, q => fell(ctx, q, true)), ls = [s];
    if (ctx.measureText(s).width > maxW) {
      z = 28; fell(ctx, z, true);
      while ((K.lines(ctx, s, maxW, 9).length > 2 || s.split(" ").some(w => ctx.measureText(w).width > maxW)) && z > 16) fell(ctx, --z, true);
      ls = K.lines(ctx, s, maxW, 2);
    }
    const tw = Math.max(...ls.map(l => mixW(ctx, l, z, true))), lh = Math.round(z * 1.18), h = Math.max(60, Math.round(z * 1.25) + (ls.length - 1) * lh + 22);
    ribbon(ctx, W / 2, y, Math.max(440, tw + 96), h);
    ls.forEach((l, i) => mixDraw(ctx, l, W / 2, y + z * 0.34 - (ls.length - 1) * lh / 2 + i * lh, z, true, INK, "center"));
  }
  function footer(ctx, k) {
    if (!k.opts.clean) { fell(ctx, 38); const t = "ficwrapped.yansquared.com", w = ctx.measureText(t).width + 96; plate(ctx, W / 2 - w / 2, 1802, w, 74); fell(ctx, 38); say(ctx, t, W / 2, 1851, INK, "center"); }
    else { fell(ctx, 28, true); const w = ctx.measureText("FicWrapped").width + 60; plate(ctx, W / 2 - w / 2, 1818, w, 54, { cut: 9 }); fell(ctx, 28, true); say(ctx, "FicWrapped", W / 2, 1854, INK, "center"); }
  }

  // ── cards ──
  // the cover: a scroll cartouche with the title over a small archipelago (the top fandom names the big isle),
  // a compass rose and the serpent
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", tone = seaOf(k.id), f0 = st.fandoms[0] ? st.fandoms[0].short : "", seed = f0 + "|" + (st.fandoms[1] ? st.fandoms[1].short : "") + st.kind;
    const lab = f0 ? mixFit(ctx, f0, 400, 2, 40, 26, true) : null, lw = lab ? Math.max(...lab.ls.map(l => mixW(ctx, l, lab.z, true))) : 0;
    const main = coast(300, 990, 730, 1190, 118, "main:" + seed, { capes: 4, rr: 90 });
    const east = coast(880, 1372, 880, 1372, 66, "east:" + seed, { capes: 2 });
    const west = coast(150, 900, 150, 900, 40, "west:" + seed, { capes: 1 });
    const north = coast(908, 905, 924, 915, 34, "north:" + seed, { capes: 1 });
    const islet = coast(600, 1452, 600, 1452, 24, "islet:" + seed, { capes: 1 });
    isles(ctx, [main, east, west, north, islet], tone);
    const ly = 1085, lk = lab ? [[515 - lw / 2 - 20, ly - lab.z - 8, 515 + lw / 2 + 20, ly + (lab.ls.length - 1) * lab.z * 1.1 + 16]] : [];
    decorate(ctx, main, { keep: lk.concat([[430, 960, 520, 1080]]), skip: 0.5, ms: 52 }); decorate(ctx, east, { ms: 36, ts: 26, step: 38, skip: 0.4 });
    flag(ctx, 474, 1040, 72);
    if (lab) lab.ls.forEach((l, i) => mixDraw(ctx, l, 515, ly + i * lab.z * 1.1, lab.z, true, INK, "center"));
    compass(ctx, 205, 1430, 122);
    ship(ctx, 700, 1392, 0.62);
    serpent(ctx, 868, 1606, 0.8, true);
    seaText(ctx, "Here be WIPs", 520, 1590, 46, true);
    // the title cartouche
    const top = 236, w = 900, x = W / 2 - w / 2;
    const who = o.user ? `${o.user}'s` : "Your", yr = st.year === "all" ? "Ever" : String(st.year);
    const wl = mixFit(ctx, who, 720, 2, 66, 34, true), nlh = Math.round(wl.z * 1.1), nameH = wl.ls.length * nlh;
    const yz = fit1(ctx, yr, 700, 300, 120, s => fell(ctx, s));
    const h = 60 + nameH + yz * 0.78 + 110 + 40;
    scroll(ctx, x, top, w, h, "cover");
    wl.ls.forEach((l, i) => mixDraw(ctx, l, W / 2, top + 50 + wl.z * 0.8 + i * nlh, wl.z, true, INK, "center"));
    const yb = top + 50 + nameH + yz * 0.7;
    fell(ctx, yz); say(ctx, yr, W / 2, yb, INK, "center");
    mixDraw(ctx, writer ? "on AO3, written." : "on AO3, wrapped.", W / 2, yb + 92, 58, true, INK, "center");
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.plural(st.works, "fic")}, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    notePlate(ctx, line, 1656, { z: 38, max: 2 });
    return C.violet;
  }

  // the big-number cards: the number in a scroll, then the other totals as places on one isle (an icon, the number, what it counts)
  function heroScroll(ctx, lead, big, after, top) {
    const w = 880, x = W / 2 - w / 2, bz = fit1(ctx, big, 720, 220, 90, s => num(ctx, s, 700)), h = 70 + 26 + bz * 0.72 + 30 + 56 + 46;
    scroll(ctx, x, top, w, h, "hero" + lead);
    let y = top + 82; mixDraw(ctx, lead, W / 2, y, 54, true, INK, "center");
    y += 26 + bz * 0.72; num(ctx, bz, 700); say(ctx, big, W / 2, y, RED, "center");
    y += 30 + 50; mixDraw(ctx, after, W / 2, y, 54, true, INK, "center");
    return top + h;
  }
  function places(ctx, k, rows, top, rh) {
    const n = rows.length, x0 = 250, x1 = 860, tone = seaOf(k.id), bot = top + n * rh;
    const isl = coast(x0, top, x1, bot, 78, "places:" + k.id + n, { capes: 3, rr: 80, amp: 26, cape: 0.7 });
    isles(ctx, [isl], tone);
    decorate(ctx, isl, { keep: [[x0 - 50, top - 6, x1 + 14, bot + 6]], skip: 0.3, ms: 40, ts: 28, step: 40 });
    rows.forEach(([v, label, ic], i) => {
      const y = top + i * rh;
      icon(ctx, ic, x0 + 22, y + rh * 0.5 + 34, 70);
      const vx = x0 + 104; fit1(ctx, v, x1 - vx, 64, 34, s => num(ctx, s, 700)); say(ctx, v, vx, y + rh * 0.5 + 6, i === 0 ? RED : INK);
      const lf = mixFit(ctx, label, x1 - vx, 1, 36, 24, true); mixDraw(ctx, lf.ls[0], vx, y + rh * 0.5 + 50, lf.z, true, INK2);
      if (i < n - 1) { ctx.save(); ctx.setLineDash([3, 9]); ctx.lineCap = "round"; ctx.strokeStyle = "rgba(94,72,51,0.55)"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(vx, y + rh - 2); ctx.lineTo(x1, y + rh - 2); ctx.stroke(); ctx.restore(); }
    });
    return isl;
  }
  function bigNumbers(ctx, st, k, lead, big, after, rows, note) {
    const top = 760, rh = 124;
    places(ctx, k, rows, top, rh);
    heroScroll(ctx, lead, big, after, 222);
    compass(ctx, 860, 1520, 96);
    serpent(ctx, 300, 1560, 0.62);
    foot(ctx, note);
  }
  function numbers(ctx, st, o, k) {
    const rows = [[K.fmt(st.words), "words, give or take", "peaks"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth", "keep"],
      [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading", "glass"], [K.fmt(st.visits), K.lx("visits in total"), "anchor"]];
    bigNumbers(ctx, st, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
    return C.ink;
  }
  function wwords(ctx, st, o, k) {
    const rows = [[K.fmt(st.works), st.year === "all" ? unitOf(st.works, "work") : unitOf(st.works, "work posted or updated", "works posted or updated"), "book"],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth", "keep"],
      [K.fmt(st.fandoms.length), unitOf(st.fandoms.length, "fandom"), "flag"], [K.fmt(st.avgWords), "words per work", "quill"]];
    bigNumbers(ctx, st, k, "You wrote", K.fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
    return C.ink;
  }
  function wreach(ctx, st, o, k) {
    const rows = [[K.fmt(st.hits), unitOf(st.hits, "hit"), "ship"], [K.fmt(st.kudos), "kudos", "heart"], [K.fmt(st.comments), unitOf(st.comments, "comment thread"), "quill"], [K.fmt(st.bookmarks), unitOf(st.bookmarks, "bookmark"), "flag"]];
    if (st.subs) rows.push([K.fmt(st.subs), unitOf(st.subs, "subscription"), "light"]);
    const yb = title(ctx, "Your readers showed up", 318, false);
    const rh = rows.length > 4 ? 120 : 132, top = yb + 120;
    places(ctx, k, rows, top, rh);
    title(ctx, "Your readers showed up", 318, false);
    let y = top + rows.length * rh + 110;
    if (st.userSubs) y = notePlate(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, y, { z: 40, max: 2 }) + 20;
    if (y < 1500) compass(ctx, 870, Math.max(y + 110, 1560), 90);
    foot(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`);
    return C.sun;
  }

  // ranked lists: a chain of isles down the card, each as wide as its count (never narrower than its name), joined by
  // the voyage; the rank is a small roman numeral on a medallion, the count in Fraunces under the name
  function chain(ctx, list, y, o, k) {
    const items = list.slice(0, o.n || 5), n = items.length; if (!n) return y;
    const id = k ? k.id : "", tone = seaOf(id), max = Math.max(1, items[0].n), yEnd = o.end || 1760, avail = yEnd - y;
    // with few isles each one grows, so a short list still fills the chart
    const maxRW = n === 1 ? 640 : 700, nameW = 560, slot = avail / n, baseH = n === 1 ? Math.min(420, avail - 300) : Math.max(60, n <= 3 ? Math.min(240, slot - 250) : Math.min(120, slot - 150));
    const rows = items.map((x, i) => {
      const nf = mixFit(ctx, o.label(x), nameW, 2, n === 1 ? 54 : 46, 28, false), lw = Math.max(...nf.ls.map(l => mixW(ctx, l, nf.z, false)));
      const cnt = `${K.fmt(x.n)} ${unitOf(x.n, o.unit || "fic")}`, cw = mixW(ctx, cnt, 38, true), textW = Math.max(lw, cw);
      const textH = nf.ls.length * nf.z * 1.06 + 50, rw = Math.min(maxRW, Math.max(textW + 90, maxRW * x.n / max));
      return { x, i, nf, cnt, textW, textH, rw, rh: Math.max(baseH, textH) };
    });
    // each isle keeps to its own band of sea, so neighbours never run into each other however many there are
    const gap = (avail - rows.reduce((a, r) => a + r.rh, 0)) / n, mg = Math.max(34, Math.min(o.margin || 56, gap * 0.34)); let yy = y + gap / 2; const list2 = [];
    rows.forEach((r, i) => {
      const cx = W / 2 + (n > 1 ? (i % 2 ? 1 : -1) * (maxRW - r.rw) * 0.45 : 0), band = [SAFE[0], Math.max(SAFE[1], yy - gap / 2 + 10), SAFE[2], Math.min(SAFE[3], yy + r.rh + gap / 2 - 10)];
      const isl = coast(cx - r.rw / 2, yy, cx + r.rw / 2, yy + r.rh, mg, (o.seed || "isle:") + (r.x.short || r.x.name), { capes: 2, rr: 50, amp: mg * 0.38, cape: 0.6, bound: band });
      Object.assign(isl, { r, cx, cy: yy + r.rh / 2 }); list2.push(isl); yy += r.rh + gap;
    });
    isles(ctx, list2, tone, { between: () => { if (n > 1) voyage(ctx, list2.map(i => [i.cx, i.cy]), "chain" + id, { bow: 0.3 }); } });
    list2.forEach(isl => {
      const r = isl.r, tx0 = isl.cx - r.textW / 2, ty0 = isl.cy - r.textH / 2, mx = isl.x0 - 6;
      decorate(ctx, isl, { keep: [[tx0 - 34, ty0 - 10, tx0 + r.textW + 34, ty0 + r.textH + 8], [mx - 30, isl.cy - 30, mx + 30, isl.cy + 30]], ms: 40, ts: 28, step: 40, skip: 0.35 });
      if (o.icon) o.icon(ctx, isl);
      const by = ty0 + r.nf.z * 0.86;
      r.nf.ls.forEach((l, j) => mixDraw(ctx, l, isl.cx, by + j * r.nf.z * 1.06, r.nf.z, false, INK, "center"));
      mixDraw(ctx, r.cnt, isl.cx, by + (r.nf.ls.length - 1) * r.nf.z * 1.06 + 50, 38, true, r.i === 0 ? RED : INK2, "center");
      medal(ctx, mx, isl.cy, 25, ROMAN[r.i]);
    });
    return yEnd;
  }
  function listCard(ctx, st, k, head, sub, list, o) {
    let y = title(ctx, head, 318, false);
    if (sub) y = notePlate(ctx, sub, y + 26, { z: 38, max: 1 });
    // the chain is drawn first (its water goes under the paper), then the title and subtitle again on top
    chain(ctx, list, y + 40, o, k);
    y = title(ctx, head, 318, false); if (sub) notePlate(ctx, sub, y + 26, { z: 38, max: 1 });
  }
  const fandomsCard = (unit, head) => (ctx, st, o, k) => { const n = st.fandoms.length; listCard(ctx, st, k, head, `${K.plural(n, "fandom")} ${yearWord(st)}`, st.fandoms, { label: x => x.short, unit }); return C.sun; };
  const charsCard = (unit, head) => (ctx, st, o, k) => { listCard(ctx, st, k, head, "", st.chars, { label: x => x.name, unit, seed: "char:", icon: (c, isl) => lighthouse(c, isl.x1 + 22, isl.cy + 24, 78) }); return C.mint; };

  // ships: each pairing is two isles joined by a ferry, the count on a plate halfway across
  function splitShip(s) {
    let base = String(s), paren = "";
    const m = /^(.*\S)\s*\(([^()]+)\)\s*$/.exec(base); if (m) { base = m[1]; paren = m[2]; }
    let i = base.indexOf("/"), sep = 1;
    if (i < 0) { i = base.indexOf(" & "); sep = 3; }
    const a = i > 0 ? base.slice(0, i).trim() : "", b = i > 0 ? base.slice(i + sep).trim() : "";
    return a && b ? { a, b, paren } : { a: String(s), b: "", paren: "" };
  }
  function pairs(ctx, list, y, o, k) {
    const items = list.slice(0, 5), n = items.length; if (!n) return y;
    const tone = seaOf(k.id), max = Math.max(1, items[0].n), avail = 1760 - y, slot = avail / n, all = [], rows = [];
    items.forEach((x, i) => {
      const sp = splitShip(x.name), cy = y + slot * (i + 0.5), f = 0.72 + 0.28 * Math.sqrt(x.n / max);
      let pw = 150; if (sp.paren) { fit1(ctx, sp.paren, 180, 22, 18, s => fell(ctx, s, true)); pw = Math.max(150, Math.min(210, ctx.measureText(sp.paren).width + 34)); }
      // each isle keeps to its row and clear of the count plate, so long names never make coasts collide
      const by0 = Math.max(SAFE[1], y + slot * i + 8), by1 = Math.min(SAFE[3], y + slot * (i + 1) - 8);
      const few = n <= 3, one = (s, cx, maxW, bx0, bx1, extra, padL) => {
        const nf = mixFit(ctx, s, maxW, few ? 5 : 3, 40, 24, false), tw = Math.max(...nf.ls.map(l => mixW(ctx, l, nf.z, false))), th = nf.ls.length * nf.z * 1.08 + (extra || 0);
        const rw = Math.max(tw + 30, (few ? 250 : 200) * f), rh = Math.max(th + 10, Math.min(slot - 160, (n <= 2 ? 250 : few ? 180 : 90) * f)), mg = Math.max(30, Math.min(50, (slot - rh) * 0.36));
        const isl = coast(cx - rw / 2 - (padL || 0), cy - rh / 2, cx + rw / 2, cy + rh / 2, mg, "ship:" + s + i, { capes: 2, rr: 40, amp: mg * 0.36, cape: 0.6, bound: [bx0, by0, bx1, by1] });
        Object.assign(isl, { nf, tw, th, cx, cy }); all.push(isl); return isl;
      };
      if (sp.b) rows.push({ x, i, sp, pw, L: one(sp.a, 238, 260, SAFE[0], W / 2 - pw / 2 - 12), R: one(sp.b, 842, 260, W / 2 + pw / 2 + 12, SAFE[2]), cy });
      else rows.push({ x, i, sp, pw, L: one(sp.a, W / 2 + 30, 560, SAFE[0], SAFE[2], 48, 90), R: null, cy });
    });
    isles(ctx, all, tone, { between: () => rows.forEach(r => { if (r.R) voyage(ctx, [[r.L.cx + 60, r.cy], [r.R.cx - 60, r.cy]], "ferry" + r.i, { bow: 0.12, dash: [10, 9], lw: 3.4 }); }) });
    rows.forEach(r => {
      const red = r.i === 0, cnt = K.fmt(r.x.n), unit = unitOf(r.x.n, o.unit || "fic");
      [r.L, r.R].filter(Boolean).forEach(isl => {
        decorate(ctx, isl, { keep: [[isl.cx - isl.tw / 2 - 16, isl.cy - isl.th / 2 - 10, isl.cx + isl.tw / 2 + 16, isl.cy + isl.th / 2 + 10], [isl.x0 - 6, isl.cy - 34, isl.x0 + 66, isl.cy + 34]], ms: 32, ts: 24, step: 34, skip: 0.45 });
        const by = isl.cy - isl.th / 2 + isl.nf.z * 0.84; isl.nf.ls.forEach((l, j) => mixDraw(ctx, l, isl.cx, by + j * isl.nf.z * 1.08, isl.nf.z, false, INK, "center"));
      });
      if (r.R) {
        // the count on a plate halfway across the ferry; the rank is a small medallion on its top edge
        const pw = r.pw, hasP = !!r.sp.paren, ph = hasP ? 120 : 98, px = W / 2 - pw / 2, py = r.cy - ph / 2;
        plate(ctx, px, py, pw, ph, { line: red ? RED : INK });
        num(ctx, 44, 700); say(ctx, cnt, W / 2, py + 54, red ? RED : INK, "center", pw - 20);
        fell(ctx, 26, true); say(ctx, unit, W / 2, py + 84, INK2, "center", pw - 20);
        if (hasP) { const pz = fit1(ctx, r.sp.paren, pw - 26, 22, 18, s => fell(ctx, s, true)); mixDraw(ctx, mixLines(ctx, r.sp.paren, pw - 26, 1, pz, true)[0], W / 2, py + 108, pz, true, INK2, "center"); }
        medal(ctx, W / 2, py - 12, 21, ROMAN[r.i]);
      } else {
        // no partner to split off: one isle, its count under the name, the rank on the isle's west end
        mixDraw(ctx, `${cnt} ${unit}`, r.L.cx, r.L.cy + r.L.th / 2 - 8, 36, true, red ? RED : INK2, "center");
        medal(ctx, r.L.x0 + 34, r.L.cy, 24, ROMAN[r.i]);
      }
    });
    // wide water between few rows gets a ship or the serpent
    rows.forEach((r, i) => {
      const below = (i + 1 < rows.length ? rows[i + 1].cy - slot / 2 : 1760) - 8, bottom = Math.max(...[r.L, r.R].filter(Boolean).map(s => bbox(s.pts).y1));
      const next = i + 1 < rows.length ? Math.min(...[rows[i + 1].L, rows[i + 1].R].filter(Boolean).map(s => bbox(s.pts).y0)) : below;
      if (next - bottom < 230) return;
      const my = (bottom + next) / 2;
      if (i % 2 === 0) ship(ctx, 330, my + 46, 0.62, false); else serpent(ctx, 760, my + 40, 0.6, true);
      if (i + 1 >= rows.length && next - bottom > 420) compass(ctx, 780, my - 20, 92);
    });
    return 1760;
  }
  const shipsCard = (unit, head) => (ctx, st, o, k) => {
    let y = title(ctx, head, 318, false); pairs(ctx, st.ships, y + 30, { unit }, k); title(ctx, head, 318, false); return C.coral;
  };

  // tags: a continent named with the tags, the bigger ones in bigger letters, mountains and woods between them
  function tags(ctx, st, o, k) {
    const tone = seaOf(k.id), sub = st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most";
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), L = 190, R = 890, maxH = 960;
    const placed = []; let x = 0, line = [], lines = [], hTot = 0;
    const flush = () => { if (!line.length) return; const lh = Math.max(...line.map(t => t.z)) * 1.32 + 14; lines.push({ items: line, lh }); hTot += lh; line = []; x = 0; };
    for (const [i, t] of list.entries()) {
      // a long tag shrinks first (down to 28px); only past that does it end in …
      const top3 = i < 3, z0 = Math.round((36 + 40 * Math.sqrt(t.n / max)) * (top3 ? 1 : 0.92)), it = !top3;
      const fz = mixFit(ctx, t.name, R - L - 10, 1, z0, Math.min(z0, 28), it), z = fz.z, lab = fz.ls[0], w = mixW(ctx, lab, z, it);
      if (x && x + 44 + w > R - L) flush();
      const nh = hTot + (line.length ? Math.max(z, ...line.map(q => q.z)) * 1.32 + 14 : z * 1.32 + 14);
      if (nh > maxH) break;
      line.push({ lab, z, it, w, i }); x += (x ? 44 : 0) + w;
    }
    flush();
    const top = 610, rect = [L, top, R, top + Math.max(260, hTot)];
    const isl = coast(rect[0], rect[1], rect[2], rect[3], 80, "tags:" + st.kind + list.length, { capes: 4, rr: 90, amp: 30, cape: 0.7 });
    isles(ctx, [isl], tone);
    let yy = top + Math.max(0, (rect[3] - rect[1] - hTot) / 2); const boxes = [];
    lines.forEach(ln => {
      const tw = ln.items.reduce((a, t) => a + t.w, 0) + 44 * (ln.items.length - 1); let xx = W / 2 - tw / 2; const base = yy + ln.lh * 0.78;
      ln.items.forEach(t => { placed.push([t, xx, base]); boxes.push([xx - 6, base - t.z * 0.8, xx + t.w + 6, base + t.z * 0.25]); xx += t.w + 44; });
      yy += ln.lh;
    });
    decorate(ctx, isl, { keep: boxes, skip: 0.15, ms: 40, ts: 26, step: 36 });
    const cols = [INK, RED, BLUE];
    placed.forEach(([t, xx, base]) => mixDraw(ctx, t.lab, xx, base, t.z, t.it, cols[t.i % 3], "left"));
    const yb = title(ctx, "Your tags, wrangled", 318, true);
    notePlate(ctx, sub, yb + 24, { z: 36, max: 1 });
    const fy = bbox(isl.pts).y1;
    if (fy < 1560) { compass(ctx, 220, Math.min(1660, fy + 170), 92); ship(ctx, 760, Math.min(1720, fy + 190), 0.7); }
    return C.lilac;
  }

  // ratings: one isle split into five realms (each as wide as its count), and the realms' shields with the numbers
  const CODE = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  const tint = name => K.mix(K.RCOL[name] || C.NR, "#6b5232", 0.12);
  function shieldPath(ctx, x, y, w, h) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h * 0.46); ctx.bezierCurveTo(x + w, y + h * 0.78, x + w * 0.7, y + h * 0.9, x + w / 2, y + h);
    ctx.bezierCurveTo(x + w * 0.3, y + h * 0.9, x, y + h * 0.78, x, y + h * 0.46); ctx.closePath();
  }
  function shield(ctx, x, y, w, h, col, code) {
    ctx.save(); ctx.shadowColor = "rgba(10,32,38,0.35)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; shieldPath(ctx, x, y, w, h); ctx.fillStyle = col; ctx.fill(); ctx.restore();
    ctx.save(); shieldPath(ctx, x, y, w, h); ctx.clip();
    const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "rgba(255,255,255,0.3)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(60,30,10,0.18)"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.restore();
    shieldPath(ctx, x, y, w, h); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); shieldPath(ctx, x + 8, y + 8, w - 16, h - 18); ctx.lineWidth = 1.3; ctx.stroke();
    fell(ctx, code.length > 1 ? h * 0.36 : h * 0.46); say(ctx, code, x + w / 2, y + h * 0.58, INK, "center");
  }
  function volcano(ctx, x, y, s) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.7, y); ctx.lineTo(x - s * 0.18, y - s * 0.8); ctx.lineTo(x + s * 0.18, y - s * 0.8); ctx.lineTo(x + s * 0.7, y); ctx.closePath();
    ctx.fillStyle = PARCH_L; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.05); ctx.lineJoin = "round"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.05, y - s * 0.8); ctx.quadraticCurveTo(x - s * 0.12, y - s * 0.45, x - s * 0.02, y - s * 0.2); ctx.strokeStyle = RED; ctx.lineWidth = Math.max(2, s * 0.08); ctx.stroke();
    ctx.strokeStyle = INK2; ctx.lineWidth = Math.max(1.4, s * 0.045);
    [[0, 1], [0.22, 1.25], [-0.1, 1.5]].forEach(([dx, dy], i) => { ctx.beginPath(); ctx.arc(x + dx * s, y - dy * s, s * (0.12 + i * 0.03), 0, TAU); ctx.fillStyle = "rgba(250,243,226,0.9)"; ctx.fill(); ctx.stroke(); });
  }
  function hills(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.7, x, y); ctx.moveTo(x - s * 0.2, y - s * 0.2); ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.9, x + s, y); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.05); ctx.lineCap = "round"; ctx.stroke(); }
  function fog(ctx, x, y, s) { ctx.beginPath(); for (let i = 0; i < 3; i++) { const yy = y - i * s * 0.28; ctx.moveTo(x - s * 0.7 + i * 6, yy); ctx.bezierCurveTo(x - s * 0.3, yy - s * 0.16, x - s * 0.1, yy + s * 0.16, x + s * 0.3, yy); ctx.quadraticCurveTo(x + s * 0.5, yy - s * 0.1, x + s * 0.7 - i * 6, yy); } ctx.strokeStyle = INK2; ctx.lineWidth = Math.max(1.6, s * 0.05); ctx.lineCap = "round"; ctx.stroke(); }
  function ratings(ctx, st, o, k) {
    const tone = seaOf(k.id), base = st.kind === "writer" ? st.matched : st.works, rs = st.ratings, tot = rs.reduce((a, x) => a + x.n, 0);
    const isl = coast(200, 610, 880, 850, 76, "realms:" + st.kind, { capes: 3, rr: 100, amp: 26, cape: 0.5 });
    isles(ctx, [isl], tone);
    const bb = bbox(isl.pts), shares = rs.filter(x => x.n > 0), span = bb.x1 - bb.x0 - 40;
    const widths = shares.map(x => Math.max(74, span * x.n / Math.max(1, tot))), sc = span / Math.max(1, widths.reduce((a, b) => a + b, 0));
    let xx = bb.x0 + 20; const cuts = [];
    ctx.save(); trace(ctx, isl.pts); ctx.clip();
    shares.forEach((r0, i) => {
      const w = widths[i] * sc, x1 = xx + w, left = i === 0 ? bb.x0 - 10 : xx, right = i === shares.length - 1 ? bb.x1 + 10 : x1;
      ctx.fillStyle = tint(r0.name); ctx.globalAlpha = 0.42; ctx.fillRect(left, bb.y0, right - left, bb.y1 - bb.y0); ctx.globalAlpha = 1;
      cuts.push([xx, x1, r0]); xx = x1;
    });
    ctx.setLineDash([10, 8]); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    const br = K.rng("borders" + st.kind);
    cuts.slice(0, -1).forEach(([, x1]) => { ctx.beginPath(); ctx.moveTo(x1, bb.y0); for (let yy = bb.y0; yy <= bb.y1; yy += 40) ctx.lineTo(x1 + (br() - 0.5) * 22, yy); ctx.stroke(); });
    ctx.setLineDash([]); ctx.restore();
    trace(ctx, isl.pts); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    const my = (bb.y0 + bb.y1) / 2;
    cuts.forEach(([a, b2, r0]) => {
      const cx = (a + b2) / 2, w = b2 - a, code = CODE[r0.name] || "?", s = Math.min(60, w * 0.5);
      if (w < 64) return;
      const iy = my - 6, icn = { G: () => { tree(ctx, cx - s * 0.4, iy, s * 0.9); tree(ctx, cx + s * 0.35, iy + 8, s * 0.8, true); }, T: () => hills(ctx, cx, iy, s * 0.8), M: () => { mountain(ctx, cx - s * 0.3, iy, s * 1.1); mountain(ctx, cx + s * 0.4, iy + 4, s * 0.85); }, E: () => volcano(ctx, cx, iy + 6, s * 1.15), NR: () => fog(ctx, cx, iy, s * 0.9) }[code];
      if (icn) icn();
      fell(ctx, Math.min(68, w * 0.55)); say(ctx, code, cx, my + 92, INK, "center");
    });
    const sw = 150, sh = 176, gap = (W - 120 - 5 * sw) / 4, sy = 1020;
    rs.forEach((r0, i) => {
      const sx = 60 + i * (sw + gap), cx = sx + sw / 2, pct = base ? Math.round(r0.n / base * 100) : 0;
      shield(ctx, sx, sy, sw, sh, tint(r0.name), CODE[r0.name] || "?");
      plate(ctx, cx - 88, sy + 196, 176, 166);
      num(ctx, 52, 700); say(ctx, K.fmt(r0.n), cx, sy + 262, INK, "center", 150);
      num(ctx, 30, 600); say(ctx, `${pct}%`, cx, sy + 302, INK2, "center", 150);
      fell(ctx, 28); say(ctx, K.RSHORT[r0.name] || r0.name, cx, sy + 342, INK, "center", 156);
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join(" · ");
    if (cats) {
      const y = 1432; plate(ctx, 110, y, W - 220, 146); fell(ctx, 26); spaced(ctx, "CATEGORIES", W / 2, y + 48, 6, "center", INK2);
      const { z, ls } = fitLines(ctx, cats, W - 300, 2, 40, 24, s => num(ctx, s, 600)); ls.forEach((l, i) => say(ctx, l, W / 2, y + 100 + i * z * 1.2, INK, "center"));
    }
    ship(ctx, 290, 1700, 0.55); serpent(ctx, 800, 1712, 0.55, true);
    title(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 318, true, { z: 80 });
    return C.ink;
  }

  // the one you couldn't put down: a treasure map. The fic is an isle; the route circles it once for every visit (up to
  // five rings) and ends at the X
  function reread(ctx, st, o, k) {
    const w = st.reread, tone = seaOf(k.id), head = "The one you couldn't put down";
    if (!w) { title(ctx, head, 318, false); return C.violet; }
    const tl = mixFit(ctx, w.t, 600, 4, 56, 32, true), by = w.a && w.a.length ? "by " + w.a.join(", ") : "", fl = (w.f || []).map(shortF).join(", ");
    const textH = tl.ls.length * tl.z * 1.1 + (by ? 50 : 0) + (fl ? 46 : 0) + 50;
    // the isle and its loops sit in the open water between the title and the count plate
    const py = 1470, top = Math.round(985 - textH / 2), rect = [250, top, 830, top + textH];
    const isl = coast(rect[0], rect[1], rect[2], rect[3], 84, "reread:" + w.t, { capes: 3, rr: 80, amp: 26, cape: 0.6 }), bb = bbox(isl.pts);
    const loops = Math.min(5, Math.max(1, w.v || 1)), ex = (bb.x0 + bb.x1) / 2, ey = (bb.y0 + bb.y1) / 2, rx = (bb.x1 - bb.x0) / 2, ry = (bb.y1 - bb.y0) / 2;
    const loopR = i => [Math.min(rx + 46 + i * 18, W / 2 - 64), Math.min(ry + 46 + i * 18, ey - 500, py - 20 - ey)];
    isles(ctx, [isl], tone, { between: () => {
      for (let i = 0; i < loops; i++) {
        const [gx, gy] = loopR(i);
        ctx.beginPath(); ctx.ellipse(ex + (i % 2 ? 5 : -5), ey + (i % 2 ? 3 : -3), gx, gy, (i - 2) * 0.01, 0, TAU);
        ctx.setLineDash([13, 11]); ctx.lineCap = "round"; ctx.strokeStyle = "rgba(251,242,220,0.8)"; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 3.4; ctx.stroke();
      }
      ctx.setLineDash([]);
    } });
    // X marks the spot, on land just under the title block
    let xx = rect[2] - 34, xy = rect[3] + 18; if (!inside(isl.pts, xx + 26, xy + 26)) { xx = W / 2 + 180; xy = rect[3] + 12; }
    decorate(ctx, isl, { keep: [[rect[0] - 10, rect[1] - 10, rect[2] + 10, rect[3] + 10], [xx - 34, xy - 34, xx + 34, xy + 34]], skip: 0.3, ms: 40, ts: 28, step: 40 });
    const tx = W / 2; let yy = top + 10 + tl.z * 0.86;
    tl.ls.forEach((l, i) => mixDraw(ctx, l, tx, yy + i * tl.z * 1.1, tl.z, true, INK, "center"));
    yy += (tl.ls.length - 1) * tl.z * 1.1 + 52;
    if (by) { const b1 = mixLines(ctx, by, 600, 1, 34, true)[0]; mixDraw(ctx, b1, tx, yy, 34, true, INK2, "center"); yy += 48; }
    if (fl) { const f1 = mixLines(ctx, fl, 600, 1, 32, false)[0]; mixDraw(ctx, f1, tx, yy, 32, false, RED, "center"); yy += 46; }
    mixDraw(ctx, `${K.fmt(w.w)} words`, tx, yy, 34, true, INK2, "center");
    xmark(ctx, xx, xy, 20);
    // a ship still going round, on the outermost loop
    const [gx, gy] = loopR(loops - 1), a = -2.05; ship(ctx, ex + Math.cos(a) * gx, ey + Math.sin(a) * gy + 6, 0.56, true);
    // the count
    const line = w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!";
    plate(ctx, 150, py, W - 300, 290);
    num(ctx, 150, 700); say(ctx, `${K.fmt(w.v)}×`, W / 2, py + 170, RED, "center", W - 360);
    const lf = mixFit(ctx, line, W - 380, 1, 44, 28, true); mixDraw(ctx, lf.ls[0], W / 2, py + 240, lf.z, true, INK, "center");
    title(ctx, head, 318, false);
    return C.violet;
  }

  // the long haul: the longest fic as a far isle, and the works in progress as an isle whose coast is still being drawn
  function longhaul(ctx, st, o, k) {
    const w = st.longest, tone = seaOf(k.id);
    if (!w) { title(ctx, "The long haul", 318, true); return C.mint; }
    const tl = mixFit(ctx, w.t, 600, 3, 50, 30, true), by = w.a && w.a.length ? "by " + w.a.join(", ") : "";
    const th = tl.ls.length * tl.z * 1.1 + (by ? 46 : 0) + 10, t1 = 830, r1 = [260, t1, 820, t1 + th];
    const wip = Math.round(st.wipShare * 100), t2 = Math.max(r1[3] + 210, 1170), r2 = [270, t2, 810, t2 + 290];
    const a = coast(r1[0], r1[1], r1[2], r1[3], 74, "long:" + w.t, { capes: 3, rr: 70, amp: 24, cape: 0.6 });
    const b = coast(r2[0], r2[1], r2[2], r2[3], 70, "wip:" + st.kind + wip, { capes: 3, rr: 80, amp: 24, cape: 0.6 }); b.o = { outline: false };
    isles(ctx, [a, b], tone, { between: () => voyage(ctx, [[160, 760], [W / 2, (r1[1] + r1[3]) / 2], [890, (r1[3] + r2[1]) / 2], [W / 2, (r2[1] + r2[3]) / 2]], "haul", { bow: 0.22 }) });
    // the finished part of the coast is inked; the rest, as much as the share of works in progress, is still dashed
    const P = b.pts, cut = Math.round(P.length * (1 - st.wipShare));
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (cut > 1) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i <= Math.min(cut, P.length - 1); i++) ctx.lineTo(P[i][0], P[i][1]); if (cut >= P.length) ctx.closePath(); ctx.stroke(); }
    if (cut < P.length) { ctx.setLineDash([9, 10]); ctx.beginPath(); ctx.moveTo(P[Math.max(0, cut)][0], P[Math.max(0, cut)][1]); for (let i = Math.max(0, cut) + 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.lineTo(P[0][0], P[0][1]); ctx.stroke(); }
    ctx.restore();
    decorate(ctx, a, { keep: [[r1[0] - 10, r1[1] - 10, r1[2] + 10, r1[3] + 10]], skip: 0.35, ms: 40, ts: 28, step: 40 });
    decorate(ctx, b, { keep: [[r2[0] - 10, r2[1] - 10, r2[2] + 10, r2[3] + 10]], skip: 0.55, ms: 36, ts: 26, step: 40 });
    let yy = t1 + tl.z * 0.86;
    tl.ls.forEach((l, i) => mixDraw(ctx, l, W / 2, yy + i * tl.z * 1.1, tl.z, true, INK, "center"));
    if (by) mixDraw(ctx, mixLines(ctx, by, 600, 1, 32, true)[0], W / 2, yy + (tl.ls.length - 1) * tl.z * 1.1 + 48, 32, true, INK2, "center");
    fell(ctx, 30); spaced(ctx, "UNCHARTED", W / 2, t2 + 20, 8, "center", INK2);
    num(ctx, 104, 700); say(ctx, `${wip}%`, W / 2, t2 + 128, RED, "center");
    const l2 = mixFit(ctx, "of your fics were still works in progress. Brave.", 540, 2, 36, 26, true); l2.ls.forEach((l, i) => mixDraw(ctx, l, W / 2, t2 + 182 + i * l2.z * 1.15, l2.z, true, INK, "center"));
    const l3 = `${K.plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, f3 = mixFit(ctx, l3, 540, 1, 30, 22, true);
    mixDraw(ctx, f3.ls[0], W / 2, t2 + 196 + l2.ls.length * l2.z * 1.15, f3.z, true, INK2, "center");
    // the number itself, in a scroll
    const yb = title(ctx, "The long haul", 318, true);
    const ly = yb + 24, lab = st.year === "all" ? "Your longest fic" : "Your longest fic this year";
    const bz = fit1(ctx, K.fmt(w.w), 620, 150, 70, s => num(ctx, s, 700)), ph = 70 + bz * 0.72 + 70;
    plate(ctx, 150, ly, W - 300, ph);
    mixDraw(ctx, lab, W / 2, ly + 56, 38, true, INK2, "center");
    num(ctx, bz, 700); say(ctx, K.fmt(w.w), W / 2 - 50, ly + 70 + bz * 0.72, RED, "center");
    const nw = (num(ctx, bz, 700), ctx.measureText(K.fmt(w.w)).width); fell(ctx, 44, true); say(ctx, w.w === 1 ? "word" : "words", W / 2 - 50 + nw / 2 + 14, ly + 70 + bz * 0.72, INK, "left");
    ship(ctx, 890, (r1[3] + r2[1]) / 2 + 30, 0.5, false);
    return C.mint;
  }

  // the months: a voyage through twelve ports, round the year and in towards the middle; each isle as big as its month
  const PORTS = [[180, 652], [470, 622], [792, 656], [902, 922], [872, 1200], [760, 1460], [466, 1494], [176, 1430], [166, 1126], [382, 890], [662, 920], [540, 1198]];
  function months(ctx, st, o, k) {
    const tone = seaOf(k.id), ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0);
    const b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0, max = Math.max(1, ...ms);
    const rad = ms.map(n => n ? 22 + 60 * Math.sqrt(n / max) : 0);
    const isl = ms.map((n, i) => n ? coast(PORTS[i][0], PORTS[i][1], PORTS[i][0], PORTS[i][1], rad[i], "port" + i + ":" + n, { capes: 1, amp: rad[i] * 0.3, min: 0.6 }) : null);
    const reefs = []; ms.forEach((n, i) => { if (!n) { const [x, y] = PORTS[i]; [[-14, 4, 9], [6, -6, 11], [18, 8, 7]].forEach(([dx, dy, rr], j) => { const c = coast(x + dx, y + dy, x + dx, y + dy, rr, "reef" + i + j, { capes: 0, amp: 2, jit: 1 }); c.sc = 0.4; reefs.push(c); }); } });
    isles(ctx, [...isl, ...reefs], tone, { between: () => voyage(ctx, PORTS, "months") });
    isl.forEach((c, i) => { if (c && rad[i] > 56) decorate(ctx, c, { ms: 28, ts: 22, step: 28, skip: 0.4, keep: [[PORTS[i][0] - 84, PORTS[i][1] + rad[i] * 0.42, PORTS[i][0] + 84, PORTS[i][1] + 300]] }); });
    ms.forEach((n, i) => {
      const [x, y] = PORTS[i], top = n ? y + rad[i] * 0.5 + 4 : y + 22, busy = i === b && n > 0, cs = K.fmt(n), ph = 94;
      num(ctx, 44, 700); const pw = Math.max(150, Math.min(196, ctx.measureText(cs).width + 34));
      if (busy) flag(ctx, x + 4, y - rad[i] * 0.15, 64);
      plate(ctx, x - pw / 2, top, pw, ph, { line: busy ? RED : INK });
      fell(ctx, 26); spaced(ctx, K.MONTHS[i].toUpperCase(), x, top + 36, 5, "center", busy ? RED : INK);
      fit1(ctx, cs, pw - 22, 44, 28, s => num(ctx, s, 700)); say(ctx, cs, x, top + 80, busy ? RED : INK, "center");
    });
    title(ctx, st.year === "all" ? "Your reading months" : "Your reading year", 318, true);
    const sub = `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`;
    notePlate(ctx, sub, 418, { z: 36, max: 2 });
    foot(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."));
    return C.paper;
  }

  // the reader type: a land named for it, and the explorer's journal entry on a plate
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), writer = st.kind === "writer", tone = seaOf(k.id);
    const nf = fitLines(ctx, name, 660, 3, 120, 56, s => fell(ctx, s)), top = 540, nh = 62 + nf.ls.length * nf.z * 0.98, r1 = [210, top, 870, top + nh];
    const isl = coast(r1[0], r1[1], r1[2], r1[3], 104, "type:" + t.id + st.kind, { capes: 4, rr: 100, amp: 32, cape: 0.7 });
    isles(ctx, [isl], tone);
    decorate(ctx, isl, { keep: [[r1[0] - 10, r1[1] - 16, r1[2] + 10, r1[3] + 14]], skip: 0.3, ms: 46, ts: 30, step: 44 });
    fell(ctx, 50, true); say(ctx, "The", W / 2, top + 40, INK2, "center");
    fell(ctx, nf.z); nf.ls.forEach((l, i) => say(ctx, l, W / 2, top + 62 + nf.z * 0.78 + i * nf.z * 0.98, INK, "center"));
    // the journal
    const jy = bbox(isl.pts).y1 + 70, lf = mixFit(ctx, t.line, 760, 4, 42, 28, true), tr = t.traits.length ? `With a side of: ${t.traits.join(", ")}` : "";
    const trf = tr ? mixFit(ctx, tr, 760, 2, 34, 24, true) : null, jh = 70 + lf.ls.length * lf.z * 1.22 + (trf ? 30 + trf.ls.length * trf.z * 1.22 : 0) + 30;
    plate(ctx, 110, jy, W - 220, jh);
    fell(ctx, 24); spaced(ctx, writer ? "FROM THE CHART-MAKER'S JOURNAL" : "FROM THE EXPLORER'S JOURNAL", W / 2, jy + 46, 5, "center", INK2);
    let yy = jy + 70 + lf.z * 0.8; lf.ls.forEach((l, i) => mixDraw(ctx, l, W / 2, yy + i * lf.z * 1.22, lf.z, true, INK, "center"));
    if (trf) { yy += (lf.ls.length - 1) * lf.z * 1.22 + 30 + trf.z * 1.1; trf.ls.forEach((l, i) => mixDraw(ctx, l, W / 2, yy + i * trf.z * 1.22, trf.z, true, RED, "center")); }
    const free = 1780 - (jy + jh);
    if (free > 230) compass(ctx, W / 2, jy + jh + free / 2 + 20, Math.min(110, free / 2 - 40));
    title(ctx, writer ? "Your writer type" : "Your reader type", 318, true);
    return C.coral;
  }

  // the summary: the whole year as a gazetteer written across one big land
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", yr = st.year, tone = seaOf(k.id);
    const head = yr === "all" ? (writer ? "A writing life in one work" : "A reading history in one work") : (writer ? `A ${yr} of writing in one work` : `A ${yr} in one work`);
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    const rows = [["RATING", topR && topR.n ? topR.name : ""], ["FANDOMS", st.fandoms.slice(0, 4).map(f => f.short).join(", ")], ["RELATIONSHIPS", st.ships.slice(0, 3).map(s => s.name).join(", ")],
      ["CHARACTERS", st.chars.slice(0, 4).map(s => s.name).join(", ")], ["ADDITIONAL TAGS", st.tags.slice(0, 6).map(s => s.name).join(", ")]].filter(r => r[1]);
    const L = 200, R = 880, vw = R - L, vz = 33, lh = 40;
    const vals = rows.map(([key, v]) => [key, mixLines(ctx, v, vw, key === "RATING" ? 1 : 3, vz, true)]);
    const nameS = `${o.user ? o.user + "'s" : "My"} ${yr === "all" ? "AO3" : yr}`, nf = mixFit(ctx, nameS, vw, 2, 60, 34, false);
    const typeS = (writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, "");
    const stats = writer ? [["WORKS", K.fmt(st.works)], ["WORDS", K.fmt(st.words)], [yr === "all" ? "HITS" : "HITS, ALL-TIME", K.fmt(st.hits)], [yr === "all" ? "KUDOS" : "KUDOS, ALL-TIME", K.fmt(st.kudos)]]
      : [["WORKS", K.fmt(st.works)], ["WORDS", K.fmt(st.words)], [K.lx("VISITS"), K.fmt(st.visits)], ["FANDOMS", K.fmt(st.fandoms.length)]];
    const rowsH = vals.reduce((a, [, ls]) => a + 34 + ls.length * lh + 18, 0), hTot = rowsH + 70 + nf.ls.length * nf.z * 1.05 + 56 + 50 + 230;
    const top = Math.max(452, 1100 - hTot / 2 - 20), rect = [L, top, R, top + hTot];
    const isl = coast(rect[0], rect[1], rect[2], rect[3], 76, "summary:" + st.kind + rows.length, { capes: 4, rr: 110, amp: 22, cape: 0.5 });
    isles(ctx, [isl], tone);
    decorate(ctx, isl, { keep: [[L - 16, top - 12, R + 16, top + hTot + 10]], skip: 0.35, ms: 38, ts: 26, step: 38 });
    let y = top;
    vals.forEach(([key, ls]) => {
      fell(ctx, 23); spaced(ctx, key, L, y + 24, 4, "left", RED);
      ls.forEach((l, i) => mixDraw(ctx, l, L, y + 34 + (i + 1) * lh - 8, vz, true, INK, "left"));
      y += 34 + ls.length * lh + 18;
    });
    // a rule with a small compass in it
    y += 26; ctx.strokeStyle = INK2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(W / 2 - 46, y); ctx.moveTo(W / 2 + 46, y); ctx.lineTo(R, y); ctx.stroke();
    compass(ctx, W / 2, y, 34, { n: false }); y += 44;
    nf.ls.forEach((l, i) => mixDraw(ctx, l, L, y + nf.z * 0.8 + i * nf.z * 1.05, nf.z, false, INK, "left"));
    y += nf.ls.length * nf.z * 1.05 + 26;
    const tf = mixFit(ctx, typeS, vw, 1, 36, 24, true); mixDraw(ctx, tf.ls[0], L, y + 20, tf.z, true, INK2, "left"); y += 70;
    stats.forEach(([key, v], i) => {
      const x = L + (i % 2) * (vw / 2), yy = y + Math.floor(i / 2) * 112;
      fell(ctx, 22); spaced(ctx, key, x, yy, 4, "left", INK2);
      fit1(ctx, v, vw / 2 - 20, 54, 32, s => num(ctx, s, 700)); say(ctx, v, x, yy + 60, INK, "left");
    });
    title(ctx, head, 318, true, { z: 70 });
    return C.lilac;
  }

  // writer cards with one work: the work as an isle with its keep, the number on a plate
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
  function workCard(ctx, st, k, head, w, big, unit, line, note) {
    const tone = seaOf(k.id), tl = mixFit(ctx, w.t, 600, 3, 54, 32, true), fl = fandomLine(w);
    const th = tl.ls.length * tl.z * 1.1 + (fl ? 48 : 0) + 10, top = 600, r1 = [250, top, 830, top + th];
    const isl = coast(r1[0], r1[1], r1[2], r1[3], 92, "work:" + w.t, { capes: 3, rr: 80, amp: 26, cape: 0.6 });
    isles(ctx, [isl], tone);
    decorate(ctx, isl, { keep: [[r1[0] - 10, r1[1] - 12, r1[2] + 10, r1[3] + 12]], skip: 0.3, ms: 42, ts: 28, step: 40 });
    const bb = bbox(isl.pts); keep(ctx, bb.x1 - 80, bb.y1 - 34, 80);
    let yy = top + tl.z * 0.86; tl.ls.forEach((l, i) => mixDraw(ctx, l, W / 2, yy + i * tl.z * 1.1, tl.z, true, INK, "center"));
    if (fl) mixDraw(ctx, mixLines(ctx, fl, 600, 1, 32, false)[0], W / 2, yy + (tl.ls.length - 1) * tl.z * 1.1 + 52, 32, false, RED, "center");
    const py = Math.max(bb.y1 + 90, 1100), bz = fit1(ctx, big, 620, 170, 70, s => num(ctx, s, 700)), lf = mixFit(ctx, line, W - 380, 2, 36, 24, true);
    const ph = 50 + bz * 0.72 + 70 + lf.ls.length * lf.z * 1.2 + 30;
    plate(ctx, 150, py, W - 300, ph);
    num(ctx, bz, 700); say(ctx, big, W / 2, py + 50 + bz * 0.72, RED, "center");
    mixDraw(ctx, unit, W / 2, py + 50 + bz * 0.72 + 58, 46, true, INK, "center");
    lf.ls.forEach((l, i) => mixDraw(ctx, l, W / 2, py + 50 + bz * 0.72 + 120 + i * lf.z * 1.2, lf.z, true, INK2, "center"));
    if (py - bb.y1 > 190) ship(ctx, 800, py - 34, 0.6, true);
    if (py + ph < 1560) compass(ctx, 200, Math.min(1640, py + ph + 120), 80);
    foot(ctx, note);
    title(ctx, head, 318, false);
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits; if (!w) { title(ctx, "Your most-read work", 318, false); return C.violet; }
    workCard(ctx, st, k, "Your most-read work", w, K.fmt(w.h), w.h === 1 ? "hit" : "hits", `${K.fmt(w.k)} kudos · ${K.plural(w.cm, "comment thread")} · ${K.plural(w.b, "bookmark")}`,
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`);
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved; if (!w) { title(ctx, "The one they loved most", 318, false); return C.coral; }
    workCard(ctx, st, k, "The one they loved most", w, String(Math.round(w.k / w.h * 1000) / 10), "kudos per 100 hits", `Across all the works on these cards, it was ${st.kph}.`, "Works with fewer than 100 hits are left out.");
    return C.coral;
  }

  F.addStyle("map", {
    label: "Fantasy Map",
    files: [["IM Fell English", "IMFellEnglish-Regular.ttf", { weight: "400" }], ["IM Fell English", "IMFellEnglish-Italic.ttf", { weight: "400", style: "italic" }],
      ["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }]],
    // ink and violet are dark (sepia ink, deep sea); the light slots are parchment and pale washes; hot is the route red
    c: { ink: "#33251a", violet: "#2f5560", paper: "#f6ecd2", sun: "#f0dba6", coral: "#efc9b0", mint: "#d5e3c4", lilac: "#e2e8e4", hot: "#a3361e" },
    // IM Fell has only a 400 face: always ask for 400, so nothing gets a fake bold (the PREVIEW stamp asks for 800)
    font(size, weight, role, italic) { return role === "serif" || italic ? `italic 400 ${Math.round(size * 1.05)}px ${FELL}` : `400 ${Math.round(size * 1.05)}px ${FELL}`; },
    heading(ctx, str, y, k, one) { return title(ctx, str, y, one); },
    frame(ctx, k) { seaField(ctx, k); neatline(ctx); progress(ctx, k); headline(ctx, k.head, 160); footer(ctx, k); },
    mark() {},
    panel(ctx, x, y, w, h) { plate(ctx, x, y, w, h); },
    rank(ctx, list, y, fg, accent, o, k) { return chain(ctx, list, y, o, k); },
    cards: {
      cover, numbers, fandoms: fandomsCard("fic", "Where you lived"), ships: shipsCard("fic", "The ships you sailed"), characters: charsCard("fic", "Who you kept coming back to"),
      tags, ratings, reread, longhaul, months, type, summary,
      wcover: cover, wwords, wreach, wtop, wloved, wfandoms: fandomsCard("work", "Where you wrote"), wships: shipsCard("work", "The ships you wrote"), wchars: charsCard("work", "Who you wrote about"), wsummary: summary
    }
  });
})();
