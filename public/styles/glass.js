/* Stained Glass: every card is a lit stained-glass window. Thick lead came divides it into irregular panes of jewel
   glass (ruby, sapphire, emerald, amber, amethyst) with light glowing through: a border of shards round one calm pane of
   tinted glass that holds the words, under a shallow pointed arch. Headings sit on leaded parchment inscription bands,
   names on plaques and scrolls; the cover is a gothic window with a rose in its head, the months a twelve-petal rose
   lit by each month's count, the ratings five lancets filled with light, the tags a leaded mosaic of tag panes.
   Generic geometric and floral tracery only: no figures, no real church's window. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const SERIF = "Fraunces, Literata, 'Bricolage Grotesque', Georgia, serif", BODY = "Literata, 'Bricolage Grotesque', Georgia, serif";
  const LEAD = "#17141c", INK = "#1b1622", PARCH = "#f6ead0", LIGHT = "#ffd86e", ON_JEWEL = "#fff8e6";
  // jewel glass: [deep, lit]
  const J = { ruby: ["#8c0f27", "#f0566b"], sapphire: ["#123a91", "#5c9cf3"], emerald: ["#0b5f3d", "#48d18f"], amber: ["#ad5f08", "#ffd361"],
    amethyst: ["#4c1b78", "#b27ce8"], clear: ["#7c97a1", "#eef8f4"], smoke: ["#1c1e2c", "#454c68"] };
  const MIXED = ["sapphire", "ruby", "sapphire", "ruby", "emerald", "amber", "amethyst", "clear", "sapphire", "amber"];
  const keys = list => (p, i, r) => J[list[Math.floor(r() * list.length)]];
  const dark = c => c === C.ink || c === C.violet;
  // the calm pane: from x FX0 to FX1, from the arch (FY0 at the sides, APEX in the middle) down to FY1
  const FX0 = 72, FX1 = W - 72, FY0 = 236, FY1 = 1752, APEX = 158;

  // ── geometry: convex panes, cut again and again across their long side ──
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function area(p) { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], s = p[(i + 1) % p.length]; a += q[0] * s[1] - s[0] * q[1]; } return Math.abs(a) / 2; }
  function bbox(p) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return [a, b, c, d]; }
  function cut(p, px, py, nx, ny) {
    const A = [], B = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], da = (a[0] - px) * nx + (a[1] - py) * ny, db = (b[0] - px) * nx + (b[1] - py) * ny;
      (da >= 0 ? A : B).push(a);
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; A.push(q); B.push(q); }
    }
    return [A, B];
  }
  function shatter(p, minA, r, out) {
    const ar = area(p);
    if (ar <= minA) { out.push(p); return out; }
    const [x0, y0, x1, y1] = bbox(p), cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
    for (let t = 0; t < 4; t++) {
      const ang = (x1 - x0 >= y1 - y0 ? 0 : Math.PI / 2) + (r() - 0.5) * 1.1;
      const [A, B] = cut(p, cx + (r() - 0.5) * (x1 - x0) * 0.3, cy + (r() - 0.5) * (y1 - y0) * 0.3, Math.cos(ang), Math.sin(ang));
      if (A.length >= 3 && B.length >= 3 && Math.min(area(A), area(B)) > ar * 0.22) { shatter(A, minA, r, out); shatter(B, minA, r, out); return out; }
    }
    out.push(p); return out;
  }
  function sectorPoly(cx, cy, r0, r1, a0, a1) {
    const n = Math.max(2, Math.ceil((a1 - a0) * r1 / 36)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); }
    if (r0 > 0) for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); } else p.push([cx, cy]);
    return p;
  }
  function trace(ctx, p) { ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); }

  // ── glass ──
  // each pane is brightest where the light comes through it, deeper toward its lead; some carry a streak or a glint
  function fillPanes(ctx, list, r, pick, quiet) {
    list.forEach((p, i) => {
      const [x0, y0, x1, y1] = bbox(p), w = x1 - x0, h = y1 - y0, j = pick(p, i, r), t = j[2] == null ? 0.6 + r() * 0.35 : j[2];
      const gx = x0 + w * (0.25 + r() * 0.5), gy = y0 + h * (0.2 + r() * 0.5);
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * (0.75 + r() * 0.4));
      g.addColorStop(0, K.mix(j[0], j[1], t)); g.addColorStop(1, j[0]);
      ctx.beginPath(); trace(ctx, p); ctx.fillStyle = g; ctx.fill();
      if (quiet) return; // panes that carry text get no streaks or glints
      if (r() < 0.4 && w > 34 && h > 34) {
        ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 2 + r() * 4; ctx.lineCap = "round"; ctx.beginPath();
        const sx = x0 + r() * w; ctx.moveTo(sx - h * 0.4, y1); ctx.quadraticCurveTo(sx + (r() - 0.5) * w * 0.6, (y0 + y1) / 2, sx + h * 0.4, y0); ctx.stroke(); ctx.restore();
      }
      if (r() < 0.22 && w > 24 && h > 24) {
        const hx = x0 + w * (0.25 + r() * 0.2), hy = y0 + h * (0.22 + r() * 0.2), rr = 6 + r() * Math.min(14, w * 0.2);
        const gg = ctx.createRadialGradient(hx, hy, 0, hx, hy, rr); gg.addColorStop(0, "rgba(255,255,255,0.75)"); gg.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = gg; ctx.fillRect(hx - rr, hy - rr, 2 * rr, 2 * rr);
      }
    });
  }
  // the came: a soft shadow on the glass beside it, the lead, and a faint sheen down its middle
  function leadPanes(ctx, list, lw) {
    ctx.save(); ctx.beginPath(); list.forEach(p => trace(ctx, p)); ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(0,0,0,0.24)"; ctx.lineWidth = lw * 2.4; ctx.stroke();
    ctx.strokeStyle = LEAD; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.1)"; ctx.lineWidth = Math.max(1.2, lw * 0.2); ctx.stroke();
    ctx.restore();
  }
  function glassPanes(ctx, list, r, pick, lw, quiet) { fillPanes(ctx, list, r, pick, quiet); leadPanes(ctx, list, lw); }
  // a region filled with shards: clip() builds the region's path
  function mosaic(ctx, clip, box, minA, r, pick, lw, keep) {
    let list = shatter(rect(...box), minA, r, []); if (keep) list = list.filter(keep);
    ctx.save(); clip(); ctx.clip(); glassPanes(ctx, list, r, pick, lw); ctx.restore();
    return list;
  }
  // one calm pane (parchment or tinted glass) in its lead
  function calm(ctx, x, y, w, h, fill, lw, path) {
    const d = isDarkHex(fill), g = ctx.createRadialGradient(x + w * 0.42, y + h * 0.3, 0, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.75);
    if (d) { g.addColorStop(0, K.mix(fill, "#6f9cf0", 0.3)); g.addColorStop(1, K.mix(fill, "#000000", 0.18)); }
    else { g.addColorStop(0, K.mix(fill, "#ffffff", 0.6)); g.addColorStop(0.7, fill); g.addColorStop(1, K.mix(fill, "#7a5a30", 0.1)); }
    ctx.beginPath(); if (path) path(); else ctx.rect(x, y, w, h); ctx.fillStyle = g; ctx.fill();
    if (lw) { ctx.lineJoin = "round"; ctx.strokeStyle = LEAD; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function isDarkHex(c) { return K.contrast(c, "#ffffff") > 4.5 && K.contrast(c, "#000000") < 5; }
  // a jewel pane calm enough to carry light text: as much glow as the text's contrast allows
  function calmJewel(j, txt, need) { let t = 0.42; while (t > 0 && K.contrast(txt, K.mix(j[0], j[1], t)) < need) t -= 0.03; return [j[0], j[1], Math.max(0, t)]; }

  // a pointed arch: two arcs meeting at (mid, top), springing at sp, straight sides down to bot
  function archPath(ctx, x0, x1, top, sp, bot) {
    const a = (x1 - x0) / 2, hh = sp - top, rad = Math.max(a, (a * a + hh * hh) / (2 * a));
    ctx.beginPath(); ctx.moveTo(x0, bot); ctx.lineTo(x0, sp);
    ctx.arc(x0 + rad, sp, rad, Math.PI, Math.atan2(-hh, a - rad)); ctx.arc(x1 - rad, sp, rad, Math.atan2(-hh, rad - a), 0);
    ctx.lineTo(x1, bot); ctx.closePath();
  }
  // the same pointed arch as a point test (inside both arcs above the springline), so no path or transform is involved
  function inArch(x, y, x0, x1, top, sp, bot) {
    if (x < x0 || x > x1 || y > bot) return false;
    if (y >= sp) return true;
    const a = (x1 - x0) / 2, hh = sp - top, rad = Math.max(a, (a * a + hh * hh) / (2 * a));
    return Math.hypot(x - (x0 + rad), y - sp) <= rad && Math.hypot(x - (x1 - rad), y - sp) <= rad;
  }
  function fieldPath(ctx) {
    ctx.beginPath(); ctx.moveTo(FX0, FY1); ctx.lineTo(FX0, FY0);
    ctx.bezierCurveTo(FX0 + 30, FY0 - 50, W / 2 - 170, APEX + 12, W / 2, APEX);
    ctx.bezierCurveTo(W / 2 + 170, APEX + 12, FX1 - 30, FY0 - 50, FX1, FY0);
    ctx.lineTo(FX1, FY1); ctx.closePath();
  }
  // a quatrefoil: four round lobes about a centre
  function quatrefoil(ctx, x, y, s, j, r, inner) {
    const d = s * 0.45, rl = s * 0.55, t = (d + Math.sqrt(2 * rl * rl - d * d)) / 2, phi = Math.atan2(t, t - d);
    ctx.beginPath();
    for (let q = 0; q < 4; q++) { const th = q * Math.PI / 2 + Math.PI / 4; ctx.arc(x + Math.cos(th) * d, y + Math.sin(th) * d, rl, th - phi, th + phi); }
    ctx.closePath();
    const g = ctx.createRadialGradient(x - s * 0.2, y - s * 0.25, 0, x, y, s); g.addColorStop(0, K.mix(j[0], j[1], 0.85)); g.addColorStop(1, j[0]);
    ctx.fillStyle = g; ctx.fill(); ctx.lineJoin = "round"; ctx.strokeStyle = LEAD; ctx.lineWidth = Math.max(5, s * 0.12); ctx.stroke();
    if (inner) { ctx.beginPath(); ctx.arc(x, y, s * 0.26, 0, Math.PI * 2); const g2 = ctx.createRadialGradient(x - s * 0.08, y - s * 0.08, 0, x, y, s * 0.26); g2.addColorStop(0, inner[1]); g2.addColorStop(1, inner[0]); ctx.fillStyle = g2; ctx.fill(); ctx.lineWidth = Math.max(4, s * 0.08); ctx.stroke(); }
  }
  function glint(ctx, x, y, rr) { const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
  // a round jewel (cabochon) in its lead
  function cabochon(ctx, x, y, rad, j, lw) {
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(x - rad * 0.35, y - rad * 0.35, 0, x, y, rad); g.addColorStop(0, K.mix(j[1], "#ffffff", 0.35)); g.addColorStop(0.5, K.mix(j[0], j[1], 0.6)); g.addColorStop(1, j[0]);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = LEAD; ctx.lineWidth = lw || 6; ctx.stroke();
  }
  // a parchment roundel with a jewel ring, for numbers that sit on glass
  function medallion(ctx, x, y, rad, j) {
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fillStyle = LEAD; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, rad - 4, 0, Math.PI * 2); const g = ctx.createRadialGradient(x, y, rad * 0.6, x, y, rad); g.addColorStop(0, K.mix(j[0], j[1], 0.7)); g.addColorStop(1, j[0]); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, rad - 13, 0, Math.PI * 2); const p = ctx.createRadialGradient(x - rad * 0.2, y - rad * 0.3, 0, x, y, rad); p.addColorStop(0, "#fffdf6"); p.addColorStop(1, PARCH);
    ctx.fillStyle = p; ctx.fill(); ctx.strokeStyle = LEAD; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.stroke();
  }
  // a parchment scroll: a band with its ends rolled under
  function scroll(ctx, x, y, w, h) {
    const e = 30;
    [[x - e + 6, 1], [x + w - 6, -1]].forEach(([ex, s]) => {
      ctx.beginPath(); ctx.moveTo(ex + (s > 0 ? e : 0), y + 14); ctx.lineTo(ex + (s > 0 ? 0 : e), y + 22); ctx.lineTo(ex + (s > 0 ? 0 : e), y + h + 14); ctx.lineTo(ex + (s > 0 ? e : 0), y + h + 6); ctx.closePath();
      ctx.fillStyle = "#cdb487"; ctx.fill(); ctx.lineJoin = "round"; ctx.strokeStyle = LEAD; ctx.lineWidth = 7; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(ex + (s > 0 ? 6 : e - 6), y + h + 10, 9, 13, 0, 0, Math.PI * 2); ctx.fillStyle = "#b99a68"; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    });
    calm(ctx, x, y, w, h, PARCH, 8);
  }
  function centred(ctx, str, x, y, maxW) { const a = ctx.textAlign; ctx.textAlign = "center"; ctx.fillText(str, x, y, maxW); ctx.textAlign = a; }
  function shrink(ctx, str, maxW, size, weight, fam, min) { let s = size; ctx.font = `${weight} ${s}px ${fam}`; while (ctx.measureText(str).width > maxW && s > min) { s -= 2; ctx.font = `${weight} ${s}px ${fam}`; } return s; }

  // ── chrome ──
  function frame(ctx, k) {
    const r = K.rng("glass:" + k.id + ":" + k.st.kind), d = dark(k.bg);
    ctx.fillStyle = LEAD; ctx.fillRect(0, 0, W, H);
    const list = [];
    shatter(rect(0, 0, FX0, H), 7400, r, list); shatter(rect(FX1, 0, W - FX1, H), 7400, r, list);
    shatter(rect(FX0, 0, FX1 - FX0, FY0 + 4), 9800, r, list); shatter(rect(FX0, FY1, FX1 - FX0, H - FY1), 9800, r, list);
    glassPanes(ctx, list, r, keys(MIXED), 10);
    ctx.save(); fieldPath(ctx); ctx.clip(); fieldGlass(ctx, k.bg, d, r); ctx.restore();
    fieldPath(ctx); ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 30; ctx.stroke(); ctx.strokeStyle = LEAD; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.1)"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = LEAD; ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);
    progress(ctx, k); headline(ctx, k); footer(ctx, k);
  }
  // the big pane: tinted glass lit from behind, with long streaks and a few seed bubbles
  function fieldGlass(ctx, bg, d, r) {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, 720, 40, W / 2, 900, 1250);
    if (d) { g.addColorStop(0, K.mix(bg, bg === C.ink ? "#4f86e8" : "#c0569f", 0.3)); g.addColorStop(0.55, bg); g.addColorStop(1, K.mix(bg, "#000000", 0.35)); }
    else { g.addColorStop(0, K.mix(bg, "#ffffff", 0.66)); g.addColorStop(0.6, K.mix(bg, "#ffffff", 0.2)); g.addColorStop(1, K.mix(bg, "#6b4a2a", 0.1)); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "#ffffff";
    for (let i = 0; i < 7; i++) {
      const x = r() * W; ctx.globalAlpha = d ? 0.03 + r() * 0.03 : 0.14 + r() * 0.12; ctx.lineWidth = 30 + r() * 130;
      ctx.beginPath(); ctx.moveTo(x - 420, H + 60); ctx.quadraticCurveTo(x + (r() - 0.5) * 300, H / 2, x + 420, -60); ctx.stroke();
    }
    ctx.lineWidth = 1.3; ctx.strokeStyle = d ? "rgba(255,255,255,0.5)" : "rgba(90,60,30,0.5)";
    for (let i = 0; i < 46; i++) { ctx.globalAlpha = 0.25 + r() * 0.3; const s = 1.5 + r() * 3.5; ctx.beginPath(); ctx.ellipse(FX0 + r() * (FX1 - FX0), FY0 + r() * (FY1 - FY0), s * 1.6, s, 0.3, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  // progress: a row of round jewels, lit for the cards seen so far
  function progress(ctx, k) {
    const n = k.total, step = n > 12 ? 34 : 38, x0 = W / 2 - (n - 1) * step / 2;
    for (let i = 0; i < n; i++) cabochon(ctx, x0 + i * step, 42, 12, i <= k.idx ? J.amber : J.smoke, 6);
  }
  // the headline is user data: one line, shrunk to fit; past a point it takes two lines rather than getting tiny
  function headline(ctx, k) {
    let s = shrink(ctx, k.head, 820, 32, "italic", BODY, 25), ls = [k.head];
    if (ctx.measureText(k.head).width > 820) {
      for (s = 28; s > 16; s -= 1) { ctx.font = `italic ${s}px ${BODY}`; ls = K.lines(ctx, k.head, 820, 9); if (ls.length <= 2 && k.head.split(" ").every(w => ctx.measureText(w).width <= 820)) break; }
      ls = K.lines(ctx, k.head, 820, 2);
    }
    const tw = Math.min(820, Math.max(...ls.map(l => ctx.measureText(l).width))), pw = Math.max(420, tw + 84), x = (W - pw) / 2, lh = Math.round(s * 1.2), h = ls.length > 1 ? lh * 2 + 20 : 62;
    calm(ctx, x, 70, pw, h, PARCH, 9);
    ctx.fillStyle = INK; ls.forEach((l, i) => centred(ctx, l, W / 2, 70 + h / 2 + s * 0.34 + (i - (ls.length - 1) / 2) * lh, 820));
  }
  function footer(ctx, k) {
    const clean = k.opts.clean, str = clean ? "FicWrapped" : "ficwrapped.yansquared.com";
    ctx.font = clean ? `600 28px ${SERIF}` : `600 36px ${SERIF}`;
    const pw = ctx.measureText(str).width + 96, h = clean ? 58 : 76, y = 1838 - h / 2;
    calm(ctx, (W - pw) / 2, y, pw, h, PARCH, 10);
    ctx.fillStyle = INK; centred(ctx, str, W / 2, y + h / 2 + (clean ? 10 : 12));
  }

  // a card title: capitals on a leaded parchment band across the window, with a row of jewel beads under it
  function heading(ctx, str, y, k, one) {
    const keep = ctx.fillStyle, max = one ? 1 : 2, cap = String(str).toUpperCase(), mw = W - 2 * M;
    let size = 78;
    for (;;) { ctx.font = `700 ${size}px ${SERIF}`; if (K.lines(ctx, cap, mw, 9).length <= max || size <= 44) break; size -= 2; }
    const ls = K.lines(ctx, cap, mw, max), lh = Math.round(size * 1.08), top = Math.round(y - size * 0.72 - 28), bot = Math.round(y + (ls.length - 1) * lh + 24);
    band(ctx, top, bot, K.rng("band" + str));
    ctx.fillStyle = INK; ctx.font = `700 ${size}px ${SERIF}`; ls.forEach((l, i) => ctx.fillText(l, M, y + i * lh, mw));
    ctx.fillStyle = keep;
    return bot + 18;
  }
  function band(ctx, top, bot, r) {
    const beads = [], bh = 18, n = 14, w = (FX1 - FX0) / n;
    for (let i = 0; i < n; i++) beads.push(rect(FX0 + i * w, bot, w, bh));
    glassPanes(ctx, beads, r, (p, i) => J[["ruby", "sapphire", "amber", "sapphire"][i % 4]], 6);
    calm(ctx, FX0, top, FX1 - FX0, bot - top, PARCH, 0);
    ctx.strokeStyle = LEAD; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(FX0, top); ctx.lineTo(FX1, top); ctx.moveTo(FX0, bot); ctx.lineTo(FX1, bot); ctx.moveTo(FX0, bot + bh); ctx.lineTo(FX1, bot + bh); ctx.stroke();
  }

  // panels: a calm pane in lead; a sticker also gets a border of jewel beads
  function panel(ctx, x, y, w, h, fill, rr, shadow) {
    const r = K.rng("panel" + Math.round(x) + ":" + Math.round(y) + ":" + Math.round(w));
    if (!shadow) { calm(ctx, x, y, w, h, fill, 10); return; }
    const b = 22, segs = [], run = len => { const n = Math.max(1, Math.round(len / 86)); return Array.from({ length: n }, (_, i) => [i * len / n, len / n]); };
    [[x, y], [x + w - b, y], [x, y + h - b], [x + w - b, y + h - b]].forEach(([a, c]) => segs.push(rect(a, c, b, b)));
    run(w - 2 * b).forEach(([o, l]) => { segs.push(rect(x + b + o, y, l, b)); segs.push(rect(x + b + o, y + h - b, l, b)); });
    run(h - 2 * b).forEach(([o, l]) => { segs.push(rect(x, y + b + o, b, l)); segs.push(rect(x + w - b, y + b + o, b, l)); });
    glassPanes(ctx, segs, r, (p, i) => J[i < 4 ? "amber" : ["ruby", "sapphire"][Math.floor((i - 4) / 2) % 2]], 6);
    calm(ctx, x + b, y + b, w - 2 * b, h - 2 * b, fill, 7);
    ctx.strokeStyle = LEAD; ctx.lineWidth = 10; ctx.strokeRect(x, y, w, h);
  }

  // ranked lists: a numbered roundel, the name, a leaded strip of glass as long as the count, the count
  const STRIP = ["ruby", "sapphire", "emerald", "amber", "amethyst"];
  function strip(ctx, x, y, w, h, i, r) {
    const n = Math.max(1, Math.round(w / 78)), segs = [];
    for (let s = 0; s < n; s++) segs.push(rect(x + s * w / n, y, w / n, h));
    glassPanes(ctx, segs, r, (p, s) => J[STRIP[(i + s) % STRIP.length]], 6);
  }
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n), max = items[0] ? items[0].n : 1, r = K.rng("rank:" + (k ? k.id : "") + items.length);
    items.forEach((x, i) => {
      medallion(ctx, M + 34, y + 34, 38, J[STRIP[i % STRIP.length]]);
      ctx.fillStyle = INK; ctx.font = `700 34px ${SERIF}`; centred(ctx, String(i + 1), M + 34, y + 46);
      ctx.fillStyle = fg; ctx.font = `600 ${Math.round(o.size * 0.92)}px ${SERIF}`;
      const ty = K.text(ctx, o.label(x), M + 100, y + 50, W - 2 * M - 100, Math.round(o.size * 1.08), 2);
      strip(ctx, M + 100, ty - 22, Math.max(60, (W - 2 * M - 100) * x.n / max), 28, i, r);
      ctx.fillStyle = fg; ctx.font = `italic 34px ${BODY}`; ctx.fillText(`${K.fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`, M + 100, ty + 46);
      y = ty + 98;
    });
    ctx.fillStyle = fg;
    return y;
  }

  // ── the cover: a gothic window, a rose in its head, the words on a scroll and plaques below ──
  function rose(ctx, cx, cy, R, o) {
    const r = o.r, n = 12, step = Math.PI * 2 / n, rim = o.rim, rh = o.hub, ro = o.ro, rr = R - rim - ro - 8, rp = rr - ro - 2, base = -Math.PI / 2;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = LEAD; ctx.fill();
    const rimP = [], sp = [], mid = (rh + R - rim) / 2;
    for (let i = 0; i < 24; i++) rimP.push(sectorPoly(cx, cy, R - rim, R, base + i * step / 2, base + (i + 1) * step / 2));
    for (let i = 0; i < n; i++) { const a0 = base + (i - 0.5) * step, a1 = a0 + step; sp.push(sectorPoly(cx, cy, rh, mid, a0, a1), sectorPoly(cx, cy, mid, R - rim, a0, a1)); }
    glassPanes(ctx, rimP, r, (p, i) => J[i % 2 ? "ruby" : "amber"], 7);
    glassPanes(ctx, sp, r, o.spandrel, 7);
    for (let i = 0; i < n; i++) {
      const L = rp - rh, um = rh + L * 0.5, wm = um * step * 0.36, w0 = rh * step * 0.3, c = o.petal(i);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(base + i * step); ctx.beginPath();
      ctx.moveTo(rh - 6, -w0); ctx.bezierCurveTo(rh + L * 0.35, -wm * 1.3, rh + L * 0.75, -wm * 0.9, rp, 0); ctx.bezierCurveTo(rh + L * 0.75, wm * 0.9, rh + L * 0.35, wm * 1.3, rh - 6, w0); ctx.closePath();
      const g = ctx.createRadialGradient(rh + L * 0.5, 0, 0, rh + L * 0.5, 0, L * 0.62); g.addColorStop(0, K.mix(c[0], c[1], c[2])); g.addColorStop(1, c[0]);
      ctx.fillStyle = g; ctx.fill(); ctx.lineJoin = "round"; ctx.strokeStyle = LEAD; ctx.lineWidth = o.lw || 7; ctx.stroke();
      if (c[3]) glint(ctx, rh + L * 0.42, -wm * 0.25, Math.min(26, wm * 0.8));
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(cx, cy, rh, 0, Math.PI * 2); ctx.fillStyle = K.mix(J.sapphire[0], "#000000", 0.2); ctx.fill(); ctx.strokeStyle = LEAD; ctx.lineWidth = 8; ctx.stroke();
    quatrefoil(ctx, cx, cy, rh * 0.86, J.amber, r, J.ruby);
    for (let i = 0; i < n; i++) { const a = base + i * step; o.roundel(i, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, ro); }
    ctx.strokeStyle = LEAD; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R - rim, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  }
  function cover(ctx, st, o, k) {
    const r = K.rng("cover:" + st.kind), writer = st.kind === "writer";
    const x0 = M, x1 = W - M, top = 252, sp = 770, bot = 1712, win = () => archPath(ctx, x0, x1, top, sp, bot);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 40; win(); ctx.fillStyle = LEAD; ctx.fill(); ctx.restore();
    mosaic(ctx, win, [x0, top, x1 - x0, bot - top], 8600, r, keys(MIXED), 9);
    rose(ctx, W / 2, 560, 228, { r, rim: 20, hub: 44, ro: 22, lw: 6,
      spandrel: (p, i) => J[["emerald", "amethyst"][Math.floor(i / 2) % 2]].concat(0.4),
      petal: i => J[i % 2 ? "sapphire" : "ruby"].concat(0.8, 1),
      roundel: (i, x, y, ro) => { cabochon(ctx, x, y, ro, J[i % 2 ? "amber" : "emerald"], 6); glint(ctx, x - ro * 0.3, y - ro * 0.3, ro * 0.5); } });
    win(); ctx.strokeStyle = LEAD; ctx.lineWidth = 16; ctx.stroke();
    // whose window: the username is user data, so it's drawn whole and shrunk to fit
    scroll(ctx, 176, 818, W - 352, 80);
    const who = o.user ? `${o.user}'s` : "Your"; shrink(ctx, who, W - 352 - 60, 54, 600, SERIF, 26);
    ctx.fillStyle = INK; centred(ctx, who, W / 2, 875, W - 352 - 60);
    // the year on a pane of deep glass
    const yr = st.year === "all" ? "Ever" : String(st.year);
    calm(ctx, 170, 932, W - 340, 250, "#15306f", 12);
    for (const [x, y] of [[170, 932], [W - 170, 932], [170, 1182], [W - 170, 1182]]) cabochon(ctx, x, y, 18, J.ruby, 6);
    shrink(ctx, yr, W - 420, 232, 700, SERIF, 120); ctx.fillStyle = LIGHT; centred(ctx, yr, W / 2, 1140, W - 420);
    scroll(ctx, 236, 1210, W - 472, 70);
    ctx.fillStyle = INK; ctx.font = `italic 46px ${BODY}`; centred(ctx, writer ? "on AO3, written." : "on AO3, wrapped.", W / 2, 1259, W - 540);
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.font = `38px ${BODY}`; const ls = K.lines(ctx, line, W - 420, 3);
    calm(ctx, 170, 1318, W - 340, 60 + ls.length * 52, PARCH, 10);
    ctx.fillStyle = INK; ls.forEach((l, i) => centred(ctx, l, W / 2, 1366 + i * 52, W - 420));
    return C.violet;
  }

  // ── numbers: the big count, then four leaded plaques with a quatrefoil each ──
  const FOILS = ["ruby", "sapphire", "emerald", "amethyst", "amber"];
  function plaques(ctx, rows, y0, rh, gap, r) {
    rows.forEach(([a, b], i) => {
      const y = y0 + i * (rh + gap), x = M - 16, w = W - 2 * M + 32;
      calm(ctx, x, y, w, rh, PARCH, 10);
      quatrefoil(ctx, x + 74, y + rh / 2, rh * 0.36, J[FOILS[i % FOILS.length]], r, i % 2 ? J.amber : J.ruby);
      const nx = x + 140, maxN = w - 140 - 230; let s = shrink(ctx, a, maxN, 70, 700, SERIF, 40);
      const by = y + rh / 2 + s * 0.36; ctx.fillStyle = INK; ctx.fillText(a, nx, by, maxN);
      const aw = Math.min(ctx.measureText(a).width, maxN), lx = nx + aw + 24; ctx.font = `36px ${BODY}`;
      const ls = K.lines(ctx, b, x + w - 28 - lx, 2); ls.forEach((l, j) => ctx.fillText(l, lx, by - (ls.length - 1) * 40 + j * 40));
    });
  }
  // a border of jewel beads along any path: a thick came, coloured dashes, lead between them
  function beads(ctx, path, w, cols, seg) {
    ctx.save(); path(); ctx.lineJoin = "round"; ctx.strokeStyle = LEAD; ctx.lineWidth = w + 16; ctx.stroke();
    cols.forEach((c, i) => { ctx.setLineDash([seg, seg * (cols.length - 1)]); ctx.lineDashOffset = -i * seg; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); });
    ctx.setLineDash([]); ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = w * 0.28; ctx.stroke();
    ctx.setLineDash([6, seg - 6]); ctx.lineDashOffset = 3; ctx.strokeStyle = LEAD; ctx.lineWidth = w + 2; ctx.stroke();
    ctx.restore();
  }
  // the count in a pointed window of calm deep glass, shards in the spandrels, then four plaques
  function bigCount(ctx, st, lead, big, after, rows, note) {
    const r = K.rng("num" + st.kind), x0 = M - 14, x1 = W - M + 14, top = 262, sp = 760, bot = 852, cx = W / 2;
    const arch = () => archPath(ctx, x0, x1, top, sp, bot);
    // shards round the window: only the panes that show outside it are drawn
    const box = [FX0, FY0 - 90, FX1 - FX0, bot + 20 - FY0 + 90];
    mosaic(ctx, () => { ctx.beginPath(); ctx.rect(...box); }, box, 7000, r, keys(MIXED), 9, p => p.some(([x, y]) => !inArch(x, y, x0, x1, top, sp, bot)));
    ctx.save(); arch(); ctx.clip(); fieldGlass(ctx, "#132a66", true, K.rng("pane")); ctx.restore();
    beads(ctx, arch, 22, [J.ruby[1], J.amber[1], J.sapphire[1], J.emerald[1]], 44);
    ctx.fillStyle = C.paper; ctx.font = `italic 50px ${BODY}`; centred(ctx, lead, cx, 486);
    const s = shrink(ctx, big, x1 - x0 - 120, 260, 700, SERIF, 100), by = 486 + 40 + Math.round(s * 0.74);
    ctx.fillStyle = LIGHT; centred(ctx, big, cx, by, x1 - x0 - 120);
    ctx.fillStyle = C.paper; ctx.font = `600 50px ${SERIF}`; centred(ctx, after, cx, Math.min(bot - 36, by + 84), x1 - x0 - 120);
    plaques(ctx, rows, 896, 136, 22, r);
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.82; ctx.font = `28px ${BODY}`; K.text(ctx, note, M, 1650, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.ink;
  }
  function numbers(ctx, st) {
    return bigCount(ctx, st, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]],
      K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st) {
    return bigCount(ctx, st, "You wrote", K.fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`,
      [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
        [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
        [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }
  function wreach(ctx, st, o, k) {
    const r = K.rng("reach");
    ctx.fillStyle = C.ink; heading(ctx, "Your readers showed up", 330, k);
    const rows = [[K.fmt(st.hits), st.hits === 1 ? "hit" : "hits"], [K.fmt(st.kudos), "kudos"], [K.fmt(st.comments), st.comments === 1 ? "comment thread" : "comment threads"], [K.fmt(st.bookmarks), st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([K.fmt(st.subs), st.subs === 1 ? "subscription" : "subscriptions"]);
    plaques(ctx, rows, 540, 136, 20, r);
    let y = 540 + rows.length * 156 + 50;
    if (st.userSubs) { ctx.fillStyle = C.ink; ctx.font = `italic 44px ${BODY}`; y = K.text(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, y, W - 2 * M, 54, 2); }
    ctx.globalAlpha = 0.8; ctx.font = `28px ${BODY}`; ctx.fillStyle = C.ink;
    K.text(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, M, 1650, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.sun;
  }

  // ── ratings: five lancet windows, each lit from the bottom as far as its count ──
  const RG = { "General Audiences": ["#0b5f3d", "#5fe0a0"], "Teen And Up Audiences": ["#9a6c08", "#ffe27a"], "Mature": ["#a3400a", "#ffa45a"], "Explicit": ["#8c0f27", "#ff6a7e"], "Not Rated": ["#57536d", "#dcd8ee"] };
  function ratings(ctx, st, o, k) {
    const base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(x => x.n)), unit = st.kind === "writer" ? "work" : "fic";
    ctx.fillStyle = C.paper; heading(ctx, "How spicy was your year?", 330, k);
    const n = st.ratings.length, slot = (W - 2 * M) / n, lw = Math.min(150, slot - 30), top = 530, bot = 1290;
    ctx.fillStyle = LEAD; ctx.fillRect(M - 30, bot - 4, W - 2 * M + 60, 22);
    st.ratings.forEach((x, i) => {
      const cx = M + slot * i + slot / 2, lx = cx - lw / 2, sp = top + lw * 0.866, col = RG[x.name] || RG["Not Rated"], r = K.rng("lancet" + i);
      const path = () => archPath(ctx, lx, lx + lw, top, sp, bot), list = shatter(rect(lx, top, lw, bot - top), 7800, r, []);
      const lvl = bot - (bot - top) * x.n / max;
      ctx.save(); path(); ctx.clip();
      fillPanes(ctx, list, r, () => [K.mix(col[0], "#100e16", 0.68), K.mix(col[0], "#3a3f58", 0.45), 0.7], true); // unlit glass: no glints, so it never reads as a starry sky
      if (x.n) { ctx.save(); ctx.beginPath(); ctx.rect(lx - 10, lvl, lw + 20, bot - lvl + 10); ctx.clip(); fillPanes(ctx, list, K.rng("lit" + i), () => col); ctx.restore(); }
      leadPanes(ctx, list, 7);
      if (x.n && lvl > top + 8) { ctx.fillStyle = LEAD; ctx.fillRect(lx - 4, lvl - 6, lw + 8, 12); }
      ctx.restore();
      path(); ctx.lineJoin = "round"; ctx.strokeStyle = LEAD; ctx.lineWidth = 13; ctx.stroke();
      const pct = base ? Math.round(x.n / base * 100) : 0, my = Math.min(bot - 66, Math.max(top + 112, lvl));
      medallion(ctx, cx, my, 56, col);
      ctx.fillStyle = INK; shrink(ctx, `${pct}%`, 74, 38, 700, SERIF, 24); centred(ctx, `${pct}%`, cx, my + 13, 76);
      ctx.fillStyle = C.paper; ctx.font = `600 32px ${SERIF}`; centred(ctx, K.RSHORT[x.name] || x.name, cx, bot + 70, slot - 6);
      ctx.font = `30px ${BODY}`; centred(ctx, `${K.fmt(x.n)} ${unit}${x.n === 1 ? "" : "s"}`, cx, bot + 112, slot - 6);
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) { ctx.fillStyle = C.paper; ctx.font = `italic 40px ${BODY}`; ctx.fillText("Categories", M, 1502); ctx.font = `600 42px ${SERIF}`; K.text(ctx, cats, M, 1566, W - 2 * M, 54, 2); }
    return C.ink;
  }

  // ── months: a twelve-petal rose, each petal lit as brightly as its month, the counts on parchment roundels ──
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0, max = Math.max(1, ...ms), r = K.rng("months");
    ctx.fillStyle = C.ink; heading(ctx, "Your reading year", 330, k, true);
    ctx.fillStyle = C.ink; ctx.font = `italic 42px ${BODY}`;
    K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`, M, 432, W - 2 * M, 54, 2);
    const cx = W / 2, cy = 1050, R = 456, sq = [FX0, cy - 468, FX1 - FX0, 936];
    // the square of glass the rose is set in: shards in the corners
    mosaic(ctx, () => { ctx.beginPath(); ctx.rect(...sq); }, sq, 9000, r, keys(["sapphire", "ruby", "emerald", "amethyst", "sapphire"]), 9,
      p => p.some(([x, y]) => Math.hypot(x - cx, y - cy) > R - 4));
    rose(ctx, cx, cy, R, { r, rim: 30, hub: 84, ro: 58,
      spandrel: (p, i) => J[["sapphire", "amethyst"][Math.floor(i / 2) % 2]].concat(0.32),
      petal: i => { const t = Math.pow(ms[i] / max, 1.5); return [K.mix("#2b2530", "#b8650a", t), K.mix("#4a4152", "#fff1b0", t), 0.15 + 0.85 * t, i === b && ms[i] > 0]; },
      roundel: (i, x, y, ro) => {
        medallion(ctx, x, y, ro, i === b && ms[i] ? J.ruby : J.smoke);
        ctx.fillStyle = INK; ctx.font = `600 24px ${SERIF}`; centred(ctx, K.MONTHS[i].toUpperCase(), x, y - 8);
        shrink(ctx, K.fmt(ms[i]), ro * 2 - 36, 36, 700, SERIF, 18); centred(ctx, K.fmt(ms[i]), x, y + 26, ro * 2 - 32);
      } });
    ctx.strokeStyle = LEAD; ctx.lineWidth = 13; ctx.strokeRect(...sq);
    ctx.fillStyle = C.ink; ctx.globalAlpha = 0.82; ctx.font = `28px ${BODY}`;
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1600, W - 2 * M, 38, 3);
    ctx.globalAlpha = 1;
    return C.paper;
  }

  // ── type: a pointed window of glass rays, the name on a scroll across it ──
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), r = K.rng("type" + t.id), cx = W / 2, cy = 760;
    ctx.fillStyle = C.ink; heading(ctx, st.kind === "writer" ? "Your writer type" : "Your reader type", 330, k, true);
    const x0 = 190, x1 = W - 190, top = 432, sp = 790, bot = 1250, win = () => archPath(ctx, x0, x1, top, sp, bot);
    ctx.save(); ctx.shadowColor = "rgba(60,20,20,0.35)"; ctx.shadowBlur = 30; win(); ctx.fillStyle = LEAD; ctx.fill(); ctx.restore();
    const rays = [], n = 18, rings = [70, 200, 380, 720];
    for (let q = 0; q < rings.length - 1; q++) for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + i * Math.PI * 2 / n + q * 0.09; rays.push(sectorPoly(cx, cy, rings[q], rings[q + 1], a0, a0 + Math.PI * 2 / n)); }
    ctx.save(); win(); ctx.clip(); glassPanes(ctx, rays, r, (p, i) => J[["amber", "ruby", "sapphire", "emerald", "amethyst", "sapphire"][(i + Math.floor(i / n)) % 6]], 8); ctx.restore();
    cabochon(ctx, cx, cy, 70, J.amber, 10); quatrefoil(ctx, cx, cy, 46, J.ruby, r, J.amber);
    win(); ctx.lineJoin = "round"; ctx.strokeStyle = LEAD; ctx.lineWidth = 16; ctx.stroke();
    // the name: as big as fits on two lines without cutting a word
    let s = 112; const fitW = W - 2 * M - 90;
    for (;;) { ctx.font = `700 ${s}px ${SERIF}`; const ls = K.lines(ctx, name, fitW, 9); if ((ls.length <= 2 && name.split(" ").every(w => ctx.measureText(w).width <= fitW)) || s <= 52) break; s -= 4; }
    const ls = K.lines(ctx, name, fitW, 2), lh = Math.round(s * 1.02), sy = 880, nameY = sy + 96 + Math.round(s * 0.74), sh = nameY + (ls.length - 1) * lh + 40 - sy;
    scroll(ctx, M + 14, sy, W - 2 * M - 28, sh);
    ctx.fillStyle = INK; ctx.font = `italic 44px ${BODY}`; centred(ctx, "The", cx, sy + 64);
    ctx.font = `700 ${s}px ${SERIF}`; ls.forEach((l, i) => centred(ctx, l, cx, nameY + i * lh, fitW));
    const py = Math.max(1300, sy + sh + 40);
    ctx.font = `italic 42px ${BODY}`; const dl = K.lines(ctx, t.line, W - 2 * M - 110, 4);
    panel(ctx, M, py, W - 2 * M, 96 + dl.length * 54, C.paper, 0, true);
    ctx.fillStyle = INK; ctx.font = `italic 42px ${BODY}`; dl.forEach((l, i) => ctx.fillText(l, M + 56, py + 78 + i * 54));
    if (t.traits.length) { ctx.fillStyle = C.ink; ctx.font = `600 38px ${SERIF}`; K.text(ctx, "With a side of: " + t.traits.join(", "), M, Math.min(1680, py + 96 + dl.length * 54 + 70), W - 2 * M, 48, 2); }
    return C.coral;
  }

  // ── reread: the original card, plus a rod of lit jewels, one per visit, under the work's panel ──
  function reread(ctx, st, o, k) {
    const bg = K.CARDS.reread(ctx, st, o, k), v = st.reread.v, n = Math.min(v, 10);
    if (v < 2) return bg;
    K.font(ctx, 64, 600, K.S, true); const tl = Math.min(4, K.lines(ctx, st.reread.t, W - 2 * M - 100, 4).length), y = Math.min(1372, Math.max(1290, 560 + 360 + tl * 76 + 100));
    const step = 74, x0 = M + 30;
    ctx.fillStyle = LEAD; ctx.fillRect(M - 10, y - 5, (n - 1) * step + 80, 10);
    for (let i = 0; i < n; i++) { cabochon(ctx, x0 + i * step, y, 28, J[["amber", "ruby", "sapphire", "emerald", "amethyst"][i % 5]], 7); glint(ctx, x0 + i * step - 9, y - 9, 12); }
    if (v > n) { ctx.fillStyle = C.paper; ctx.font = `700 44px ${SERIF}`; ctx.fillText("+", x0 + n * step - 20, y + 15); }
    return bg;
  }

  // ── summary: the original's AO3-style work blurb, with the name line shrunk to fit (a long username is never cut) ──
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all", r = K.rng("summary");
    ctx.fillStyle = C.ink; ctx.font = `italic 44px ${BODY}`;
    ctx.fillText(writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), M, 276, W - 2 * M);
    panel(ctx, M, 320, W - 2 * M, 1300, C.paper, 10, true);
    let y = 424; const L = M + 46, R = W - M - 46, kw = 290;
    const row = (key, v, color) => {
      if (!v) return; ctx.fillStyle = INK; ctx.font = `700 30px ${SERIF}`; ctx.fillText(key, L, y);
      ctx.fillStyle = color || C.violet; ctx.font = `34px ${BODY}`; const ny = K.text(ctx, v, L + kw, y, R - L - kw, 44, 3); y = Math.max(ny, y + 44) + 26;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "", INK);
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(x => x.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(x => x.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(x => x.name).join(", "));
    strip(ctx, L, y - 18, R - L, 16, 1, r); y += 64;
    const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`; let s = 62;
    for (;;) { ctx.font = `700 ${s}px ${SERIF}`; if ((K.lines(ctx, nm, R - L, 9).length <= 2 && nm.split(" ").every(w => ctx.measureText(w).width <= R - L)) || s <= 30) break; s -= 2; }
    ctx.fillStyle = INK; y = K.text(ctx, nm, L, y, R - L, Math.round(s * 1.1), 2);
    ctx.font = `italic 34px ${BODY}`; ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L, y + 6, R - L); y += 86;
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([key, v], i) => { const x = L + (i % 2) * ((R - L) / 2), yy = y + Math.floor(i / 2) * 110; ctx.fillStyle = INK; ctx.font = `600 28px ${SERIF}`; ctx.fillText(key + ":", x, yy); shrink(ctx, v, (R - L) / 2 - 20, 54, 700, SERIF, 34); ctx.fillText(v, x, yy + 58); });
    return C.lilac;
  }

  // ── tags: a leaded mosaic, one pane per tag, rows stretched to fill the window ──
  const TAGJ = ["sapphire", "ruby", "emerald", "amethyst"];
  function tags(ctx, st, o, k) {
    ctx.fillStyle = C.ink; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.fillStyle = C.ink; ctx.font = `italic 40px ${BODY}`; ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 432);
    const list = st.tags.slice(0, 14), max = list[0] ? list[0].n : 1, x0 = M - 16, w = W - 2 * M + 32, r = K.rng("tags"), top = 500, room = 1080;
    // lay the panes out at a scale, largest first, until the mosaic fits the room
    const layout = sc => {
      const rows = []; let row = [], rw = 0, hgt = 0, cut = 0;
      list.forEach((t, i) => {
        // a long tag gets a smaller face before it gets cut
        let s = Math.min(84, Math.round((34 + 30 * Math.sqrt(t.n / max)) * sc)); const wt = i < 3 ? 700 : 600; ctx.font = `${wt} ${s}px ${SERIF}`;
        while (ctx.measureText(t.name).width > w - 64 && s > 38) { s -= 2; ctx.font = `${wt} ${s}px ${SERIF}`; }
        const f = ctx.font;
        let label = t.name; while (ctx.measureText(label).width > w - 64 && label.length > 4) { label = label.slice(0, -2).replace(/\s+$/, "") + "…"; cut++; }
        const it = { label, s, f, pw: ctx.measureText(label).width + 60 };
        if (row.length && rw + it.pw > w) { rows.push(row); row = []; rw = 0; } row.push(it); rw += it.pw;
      });
      if (row.length) rows.push(row);
      rows.forEach(rr => { rr.h = Math.round(Math.max(...rr.map(it => it.s)) * 1.8); hgt += rr.h; });
      return { rows, hgt, cut };
    };
    // never cut a tag short just to make it bigger
    const base = layout(1).cut; let L = null; for (let sc = 1.3; sc >= 0.8; sc -= 0.05) { L = layout(sc); if (L.hgt <= room && L.cut <= base) break; }
    let y = top; const panes = [], labels = [], cols = [];
    L.rows.forEach((rr, ri) => {
      if (y + rr.h > top + room + 60) return;
      const extra = (w - rr.reduce((a, it) => a + it.pw, 0)) / rr.length; let x = x0;
      rr.forEach((it, ci) => { const pw = it.pw + extra; panes.push(rect(x, y, pw, rr.h)); cols.push(TAGJ[(panes.length + ri) % TAGJ.length]); labels.push([it, x + pw / 2, y + rr.h / 2 + it.s * 0.34, pw - 28]); x += pw; });
      y += rr.h;
    });
    glassPanes(ctx, panes, r, (p, i) => calmJewel(J[cols[i]], ON_JEWEL, 4.8), 9, true);
    if (panes.length) { ctx.strokeStyle = LEAD; ctx.lineWidth = 14; ctx.strokeRect(x0, top, w, y - top); }
    ctx.fillStyle = ON_JEWEL; labels.forEach(([it, x, by, mw]) => { ctx.font = it.f; centred(ctx, it.label, x, by, mw); });
    return C.lilac;
  }

  F.addStyle("glass", {
    label: "Stained Glass",
    files: [["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }]],
    // ink and violet are deep sapphire and garnet glass; the light slots are pale cathedral glass in five tints
    c: { ink: "#0e1a40", violet: "#3b1038", paper: "#f5eedc", sun: "#f3d68e", coral: "#f2c3b5", mint: "#cfe5c6", lilac: "#ddd5ef", hot: "#9b1630" },
    font(size, weight, role) {
      if (role === "serif") return `italic ${Math.round(size * 0.98)}px ${BODY}`;
      if (weight >= 800) return `700 ${Math.round(size * 0.98)}px ${SERIF}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.94)}px ${SERIF}`;
      return `${Math.round(size * 0.96)}px ${BODY}`;
    },
    // No safe(): the site's Literata and Bricolage are Latin subsets without Vietnamese, so a line with letters they lack
    // (Vietnamese, Chinese) is drawn whole in the system font, as in the other styles, rather than mixing fonts glyph by glyph
    heading, frame, panel, rank,
    mark(ctx, x, y, s) { quatrefoil(ctx, x + s, y + s, s, J.ruby, null, J.amber); },
    cards: { cover, numbers, wwords, wreach, ratings, months, type, tags, reread, summary, wsummary: summary }
  });
  F.STYLES.glass.cards.wcover = cover;
})();
