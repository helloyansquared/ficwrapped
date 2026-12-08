/* Cloud Nine: every card is a dreamy morning sky, clear blue overhead fading to lilac-white at the horizon, with big puffy
   cumulus clouds (soft rounded lobes lit from the upper left, blue-gray undersides), soft pastel rainbows and a few
   sparkles. The progress is a little rainbow that fills in card by card; the cover's year rises out of a cloud bank under a
   rainbow; big numbers ride on clouds as big as their values; ranked lists are clouds stretched as long as their counts
   (ships: rainbows bridging two clouds); the tags fill one big word cloud; the months are twelve clouds drifting out from a column of month names, as wide as their
   counts (an empty month is a thin wisp); the ratings are five rainbows; the reader type flies on a hot-air balloon.
   Every shape is drawn here with paths and gradients; no artwork, brand, product or character is copied. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2;
  const ROUND = "Fredoka, 'Bricolage Grotesque', system-ui, sans-serif", BODY = "'Bricolage Grotesque', system-ui, sans-serif", ITAL = "Literata, serif";
  const fr = (s, w) => `${w || 600} ${Math.round(s)}px ${ROUND}`;
  const bo = (s, w) => `${w || 400} ${Math.round(s)}px ${BODY}`;
  const it = s => `italic 400 ${Math.round(s)}px ${ITAL}`;
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  // type: deep navy (all body text), periwinkle (labels on cloud white), rose (the one accent)
  const NAVY = "#1e2a5e", PERI = "#4b58b5", VIO = "#3b4aa0", ROSE = "#a8326e";
  // the skies, top to horizon, one per light slot; the slot colour itself is the middle of its sky
  const SKY = {
    paper: ["#8cc0f1", "#c3dbf8", "#f1effc"],
    mint: ["#7cbcee", "#bfdff7", "#eef6fc"],
    lilac: ["#9db3f0", "#cfd5f8", "#f5f0fd"],
    sun: ["#8ec3f2", "#cde1f8", "#fdf1e7"],
    coral: ["#a1b8f1", "#d7d8f7", "#fcebf2"]
  };
  // pastel rainbow, outside to inside
  const BANDS = ["#f6a7bd", "#f9c89f", "#f5e192", "#ace0b8", "#a6c6f2", "#c2b0ee"];
  const UNDER = "#b4c2e4", MIDT = "#d9e1f4";

  // ── text ──
  function fitF(ctx, str, maxW, size, f, min) { let s = size; ctx.font = f(s); while (s > (min || 18) && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = f(s); } return s; }
  function wraps(ctx, str, maxW) {
    const words = String(str).split(/\s+/); let n = 1, cur = "", ok = true;
    for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // shrink until str wraps into at most n lines with no word cut, then give back the lines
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
    const gs = [...String(str)], ws = gs.map(g => ctx.measureText(g).width), tot = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, gs.length - 1), al = ctx.textAlign;
    ctx.textAlign = "left"; let cx = align === "center" ? x - tot / 2 : align === "right" ? x - tot : x;
    gs.forEach((g, i) => { ctx.fillText(g, cx, y); cx += ws[i] + gap; });
    ctx.textAlign = al; return tot;
  }

  // ── clouds ──
  // A cloud is a few rounded boxes with round lobes on them, as one path. Lit lobes get a dome of light toward the
  // upper left; the flat underside and the creases between lobes stay softly blue-gray. Seeded: a card always draws the
  // same sky. A cumulus: a flat base (a pill from x0 to x1 on the line yb) with lobes rising from it, tallest at the peak.
  function cumulus(x0, x1, yb, h, seed, o) {
    o = o || {}; const r = K.rng("cl:" + seed), w = x1 - x0, hb = Math.max(12, Math.min(h * (o.base || 0.38), w * 0.3));
    const pk = o.peak == null ? 0.32 + 0.36 * r() : o.peak, sp = o.width || 0.34, lobes = [];
    const prof = t => Math.exp(-Math.pow((t - pk) / sp, 2));
    let x = x0 + hb * 0.5;
    for (;;) {
      const t = Math.min(1, Math.max(0, (x - x0) / w)), rise = (h - hb) * (0.16 + 0.84 * prof(t)) * (0.78 + 0.44 * r());
      const rr = Math.max(hb * 0.46, (hb * 0.76 + rise) / 2);
      lobes.push([x, yb - hb * 0.24 - rr, rr, 1]);
      if (x >= x1 - hb * 0.5) break;
      x = Math.min(x1 - hb * 0.5, x + rr * (0.7 + 0.4 * r()));
    }
    // crown: smaller lobes on the shoulders of the tallest one, so the top reads as cauliflower rather than one dome
    if (o.crown !== false && lobes.length >= 3 && h > hb * 2) {
      const top = lobes.reduce((a, b) => (b[1] - b[2] < a[1] - a[2] ? b : a)), cr = top[2];
      lobes.push([top[0] - cr * 0.55, top[1] - cr * 0.3, cr * (0.5 + 0.12 * r()), 1]);
      lobes.push([top[0] + cr * 0.6, top[1] - cr * 0.12, cr * (0.44 + 0.12 * r()), 1]);
    }
    // feet: a gently uneven underside for big clouds (in shade, never lit)
    // (lumps of uneven size hanging a little below the base line, so a long cloud never ends in a straight shelf)
    if (o.feet) for (let fx = x0 + hb * 0.7; fx < x1 - hb * 0.4;) { const fr2 = hb * (0.3 + 0.55 * r()); lobes.push([fx, yb - fr2 * (0.3 + 0.35 * r()), fr2, 0]); fx += fr2 * (1.1 + 0.9 * r()); }
    const tp = Math.min(...lobes.map(l => l[1] - l[2]));
    return { rects: [[x0, yb - hb, w, hb, hb / 2]], lobes, top: Math.min(tp, yb - hb), bot: Math.max(yb, ...lobes.map(l => l[1] + l[2])), x0, x1, yb, hb };
  }
  // a cloud you can write on: a rounded box edged all round with lobes (big along the top, small along the bottom)
  function panelCloud(x, y, w, h, seed) {
    const r = K.rng("pc:" + seed), lobes = [], R = Math.min(70, h * 0.3), big = Math.min(1, Math.max(0.6, w / 900));
    for (let t = x + R * 0.7; t < x + w - R * 0.5;) { const rr = (44 + 34 * r()) * big; lobes.push([t, y + rr * 0.3, rr, 1]); t += rr * (1.05 + 0.35 * r()); }
    for (let t = x + R * 0.9; t < x + w - R * 0.7;) { const rr = (26 + 16 * r()) * big; lobes.push([t, y + h - rr * 0.35, rr, 0]); t += rr * (1.3 + 0.4 * r()); }
    for (let t = y + R; t < y + h - R; ) { const rr = (30 + 18 * r()) * big; lobes.push([x + rr * 0.3, t, rr, t < y + h * 0.5 ? 1 : 0]); lobes.push([x + w - rr * 0.3, t + rr * 0.4, rr * (0.9 + 0.2 * r()), t < y + h * 0.5 ? 1 : 0]); t += rr * (1.25 + 0.4 * r()); }
    return { rects: [[x, y, w, h, R]], lobes, top: Math.min(...lobes.map(l => l[1] - l[2])), bot: Math.max(y + h, ...lobes.map(l => l[1] + l[2])), x0: x, x1: x + w, panel: true };
  }
  function cloudPath(c) {
    const p = new Path2D();
    c.rects.forEach(([x, y, w, h, rr]) => p.roundRect(x, y, w, h, rr));
    c.lobes.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
    return p;
  }
  function paint(ctx, c, o) {
    o = o || {}; const p = c.p || (c.p = cloudPath(c)), h = c.bot - c.top, s = o.shade || Math.max(4, Math.min(22, h * 0.065));
    ctx.save();
    ctx.fillStyle = o.under || UNDER; ctx.fill(p);
    ctx.clip(p);
    ctx.translate(-s * 0.25, -s * 1.1);
    const g = ctx.createLinearGradient(0, c.top, 0, c.bot);
    if (c.panel) { g.addColorStop(0, "#ffffff"); g.addColorStop(0.75, "#f7f9fe"); g.addColorStop(1, "#e3e9f7"); }
    else { g.addColorStop(0, "#f2f5fd"); g.addColorStop(1, o.foot || MIDT); }
    ctx.fillStyle = g; ctx.fill(p);
    ctx.translate(s * 0.25, s * 1.1);
    c.lobes.forEach(([x, y, r, lit]) => {
      if (!lit) return;
      const lx = x - r * 0.2, ly = y - r * 0.26, lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, r * 1.08);
      lg.addColorStop(0, "#ffffff"); lg.addColorStop(0.58, "rgba(255,255,255,0.94)"); lg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, r * 1.08, 0, TAU); ctx.fill();
    });
    ctx.restore();
    return c;
  }
  const cloud = (ctx, x0, x1, yb, h, seed, o) => paint(ctx, cumulus(x0, x1, yb, h, seed, o), o);
  // a thin streak of cloud, for an empty month
  function wisp(ctx, cx, yb, w, seed) {
    const c = cumulus(cx - w / 2, cx + w / 2, yb, 26, seed, { base: 0.55, crown: false, peak: 0.4, width: 0.5 });
    return paint(ctx, c, { shade: 3 });
  }

  // ── rainbows ──
  // a soft rainbow: one ring filled with a radial gradient through the bands, fading out at both edges
  function rainbow(ctx, cx, cy, ro, ri, alpha) {
    const g = ctx.createRadialGradient(cx, cy, ri, cx, cy, ro), n = BANDS.length;
    g.addColorStop(0, "rgba(194,176,238,0)");
    for (let i = 0; i < n; i++) g.addColorStop(0.08 + 0.84 * (n - 1 - i) / (n - 1), BANDS[i]);
    g.addColorStop(1, "rgba(246,167,189,0)");
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, ro, Math.PI, TAU); ctx.arc(cx, cy, ri, TAU, Math.PI, true); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // crisp bands along an arch (an ellipse rx by ry, its feet on the line cy), for the small rainbows
  function arch(ctx, cx, cy, rx, ry, bw, n) {
    ctx.save(); ctx.lineCap = "butt";
    for (let i = 0; i < (n || 5); i++) {
      const d = bw * (i + 0.5); ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(1, rx - d), Math.max(1, ry - d), 0, Math.PI, TAU);
      ctx.strokeStyle = BANDS[i]; ctx.lineWidth = bw + 0.8; ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = Math.max(1.5, bw * 0.16);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, TAU); ctx.stroke();
    ctx.restore();
  }
  // a four-point sparkle with a faint periwinkle edge, so it shows on cloud white and on the sky
  function sparkle(ctx, x, y, s, col) {
    K.shape(ctx, "sparkle", x, y, s * 1.35, 0, "rgba(75,88,181,0.28)");
    K.shape(ctx, "sparkle", x, y, s, 0, col || "#ffffff");
  }
  function glow(ctx, x, y, r, a, rgb) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb || "255,255,255"},${a})`); g.addColorStop(1, `rgba(${rgb || "255,255,255"},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }

  // ── a hot-air balloon: rainbow gores on a round envelope, a band at the mouth, ropes, a little basket ──
  function balloon(ctx, cx, top, rw, rh) {
    const N = 48, my = top + rh, pts = v => { const f = v < 0.56 ? Math.sqrt(Math.max(0, 1 - Math.pow((0.56 - v) / 0.56, 2))) : 1 - 0.7 * (3 * Math.pow((v - 0.56) / 0.44, 2) - 2 * Math.pow((v - 0.56) / 0.44, 3)); return f; };
    const at = (v, ph) => [cx + rw * pts(v) * Math.sin(ph), top + v * rh];
    const env = new Path2D(); for (let i = 0; i <= N; i++) { const [x, y] = at(i / N, -Math.PI / 2); i ? env.lineTo(x, y) : env.moveTo(x, y); } for (let i = N; i >= 0; i--) { const [x, y] = at(i / N, Math.PI / 2); env.lineTo(x, y); } env.closePath();
    ctx.save();
    // ropes and basket first, the envelope over their tops
    const bw = rw * 0.42, by = my + rh * 0.2, bh = rh * 0.15;
    ctx.strokeStyle = "rgba(30,42,94,0.7)"; ctx.lineWidth = Math.max(1.5, rw * 0.012);
    ctx.beginPath(); [-1, -0.35, 0.35, 1].forEach(m => { ctx.moveTo(cx + m * rw * 0.27, my - 2); ctx.lineTo(cx + m * bw * 0.46, by + 2); }); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - bw / 2, by); ctx.lineTo(cx + bw / 2, by); ctx.lineTo(cx + bw * 0.42, by + bh); ctx.lineTo(cx - bw * 0.42, by + bh); ctx.closePath();
    ctx.fillStyle = "#c99b6d"; ctx.fill(); ctx.save(); ctx.clip();
    ctx.strokeStyle = "#9c7048"; ctx.lineWidth = Math.max(1, bh * 0.09); ctx.beginPath();
    for (let q = 1; q < 4; q++) { ctx.moveTo(cx - bw / 2, by + bh * q / 4); ctx.lineTo(cx + bw / 2, by + bh * q / 4); }
    for (let q = -3; q <= 3; q++) { ctx.moveTo(cx + q * bw / 7, by); ctx.lineTo(cx + q * bw / 7 * 0.86, by + bh); }
    ctx.stroke(); ctx.restore();
    ctx.fillStyle = "#8a5f3b"; ctx.beginPath(); ctx.roundRect(cx - bw / 2 - 4, by - bh * 0.16, bw + 8, bh * 0.26, bh * 0.1); ctx.fill();
    // the envelope: gores in the pastel bands, curving with it
    ctx.save(); ctx.clip(env);
    const G = 10;
    for (let g = 0; g < G; g++) {
      const p0 = -Math.PI / 2 + g * Math.PI / G, p1 = p0 + Math.PI / G; ctx.beginPath();
      for (let i = 0; i <= N; i++) { const [x, y] = at(i / N, p0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      for (let i = N; i >= 0; i--) { const [x, y] = at(i / N, p1); ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fillStyle = g % 2 ? "#fdfbff" : BANDS[(g / 2) % BANDS.length]; ctx.fill();
      ctx.strokeStyle = "rgba(30,42,94,0.18)"; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // light from the upper left, shade to the right and below
    const sh = ctx.createLinearGradient(cx - rw, 0, cx + rw, 0); sh.addColorStop(0, "rgba(255,255,255,0.4)"); sh.addColorStop(0.42, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(40,50,110,0.22)");
    ctx.fillStyle = sh; ctx.fillRect(cx - rw, top, 2 * rw, rh);
    glow(ctx, cx - rw * 0.35, top + rh * 0.25, rw * 0.45, 0.55);
    ctx.restore();
    ctx.strokeStyle = "rgba(30,42,94,0.5)"; ctx.lineWidth = Math.max(1.5, rw * 0.01); ctx.stroke(env);
    // the band at the mouth
    const [lx, ly] = at(0.93, -Math.PI / 2), [rx2] = at(0.93, Math.PI / 2);
    ctx.fillStyle = "#7f8bd0"; ctx.beginPath(); ctx.roundRect(lx - 2, ly, rx2 - lx + 4, rh * 0.07, rh * 0.02); ctx.fill();
    ctx.restore();
    return { bottom: by + bh };
  }

  // ── the frame ──
  function sky(ctx, k) {
    const s = SKY[k.slot] || SKY.paper, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, s[0]); g.addColorStop(0.55, s[1]); g.addColorStop(1, s[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r = K.rng("sky:" + k.id), sx = r() < 0.5 ? 150 + r() * 200 : W - 150 - r() * 200;
    glow(ctx, sx, 40 + r() * 120, 520, 0.42);
    // a couple of tiny far clouds and sparkles in the margins, where the cards never write
    [[r() < 0.5 ? 30 : W - 30, 560 + r() * 300, 0.5], [r() < 0.5 ? 30 : W - 30, 1150 + r() * 300, 0.4]].forEach(([x, y]) => sparkle(ctx, x, y, 16 + r() * 8));
  }
  // the progress: a small rainbow over the headline, one band segment per card, coloured in up to this one
  function progress(ctx, k) {
    const n = Math.max(1, k.total), cx = W / 2, cy = 150, ro = 100, ri = 72, gap = 0.045;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI + i * Math.PI / n + gap / 2, a1 = Math.PI + (i + 1) * Math.PI / n - gap / 2, cur = i === k.idx, o = cur ? ro + 10 : ro;
      ctx.beginPath(); ctx.arc(cx, cy, o, a0, a1); ctx.arc(cx, cy, ri, a1, a0, true); ctx.closePath();
      if (i <= k.idx) { ctx.fillStyle = BANDS[Math.min(BANDS.length - 1, Math.floor(i * BANDS.length / n))]; ctx.fill(); ctx.strokeStyle = "rgba(30,42,94,0.5)"; ctx.lineWidth = 2; ctx.stroke(); }
      else { ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fill(); ctx.strokeStyle = "rgba(30,42,94,0.25)"; ctx.lineWidth = 2; ctx.stroke(); }
    }
    ctx.restore();
    cloud(ctx, cx - 150, cx - 26, 194, 44, "pl", { crown: false, shade: 5 });
    cloud(ctx, cx + 26, cx + 150, 194, 44, "pr", { crown: false, shade: 5 });
  }
  function headline(ctx, k) {
    ctx.save(); ctx.fillStyle = NAVY; ctx.textAlign = "center";
    fitF(ctx, k.head, W - 2 * M, 36, s => fr(s, 500), 18); ctx.fillText(k.head, W / 2, 236, W - 2 * M);
    ctx.restore();
  }

  // a card title: centred Fredoka, up to two lines (one when `one`), shrunk rather than cut
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M; ctx.save(); ctx.textAlign = "center";
    const s1 = fitF(ctx, str, maxW, 92, s => fr(s, 600), 52);
    if (one || (s1 >= 80 && ctx.measureText(str).width <= maxW)) { ctx.fillText(str, W / 2, y, maxW); ctx.restore(); return y + 86; }
    // two balanced lines (no lone last word), shrunk until both fit; a single unbreakable word just shrinks
    const ws = String(str).split(/\s+/); let s = 92, ls = [str];
    if (ws.length > 1) {
      for (;;) {
        ctx.font = fr(s, 600); let best = null;
        for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" "), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (!best || m < best[0]) best = [m, a, b]; }
        ls = [best[1], best[2]]; if (best[0] <= maxW || s <= 52) break; s -= 2;
      }
    } else s = fitF(ctx, str, maxW, 92, z => fr(z, 600), 40);
    ctx.font = fr(s, 600); const lh = Math.round(s * 1.04);
    ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * lh, maxW)); ctx.restore();
    return y + ls.length * lh;
  }
  // a subtitle: one line if a slightly smaller size makes it fit, else two
  function sub(ctx, str, y) {
    ctx.save(); ctx.fillStyle = NAVY; ctx.font = it(42);
    if (ctx.measureText(str).width > W - 2 * M) fitF(ctx, str, W - 2 * M, 42, it, 36);
    if (ctx.measureText(str).width > W - 2 * M) ctx.font = it(42);
    const e = ctext(ctx, str, W / 2, y, W - 2 * M, 52, 2); ctx.restore(); return e;
  }
  const NOTE_MONTHS = st => String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.");
  function note(ctx, str, y) { ctx.save(); ctx.fillStyle = NAVY; ctx.font = bo(28); ctext(ctx, str, W / 2, y || 1680, W - 2 * M, 38, 2); ctx.restore(); }

  // ── ranked lists: each name over a cloud stretched as long as its count, the count written on the cloud's end.
  // The ships: a rainbow as long as the count, bridging two little clouds. A short list is drawn bigger. ──
  const BEAD = ["#f6a7bd", "#f9c89f", "#f5e192", "#ace0b8", "#c2b0ee"];
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n || 5); if (!items.length) return y;
    const ships = !!(k && /ships/.test(k.id)), max = Math.max(1, items[0].n), bottom = 1700, x0 = M + 76, full = W - M + 20 - x0;
    let sc = items.length <= 2 ? 1.3 : items.length === 3 ? 1.2 : 1.06, L;
    for (;;) {
      const ns = Math.round(o.size * sc), lh = Math.round(ns * 1.08), ch = Math.round((ships ? 118 : 96) * Math.min(1.15, sc)), gap = Math.round(34 * sc);
      ctx.font = fr(ns, 600);
      const rows = items.map(it => { const ls = K.lines(ctx, o.label(it), full - 20, 2); return { ls, h: ls.length * lh + ch + 10 }; });
      const tot = rows.reduce((s, r) => s + r.h, 0) + gap * (rows.length - 1);
      L = { ns, lh, ch, gap, rows, tot };
      if (sc <= 0.72 || y + tot <= bottom) break;
      sc -= 0.04;
    }
    if (y + L.tot < bottom - 60) y += Math.min(170, (bottom - y - L.tot) * 0.32);
    ctx.save();
    items.forEach((it, i) => {
      const { ls, h } = L.rows[i], seed = (k ? k.id : "rank") + i;
      ctx.fillStyle = NAVY; ctx.textAlign = "left"; ctx.font = fr(L.ns, 600);
      ls.forEach((l, j) => ctx.fillText(l, x0, y + L.ns * 0.8 + j * L.lh));
      // the place, on a pastel bead
      const by = y + L.ns * 0.48;
      ctx.fillStyle = BEAD[i % BEAD.length]; ctx.beginPath(); ctx.arc(M + 26, by, 29, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(30,42,94,0.4)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = NAVY; ctx.font = fr(32, 700); ctx.textAlign = "center"; ctx.fillText(String(i + 1), M + 26, by + 11);
      const top = y + ls.length * L.lh + 10, cnt = `${K.fmt(it.n)} ${o.unit}${it.n === 1 ? "" : "s"}`, cs = Math.round(L.ch * (ships ? 0.3 : 0.37));
      ctx.font = fr(cs, 600); const cw = ctx.measureText(cnt).width;
      if (ships) {
        // two little clouds, a rainbow between them as long as the count; the count on the right-hand cloud
        const rcw = cw + 56, span = Math.max(rcw * 0.5 + 90, (full - rcw * 0.5 - 40) * it.n / max), fy = top + L.ch, ry = L.ch * 0.62;
        const lx = x0 + 34, rx = lx + span;
        arch(ctx, (lx + rx) / 2, fy - 18, span / 2, ry, Math.max(5, ry * 0.11), 5);
        cloud(ctx, lx - 44, lx + 44, fy + 2, 52, seed + "l", { crown: false, shade: 5 });
        const c = cloud(ctx, rx - rcw / 2, rx + rcw / 2, fy + 4, Math.max(56, cs * 1.7), seed + "r", { crown: false, shade: 5, peak: 0.3 });
        ctx.fillStyle = VIO; ctx.textAlign = "center"; ctx.fillText(cnt, rx, fy - c.hb * 0.28);
      } else {
        const len = Math.max(cw + L.ch * 1.3, full * it.n / max);
        const c = cloud(ctx, x0 - 18, x0 - 18 + len, top + L.ch, L.ch, seed, { base: 0.48, width: 0.42, crown: false, peak: 0.28 });
        ctx.fillStyle = VIO; ctx.textAlign = "right"; ctx.fillText(cnt, c.x1 - c.hb * 0.6, top + L.ch - c.hb * 0.3);
      }
      y += h + L.gap;
    });
    ctx.restore();
    return y;
  }
  function ranked(ctx, k, title, subt, list, ro, bg) {
    ctx.fillStyle = NAVY; const y = heading(ctx, title, 340, k, false);
    let y2 = y - 30;
    if (subt) { sub(ctx, subt, y + 4); y2 = y + 30; }
    const o = Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54 }, ro);
    if (list.length) rank(ctx, list, y2 + 70, NAVY, null, o, k);
    else { ctx.save(); ctx.fillStyle = NAVY; ctx.font = it(46); ctx.textAlign = "center"; ctx.fillText("Nothing tagged here yet", W / 2, y2 + 240); ctx.restore(); }
    return bg;
  }
  const yearSub = (st, n, unit, all) => `${plural(n, unit)} ${st.year === "all" ? all : "this year"}`;
  const fandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you lived", yearSub(st, st.fandoms.length, "fandom", "in all"), st.fandoms, { label: x => x.short }, C.lilac);
  const ships = (ctx, st, o, k) => ranked(ctx, k, "The ships you sailed", "", st.ships, { size: 50 }, C.coral);
  const characters = (ctx, st, o, k) => ranked(ctx, k, "Who you kept coming back to", "", st.chars, {}, C.sun);
  const wfandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you wrote", yearSub(st, st.fandoms.length, "fandom", "so far"), st.fandoms, { label: x => x.short, unit: "work" }, C.lilac);
  const wships = (ctx, st, o, k) => ranked(ctx, k, "The ships you wrote", "", st.ships, { size: 50, unit: "work" }, C.coral);
  const wchars = (ctx, st, o, k) => ranked(ctx, k, "Who you wrote about", "", st.chars, { unit: "work" }, C.sun);

  // ── cover: the year on a cloud bank under a rainbow, a balloon drifting below ──
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", cx = W / 2;
    rainbow(ctx, cx, 1190, 650, 420);
    sparkle(ctx, 150, 600, 34); sparkle(ctx, 935, 520, 26); sparkle(ctx, 880, 640, 14); sparkle(ctx, 205, 500, 14);
    // the year rises out of a cloud bank: two tall clouds behind it, bleeding off both sides...
    cloud(ctx, -90, 470, 1300, 520, "cv-l", { peak: 0.18, width: 0.42, base: 0.3 });
    cloud(ctx, 610, 1170, 1300, 470, "cv-r", { peak: 0.82, width: 0.42, base: 0.3 });
    ctx.save(); ctx.textAlign = "center";
    const nm = o.user ? `${o.user}'s` : "Your";
    ctx.fillStyle = NAVY; fitF(ctx, nm, W - 2 * M, 80, s => fr(s, 600), 28); ctx.fillText(nm, cx, 380, W - 2 * M);
    const yr = st.year === "all" ? "Ever" : String(st.year);
    // digits stand taller than the lowercase of "Ever", so a word sits a little higher in the cloud
    fitF(ctx, yr, W - 2 * M - 40, 330, s => fr(s, 700), 120); ctx.fillText(yr, cx, /^[0-9]+$/.test(yr) ? 1104 : 1070);
    ctx.restore();
    // ...and a long low layer drifting in front of its feet, carrying the line
    cloud(ctx, -60, 1140, 1310, 230, "cv-front", { peak: 0.5, width: 0.9, base: 0.4, crown: false, feet: true });
    ctx.save(); ctx.textAlign = "center";
    ctx.fillStyle = PERI; ctx.font = fr(66, 600); ctx.fillText(writer ? "on AO3, written." : "on AO3, wrapped.", cx, 1226);
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.`
      : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.fillStyle = NAVY; ctx.font = it(46); ctext(ctx, line, cx, 1436, W - 2 * M - 40, 60, 3);
    ctx.restore();
    cloud(ctx, 50, 330, 1720, 110, "cv-low1", { shade: 9 });
    balloon(ctx, 850, 1520, 66, 130);
    cloud(ctx, 700, 980, 1760, 80, "cv-low2", { shade: 7 });
    return C.mint;
  }

  // ── numbers: the big one on a cloud bank, the rest on clouds as big as their values ──
  // log scale (words run to millions, novels to tens); rows of two, the second of each pair a little lower
  // the block is centred between top and bottom when there is room
  function valueClouds(ctx, rows, top, seed, maxH, bottom) {
    const lg = rows.map(r => Math.log10(Math.max(0, r[0]) + 1)), lo = Math.min(...lg), hi = Math.max(...lg);
    const sz = lg.map(l => hi - lo > 0.01 ? 0.6 + 0.4 * (l - lo) / (hi - lo) : 0.8), HM = maxH || 230, starts = [];
    for (let i = 0; i < rows.length; i += 2) starts.push(i);
    const rowH = starts.map(i => Math.max(...rows.slice(i, i + 2).map((_, j) => HM * sz[i + j]))), step = h => h + 44 + 118;
    const tot = rowH.reduce((a, h) => a + step(h), 0) - 30;
    let y = bottom ? top + Math.max(0, (bottom - top - tot) / 2) : top;
    starts.forEach((i, p) => {
      const pair = rows.slice(i, i + 2), single = pair.length === 1;
      pair.forEach(([v, txt, lab], j) => {
        // the label decides how far in from the edge the cloud sits, so a small cloud's label never runs off the card
        ctx.font = fr(34, 500); const lm = Math.max(320, HM * sz[i + j] * 2 + 20), lw = Math.min(lm, Math.max(...K.lines(ctx, lab, lm, 2).map(l => ctx.measureText(l).width)));
        const s = sz[i + j], h = HM * s, w = h * 2, half = Math.max(w, lw + 16) / 2, cx = single ? W / 2 : j ? W - 52 - half : 52 + half, yb = y + rowH[p] + (j ? 44 : 0);
        const c = cloud(ctx, cx - w / 2, cx + w / 2, yb, h, seed + i + j, { peak: j ? 0.6 : 0.4 });
        ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY;
        fitF(ctx, txt, w * 0.7, Math.round(h * 0.46), z => fr(z, 700), 30); ctx.fillText(txt, cx, yb - c.hb * 0.36);
        ctx.font = fr(34, 500); ctext(ctx, lab, cx, yb + 46, lm, 38, 2);
        ctx.restore();
      });
      y += step(rowH[p]);
    });
    return y;
  }
  function tally(ctx, k, lead, big, unit, rows, foot) {
    const cx = W / 2;
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; ctx.font = fr(60, 600); ctx.fillText(lead, cx, 340); ctx.restore();
    const c = cloud(ctx, 40, 1040, 820, 420, "tally:" + k.id, { peak: 0.5, width: 0.4, base: 0.36 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; fitF(ctx, big, 700, 250, s => fr(s, 700), 90); ctx.fillText(big, cx, 700);
    ctx.fillStyle = PERI; fitF(ctx, unit, 640, 52, s => fr(s, 600), 30); ctx.fillText(unit, cx, 780); ctx.restore();
    sparkle(ctx, 120, 470, 30); sparkle(ctx, 960, 430, 22);
    valueClouds(ctx, rows, 870, "tv:" + k.id, 240, 1630);
    note(ctx, foot);
    return C.paper;
  }
  const novelRow = st => [Math.max(0, st.novels), st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"];
  function numbers(ctx, st, o, k) {
    return tally(ctx, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[st.words, K.fmt(st.words), "words, give or take"], novelRow(st), [st.hours, K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [st.visits, K.fmt(st.visits), K.lx("visits in total")]],
      K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    return tally(ctx, k, "You wrote", K.fmt(st.words), all ? "words on AO3" : `words in ${st.year}`,
      [[st.works, K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")], novelRow(st),
        [st.fandoms.length, K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [st.avgWords, K.fmt(st.avgWords), "words per work"]],
      all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // ── tags: one big word cloud ──
  function tags(ctx, st, o, k) {
    ctx.fillStyle = NAVY; const hy = heading(ctx, "Your tags, wrangled", 340, k, true);
    sub(ctx, st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", hy + 2);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), inner = 760, gap = 26, COL = [NAVY, PERI, ROSE];
    const pieces = list.map((t, i) => {
      let s = Math.round(38 + 36 * Math.sqrt(t.n / max)); const f = z => fr(z, i < 3 ? 700 : 600); ctx.font = f(s); let lb = t.name;
      while (s > 30 && ctx.measureText(lb).width > inner) { s -= 2; ctx.font = f(s); }
      if (ctx.measureText(lb).width > inner) { while (lb.length > 1 && ctx.measureText(lb + "…").width > inner) lb = lb.slice(0, -1); lb = lb.trimEnd() + "…"; }
      return { s, lb, f, w: ctx.measureText(lb).width, col: COL[i % 3] };
    });
    const rows = []; let cur = [], cw = 0;
    pieces.forEach(p => { if (cur.length && cw + gap + p.w > inner) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + p.w; cur.push(p); });
    if (cur.length) rows.push(cur);
    const top = hy + 120, limit = 1560, keep = []; let tot = 0;
    for (const row of rows) { const rh = Math.round(Math.max(...row.map(p => p.s)) * 1.3); if (tot + rh > limit - top - 150) break; keep.push(row); tot += rh; }
    const ph = Math.max(560, tot + 200), py = top + Math.max(0, (limit - top - ph) * 0.45);
    paint(ctx, panelCloud(70, py, 940, ph, "tags:" + st.kind));
    let y = py + (ph - tot) / 2;
    ctx.save(); ctx.textBaseline = "alphabetic";
    keep.forEach(row => {
      const rh = Math.round(Math.max(...row.map(p => p.s)) * 1.3), used = row.reduce((a, p) => a + p.w, 0) + gap * (row.length - 1); let x = W / 2 - used / 2;
      row.forEach(p => { ctx.font = p.f(p.s); ctx.fillStyle = p.col; ctx.fillText(p.lb, x, y + rh * 0.76); x += p.w + gap; });
      y += rh;
    });
    ctx.restore();
    sparkle(ctx, 150, py - 30, 26); sparkle(ctx, 950, py + ph + 40, 20);
    return C.mint;
  }

  // ── ratings: five rainbows as big as their counts, each on two little clouds ──
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    ctx.fillStyle = NAVY; const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 340, k, false);
    const max = Math.max(1, ...st.ratings.map(r => r.n)), r1 = Math.max(hy + 260, 780), r2 = r1 + 470;
    const POS = [[212, r1], [540, r1], [868, r1], [376, r2], [704, r2]];
    st.ratings.forEach((r, i) => {
      const [x, fy] = POS[i] || [540, r2], f = Math.sqrt(r.n / max), R = 52 + 98 * f, bw = R * 0.12, pct = base ? Math.round(r.n / base * 100) : 0;
      arch(ctx, x, fy, R, R, bw, 5);
      const fw = Math.max(76, R * 0.86), fh = Math.max(40, R * 0.4), mid = R - bw * 2.5;
      cloud(ctx, x - mid - fw / 2, x - mid + fw / 2, fy + fh * 0.4, fh, "rt" + i + "l", { crown: false, shade: 5 });
      cloud(ctx, x + mid - fw / 2, x + mid + fw / 2, fy + fh * 0.4, fh, "rt" + i + "r", { crown: false, shade: 5 });
      ctx.save(); ctx.textAlign = "center";
      const nm = K.RSHORT[r.name] || r.name; ctx.font = fr(32, 600); const nw = ctx.measureText(nm).width;
      ctx.fillStyle = K.RCOL[r.name] || "#b8b3cc"; ctx.beginPath(); ctx.arc(x - nw / 2 - 18, fy + 78, 11, 0, TAU); ctx.fill(); ctx.strokeStyle = NAVY; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = NAVY; ctx.fillText(nm, x + 12, fy + 89);
      fitF(ctx, `${pct}%`, 280, 70, z => fr(z, 700), 40); ctx.fillText(`${pct}%`, x, fy + 162);
      ctx.font = bo(30, 600); ctx.fillText(plural(r.n, unit), x, fy + 204);
      ctx.restore();
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) { ctx.save(); ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.font = it(42); ctx.fillText("Categories", W / 2, r2 + 320); ctx.font = fr(42, 600); ctext(ctx, cats, W / 2, r2 + 380, W - 2 * M, 52, 2); ctx.restore(); }
    return C.coral;
  }

  // ── the months: twelve clouds as big as their counts, the count on each; an empty month is a thin wisp ──
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    ctx.fillStyle = NAVY; const hy = heading(ctx, st.year === "all" ? "Your months on AO3" : "Your reading year", 340, k, true);
    sub(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, hy + 2);
    // the month names run down the middle; each month's cloud drifts out to one side (January left, February right, and
    // so on), as wide as its count, with the count on it; an empty month is a thin wisp with its 0
    const max = Math.max(1, ...ms), top = Math.max(hy + 176, 660), step = Math.min(80, (1545 - top) / 11), CX = W / 2;
    for (let i = 0; i < 12; i++) {
      const n = ms[i], left = i % 2 === 0, cy = top + i * step, busy = i === b && n > 0;
      ctx.save(); ctx.textAlign = "center";
      ctx.fillStyle = NAVY; ctx.font = fr(32, busy ? 700 : 600); ctx.fillText(K.MONTHS_LONG[i], CX, cy + 11);
      if (n) {
        // the width follows the count, like a bar; a 1-fic month is still big enough to hold its number
        const w = Math.max(150, 350 * n / max), h = Math.min(step * 2 - 16, w * 0.46), x0 = left ? CX - 100 - w : CX + 100, yb = cy + h * 0.42;
        const c = cloud(ctx, x0, x0 + w, yb, h, "mo" + i, { crown: w > 260, peak: left ? 0.6 : 0.4, base: 0.42 });
        if (busy) { sparkle(ctx, left ? x0 + w * 0.12 : x0 + w * 0.88, c.top - 4, 20); sparkle(ctx, left ? x0 - 18 : x0 + w + 18, yb - 8, 12); }
        ctx.fillStyle = busy ? ROSE : NAVY; fitF(ctx, K.fmt(n), w * 0.6, 56, z => fr(z, 700), 28); ctx.fillText(K.fmt(n), x0 + w / 2, yb - Math.max(14, h * 0.22));
      } else {
        const x = left ? CX - 180 : CX + 180;
        wisp(ctx, x, cy + 34, 150, "mo" + i);
        ctx.fillStyle = NAVY; ctx.font = fr(56, 700); ctx.fillText("0", x, cy + 14);
      }
      ctx.restore();
    }
    note(ctx, NOTE_MONTHS(st), 1668);
    return C.sun;
  }

  // ── the most-visited fic on a cloud; the visits on a cloud of their own, and a little cloud for every visit ──
  const shortF = f => typeof FW !== "undefined" && FW.shortFandom ? FW.shortFandom(f) : f;
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(shortF).join(", ");
  // a work on a cloud panel: the title, then the lines under it; returns the panel's foot
  function workCloud(ctx, y, title, subs, n, ts, seed) {
    ts = ts || 58; const x = M - 10, w = W - 2 * M + 20, lh = Math.round(ts * 1.16); ctx.font = it(ts); const tl = K.lines(ctx, title, w - 140, n || 3);
    const ss = subs.filter(s => s && s[0]), h = 70 + tl.length * lh + ss.length * 48 + 34;
    paint(ctx, panelCloud(x, y, w, h, seed));
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; ctx.font = it(ts);
    tl.forEach((l, i) => ctx.fillText(l, W / 2, y + 40 + ts * 0.8 + i * lh));
    let yy = y + 40 + ts * 0.8 + (tl.length - 1) * lh + 58;
    ss.forEach(([str, col, f]) => { ctx.fillStyle = col || NAVY; ctx.font = f || bo(34); ctx.fillText(K.lines(ctx, str, w - 140, 1)[0] || "", W / 2, yy); yy += 48; });
    ctx.restore();
    return y + h;
  }
  function reread(ctx, st, o, k) {
    const w = st.reread, v = Math.max(1, w.v || 1);
    ctx.fillStyle = NAVY; const hy = heading(ctx, "The one you couldn't put down", 340, k, false);
    const fl = (w.f || []).map(shortF).join(", ");
    const yb = workCloud(ctx, hy + 40, w.t, [[(w.a && w.a.length ? "by " + w.a.join(", ") : "")], [fl, PERI, fr(34, 600)], [`${K.fmt(w.w)} words`, NAVY, bo(30)]], 4, 60, "rr");
    const cy = Math.max(yb + 370, 1220), c = cloud(ctx, 50, 530, cy, 280, "rr-v", { peak: 0.45 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; fitF(ctx, `${K.fmt(w.v)}×`, 330, 160, s => fr(s, 700), 60); ctx.fillText(`${K.fmt(w.v)}×`, 290, cy - c.hb * 0.42);
    ctx.textAlign = "left"; ctx.font = fr(48, 600); K.text(ctx, w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", 576, cy - 160, W - M - 576, 58, 3);
    ctx.restore();
    // a little cloud for every visit, drifting in a gentle arc (the first thirty)
    const n = Math.min(30, v), sp = Math.min(104, (W - 2 * M) / Math.max(1, n)), x0 = W / 2 - sp * (n - 1) / 2, sy = Math.min(cy + 210, 1560);
    for (let i = 0; i < n; i++) { const x = x0 + i * sp, t = n > 1 ? i / (n - 1) : 0.5, cw = Math.min(92, sp * 0.94); cloud(ctx, x - cw / 2, x + cw / 2, sy + 56 * Math.sin(Math.PI * t), cw * 0.56, "vv" + i, { crown: false, shade: 3 }); }
    ctx.save(); ctx.fillStyle = NAVY; ctx.font = it(36); ctx.textAlign = "center"; ctx.fillText(v > 30 ? "a cloud for every visit (the first thirty)" : v > 1 ? "a cloud for every visit" : "one visit, one cloud", W / 2, sy + 150); ctx.restore();
    return C.lilac;
  }

  // ── the long haul: the longest fic's words on a long, long cloud; the share still in progress is partly cloudy ──
  function longhaul(ctx, st, o, k) {
    const w = st.longest;
    ctx.fillStyle = NAVY; const hy = heading(ctx, "The long haul", 340, k, true);
    sub(ctx, st.year === "all" ? "Your longest fic" : "Your longest fic this year", hy + 2);
    const yb = hy + 360, c = cloud(ctx, 26, 1054, yb, 300, "lh", { peak: 0.4, width: 0.5, base: 0.36, feet: true });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; fitF(ctx, K.fmt(w.w), 860, 176, s => fr(s, 700), 80); ctx.fillText(K.fmt(w.w), W / 2, yb - c.hb * 0.46);
    ctx.fillStyle = VIO; ctx.font = fr(52, 600); ctx.fillText(w.w === 1 ? "word" : "words", W / 2, yb + 70);
    ctx.fillStyle = NAVY; ctx.font = it(52); const tl = K.lines(ctx, w.t, W - 2 * M, 3); let y = yb + 160; tl.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 62)); y += (tl.length - 1) * 62 + 54;
    ctx.font = bo(34); ctx.fillText(K.lines(ctx, (w.a && w.a.length ? "by " + w.a.join(", ") : ""), W - 2 * M, 1)[0] || "", W / 2, y);
    ctx.restore();
    // partly cloudy: a soft sun behind a cloud holding the share
    const sy = Math.max(y + 230, 1360), sx = 250;
    glow(ctx, sx + 40, sy - 110, 190, 0.5, "255,236,170");
    ctx.save(); ctx.fillStyle = "#ffe6a3"; ctx.beginPath(); ctx.arc(sx + 50, sy - 110, 96, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(214,160,60,0.5)"; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    const pc = cloud(ctx, 40, 470, sy + 70, 210, "lh-p", { peak: 0.55 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; fitF(ctx, `${Math.round(st.wipShare * 100)}%`, 280, 110, s => fr(s, 700), 50); ctx.fillText(`${Math.round(st.wipShare * 100)}%`, 255, sy + 70 - pc.hb * 0.4);
    ctx.textAlign = "left"; ctx.font = fr(40, 600); const ty = K.text(ctx, "of your fics were still works in progress. Brave.", 510, sy - 70, W - M - 510, 50, 3);
    ctx.font = bo(30); K.text(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, 510, ty + 14, W - M - 510, 40, 3);
    ctx.restore();
    return C.paper;
  }

  // ── reader / writer type: a hot-air balloon over a cloud with the name on it ──
  function type(ctx, st, o, k) {
    const t = st.type, cx = W / 2, name = t.name.replace(/^The /, "");
    ctx.save(); ctx.fillStyle = NAVY; ctx.font = bo(28, 600); spaced(ctx, st.kind === "writer" ? "YOUR WRITER TYPE" : "YOUR READER TYPE", cx, 320, 7, "center"); ctx.restore();
    cloud(ctx, 60, 330, 640, 100, "ty-a", { shade: 8 }); cloud(ctx, 760, 1030, 820, 90, "ty-b", { shade: 7 });
    sparkle(ctx, 200, 460, 26); sparkle(ctx, 880, 520, 32); sparkle(ctx, 930, 420, 14);
    const b = balloon(ctx, cx, 370, 200, 420);
    // the name, the line, the traits on a cloud panel
    const f = fitLines(ctx, name, W - 2 * M - 80, 3, 116, s => fr(s, 700), 60), lh = Math.round(f.s * 1.0);
    ctx.font = it(42); const tl = K.lines(ctx, t.line, W - 2 * M - 100, 4);
    const tr = t.traits.length ? t.traits.join(" · ") : "", trl = tr ? (ctx.font = fr(36, 600), K.lines(ctx, tr, W - 2 * M - 100, 2)) : [];
    const ph = 90 + 56 + f.ls.length * lh + 30 + tl.length * 54 + (trl.length ? 40 + 48 + trl.length * 46 : 0) + 40, py = b.bottom + 70 + Math.max(0, (1690 - b.bottom - 70 - ph) * 0.45);
    paint(ctx, panelCloud(M - 20, py, W - 2 * M + 40, ph, "ty"));
    ctx.save(); ctx.textAlign = "center"; let y = py + 82;
    ctx.fillStyle = PERI; ctx.font = it(52); ctx.fillText("The", cx, y); y += 26 + f.s * 0.8;
    ctx.fillStyle = NAVY; ctx.font = fr(f.s, 700); f.ls.forEach((l, i) => ctx.fillText(l, cx, y + i * lh)); y += (f.ls.length - 1) * lh + 72;
    ctx.font = it(42); tl.forEach((l, i) => ctx.fillText(l, cx, y + i * 54)); y += (tl.length - 1) * 54;
    if (trl.length) { y += 74; ctx.fillStyle = PERI; ctx.font = it(36); ctx.fillText("With a side of", cx, y); y += 50; ctx.fillStyle = NAVY; ctx.font = fr(36, 600); trl.forEach((l, i) => ctx.fillText(l, cx, y + i * 46)); }
    ctx.restore();
    return C.coral;
  }

  // ── the summary: a cloud panel with the rows, a rainbow rule, the name and the totals ──
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all", x = M - 10, y = 392, w = W - 2 * M + 20, h = 1300;
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; ctx.font = it(46);
    ctx.fillText(writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), W / 2, 304, W - 2 * M);
    ctx.restore();
    paint(ctx, panelCloud(x, y, w, h, "sum"));
    let yy = y + 96; const L = x + 56, R = x + w - 56, kw = 266, lim = y + 610;
    const row = (key, v) => {
      if (!v || yy > lim) return; ctx.textAlign = "left"; ctx.fillStyle = PERI; ctx.font = fr(34, 600); ctx.fillText(key, L, yy);
      ctx.fillStyle = NAVY; ctx.font = bo(32); const ny = K.text(ctx, v, L + kw, yy, R - L - kw, 42, Math.min(3, 1 + Math.floor((lim - yy) / 42))); yy = Math.max(ny, yy + 42) + 20;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    ctx.save();
    row("Rating", topR && topR.n ? topR.name : "");
    row("Fandoms", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional tags", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.restore();
    const dv = y + 668;
    ctx.save(); ctx.lineCap = "round"; BANDS.slice(0, 5).forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(L + 10, dv + i * 7); ctx.lineTo(R - 10, dv + i * 7); ctx.stroke(); }); ctx.restore();
    const nm = `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`;
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY;
    // one line when it fits at a good size, else two; a long username with no spaces shrinks on one line (never cut)
    let s = { s: fitF(ctx, nm, w - 120, 76, z => fr(z, 700), 56), ls: [nm] };
    if (ctx.measureText(nm).width > w - 120) {
      const two = fitLines(ctx, nm, w - 120, 2, 66, z => fr(z, 700), 40);
      if (wraps(ctx, nm, w - 120).ok) s = two; else s = { s: fitF(ctx, nm, w - 120, 66, z => fr(z, 700), 24), ls: [nm] };
    }
    ctx.font = fr(s.s, 700); const nl = Math.round(s.s * 1.05); s.ls.forEach((l, i) => ctx.fillText(l, W / 2, dv + 118 + i * nl));
    const ty = dv + 118 + (s.ls.length - 1) * nl + 64;
    ctx.fillStyle = PERI; ctx.font = it(40); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), W / 2, ty, w - 110);
    ctx.restore();
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [all ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [all ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([a, b2], i) => {
      const sx = L + (R - L) * (i % 2 ? 0.75 : 0.25), sy = ty + 100 + Math.floor(i / 2) * 124;
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = PERI; ctx.font = fr(30, 600); ctx.fillText(a, sx, sy);
      ctx.fillStyle = NAVY; fitF(ctx, b2, (R - L) / 2 - 30, 64, z => fr(z, 700), 30); ctx.fillText(b2, sx, sy + 66); ctx.restore();
    });
    return C.mint;
  }

  // ── writer cards ──
  function wreach(ctx, st, o, k) {
    ctx.fillStyle = NAVY; const hy = heading(ctx, "Your readers showed up", 340, k, false);
    const c = cloud(ctx, 60, 1020, hy + 350, 330, "wr", { peak: 0.5, width: 0.4 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; fitF(ctx, K.fmt(st.hits), 680, 190, s => fr(s, 700), 70); ctx.fillText(K.fmt(st.hits), W / 2, hy + 350 - c.hb * 1.0);
    ctx.fillStyle = PERI; ctx.font = fr(50, 600); ctx.fillText(st.hits === 1 ? "hit" : "hits", W / 2, hy + 350 - c.hb * 0.25); ctx.restore();
    const rows = [[st.kudos, K.fmt(st.kudos), "kudos"], [st.comments, K.fmt(st.comments), st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, K.fmt(st.bookmarks), st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, K.fmt(st.subs), st.subs === 1 ? "subscription" : "subscriptions"]);
    const end = valueClouds(ctx, rows, hy + 400, "wrv", rows.length > 2 ? 200 : 220, st.userSubs ? 1530 : 1620);
    if (st.userSubs) { ctx.save(); ctx.fillStyle = NAVY; ctx.font = it(42); ctx.textAlign = "center"; ctx.fillText(`And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, W / 2, Math.min(end + 10, 1600), W - 2 * M); ctx.restore(); }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`);
    return C.sun;
  }
  function workStat(ctx, st, k, title, w, big, unit, rows, foot, line) {
    ctx.fillStyle = NAVY; const hy = heading(ctx, title, 340, k, false);
    const yb = workCloud(ctx, hy + 40, w.t, [[fandomLine(w), PERI, fr(34, 600)]], 3, 58, k.id);
    const cy = Math.max(yb + 330, 1000), c = cloud(ctx, 90, 990, cy, 300, k.id + "-b", { peak: 0.5, width: 0.4 });
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; fitF(ctx, big, 640, 160, s => fr(s, 700), 60); ctx.fillText(big, W / 2, cy - c.hb * 0.95);
    ctx.fillStyle = PERI; ctx.font = fr(46, 600); ctx.fillText(unit, W / 2, cy - c.hb * 0.25); ctx.restore();
    const end = valueClouds(ctx, rows, cy + 30, k.id + "-v", 180, line ? 1500 : 1620);
    if (line) { ctx.save(); ctx.fillStyle = NAVY; ctx.font = it(42); ctext(ctx, line, W / 2, Math.min(end + 10, 1580), W - 2 * M, 52, 2); ctx.restore(); }
    note(ctx, foot);
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    workStat(ctx, st, k, "Your most-read work", w, K.fmt(w.h), w.h === 1 ? "hit" : "hits",
      [[w.k, K.fmt(w.k), "kudos"], [w.cm, K.fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads"], [w.b, K.fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks"]],
      st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`);
    return C.lilac;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rate = Math.round(w.k / w.h * 1000) / 10;
    workStat(ctx, st, k, "The one they loved most", w, String(rate), "kudos per 100 hits",
      [[w.k, K.fmt(w.k), "kudos"], [w.h, K.fmt(w.h), w.h === 1 ? "hit" : "hits"]],
      "Works with fewer than 100 hits are left out.", `Across all the works on these cards, it was ${st.kph}.`);
    return C.coral;
  }

  F.addStyle("clouds", {
    label: "Cloud Nine",
    files: [["Fredoka", "Fredoka-Variable.ttf", { weight: "300 700" }]],
    // ink and violet are deep navy and periwinkle (text and the PREVIEW stamp; no card sits on them); the light slots are
    // the middle colours of five morning skies; hot is the rose accent
    c: { ink: NAVY, violet: "#3b4aa0", paper: SKY.paper[1], sun: SKY.sun[1], coral: SKY.coral[1], mint: SKY.mint[1], lilac: SKY.lilac[1], hot: ROSE },
    font(size, weight, role, italic) {
      if (role === "serif") return italic ? it(size) : `${weight >= 600 ? 600 : 400} ${Math.round(size)}px ${ITAL}`;
      if (weight >= 800) return fr(size * 1.02, 700);
      if (weight >= 600) return fr(size, 600);
      return bo(size, 400);
    },
    heading,
    frame(ctx, k) {
      ctx.save();
      sky(ctx, k);
      progress(ctx, k);
      headline(ctx, k);
      ctx.restore();
    },
    // the address goes on last, so no cloud can cover it
    over(ctx, k) {
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY;
      if (!k.opts.clean) { fitF(ctx, "ficwrapped.yansquared.com", W - 2 * M, 42, s => fr(s, 600), 28); ctx.fillText("ficwrapped.yansquared.com", W / 2, 1868); }
      else { ctx.globalAlpha = 0.75; ctx.font = fr(32, 600); ctx.fillText("FicWrapped", W / 2, 1864); }
      ctx.restore();
    },
    mark() {},
    panel(ctx, x, y, w, h) { paint(ctx, panelCloud(x, y, w, h, "panel" + x + y)); },
    rank,
    cards: { cover, wcover: cover, numbers, wwords, fandoms, ships, characters, wfandoms, wships, wchars, tags, ratings, reread, longhaul, months, type, summary, wsummary: summary, wreach, wtop, wloved }
  });
})();
