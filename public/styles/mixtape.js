/* Mixtape: every card is part of a homemade fanmix lying on denim: the cassette itself, its J-card insert with a
   handwritten tracklist, or the hi-fi it plays on (tape counter and transport keys, graphic EQ, VU meters).
   Handwriting is Caveat on printed cassette stationery. Generic cassette conventions only: no tape maker's name,
   stripes or logo, no player brand, no noise-reduction marks. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K, root = typeof self !== "undefined" ? self : this;
  const HAND = "Caveat, 'Bricolage Grotesque', cursive", PRINT = "'Big Shoulders Display', 'Bricolage Grotesque', sans-serif", SANS = "'Bricolage Grotesque', sans-serif";
  const CREAM = "#f3ecdc", PEN = "#1f2f6e", TAPE = "#3b2419", LABEL = "#faf6ec", LED = "#5fe08c", RED = "#ff5348";
  const hf = (s, wt) => `${wt || 700} ${Math.round(s)}px ${HAND}`, pf = s => `800 ${Math.round(s)}px ${PRINT}`, sf = (s, wt) => `${wt || 400} ${Math.round(s)}px ${SANS}`;
  const isDark = col => String(col).toLowerCase() === String(C.paper).toLowerCase() || col === CREAM;
  // what's printed on each J-card's top band
  const BAND = { fandoms: "SIDE A", wfandoms: "SIDE A", ships: "SIDE B · DUETS", wships: "SIDE B · DUETS", characters: "BONUS TRACKS", wchars: "BONUS TRACKS",
    tags: "GENRES", longhaul: "EXTENDED MIX", wreach: "AIRPLAY", wloved: "FAN FAVORITE", type: "LINER NOTES", wtop: "MOST PLAYED" };
  const SIDES = { fandoms: "A", wfandoms: "A", ships: "B", wships: "B" };
  const TAPES = ["#2b2c33", "#e9e4d8", "#1f6f8b", "#cf3b2c"]; // shell plastics: smoke black, white, teal, red

  // ── small helpers ──
  function spaced(ctx, str, x, y, gap, align) {
    const cs = [...str], ws = cs.map(ch => ctx.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, cs.length - 1);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x; const al = ctx.textAlign; ctx.textAlign = "left";
    cs.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + gap; }); ctx.textAlign = al; return total;
  }
  const spacedW = (ctx, str, gap) => [...str].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + gap * Math.max(0, [...str].length - 1);
  // shrink a string until it fits in maxLines lines and no single word is wider than maxW (a 40-character username)
  function fitLines(ctx, str, maxW, maxLines, size, min, fnt) {
    str = String(str);
    for (;; size -= 2) {
      ctx.font = fnt(size); const ls = K.lines(ctx, str, maxW, 99);
      if ((ls.length <= maxLines && !str.split(/\s+/).some(w => ctx.measureText(w).width > maxW)) || size <= min) return { size, lines: K.lines(ctx, str, maxW, maxLines) };
    }
  }
  function slanted(ctx, x, y, draw) { ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -0.18, 1, 0, 0); draw(); ctx.restore(); }
  const circle = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };

  // ── denim ── one small twill tile, made once: diagonal ribs and white weft flecks
  let TWILL = null;
  function twill() {
    if (TWILL) return TWILL;
    TWILL = document.createElement("canvas"); TWILL.width = TWILL.height = 96; const g = TWILL.getContext("2d"), r = K.rng("twill");
    g.lineWidth = 2.2; g.strokeStyle = "rgba(255,255,255,0.075)";
    for (let i = -96; i < 192; i += 6) { g.beginPath(); g.moveTo(i, 96); g.lineTo(i + 48, 0); g.stroke(); }
    g.lineWidth = 1.4; g.strokeStyle = "rgba(0,0,0,0.2)";
    for (let i = -96; i < 192; i += 6) { g.beginPath(); g.moveTo(i + 3, 96); g.lineTo(i + 51, 0); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,0.09)";
    for (let n = 0; n < 160; n++) { const x = r() * 96, y = r() * 96; g.fillRect(x, y, 2 + r() * 4, 1.2); }
    return TWILL;
  }
  function denim(ctx, base, r) {
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 3; i++) { // washed-out patches
      const x = r() * W, y = r() * H, rad = 380 + r() * 420, g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, "rgba(150,180,225,0.13)"); g.addColorStop(1, "rgba(150,180,225,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.save(); ctx.fillStyle = ctx.createPattern(twill(), "repeat"); ctx.fillRect(0, 0, W, H); ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, 620, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.32)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  // ── cassette ── a 100 × 64 shell scaled to w px, centred on cx, cy. o: {shell, label, band, packL, packR (0..1), side, write(ctx, s)}
  function screw(ctx, x, y, r) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, "#f4f1ea"); g.addColorStop(1, "#8f8a80");
    ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = Math.max(1, r * 0.12); ctx.stroke();
    ctx.lineWidth = Math.max(1.2, r * 0.22); ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.2); ctx.lineTo(x + r * 0.6, y + r * 0.2); ctx.moveTo(x - r * 0.2, y + r * 0.6); ctx.lineTo(x + r * 0.2, y - r * 0.6); ctx.stroke();
  }
  function hub(ctx, x, y, r) {
    ctx.fillStyle = "#f3f0e8"; circle(ctx, x, y, r); ctx.fill();
    ctx.fillStyle = "#262120"; circle(ctx, x, y, r * 0.64); ctx.fill();
    ctx.fillStyle = "#f3f0e8";
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(x, y); ctx.rotate(i * Math.PI / 3 + 0.3); ctx.fillRect(r * 0.3, -r * 0.11, r * 0.36, r * 0.22); ctx.restore(); }
  }
  function cassette(ctx, cx, cy, w, rot, o) {
    o = o || {}; const s = w / 100, P = v => v * s, h = P(64);
    const shell = o.shell || "#2a2a30", dark = K.contrast(shell, "#000000") < 6;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0); ctx.translate(-w / 2, -h / 2);
    const body = () => { ctx.beginPath(); ctx.roundRect(0, 0, w, h, P(3.6)); };
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = P(3.2); ctx.shadowOffsetX = P(0.7); ctx.shadowOffsetY = P(1.6); body(); ctx.fillStyle = shell; ctx.fill(); ctx.restore();
    ctx.save(); body(); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "rgba(255,255,255,0.16)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,0.18)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // the moulded rim
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.14)"; ctx.lineWidth = P(0.5); ctx.beginPath(); ctx.roundRect(P(1.6), P(1.6), w - P(3.2), h - P(3.2), P(2.4)); ctx.stroke();
    // head area at the bottom, with its openings
    ctx.beginPath(); ctx.moveTo(P(16.5), h); ctx.lineTo(P(21.5), P(51.2)); ctx.lineTo(P(78.5), P(51.2)); ctx.lineTo(P(83.5), h); ctx.closePath();
    ctx.fillStyle = K.mix(shell, "#000000", 0.12); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = P(0.35); ctx.stroke();
    ctx.fillStyle = "#15130f";
    [[27, 59.2], [73, 59.2]].forEach(([x, y]) => { circle(ctx, P(x), P(y), P(1.7)); ctx.fill(); });
    [[34.5, 57.3], [62, 57.3]].forEach(([x, y]) => ctx.fillRect(P(x), P(y), P(3.5), P(3.5)));
    ctx.beginPath(); ctx.roundRect(P(43), P(56), P(14), P(5.2), P(0.8)); ctx.fill();
    ctx.restore();
    [[5.4, 5.4], [94.6, 5.4], [5.4, 58.6], [94.6, 58.6], [50, 48.2]].forEach(([x, y]) => screw(ctx, P(x), P(y), P(1.75)));
    // the label, with a window cut out for the reels
    const win = () => { ctx.beginPath(); ctx.roundRect(P(20.5), P(19.2), P(59), P(15.6), P(7.8)); };
    ctx.save(); ctx.beginPath(); ctx.roundRect(P(6.5), P(3.2), P(87), P(42.2), P(2)); ctx.fillStyle = o.label || LABEL; ctx.fill(); ctx.clip();
    ctx.fillStyle = o.band || C.ink; ctx.fillRect(P(6.5), P(37.2), P(87), P(8.2));
    ctx.fillStyle = "rgba(0,0,0,0.12)"; [9.2, 13.6].forEach(y => ctx.fillRect(P(9), P(y + 4.6), P(82), Math.max(1, P(0.22))));
    ctx.restore();
    // the window: tape packs on both hubs, behind smoked plastic
    ctx.save(); win(); ctx.fillStyle = "#3c3733"; ctx.fill(); ctx.clip();
    const pl = o.packL == null ? 0.7 : o.packL, pr = o.packR == null ? 0.3 : o.packR;
    [[29.6, pl], [70.4, pr]].forEach(([x, p]) => { const rr = P(5.4 + 11 * p); ctx.fillStyle = TAPE; circle(ctx, P(x), P(27), rr); ctx.fill(); ctx.strokeStyle = "rgba(255,220,190,0.12)"; ctx.lineWidth = P(0.4); circle(ctx, P(x), P(27), rr * 0.8); ctx.stroke(); });
    hub(ctx, P(29.6), P(27), P(4.8)); hub(ctx, P(70.4), P(27), P(4.8));
    const gl = ctx.createLinearGradient(P(20), P(19), P(80), P(35)); gl.addColorStop(0, "rgba(255,255,255,0.2)"); gl.addColorStop(0.35, "rgba(255,255,255,0.03)"); gl.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gl; ctx.fillRect(P(20), P(19), P(60), P(16));
    ctx.restore();
    win(); ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = P(0.5); ctx.stroke();
    // printed side letter
    ctx.strokeStyle = C.ink; ctx.lineWidth = P(0.45); ctx.strokeRect(P(9.5), P(22.5), P(8), P(9));
    ctx.fillStyle = C.ink; ctx.font = pf(P(8)); ctx.textAlign = "center"; ctx.fillText(o.side || "A", P(13.5), P(30.3)); ctx.textAlign = "left";
    if (o.write) { ctx.save(); o.write(ctx, s, P); ctx.restore(); }
    ctx.restore();
    return { w, h };
  }
  // a hexagonal pencil, the classic tape-rewinder, lying along its own x axis from x, y
  function pencil(ctx, x, y, len, rot, w) {
    w = w || 34; const tip = w * 1.7, fer = w * 0.95, er = w * 0.85, bx = er + fer, bl = len - bx - tip;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8; ctx.fillStyle = "#f2c232"; ctx.fillRect(bx, -w / 2, bl, w); ctx.restore();
    ctx.fillStyle = "#f7d65e"; ctx.fillRect(bx, -w / 2, bl, w * 0.3); ctx.fillStyle = "#d9a51c"; ctx.fillRect(bx, w * 0.2, bl, w * 0.3);
    ctx.fillStyle = "#ee8c98"; ctx.beginPath(); ctx.roundRect(0, -w / 2, er + 4, w, [w * 0.3, 0, 0, w * 0.3]); ctx.fill();
    ctx.fillStyle = "#a9a59d"; ctx.fillRect(er, -w / 2, fer, w); ctx.fillStyle = "rgba(0,0,0,0.25)"; [0.25, 0.5, 0.75].forEach(t => ctx.fillRect(er + fer * t, -w / 2, 2.5, w));
    ctx.fillStyle = "#e9c493"; ctx.beginPath(); ctx.moveTo(bx + bl, -w / 2); ctx.lineTo(len, 0); ctx.lineTo(bx + bl, w / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3b3a38"; ctx.beginPath(); ctx.moveTo(len - tip * 0.34, -w * 0.17); ctx.lineTo(len, 0); ctx.lineTo(len - tip * 0.34, w * 0.17); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // a tiny cassette for the footer
  function miniTape(ctx, x, y, w, col) {
    const h = w * 0.64; ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x + w * 0.2, y + h * 0.3, w * 0.6, h * 0.26, h * 0.13); ctx.stroke();
    circle(ctx, x + w * 0.3, y + h * 0.43, h * 0.07); ctx.fill(); circle(ctx, x + w * 0.7, y + h * 0.43, h * 0.07); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w * 0.2, y + h); ctx.lineTo(x + w * 0.26, y + h * 0.78); ctx.lineTo(x + w * 0.74, y + h * 0.78); ctx.lineTo(x + w * 0.8, y + h); ctx.stroke();
    ctx.restore();
  }
  // J-card insert: coloured card stock with a printed band, the spine fold near the left edge
  function jcard(ctx, x, y, w, h, fill, label, shadow) {
    ctx.save(); if (shadow !== false) { ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 14; }
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
    const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "rgba(255,255,255,0.14)"); g.addColorStop(1, "rgba(0,0,0,0.07)"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(0,0,0,0.06)"; ctx.fillRect(x, y, 24, h);
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.fillRect(x + 24, y, 1.5, h); ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(x + 25.5, y, 1.5, h);
    ctx.fillStyle = C.ink; ctx.fillRect(x, y, w, 44); ctx.fillStyle = C.hot; ctx.fillRect(x, y + 44, w, 6);
    ctx.fillStyle = C.ink; ctx.fillRect(x, y + h - 14, w, 14);
    if (label) { ctx.fillStyle = fill; ctx.font = pf(27); spaced(ctx, label, x + 56, y + 32, 4); }
    miniTape(ctx, x + w - 96, y + 9, 42, fill);
    ctx.restore();
  }

  // ── headings ── marker handwriting, a single line when it fits, underlined
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M; let size = 112, ls = [str];
    const width = s => { ctx.font = hf(s); return ctx.measureText(str).width; };
    while (size > 84 && width(size) > maxW) size -= 4;
    if (width(size) > maxW) {
      if (one) { while (size > 50 && width(size) > maxW) size -= 4; }
      else { const f = fitLines(ctx, str, maxW, 2, 104, 64, s => hf(s)); size = f.size; ls = f.lines; }
    }
    ctx.font = hf(size); const lh = Math.round(size * 0.96), col = ctx.fillStyle;
    ls.forEach((l, i) => ctx.fillText(l, M, y + i * lh, maxW));
    const last = Math.min(maxW, ctx.measureText(ls[ls.length - 1]).width), uy = y + (ls.length - 1) * lh + size * 0.2;
    ctx.save(); ctx.strokeStyle = isDark(col) ? C.coral : C.hot; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath();
    ctx.moveTo(M + 4, uy); ctx.quadraticCurveTo(M + last * 0.5, uy + 9, M + last + 6, uy - 3); ctx.stroke(); ctx.restore();
    return y + ls.length * lh;
  }

  // ── ranked lists: a handwritten tracklist ──
  function trackBox(ctx, x, y, w, h, str, fg) {
    ctx.save(); ctx.strokeStyle = fg; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.stroke();
    ctx.fillStyle = fg; ctx.font = sf(30, 800); ctx.textAlign = "center"; ctx.fillText(str, x + w / 2, y + h / 2 + 11, w - 10); ctx.restore();
  }
  function tapeBar(ctx, x, y, w, h, dark) {
    ctx.fillStyle = dark ? "#cdbba6" : TAPE; ctx.beginPath(); ctx.roundRect(x, y, w, h, 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.fillRect(x + 2, y + 3, Math.max(0, w - 4), 2);
  }
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n), max = items[0] ? items[0].n : 1, id = k ? k.id : "", dark = isDark(fg);
    const side = SIDES[id] || "", numW = 92, nameX = M + 118, right = W - M;
    ctx.save(); ctx.fillStyle = fg; ctx.font = pf(25);
    spaced(ctx, "TRACK", M, y + 6, 3); spaced(ctx, "TITLE", nameX, y + 6, 3); spaced(ctx, "TIME*", right, y + 6, 3, "right");
    ctx.fillRect(M, y + 20, right - M, 3.5);
    let ry = y + 44; const size = Math.round(o.size * 1.16), lh = Math.round(size * 0.98);
    items.forEach((x, i) => {
      const time = `${K.fmt(x.n)}:00`; ctx.font = hf(size); const tw = ctx.measureText(time).width;
      const nameW = right - nameX - tw - 28, ls = K.lines(ctx, o.label(x), nameW, 2), b1 = ry + size * 0.78;
      trackBox(ctx, M, b1 - 42, numW, 54, side ? side + (i + 1) : String(i + 1).padStart(2, "0"), fg);
      ctx.fillStyle = fg; ctx.font = hf(size); ls.forEach((l, j) => ctx.fillText(l, nameX, b1 + j * lh));
      ctx.textAlign = "right"; ctx.fillText(time, right, b1); ctx.textAlign = "left";
      const by = b1 + (ls.length - 1) * lh + 26, cnt = `${K.fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`;
      ctx.font = sf(30, 600); const cw = ctx.measureText(cnt).width, full = right - nameX - cw - 26, bw = Math.max(16, full * x.n / max);
      tapeBar(ctx, nameX, by, bw, 14, dark); ctx.fillStyle = fg; ctx.fillText(cnt, nameX + bw + 16, by + 13);
      ry = by + 52; ctx.globalAlpha = 0.3; ctx.fillRect(M, ry - 18, right - M, 2); ctx.globalAlpha = 1;
    });
    // a short list leaves room for the tape itself
    if (k) ry = spareTape(ctx, k, ry, 1660, null, side || "A");
    ctx.fillStyle = fg; ctx.font = sf(26, 400);
    ctx.fillText(`*Running time: one minute per ${o.unit}.`, M, Math.max(ry + 8, 1712));
    ctx.restore();
    return ry;
  }

  // the card's own tape, lying in the room a card has left between top and bottom (if there's enough of it)
  function spareTape(ctx, k, top, bottom, title, side) {
    const room = bottom - top; if (room < 280) return top;
    const st = k.st, who = k.opts.user ? `${k.opts.user}'s` : "Your", id = k.id;
    title = title || `${who} ${st.year === "all" ? "all-time" : st.year} ${st.kind === "writer" ? "demo tape" : "fanmix"}`;
    const ch = Math.min(room - 70, 520), cw = Math.min(860, ch / 0.64);
    cassette(ctx, 540, top + room / 2 - 6, cw, (K.rng("tape" + id)() - 0.5) * 0.12, { shell: TAPES[Math.floor(K.rng("shell" + id)() * TAPES.length)], band: C.ink, side: side || "A",
      packL: 0.3 + 0.45 * K.rng("p" + id)(), packR: 0.4, write: (c, s, P) => label(c, P, title) });
    return bottom;
  }
  // ── hi-fi ── matte dark plastic with a soft top light and a moulded edge
  function deck(ctx, x, y, w, h, r) {
    r = r || 26;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.fillStyle = "#2e2f35"; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(255,255,255,0.1)"); g.addColorStop(0.25, "rgba(255,255,255,0.02)"); g.addColorStop(1, "rgba(0,0,0,0.22)"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x + 12, y + 12, w - 24, h - 24, r - 8); ctx.stroke();
  }
  function lamp(ctx, x, y, r, on, col) {
    ctx.save(); if (on) { ctx.shadowColor = col; ctx.shadowBlur = 14; } ctx.fillStyle = on ? col : "#4a2a2a"; circle(ctx, x, y, r); ctx.fill(); ctx.restore();
  }
  // ratings: a graphic equalizer, one fader per rating, raised as high as its count
  function ratings(ctx, st, o, k) {
    const base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(r => r.n));
    ctx.fillStyle = C.paper; heading(ctx, "How spicy was your year?", 330, k);
    const px = 60, py = 520, pw = 960, ph = 880;
    deck(ctx, px, py, pw, ph);
    ctx.fillStyle = CREAM; ctx.font = pf(26); spaced(ctx, "GRAPHIC EQUALIZER", px + 46, py + 62, 6);
    lamp(ctx, px + pw - 58, py + 52, 9, true, RED); ctx.fillStyle = CREAM; ctx.font = pf(24); spaced(ctx, "POWER", px + pw - 82, py + 62, 3, "right");
    const n = st.ratings.length, colW = (pw - 60) / n, top = py + 160, bot = py + 620, sh = bot - top;
    st.ratings.forEach((r, i) => {
      const cx = px + 30 + colW * (i + 0.5), col = K.RCOL[r.name] || C.NR, ky = bot - sh * r.n / max, pct = base ? Math.round(r.n / base * 100) : 0;
      ctx.fillStyle = "rgba(243,236,220,0.42)";
      for (let j = 0; j <= 10; j++) { const ty = bot - sh * j / 10, len = j % 5 ? 12 : 26; ctx.fillRect(cx - 30 - len, ty - 1.5, len, 3); ctx.fillRect(cx + 30, ty - 1.5, len, 3); }
      ctx.fillStyle = "#0c0c0e"; ctx.beginPath(); ctx.roundRect(cx - 9, top - 16, 18, sh + 32, 9); ctx.fill();
      if (r.n) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(cx - 4, ky, 8, bot - ky + 10, 4); ctx.fill(); }
      const kw = Math.min(124, colW - 34), kh = 76;
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.65)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7; ctx.fillStyle = "#e6e1d5"; ctx.beginPath(); ctx.roundRect(cx - kw / 2, ky - kh / 2, kw, kh, 10); ctx.fill(); ctx.restore();
      ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(cx - kw / 2, ky + kh / 2 - 12, kw, 12);
      ctx.fillStyle = col; ctx.fillRect(cx - kw / 2 + 8, ky - kh / 2 + 8, kw - 16, 9);
      let cs = 50; ctx.font = pf(cs); while (cs > 26 && ctx.measureText(K.fmt(r.n)).width > kw - 18) { cs -= 2; ctx.font = pf(cs); }
      ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.fillText(K.fmt(r.n), cx, ky + kh / 2 - 18);
      ctx.fillStyle = col; ctx.font = pf(84); ctx.fillText({ "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" }[r.name] || "?", cx, py + 736);
      ctx.fillStyle = CREAM; ctx.font = sf(30, 600); ctx.fillText(K.RSHORT[r.name] || r.name, cx, py + 786, colW - 8);
      ctx.font = sf(32, 400); ctx.fillText(`${pct}%`, cx, py + 830); ctx.textAlign = "left";
    });
    const cats = st.cats.slice(0, 4);
    if (cats.length) {
      ctx.fillStyle = CREAM; ctx.font = pf(26); spaced(ctx, "PRESETS", M, 1470, 6);
      const gap = 18, bw = (W - 2 * M - gap * 3) / 4;
      cats.forEach((c, i) => {
        const x = M + i * (bw + gap), y = 1494, t = `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`;
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6; ctx.fillStyle = "#dcd7cb"; ctx.beginPath(); ctx.roundRect(x, y, bw, 92, 12); ctx.fill(); ctx.restore();
        ctx.fillStyle = "rgba(0,0,0,0.14)"; ctx.fillRect(x, y + 78, bw, 14);
        let fs = 40; ctx.font = sf(fs, 800); while (fs > 22 && ctx.measureText(t).width > bw - 24) { fs -= 2; ctx.font = sf(fs, 800); }
        ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.fillText(t, x + bw / 2, y + 56); ctx.textAlign = "left";
      });
    }
    return C.ink;
  }
  // a VU meter: ivory face, arc scale with its red end, the needle swung as far as the share of the busiest month
  function vu(ctx, x, y, w, h, t, peak) {
    ctx.fillStyle = "#0d0d0f"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
    const fx = x + 8, fy = y + 8, fw = w - 16, fh = h - 16, cx = fx + fw / 2, pv = fy + fh * 1.22, R = fh * 1.0, A = 0.8;
    ctx.save(); ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 6); ctx.clip();
    const g = ctx.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, "#fbf3db"); g.addColorStop(1, "#e8d9b2"); ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeStyle = "#1b1a17"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, pv, R, -Math.PI / 2 - A, -Math.PI / 2 + A * 0.45); ctx.stroke();
    ctx.strokeStyle = "#d3272b"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, pv, R + 2, -Math.PI / 2 + A * 0.45, -Math.PI / 2 + A); ctx.stroke();
    for (let j = 0; j <= 10; j++) { const a = -Math.PI / 2 - A + 2 * A * j / 10, len = j % 5 ? 10 : 18; ctx.strokeStyle = j >= 8 ? "#d3272b" : "#1b1a17"; ctx.lineWidth = j % 5 ? 2 : 3;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R, pv + Math.sin(a) * R); ctx.lineTo(cx + Math.cos(a) * (R + len), pv + Math.sin(a) * (R + len)); ctx.stroke(); }
    ctx.fillStyle = "#1b1a17"; ctx.font = pf(24); ctx.fillText("−", fx + 10, fy + 30); ctx.fillStyle = "#d3272b"; ctx.textAlign = "right"; ctx.fillText("+", fx + fw - 10, fy + 30); ctx.textAlign = "left";
    const a = -Math.PI / 2 - A + 2 * A * Math.max(0, Math.min(1, t)), nx = cx + Math.cos(a) * (R + 12), ny = pv + Math.sin(a) * (R + 12);
    ctx.strokeStyle = "rgba(0,0,0,0.18)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + 4, pv + 6); ctx.lineTo(nx + 4, ny + 6); ctx.stroke();
    ctx.strokeStyle = "#111"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, pv); ctx.lineTo(nx, ny); ctx.stroke();
    ctx.fillStyle = "#1b1a17"; ctx.beginPath(); ctx.arc(cx, fy + fh, fh * 0.2, Math.PI, 0); ctx.fill();
    const gl = ctx.createLinearGradient(fx, fy, fx + fw * 0.6, fy + fh); gl.addColorStop(0, "rgba(255,255,255,0.34)"); gl.addColorStop(0.5, "rgba(255,255,255,0)"); ctx.fillStyle = gl; ctx.fillRect(fx, fy, fw, fh);
    ctx.restore();
    lamp(ctx, fx + fw - 20, fy + fh - 18, 7, peak, RED);
  }
  // months: a bridge of twelve level meters, the count printed under each
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0, max = Math.max(1, ...ms);
    ctx.fillStyle = C.paper; heading(ctx, "Your reading year", 330, k, true);
    ctx.font = hf(52); K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`, M, 422, W - 2 * M, 56, 2);
    const px = 60, py = 530, pw = 960, ph = 1080, pad = 30, gap = 18, cw = (pw - 2 * pad - 2 * gap) / 3, ch = (ph - 2 * pad - 3 * gap) / 4;
    deck(ctx, px, py, pw, ph);
    ms.forEach((n, i) => {
      const x = px + pad + (i % 3) * (cw + gap), y = py + pad + Math.floor(i / 3) * (ch + gap), busy = i === b && n > 0;
      vu(ctx, x, y, cw, ch - 66, n / max, busy);
      ctx.fillStyle = CREAM; ctx.font = pf(38); spaced(ctx, K.MONTHS[i].toUpperCase(), x + 6, y + ch - 12, 4);
      let fs = 60; ctx.font = pf(fs); while (fs > 30 && ctx.measureText(K.fmt(n)).width > cw * 0.55) { fs -= 2; ctx.font = pf(fs); }
      ctx.fillStyle = busy ? "#ff7a6b" : CREAM; ctx.textAlign = "right"; ctx.fillText(K.fmt(n), x + cw - 6, y + ch - 10); ctx.textAlign = "left";
    });
    ctx.fillStyle = CREAM; ctx.globalAlpha = 0.82; ctx.font = sf(28);
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1660, W - 2 * M, 38, 3);
    ctx.globalAlpha = 1;
    return C.ink;
  }

  // ── the tape deck: counter drums for the big number, transport keys for the rest ──
  function sym(ctx, kind, cx, cy, s, col) {
    ctx.fillStyle = col; ctx.beginPath();
    const tri = (x, dir) => { ctx.moveTo(x, cy - s); ctx.lineTo(x + dir * s * 1.4, cy); ctx.lineTo(x, cy + s); ctx.closePath(); };
    if (kind === "play") tri(cx - s * 0.6, 1);
    else if (kind === "ff") { tri(cx - s * 1.35, 1); tri(cx + s * 0.05, 1); }
    else if (kind === "rew") { tri(cx + s * 1.35, -1); tri(cx - s * 0.05, -1); }
    else if (kind === "stop") ctx.rect(cx - s * 0.85, cy - s * 0.85, s * 1.7, s * 1.7);
    else if (kind === "rec") ctx.arc(cx, cy, s * 0.95, 0, Math.PI * 2);
    ctx.fill();
  }
  function drum(ctx, x, y, w, h, d, faint) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
    ctx.fillStyle = "#f6f1e5"; ctx.fillRect(x, y, w, h);
    const fs = Math.min(h * 0.8, w * 1.5), base = y + h / 2 + fs * 0.36; ctx.font = pf(fs); ctx.textAlign = "center"; ctx.fillStyle = C.ink;
    ctx.globalAlpha = faint ? 0.22 : 1; ctx.fillText(String(d), x + w / 2, base);
    ctx.globalAlpha = faint ? 0.15 : 0.45; ctx.fillText(String((d + 9) % 10), x + w / 2, y + h * 0.13); ctx.fillText(String((d + 1) % 10), x + w / 2, y + h * 0.87 + fs * 0.72); ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(20,18,14,0.92)"); g.addColorStop(0.16, "rgba(20,18,14,0.25)"); g.addColorStop(0.3, "rgba(20,18,14,0)");
    g.addColorStop(0.7, "rgba(20,18,14,0)"); g.addColorStop(0.84, "rgba(20,18,14,0.25)"); g.addColorStop(1, "rgba(20,18,14,0.92)"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.textAlign = "left"; ctx.restore();
  }
  // a mechanical counter: one drum per digit; commas sit between the drums
  function counter(ctx, str, x, y, w, h) {
    ctx.save(); ctx.fillStyle = "#0f0f12"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 2; ctx.stroke();
    let cs = [...String(str)]; const lead = /^\d+$/.test(str) ? Math.max(0, 3 - cs.length) : 0; cs = Array(lead).fill("0").concat(cs);
    const nd = cs.filter(c => /\d/.test(c)).length, ns = cs.length - nd, pad = 22, gap = 10, sepW = 30;
    const dw = Math.min(196, (w - 2 * pad - ns * sepW - (nd - 1) * gap) / Math.max(1, nd)), dh = h - 2 * pad;
    let cx = x + (w - (nd * dw + (nd - 1) * gap + ns * sepW)) / 2;
    cs.forEach((ch, i) => {
      if (!/\d/.test(ch)) { ctx.fillStyle = CREAM; ctx.font = pf(dh * 0.42); ctx.textAlign = "center"; ctx.fillText(ch, cx + sepW / 2 - gap / 2, y + pad + dh * 0.9); ctx.textAlign = "left"; cx += sepW; return; }
      drum(ctx, cx, y + pad, dw, dh, +ch, i < lead); cx += dw + gap;
    });
    ctx.restore();
  }
  // a number that may start with "≈ " or "< ": the sign is set smaller in the body font (the display face has no "≈")
  function signed(ctx, v, cx, y, size, maxW) {
    const m = /^([≈<]) (.*)$/.exec(v), sign = m ? m[1] + " " : "", num = m ? m[2] : v;
    const k = sign[0] === "<" ? 0.8 : 0.55;
    let fs = size; const wOf = () => { ctx.font = sf(fs * k, 800); const a = sign ? ctx.measureText(sign).width : 0; ctx.font = pf(fs); return a + ctx.measureText(num).width; };
    while (fs > 30 && wOf() > maxW) fs -= 2;
    const tw = wOf(); let x0 = cx - tw / 2; ctx.textAlign = "left";
    if (sign) { ctx.font = sf(fs * k, 800); ctx.fillText(sign, x0, y - fs * (k - 0.5) * 0.25); x0 += ctx.measureText(sign).width; }
    ctx.font = pf(fs); ctx.fillText(num, x0, y);
  }
  function tapeDeck(ctx, st, lead, big, after, rows, note) {
    ctx.fillStyle = CREAM; ctx.font = hf(84); ctx.fillText(lead, M, 318);
    deck(ctx, 60, 360, 960, 1150);
    ctx.fillStyle = CREAM; ctx.font = pf(26); spaced(ctx, "TAPE COUNTER", 110, 420, 6);
    ctx.fillStyle = "#77746d"; circle(ctx, 952, 410, 15); ctx.fill(); ctx.fillStyle = CREAM; ctx.font = pf(22); spaced(ctx, "RESET", 926, 419, 3, "right");
    counter(ctx, big, 100, 442, 880, 360);
    ctx.fillStyle = CREAM; ctx.font = hf(72); ctx.fillText(after, 110, 892, 860);
    const SYM = [["rew", "REWIND"], ["play", "PLAY"], ["ff", "FAST FWD"], ["stop", "STOP"]], gap = 16, kx0 = 100, kw = (880 - 3 * gap) / 4, ky = 944, kh = 440;
    rows.forEach(([v, lab], i) => {
      const x = kx0 + i * (kw + gap);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10; ctx.fillStyle = "#bdb6a7"; ctx.beginPath(); ctx.roundRect(x, ky, kw, kh, 14); ctx.fill(); ctx.restore();
      const g = ctx.createLinearGradient(0, ky, 0, ky + kh - 30); g.addColorStop(0, "#f1ece1"); g.addColorStop(1, "#ddd7c9"); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, ky, kw, kh - 30, 14); ctx.fill();
      sym(ctx, SYM[i][0], x + kw / 2, ky + 78, 30, i === 3 ? C.hot : C.ink);
      if (i === 1) lamp(ctx, x + kw - 30, ky + 30, 8, true, LED);
      ctx.fillStyle = C.ink; signed(ctx, v, x + kw / 2, ky + 236, 84, kw - 26);
      ctx.font = sf(30, 600); ctx.textAlign = "center"; K.lines(ctx, lab, kw - 30, 3).forEach((l, j) => ctx.fillText(l, x + kw / 2, ky + 296 + j * 36));
      ctx.fillStyle = CREAM; ctx.font = pf(22); spaced(ctx, SYM[i][1], x + kw / 2, ky + kh + 46, 3, "center"); ctx.textAlign = "left";
    });
    ctx.fillStyle = CREAM; ctx.globalAlpha = 0.85; ctx.font = sf(28); K.text(ctx, note, M, 1610, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.ink;
  }
  function numbers(ctx, st) {
    const rows = [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]];
    return tapeDeck(ctx, st, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st) {
    const rows = [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]];
    return tapeDeck(ctx, st, "You wrote", K.fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // the one you couldn't put down: its tape, with a pencil in the hub for one more rewind
  function reread(ctx, st, o, k) {
    const w = st.reread, rot = 0.05, cx = 540, cy = 800, cw = 920, s = cw / 100;
    ctx.fillStyle = C.paper; heading(ctx, "The one you couldn't put down", 330, k);
    const by = "by " + (w.a && w.a.length ? w.a.join(", ") : "Anonymous");
    cassette(ctx, cx, cy, cw, rot, { shell: "#ebe5d8", band: C.ink, packL: 0.95, packR: 0.05, write: (c, sc, P) => {
      label(c, P, w.t);
      c.fillStyle = CREAM; let fs = P(3.6); c.font = sf(fs, 600); while (fs > 18 && c.measureText(by).width > P(80)) { fs -= 1; c.font = sf(fs, 600); }
      c.fillText(by, P(10), P(43.2), P(80));
    } });
    // the pencil's tip sits in the right hub, ready for one more rewind
    const hx = cx + Math.cos(rot) * (20.4 * s) - Math.sin(rot) * (-5 * s), hy = cy + Math.sin(rot) * (20.4 * s) + Math.cos(rot) * (-5 * s), a = 0.92, len = 640;
    pencil(ctx, hx + Math.cos(a) * len, hy + Math.sin(a) * len, len, a + Math.PI, 30);
    const fd = (w.f || []).map(f => root.FW ? root.FW.shortFandom(f) : f).join(", ");
    ctx.fillStyle = CREAM; ctx.font = hf(54); const ty = K.text(ctx, [fd, `${K.fmt(w.w)} words`].filter(Boolean).join(" · "), M, 1236, 720, 58, 2) - 58;
    const n = `${K.fmt(w.v)}×`; let fs = 300; ctx.font = pf(fs); while (fs > 120 && ctx.measureText(n).width > 640) { fs -= 10; ctx.font = pf(fs); }
    const nb = Math.max(1520, ty + 44 + fs * 0.74); ctx.fillText(n, M - 6, nb);
    ctx.font = hf(60); K.text(ctx, w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", M, nb + 80, W - 2 * M, 62, 2);
    return C.violet;
  }

  // reader type: the liner notes
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, "");
    ctx.fillStyle = C.ink; ctx.font = pf(34); spaced(ctx, st.kind === "writer" ? "YOUR WRITER TYPE" : "YOUR READER TYPE", M, 330, 6);
    ctx.font = hf(68); ctx.fillText("The", M, 440);
    const f = fitLines(ctx, name, W - 2 * M, 3, 150, 80, v => hf(v)), lh = Math.round(f.size * 0.92);
    ctx.font = hf(f.size); f.lines.forEach((l, i) => ctx.fillText(l, M, 440 + f.size * 0.95 + i * lh));
    let y = 440 + f.size * 0.95 + (f.lines.length - 1) * lh + 60;
    ctx.font = hf(56, 600); const ls = K.lines(ctx, t.line, W - 2 * M - 100, 4), ph = 110 + ls.length * 64;
    F.STYLES.mixtape.panel(ctx, M, y, W - 2 * M, ph, LABEL, 12, true);
    ctx.fillStyle = PEN; ctx.font = hf(56, 600); ls.forEach((l, i) => ctx.fillText(l, M + 50, y + 96 + i * 64));
    y += ph + 90;
    if (t.traits.length) {
      ctx.fillStyle = C.ink; ctx.font = pf(30); spaced(ctx, "FEATURING", M, y, 6);
      ctx.font = hf(60); y = K.text(ctx, t.traits.join(" & "), M, y + 74, W - 2 * M, 64, 2) + 10;
    } else y -= 40;
    spareTape(ctx, k, y, 1700, `a mix for the ${name}`, "B");
    return C.coral;
  }

  // tags: the genres, scribbled across the J-card in three pens, a note between each
  function note(ctx, x, y, s, col) { // a beamed pair of eighth notes
    ctx.fillStyle = col; ctx.strokeStyle = col;
    [0, 1].forEach(i => { const nx = x + i * s * 1.5; ctx.save(); ctx.translate(nx, y); ctx.rotate(-0.35); ctx.beginPath(); ctx.ellipse(0, 0, s * 0.5, s * 0.36, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.fillRect(nx + s * 0.36, y - s * 1.9, s * 0.15, s * 1.9); });
    ctx.beginPath(); ctx.moveTo(x + s * 0.36, y - s * 1.9); ctx.lineTo(x + s * 2.01, y - s * 2.1); ctx.lineTo(x + s * 2.01, y - s * 1.7); ctx.lineTo(x + s * 0.36, y - s * 1.5); ctx.closePath(); ctx.fill();
  }
  function tags(ctx, st, o, k) {
    ctx.fillStyle = C.ink; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.font = hf(50); ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 424, W - 2 * M);
    const list = st.tags.slice(0, 14), max = list[0] ? list[0].n : 1, pens = [C.ink, C.violet, C.hot];
    let x = M, y = 580, last = 580;
    list.forEach((t, i) => {
      const size = Math.round(54 + 58 * Math.sqrt(t.n / max)); ctx.font = hf(size);
      let lab = t.name.length > 34 ? t.name.slice(0, 33) + "…" : t.name;
      while (ctx.measureText(lab).width > W - 2 * M && lab.length > 4) lab = lab.slice(0, -2) + "…";
      const w = ctx.measureText(lab).width;
      if (x + w > W - M && x > M) { x = M; y += size + 40; }
      if (y > 1660) return;
      ctx.fillStyle = pens[i % 3]; ctx.fillText(lab, x, y);
      if (i < list.length - 1) note(ctx, x + w + 22, y - 6, 13, C.ink);
      x += w + 74; last = y;
    });
    spareTape(ctx, k, last + 60, 1700, null, "A");
    return C.lilac;
  }

  // summary: the J-card unfolded, flap, spine and front
  function unfolded(ctx, st, o, k, sub, stats, spine, typeLabel) {
    ctx.fillStyle = CREAM; ctx.font = hf(56); ctx.fillText(sub, M, 284, W - 2 * M);
    const x = 64, y = 320, w = 952, h = 1400, f1 = y + 250, f2 = f1 + 124;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 14; ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
    ctx.fillStyle = C.ink; ctx.fillRect(x, f1, w, f2 - f1); ctx.fillStyle = C.hot; ctx.fillRect(x, f2 - 8, w, 8);
    [f1, f2].forEach(fy => { ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(x, fy - 2, w, 2); ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(x, fy, w, 2); });
    ctx.restore();
    // flap: the totals
    // the four totals, each column as wide as it needs, all at one size
    let fs = 80; const widths = () => stats.map(([lab, v]) => { ctx.font = sf(24, 600); const a = ctx.measureText(lab).width; ctx.font = pf(fs); return Math.max(a, ctx.measureText(v).width); });
    while (fs > 34 && widths().reduce((a, b) => a + b, 0) > w - 80 - 3 * 36) fs -= 2;
    const ws = widths(), spare = (w - 80 - ws.reduce((a, b) => a + b, 0)) / 3; let cx = x + 40;
    stats.forEach(([lab, v], i) => {
      ctx.fillStyle = C.ink; ctx.font = sf(24, 600); ctx.fillText(lab, cx, y + 76);
      ctx.font = pf(fs); ctx.fillText(v, cx, y + 76 + 20 + fs * 0.8); cx += ws[i] + spare;
    });
    ctx.fillStyle = C.ink; ctx.globalAlpha = 0.7; ctx.font = sf(24); ctx.fillText("fold here", x + w - 140, f1 - 18);
    ctx.beginPath(); ctx.moveTo(x + w - 152, f1 - 34); ctx.lineTo(x + w - 152, f1 - 14); ctx.lineTo(x + w - 168, f1 - 24); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    // spine: the title in white marker
    ctx.strokeStyle = CREAM; ctx.lineWidth = 3; ctx.strokeRect(x + 30, f1 + 30, 56, 58); ctx.fillStyle = CREAM; ctx.font = pf(44); ctx.textAlign = "center"; ctx.fillText("A", x + 58, f1 + 76); ctx.textAlign = "left";
    let g = fitLines(ctx, spine, w - 160, 1, 76, 48, v => hf(v)); ctx.font = hf(g.size);
    if (ctx.measureText(spine).width > w - 160) { g = fitLines(ctx, spine, w - 160, 2, 52, 28, v => hf(v)); ctx.font = hf(g.size); }
    const sl = g.size * 0.95, st0 = f1 + (116 - g.lines.length * sl) / 2;
    g.lines.forEach((l, i) => ctx.fillText(l, x + 112, st0 + g.size * 0.78 + i * sl, w - 150));
    // front: the tracklist of the year
    let ry = f2 + 90; const L = x + 40, kw = 250, R = x + w - 40;
    const row = (lab, v) => {
      if (!v) return; ctx.fillStyle = C.ink; ctx.font = pf(26); spaced(ctx, lab, L, ry - 4, 3);
      ctx.fillStyle = PEN; ctx.font = hf(46, 600); const ny = K.text(ctx, v, L + kw, ry, R - L - kw, 50, 3); ry = Math.max(ny, ry + 50) + 30;
      ctx.fillStyle = "rgba(0,0,0,0.14)"; ctx.fillRect(L, ry - 38, R - L, 2);
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("RATING", topR && topR.n ? topR.name : "");
    row("FANDOMS", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("SHIPS", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("CHARACTERS", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("TAGS", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.fillStyle = C.ink; ctx.font = pf(26); spaced(ctx, typeLabel, L, Math.max(ry + 20, y + h - 130), 3);
    ctx.font = hf(66); ctx.fillText(st.type.name.replace(/^The /, ""), L, Math.max(ry + 20, y + h - 130) + 66, R - L);
    return C.violet;
  }
  function summary(ctx, st, o, k) {
    const who = o.user ? `${o.user}'s` : "My";
    return unfolded(ctx, st, o, k, st.year === "all" ? "A reading history on one tape" : `A ${st.year} on one tape`,
      [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]],
      `${who} ${st.year === "all" ? "AO3" : st.year} fanmix`, "READER TYPE");
  }
  function wsummary(ctx, st, o, k) {
    const who = o.user ? `${o.user}'s` : "My";
    return unfolded(ctx, st, o, k, st.year === "all" ? "A writing life on one tape" : `A ${st.year} of writing on one tape`,
      [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]],
      `${who} ${st.year === "all" ? "AO3" : st.year} demo tape`, "WRITER TYPE");
  }

  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => root.FW ? root.FW.shortFandom(f) : f).join(", ");
  function wtop(ctx, st, o, k) {
    const w = st.topHits, fl = fandomLine(w);
    ctx.fillStyle = C.paper; heading(ctx, "Your most-read work", 330, k);
    cassette(ctx, 540, 770, 880, -0.04, { shell: "#1f6f8b", band: C.ink, packL: 0.08, packR: 0.92, write: (c, sc, P) => {
      label(c, P, w.t);
      if (fl) { c.fillStyle = CREAM; let fs = P(3.6); c.font = sf(fs, 600); while (fs > 18 && c.measureText(fl).width > P(80)) { fs -= 1; c.font = sf(fs, 600); } c.fillText(fl, P(10), P(43.2), P(80)); }
    } });
    ctx.fillStyle = CREAM; ctx.font = pf(28); spaced(ctx, "MOST PLAYED", M, 1150, 6);
    const n = K.fmt(w.h); let fs = 250; ctx.font = pf(fs); while (fs > 110 && ctx.measureText(n).width > W - 2 * M) { fs -= 10; ctx.font = pf(fs); }
    ctx.fillText(n, M - 4, 1150 + 24 + fs * 0.74);
    let y = 1150 + 24 + fs * 0.74;
    ctx.font = hf(68); ctx.fillText(w.h === 1 ? "hit" : "hits", M, y + 78);
    ctx.font = hf(52); K.text(ctx, `${K.fmt(w.k)} kudos · ${K.plural(w.cm, "comment thread")} · ${K.plural(w.b, "bookmark")}`, M, y + 160, W - 2 * M, 56, 2);
    ctx.globalAlpha = 0.85; ctx.font = sf(28); K.text(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, M, 1660, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const bg = K.CARDS.wloved(ctx, st, o, k), w = st.loved;
    const fnt = F.STYLES.mixtape.font; ctx.font = fnt(60, 600, "serif", true);
    const tl = Math.min(3, K.lines(ctx, w.t, W - 2 * M - 100, 3).length), yb = 520 + 150 + tl * 72 + (fandomLine(w) ? 56 : 0) - 40;
    ctx.font = fnt(40, 400, "serif", true); const nl = Math.min(2, K.lines(ctx, `Across all the works on these cards, it was ${st.kph}.`, W - 2 * M, 2).length);
    spareTape(ctx, k, yb + 430 + (nl - 1) * 52 + 46, 1596, w.t, "A");
    // the original sets its footnote at 70% ink, too faint on coral: set it again at full strength
    ctx.fillStyle = C.ink; ctx.font = fnt(30, 400, "sans"); ctx.fillText("Works with fewer than 100 hits are left out.", M, 1640);
    return bg;
  }

  // ── cover ── the tape across the middle of the card, its J-card behind it with the year, the totals written below
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", yr = st.year === "all" ? "EVER" : String(st.year);
    ctx.save(); ctx.translate(540, 455); ctx.rotate(0.04);
    const jw = 880, jh = 560, jx = -jw / 2, jy = -jh / 2;
    jcard(ctx, jx, jy, jw, jh, C.sun, writer ? "DEMO TAPE" : "FANMIX");
    let ys = 300; ctx.font = pf(ys); while (ctx.measureText(yr).width > jw - 170 && ys > 140) { ys -= 10; ctx.font = pf(ys); }
    const yb = jy + 92 + ys * 0.72;
    slanted(ctx, jx + 72, yb, () => { ctx.fillStyle = C.hot; ctx.fillText(yr, 10, 8); ctx.fillStyle = C.ink; ctx.fillText(yr, 0, 0); });
    ctx.fillStyle = C.ink; ctx.font = hf(84); ctx.fillText(writer ? "on AO3, written." : "on AO3, wrapped.", jx + 72, yb + 96, jw - 140);
    ctx.restore();
    const who = o.user ? `${o.user}'s` : "Your", title = `${who} ${st.year === "all" ? "all-time" : st.year} ${writer ? "demo tape" : "fanmix"}`;
    cassette(ctx, 540, 1010, 1000, -0.055, { shell: "#cf3b2c", band: C.ink, packL: 0.78, packR: 0.22, write: (c, s, P) => label(c, P, title) });
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    ctx.fillStyle = CREAM; ctx.font = hf(58); K.text(ctx, line, M, 1440, W - 2 * M, 64, 3);
    pencil(ctx, 300, 1712, 700, -0.05, 34);
    return C.violet;
  }
  // a cassette label written in ballpoint: one line if it fits, else two, shrunk until the longest word fits
  function label(c, P, title) {
    const f = fitLines(c, title, P(80), 1, P(7.6), P(5.4), v => hf(v));
    const two = c.measureText(f.lines[0]).width > P(80) || f.lines.length > 1 || K.lines(c, title, P(80), 9).length > 1;
    const g = two ? fitLines(c, title, P(80), 2, P(7.2), P(3.2), v => hf(v)) : f;
    c.fillStyle = PEN; c.font = hf(g.size); const y0 = g.lines.length > 1 ? P(3.4) + g.size * 0.86 : P(11.6) + g.size * 0.3;
    g.lines.forEach((l, i) => c.fillText(l, P(10), y0 + i * g.size * 0.98, P(80)));
  }

  F.addStyle("mixtape", {
    label: "Mixtape",
    files: [["Caveat", "Caveat.ttf", { weight: "400 700" }], ["Big Shoulders Display", "big-shoulders-display-latin-800-normal.woff2", { weight: "800" }]],
    // ink and violet are denim (black and indigo); the light slots are J-card stock: cream, mustard, tomato, teal, sky
    c: { ink: "#171b24", violet: "#26406a", paper: "#f4eedf", sun: "#f5c542", coral: "#f2866c", mint: "#6ccfab", lilac: "#a9c7ee", hot: "#c4222f" },
    // a line the handwriting can't draw goes to the phone's font; Caveat runs small, so the stand-in is drawn smaller
    // lines with characters our faces lack go to the system font; Caveat and Big Shoulders run small for their size, so the stand-in is set smaller.
    // The canvas hands back its own spelling of the font ("bold", double quotes), so match only the size and the family.
    safe: (f, d) => { const m = /(\d+(?:\.\d+)?)px\s+["']?(Caveat|Big Shoulders)/.exec(f); return m ? d(f.replace(m[1] + "px", Math.round(parseFloat(m[1]) * (m[2] === "Caveat" ? 0.74 : 0.86)) + "px")) : null; },
    font(size, weight, role, italic) {
      if (role === "serif") return hf(size * 1.22);
      if (weight >= 800) return size >= 60 ? pf(size * 1.06) : sf(size, 800);
      if (weight >= 600) return hf(size * 1.18);
      return sf(size, 400);
    },
    heading,
    frame(ctx, k) {
      const r = K.rng("frame:" + k.id), dark = k.bg === C.ink || k.bg === C.violet;
      denim(ctx, dark ? k.bg : C.violet, r);
      if (!dark) jcard(ctx, 40, 176, 1000, 1598, k.bg, BAND[k.id] || "SIDE A");
      // progress: a row of level-meter lights
      const n = k.total, gap = 10, lw = (W - 120 - (n - 1) * gap) / n;
      for (let i = 0; i < n; i++) {
        const x = 60 + i * (lw + gap), on = i <= k.idx, cur = i === k.idx;
        ctx.save(); if (on) { ctx.shadowColor = cur ? RED : LED; ctx.shadowBlur = 12; }
        ctx.fillStyle = on ? (cur ? RED : LED) : "rgba(255,255,255,0.17)"; ctx.beginPath(); ctx.roundRect(x, 44, lw, 14, 4); ctx.fill(); ctx.restore();
      }
      // the headline, after a play mark
      ctx.fillStyle = CREAM; ctx.beginPath(); ctx.moveTo(62, 98); ctx.lineTo(90, 114); ctx.lineTo(62, 130); ctx.closePath(); ctx.fill();
      // one line while it fits at 34px or more, otherwise two smaller lines; never cut short
      let f = fitLines(ctx, k.head, W - 168, 1, 54, 34, s => hf(s)); ctx.font = hf(f.size);
      if (ctx.measureText(k.head).width > W - 168) f = fitLines(ctx, k.head, W - 168, 2, 40, 22, s => hf(s));
      ctx.font = hf(f.size); f.lines.forEach((l, i) => ctx.fillText(l, 108, (f.lines.length > 1 ? 108 : 128) + i * f.size * 1.02, W - 168));
      // footer
      miniTape(ctx, 62, 1824, 62, CREAM);
      ctx.fillStyle = CREAM;
      if (!k.opts.clean) { ctx.font = sf(34, 600); ctx.fillText("ficwrapped.yansquared.com", 146, 1862); }
      else { ctx.globalAlpha = 0.75; ctx.font = hf(42); ctx.fillText("FicWrapped", 146, 1862); ctx.globalAlpha = 1; }
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, r, shadow) {
      ctx.save(); if (shadow) { ctx.shadowColor = "rgba(0,0,0,0.38)"; ctx.shadowBlur = 22; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 10; }
      ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.clip();
      ctx.fillStyle = C.ink; ctx.fillRect(x, y, w, 14); ctx.fillStyle = C.hot; ctx.fillRect(x, y + 14, w, 5);
      ctx.restore();
    },
    rank,
    cards: { cover, ratings, months, numbers, wwords, reread, type, tags, summary, wsummary, wtop, wloved }
  });
  F.STYLES.mixtape.cards.wcover = cover;
})();
