/* Papercut: every card is a layered paper-cut diorama. Six to nine sheets of matte paper with smooth wavy cut edges are
   stacked from the sky at the back to the darkest hill at the front, each throwing a soft shadow on the sheet behind it.
   Each card has its own tonal ramp (dusk peach to plum, sea aqua to navy, forest sage to pine, dawn lilac to indigo,
   berry blush to wine, ember honey to rust). Cut paper details: a sun of stacked discs, birds, pines standing on the
   ridges, paper clouds, an arched window. Big numbers are cut from paper in Fraunces. Ranked lists are ridges whose peaks
   rise with the count, the months three ranges of four hills as tall as their counts, the ratings five stacked strata.
   Every shape is drawn here with paths; no artwork, brand or product is copied. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const SERIF = "Fraunces, Literata, Georgia, serif", BODY = "'Bricolage Grotesque', system-ui, sans-serif", ITAL = "Literata, Georgia, serif";
  // Fraunces 600/700 is a Latin subset: fixed English words and digits only. User data goes in Bricolage (400/600/800).
  const fr = (s, w) => `${w || 700} ${Math.round(s)}px ${SERIF}`;
  const bo = (s, w) => `${w || 400} ${Math.round(s)}px ${BODY}`;
  const it = s => `italic 400 ${Math.round(s)}px ${ITAL}`;
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;

  // ── the ramps ── back to front: 0 glow, 1 sky, 2-3 near sheets, 4 middle, 5-7 deep sheets, 8 the front.
  // Text is the front colour (8) on 0-4 and the glow (0) on 5-8: at least 4.5:1 on every step.
  const RAMPS = {
    dusk: ["#fff4e8", "#fde3cc", "#f9c7a5", "#f2a68b", "#d97f82", "#a2537a", "#743962", "#4c2450", "#2c1636"],
    sea: ["#f0faf6", "#d6f0e9", "#aee0d8", "#86cbc8", "#4fa3ae", "#2b6c89", "#1f4f71", "#163a5a", "#0d243d"],
    forest: ["#f5f6e9", "#e5ecd3", "#cbdbb1", "#abc592", "#80a473", "#487050", "#2f5641", "#1e3f31", "#122a21"],
    dawn: ["#f7f2fc", "#e8def5", "#d1c2ec", "#b5a4de", "#8e7ec6", "#64589f", "#463f7e", "#302b5d", "#1d1a3c"],
    berry: ["#fff2f2", "#fcdfe2", "#f5bfc9", "#eb9aab", "#d1728d", "#a24e6e", "#7a3656", "#55253f", "#36162a"],
    ember: ["#fff7e8", "#fdebc8", "#f9d595", "#f3b766", "#e3904c", "#a84f2c", "#7d3826", "#56281f", "#381912"]
  };
  const SCENE = { cover: "dusk", wcover: "dusk", numbers: "dawn", wwords: "dawn", fandoms: "forest", wfandoms: "forest", ships: "sea", wships: "sea",
    characters: "berry", wchars: "berry", tags: "dawn", ratings: "ember", reread: "sea", longhaul: "forest", months: "dusk", type: "berry",
    summary: "ember", wsummary: "ember", wreach: "sea", wtop: "dusk", wloved: "berry" };
  // the slot each scene's sky stands for (the light slots are the skies, so the renderer's text colour is dark)
  const SLOT = { dusk: "sun", dawn: "lilac", forest: "paper", sea: "mint", berry: "coral", ember: "sun" };
  const ramp = id => RAMPS[SCENE[id] || "dusk"];
  const slot = id => C[SLOT[SCENE[id] || "dusk"]];
  const ink = (R, i) => i <= 4 ? R[8] : R[0];
  const rgba = (h, a) => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; };

  // ── text ──
  // the largest size (down to min) at which str fits in maxW
  function fitS(ctx, str, maxW, size, mk, min) { let s = size; ctx.font = mk(s); while (s > (min || 18) && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = mk(s); } return s; }
  // shrink until str wraps into at most n lines with no word cut, then give back the lines
  function wrapFit(ctx, str, maxW, n, size, mk, min) {
    let s = size; ctx.font = mk(s);
    for (;;) {
      const words = String(str).split(/\s+/); let lines = 1, cur = "", ok = true;
      for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { lines++; cur = w; } else cur = t; }
      if ((lines <= n && ok) || s <= min) break; s -= 2; ctx.font = mk(s);
    }
    return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  // names wrap at spaces and also after a slash ("Granger/" + "Pansy Parkinson"); n lines at most, the last with an ellipsis
  function nameLines(ctx, str, maxW, n) {
    const parts = []; String(str).split(/\s+/).filter(Boolean).forEach((w, i) => w.replace(/\//g, "/\u0000").split("\u0000").filter(Boolean).forEach((p, j) => parts.push([p, i && !j ? " " : ""])));
    const out = []; let cur = "";
    parts.forEach(([p, j]) => { const t = cur ? cur + j + p : p; if (cur && ctx.measureText(t).width > maxW) { out.push(cur); cur = p; } else cur = t; });
    if (cur) out.push(cur);
    let cut = out.length > n;
    for (let i = 0; i < out.length; i++) while (ctx.measureText(out[i]).width > maxW && out[i].length > 1) { out[i] = out[i].slice(0, -1); cut = true; }
    if (out.length > n) { out.length = n; let l = out[n - 1]; while (ctx.measureText(l + "…").width > maxW && l.length) l = l.slice(0, -1); out[n - 1] = l.replace(/[\s,.;:/|&]+$/, "") + "…"; }
    out.cut = cut; return out;
  }
  // a big word or number cut from paper: flat colour lifted off the sheet by a soft shadow
  function paper(ctx, str, x, y, col, R, o) {
    o = o || {}; ctx.save(); ctx.fillStyle = col; ctx.shadowColor = rgba(R[8], o.sa == null ? 0.34 : o.sa); ctx.shadowBlur = o.blur || 12;
    ctx.shadowOffsetX = o.dx == null ? 3 : o.dx; ctx.shadowOffsetY = o.dy == null ? 6 : o.dy;
    if (o.maxW) ctx.fillText(str, x, y, o.maxW); else ctx.fillText(str, x, y);
    ctx.restore();
  }

  // ── the sheets ──
  // a smooth hand-cut edge around y = base, never more than amp off it (the same seed always cuts the same edge)
  function wave(seed, base, amp, q) {
    const r = K.rng("pc:" + seed), T = Math.PI * 2 / W * (q || 1);
    const f = [0.7 + r() * 0.8, 1.8 + r() * 1.3, 3.6 + r() * 2.2].map(v => v * T), p = [r(), r(), r()].map(v => v * Math.PI * 2);
    return x => base + amp * (0.6 * Math.sin(x * f[0] + p[0]) + 0.29 * Math.sin(x * f[1] + p[1]) + 0.11 * Math.sin(x * f[2] + p[2]));
  }
  // features standing up from an edge: a mountain, a sea swell, a round hill. g(t) runs 0..1..0 over t = -1..1
  const PROF = {
    peak: t => Math.pow(1 - Math.abs(t), 1.22),
    swell: t => Math.pow(0.5 + 0.5 * Math.cos(Math.PI * t), 1.15),
    hill: t => Math.pow(Math.cos(Math.PI * t / 2), 0.55)
  };
  // how far from its centre a feature is still at least frac of its height (as a share of its half-width)
  function reach(kind, frac) { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (PROF[kind](m) >= frac) a = m; else b = m; } return a; }
  function lift(fn, feats) {
    return x => { let y = fn(x); for (const f of feats) { const t = (x - f.x) / f.hw; if (t > -1 && t < 1) y = Math.min(y, f.base - f.h * PROF[f.kind](t)); } return y; };
  }
  function edgePts(fn, xs) {
    const set = new Set(); for (let x = -40; x <= W + 40; x += 8) set.add(x); (xs || []).forEach(x => set.add(Math.round(x)));
    return Array.from(set).sort((a, b) => a - b).map(x => [x, fn(x)]);
  }
  const trace = (ctx, p) => { ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); };
  // the lowest and highest point of an edge over x0..x1
  function low(fn, x0, x1) { let y = -1e9; for (let x = x0; x <= x1; x += 6) y = Math.max(y, fn(x)); return Math.max(y, fn(x1)); }
  function high(fn, x0, x1) { let y = 1e9; for (let x = x0; x <= x1; x += 6) y = Math.min(y, fn(x)); return Math.min(y, fn(x1)); }
  // one sheet: everything below the cut edge fn, flat colour, throwing a soft shadow up onto the sheet behind it.
  // Only a strip along the edge is blurred (cheap); the sheet itself then covers the strip's lower shadow.
  // o.extra: Path2D shapes standing on the edge (pines); o.xs: x positions that must be sampled (peak tips)
  function sheet(ctx, fn, col, R, o) {
    o = o || {}; const p = edgePts(fn, o.xs), bot = o.bottom == null ? H + 40 : o.bottom;
    ctx.save();
    ctx.shadowColor = rgba(R[8], o.sa == null ? 0.38 : o.sa); ctx.shadowBlur = o.blur || 22; ctx.shadowOffsetY = o.dy == null ? -3 : o.dy;
    ctx.fillStyle = col; ctx.beginPath(); trace(ctx, p); for (let i = p.length - 1; i >= 0; i--) ctx.lineTo(p[i][0], p[i][1] + 44); ctx.closePath(); ctx.fill();
    if (o.extra) o.extra.forEach(s => ctx.fill(s));
    ctx.restore();
    ctx.fillStyle = col; ctx.beginPath(); trace(ctx, p); ctx.lineTo(W + 40, bot); ctx.lineTo(-40, bot); ctx.closePath(); ctx.fill();
    if (o.extra) o.extra.forEach(s => ctx.fill(s));
    return fn;
  }
  // a three-tier pine on a short trunk, standing on y
  function pine(x, y, h) {
    const w = h * 0.4, t = h * 0.13, p = new Path2D(), R = [[0, -h], [0.5, -0.57 * h], [0.27, -0.6 * h], [0.78, -0.29 * h], [0.46, -0.32 * h], [1, -t], [0.13, -t], [0.13, 10]];
    p.moveTo(x, y - h);
    R.slice(1).forEach(([a, b]) => p.lineTo(x + a * w, y + b));
    R.slice(1).reverse().forEach(([a, b]) => p.lineTo(x - a * w, y + b));
    p.closePath(); return p;
  }
  // pines along an edge between x0 and x1, standing on it
  function pines(fn, r, x0, x1, n, h0, h1) { const out = []; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (n > 1 ? i / (n - 1) : 0.5) + (r() - 0.5) * 18; out.push(pine(x, fn(x), h0 + r() * (h1 - h0))); } return out; }
  // a gull cut from dark paper: two thin curved wings meeting at the body
  function bird(ctx, x, y, s, col) {
    ctx.beginPath(); ctx.moveTo(x - s, y - s * 0.2);
    ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.62, x, y); ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.62, x + s, y - s * 0.2);
    ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.4, x, y + s * 0.18); ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.4, x - s, y - s * 0.2);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  // a paper sailboat sitting on y: a hull, a mast, a mainsail and a jib, each a cut piece
  function boat(ctx, x, y, s, R) {
    const pieces = [
      [R[8], p => { p.moveTo(x - s, y - s * 0.3); p.lineTo(x + s, y - s * 0.3); p.lineTo(x + s * 0.64, y + s * 0.1); p.lineTo(x - s * 0.64, y + s * 0.1); }],
      [R[8], p => { p.rect(x - 2.5, y - s * 1.7, 5, s * 1.42); }],
      [R[0], p => { p.moveTo(x + 6, y - s * 1.62); p.lineTo(x + 6, y - s * 0.42); p.lineTo(x + s * 0.86, y - s * 0.42); }],
      [K.mix(R[0], R[3], 0.45), p => { p.moveTo(x - 6, y - s * 1.3); p.lineTo(x - 6, y - s * 0.42); p.lineTo(x - s * 0.64, y - s * 0.42); }]
    ];
    pieces.forEach(([col, mk]) => {
      const p = new Path2D(); mk(p); p.closePath();
      ctx.save(); ctx.translate(2, 4); ctx.fillStyle = rgba(R[8], 0.22); ctx.fill(p); ctx.restore();
      ctx.fillStyle = col; ctx.fill(p);
    });
  }
  // a sun (or moon) of stacked paper discs, each lifted off the one behind
  function sun(ctx, x, y, r, cols, R) {
    cols.forEach((c, i) => {
      const rr = r * (1 - i * 0.24); ctx.save(); ctx.shadowColor = rgba(R[8], 0.22); ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
  }
  // what a card asks the frame to put in its sky (drawn behind every sheet)
  function skyItems(ctx, k, R) {
    (k.pcSky || []).forEach(s => {
      if (s.t === "sun") sun(ctx, s.x, s.y, s.r, s.cols || [R[2], R[1], R[0]], R);
      else if (s.t === "birds") s.pts.forEach(([x, y, sz]) => bird(ctx, x, y, sz, s.col || R[7]));
    });
  }

  // paper grain: one small tile, made once
  let GRAIN = null;
  function grain() {
    if (GRAIN) return GRAIN;
    const S = 128; GRAIN = document.createElement("canvas"); GRAIN.width = GRAIN.height = S;
    const g = GRAIN.getContext("2d"), r = K.rng("papercut-grain");
    for (let i = 0; i < 900; i++) {
      const x = r() * S, y = r() * S, s = 0.6 + r() * 1.3;
      g.fillStyle = r() < 0.5 ? `rgba(40,20,10,${0.025 + r() * 0.05})` : `rgba(255,255,255,${0.04 + r() * 0.06})`;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) g.fillRect(x + ox, y + oy, s, s);
    }
    g.lineCap = "round";
    for (let i = 0; i < 60; i++) {
      const x = r() * S, y = r() * S, a = r() * Math.PI * 2, l = 4 + r() * 9; g.strokeStyle = `rgba(60,35,20,${0.04 + r() * 0.04})`; g.lineWidth = 0.6 + r() * 0.6;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5 + 1.5, y + oy + Math.sin(a) * l * 0.5, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); }
    }
    return GRAIN;
  }

  // ── the frame ──
  // progress: a little range of hills along the top, the ones up to this card cut in the deep colour
  function progress(ctx, k, R, sky) {
    const n = Math.max(1, k.total), gap = 10, w = Math.min(56, (W - 2 * M - (n - 1) * gap) / n), x0 = W / 2 - (n * w + (n - 1) * gap) / 2, base = 82;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (w + gap), done = i <= k.idx, h = i === k.idx ? w * 0.62 : w * 0.44;
      const mound = dy => { ctx.beginPath(); ctx.moveTo(x, base + dy); ctx.bezierCurveTo(x + w * 0.12, base - h * 1.3 + dy, x + w * 0.88, base - h * 1.3 + dy, x + w, base + dy); ctx.closePath(); };
      ctx.fillStyle = rgba(R[8], 0.16); mound(3); ctx.fill();
      ctx.fillStyle = done ? R[7] : K.mix(sky, R[8], 0.2); mound(0); ctx.fill();
    }
  }
  function headline(ctx, k, R) {
    ctx.save(); ctx.fillStyle = R[8]; ctx.textAlign = "center";
    fitS(ctx, k.head, W - 2 * M, 34, s => bo(s, 600), 16); ctx.fillText(k.head, W / 2, 150, W - 2 * M);
    ctx.restore();
  }

  // a card's title, in cut-paper Fraunces: at most two lines (one when `one`), shrunk to fit without cutting a word.
  // Returns the next baseline, like the original.
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M, R = ramp(k && k.id), col = ctx.fillStyle;
    const { s, ls } = one ? { s: fitS(ctx, str, maxW, 92, fr, 50), ls: [str] } : wrapFit(ctx, str, maxW, 2, 92, fr, 52);
    const lh = Math.round(s * 1.08); ctx.font = fr(s);
    ls.forEach((l, i) => paper(ctx, l, M, y + i * lh, col, R, { blur: 6, dx: 2, dy: 4, sa: 0.22, maxW }));
    // where the title ends, so a peak or a boat can keep clear of it
    if (k) k.pcHeadBox = { bottom: y + (ls.length - 1) * lh + Math.round(s * 0.24), right: M + Math.min(maxW, ctx.measureText(ls[ls.length - 1]).width) };
    return y + ls.length * lh;
  }

  // ── ranked lists: a ridgeline of paper sheets ──
  // One sheet per entry, back to front, palest first. Each entry is a row resting on its sheet's cut edge: the name on
  // the left, and on the right the sheet rising into a peak (a mountain, a sea swell or a round hill, by card) as tall
  // as the count, with the count cut out near its foot on the same line as the name. A peak never rises past the count
  // of the row above, and peaks keep to the right of every name, so no sheet ever covers a name or a count.
  const BAND = { 1: [3], 2: [2, 5], 3: [2, 3, 6], 4: [2, 3, 5, 6], 5: [2, 3, 5, 6, 7] };
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n || 5), id = k ? k.id : "fandoms", R = ramp(id), r = K.rng("rank:" + id), n = items.length;
    if (!n) return y;
    const kind = /ship/.test(id) ? "swell" : /char/.test(id) ? "hill" : "peak";
    const top = y, bottom = 1630, max = Math.max(1, ...items.map(x => x.n));
    const LX = M + 60, LR = 676, amp = 11, pad = 16, PX = [880, 868, 888, 872, 884], HW = kind === "peak" ? 176 : 186;
    // the names shrink (to 40px) before any is cut short, and further if the rows don't fit
    let s = Math.round((o.size || 54) * 0.94), L;
    for (;;) {
      ctx.font = bo(s, 600); const lh = Math.round(s * 1.14);
      const rows = items.map(x => nameLines(ctx, o.label(x), LR - LX, 2));
      const need = rows.map(ls => ls.length * lh + 2 * pad + 2 * amp + 46);
      const tot = need.reduce((a, b) => a + b, 0);
      L = { lh, rows, need, tot };
      if ((top + tot <= bottom && (s <= 40 || !rows.some(ls => ls.cut))) || s <= 30) break; s -= 2;
    }
    // rows share the room (up to 300 each); a short list leaves plain ridges below
    const each = Math.max(0, (bottom - top - L.tot) / n), hs = L.need.map(h => Math.min(Math.max(h, 300), h + each));
    const edges = []; let ey = top;
    hs.forEach((h, i) => { ey += h; edges.push(ey); });
    // peak heights: the tallest stops short of the row above's count, and of the title
    const hMax = Math.max(150, Math.min(Math.min(...hs) + 4, edges[0] - (k && k.pcHead ? k.pcHead : 470) - 24)), hMin = Math.min(132, hMax - 24);
    const sheets = items.map((x, i) => {
      const f = { x: PX[i], hw: HW, h: hMin + (hMax - hMin) * x.n / max, base: edges[i], kind }, ci = BAND[n][i];
      return { fn: lift(wave(id + ":r" + i, edges[i], amp, kind === "swell" ? 2.4 : 1), [f]), f, ci, col: R[ci] };
    });
    sheets.forEach(e => {
      sheet(ctx, e.fn, e.col, R, { xs: [e.f.x] });
      // snow on a tall mountain: a paler piece cut with a zigzag foot
      const f = e.f;
      if (kind === "peak" && f.h > 160) {
        const cy = f.base - f.h * 0.74, w = f.hw * reach("peak", 0.74), p = new Path2D();
        p.moveTo(f.x, f.base - f.h); p.lineTo(f.x + w, cy); p.lineTo(f.x + w * 0.45, cy - 12); p.lineTo(f.x + w * 0.1, cy + 10); p.lineTo(f.x - w * 0.3, cy - 8); p.lineTo(f.x - w * 0.62, cy + 6); p.lineTo(f.x - w, cy); p.closePath();
        ctx.fillStyle = K.mix(e.col, R[0], 0.55); ctx.fill(p);
      }
    });
    // the ships card: a paper sailboat riding the first swell, when it clears the title
    if (kind === "swell") {
      const f = sheets[0].f, sy = f.base - f.h + 4, hb = k && k.pcHeadBox;
      if (!hb || sy - 74 > hb.bottom + 8 || hb.right < f.x - 70) boat(ctx, f.x, sy, 40, R);
    }
    // plain ridges for the room a short list leaves
    const last = edges[n - 1], lastCi = BAND[n][n - 1];
    if (1700 - last > 150) {
      const m = Math.min(3, Math.floor((1700 - last) / 130));
      for (let j = 0; j < m; j++) {
        const yy = last + (j + 0.7) * (1700 - last) / (m + 0.4), ci = Math.min(7, lastCi + 1 + j);
        const fn = kind === "hill" ? lift(wave(id + ":f" + j, yy, 12), [{ x: 260 + j * 180, hw: 260, h: 50, base: yy, kind: "hill" }, { x: 860 - j * 120, hw: 240, h: 44, base: yy, kind: "hill" }]) : wave(id + ":f" + j, yy, kind === "swell" ? 16 : 20, kind === "swell" ? 2.4 : 1);
        sheet(ctx, fn, R[ci], R, { extra: kind === "peak" ? pines(fn, r, 90 + j * 70, 990 - j * 40, 5, 44, 96) : kind === "hill" ? trees(fn, r, 150 + j * 200, 420 + j * 200, 2, 56, 84) : null });
        if (kind === "swell" && j === 0 && yy - last > 110) boat(ctx, 310, fn(310) + 6, 34, R);
      }
    }
    // the names, the ranks and the counts
    sheets.forEach((e, i) => {
      const x = items[i], ls = L.rows[i], behind = i ? BAND[n][i - 1] : 1, tc = ink(R, behind), cc = ink(R, e.ci);
      const by = high(e.fn, M, LR) - pad - Math.round(s * 0.24) - (ls.length - 1) * L.lh;
      ctx.fillStyle = tc; ctx.font = bo(s, 600); ls.forEach((l, j) => ctx.fillText(l, LX, by + j * L.lh));
      // the rank: small, in a cut disc, so it never reads as a count
      const ry = by - s * 0.34;
      ctx.beginPath(); ctx.arc(M + 18, ry, 21, 0, Math.PI * 2); ctx.fillStyle = tc; ctx.fill();
      ctx.fillStyle = R[behind]; ctx.font = bo(24, 800); ctx.textAlign = "center"; ctx.fillText(String(i + 1), M + 18, ry + 8.5); ctx.textAlign = "left";
      // the count, near the foot of the peak, on the name's line, sized to stay inside the peak
      const f = e.f, num = K.fmt(x.n), unit = ` ${o.unit}${x.n === 1 ? "" : "s"}`, ny = by + (ls.length - 1) * L.lh;
      ctx.font = bo(26, 600); const uw = ctx.measureText(unit).width;
      let ns = 60, nw = 0;
      for (; ns > 28; ns -= 2) {
        ctx.font = fr(ns); nw = ctx.measureText(num).width;
        const capAbove = f.base + amp - (ny - ns * 0.72) + 6, room = capAbove >= f.h ? 0 : 2 * f.hw * reach(kind, capAbove / f.h) - 24;
        if (nw + uw <= room) break;
      }
      const x0 = f.x - (nw + uw) / 2;
      paper(ctx, num, x0, ny, cc, R, { blur: 5, dx: 2, dy: 3, sa: 0.25 });
      ctx.fillStyle = cc; ctx.font = bo(26, 600); ctx.fillText(unit, x0 + nw, ny);
    });
    return last;
  }

  // the six ranked cards: a title (and a line under it), then the ridges
  function ranked(ctx, st, k, title, sub, list, o) {
    const R = ramp(k.id);
    ctx.fillStyle = R[8]; const y = heading(ctx, title, 330, k, false);
    k.pcHead = k.pcHeadBox.bottom;
    if (sub) { ctx.fillStyle = R[8]; ctx.font = it(40); ctx.fillText(sub, M, y - 14, W - 2 * M); k.pcHead = y - 4; k.pcHeadBox.bottom = k.pcHead; }
    rank(ctx, list, k.pcHead + 30, R[8], R[2], Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54 }, o), k);
    return slot(k.id);
  }

  // ── shared pieces for the other cards ──
  // a cut-paper number; a leading "≈" (not in Fraunces) is set smaller in the body face in front of it. Returns its width.
  function numW(ctx, v, vs) { const m = /^≈ (.*)$/.exec(v); ctx.font = bo(vs * 0.5, 600); const sw = m ? ctx.measureText("≈ ").width : 0; ctx.font = fr(vs); return sw + ctx.measureText(m ? m[1] : v).width; }
  function bigNum(ctx, v, x, y, vs, col, R, o) {
    const m = /^≈ (.*)$/.exec(v); let sw = 0;
    if (m) { ctx.font = bo(vs * 0.5, 600); sw = ctx.measureText("≈ ").width; ctx.fillStyle = col; ctx.fillText("≈", x, y - vs * 0.16); v = m[1]; }
    ctx.font = fr(vs); paper(ctx, v, x + sw, y, col, R, o || { blur: 8, dx: 3, dy: 5, sa: 0.28 });
  }
  // sheets stacked down the card, one stat on each: the number cut from paper and what it counts beside it (or under it
  // when that doesn't fit). rows: [[value, label], ...]; cis: the ramp step of each sheet. Returns the foot of the last.
  function statSheets(ctx, k, R, rows, top, bottom, cis, o) {
    o = o || {}; const n = rows.length, amp = 13, pad = 20, gap = 24, maxW = W - 2 * M, ls0 = 40;
    const lay = rows.map(([v, lb]) => {
      let vs = o.size || 92; while (vs > 48 && numW(ctx, v, vs) > maxW * 0.72) vs -= 4;
      const vw = numW(ctx, v, vs); ctx.font = bo(ls0, 400); const inline = vw + gap + ctx.measureText(lb).width <= maxW;
      const lls = inline ? [lb] : K.lines(ctx, lb, maxW, 2);
      return { v, vs, vw, inline, lls, h: Math.round(vs * 0.74) + (inline ? 0 : 16 + lls.length * 48) };
    });
    const need = lay.map(l => l.h + 2 * pad + 2 * amp), spare = Math.max(0, (bottom - top - need.reduce((a, b) => a + b, 0)) / n);
    let y = top;
    const sh = lay.map((l, i) => { const h = need[i] + Math.min(spare, o.grow || 90), s = { y, h, fn: wave(k.id + ":st" + i, y, amp, o.q), ci: cis[i] }; y += h; return s; });
    sh.forEach(s => sheet(ctx, s.fn, R[s.ci], R));
    sh.forEach((s, i) => {
      const l = lay[i], tc = ink(R, s.ci), y0 = low(s.fn, 0, W) + pad, y1 = (i < n - 1 ? high(sh[i + 1].fn, 0, W) : s.y + s.h) - pad;
      const by = Math.round(y0 + Math.max(0, (y1 - y0 - l.h) / 2) + l.vs * 0.74);
      bigNum(ctx, l.v, M, by, l.vs, tc, R);
      ctx.fillStyle = tc; ctx.font = bo(ls0, 400);
      if (l.inline) ctx.fillText(l.lls[0], M + l.vw + gap, by);
      else l.lls.forEach((t, j) => ctx.fillText(t, M, by + 16 + 38 + j * 48));
    });
    return y;
  }
  // the small print, on its own deep sheet just above the front one (an optional italic line above it). Returns its top.
  function footLay(ctx, str, lead) {
    ctx.font = bo(28, 400); const ls = str ? K.lines(ctx, str, W - 2 * M, 3) : [];
    ctx.font = it(40); const ll = lead ? K.lines(ctx, lead, W - 2 * M, 2) : [];
    return { ls, ll, top: 1744 - ls.length * 38 - ll.length * 52 - (ll.length && ls.length ? 14 : 0) - 46 };
  }
  function foot(ctx, k, R, str, ci, lead) {
    const { ls, ll, top } = footLay(ctx, str, lead), fn = wave(k.id + ":foot", top, 9);
    sheet(ctx, fn, R[ci], R);
    let y = top + 9 + 18;
    ctx.fillStyle = ink(R, ci);
    if (ll.length) { ctx.font = it(40); ll.forEach(l => { y += 40; ctx.fillText(l, M, y); y += 12; }); y += 14; }
    ctx.font = bo(28, 400); ls.forEach(l => { y += 30; ctx.fillText(l, M, y); y += 8; });
    return top;
  }
  const NOTE_R = K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute.");
  // a paper cloud: a pill with round bumps on top, lifted off the sky by its shadow (y is the top of the pill)
  function cloud(ctx, x, y, w, h, col, R, r) {
    const p = new Path2D(); p.roundRect(x, y, w, h, h / 2);
    const nb = w > 330 ? 3 : 2, at = nb === 2 ? [0.34, 0.66] : [0.25, 0.5, 0.75], rad = nb === 2 ? [0.5, 0.42] : [0.44, 0.56, 0.4];
    at.forEach((a, j) => { const cx = x + w * a + (r() - 0.5) * 16, rr = h * (rad[j] + r() * 0.08), cy = y + h * 0.32; p.moveTo(cx + rr, cy); p.arc(cx, cy, rr, 0, Math.PI * 2); });
    // the shadow is an offset copy (a dozen clouds with a real blur would be slow on a phone)
    ctx.save(); ctx.translate(3, 8); ctx.fillStyle = rgba(R[8], 0.16); ctx.fill(p); ctx.translate(-1, -3); ctx.fillStyle = rgba(R[8], 0.12); ctx.fill(p); ctx.restore();
    ctx.fillStyle = col; ctx.fill(p);
  }
  // an arched window in three stacked sheets, the outer one deep, the inner one pale; hills in front hide its foot
  function arch(ctx, R, y, h, cols) {
    const x = M - 26, w = W - 2 * M + 52;
    cols.forEach((c, i) => {
      const ins = i * 26, xx = x + ins, yy = y + ins, ww = w - 2 * ins, hh = h - ins, dome = Math.min(170, ww * 0.22);
      const p = new Path2D(); p.moveTo(xx, yy + hh); p.lineTo(xx, yy + dome);
      p.bezierCurveTo(xx, yy + dome * 0.18, xx + ww * 0.2, yy, xx + ww / 2, yy); p.bezierCurveTo(xx + ww * 0.8, yy, xx + ww, yy + dome * 0.18, xx + ww, yy + dome);
      p.lineTo(xx + ww, yy + hh); p.closePath();
      ctx.save(); ctx.shadowColor = rgba(R[8], 0.34); ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = c; ctx.fill(p); ctx.restore();
    });
  }
  const shortF = f => typeof FW !== "undefined" && FW.shortFandom ? FW.shortFandom(f) : f;
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
  // a work in the arched window: its title (and lines under it), centred. Returns the window's inner foot.
  function workArch(ctx, R, y, title, subs, maxL) {
    ctx.font = it(58); const tl = K.lines(ctx, title, W - 2 * M - 110, maxL || 3), sl = subs.filter(s => s && s[0]);
    const inner = 168 + tl.length * 70 + sl.length * 50 + 30;
    arch(ctx, R, y, inner + 160, [R[6], R[4], R[0]]);
    ctx.textAlign = "center"; ctx.fillStyle = R[8]; ctx.font = it(58);
    let yy = y + 52 + 150; tl.forEach(l => { ctx.fillText(l, W / 2, yy); yy += 70; });
    yy += 2; sl.forEach(([str, col, f]) => { ctx.fillStyle = col || R[8]; ctx.font = f || bo(36, 400); ctx.fillText(K.lines(ctx, str, W - 2 * M - 110, 1)[0] || "", W / 2, yy); yy += 50; });
    ctx.textAlign = "left";
    return yy - 14;
  }

  // ── cover ──
  function cover(ctx, st, o, k) {
    const R = ramp(k.id), writer = st.kind === "writer", cx = W / 2, r = K.rng("cover:" + st.kind);
    const yr = st.year === "all" ? "Ever" : String(st.year);
    k.pcSky = [{ t: "sun", x: cx + 200, y: 704, r: 236, cols: [R[2], "#fcd9b8", R[0]] }, { t: "birds", pts: [[892, 222, 22], [948, 248, 16], [846, 252, 13]] }];
    ctx.textAlign = "center"; ctx.fillStyle = R[7];
    const nm = o.user ? `${o.user}'s` : "Your"; fitS(ctx, nm, W - 2 * M, 72, s => fr(s, 600), 28); ctx.fillText(nm, cx, 306, W - 2 * M);
    fitS(ctx, yr, W - 2 * M, 340, fr, 150); paper(ctx, yr, cx, 628, R[5], R, { blur: 16, dx: 5, dy: 9, sa: 0.32 });
    ctx.textAlign = "left";
    // the sheets, back to front: two near ridges with pines, three deep ones, the stats on the last
    const e1 = wave("c1", 700, 15), e2 = wave("c2", 880, 22), e3 = wave("c3", 1000, 24), e4 = wave("c4", 1120, 20), e5 = wave("c5", 1250, 16), e6 = wave("c6", 1540, 18);
    sheet(ctx, e1, R[2], R);
    sheet(ctx, e2, R[3], R, { extra: pines(e2, r, 90, 300, 4, 46, 84).concat(pines(e2, r, 820, 1000, 3, 40, 72)) });
    sheet(ctx, e3, R[4], R, { extra: pines(e3, r, 40, 210, 3, 62, 100).concat(pines(e3, r, 930, 1040, 2, 56, 90)) });
    sheet(ctx, e4, R[5], R, { extra: pines(e4, r, 860, 1040, 3, 80, 124) });
    sheet(ctx, e5, R[6], R, { extra: pines(e5, r, 30, 120, 2, 100, 140) });
    // the tall front pines keep to the edges, clear of the totals (two lines at most, centred, never wider than 848)
    sheet(ctx, e6, R[7], R, { extra: pines(e6, r, 10, 70, 2, 150, 196).concat(pines(e6, r, 1010, 1070, 2, 140, 180)) });
    // on the first ridge, the line; on the deep sheet, the totals
    ctx.textAlign = "center"; ctx.fillStyle = R[8];
    fitS(ctx, writer ? "on AO3, written." : "on AO3, wrapped.", W - 2 * M, 64, s => fr(s, 600), 36); ctx.fillText(writer ? "on AO3, written." : "on AO3, wrapped.", cx, 810);
    ctx.fillStyle = R[0]; ctx.font = it(46);
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    K.lines(ctx, line, W - 2 * M - 40, 3).forEach((l, i) => ctx.fillText(l, cx, 1340 + i * 62));
    ctx.textAlign = "left";
    return slot(k.id);
  }

  // ── the numbers cards (reader and writer): a dawn sun behind the first sheet, the big count cut from paper on the
  // sky, then one sheet per smaller stat and the small print at the foot ──
  function bigScene(ctx, st, k, intro, big, unit, rows, note) {
    const R = ramp(k.id);
    k.pcSky = [{ t: "sun", x: 846, y: 772, r: 178, cols: [R[2], R[0]] }];
    ctx.fillStyle = R[8]; ctx.font = fr(60, 600); ctx.fillText(intro, M, 330);
    const s = fitS(ctx, big, W - 2 * M + 10, 300, fr, 110), by = Math.round(352 + s * 0.74);
    paper(ctx, big, M - 8, by, R[5], R, { blur: 14, dx: 5, dy: 8, sa: 0.3 });
    ctx.fillStyle = R[8]; ctx.font = fr(60, 600); ctx.fillText(unit, M, by + 92);
    const fl = footLay(ctx, note);
    statSheets(ctx, k, R, rows, by + 152, fl.top - 10, [2, 3, 5, 6]);
    foot(ctx, k, R, note, 7);
    return slot(k.id);
  }
  const novelRow = st => [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"];
  function numbers(ctx, st, o, k) {
    return bigScene(ctx, st, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[K.fmt(st.words), "words, give or take"], novelRow(st), [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]], NOTE_R);
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    return bigScene(ctx, st, k, "You wrote", K.fmt(st.words), all ? "words on AO3" : `words in ${st.year}`,
      [[K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")], novelRow(st),
        [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
      all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // ── tags: paper clouds as big as their counts drifting over the hills ──
  function tags(ctx, st, o, k) {
    const R = ramp(k.id), rr = K.rng("tags:" + st.kind);
    k.pcSkyCol = R[2];
    ctx.fillStyle = R[8]; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.font = it(40); ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 410, W - 2 * M);
    const list = st.tags.slice(0, 14), max = list[0] ? list[0].n : 1, X0 = M - 34, X1 = W - M + 34, gap = 22, top = 486, bottom = 1424;
    const items = list.map((t, i) => {
      const s = Math.round(32 + 24 * Math.sqrt(t.n / max)), f = bo(s, i < 3 ? 800 : 600), padX = Math.round(s * 0.75), h = Math.round(s * 1.7);
      ctx.font = f; let label = t.name.length > 34 ? t.name.slice(0, 33) + "…" : t.name;
      while (ctx.measureText(label).width > X1 - X0 - 2 * padX && label.length > 4) label = label.slice(0, -2) + "…";
      const tw = ctx.measureText(label).width;
      return { label, s, f, h, tw, w: Math.max(Math.round(tw + 2 * padX), h * 2), top3: i < 3 };
    });
    const rows = []; let cur = [], cw = 0;
    items.forEach(c => { if (cur.length && cw + gap + c.w > X1 - X0) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + c.w; cur.push(c); });
    if (cur.length) rows.push(cur);
    const rowH = row => Math.round(Math.max(...row.map(c => c.h)) * 1.3 + 10);
    const keep = []; let used = 0;
    for (const row of rows) { const h = rowH(row); if (used + h > bottom - top) break; keep.push(row); used += h; }
    // a short list floats in the middle of the sky rather than bunching under the title
    const g = Math.min(64, (bottom - top - used) / (keep.length + 1));
    let y = top + Math.max(g, (bottom - top - used - g * (keep.length - 1)) / 2);
    keep.forEach(row => {
      const rh = rowH(row), wsum = row.reduce((a, c) => a + c.w, 0) + gap * (row.length - 1);
      let x = X0 + (X1 - X0 - wsum) / 2;
      row.forEach(c => {
        const cy = y + rh * 0.58 + (rr() - 0.5) * 12;
        cloud(ctx, x, cy - c.h / 2, c.w, c.h, c.top3 ? R[0] : K.mix(R[0], R[1], 0.55), R, rr);
        ctx.fillStyle = R[8]; ctx.font = c.f; ctx.fillText(c.label, x + (c.w - c.tw) / 2, cy + c.s * 0.36);
        x += c.w + gap;
      });
      y += rh + g;
    });
    // rolling hills under the clouds
    const h1 = lift(wave("tg1", 1500, 14), [{ x: 230, hw: 300, h: 46, base: 1500, kind: "hill" }, { x: 860, hw: 330, h: 58, base: 1500, kind: "hill" }]);
    const h2 = lift(wave("tg2", 1590, 12), [{ x: 560, hw: 340, h: 54, base: 1590, kind: "hill" }]);
    sheet(ctx, h1, R[4], R, { xs: [230, 860] });
    sheet(ctx, h2, R[5], R, { xs: [560], extra: pines(h2, rr, 120, 300, 3, 40, 70).concat(pines(h2, rr, 840, 990, 3, 36, 64)) });
    sheet(ctx, wave("tg3", 1676, 14), R[6], R);
    return slot(k.id);
  }

  // ── ratings: five strata of paper, each as thick as its count, mildest at the top ──
  const RC = { "General Audiences": "#e2eac4", "Teen And Up Audiences": "#f7c977", "Mature": "#ef9f55", "Explicit": "#a8402f", "Not Rated": "#cfc6d6" };
  function ratings(ctx, st, o, k) {
    const R = ramp(k.id), base = st.kind === "writer" ? st.matched : st.works;
    k.pcSky = [{ t: "sun", x: 862, y: 526, r: 168, cols: [R[2], R[0]] }];
    ctx.fillStyle = R[8]; const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k, false);
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    ctx.font = bo(44, 600); const cl = cats ? K.lines(ctx, cats, W - 2 * M, 2) : [];
    const ct = cats ? 1744 - 40 - 52 - cl.length * 56 - 30 : 1700;
    const list = st.ratings, n = list.length, amp = 12, top = Math.max(hy + 18, 540), minB = 140;
    const tot = list.reduce((a, r) => a + r.n, 0) || 1, extra = Math.max(0, ct - 12 - top - minB * n);
    let y = top;
    const bands = list.map((r, i) => { const h = minB + extra * r.n / tot, b = { r, h, fn: wave("rt" + i, y, amp), col: RC[r.name] || R[3] }; y += h; return b; });
    bands.forEach(b => sheet(ctx, b.fn, b.col, R));
    bands.forEach((b, i) => {
      const tc = K.contrast(b.col, R[8]) >= 4.5 ? R[8] : R[0];
      const y0 = low(b.fn, 0, W), y1 = i < n - 1 ? high(bands[i + 1].fn, 0, W) : ct - 12, mid = (y0 + y1) / 2;
      ctx.fillStyle = tc; ctx.font = bo(48, 600); ctx.fillText(K.RSHORT[b.r.name] || b.r.name, M, Math.round(mid - 4));
      ctx.font = bo(34, 400); ctx.fillText(`${base ? Math.round(b.r.n / base * 100) : 0}%`, M, Math.round(mid + 42));
      const ns = Math.round(Math.min(120, Math.max(60, (y1 - y0 - 26) / 0.74)));
      ctx.font = fr(ns); ctx.textAlign = "right"; paper(ctx, K.fmt(b.r.n), W - M, Math.round(mid + ns * 0.36), tc, R, { blur: 6, dx: 2, dy: 4, sa: 0.24 }); ctx.textAlign = "left";
    });
    if (cats) {
      sheet(ctx, wave("rtc", ct, 10), R[7], R);
      ctx.fillStyle = R[0]; ctx.font = it(40); ctx.fillText("Categories", M, ct + 56);
      ctx.font = bo(44, 600); cl.forEach((l, i) => ctx.fillText(l, M, ct + 116 + i * 56));
    }
    return slot(k.id);
  }

  // ── one work in an arched window, then sea (or hills) in front with the big number on the deepest sheet ──
  // o: { title, work, subs, big, lines: [[str, font, lh, maxLines]], note }
  function workScene(ctx, st, k, o) {
    const R = ramp(k.id), sc = SCENE[k.id], rr = K.rng("ws:" + k.id), amp = 12, pad = 24;
    ctx.fillStyle = R[8]; const hy = heading(ctx, o.title, 330, k, false);
    const af = workArch(ctx, R, hy + 6, o.work, o.subs, 3);
    const fl = o.note ? footLay(ctx, o.note) : null, bottom = fl ? fl.top - 9 : 1748;
    const lines = o.lines.map(([str, f, lh, ml]) => { ctx.font = f; return { f, lh, ls: K.lines(ctx, str, W - 2 * M, ml || 1) }; });
    const linesH = lines.reduce((a, l) => a + l.lh * l.ls.length, 0);
    let s = 210, thin = 2;
    const need = () => Math.round(s * 0.74) + 26 + linesH;
    while (af + 44 + thin * 60 + amp + 2 * pad + need() > bottom && (s > 110 || thin > 0)) { if (s > 110) s -= 10; else thin--; }
    // the near sheets: choppy waves at sea, pines at dusk, round hills in the berry scenes
    let e = af + 44 + amp;
    for (let i = 0; i < thin; i++) {
      const base = wave(k.id + ":w" + i, e, amp, sc === "sea" ? 2.4 : 1);
      const fn = sc === "berry" ? lift(base, [{ x: i ? 820 : 230, hw: 260, h: 44, base: e, kind: "hill" }]) : base;
      sheet(ctx, fn, R[3 + i], R, { extra: sc === "dusk" ? pines(fn, rr, i ? 960 : 40, i ? 1050 : 110, 2, 54, 84) : null });
      e += 60;
    }
    const big = wave(k.id + ":big", e, amp, sc === "sea" ? 2.4 : 1); sheet(ctx, big, R[6], R);
    const y0 = e + amp + pad, room = bottom - pad - y0;
    let y = y0 + Math.max(0, (room - need()) / 2) + Math.round(s * 0.74);
    ctx.font = fr(s); fitS(ctx, o.big, W - 2 * M, s, fr, 60); paper(ctx, o.big, M - 4, y, R[0], R, { blur: 10, dx: 4, dy: 6, sa: 0.4 });
    y += 26;
    ctx.fillStyle = R[0];
    lines.forEach(l => { ctx.font = l.f; l.ls.forEach(t => { y += l.lh - 12; ctx.fillText(t, M, y); y += 12; }); });
    if (o.note) foot(ctx, k, R, o.note, 7);
    // with no small print, one more deep wave between the text and the front sheet
    else if (1748 - y > 150) sheet(ctx, wave(k.id + ":deep", Math.max(y + 56, 1636), 12, sc === "sea" ? 2.4 : 1), R[7], R);
    return slot(k.id);
  }
  function reread(ctx, st, o, k) {
    const w = st.reread, R = ramp(k.id);
    return workScene(ctx, st, k, { title: "The one you couldn't put down", work: w.t,
      subs: [["by " + w.a.join(", "), R[8]], [(w.f || []).map(shortF).join(", "), R[5]], [`${K.fmt(w.w)} words`, R[8], bo(34, 400)]],
      big: `${K.fmt(w.v)}×`, lines: [[w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", bo(46, 600), 62, 2]] });
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits, R = ramp(k.id);
    return workScene(ctx, st, k, { title: "Your most-read work", work: w.t, subs: [[fandomLine(w), R[5], bo(38, 400)]],
      big: K.fmt(w.h), lines: [[w.h === 1 ? "hit" : "hits", bo(52, 600), 66], [`${K.fmt(w.k)} kudos · ${plural(w.cm, "comment thread")} · ${plural(w.b, "bookmark")}`, bo(40, 400), 52, 2]],
      note: st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.` });
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, R = ramp(k.id), r = Math.round(w.k / w.h * 1000) / 10;
    return workScene(ctx, st, k, { title: "The one they loved most", work: w.t, subs: [[fandomLine(w), R[5], bo(38, 400)]],
      big: String(r), lines: [["kudos per 100 hits", bo(52, 600), 66], [`Across all the works on these cards, it was ${st.kph}.`, it(40), 52, 2]],
      note: "Works with fewer than 100 hits are left out." });
  }

  // ── the long haul: the word count cut from paper over a pine forest, the WIPs on the deep sheets ──
  function longhaul(ctx, st, o, k) {
    const R = ramp(k.id), w = st.longest, rr = K.rng("longhaul");
    ctx.fillStyle = R[8]; heading(ctx, "The long haul", 330, k, true);
    ctx.font = it(40); ctx.fillText(st.year === "all" ? "Your longest fic" : "Your longest fic this year", M, 410);
    const num = K.fmt(w.w), s = fitS(ctx, num, W - 2 * M, 220, fr, 100), by = Math.round(440 + s * 0.74);
    paper(ctx, num, M - 6, by, R[5], R, { blur: 12, dx: 4, dy: 7, sa: 0.3 });
    ctx.fillStyle = R[8]; ctx.font = bo(48, 600); ctx.fillText("words", M, by + 72);
    ctx.font = it(54); let y = by + 172; K.lines(ctx, w.t, W - 2 * M, 3).forEach(l => { ctx.fillText(l, M, y); y += 66; });
    ctx.font = bo(38, 400); ctx.fillText(K.lines(ctx, "by " + w.a.join(", "), W - 2 * M, 1)[0] || "", M, y - 2);
    const end = y + 10;
    // the forest: two ridges with pines, then the deep sheets with the works in progress
    const blockH = 22 + 89 + 26 + 2 * 52 + 24;
    const e3 = 1748 - 150 - blockH - 12, e1 = Math.max(end + 120, e3 - 136), e2 = e1 + 66;
    const sr = Math.max(70, Math.min(160, e1 - 30 - end - 20));
    k.pcSky = [{ t: "sun", x: 812, y: e1 - 30, r: sr, cols: [R[2], R[0]] }];
    const f1 = wave("lh1", e1, 16), f2 = wave("lh2", e2, 14);
    sheet(ctx, f1, R[3], R, { extra: pines(f1, rr, 40, 300, 4, 70, 112).concat(pines(f1, rr, 900, 1050, 2, 64, 96)) });
    sheet(ctx, f2, R[4], R, { extra: pines(f2, rr, 330, 520, 3, 56, 86).concat(pines(f2, rr, 640, 760, 2, 50, 76)) });
    const f3 = wave("lh3", e3, 12); sheet(ctx, f3, R[6], R);
    ctx.fillStyle = R[0]; let yy = e3 + 12 + 22 + 89;
    ctx.font = fr(120); paper(ctx, `${Math.round(st.wipShare * 100)}%`, M - 4, yy, R[0], R, { blur: 8, dx: 3, dy: 5, sa: 0.4 });
    yy += 26; ctx.fillStyle = R[0]; ctx.font = bo(42, 600);
    K.lines(ctx, "of your fics were still works in progress. Brave.", W - 2 * M, 2).forEach(l => { yy += 40; ctx.fillText(l, M, yy); yy += 12; });
    const f4 = wave("lh4", 1748 - 118, 10); sheet(ctx, f4, R[7], R);
    ctx.fillStyle = R[0]; ctx.font = bo(36, 400);
    ctx.fillText(K.lines(ctx, `${K.fmt(st.oneshots)} oneshots · average fic ${K.fmt(st.avgWords)} words`, W - 2 * M, 1)[0], M, 1748 - 118 + 10 + 58);
    return slot(k.id);
  }

  // ── months: three ranges of four hills, each hill as tall as its month, with the month and its count on it ──
  function months(ctx, st, o, k) {
    const R = ramp(k.id), b = st.busiest, max = Math.max(1, ...st.months);
    k.pcSky = [{ t: "sun", x: 900, y: 700, r: 138, cols: [R[2], "#fcd9b8", R[0]] }];
    ctx.fillStyle = R[8]; heading(ctx, st.year === "all" ? "Your reading, by month" : "Your reading year", 330, k, true);
    ctx.font = it(44); K.lines(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(st.months[b], "fic")}.`, W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, M, 430 + i * 56));
    const bases = [880, 1180, 1480], cols = [207, 429, 651, 873], cis = [3, 5, 6], hw = 128, hMin = 128, hMax = 280;
    const ranges = bases.map((base, row) => {
      const feats = cols.map((x, j) => ({ x, hw, h: hMin + (hMax - hMin) * st.months[row * 4 + j] / max, base, kind: "hill" }));
      return { fn: lift(wave("mo" + row, base, 9), feats), feats, base, ci: cis[row] };
    });
    // one size for every count, the largest that fits inside the smallest room
    const my = base => base - 22, cyOf = base => my(base) - 42;
    let ns = 64;
    for (; ns > 34; ns -= 2) {
      ctx.font = fr(ns); let ok = true;
      ranges.forEach(g => g.feats.forEach((f, j) => {
        const capTop = cyOf(g.base) - ns * 0.72 - 8, fracH = (f.base + 9 - capTop) / f.h;
        const room = fracH >= 1 ? 0 : 2 * f.hw * reach("hill", fracH) - 16;
        if (ctx.measureText(K.fmt(st.months[ranges.indexOf(g) * 4 + j])).width > room) ok = false;
      }));
      if (ok) break;
    }
    ranges.forEach(g => sheet(ctx, g.fn, R[g.ci], R, { xs: cols }));
    ranges.forEach((g, row) => {
      const tc = ink(R, g.ci), behind = row ? cis[row - 1] : 1;
      g.feats.forEach((f, j) => {
        const i = row * 4 + j;
        ctx.textAlign = "center";
        ctx.fillStyle = tc; ctx.font = bo(30, 600); ctx.fillText(K.MONTHS[i], f.x, my(g.base));
        ctx.font = fr(ns); paper(ctx, K.fmt(st.months[i]), f.x, cyOf(g.base), tc, R, { blur: 5, dx: 2, dy: 3, sa: 0.26 });
        ctx.textAlign = "left";
        // the busiest month (always the tallest hill) gets a star cut into it, above its count
        if (i === b) star(ctx, f.x, cyOf(g.base) - ns * 0.72 - 34, 17, tc, R);
      });
      void behind;
    });
    foot(ctx, k, R, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), 7);
    return slot(k.id);
  }
  // a five-point star cut from paper
  function star(ctx, x, y, r, col, R) {
    const p = new Path2D();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; i ? p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    p.closePath();
    ctx.save(); ctx.translate(2, 4); ctx.fillStyle = rgba(R[8], 0.25); ctx.fill(p); ctx.restore();
    ctx.fillStyle = col; ctx.fill(p);
  }

  // ── reader / writer type: the name cut from paper in the sky, the line and the traits on the sheets below ──
  function type(ctx, st, o, k) {
    const R = ramp(k.id), t = st.type, rr = K.rng("type");
    k.pcSky = [{ t: "sun", x: 872, y: 306, r: 112, cols: [R[2], R[0]] }, { t: "birds", pts: [[690, 262, 18], [734, 284, 13]], col: R[6] }];
    ctx.fillStyle = R[8]; ctx.font = bo(52, 600); ctx.fillText(st.kind === "writer" ? "Your writer type" : "Your reader type", M, 330);
    ctx.font = it(56); ctx.fillText("The", M, 452);
    const name = t.name.replace(/^The /, ""), { s, ls } = wrapFit(ctx, name, W - 2 * M, 3, 150, fr, 64), lh = Math.round(s * 1.0);
    let y = 452 + 30 + Math.round(s * 0.74);
    ls.forEach((l, i) => paper(ctx, l, M - 4, y + i * lh, R[5], R, { blur: 12, dx: 4, dy: 7, sa: 0.3 }));
    const end = y + (ls.length - 1) * lh + Math.round(s * 0.24);
    // the line on a pale sheet, the traits on the next, then rolling hills
    ctx.font = it(46); const tl = K.lines(ctx, t.line, W - 2 * M, 4);
    ctx.font = bo(40, 600); const trl = t.traits.length ? K.lines(ctx, "With a side of: " + t.traits.join(", "), W - 2 * M, 2) : [];
    const e1 = end + 56, e2 = e1 + 40 + tl.length * 60 + 36, e3 = e2 + 40 + trl.length * 52 + (trl.length ? 64 : 24);
    const f1 = wave("ty1", e1, 12), f2 = wave("ty2", e2, 12);
    sheet(ctx, f1, R[2], R); sheet(ctx, f2, R[4], R);
    // rolling hills with round paper trees, as many layers as the room takes
    const nH = 1700 - e3 > 330 ? 3 : 1700 - e3 > 190 ? 2 : 1, step = (1700 - e3) / nH;
    for (let i = 0; i < nH; i++) {
      const base = e3 + 64 + i * step, xa = 160 + rr() * 220, xb = 640 + rr() * 260;
      const fn = lift(wave("ty" + (3 + i), base, 10), [{ x: xa, hw: 250, h: 56 + rr() * 30, base, kind: "hill" }, { x: xb, hw: 290, h: 64 + rr() * 34, base, kind: "hill" }]);
      sheet(ctx, fn, R[5 + Math.min(2, i + 3 - nH)], R, { xs: [xa, xb], extra: trees(fn, rr, i % 2 ? xa + 120 : xb - 150, i % 2 ? xa + 300 : xb + 40, 2, 52 + i * 12, 76 + i * 14) });
    }
    ctx.fillStyle = R[8]; ctx.font = it(46); tl.forEach((l, i) => ctx.fillText(l, M, e1 + 12 + 58 + i * 60));
    ctx.font = bo(40, 600); trl.forEach((l, i) => ctx.fillText(l, M, e2 + 12 + 52 + i * 52));
    return slot(k.id);
  }
  // round paper trees (a disc on a trunk) standing along an edge
  function trees(fn, r, x0, x1, n, h0, h1) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * (n > 1 ? i / (n - 1) : 0.5) + (r() - 0.5) * 20, y = fn(x), h = h0 + r() * (h1 - h0), rad = h * 0.34, p = new Path2D();
      p.rect(x - h * 0.045, y - h * 0.5, h * 0.09, h * 0.5 + 10); p.moveTo(x + rad, y - h + rad); p.arc(x, y - h + rad, rad, 0, Math.PI * 2);
      out.push(p);
    }
    return out;
  }

  // ── summary: a pale page of tags laid in front of the ridges, the name on a deeper sheet, the totals on the deepest ──
  function summaryCard(ctx, st, o, k) {
    const R = ramp(k.id), writer = st.kind === "writer", all = st.year === "all", L = M, RX = W - M, kw = 290;
    k.pcSky = [{ t: "sun", x: 852, y: 404, r: 150, cols: [R[2], R[0]] }];
    ctx.fillStyle = R[8]; ctx.font = it(46);
    ctx.fillText(writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), M, 292, W - 2 * M);
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    const rows = [["Rating:", topR && topR.n ? topR.name : "", R[8]], ["Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", ")],
      ["Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", ")], ["Characters:", st.chars.slice(0, 4).map(s => s.name).join(", ")],
      ["Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", ")]].filter(r => r[1]);
    // the name: shrunk until its longest word fits, at most two lines
    const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`;
    let ns = 64; ctx.font = bo(ns, 800);
    while (ns > 30 && Math.max(...nm.split(/\s+/).map(w => ctx.measureText(w).width)) > RX - L) { ns -= 2; ctx.font = bo(ns, 800); }
    const nl = K.lines(ctx, nm, RX - L, 2), nlh = Math.round(ns * 1.1);
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    const sTop = 1748 - 12 - 246, nTop = sTop - (24 + nl.length * nlh + 56 + 26);
    // the rows, shrunk until they fit on the page
    let vs = 36, vl = 3, lay;
    for (;;) {
      ctx.font = bo(vs, 400); let y = 560 + vs; const out = [];
      rows.forEach(([key, v, col]) => { const ls = K.lines(ctx, v, RX - L - kw, vl); out.push({ key, ls, col, y }); y += Math.max(ls.length, 1) * Math.round(vs * 1.28) + 24; });
      lay = { out, end: y };
      if (y <= nTop - 20) break;
      if (vs > 30) vs -= 2; else if (vl > 2) vl = 2; else break;
    }
    sheet(ctx, lift(wave("su1", 404, 12), [{ x: 180, hw: 260, h: 40, base: 404, kind: "hill" }]), R[3], R, { xs: [180] });
    sheet(ctx, wave("su2", 452, 12), R[4], R);
    sheet(ctx, wave("su3", 500, 9), R[0], R, { sa: 0.32 });
    lay.out.forEach(r => {
      ctx.fillStyle = R[8]; ctx.font = bo(30, 600); ctx.fillText(r.key, L, r.y);
      ctx.fillStyle = r.col || R[5]; ctx.font = bo(vs, 400); r.ls.forEach((l, i) => ctx.fillText(l, L + kw, r.y + i * Math.round(vs * 1.28)));
    });
    sheet(ctx, wave("su4", nTop, 10), R[5], R);
    ctx.fillStyle = R[0]; ctx.font = bo(ns, 800); let y = nTop + 10 + 24 + Math.round(ns * 0.74);
    nl.forEach(l => { ctx.fillText(l, L, y); y += nlh; });
    ctx.font = it(36); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L, y + 4 - nlh + 52);
    sheet(ctx, wave("su5", sTop, 10), R[7], R);
    stats.forEach(([key, v], i) => {
      const x = L + (i % 2) * ((RX - L) / 2), yy = sTop + 10 + 24 + 30 + Math.floor(i / 2) * 112;
      ctx.fillStyle = R[0]; ctx.font = bo(30, 600); ctx.fillText(key + ":", x, yy);
      const vs2 = fitS(ctx, v, (RX - L) / 2 - 24, 58, fr, 34); paper(ctx, v, x, yy + 12 + Math.round(vs2 * 0.74), R[0], R, { blur: 5, dx: 2, dy: 3, sa: 0.4 });
    });
    return slot(k.id);
  }

  // ── writer: your readers showed up, one choppy wave per number ──
  function wreach(ctx, st, o, k) {
    const R = ramp(k.id);
    ctx.fillStyle = R[8]; const hy = heading(ctx, "Your readers showed up", 330, k, false), hb = k.pcHeadBox;
    if (hb.right < 700) k.pcSky = [{ t: "birds", pts: [[860, hb.bottom - 70, 20], [912, hb.bottom - 46, 14], [814, hb.bottom - 40, 12]], col: R[6] }];
    const rows = [[K.fmt(st.hits), st.hits === 1 ? "hit" : "hits"], [K.fmt(st.kudos), "kudos"], [K.fmt(st.comments), st.comments === 1 ? "comment thread" : "comment threads"], [K.fmt(st.bookmarks), st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([K.fmt(st.subs), st.subs === 1 ? "subscription" : "subscriptions"]);
    const note = st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`;
    const lead = st.userSubs ? `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.` : "";
    const fl = footLay(ctx, note, lead);
    statSheets(ctx, k, R, rows, hy + 24, fl.top - 10, rows.length === 5 ? [2, 3, 4, 5, 6] : [2, 3, 5, 6], { q: 2.4, size: 96 });
    foot(ctx, k, R, note, 7, lead);
    return slot(k.id);
  }

  F.addStyle("papercut", {
    label: "Papercut",
    files: [["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }]],
    // the skies are the light slots, the deep sheets the dark ones; hot is the berry used for text on lilac
    c: { ink: "#2c1636", violet: "#1f4f71", paper: "#f5f6e9", sun: "#fde3cc", coral: "#fcdfe2", mint: "#d6f0e9", lilac: "#e8def5", hot: "#a24e6e" },
    font(size, weight, role, italic) {
      if (role === "serif") return italic ? it(size) : weight >= 600 ? fr(size, 600) : `400 ${Math.round(size)}px ${ITAL}`;
      if (weight >= 800) return size >= 56 ? fr(size * 0.96) : bo(size, 800);
      return bo(size, weight >= 600 ? 600 : 400);
    },
    heading,
    frame(ctx, k) {
      const R = ramp(k.id), sky = k.pcSkyCol || R[1];
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      skyItems(ctx, k, R);
      progress(ctx, k, R, sky); headline(ctx, k, R);
    },
    // the nearest sheet, with the site's address on it; then the paper grain over everything
    over(ctx, k) {
      const R = ramp(k.id), fn = wave("front:" + k.id, 1760, 12);
      sheet(ctx, fn, R[8], R, { sa: 0.5 });
      ctx.textAlign = "center"; ctx.fillStyle = R[0];
      if (!k.opts.clean) { fitS(ctx, "ficwrapped.yansquared.com", W - 2 * M, 40, s => bo(s, 800), 28); ctx.fillText("ficwrapped.yansquared.com", W / 2, 1860); }
      else { ctx.globalAlpha = 0.8; ctx.font = bo(30, 600); ctx.fillText("FicWrapped", W / 2, 1856); ctx.globalAlpha = 1; }
      ctx.textAlign = "left";
      ctx.fillStyle = ctx.createPattern(grain(), "repeat"); ctx.fillRect(0, 0, W, H);
    },
    mark() {},
    // a panel is a sheet of paper laid on the scene; a sticker has a second sheet under it, offset (every card here is
    // drawn by this file, so this only matters if a new card turns up before it gets its own scene)
    panel(ctx, x, y, w, h, fill, rr, shadow) {
      const R = RAMPS.dusk;
      ctx.save();
      if (shadow) { ctx.fillStyle = R[4]; ctx.shadowColor = rgba(R[8], 0.3); ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.beginPath(); ctx.roundRect(x + 14, y + 14, w, h, 22); ctx.fill(); }
      ctx.fillStyle = fill; ctx.shadowColor = rgba(R[8], 0.3); ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.fill();
      ctx.restore();
    },
    rank,
    cards: {
      cover, numbers, tags, ratings, reread, longhaul, months, type, summary: summaryCard,
      wwords, wreach, wtop, wloved, wsummary: summaryCard,
      fandoms(ctx, st, o, k) { return ranked(ctx, st, k, "Where you lived", `${plural(st.fandoms.length, "fandom")} ${st.year === "all" ? "so far" : "this year"}`, st.fandoms, { label: x => x.short }); },
      ships(ctx, st, o, k) { return ranked(ctx, st, k, "The ships you sailed", "", st.ships, { size: 50 }); },
      characters(ctx, st, o, k) { return ranked(ctx, st, k, "Who you kept coming back to", "", st.chars, {}); },
      wfandoms(ctx, st, o, k) { return ranked(ctx, st, k, "Where you wrote", `${plural(st.fandoms.length, "fandom")} ${st.year === "all" ? "so far" : "this year"}`, st.fandoms, { label: x => x.short, unit: "work" }); },
      wships(ctx, st, o, k) { return ranked(ctx, st, k, "The ships you wrote", "", st.ships, { size: 50, unit: "work" }); },
      wchars(ctx, st, o, k) { return ranked(ctx, st, k, "Who you wrote about", "", st.chars, { unit: "work" }); }
    }
  });
  F.STYLES.papercut.cards.wcover = cover;
})();
