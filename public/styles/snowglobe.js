/* Snow Globe: every card is a glass snow globe, or a shelf of them, in a dark evergreen room lit by out-of-focus warm
   lights. Inside each globe a twilight sky over snowy hills, pines and a little lit cottage, snow falling and resting;
   the globes stand on turned walnut bases with engraved brass plaques. The year floats in the cover's globe, the months
   are twelve little globes with snow piled to their counts, the ratings five globes as big as theirs, ranked lists are
   gift tags on baker's twine hanging from a shelf, the tags swirl inside a shaken globe, the reader type is engraved on
   a plaque. Generic snow-globe conventions drawn here with paths; no real product, brand or character. */
(function () {
  "use strict";
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const TAU = Math.PI * 2;
  const NUM = "Fraunces, Literata, serif", BODY = "Literata, serif";
  // the room behind every card: near-black evergreen, a shade per slot; the light slots are the paper of tags and cards
  const ROOM = { ink: "#0a1d16", violet: "#0d2a1f", paper: "#0b2220", sun: "#10261b", coral: "#13231d", mint: "#0a2321", lilac: "#0e2022" };
  const GLOW = { ink: 0, violet: 0, paper: 0, sun: 0, coral: 1, mint: 2, lilac: 0 }; // which bokeh tint: warm gold, rose gold, pale gold
  const CREAM = "#f6f0e2", CREAM_D = "#d9d3c4", WHITE = "#ffffff";
  const NAVY = "#1d2660", SPRUCE = "#173a2e", BROWN = "#3a2311", CRAN = "#a8243a";
  // inside the glass: a twilight sky (top to horizon), snow, pines, a cranberry cottage with lit windows, a frozen pond
  const SKY = ["#1b2563", "#34419a", "#5d5bb8", "#9a83d2"], SKY_WARM = ["#251f66", "#463c9c", "#8a5fb8", "#d996bd"], SKY_DIM = ["#141a44", "#222a63", "#323a7c", "#474c92"];
  const SNOW = "#f8f9ff", SNOW_S = "#dfe1f4", HILL = "#cfcdee";
  const PINE = "#1c4a44", FAR = "#55639d", WALL = "#a63c3f", WALL_D = "#74262c", WIN = "#ffd27a", ICE = "#b9def1";
  // the base: walnut and brass
  const BR_HI = "#f3dca1", BR = "#cfa75c", BR_LO = "#9a7533", BR_DK = "#5e4318";
  const WAL_HI = "#8e5a37", WAL = "#603822", WAL_LO = "#3d2314", WAL_DK = "#24140b";

  // ── text ──
  const num = (s, w) => `${w || 700} ${Math.round(s)}px ${NUM}`;
  const body = (s, w) => `${w === 600 ? 600 : 400} ${Math.round(s)}px ${BODY}`;
  const ital = s => `italic ${Math.round(s)}px ${BODY}`;
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  // a big count rounded for a small globe: 9,568,400 → 9.6M, 123,456 → 123K
  const compact = n => n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "")}M` : n >= 1e4 ? `${Math.round(n / 1e3)}K` : K.fmt(n);
  // the largest size (down to min) at which str fits in maxW
  function fitF(ctx, str, maxW, size, f, min) { let s = size; ctx.font = f(s); while (s > (min || 16) && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = f(s); } return s; }
  // word wrap without cutting words: how many lines, and whether every word fits on a line by itself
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
  // centred lines; returns the baseline of the last one
  function ctext(ctx, str, x, y, maxW, lh, n) {
    const ls = K.lines(ctx, str, maxW, n || 9), al = ctx.textAlign; ctx.textAlign = "center";
    ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); ctx.textAlign = al; return y + (ls.length - 1) * lh;
  }
  // letter-spaced capitals, one character at a time (no ctx.letterSpacing on iPhone); only ever for our own labels
  function spaced(ctx, str, x, y, gap, align) {
    const gs = [...str], ws = gs.map(g => ctx.measureText(g).width), tot = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, gs.length - 1), al = ctx.textAlign;
    ctx.textAlign = "left"; let cx = align === "center" ? x - tot / 2 : align === "right" ? x - tot : x;
    gs.forEach((g, i) => { ctx.fillText(g, cx, y); cx += ws[i] + gap; });
    ctx.textAlign = al; return tot;
  }
  // a name in one line as big as fits, or split in two at _ - . or a space when one line would go below min;
  // draw(line, x, y) puts each line down (so it can be engraved); returns the baseline of the last line
  function nameLines(ctx, str, cx, cy, maxW, max, min, f, draw) {
    let s = fitF(ctx, str, maxW, max, f, 12);
    let cut = -1; for (let i = 2; i < str.length - 2; i++) if (/[_.\-\s]/.test(str[i - 1]) && (cut < 0 || Math.abs(i - str.length / 2) < Math.abs(cut - str.length / 2))) cut = i;
    if (s < min && cut > 0) {
      const a = str.slice(0, cut).trim(), b = str.slice(cut).trim(); let s2 = Math.min(max, Math.round(max * 0.8)); ctx.font = f(s2);
      while (s2 > 12 && Math.max(ctx.measureText(a).width, ctx.measureText(b).width) > maxW) { s2 -= 2; ctx.font = f(s2); }
      if (s2 > s) { const lh = s2 * 1.08; draw(a, cx, cy - lh / 2 + s2 * 0.34); draw(b, cx, cy + lh / 2 + s2 * 0.34); return cy + lh / 2 + s2 * 0.34; }
    }
    ctx.font = f(s); draw(str, cx, cy + s * 0.34); return cy + s * 0.34;
  }

  // ── sprites, drawn once: three bokeh discs (warm gold, rose gold, pale gold) and the three little progress globes ──
  let BOKEH = null, PROG = null;
  function bokeh() {
    if (BOKEH) return BOKEH;
    BOKEH = [[255, 204, 120], [255, 178, 150], [246, 230, 182]].map(([r, g, b]) => {
      const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
      const gr = x.createRadialGradient(64, 64, 0, 64, 64, 63);
      gr.addColorStop(0, `rgba(${r},${g},${b},0.5)`); gr.addColorStop(0.72, `rgba(${r},${g},${b},0.42)`); gr.addColorStop(0.88, `rgba(${r},${g},${b},0.55)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return c;
    });
    return BOKEH;
  }
  // a little globe 48 by 56: 0 empty glass, 1 filled with snow (done), 2 the same, lit (this card)
  function progSprites() {
    if (PROG) return PROG;
    PROG = [0, 1, 2].map(t => {
      const c = document.createElement("canvas"); c.width = 48; c.height = 56; const x = c.getContext("2d"), cx = 24, cy = 21, r = 17;
      if (t) {
        const sg = x.createLinearGradient(0, cy - r, 0, cy + r); sg.addColorStop(0, t === 2 ? "#3a47a8" : "#2a3580"); sg.addColorStop(1, t === 2 ? "#a58bd8" : "#6a63b8");
        x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
        x.fillStyle = SNOW; x.beginPath(); x.moveTo(cx - 15, cy + 7); x.quadraticCurveTo(cx - 2, cy + 1, cx + 15, cy + 6); x.arc(cx, cy, r, 0.36, Math.PI - 0.42); x.fill();
        x.fillStyle = PINE; x.beginPath(); x.moveTo(cx + 5, cy - 6); x.lineTo(cx + 10, cy + 5); x.lineTo(cx, cy + 5); x.closePath(); x.fill();
        x.fillStyle = "rgba(255,255,255,0.9)"; [[cx - 8, cy - 8, 1.6], [cx + 2, cy - 11, 1.3], [cx - 3, cy - 2, 1.2], [cx + 9, cy - 4, 1.1]].forEach(([a, b, s]) => { x.beginPath(); x.arc(a, b, s, 0, TAU); x.fill(); });
      } else { x.fillStyle = "rgba(255,255,255,0.07)"; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
      x.strokeStyle = t ? "rgba(255,255,255,0.75)" : "rgba(240,236,225,0.5)"; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r - 1, 0, TAU); x.stroke();
      if (t) { x.fillStyle = "rgba(255,255,255,0.7)"; x.beginPath(); x.ellipse(cx - 7, cy - 9, 4.5, 2.2, -0.7, 0, TAU); x.fill(); }
      x.fillStyle = t ? BR : "#8d7448"; x.fillRect(cx - 12, 34, 24, 4);
      x.fillStyle = t ? WAL : "#4a3020"; x.beginPath(); x.moveTo(cx - 11, 38); x.lineTo(cx + 11, 38); x.lineTo(cx + 15, 50); x.quadraticCurveTo(cx, 53, cx - 15, 50); x.closePath(); x.fill();
      if (t) { x.fillStyle = BR_HI; x.fillRect(cx - 6, 42, 12, 4); }
      return c;
    });
    return PROG;
  }

  // ── the room: near-black evergreen, a lift where the globes stand, warm lights out of focus at the edges, a vignette ──
  function room(ctx, k) {
    const slot = k.slot || "ink", base = ROOM[slot] || ROOM.ink;
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * 0.47, 80, W / 2, H * 0.47, 980);
    g.addColorStop(0, "rgba(52,100,82,0.17)"); g.addColorStop(1, "rgba(52,100,82,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r = K.rng("room:" + k.id), spr = bokeh()[GLOW[slot] || 0];
    ctx.save();
    for (let i = 0; i < 17; i++) {
      const edge = i < 13, side = r() < 0.5;
      const x = edge ? (side ? -40 + r() * 230 : W + 40 - r() * 230) : 160 + r() * (W - 320), y = edge ? 40 + r() * (H - 80) : 190 + r() * 120;
      const s = edge ? 60 + r() * 170 : 40 + r() * 70; ctx.globalAlpha = edge ? 0.14 + r() * 0.3 : 0.1 + r() * 0.12;
      ctx.drawImage(spr, x - s / 2, y - s / 2, s, s);
    }
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H * 0.48, 520, W / 2, H * 0.48, 1240);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,6,3,0.5)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  // progress: a row of little globes, the ones so far filled with snow, this one lit
  function progress(ctx, k) {
    const n = Math.max(1, k.total), step = Math.min(64, (W - 2 * M) / n), x0 = W / 2 - (n - 1) * step / 2, y = 66, P = progSprites();
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      if (i === k.idx) {
        ctx.save(); ctx.globalAlpha = 0.85; ctx.drawImage(bokeh()[0], x - 46, y - 52, 92, 92); ctx.restore();
        ctx.drawImage(P[2], x - 29, y - 36, 58, 68);
      } else ctx.drawImage(P[i < k.idx ? 1 : 0], x - 20, y - 24, 40, 47);
    }
  }

  // ── brass and walnut ──
  function plate(ctx, x, y, w, h, o) {
    o = o || {}; const rr = Math.min(12, h * 0.22);
    ctx.save();
    let fill = o.fill;
    if (!fill) { fill = ctx.createLinearGradient(0, y, 0, y + h); fill.addColorStop(0, BR_HI); fill.addColorStop(0.42, BR); fill.addColorStop(1, BR_LO); }
    ctx.beginPath(); ctx.roundRect(x, y, w, h, rr); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = BR_DK; ctx.lineWidth = 2; ctx.stroke();
    if (h > 26) { ctx.beginPath(); ctx.roundRect(x + 5, y + 5, w - 10, h - 10, Math.max(2, rr - 4)); ctx.strokeStyle = "rgba(255,246,214,0.6)"; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (o.screws && w > h * 3) [x + h * 0.36, x + w - h * 0.36].forEach(sx => {
      const sr = Math.max(3, Math.min(7, h * 0.09)), sy = y + h / 2;
      ctx.fillStyle = BR_LO; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
      ctx.strokeStyle = BR_DK; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(sx - sr * 0.7, sy + sr * 0.3); ctx.lineTo(sx + sr * 0.7, sy - sr * 0.3); ctx.stroke();
    });
    ctx.restore();
  }
  // engraved: dark letters with a lit lower edge
  function engrave(ctx, str, x, y, maxW) {
    const fs = ctx.fillStyle; ctx.fillStyle = "rgba(255,244,212,0.75)"; ctx.fillText(str, x, y + 1.6, maxW); ctx.fillStyle = BROWN; ctx.fillText(str, x, y, maxW); ctx.fillStyle = fs;
  }
  // a walnut shelf, its top at y, from x to x + w; d is the depth of its front edge
  function shelf(ctx, x, y, w, d) {
    d = d || 30;
    ctx.save();
    const sh = ctx.createLinearGradient(0, y + d, 0, y + d + 54); sh.addColorStop(0, "rgba(0,0,0,0.42)"); sh.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = sh; ctx.fillRect(x + 10, y + d, w - 20, 54);
    const tg = ctx.createLinearGradient(0, y - 14, 0, y + 4); tg.addColorStop(0, WAL_LO); tg.addColorStop(1, WAL); ctx.fillStyle = tg; ctx.fillRect(x, y - 14, w, 18);
    const fg = ctx.createLinearGradient(0, y + 4, 0, y + d); fg.addColorStop(0, WAL_HI); fg.addColorStop(0.3, WAL); fg.addColorStop(1, WAL_DK); ctx.fillStyle = fg; ctx.fillRect(x, y + 4, w, d - 4);
    ctx.fillStyle = "rgba(255,220,180,0.25)"; ctx.fillRect(x, y + 4, w, 2);
    ctx.restore();
  }
  // a brass screw-eye under a shelf, and baker's twine (cream and cranberry) from it
  function hook(ctx, x, y) { ctx.save(); ctx.strokeStyle = BR; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y + 9, 7, 0, TAU); ctx.stroke(); ctx.strokeStyle = BR_DK; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); }
  function twine(ctx, x0, y0, x1, y1) {
    ctx.save(); ctx.lineCap = "butt"; ctx.strokeStyle = "#efe6d6"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = CRAN; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.restore();
  }
  // snow resting along a top edge from x to x + w at y, s deep: lumps on top, a soft underside with a drip or two
  function snowCap(ctx, x, y, w, s, rnd) {
    const n = Math.max(2, Math.round(w / (s * 4.2)));
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.25);
    for (let i = 0; i < n; i++) { const a = x + w * i / n, b = x + w * (i + 1) / n, h = s * (0.45 + rnd() * 0.6); ctx.bezierCurveTo(a + (b - a) * 0.12, y - h, a + (b - a) * 0.88, y - h, b, y - s * 0.1); }
    ctx.lineTo(x + w, y + s * 0.3);
    for (let i = n; i > 0; i--) { const a = x + w * i / n, b = x + w * (i - 1) / n, d = rnd() < 0.28 ? s * (0.75 + rnd() * 0.5) : s * 0.4; ctx.quadraticCurveTo((a + b) / 2, y + d, b, y + s * 0.3); }
    ctx.closePath(); ctx.fillStyle = SNOW; ctx.fill();
  }

  // ── inside the glass ──
  // a pine with snow on its tiers, base at (x, y), h tall; added to the two paths (needles, snow) the caller fills
  function pine(pn, ps, x, y, h) {
    [[0.08, 0.56, 0.62], [0.33, 0.8, 0.48], [0.58, 1, 0.34]].forEach(([b, t, w], i) => {
      const by = y - h * b, ty = y - h * t, hw = h * w / 2;
      pn.moveTo(x, ty); pn.lineTo(x + hw, by); pn.quadraticCurveTo(x, by - h * 0.06, x - hw, by); pn.closePath();
      const sy = ty + (by - ty) * 0.42, sw = hw * 0.42;
      ps.moveTo(x, ty - 1); ps.lineTo(x + sw, sy); ps.quadraticCurveTo(x + sw * 0.5, sy + h * 0.035, x + sw * 0.1, sy - h * 0.005);
      ps.quadraticCurveTo(x - sw * 0.3, sy + h * 0.04, x - sw, sy); ps.closePath();
      if (i === 0) { ps.moveTo(x - hw * 0.9, by + 1); ps.quadraticCurveTo(x - hw * 0.5, by - h * 0.05, x - hw * 0.1, by - h * 0.01); ps.quadraticCurveTo(x + hw * 0.4, by - h * 0.04, x + hw * 0.92, by + 1); ps.closePath(); }
    });
  }
  function pines(ctx, list) {
    const pn = new Path2D(), ps = new Path2D();
    list.forEach(([x, y, h]) => pine(pn, ps, x, y, h));
    ctx.fillStyle = PINE; ctx.fill(pn); ctx.fillStyle = SNOW; ctx.fill(ps);
  }
  // a cottage with a snowy roof and lit windows, s wide, standing at (x, y)
  function cottage(ctx, x, y, s) {
    const h = s * 0.5, l = x - s / 2;
    const gl = ctx.createRadialGradient(x, y - h * 0.5, 0, x, y - h * 0.5, s * 0.75);
    gl.addColorStop(0, "rgba(255,206,120,0.42)"); gl.addColorStop(1, "rgba(255,206,120,0)"); ctx.fillStyle = gl; ctx.fillRect(x - s * 0.75, y - h * 0.5 - s * 0.75, s * 1.5, s * 1.5);
    ctx.fillStyle = WALL; ctx.fillRect(l, y - h, s, h);
    ctx.fillStyle = WALL_D; ctx.fillRect(l + s * 0.62, y - h, s * 0.38, h);
    ctx.fillRect(x + s * 0.18, y - h - s * 0.5, s * 0.12, s * 0.3);
    ctx.fillStyle = SNOW; ctx.beginPath(); ctx.moveTo(l - s * 0.1, y - h + s * 0.02); ctx.lineTo(x, y - h - s * 0.42); ctx.lineTo(l + s * 1.1, y - h + s * 0.02);
    ctx.quadraticCurveTo(l + s * 1.12, y - h + s * 0.09, l + s * 1.02, y - h + s * 0.08); ctx.lineTo(l - s * 0.02, y - h + s * 0.08); ctx.quadraticCurveTo(l - s * 0.12, y - h + s * 0.09, l - s * 0.1, y - h + s * 0.02); ctx.fill();
    ctx.fillStyle = SNOW_S; ctx.beginPath(); ctx.moveTo(x, y - h - s * 0.42); ctx.lineTo(l + s * 1.1, y - h + s * 0.02); ctx.lineTo(l + s * 1.02, y - h + s * 0.08); ctx.lineTo(x + s * 0.06, y - h - s * 0.3); ctx.fill();
    ctx.fillStyle = SNOW; ctx.beginPath(); ctx.ellipse(x + s * 0.24, y - h - s * 0.5, s * 0.09, s * 0.035, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = WIN; [[l + s * 0.14, y - h * 0.72], [l + s * 0.66, y - h * 0.72]].forEach(([wx, wy]) => ctx.fillRect(wx, wy, s * 0.2, s * 0.18));
    ctx.fillStyle = "#3d1a1e"; ctx.fillRect(l + s * 0.4, y - h * 0.62, s * 0.18, h * 0.62);
    ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = s * 0.03; ctx.lineCap = "round"; ctx.beginPath();
    ctx.moveTo(x + s * 0.24, y - h - s * 0.56); ctx.bezierCurveTo(x + s * 0.14, y - h - s * 0.66, x + s * 0.38, y - h - s * 0.72, x + s * 0.3, y - h - s * 0.84); ctx.stroke();
  }
  // falling snow inside a ball: two paths (near flakes bright, far ones soft), none below floor or on the keep boxes
  function flakes(ctx, cx, cy, r, n, rnd, floor, keep) {
    const near = new Path2D(), far = new Path2D();
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.93, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, big = rnd() < 0.3;
      const s = big ? r * (0.012 + rnd() * 0.016) : r * (0.006 + rnd() * 0.008) + 1;
      if (y > floor - s || (keep && keep.some(([kx, ky, kw, kh]) => x > kx - s && x < kx + kw + s && y > ky - s && y < ky + kh + s))) continue;
      (big ? far : near).moveTo(x + s, y); (big ? far : near).arc(x, y, s, 0, TAU);
    }
    ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.fill(near); ctx.fillStyle = "rgba(255,255,255,0.42)"; ctx.fill(far);
  }
  // snow piled in the ball up to y: a mound across the chord, then round the bottom of the glass
  function pilePath(cx, cy, r, y, rnd) {
    const dy = Math.min(r * 0.999, Math.max(-r * 0.999, y - cy)), dx = Math.sqrt(r * r - dy * dy), a = Math.atan2(dy, dx), p = new Path2D();
    const m = r * (0.05 + rnd() * 0.05), t = 0.3 + rnd() * 0.4;
    p.moveTo(cx - dx, y); p.bezierCurveTo(cx - dx * (1 - t), y - m * 1.6, cx + dx * t * 0.4, y - m * 0.6, cx + dx, y - m * 0.2); p.arc(cx, cy, r, Math.atan2(dy - m * 0.2, dx), Math.PI - a); p.closePath();
    return p;
  }

  // ── the snow globe ──
  // where a globe's base ends (its foot), for a ball at cy of radius r and a base bh (fraction of r) tall
  const foot = (cy, r, bh) => cy + r * (0.84675 + (bh || 0.46));
  // (cx, cy) is the centre of the glass ball, r its radius; returns where things are. o.scene "village" draws hills,
  // pines, the cottage and the pond, "pines" just hills and pines (big globes only); o.pile 0..1 heaps snow to that height
  // instead; o.sky the colours top to horizon; o.plaque [w, h] as fractions of r (false for none); o.flakes how many fall;
  // o.keep boxes no flake falls on (text); o.inside(g) writes inside the glass, under its shine; o.glow a warm halo behind.
  function globe(ctx, cx, cy, r, o) {
    o = o || {};
    const fast = o.fast != null ? o.fast : r < 200, rnd = K.rng(o.seed || `g${Math.round(cx)}:${Math.round(cy)}:${Math.round(r)}`), sky = o.sky || SKY;
    const collar = cy + r * 0.8, cw = r * 0.66, ch = r * 0.085, top = collar + ch * 0.55, bh = r * (o.baseH || 0.46), bottom = top + bh, bw = r * 0.86;
    const g = { cx, cy, r, collar, top, bottom, bw, cw };
    ctx.save();
    // the halo of light it gives off, its shadow on the shelf
    if (o.glow) { ctx.save(); ctx.globalAlpha = o.glow; ctx.drawImage(bokeh()[0], cx - r * 1.55, cy - r * 1.55, r * 3.1, r * 3.1); ctx.restore(); }
    else if (!fast) { const hg = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.32); hg.addColorStop(0, "rgba(150,160,255,0.16)"); hg.addColorStop(1, "rgba(150,160,255,0)"); ctx.fillStyle = hg; ctx.fillRect(cx - r * 1.35, cy - r * 1.35, r * 2.7, r * 2.7); }
    ctx.save(); ctx.translate(cx, bottom - 2); ctx.scale(1, 0.13);
    if (fast) { ctx.fillStyle = "rgba(0,0,0,0.38)"; ctx.beginPath(); ctx.arc(0, 0, bw * 1.12, 0, TAU); ctx.fill(); }
    else { const sg = ctx.createRadialGradient(0, 0, bw * 0.5, 0, 0, bw * 1.3); sg.addColorStop(0, "rgba(0,0,0,0.5)"); sg.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = sg; ctx.fillRect(-bw * 1.3, -bw * 1.3, bw * 2.6, bw * 2.6); }
    ctx.restore();
    // the sky
    const scene = o.scene === "village" || o.scene === "pines", gy = cy + r * (o.ground || 0.3), skyEnd = scene ? gy : collar;
    const skg = ctx.createLinearGradient(0, cy - r, 0, skyEnd); skg.addColorStop(0, sky[0]); skg.addColorStop(0.5, sky[1]); skg.addColorStop(0.82, sky[2]); skg.addColorStop(1, sky[3]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = skg; ctx.fill();
    let floor = collar;
    if (!fast) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); }
    if (o.stars) { ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); for (let i = 0; i < o.stars; i++) { const x = cx + (rnd() - 0.5) * r * 1.5, y = cy - r * (0.4 + rnd() * 0.5), s = 1 + rnd() * r * 0.005; if (o.keep && o.keep.some(([kx, ky, kw, kh]) => x > kx - s && x < kx + kw + s && y > ky - s && y < ky + kh + s)) continue; ctx.moveTo(x + s, y); ctx.arc(x, y, s, 0, TAU); } ctx.fill(); }
    if (scene) {
      // far hills and a far tree line, the near snow, the pond, the cottage, the pines
      ctx.beginPath(); ctx.moveTo(cx - r, gy + r * 0.05);
      ctx.bezierCurveTo(cx - r * 0.62, gy - r * 0.17, cx - r * 0.28, gy - r * 0.01, cx, gy - r * 0.07);
      ctx.bezierCurveTo(cx + r * 0.3, gy - r * 0.13, cx + r * 0.62, gy - r * 0.01, cx + r, gy - r * 0.11);
      ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - r, cy + r); ctx.closePath(); ctx.fillStyle = HILL; ctx.fill();
      const fp = new Path2D();
      for (let i = 0; i < 16; i++) { const x = cx - r * 0.95 + i * r * 0.125 + rnd() * r * 0.05, h = r * (0.05 + rnd() * 0.05), y = gy - r * (0.02 + 0.07 * Math.abs(Math.sin(i * 0.9))) + r * 0.03; fp.moveTo(x, y - h); fp.lineTo(x + h * 0.32, y); fp.lineTo(x - h * 0.32, y); fp.closePath(); }
      ctx.fillStyle = FAR; ctx.fill(fp);
      ctx.beginPath(); ctx.moveTo(cx - r, gy + r * 0.13);
      ctx.bezierCurveTo(cx - r * 0.5, gy + r * 0.03, cx - r * 0.1, gy + r * 0.15, cx + r * 0.25, gy + r * 0.09);
      ctx.bezierCurveTo(cx + r * 0.55, gy + r * 0.03, cx + r * 0.8, gy + r * 0.13, cx + r, gy + r * 0.07);
      ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - r, cy + r); ctx.closePath();
      const ng = ctx.createLinearGradient(0, gy, 0, collar); ng.addColorStop(0, SNOW); ng.addColorStop(1, SNOW_S); ctx.fillStyle = ng; ctx.fill();
      if (o.scene === "village") {
        const px = cx - r * 0.22, py = gy + r * 0.3;
        const ig = ctx.createLinearGradient(px - r * 0.3, py, px + r * 0.3, py); ig.addColorStop(0, "#9fcbe6"); ig.addColorStop(0.5, "#d9eff9"); ig.addColorStop(1, ICE);
        ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(px, py, r * 0.3, r * 0.065, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = r * 0.008; ctx.lineCap = "round"; ctx.beginPath();
        ctx.moveTo(px - r * 0.16, py - r * 0.01); ctx.lineTo(px - r * 0.04, py - r * 0.025); ctx.moveTo(px + r * 0.02, py + r * 0.02); ctx.lineTo(px + r * 0.16, py + r * 0.005); ctx.stroke();
        cottage(ctx, cx + r * 0.2, gy + r * 0.12, r * 0.24);
        pines(ctx, [[cx - r * 0.86, gy + r * 0.2, r * 0.3], [cx - r * 0.68, gy + r * 0.19, r * 0.46], [cx - r * 0.5, gy + r * 0.2, r * 0.28],
          [cx + r * 0.5, gy + r * 0.17, r * 0.3], [cx + r * 0.67, gy + r * 0.16, r * 0.44], [cx + r * 0.84, gy + r * 0.18, r * 0.32], [cx + r * 0.02, gy + r * 0.13, r * 0.17]]);
      } else pines(ctx, [[cx - r * 0.84, gy + r * 0.18, r * 0.3], [cx - r * 0.68, gy + r * 0.17, r * 0.4], [cx + r * 0.66, gy + r * 0.15, r * 0.38], [cx + r * 0.82, gy + r * 0.16, r * 0.28]]);
      floor = gy + r * 0.05;
    } else if (o.pile != null && o.pile >= 0) {
      const y = collar - r * (0.07 + 0.73 * Math.min(1, o.pile)), p = pilePath(cx, cy, r, y, rnd);
      ctx.fillStyle = SNOW; ctx.fill(p);
      ctx.fillStyle = "rgba(170,175,225,0.28)"; ctx.fill(pilePath(cx, cy, r, y + (collar - y) * 0.55, rnd));
      if (o.tree && y < collar - r * 0.2) pines(ctx, [[cx + o.tree * r * 0.42, y + r * 0.03, Math.min(r * 0.42, (collar - y) * 0.9)]]);
      floor = y; g.pileY = y;
    }
    if (o.flakes) flakes(ctx, cx, cy, r, o.flakes, rnd, floor, o.keep);
    if (o.inside) { ctx.save(); o.inside(g); ctx.restore(); }
    // the glass: darker toward its edge, a long reflection on the left, a window glint on the right, a bright rim
    if (!fast) {
      const eg = ctx.createRadialGradient(cx - r * 0.18, cy - r * 0.22, r * 0.5, cx, cy, r * 1.04);
      eg.addColorStop(0, "rgba(14,18,60,0)"); eg.addColorStop(1, "rgba(14,18,60,0.46)"); ctx.fillStyle = eg; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      ctx.restore();
    } else { ctx.strokeStyle = "rgba(14,18,60,0.3)"; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(cx, cy, r * 0.95, 0, TAU); ctx.stroke(); }
    ctx.save(); ctx.translate(cx - r * 0.56, cy - r * 0.5); ctx.rotate(-0.82);
    const lg = ctx.createLinearGradient(-r * 0.36, 0, r * 0.36, 0); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.45, "rgba(255,255,255,0.42)"); lg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.38, r * 0.075, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.32)"; ctx.lineWidth = Math.max(2, r * 0.022); ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.9, Math.PI * 0.78, Math.PI * 1.02); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.9, Math.PI * 1.72, Math.PI * 1.9); ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.stroke();
    ctx.strokeStyle = "rgba(236,242,255,0.6)"; ctx.lineWidth = Math.max(1.5, r * 0.01); ctx.beginPath(); ctx.arc(cx, cy, r - ctx.lineWidth / 2, 0, TAU); ctx.stroke();
    // the base: a brass collar, then a turned walnut body with a cove and a foot
    const cg = ctx.createLinearGradient(cx - cw, 0, cx + cw, 0); cg.addColorStop(0, BR_DK); cg.addColorStop(0.28, BR_HI); cg.addColorStop(0.55, BR); cg.addColorStop(0.86, BR_LO); cg.addColorStop(1, BR_DK);
    ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(cx - cw, collar - ch * 0.45, 2 * cw, ch, ch * 0.3); ctx.fill();
    ctx.strokeStyle = "rgba(255,240,200,0.55)"; ctx.lineWidth = Math.max(1, r * 0.006); ctx.beginPath(); ctx.moveTo(cx - cw + ch * 0.3, collar - ch * 0.3); ctx.lineTo(cx + cw - ch * 0.3, collar - ch * 0.3); ctx.stroke();
    const bi = cw * 0.97;
    ctx.beginPath(); ctx.moveTo(cx - bi, top); ctx.quadraticCurveTo(cx, top + r * 0.03, cx + bi, top);
    ctx.bezierCurveTo(cx + bi, top + bh * 0.55, cx + bw - r * 0.02, bottom - bh * 0.42, cx + bw, bottom - bh * 0.16);
    ctx.lineTo(cx + bw, bottom - bh * 0.06); ctx.quadraticCurveTo(cx, bottom + r * 0.05, cx - bw, bottom - bh * 0.06); ctx.lineTo(cx - bw, bottom - bh * 0.16);
    ctx.bezierCurveTo(cx - bw + r * 0.02, bottom - bh * 0.42, cx - bi, top + bh * 0.55, cx - bi, top); ctx.closePath();
    const wg = ctx.createLinearGradient(cx - bw, 0, cx + bw, 0); wg.addColorStop(0, WAL_DK); wg.addColorStop(0.2, WAL_LO); wg.addColorStop(0.36, WAL_HI); wg.addColorStop(0.52, WAL); wg.addColorStop(0.84, WAL_LO); wg.addColorStop(1, WAL_DK);
    ctx.fillStyle = wg; ctx.fill();
    ctx.strokeStyle = "rgba(255,214,170,0.22)"; ctx.lineWidth = Math.max(1, r * 0.008);
    ctx.beginPath(); ctx.moveTo(cx - bw * 0.99, bottom - bh * 0.16); ctx.quadraticCurveTo(cx, bottom - bh * 0.1 + r * 0.04, cx + bw * 0.99, bottom - bh * 0.16); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.moveTo(cx - bi, top + r * 0.035); ctx.quadraticCurveTo(cx, top + r * 0.065, cx + bi, top + r * 0.035); ctx.stroke();
    if (o.plaque !== false) {
      const [pw, ph] = o.plaque || [0.9, 0.24], w = pw * r, h = ph * r, y = top + (bh * 0.88 - h) / 2 + r * 0.02;
      plate(ctx, cx - w / 2, y, w, h, { screws: o.screws, fill: o.enamel });
      g.plaque = { x: cx - w / 2, y, w, h };
    }
    ctx.restore();
    return g;
  }
  // a label engraved on a plaque, as big as fits
  function onPlaque(ctx, p, str, max, f) {
    ctx.save(); ctx.textAlign = "center"; const s = fitF(ctx, str, p.w - Math.max(24, p.h * 0.6), max || p.h * 0.56, f || (s => num(s, 600)), 12);
    engrave(ctx, str, p.x + p.w / 2, p.y + p.h / 2 + s * 0.34); ctx.restore();
  }
  // capitals engraved one letter at a time on a small plaque (our own labels only)
  function capsPlaque(ctx, p, str, size) {
    ctx.save(); ctx.font = body(size, 600); let gap = Math.round(size * 0.14);
    const wide = () => [...str].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + gap * (str.length - 1) > p.w - 14;
    while (gap > 0 && wide()) gap--;
    while (size > 10 && wide()) { size--; ctx.font = body(size, 600); }
    const y = p.y + p.h / 2 + size * 0.36;
    ctx.fillStyle = "rgba(255,244,212,0.75)"; spaced(ctx, str, p.x + p.w / 2, y + 1.5, gap, "center"); ctx.fillStyle = BROWN; spaced(ctx, str, p.x + p.w / 2, y, gap, "center");
    ctx.restore();
  }

  // ── paper: gift tags and cards, snow resting on their top edges ──
  function paperCard(ctx, x, y, w, h, fill, seed) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.36)"; ctx.beginPath(); ctx.roundRect(x + 8, y + 14, w, h, 18); ctx.fill();
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = "rgba(29,38,96,0.18)"; ctx.lineWidth = 2; ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.roundRect(x + 14, y + 14, w - 28, h - 28, 10); ctx.stroke(); ctx.setLineDash([]);
    snowCap(ctx, x + 8, y + 2, w - 16, 17, K.rng(seed || "card"));
    ctx.restore();
  }
  // a gift tag hanging from its ring at (cx, ty), w by h, tilted by rot; draw(x, y, w, h) writes on it (its own frame)
  function giftTag(ctx, cx, ty, w, h, fill, rot, rnd, draw) {
    ctx.save(); ctx.translate(cx, ty); ctx.rotate(rot || 0);
    const x = -w / 2, y = 0;
    ctx.fillStyle = "rgba(0,0,0,0.34)"; ctx.beginPath(); ctx.roundRect(x + 7, y + 11, w, h, 14); ctx.fill();
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "rgba(29,38,96,0.2)"; ctx.lineWidth = 2; ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.roundRect(x + 11, y + 11, w - 22, h - 22, 8); ctx.stroke(); ctx.setLineDash([]);
    snowCap(ctx, x + 10, y + 1, w / 2 - 34, 12, rnd); snowCap(ctx, 24, y + 1, w / 2 - 34, 12, rnd);
    ctx.fillStyle = BR; ctx.beginPath(); ctx.arc(0, y + 2, 12, 0, TAU); ctx.fill(); ctx.strokeStyle = BR_DK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#1b1410"; ctx.beginPath(); ctx.arc(0, y + 2, 5.5, 0, TAU); ctx.fill();
    if (draw) { ctx.save(); draw(x, y, w, h); ctx.restore(); }
    ctx.restore();
  }
  const PAPERS = () => [C.paper, C.sun, C.mint, C.coral, C.lilac];
  // gift tags tied with twine to hooks under a shelf whose front edge ends at sy; items [big, label]; returns their foot
  function tagGrid(ctx, items, sy, o) {
    o = o || {}; const cols = o.cols || 2, n = items.length, gap = 30, w = o.w || (W - 2 * M - gap * (cols - 1)) / cols, h = o.h || 186, vg = o.vg || 40, rnd = K.rng(o.seed || "tags"), P = PAPERS();
    const pos = items.map((it, i) => { const q = Math.floor(i / cols), j = i % cols, inRow = Math.min(cols, n - q * cols), rowW = inRow * w + (inRow - 1) * gap; return [W / 2 - rowW / 2 + j * (w + gap) + w / 2, sy + 40 + q * (h + vg)]; });
    pos.forEach(([x, ty]) => twine(ctx, x, sy + 12, x, ty));
    pos.forEach(([x]) => hook(ctx, x, sy - 4));
    items.forEach(([big, label], i) => {
      const [x, ty] = pos[i];
      giftTag(ctx, x, ty, w, h, P[(i + (o.shift || 0)) % P.length], (rnd() - 0.5) * 0.05, rnd, (tx, tyy, tw, th) => {
        ctx.textAlign = "center"; ctx.fillStyle = NAVY;
        fitF(ctx, big, tw - 56, o.big || 80, s => num(s, 700), 30); ctx.fillText(big, 0, tyy + th * 0.5 + 8);
        ctx.fillStyle = SPRUCE; fitF(ctx, label, tw - 44, 32, ital, 18); ctx.fillText(label, 0, tyy + th * 0.5 + 52);
      });
    });
    return sy + 40 + Math.ceil(n / cols) * (h + vg) - vg;
  }
  // the snowy ledge a ranked list uses as its bar
  function ledge(ctx, x, y, len, h, rnd) {
    const g = ctx.createLinearGradient(x, 0, x + len, 0); g.addColorStop(0, SKY[1]); g.addColorStop(1, SKY[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, len, h, h / 2); ctx.fill();
    snowCap(ctx, x + h * 0.25, y + 2, Math.max(h, len - h * 0.5), h * 0.5, rnd);
  }

  // ── headings and small print ──
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M, f = s => num(s, 600); ctx.save(); ctx.textAlign = "center";
    const s1 = fitF(ctx, str, maxW, 92, f, 50);
    if (one || (s1 >= 72 && ctx.measureText(str).width <= maxW)) { ctx.fillText(str, W / 2, y, maxW); ctx.restore(); return y; }
    const { s, ls } = fitLines(ctx, str, maxW, 2, 92, f, 56), lh = Math.round(s * 1.04);
    ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * lh)); ctx.restore();
    return y + (ls.length - 1) * lh;
  }
  // an italic line or two under a heading; returns the last baseline
  function sub(ctx, str, y, col, size) {
    ctx.save(); ctx.fillStyle = col || CREAM_D; ctx.textAlign = "center";
    const r = fitLines(ctx, str, W - 2 * M, 2, size || 42, ital, 30), lh = Math.round(r.s * 1.28);
    r.ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * lh)); ctx.restore(); return y + (r.ls.length - 1) * lh;
  }
  function note(ctx, str, y) { ctx.save(); ctx.fillStyle = CREAM_D; ctx.font = body(28); ctext(ctx, str, W / 2, y || 1700, W - 2 * M, 38, 3); ctx.restore(); }
  const NOTE_MONTHS = st => String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.");
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");

  // ── cards ──
  // the cover: one big globe on the mantel, the year in its sky over a snowy village, the name engraved on its plaque
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", cx = W / 2, cy = 830, r = 450, yr = st.year === "all" ? "Ever" : String(st.year), sh = foot(cy, r);
    shelf(ctx, -20, sh, W + 40, 32);
    // measure the two lines first so no snowflake lands on them
    const ys = fitF(ctx, yr, r * 1.3, 240, s => num(s, 700), 120), yw = ctx.measureText(yr).width, l2 = writer ? "on AO3, written." : "on AO3, wrapped.";
    ctx.font = ital(60); const lw = ctx.measureText(l2).width, y1 = cy - r * 0.16, y2 = cy + r * 0.05;
    const g = globe(ctx, cx, cy, r, { scene: "village", seed: "cover", plaque: [1.18, 0.3], screws: true, flakes: 120, stars: 26, fast: false,
      keep: [[cx - yw / 2 - 24, y1 - ys * 0.76 - 20, yw + 48, ys * 0.8 + 36], [cx - lw / 2 - 26, y2 - 52, lw + 52, 76]],
      inside() {
        ctx.textAlign = "center"; ctx.fillStyle = WHITE;
        ctx.font = num(ys, 700); ctx.fillText(yr, cx, y1);
        ctx.font = ital(60); ctx.fillText(l2, cx, y2);
      } });
    const p = g.plaque; ctx.save(); ctx.textAlign = "center";
    nameLines(ctx, o.user ? `${o.user}'s` : "Your", cx, p.y + p.h / 2, p.w - 60, Math.min(66, p.h * 0.52), 40, s => num(s, 600), (l, x, y) => engrave(ctx, l, x, y));
    ctx.restore();
    const line = writer ? `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.`
      : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = ital(46); ctext(ctx, line, cx, sh + 128, W - 2 * M - 40, 60, 3); ctx.restore();
    return C.violet;
  }

  // a big globe on a shelf with the stat in its sky, a line above the number and the unit engraved on the plaque
  function hero(ctx, cy, r, lead, big, unit, seed) {
    const cx = W / 2; ctx.font = num(Math.round(r * 0.15), 600); const pw = Math.min(1.3, Math.max(1.14, (ctx.measureText(unit).width + r * 0.3) / r));
    const g = globe(ctx, cx, cy, r, { scene: "pines", ground: 0.44, seed, plaque: [pw, 0.27], screws: true, flakes: 70, stars: 14, fast: false,
      keep: [[cx - r * 0.78, cy - r * (lead ? 0.74 : 0.56), r * 1.56, r * (lead ? 0.94 : 0.76)]],
      inside() {
        ctx.textAlign = "center"; ctx.fillStyle = WHITE;
        if (lead) { ctx.font = ital(Math.round(r * 0.17)); ctx.fillText(lead, cx, cy - r * 0.5, r * 1.5); }
        fitF(ctx, big, r * 1.5, Math.round(r * (lead ? 0.66 : 0.72)), s => num(s, 700), 50); ctx.fillText(big, cx, cy + r * (lead ? 0.17 : 0.12));
      } });
    onPlaque(ctx, g.plaque, unit);
    return g;
  }
  function tally(ctx, k, lead, big, unit, rows, foot_) {
    const r = 312, cy = 640, sh = foot(cy, r);
    shelf(ctx, M - 46, sh, W - 2 * M + 92, 30);
    hero(ctx, cy, r, lead, big, unit, k.id);
    tagGrid(ctx, rows, sh + 30, { h: 196, vg: 40, big: 84, seed: k.id });
    note(ctx, foot_, 1668);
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

  // ── ranked lists: gift tags on one length of twine under a shelf with three little globes on it ──
  // each tag: its place on a small brass disc, the name, a snowy ledge as long as its share of the top one, the count
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n); if (!items.length) return y;
    const max = Math.max(1, items[0].n), bottom = 1752, w = W - 2 * M + 28, rnd = K.rng("rank:" + (k ? k.id : "")), P = PAPERS();
    const ml = items.length <= 3 ? 3 : 2;
    let sc = items.length <= 2 ? 1.4 : 1.36, L; // as big as fits, a little smaller each try
    for (;;) {
      const ns = Math.round(o.size * 0.94 * sc), lh = Math.round(ns * 1.08), cs = Math.round(30 * Math.min(1.2, sc)), bar = Math.round(20 * Math.min(1.25, sc)), gap = Math.round(30 * sc), padT = Math.round(26 * sc) + 8, nameW = w - 140;
      ctx.font = num(ns, 600);
      const rows = items.map(it => { const ls = K.lines(ctx, o.label(it), nameW, ml); return { ls, h: padT + ls.length * lh + 12 + bar + Math.round(30 * sc) }; });
      const tot = rows.reduce((s, r) => s + r.h, 0) + gap * (rows.length - 1);
      L = { ns, lh, cs, bar, gap, padT, rows, tot, nameW };
      const cut = items.some(it => { const ww = wraps(ctx, o.label(it), nameW); return ww.n > ml || !ww.ok; });
      if (sc <= 0.7 || (y + 40 + tot <= bottom && !cut)) break;
      sc -= 0.04;
    }
    let ty = y + 40; if (ty + L.tot < bottom - 80) ty += Math.min(items.length <= 2 ? 280 : 160, (bottom - ty - L.tot) * 0.32);
    const tops = []; let yy = ty; L.rows.forEach(r => { tops.push(yy); yy += r.h + L.gap; });
    twine(ctx, W / 2, y + 12, W / 2, tops[tops.length - 1]); hook(ctx, W / 2, y - 4);
    items.forEach((it, i) => {
      const { ls, h } = L.rows[i];
      giftTag(ctx, W / 2, tops[i], w, h, P[i % P.length], (rnd() - 0.5) * 0.022, rnd, (x, y0, ww, hh) => {
        const bx = x + 52, by = y0 + hh / 2 + 4, br = Math.round(22 * Math.min(1.15, L.ns / 50));
        ctx.fillStyle = BR; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill(); ctx.strokeStyle = BR_DK; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = "center"; ctx.font = num(Math.round(br * 1.1), 600); engrave(ctx, String(i + 1), bx, by + br * 0.4);
        ctx.textAlign = "left"; ctx.fillStyle = NAVY; ctx.font = num(L.ns, 600);
        ls.forEach((l, j) => ctx.fillText(l, x + 98, y0 + L.padT + L.ns * 0.8 + j * L.lh));
        const cnt = `${K.fmt(it.n)} ${o.unit}${it.n === 1 ? "" : "s"}`; ctx.font = body(L.cs, 600); const cw = ctx.measureText(cnt).width;
        const ly = y0 + L.padT + ls.length * L.lh + 12, full = ww - 98 - 40 - cw - 18, len = Math.max(L.bar * 1.8, full * it.n / max);
        ledge(ctx, x + 98, ly, len, L.bar, rnd);
        ctx.fillStyle = SPRUCE; ctx.fillText(cnt, x + 98 + len + 16, ly + L.bar * 0.5 + L.cs * 0.36);
      });
    });
    return yy;
  }
  function ranked(ctx, k, title, subline, list, ro, bg) {
    ctx.fillStyle = CREAM; let y = heading(ctx, title, 318, k, false);
    if (subline) y = sub(ctx, subline, y + 62, CREAM_D, 40);
    const sy = Math.round(y + 44 + 2.31 * 52);
    shelf(ctx, M - 46, sy, W - 2 * M + 92, 28);
    [[M + 78, 40, -1], [W / 2, 52, 1], [W - M - 78, 40, 1]].forEach(([x, r, t], i) => globe(ctx, x, sy - r * 1.30675 + 2, r, { pile: [0.4, 0.55, 0.3][i], tree: t, plaque: false, flakes: 8, seed: k.id + i }));
    const o = Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54 }, ro);
    if (list.length) rank(ctx, list, sy + 28, NAVY, null, o, k);
    else { ctx.save(); ctx.fillStyle = CREAM; ctx.font = ital(48); ctx.textAlign = "center"; ctx.fillText("Nothing tagged here yet", W / 2, sy + 220); ctx.restore(); }
    return bg;
  }
  const yearSub = (st, n, unit, all) => `${plural(n, unit)} ${st.year === "all" ? all : "this year"}`;
  const fandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you lived", yearSub(st, st.fandoms.length, "fandom", "in all"), st.fandoms, { label: x => x.short }, C.sun);
  const ships = (ctx, st, o, k) => ranked(ctx, k, "The ships you sailed", "", st.ships, { size: 50 }, C.coral);
  const characters = (ctx, st, o, k) => ranked(ctx, k, "Who you kept coming back to", "", st.chars, {}, C.mint);
  const wfandoms = (ctx, st, o, k) => ranked(ctx, k, "Where you wrote", yearSub(st, st.fandoms.length, "fandom", "so far"), st.fandoms, { label: x => x.short, unit: "work" }, C.sun);
  const wships = (ctx, st, o, k) => ranked(ctx, k, "The ships you wrote", "", st.ships, { size: 50, unit: "work" }, C.coral);
  const wchars = (ctx, st, o, k) => ranked(ctx, k, "Who you wrote about", "", st.chars, { unit: "work" }, C.mint);

  // ── the tags: shaken up inside a big globe, each on a little paper slip as big as how often it came up ──
  function tags(ctx, st, o, k) {
    ctx.fillStyle = CREAM; const hy = heading(ctx, "Your tags, wrangled", 318, k, true);
    sub(ctx, st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", hy + 62, CREAM_D, 40);
    const cx = W / 2, r = 430, cy = 900, sh = foot(cy, r), rnd = k.rnd;
    shelf(ctx, -20, sh, W + 40, 32);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), PILL = [SNOW, "#fbe9c6", "#d8efe8", "#f6d6cf", "#e4e1f5"];
    const g = globe(ctx, cx, cy, r, { pile: 0.1, seed: "tags", plaque: [1.0, 0.24], screws: true, flakes: 110, stars: 10, fast: false,
      inside(g) {
        // rows that follow the curve of the glass, biggest first; a tag too long for its row goes on two lines
        const floor = g.pileY - r * 0.08, gapX = 16, gapY = 18;
        const chord = (y, h) => { const d = Math.max(Math.abs(y - cy), Math.abs(y + h - cy)); return d >= r ? 0 : 2 * Math.sqrt(r * r - d * d) - r * 0.2; };
        const pack = top => {
          const rows = []; let row = null, n = 0;
          for (let i = 0; i < list.length; i++) {
            let s = Math.round(30 + 24 * Math.sqrt(list[i].n / max)), pad = Math.round(s * 0.55), ls = [list[i].name]; ctx.font = num(s, 600);
            let pw = ctx.measureText(ls[0]).width + 2 * pad, ph = Math.round(s * 1.5);
            if (row && row.used + gapX + pw <= row.avail && ph <= row.h) { row.items.push({ ls, s, pw, ph, i }); row.used += gapX + pw; n++; continue; }
            const y = row ? row.y + row.h + gapY : top; let av = chord(y, ph);
            while (pw > av && s > 28) { s -= 2; ctx.font = num(s, 600); pad = Math.round(s * 0.55); pw = ctx.measureText(ls[0]).width + 2 * pad; ph = Math.round(s * 1.5); av = chord(y, ph); }
            if (pw > av) { ph = Math.round(s * 2.7); av = chord(y, ph); ls = K.lines(ctx, list[i].name, Math.max(40, av - 2 * pad), 2); pw = Math.max(...ls.map(l => ctx.measureText(l).width)) + 2 * pad; }
            if (y + ph > floor) break;
            row = { y, h: ph, avail: av, used: pw, items: [{ ls, s, pw, ph, i }] }; rows.push(row); n++;
          }
          return { rows, n, used: row ? row.y + row.h - top : 0 };
        };
        // pack from the top of the glass, then once more lower down so the slips sit in the middle (if they all still fit)
        const top0 = cy - r * 0.74; let P = pack(top0);
        const off = Math.max(0, (floor - top0 - P.used) * 0.45);
        if (off > 4) { const Q = pack(top0 + off); if (Q.n === P.n) P = Q; }
        P.rows.forEach(rw => {
          let x = cx - rw.used / 2;
          rw.items.forEach(p => {
            const px = x + p.pw / 2, py = rw.y + rw.h / 2, rr = p.ls.length > 1 ? p.s * 0.7 : p.ph / 2;
            ctx.save(); ctx.translate(px, py); ctx.rotate((rnd() - 0.5) * (p.ls.length > 1 ? 0.05 : 0.12));
            ctx.fillStyle = "rgba(10,14,50,0.35)"; ctx.beginPath(); ctx.roundRect(-p.pw / 2 + 4, -p.ph / 2 + 6, p.pw, p.ph, rr); ctx.fill();
            ctx.fillStyle = PILL[p.i % PILL.length]; ctx.beginPath(); ctx.roundRect(-p.pw / 2, -p.ph / 2, p.pw, p.ph, rr); ctx.fill();
            ctx.fillStyle = p.i < 3 ? CRAN : NAVY; ctx.font = num(p.s, 600); ctx.textAlign = "center";
            p.ls.forEach((l, j) => ctx.fillText(l, 0, p.s * 0.35 + (j - (p.ls.length - 1) / 2) * p.s * 1.12));
            ctx.restore(); x += p.pw + gapX;
          });
        });
      } });
    capsPlaque(ctx, g.plaque, "SHAKE GENTLY", 30);
    return C.lilac;
  }

  // ── the ratings: five globes as big as their counts on two shelves, the share in each sky, the rating on enamel ──
  const RLET = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    ctx.fillStyle = CREAM; const hy = heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 318, k, false);
    const max = Math.max(1, ...st.ratings.map(r => r.n)), rowsI = [[0, 1, 2], [3, 4]], room = W - 2 * M + 40;
    // the biggest globe as big as the widest row allows; the others by the square root of their share of it
    let big = 150, R = [];
    for (;;) { R = st.ratings.map(r => Math.round(big * 0.45 + big * 0.55 * Math.sqrt(r.n / max))); if (big <= 96 || rowsI.every(ids => ids.reduce((a, i) => a + 2 * (R[i] || 0), 0) + 24 * (ids.length + 1) <= room)) break; big -= 4; }
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    const rowH = ids => Math.max(...ids.map(i => R[i] || 0)) * 2.31 + 10 + 122, need = rowsI.reduce((a, ids) => a + rowH(ids), 0) + (cats ? 150 : 0);
    const pad = Math.max(0, Math.min(90, (1740 - (hy + 40) - need) / 3)); let y = hy + 40 + pad;
    rowsI.forEach(ids => {
      const rs = ids.map(i => R[i] || 0), tall = Math.max(...rs) * 2.31, sy = Math.round(y + tall + 10);
      shelf(ctx, M - 46, sy, W - 2 * M + 92, 28);
      const tot = rs.reduce((a, b) => a + 2 * b, 0), gap = Math.max(24, (room - tot) / (ids.length + 1));
      let x = W / 2 - (tot + gap * (ids.length - 1)) / 2;
      ids.forEach((ri, j) => {
        const r = st.ratings[ri]; if (!r) return;
        const rr = rs[j], cx = x + rr, pct = base ? Math.round(r.n / base * 100) : 0, col = K.RCOL[r.name] || "#b8b3cc", str = `${pct}%`;
        const sky = r.n ? [SKY[0], SKY[1], K.mix(SKY[2], col, 0.25), K.mix(SKY[3], col, 0.5)] : SKY_DIM;
        const g = globe(ctx, cx, sy - rr * 1.30675 + 2, rr, { pile: r.n ? 0.22 : null, sky, flakes: r.n ? 12 : 0, seed: "r" + ri, plaque: [0.86, 0.34], enamel: col,
          keep: [[cx - rr * 0.7, sy - rr * 2.1, rr * 1.4, rr * 0.8]],
          inside(g) { ctx.textAlign = "center"; ctx.fillStyle = WHITE; fitF(ctx, str, rr * 1.32, Math.round(rr * 0.58), s => num(s, 700), 26); ctx.fillText(str, cx, g.cy - rr * 0.12); } });
        capsPlaque(ctx, g.plaque, RLET[r.name] || "?", Math.round(Math.min(32, g.plaque.h * 0.6)));
        ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM; fitF(ctx, K.RSHORT[r.name] || r.name, 2 * rr + gap - 10, 34, s => body(s, 600), 20); ctx.fillText(K.RSHORT[r.name] || r.name, cx, sy + 72);
        ctx.fillStyle = CREAM_D; fitF(ctx, plural(r.n, unit), 2 * rr + gap - 10, 30, ital, 18); ctx.fillText(plural(r.n, unit), cx, sy + 110); ctx.restore();
        x += 2 * rr + gap;
      });
      y = sy + 122 + pad;
    });
    if (cats) { ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CREAM_D; ctx.font = ital(40); ctx.fillText("Categories", W / 2, y + 40); ctx.fillStyle = CREAM; ctx.font = body(40, 600); ctext(ctx, cats, W / 2, y + 98, W - 2 * M, 52, 2); ctx.restore(); }
    return C.ink;
  }

  // the months: twelve little globes on three shelves, the snow in each piled as high as its count, the count in its sky
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0, max = Math.max(1, ...ms);
    ctx.fillStyle = CREAM; const hy = heading(ctx, st.year === "all" ? "Your months on AO3" : "Your reading year", 318, k, true);
    const sy = sub(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`, hy + 64, CREAM_D, 40);
    const r = 104, colW = (W - 2 * M) / 4, pitch = 362, blk = 2.31 * r + 2 * pitch + 30, s0 = Math.round(sy + 36 + Math.max(0, (1606 - sy - 36 - blk) / 2) + 2.31 * r);
    for (let q = 0; q < 3; q++) shelf(ctx, M - 46, s0 + q * pitch, W - 2 * M + 92, 30);
    ms.forEach((n, i) => {
      const q = Math.floor(i / 4), j = i % 4, x = M + colW * (j + 0.5), cy = s0 + q * pitch - 1.30675 * r + 2, busy = i === b && n > 0, str = K.fmt(n);
      const g = globe(ctx, x, cy, r, { pile: n ? n / max : null, sky: n ? (busy ? SKY_WARM : SKY) : SKY_DIM, flakes: n ? 12 : 0, seed: "m" + i, plaque: [1.02, 0.36], glow: busy ? 0.7 : 0,
        keep: [[x - r * 0.62, cy - r * 0.82, r * 1.24, r * 0.68]],
        inside() { ctx.textAlign = "center"; ctx.fillStyle = WHITE; fitF(ctx, str, r * 1.22, 66, s => num(s, 700), 30); ctx.fillText(str, x, cy - r * 0.24); } });
      capsPlaque(ctx, g.plaque, K.MONTHS[i].toUpperCase(), 26);
    });
    note(ctx, NOTE_MONTHS(st), Math.max(s0 + 2 * pitch + 112, 1664));
    return C.paper;
  }

  // ── a work on a paper card with snow on its top edge: the title, then the lines under it ──
  function workCard(ctx, title, subs, n, ts) {
    ts = ts || 58; const x = M - 10, w = W - 2 * M + 20, lh = Math.round(ts * 1.14); ctx.font = ital(ts); const tl = K.lines(ctx, title, w - 110, n || 3);
    const ss = subs.filter(s => s && s[0]), h = Math.round(66 + ts * 0.8 + (tl.length - 1) * lh + ss.length * 48 + 40);
    return { h, draw(y) {
      paperCard(ctx, x, y, w, h, C.paper, "card");
      ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY; ctx.font = ital(ts);
      let yy = y + 60 + ts * 0.8; tl.forEach((l, i) => ctx.fillText(l, W / 2, yy + i * lh)); yy += (tl.length - 1) * lh + 54;
      ss.forEach(([str, col, f]) => { ctx.fillStyle = col || SPRUCE; ctx.font = f || body(32); ctx.fillText(K.lines(ctx, str, w - 110, 1)[0] || "", W / 2, yy); yy += 48; });
      ctx.restore(); return y + h;
    } };
  }
  // the most-visited fic, and the visits counted in a globe
  function reread(ctx, st, o, k) {
    const w = st.reread;
    ctx.fillStyle = CREAM; const hy = heading(ctx, "The one you couldn't put down", 318, k, false);
    const fl = (w.f || []).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
    const yb = workCard(ctx, w.t, [[w.a && w.a.length ? "by " + w.a.join(", ") : ""], [fl, CRAN, body(32, 600)], [`${K.fmt(w.w)} words`, SPRUCE, body(30)]], 4, 60).draw(hy + 56);
    // the visits in a globe, centred in the room under the card, a line under its shelf
    const r = Math.max(170, Math.min(250, (1740 - yb - 210) / 2.31)), cx = W / 2, blk = 2.31 * r + 32 + 96;
    const top = yb + 40 + Math.max(0, (1740 - yb - 40 - blk) / 2), cy = top + r, sh = foot(cy, r), str = `${K.fmt(w.v)}×`;
    shelf(ctx, M - 46, sh, W - 2 * M + 92, 30);
    const g = globe(ctx, cx, cy, r, { scene: "pines", ground: 0.46, seed: "reread", plaque: [1.0, 0.27], screws: true, flakes: 60, stars: 10, fast: false,
      keep: [[cx - r * 0.74, cy - r * 0.62, r * 1.48, r * 0.74]],
      inside() { ctx.textAlign = "center"; ctx.fillStyle = WHITE; fitF(ctx, str, r * 1.4, Math.round(r * 0.66), s => num(s, 700), 60); ctx.fillText(str, cx, cy + r * 0.08); } });
    onPlaque(ctx, g.plaque, w.v === 1 ? "visit" : "visits");
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = ital(48); ctx.textAlign = "center";
    ctx.fillText(w.v > 1 ? "You kept coming back." : "Every fic got one visit. Restraint!", W / 2, sh + 104, W - 2 * M);
    ctx.restore();
    return C.violet;
  }
  // the long haul: the longest fic's word count engraved on a brass plate, the share still in progress as snow in a globe
  function longhaul(ctx, st, o, k) {
    const w = st.longest;
    ctx.fillStyle = CREAM; const hy = heading(ctx, "The long haul", 318, k, true);
    const sy = sub(ctx, st.year === "all" ? "Your longest fic" : "Your longest fic this year", hy + 62, CREAM_D, 42);
    // the globe stands on a shelf near the foot; the plate, the title and the author share out the room above it
    ctx.font = ital(52); const nT = K.lines(ctx, w.t, W - 2 * M, 3).length, r = 206, shelfY = 1688, gTop = shelfY - 2.30675 * r;
    const blockH = 236 + 160 + (nT - 1) * 62 + 54, free = Math.max(0, gTop - 70 - (sy + 46) - blockH);
    const bx = M - 24, bw = W - 2 * M + 48, by = sy + 46 + free * 0.38, bh = 236;
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.roundRect(bx + 8, by + 14, bw, bh, 22); ctx.fill();
    const wg = ctx.createLinearGradient(bx, 0, bx + bw, 0); wg.addColorStop(0, WAL_LO); wg.addColorStop(0.35, WAL_HI); wg.addColorStop(0.7, WAL); wg.addColorStop(1, WAL_LO);
    ctx.fillStyle = wg; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 22); ctx.fill(); ctx.restore();
    plate(ctx, bx + 30, by + 28, bw - 60, bh - 56, { screws: true });
    ctx.save(); ctx.textAlign = "center"; fitF(ctx, K.fmt(w.w), bw - 210, 150, s => num(s, 700), 60); engrave(ctx, K.fmt(w.w), W / 2, by + bh / 2 + 52);
    ctx.fillStyle = CREAM; ctx.font = ital(50); ctx.fillText(w.w === 1 ? "word" : "words", W / 2, by + bh + 74);
    ctx.font = ital(52); const tl = K.lines(ctx, w.t, W - 2 * M, 3); let y = by + bh + 160; tl.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 62)); y += (tl.length - 1) * 62 + 54;
    ctx.fillStyle = CREAM_D; ctx.font = body(34); ctx.fillText(K.lines(ctx, w.a && w.a.length ? "by " + w.a.join(", ") : "", W - 2 * M, 1)[0] || "", W / 2, y);
    ctx.restore();
    const cx = M + r - 4, cy = Math.max(y + 70 + r, shelfY - 1.30675 * r), sh = foot(cy, r), pct = Math.round(st.wipShare * 100), str = `${pct}%`;
    shelf(ctx, M - 46, sh, W - 2 * M + 92, 30);
    globe(ctx, cx, cy, r, { pile: pct ? st.wipShare : null, sky: pct ? SKY : SKY_DIM, flakes: pct ? 30 : 0, seed: "wip", plaque: false, tree: -1,
      keep: [[cx - r * 0.7, cy - r * 0.84, r * 1.4, r * 0.7]],
      inside() { ctx.textAlign = "center"; ctx.fillStyle = WHITE; fitF(ctx, str, r * 1.3, Math.round(r * 0.48), s => num(s, 700), 40); ctx.fillText(str, cx, cy - r * 0.3); } });
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = body(40, 600); const tx = cx + r + 40;
    const ty = K.text(ctx, "of your fics were still works in progress. Brave.", tx, cy - 60, W - M - tx + 20, 50, 3);
    ctx.fillStyle = CREAM_D; ctx.font = body(30); K.text(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, tx, ty + 14, W - M - tx + 20, 40, 2);
    ctx.restore();
    return C.sun;
  }

  // ── the reader type, engraved on the plaque of the village globe ──
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), cx = W / 2, r = 372, cy = 714, bh = 0.8, sh = foot(cy, r, bh);
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = body(28, 600); spaced(ctx, st.kind === "writer" ? "YOUR WRITER TYPE" : "YOUR READER TYPE", cx, 284, 7, "center"); ctx.restore();
    shelf(ctx, -20, sh, W + 40, 32);
    const g = globe(ctx, cx, cy, r, { scene: "village", seed: "type", baseH: bh, plaque: [1.24, 0.62], flakes: 90, stars: 20, fast: false });
    const p = g.plaque;
    ctx.save(); ctx.textAlign = "center";
    ctx.font = ital(34); engrave(ctx, "The", cx, p.y + 48);
    const f = fitLines(ctx, name, p.w - 60, 2, 80, s => num(s, 700), 34), lh = Math.round(f.s * 1.02), top = p.y + 62, avail = p.h - 62 - 14;
    const y0 = top + (avail - f.ls.length * lh) / 2 + f.s * 0.8; ctx.font = num(f.s, 700);
    f.ls.forEach((l, i) => engrave(ctx, l, cx, y0 + i * lh, p.w - 40));
    ctx.restore();
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = ital(44); const ly = ctext(ctx, t.line, cx, sh + 118, W - 2 * M, 56, 4);
    if (t.traits.length) { ctx.fillStyle = CREAM_D; ctx.font = ital(36); ctx.textAlign = "center"; ctx.fillText("With a side of:", cx, ly + 84); ctx.fillStyle = CREAM; ctx.font = body(38, 600); ctext(ctx, t.traits.join(" · "), cx, ly + 134, W - 2 * M, 48, 2); }
    ctx.restore();
    return C.coral;
  }

  // ── the summary: a lavender card with snow on its top edge, the totals in four little globes on the shelf below ──
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", all = st.year === "all", x = M - 26, y = 232, w = W - 2 * M + 52, h = 1110;
    paperCard(ctx, x, y, w, h, C.lilac, "summary");
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CRAN; ctx.font = ital(46);
    ctx.fillText(writer ? (all ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (all ? "A reading history in one work" : `A ${st.year} in one work`), W / 2, y + 100, w - 100);
    ctx.restore();
    let yy = y + 184; const L = x + 56, R = x + w - 56, kw = 262, lim = y + 740;
    const row = (key, v) => {
      if (!v || yy > lim) return; ctx.textAlign = "left"; ctx.fillStyle = CRAN; ctx.font = ital(36); ctx.fillText(key, L, yy);
      ctx.fillStyle = NAVY; ctx.font = body(32); const ny = K.text(ctx, v, L + kw, yy, R - L - kw, 42, Math.min(3, 1 + Math.floor((lim - yy) / 42))); yy = Math.max(ny, yy + 42) + 22;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    ctx.save();
    row("Rating", topR && topR.n ? topR.name : "");
    row("Fandoms", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional tags", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.restore();
    const dv = y + 792;
    ctx.save(); ctx.fillStyle = "rgba(29,38,96,0.35)"; ctx.beginPath(); for (let px = L + 8; px < R; px += 22) { ctx.moveTo(px + 3, dv); ctx.arc(px, dv, 3, 0, TAU); } ctx.fill(); ctx.restore();
    ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = NAVY;
    const ny = nameLines(ctx, `${o.user ? o.user + "'s" : "My"} ${all ? "AO3" : st.year}`, W / 2, dv + 100, w - 120, 76, 50, s => num(s, 700), (l, x2, y2) => ctx.fillText(l, x2, y2));
    ctx.fillStyle = SPRUCE; ctx.font = ital(40); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), W / 2, Math.max(ny + 66, dv + 188), w - 110);
    if (writer && !all) { ctx.fillStyle = SPRUCE; ctx.font = ital(28); ctx.fillText("Hits and kudos are all-time totals.", W / 2, y + h - 44, w - 110); }
    ctx.restore();
    const stats = writer ? [["WORKS", st.works], ["WORDS", st.words], ["HITS", st.hits], ["KUDOS", st.kudos]]
      : [["WORKS", st.works], ["WORDS", st.words], [K.lx("VISITS"), st.visits], ["FANDOMS", st.fandoms.length]];
    const sh = 1712, r = 104; shelf(ctx, M - 46, sh, W - 2 * M + 92, 30);
    stats.forEach(([lab, n], i) => {
      const gx = M + (W - 2 * M) * (i + 0.5) / 4, cy = sh - r * 1.30675 + 2;
      // the exact number when it fits at a good size, else rounded (9.6M)
      let val = K.fmt(n); ctx.font = num(34, 700); if (ctx.measureText(val).width > r * 1.5) val = compact(n);
      const g = globe(ctx, gx, cy, r, { pile: 0.2, flakes: 8, seed: "s" + i, plaque: [1.14, 0.36], keep: [[gx - r * 0.75, cy - r * 0.66, r * 1.5, r * 0.62]],
        inside() { ctx.textAlign = "center"; ctx.fillStyle = WHITE; fitF(ctx, val, r * 1.5, 52, s => num(s, 700), 20); ctx.fillText(val, gx, cy - r * 0.14); } });
      capsPlaque(ctx, g.plaque, lab, 22);
    });
    return C.lilac;
  }

  // ── writer cards ──
  // a hero globe and its tags between y0 and y1, as big as fits (r at most rmax), centred in the room
  function heroBlock(ctx, y0, y1, tagsH, rmax, lead, big, unit, seed, rows, to) {
    const r = Math.max(170, Math.min(rmax, (y1 - y0 - 30 - 40 - tagsH) / 2.31)), used = 2.31 * r + 30 + 40 + tagsH;
    const cy = y0 + Math.max(0, (y1 - y0 - used) / 2) + r, sh = foot(cy, r);
    shelf(ctx, M - 46, sh, W - 2 * M + 92, 30);
    hero(ctx, cy, r, lead, big, unit, seed);
    return tagGrid(ctx, rows, sh + 30, Object.assign({ seed }, to));
  }
  function wreach(ctx, st, o, k) {
    ctx.fillStyle = CREAM; const hy = heading(ctx, "Your readers showed up", 318, k, false);
    const rows = [[K.fmt(st.kudos), "kudos"], [K.fmt(st.comments), st.comments === 1 ? "comment thread" : "comment threads"], [K.fmt(st.bookmarks), st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([K.fmt(st.subs), st.subs === 1 ? "subscription" : "subscriptions"]);
    const tH = Math.ceil(rows.length / 2) * 226 - 40, y1 = st.userSubs ? 1540 : 1610;
    const end = heroBlock(ctx, hy + 50, y1, tH, 290, "", K.fmt(st.hits), st.hits === 1 ? "hit" : "hits", "wreach", rows, { h: 186, vg: 40, big: 76 });
    if (st.userSubs) { ctx.save(); ctx.fillStyle = CREAM; ctx.font = ital(42); ctx.textAlign = "center"; ctx.fillText(`And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, W / 2, Math.min(end + 80, 1616), W - 2 * M); ctx.restore(); }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, 1676);
    return C.sun;
  }
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    ctx.fillStyle = CREAM; const hy = heading(ctx, "Your most-read work", 318, k, false);
    const yb = workCard(ctx, w.t, [[fandomLine(w), CRAN, body(32, 600)]], 3).draw(hy + 56);
    heroBlock(ctx, yb + 40, 1620, 170, 280, "", K.fmt(w.h), w.h === 1 ? "hit" : "hits", "wtop",
      [[K.fmt(w.k), "kudos"], [K.fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads"], [K.fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks"]], { cols: 3, h: 170, big: 64 });
    note(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, 1676);
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rate = Math.round(w.k / w.h * 1000) / 10;
    ctx.fillStyle = CREAM; const hy = heading(ctx, "The one they loved most", 318, k, false);
    const yb = workCard(ctx, w.t, [[fandomLine(w), CRAN, body(32, 600)]], 3).draw(hy + 56);
    const end = heroBlock(ctx, yb + 40, 1560, 166, 280, "", String(rate), "kudos per 100 hits", "wloved",
      [[K.fmt(w.k), "kudos"], [K.fmt(w.h), w.h === 1 ? "hit" : "hits"]], { cols: 2, h: 166, big: 66, w: 340 });
    ctx.save(); ctx.fillStyle = CREAM; ctx.font = ital(42); ctx.textAlign = "center"; ctext(ctx, `Across all the works on these cards, it was ${st.kph}.`, W / 2, Math.min(end + 84, 1616), W - 2 * M, 52, 2); ctx.restore();
    note(ctx, "Works with fewer than 100 hits are left out.", 1722);
    return C.coral;
  }

  F.addStyle("snowglobe", {
    label: "Snow Globe",
    files: [["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }]],
    // ink and violet are the deep evergreen room; paper, sun, coral, mint and lilac are the papers of tags and cards
    // (snow white, candle cream, rose, frost mint, lavender); hot is the cranberry for text on lilac
    c: { ink: "#0b1f17", violet: "#14402e", paper: "#fbf8f0", sun: "#f5e4b8", coral: "#f4d2ca", mint: "#d5ece5", lilac: "#e4e1f5", hot: CRAN },
    font(size, weight, role, italic) {
      if (role === "serif") return italic ? ital(size) : body(size, weight >= 600 ? 600 : 400);
      if (weight >= 800) return num(size * 0.96, 700);
      return body(size * 0.94, weight >= 600 ? 600 : 400);
    },
    heading,
    frame(ctx, k) {
      ctx.save();
      room(ctx, k);
      progress(ctx, k);
      ctx.fillStyle = CREAM; ctx.textAlign = "center"; fitF(ctx, k.head, W - 2 * M, 36, ital, 20); ctx.fillText(k.head, W / 2, 160);
      if (!k.opts.clean) {
        const url = "ficwrapped.yansquared.com"; ctx.font = body(34, 600); const tw = ctx.measureText(url).width;
        plate(ctx, W / 2 - tw / 2 - 52, 1806, tw + 104, 66, { screws: true });
        engrave(ctx, url, W / 2, 1851);
      } else { ctx.globalAlpha = 0.8; ctx.font = ital(38); ctx.fillText("FicWrapped", W / 2, 1852); }
      ctx.restore();
    },
    mark() {},
    panel(ctx, x, y, w, h, fill) { paperCard(ctx, x, y, w, h, fill === C.ink || fill === C.violet || !fill ? C.paper : fill, "panel"); },
    rank,
    cards: { cover, wcover: cover, numbers, wwords, fandoms, ships, characters, wfandoms, wships, wchars, tags, ratings, reread, longhaul, months, type, summary, wsummary: summary, wreach, wtop, wloved }
  });
})();
