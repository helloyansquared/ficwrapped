/* Airmail: every card is a piece of international post. A red-and-blue airmail border runs round the edge of every card,
   postage stamps with perforated edges carry the real counts as their denominations, round postmarks with wavy
   cancellation lines carry the year and the busiest month, and a "BY AIR MAIL" label sits by the return address.
   The totals are a customs declaration, the months a sheet of twelve stamps, the ratings five stamps, ranked lists a
   column of stamps, the reader type a handwritten letter, the summary the back of a postcard.
   Generic pastiche of post: no real postal service's name, emblem, form or stamp design. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const DISP = "'Abril Fatface', Literata, Georgia, serif", BODY = "Literata, Georgia, serif",
    SANS = "'Bricolage Grotesque', system-ui, sans-serif", TYPED = "'IBM Plex Mono', 'Bricolage Grotesque', monospace",
    HAND = "Sacramento, Literata, cursive";
  const RED = "#d3313a", BLUE = "#1b4697", WHITE = "#fdfbf6", SHEET = "#fffdf8", NAVY = "#16224a", PEN = "#1d3c8c", POST = "#26263a";
  const INKS = ["#b8292f", "#1f4a9e", "#2b7350", "#6b3f93", "#a6551f"];
  const B = 46; // the airmail border's width
  const dark = col => col === C.ink || col === C.violet;
  const yearWord = st => st.year === "all" ? "ALL-TIME" : String(st.year);

  // ── lettering ──
  function spacedW(ctx, str, gap) { const cs = [...str]; return cs.reduce((a, ch) => a + ctx.measureText(ch).width, 0) + gap * Math.max(0, cs.length - 1); }
  // letter-spaced text, one character at a time (ctx.letterSpacing isn't on every phone)
  function spaced(ctx, str, x, y, gap, align) {
    const cs = [...str], ws = cs.map(ch => ctx.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, cs.length - 1);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x; const al = ctx.textAlign; ctx.textAlign = "left";
    cs.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + gap; }); ctx.textAlign = al; return total;
  }
  // the largest size (from size down to min) at which str fits maxW; f(size) gives the font
  function fitTo(ctx, str, maxW, size, min, f) { let s = size; ctx.font = f(s); while (ctx.measureText(str).width > maxW && s > min) { s -= 2; ctx.font = f(s); } return s; }
  const disp = s => `${s}px ${DISP}`;
  // a number in the display face; "≈ " and "< " aren't in it, so the sign is set in the body face in front
  function bigNum(ctx, s, x, y, size, maxW, align) {
    const sign = /^[≈<] /.test(s) ? s.slice(0, 2) : "", num = sign ? s.slice(2) : s;
    let sz = size; ctx.font = disp(sz);
    const width = () => { ctx.font = `400 ${Math.round(sz * 0.6)}px ${BODY}`; const a = sign ? ctx.measureText(sign).width : 0; ctx.font = disp(sz); return a + ctx.measureText(num).width; };
    while (width() > maxW && sz > 24) sz -= 2;
    const tw = width(); let x0 = align === "right" ? x - tw : align === "center" ? x - tw / 2 : x;
    const al = ctx.textAlign; ctx.textAlign = "left";
    if (sign) { ctx.font = `400 ${Math.round(sz * 0.6)}px ${BODY}`; ctx.fillText(sign, x0, y); x0 += ctx.measureText(sign).width; }
    ctx.font = disp(sz); ctx.fillText(num, x0, y); ctx.textAlign = al;
    return sz;
  }

  // ── the airmail border: red and blue slanted bars on a pale band round the edge of a rectangle ──
  function stripes(ctx, x, y, w, h, b, base, o) {
    o = o || {}; const bar = o.bar || 40, gap = o.gap || 26, step = bar + gap;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.rect(x + b, y + b, w - 2 * b, h - 2 * b); ctx.clip("evenodd");
    ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
    [RED, BLUE].forEach((col, c) => {
      ctx.fillStyle = col; ctx.beginPath();
      for (let t = x - h - step * 2 + c * step + (o.phase || 0); t < x + w + step; t += 2 * step) { ctx.moveTo(t, y + h); ctx.lineTo(t + h, y); ctx.lineTo(t + h + bar, y); ctx.lineTo(t + bar, y + h); ctx.closePath(); }
      ctx.fill();
    });
    ctx.restore();
  }
  // a bar in the same stripes, as long as a count
  function ribbon(ctx, x, y, w, h) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = WHITE; ctx.fillRect(x, y, w, h);
    const bar = 15, gap = 9, step = bar + gap;
    [RED, BLUE].forEach((col, c) => { ctx.fillStyle = col; ctx.beginPath(); for (let t = x - h - 2 * step + c * step; t < x + w + step; t += 2 * step) { ctx.moveTo(t, y + h); ctx.lineTo(t + h, y); ctx.lineTo(t + h + bar, y); ctx.lineTo(t + bar, y + h); ctx.closePath(); } ctx.fill(); });
    ctx.restore();
    ctx.strokeStyle = NAVY; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, w, h);
  }

  // ── stamps ──
  // a stamp's outline: a rectangle with round perforation holes bitten out of every edge (one path, filled once)
  function perf(ctx, x, y, w, h, r) {
    const step = r * 2.8, nx = Math.max(2, Math.round(w / step)), ny = Math.max(2, Math.round(h / step)), sx = w / nx, sy = h / ny;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let i = 0; i < nx; i++) { const cx = x + sx * (i + 0.5); ctx.lineTo(cx - r, y); ctx.arc(cx, y, r, Math.PI, 0, true); }
    ctx.lineTo(x + w, y);
    for (let i = 0; i < ny; i++) { const cy = y + sy * (i + 0.5); ctx.lineTo(x + w, cy - r); ctx.arc(x + w, cy, r, -Math.PI / 2, Math.PI / 2, true); }
    ctx.lineTo(x + w, y + h);
    for (let i = nx - 1; i >= 0; i--) { const cx = x + sx * (i + 0.5); ctx.lineTo(cx + r, y + h); ctx.arc(cx, y + h, r, 0, Math.PI, true); }
    ctx.lineTo(x, y + h);
    for (let i = ny - 1; i >= 0; i--) { const cy = y + sy * (i + 0.5); ctx.lineTo(x, cy + r); ctx.arc(x, cy, r, Math.PI / 2, -Math.PI / 2, true); }
    ctx.closePath();
  }
  // fine engraved lines across a printed panel
  function engrave(ctx, x, y, w, h, col) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath(); for (let yy = y + 4; yy < y + h; yy += 6) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); } ctx.stroke(); ctx.restore(); }
  // a postage stamp centred on cx, cy: white perforated paper, a printed panel in ink with a fine frame line inside it.
  // draw(x, y, w, h) prints the design inside the panel (in the stamp's own rotated coordinates).
  function stamp(ctx, cx, cy, w, h, rot, ink, draw, o) {
    o = o || {};
    const pr = o.perf || Math.max(4.5, Math.min(w, h) * 0.034), m = o.margin == null ? Math.max(9, Math.min(w, h) * 0.075) : o.margin;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0);
    const x = -w / 2, y = -h / 2;
    ctx.save(); ctx.shadowColor = o.shadow || "rgba(12,16,40,0.38)"; ctx.shadowBlur = o.blur == null ? 16 : o.blur; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 6;
    perf(ctx, x, y, w, h, pr); ctx.fillStyle = o.paper || SHEET; ctx.fill(); ctx.restore();
    if (ink) {
      ctx.fillStyle = ink; ctx.fillRect(x + m, y + m, w - 2 * m, h - 2 * m);
      engrave(ctx, x + m, y + m, w - 2 * m, h - 2 * m, o.lines || "rgba(255,255,255,0.08)");
      const ins = Math.max(5, m * 0.45); ctx.strokeStyle = o.rule || "rgba(255,255,255,0.85)"; ctx.lineWidth = Math.max(1.5, Math.min(w, h) * 0.008);
      ctx.strokeRect(x + m + ins, y + m + ins, w - 2 * m - 2 * ins, h - 2 * m - 2 * ins);
    }
    if (draw) draw(x + m, y + m, w - 2 * m, h - 2 * m);
    ctx.restore();
  }

  // ── postmarks: two rings, words round them, the date in the middle, wavy cancellation lines ──
  function arcText(ctx, str, rr, mid, top, gap) {
    const cs = [...str], ws = cs.map(ch => ctx.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + gap * (cs.length - 1);
    let a = mid + (top ? -1 : 1) * total / rr / 2;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    cs.forEach((ch, i) => {
      a += (top ? 1 : -1) * ws[i] / 2 / rr;
      ctx.save(); ctx.translate(Math.cos(a) * rr, Math.sin(a) * rr); ctx.rotate(top ? a + Math.PI / 2 : a - Math.PI / 2); ctx.fillText(ch, 0, 0); ctx.restore();
      a += (top ? 1 : -1) * (ws[i] / 2 + gap) / rr;
    });
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  }
  function postmark(ctx, cx, cy, r, o) {
    const rnd = K.rng("pm:" + (o.seed || "") + r);
    const dash = () => { const a = []; for (let i = 0; i < 8; i++) a.push(24 + rnd() * 80, 2 + rnd() * 5); return a; };
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.rot || 0);
    ctx.globalAlpha = o.alpha == null ? 0.78 : o.alpha; if (o.blend) ctx.globalCompositeOperation = o.blend;
    ctx.strokeStyle = ctx.fillStyle = o.col; ctx.lineCap = "round";
    ctx.setLineDash(dash()); ctx.lineWidth = Math.max(3, r * 0.05);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = Math.max(2, r * 0.03); ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    const fs = o.fs || Math.max(11, Math.round(r * 0.19)); ctx.font = `800 ${fs}px ${SANS}`;
    if (o.top) arcText(ctx, o.top, r * 0.81, -Math.PI / 2, true, fs * 0.16);
    if (o.bottom) arcText(ctx, o.bottom, r * 0.81, Math.PI / 2, false, fs * 0.16);
    const mid = o.mid || [];
    if (mid.length) {
      const ms = Math.round(r * (mid.length > 1 ? 0.25 : 0.3)); ctx.font = `800 ${ms}px ${SANS}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const lh = ms * 1.08, y0 = -(mid.length - 1) * lh / 2;
      mid.forEach((t, i) => ctx.fillText(t, 0, y0 + i * lh + ms * 0.04, r * 1.12));
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    }
    if (o.waves) {
      const dir = o.dir || 1, n = o.waves, gapY = o.wgap || r * 0.26, amp = o.amp || r * 0.085, lam = o.lam || r * 0.95, x0 = o.wx0 == null ? r * 1.06 : o.wx0, len = o.wlen || r * 3;
      ctx.lineWidth = Math.max(3, r * 0.055);
      for (let i = 0; i < n; i++) {
        const yy = (i - (n - 1) / 2) * gapY; ctx.setLineDash(dash()); ctx.beginPath();
        for (let t = 0; t <= len; t += 6) { const px = dir * (x0 + t), py = yy + Math.sin((t / lam + i * 0.12) * Math.PI * 2) * amp; t ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // ── little drawings ──
  const PLANE = typeof Path2D !== "undefined" ? new Path2D("M12 0C12 -1 11 -1.7 9.5 -1.7L3.2 -1.7L-2.6 -10L-5.4 -10L-2 -1.7L-7.4 -1.7L-9.6 -4.8L-11.6 -4.8L-10.3 0L-11.6 4.8L-9.6 4.8L-7.4 1.7L-2 1.7L-5.4 10L-2.6 10L3.2 1.7L9.5 1.7C11 1.7 12 1 12 0Z") : null;
  function plane(ctx, x, y, s, rot, col) { if (!PLANE) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 24, s / 24); ctx.fillStyle = col; ctx.fill(PLANE); ctx.restore(); }
  function paperPlane(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100); ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(50, -38); ctx.lineTo(-50, 2); ctx.lineTo(-12, 13); ctx.closePath(); ctx.fill();
    ctx.globalAlpha *= 0.7; ctx.beginPath(); ctx.moveTo(50, -38); ctx.lineTo(-12, 13); ctx.lineTo(-2, 40); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // the little picture on each card's corner stamp, drawn in col on the stamp's ink
  function icon(ctx, name, x, y, s, col, ink) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineCap = ctx.lineJoin = "round";
    const P = d => ctx.fill(new Path2D(d));
    switch (name) {
      case "heart": P(K.SHAPES.heart.d); break;
      case "star": P(K.SHAPES.star.d); break;
      case "book": P("M-11 -7.5C-7 -9.5 -3 -9 0 -6.5C3 -9 7 -9.5 11 -7.5L11 8.5C7 6.5 3 7 0 9.5C-3 7 -7 6.5 -11 8.5Z"); ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 9); ctx.stroke(); break;
      case "flame": P("M0 -12C2.5 -7 8.5 -4 8.5 3C8.5 8.2 4.6 11.5 0 11.5C-4.6 11.5 -8.5 8.2 -8.5 3C-8.5 -1 -5.6 -3.2 -4.3 -6.5C-3.2 -3.4 -2 -2.2 -0.2 -1.2C1.2 -4.6 0.6 -8.4 0 -12Z"); break;
      case "person": ctx.beginPath(); ctx.arc(0, -6, 5, 0, Math.PI * 2); ctx.fill(); P("M-10 11C-10 3 -5.5 0.5 0 0.5C5.5 0.5 10 3 10 11Z"); break;
      case "globe": ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 10.5, 0, 0, Math.PI * 2); ctx.moveTo(-10.5, 0); ctx.lineTo(10.5, 0); ctx.moveTo(-9, -5); ctx.lineTo(9, -5); ctx.moveTo(-9, 5); ctx.lineTo(9, 5); ctx.stroke(); break;
      case "sun": ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 11.5, Math.sin(a) * 11.5); } ctx.stroke(); break;
      case "nib": P("M0 -12L7.5 -1L4 11L-4 11L-7.5 -1Z"); ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, -10); ctx.stroke(); ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(0, 1, 1.8, 0, Math.PI * 2); ctx.fill(); break;
      case "tag": P("M-11 -6.5L4.5 -6.5L11 0L4.5 6.5L-11 6.5Z"); ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(5, 0, 2, 0, Math.PI * 2); ctx.fill(); break;
      case "hourglass": P("M-7 -11L7 -11L7 -9C7 -4 2 -2 2 0C2 2 7 4 7 9L7 11L-7 11L-7 9C-7 4 -2 2 -2 0C-2 -2 -7 -4 -7 -9Z"); break;
      case "loop": ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, 8.5, -0.3, Math.PI * 1.55); ctx.stroke(); P("M8.4 -7.2L11.6 1L3.5 -1.6Z"); break;
      case "envelope": ctx.fillRect(-11, -7.5, 22, 15); ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-11, -7.5); ctx.lineTo(0, 1.5); ctx.lineTo(11, -7.5); ctx.stroke(); break;
      default: P(K.SHAPES.star.d);
    }
    ctx.restore();
  }
  const ICON = { numbers: "book", wwords: "nib", fandoms: "globe", wfandoms: "globe", ships: "heart", wships: "heart", wloved: "heart", characters: "person", wchars: "person",
    tags: "tag", ratings: "flame", reread: "loop", longhaul: "hourglass", months: "sun", type: "nib", summary: "star", wsummary: "star", wtop: "star", wreach: "envelope" };

  // the "BY AIR MAIL" label: a die-cut white edge, a blue face, a white rule, a little plane
  function etiquette(ctx, cx, cy, w, h, rot, text) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0);
    ctx.save(); ctx.shadowColor = "rgba(10,14,40,0.35)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.fillStyle = WHITE; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.14); ctx.fill(); ctx.restore();
    const e = Math.max(3, h * 0.06);
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.roundRect(-w / 2 + e, -h / 2 + e, w - 2 * e, h - 2 * e, h * 0.1); ctx.fill();
    ctx.strokeStyle = WHITE; ctx.lineWidth = Math.max(1.5, h * 0.03); ctx.beginPath(); ctx.roundRect(-w / 2 + e * 2.4, -h / 2 + e * 2.4, w - e * 4.8, h - e * 4.8, h * 0.07); ctx.stroke();
    const t = text || "BY AIR MAIL"; let fs = Math.round(h * 0.36), gap = fs * 0.14; ctx.font = `800 ${fs}px ${SANS}`;
    const room = w - e * 10;
    while (spacedW(ctx, t, gap) + fs * 1.75 > room && fs > 10) { fs -= 1; gap = fs * 0.14; ctx.font = `800 ${fs}px ${SANS}`; }
    const pw = fs * 1.35, tw = spacedW(ctx, t, gap), total = pw + fs * 0.4 + tw; let x = -total / 2;
    plane(ctx, x + pw / 2, 0, pw, -0.32, WHITE); x += pw + fs * 0.4;
    ctx.fillStyle = WHITE; spaced(ctx, t, x, fs * 0.36, gap);
    ctx.restore();
  }

  // ── chrome ──
  // the flight path along the top: dashes for the cards flown, dots for the rest, the plane on this card
  function flight(ctx, k, col, x1) {
    const n = Math.max(2, k.total || 2), idx = Math.min(n - 1, Math.max(0, k.idx)), x0 = M, y0 = 112, yc = 56, xm = (x0 + x1) / 2;
    const pt = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xm + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * yc + t * t * y0];
    const ti = idx / (n - 1), ang = Math.atan2(2 * (yc - y0) * (1 - 2 * ti), x1 - x0);
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineCap = "round";
    const seg = (a, b) => { ctx.beginPath(); for (let s = 0; s <= 40; s++) { const [px, py] = pt(a + (b - a) * s / 40); s ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); };
    ctx.lineWidth = 4; ctx.setLineDash([14, 11]); if (ti > 0) seg(0, ti);
    ctx.globalAlpha = 0.45; ctx.setLineDash([1, 12]); if (ti < 1) seg(ti, 1); ctx.setLineDash([]);
    for (let i = 0; i < n; i++) { if (i === idx) continue; const [px, py] = pt(i / (n - 1)); ctx.globalAlpha = i < idx ? 1 : 0.45; ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1; const [px, py] = pt(ti); plane(ctx, px, py, 48, ang, col);
    ctx.restore();
  }
  // the headline, like a return address: one line if it fits, else two; a 40-character username shrinks rather than being cut
  function headline(ctx, str, x, y, maxW, col) {
    ctx.save(); ctx.fillStyle = col; const f = s => { ctx.font = `italic 400 ${s}px ${BODY}`; };
    let s = 34; f(s); while (ctx.measureText(str).width > maxW && s > 27) { s -= 1; f(s); }
    if (ctx.measureText(str).width <= maxW) { ctx.fillText(str, x, y); ctx.restore(); return; }
    s = 31; f(s); const wide = () => str.split(" ").some(w => ctx.measureText(w).width > maxW);
    while ((K.lines(ctx, str, maxW, 9).length > 2 || wide()) && s > 16) { s -= 1; f(s); }
    const ls = K.lines(ctx, str, maxW, 2), lh = Math.round(s * 1.22);
    ls.forEach((l, i) => ctx.fillText(l, x, y - lh / 2 + i * lh + 4));
    ctx.restore();
  }
  // each card's corner: a small stamp with its own picture, postmarked with the year
  function corner(ctx, k, d) {
    const ink = INKS[([...k.id].reduce((a, ch) => a + ch.charCodeAt(0), 0)) % INKS.length];
    stamp(ctx, 930, 158, 118, 144, 0.06, ink, (x, y, w, h) => {
      icon(ctx, ICON[k.id] || "star", x + w / 2, y + h * 0.43, w * 0.5, WHITE, ink);
      ctx.fillStyle = WHITE; ctx.font = `800 14px ${SANS}`; spaced(ctx, "AIR MAIL", x + w / 2, y + h - 13, 2, "center");
    }, { perf: 5.2, margin: 9, blur: 10 });
    postmark(ctx, 836, 146, 64, { col: d ? "#f1ece0" : POST, alpha: d ? 0.72 : 0.75, top: "FICWRAPPED", bottom: "AIR MAIL", mid: [yearWord(k.st)], waves: 4, wlen: 118, rot: -0.1, seed: k.id, blend: d ? null : "multiply" });
  }
  function footer(ctx, k) {
    ctx.save(); ctx.fillStyle = k.fg;
    if (!k.opts.clean) {
      ctx.globalAlpha = 0.8; ctx.font = `800 18px ${SANS}`; spaced(ctx, "IF UNDELIVERED, RETURN TO", M, 1790, 3.5); ctx.globalAlpha = 1;
      // 800, not 700: the site serves Bricolage 500-700 from the lighter 600 file (see the @font-face rules in build.py)
      ctx.font = `800 40px ${SANS}`; ctx.fillText("ficwrapped.yansquared.com", M, 1838, 600);
    } else { ctx.globalAlpha = 0.65; ctx.font = `800 30px ${SANS}`; ctx.fillText("FicWrapped", M, 1834); }
    ctx.restore();
    etiquette(ctx, 856, 1806, 264, 66, -0.035);
  }

  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M; let s = 92; ctx.font = disp(s);
    // one line when it fits at a good size (fandoms puts its subtitle right under a one-line title)
    while (ctx.measureText(str).width > maxW && s > (one ? 44 : 84)) { s -= 2; ctx.font = disp(s); }
    const ws = String(str).split(/\s+/);
    if (one || ws.length < 2 || ctx.measureText(str).width <= maxW) { ctx.fillText(str, M, y, maxW); return y + 100; }
    // two balanced lines, so no word sits alone on the second one
    const split = () => { let b = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(" "), c = ws.slice(i).join(" "), m = Math.max(ctx.measureText(a).width, ctx.measureText(c).width); if (!b || m < b.m) b = { a, c, m }; } return b; };
    s = 92; ctx.font = disp(s); let b = split();
    while (b.m > maxW && s > 44) { s -= 2; ctx.font = disp(s); b = split(); }
    ctx.fillText(b.a, M, y, maxW); ctx.fillText(b.c, M, y + 100, maxW);
    return y + 200;
  }

  // ── cards ──
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", yr = st.year === "all" ? "EVER" : String(st.year);
    // the big stamp: the year is its picture, the count its denomination
    const sw = 660, sh = 760, scx = 556, scy = 736;
    stamp(ctx, scx, scy, sw, sh, 0.032, INKS[0], (x, y, w, h) => {
      ctx.fillStyle = WHITE; ctx.font = `800 28px ${SANS}`; spaced(ctx, writer ? "WRITER'S EDITION" : "FICWRAPPED POST", x + w / 2, y + 70, 7, "center");
      const s = fitTo(ctx, yr, w - 90, 248, 120, disp); ctx.textAlign = "center"; ctx.fillText(yr, x + w / 2, y + h * 0.5); ctx.textAlign = "left";
      // a paper plane looping up out of the corner
      ctx.save(); ctx.strokeStyle = WHITE; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.setLineDash([16, 13]); ctx.beginPath();
      ctx.moveTo(x + 40, y + h - 70); ctx.bezierCurveTo(x + 200, y + h - 40, x + 260, y + h - 210, x + 190, y + h - 200); ctx.bezierCurveTo(x + 120, y + h - 190, x + 200, y + h - 110, x + w * 0.62, y + h * 0.66 + 20); ctx.stroke(); ctx.restore();
      paperPlane(ctx, x + w * 0.7, y + h * 0.63, 120, WHITE);
      // denomination, bottom right
      ctx.fillStyle = WHITE; const n = K.fmt(st.works); bigNum(ctx, n, x + w - 36, y + h - 64, 92, w * 0.42, "right");
      ctx.font = `800 24px ${SANS}`; spaced(ctx, writer ? (st.works === 1 ? "WORK" : "WORKS") : (st.works === 1 ? "FIC" : "FICS"), x + w - 38, y + h - 26, 5, "right");
    }, { perf: 12, margin: 34, blur: 30 });
    // postmarked across the lower left corner
    // the busiest month (readers, one year) and the year; writers' stats have no months
    const pmMid = !writer && st.year !== "all" && st.months && st.months[st.busiest] ? [K.MONTHS[st.busiest].toUpperCase(), yr] : [yearWord(st)];
    postmark(ctx, 236, 1132, 112, { col: POST, alpha: 0.8, top: "THE ARCHIVE", bottom: "FICWRAPPED", mid: pmMid, waves: 5, wlen: 430, rot: -0.06, seed: "cover", blend: "multiply" });
    // the address, typed
    ctx.fillStyle = RED; ctx.font = `800 26px ${SANS}`; spaced(ctx, "TO", M, 1300, 6);
    const who = o.user || "you"; ctx.fillStyle = C.ink;
    fitTo(ctx, who, W - 2 * M, 66, 26, z => `400 ${z}px ${TYPED}`); ctx.fillText(who, M, 1378, W - 2 * M);
    ctx.save(); ctx.strokeStyle = "rgba(22,34,74,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M, 1404); ctx.lineTo(W - M, 1404); ctx.moveTo(M, 1524); ctx.lineTo(W - M, 1524); ctx.stroke(); ctx.restore();
    ctx.font = disp(88); ctx.fillText(writer ? "on AO3, written." : "on AO3, wrapped.", M, 1502, W - 2 * M);
    ctx.font = `italic 400 40px ${BODY}`;
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    K.text(ctx, line, M, 1590, W - 2 * M, 52, 3);
    return C.paper;
  }

  // the totals: a customs declaration on the envelope
  function customs(ctx, st, lead, big, after, rows, note, sign) {
    ctx.fillStyle = C.paper; ctx.font = `italic 400 54px ${BODY}`; ctx.fillText(lead, M, 380);
    fitTo(ctx, big, W - 2 * M, 290, 110, disp); ctx.fillText(big, M - 6, 640);
    ctx.font = `italic 400 54px ${BODY}`; ctx.fillText(after, M, 730);
    const fx = 74, fy = 800, fw = W - 148, fh = 800;
    ctx.save(); ctx.translate(W / 2, fy + fh / 2); ctx.rotate(-0.012); ctx.translate(-W / 2, -(fy + fh / 2));
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = SHEET; ctx.fillRect(fx, fy, fw, fh); ctx.restore();
    ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.strokeRect(fx + 18, fy + 18, fw - 36, fh - 36);
    const L = fx + 44, R = fx + fw - 44, line = (y, lw) => { ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.moveTo(fx + 18, y); ctx.lineTo(fx + fw - 18, y); ctx.stroke(); };
    ctx.fillStyle = NAVY; ctx.font = `800 36px ${SANS}`; spaced(ctx, "CUSTOMS DECLARATION", L, fy + 84, 5);
    line(fy + 112, 3);
    // what's inside, ticked by hand
    const boxes = [["Gift", 1], ["Documents", 0], ["Fan fiction", 1]]; let bx = L;
    ctx.font = `600 30px ${BODY}`;
    boxes.forEach(([t, on]) => {
      ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.strokeRect(bx, fy + 142, 32, 32);
      if (on) { ctx.save(); ctx.strokeStyle = PEN; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(bx + 4, fy + 146); ctx.lineTo(bx + 30, fy + 176); ctx.moveTo(bx + 30, fy + 144); ctx.lineTo(bx + 3, fy + 174); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = NAVY; ctx.fillText(t, bx + 46, fy + 170); bx += 46 + ctx.measureText(t).width + 50;
    });
    ctx.strokeStyle = NAVY; line(fy + 204, 2);
    const split = R - 330;
    ctx.font = `800 19px ${SANS}`; spaced(ctx, "DESCRIPTION OF CONTENTS", L, fy + 238, 3); spaced(ctx, "QUANTITY", R, fy + 238, 3, "right");
    line(fy + 256, 2);
    const top = fy + 256, rh = 104;
    rows.forEach(([a, b], i) => {
      const y = top + i * rh;
      ctx.fillStyle = NAVY; ctx.font = `400 40px ${BODY}`; ctx.fillText(b.charAt(0).toUpperCase() + b.slice(1), L, y + 66, split - L - 24);
      ctx.fillStyle = C.ink; bigNum(ctx, a, R, y + 78, 68, R - split - 30, "right");
      ctx.strokeStyle = NAVY; line(y + rh, 1.5);
    });
    ctx.strokeStyle = NAVY; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(split, fy + 204); ctx.lineTo(split, top + rows.length * rh); ctx.stroke();
    // signed
    const sy = top + rows.length * rh + 78;
    ctx.fillStyle = NAVY; ctx.font = `800 19px ${SANS}`; spaced(ctx, "SIGNATURE", L, sy, 3);
    ctx.fillStyle = PEN; ctx.font = `64px ${HAND}`; ctx.fillText(sign, L + 190, sy + 8, R - L - 190);
    ctx.restore();
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.78; ctx.font = `400 28px ${BODY}`; K.text(ctx, note, M, 1660, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.ink;
  }
  function numbers(ctx, st, o) {
    const rows = [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]];
    return customs(ctx, st, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."), "FicWrapped");
  }
  function wwords(ctx, st, o) {
    const rows = [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
      [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]];
    return customs(ctx, st, "You wrote", K.fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`, "FicWrapped");
  }

  // ratings: five stamps, one per rating, its count the denomination
  function ratings(ctx, st, o, k) {
    const base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(r => r.n));
    ctx.fillStyle = C.paper; heading(ctx, "How spicy was your year?", 330, k);
    const SLOT = [[296, 676, -0.04], [784, 694, 0.035], [540, 1000, -0.015], [296, 1318, 0.03], [784, 1330, -0.04]];
    const FLAMES = { "General Audiences": 0, "Teen And Up Audiences": 1, "Mature": 2, "Explicit": 3, "Not Rated": 0 };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    st.ratings.slice(0, 5).forEach((r, i) => {
      const [cx, cy, rot] = SLOT[i], pct = base ? Math.round(r.n / base * 100) : 0, col = K.RCOL[r.name] || C.NR;
      stamp(ctx, cx, cy, 408, 292, rot, col, (x, y, w, h) => {
        ctx.fillStyle = NAVY; ctx.font = `800 24px ${SANS}`; const nw = spaced(ctx, (K.RSHORT[r.name] || r.name).toUpperCase(), x + 26, y + 46, 3);
        for (let f = 0; f < FLAMES[r.name]; f++) icon(ctx, "flame", x + 26 + nw + 26 + f * 28, y + 37, 25, NAVY, col);
        const size = Math.round(88 + 60 * Math.sqrt(r.n / max));
        bigNum(ctx, K.fmt(r.n), x + 24, y + h - 34, size, w * 0.56, "left");
        ctx.textAlign = "right"; ctx.font = disp(56); ctx.fillText(`${pct}%`, x + w - 24, y + h - 72, w * 0.4);
        ctx.font = `800 19px ${SANS}`; spaced(ctx, r.n === 1 ? (st.kind === "writer" ? "OF WORKS" : "OF FICS") : (st.kind === "writer" ? "OF WORKS" : "OF FICS"), x + w - 24, y + h - 34, 2.5, "right"); ctx.textAlign = "left";
      }, { perf: 8, margin: 18, lines: "rgba(22,34,74,0.07)", rule: "rgba(22,34,74,0.55)" });
      if (topR && topR.n && r === topR) postmark(ctx, cx + 132, cy - 44, 52, { fs: 14, col: POST, alpha: 0.85, top: "TOP RATING", bottom: "FICWRAPPED", mid: [yearWord(st)], rot: 0.2, seed: "rt", blend: "multiply" });
    });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) { ctx.fillStyle = C.paper; ctx.font = `800 22px ${SANS}`; spaced(ctx, "CATEGORIES", M, 1556, 5); ctx.font = `600 42px ${BODY}`; K.text(ctx, cats, M, 1616, W - 2 * M, 54, 2); }
    return C.ink;
  }

  // the year: a sheet of twelve stamps, perforated between, each month's count its denomination; the biggest is postmarked
  const SEASON = [1, 1, 2, 2, 2, 0, 0, 0, 4, 4, 4, 1].map(i => INKS[i]);
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0, max = Math.max(1, ...ms);
    ctx.fillStyle = C.ink; heading(ctx, "Your reading year", 330, k, true);
    ctx.font = `italic 400 42px ${BODY}`; K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`, M, 426, W - 2 * M, 54, 2);
    const sx = 66, sy = 520, sw = W - 132, sh = 1080, yr = yearWord(st);
    ctx.save(); ctx.translate(W / 2, sy + sh / 2); ctx.rotate(-0.008); ctx.translate(-W / 2, -(sy + sh / 2));
    ctx.save(); ctx.shadowColor = "rgba(12,16,40,0.32)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; ctx.fillStyle = SHEET; ctx.fillRect(sx, sy, sw, sh); ctx.restore();
    // the selvage
    ctx.fillStyle = NAVY; ctx.font = `800 19px ${SANS}`; spaced(ctx, `FICWRAPPED POST  ·  ${yr} ISSUE`, sx + 34, sy + 38, 4);
    ctx.globalAlpha = 0.7; spaced(ctx, "TEAR ALONG THE PERFORATIONS", sx + sw - 34, sy + sh - 16, 3, "right"); ctx.globalAlpha = 1;
    const gx = sx + 22, gy = sy + 56, gw = sw - 44, gh = sh - 56 - 40, cw = gw / 3, ch = gh / 4;
    // perforation holes along every line between the stamps and round the block
    ctx.fillStyle = "rgba(22,34,74,0.3)"; ctx.beginPath();
    const hole = (x, y) => { ctx.moveTo(x + 5, y); ctx.arc(x, y, 5, 0, Math.PI * 2); };
    for (let r = 0; r <= 4; r++) { const y = gy + r * ch; for (let x = gx + 7; x < gx + gw; x += 16) hole(x, y); }
    for (let c = 0; c <= 3; c++) { const x = gx + c * cw; for (let y = gy + 7; y < gy + gh; y += 16) hole(x, y); }
    ctx.fill();
    ms.forEach((n, i) => {
      const x = gx + (i % 3) * cw, y = gy + Math.floor(i / 3) * ch, pad = 17, px = x + pad, py = y + pad, pw = cw - 2 * pad, ph = ch - 2 * pad, ink = SEASON[i];
      if (n) {
        ctx.fillStyle = ink; ctx.fillRect(px, py, pw, ph); engrave(ctx, px, py, pw, ph, "rgba(255,255,255,0.08)");
        ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2; ctx.strokeRect(px + 7, py + 7, pw - 14, ph - 14);
        ctx.fillStyle = WHITE;
      } else {
        ctx.save(); ctx.strokeStyle = "rgba(22,34,74,0.45)"; ctx.lineWidth = 2.5; ctx.setLineDash([10, 8]); ctx.strokeRect(px + 4, py + 4, pw - 8, ph - 8); ctx.restore();
        ctx.fillStyle = "rgba(22,34,74,0.74)";
      }
      ctx.font = `800 25px ${SANS}`; spaced(ctx, K.MONTHS_LONG[i].toUpperCase(), px + 18, py + 44, 2.2);
      const size = n ? Math.round(64 + 50 * Math.sqrt(n / max)) : 64;
      bigNum(ctx, K.fmt(n), px + 20, py + ph - 22, size, pw * 0.62, "left");
      ctx.font = `800 18px ${SANS}`; spaced(ctx, n ? (n === 1 ? "FIC" : "FICS") : "NO MAIL", px + pw - 18, py + ph - 24, 2.5, "right");
    });
    // the biggest month, cancelled
    if (ms[b]) { const x = gx + (b % 3) * cw, y = gy + Math.floor(b / 3) * ch; postmark(ctx, x + cw - 34, y + ch / 2 + 6, 62, { fs: 14, col: POST, alpha: 0.9, top: "BIGGEST", bottom: "MONTH", mid: [K.MONTHS[b].toUpperCase()], rot: 0.25, seed: "mb", blend: "multiply" }); }
    ctx.restore();
    ctx.fillStyle = C.ink; ctx.globalAlpha = 0.75; ctx.font = `400 28px ${BODY}`;
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1660, W - 2 * M, 38, 3);
    ctx.globalAlpha = 1;
    return C.paper;
  }

  // ranked lists: a column of stamps, each one's denomination the count, the name beside it over an airmail-striped bar
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n), max = items[0] ? items[0].n : 1, slots = Math.max(items.length, Math.min(5, o.n || 5));
    const sw = 158, sh = 182, nx = M + sw + 46, nw = W - M - nx, fs = Math.round(o.size * 0.86), lh = Math.round(fs * 1.16);
    const rowH = Math.max(sh + 30, Math.min(250, (1700 - y) / slots));
    for (let i = 0; i < slots; i++) {
      const x = items[i], cy = y + rowH / 2 - 8;
      if (!x) { // an empty space on the album page
        ctx.save(); ctx.globalAlpha = 0.32; ctx.strokeStyle = fg; ctx.lineWidth = 2.5; ctx.setLineDash([10, 9]); ctx.strokeRect(M + 6, cy - sh / 2 + 6, sw - 12, sh - 12); ctx.restore();
        y += rowH; continue;
      }
      ctx.font = `600 ${fs}px ${BODY}`; const ls = K.lines(ctx, o.label(x), nw, 2), blockH = ls.length * lh + 44;
      stamp(ctx, M + sw / 2, cy, sw, sh, (i % 2 ? 1 : -1) * 0.035, INKS[i % INKS.length], (sx, sy, w, h) => {
        ctx.fillStyle = WHITE; ctx.font = `800 18px ${SANS}`; spaced(ctx, `NO. ${i + 1}`, sx + w / 2, sy + 31, 2.5, "center");
        bigNum(ctx, K.fmt(x.n), sx + w / 2, sy + h / 2 + 25, 68, w - 22, "center");
        ctx.font = `800 16px ${SANS}`; spaced(ctx, (x.n === 1 ? o.unit : o.unit + "s").toUpperCase(), sx + w / 2, sy + h - 16, 2.5, "center");
      }, { perf: 6, margin: 11, blur: 10 });
      const ty = cy - blockH / 2 + fs * 0.78;
      ctx.fillStyle = fg; ctx.font = `600 ${fs}px ${BODY}`; ls.forEach((l, j) => ctx.fillText(l, nx, ty + j * lh));
      ribbon(ctx, nx, ty + (ls.length - 1) * lh + 22, Math.max(40, nw * x.n / max), 22);
      y += rowH;
    }
    return y;
  }

  // tags: postal labels stuck on in a pile, the biggest three in airmail blue
  function tags(ctx, st, o, k) {
    ctx.fillStyle = C.ink; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.font = `italic 400 40px ${BODY}`; ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 420);
    const list = st.tags.slice(0, 14), max = list[0] ? list[0].n : 1, r = K.rng("tags:" + list.map(t => t.name).join("|"));
    const rows = [[]]; let x = M;
    list.forEach((t, i) => {
      const wt = 800, room = W - 2 * M;   // every tag in the heavy cut, as reviewed (700 would get the site's lighter 600 file)
      let size = Math.round(40 + 34 * Math.sqrt(t.n / max)); ctx.font = `${wt} ${size}px ${SANS}`;
      // a long tag shrinks to fit the row (not below 40px), then goes over two lines instead of losing words
      while (ctx.measureText(t.name).width + size > room && size > 40) { size -= 2; ctx.font = `${wt} ${size}px ${SANS}`; }
      const padX = Math.round(size * 0.5), lh = Math.round(size * 1.1);
      const ls = ctx.measureText(t.name).width + 2 * padX > room ? K.lines(ctx, t.name, room - 2 * padX, 2) : [t.name];
      const hh = Math.round(size * 1.75) + (ls.length - 1) * lh, w = Math.min(room, Math.max(...ls.map(l => ctx.measureText(l).width)) + 2 * padX);
      if (x + w > W - M && x > M) { rows.push([]); x = M; }
      rows[rows.length - 1].push({ t, i, size, ls, lh, w, hh, x }); x += w + 20;
    });
    let y = 500, full = false;
    rows.forEach(row => {
      const rh = Math.max(0, ...row.map(e => e.hh));
      if (full || y + rh > 1660) { full = true; return; }
      row.forEach(e => {
        const style = e.i < 3 ? 0 : 1 + (e.i % 3), cy = y + rh / 2;
        ctx.save(); ctx.translate(e.x + e.w / 2, cy); ctx.rotate((r() - 0.5) * 0.05);
        const bx = -e.w / 2, by = -e.hh / 2, rr = 10;
        ctx.save(); ctx.shadowColor = "rgba(12,16,40,0.28)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
        ctx.fillStyle = style === 0 ? WHITE : style === 3 ? RED : SHEET; ctx.beginPath(); ctx.roundRect(bx, by, e.w, e.hh, rr); ctx.fill(); ctx.restore();
        let tc = NAVY;
        if (style === 0) { ctx.fillStyle = BLUE; ctx.beginPath(); ctx.roundRect(bx + 4, by + 4, e.w - 8, e.hh - 8, rr - 3); ctx.fill(); ctx.strokeStyle = WHITE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(bx + 10, by + 10, e.w - 20, e.hh - 20, rr - 5); ctx.stroke(); tc = WHITE; }
        else if (style === 1) { ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(bx + 7, by + 7, e.w - 14, e.hh - 14, rr - 3); ctx.stroke(); tc = "#a8202a"; }
        else if (style === 2) { ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.setLineDash([9, 6]); ctx.beginPath(); ctx.roundRect(bx + 7, by + 7, e.w - 14, e.hh - 14, rr - 3); ctx.stroke(); ctx.setLineDash([]); }
        else { ctx.strokeStyle = WHITE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(bx + 8, by + 8, e.w - 16, e.hh - 16, rr - 4); ctx.stroke(); tc = WHITE; }
        ctx.fillStyle = tc; ctx.font = `800 ${e.size}px ${SANS}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        e.ls.forEach((l, j) => ctx.fillText(l, 0, e.size * 0.04 + (j - (e.ls.length - 1) / 2) * e.lh, e.w - 2 * Math.round(e.size * 0.45))); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
        ctx.restore();
      });
      y += rh + 28;
    });
    return C.lilac;
  }

  // the one you couldn't put down: an airmail envelope addressed with the fic, postmarked once for every visit
  function reread(ctx, st, o, k) {
    const w = st.reread, v = w.v || 1;
    ctx.fillStyle = C.paper; heading(ctx, "The one you couldn't put down", 330, k);
    const ex = 76, ey = 540, ew = W - 152;
    ctx.font = `italic 400 58px ${BODY}`; const tl = Math.min(3, K.lines(ctx, w.t, ew - 120, 3).length);
    const fl = (w.f || []).map(f => typeof FW !== "undefined" && FW.shortFandom ? FW.shortFandom(f) : f).join(", ");
    // the address sits in the lower half, as on a real envelope
    const addrH = 80 + tl * 70 + (fl ? 54 : 0), eh = Math.max(720, 300 + addrH + 50), ay = ey + eh - 50 - addrH;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = SHEET; ctx.fillRect(ex, ey, ew, eh); ctx.restore();
    stripes(ctx, ex, ey, ew, eh, 22, SHEET, { bar: 26, gap: 17 });
    // from: the author, top left
    ctx.fillStyle = RED; ctx.font = `800 20px ${SANS}`; spaced(ctx, "FROM", ex + 56, ey + 76, 4);
    ctx.fillStyle = NAVY; const au = w.a && w.a.length ? w.a.join(", ") : "Anonymous";
    fitTo(ctx, au, ew - 520, 38, 24, s => `600 ${s}px ${BODY}`); ctx.fillText(au, ex + 56, ey + 124, ew - 520);
    // the stamp, then a postmark for every visit (up to five; the stamp says how many)
    stamp(ctx, ex + ew - 120, ey + 136, 128, 154, 0.05, INKS[1], (sx, sy, sw2, sh2) => {
      ctx.fillStyle = WHITE; bigNum(ctx, K.fmt(v), sx + sw2 / 2, sy + sh2 / 2 + 18, 62, sw2 - 18, "center");
      ctx.font = `800 15px ${SANS}`; spaced(ctx, v === 1 ? K.lx("VISIT") : K.lx("VISITS"), sx + sw2 / 2, sy + sh2 - 14, 2, "center");
    }, { perf: 5.5, margin: 10, blur: 10 });
    const marks = Math.min(5, v);
    for (let i = 0; i < marks; i++) postmark(ctx, ex + ew - 250 - i * 82, ey + 118 + (i % 2 ? 44 : 0), 56, { col: POST, alpha: 0.7, top: "DELIVERED", bottom: i ? "AGAIN" : "AIR MAIL", mid: [yearWord(st)], rot: -0.3 + i * 0.17, seed: "rr" + i, blend: "multiply", waves: i === 0 ? 3 : 0, wlen: 90 });
    // to: the fic
    ctx.fillStyle = RED; ctx.font = `800 20px ${SANS}`; spaced(ctx, "TO", ex + 56, ay + 20, 4);
    ctx.fillStyle = NAVY; ctx.font = `italic 400 58px ${BODY}`; let y = K.text(ctx, w.t, ex + 56, ay + 84, ew - 120, 70, 3) - 14;
    if (fl) { ctx.fillStyle = BLUE; ctx.font = `600 36px ${BODY}`; K.text(ctx, fl, ex + 56, y, ew - 120, 46, 1); y += 54; }
    ctx.fillStyle = NAVY; ctx.globalAlpha = 0.8; ctx.font = `400 32px ${BODY}`; ctx.fillText(`${K.fmt(w.w)} words`, ex + 56, y); ctx.globalAlpha = 1;
    ctx.fillStyle = C.paper; ctx.font = disp(150); ctx.fillText(`${K.fmt(v)}×`, M, 1530);
    ctx.font = `600 44px ${BODY}`; K.text(ctx, v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", M, 1616, W - 2 * M, 54, 2);
    return C.violet;
  }

  // the reader type: a handwritten letter on thin airmail paper, folded in three
  function type(ctx, st, o, k) {
    const t = st.type, name = t.name.replace(/^The /, ""), writer = st.kind === "writer";
    ctx.fillStyle = C.ink; ctx.font = `800 28px ${SANS}`; spaced(ctx, writer ? "YOUR WRITER TYPE" : "YOUR READER TYPE", M, 318, 7);
    const lx = 72, ly = 360, lw = W - 144, lh = 1340, L = lx + 64, R = lx + lw - 64;
    ctx.save(); ctx.translate(W / 2, ly + lh / 2); ctx.rotate(-0.012); ctx.translate(-W / 2, -(ly + lh / 2));
    ctx.save(); ctx.shadowColor = "rgba(60,20,20,0.35)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = "#e9f1fb"; ctx.fillRect(lx, ly, lw, lh); ctx.restore();
    // fold creases
    [ly + lh / 3, ly + lh * 2 / 3].forEach(y => { ctx.fillStyle = "rgba(30,50,90,0.10)"; ctx.fillRect(lx, y - 1, lw, 2); ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fillRect(lx, y + 1, lw, 2); });
    stripes(ctx, lx, ly, lw, lh, 16, "#e9f1fb", { bar: 20, gap: 13 });
    // "Dear" stays handwritten even when the name has letters Sacramento lacks (the guard redraws only the name)
    ctx.fillStyle = PEN; const segs = ["Dear ", o.user || (writer ? "writer" : "reader"), ","], segW = () => segs.reduce((a, sg) => a + ctx.measureText(sg).width, 0);
    let ds = 84; ctx.font = `${ds}px ${HAND}`; while (segW() > R - L && ds > 44) { ds -= 2; ctx.font = `${ds}px ${HAND}`; }
    const sq = Math.min(1, (R - L) / segW()); ctx.save(); ctx.translate(L, ly + 150); ctx.scale(sq, 1);
    let dx = 0; segs.forEach(sg => { ctx.fillText(sg, dx, 0); dx += ctx.measureText(sg).width; }); ctx.restore();
    ctx.font = `74px ${HAND}`; ctx.fillText(writer ? "you write like" : "turns out you're", L, ly + 256);
    ctx.fillStyle = NAVY; ctx.font = `italic 400 52px ${BODY}`; ctx.fillText("The", L, ly + 350);
    let size = 140; ctx.font = disp(size); let ls = K.lines(ctx, name, R - L, 3);
    // K.lines quietly chops a word that is too wide, so measure the words themselves
    const words = name.split(/\s+/);
    while (size > 64 && (ls.length > 2 || words.some(wd => ctx.measureText(wd).width > R - L))) { size -= 4; ctx.font = disp(size); ls = K.lines(ctx, name, R - L, 3); }
    ls.forEach((l, i) => ctx.fillText(l, L, ly + 350 + size * 1.02 + i * size * 1.02));
    let y = ly + 350 + size * 1.02 * ls.length + 120;
    ctx.fillStyle = PEN; ctx.font = `72px ${HAND}`; y = K.text(ctx, t.line, L, y, R - L, 84, 4);
    if (t.traits.length) { ctx.font = `66px ${HAND}`; y = K.text(ctx, "With a side of " + t.traits.join(" and ") + ".", L, y + 36, R - L, 78, 2); }
    ctx.font = `74px ${HAND}`; ctx.textAlign = "right"; ctx.fillText("Yours,", R - 130, ly + lh - 170); ctx.fillText("FicWrapped", R, ly + lh - 84); ctx.textAlign = "left";
    ctx.restore();
    return C.coral;
  }

  // the summary: the back of a postcard, the message on top, the address and the totals below
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer";
    ctx.fillStyle = C.ink; ctx.font = `italic 400 44px ${BODY}`;
    ctx.fillText(writer ? (st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`), M, 270);
    const px = 70, py = 310, pw = W - 140, ph = 1350, L = px + 48, R = px + pw - 48;
    ctx.save(); ctx.translate(W / 2, py + ph / 2); ctx.rotate(0.006); ctx.translate(-W / 2, -(py + ph / 2));
    ctx.save(); ctx.shadowColor = "rgba(12,16,40,0.35)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12; ctx.fillStyle = SHEET; ctx.fillRect(px, py, pw, ph); ctx.restore();
    ctx.fillStyle = NAVY; ctx.font = `800 40px ${SANS}`; spaced(ctx, "POST CARD", L, py + 84, 14);
    // the stamp and its postmark, top right
    stamp(ctx, R - 66, py + 112, 132, 160, 0.04, INKS[0], (x, y, w, h) => {
      ctx.fillStyle = WHITE; bigNum(ctx, K.fmt(st.works), x + w / 2, y + h / 2 + 16, 56, w - 18, "center");
      ctx.font = `800 15px ${SANS}`; spaced(ctx, writer ? (st.works === 1 ? "WORK" : "WORKS") : (st.works === 1 ? "FIC" : "FICS"), x + w / 2, y + h - 14, 2, "center");
    }, { perf: 5.5, margin: 10, blur: 10 });
    postmark(ctx, R - 190, py + 70, 62, { col: POST, alpha: 0.75, top: "FICWRAPPED", bottom: "AIR MAIL", mid: [yearWord(st)], waves: 3, wlen: 120, rot: -0.12, seed: "sum", blend: "multiply" });
    // the message side: the work header
    let y = py + 230; const kw = 270;
    const row = (key, v, color) => {
      if (!v) return; ctx.fillStyle = RED; ctx.font = `800 20px ${SANS}`; spaced(ctx, key.toUpperCase(), L, y - 6, 2.5);
      ctx.fillStyle = color || NAVY; ctx.font = `400 34px ${BODY}`; const ny = K.text(ctx, v, L + kw, y, R - L - kw, 44, 3); y = Math.max(ny, y + 44) + 22;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating", topR && topR.n ? topR.name : "");
    row("Fandoms", st.fandoms.slice(0, 4).map(f => f.short).join(", "), BLUE);
    row("Relationships", st.ships.slice(0, 3).map(s => s.name).join(", "), BLUE);
    row("Characters", st.chars.slice(0, 4).map(s => s.name).join(", "), BLUE);
    row("Additional Tags", st.tags.slice(0, 6).map(s => s.name).join(", "), BLUE);
    // the address side
    y += 6; ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke(); y += 64;
    ctx.fillStyle = RED; ctx.font = `800 20px ${SANS}`; spaced(ctx, "TO", L, y - 20, 4);
    ctx.fillStyle = NAVY; const who = `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`;
    const s = fitTo(ctx, who, R - L - 60, 64, 30, disp); ctx.fillText(who, L + 60, y, R - L - 60); y += 66;
    ctx.font = `italic 400 36px ${BODY}`; ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L + 60, y, R - L - 60); y += 40;
    ctx.strokeStyle = "rgba(22,34,74,0.3)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L + 60, y); ctx.lineTo(R, y); ctx.stroke(); y += 70;
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    stats.forEach(([kk, v], i) => { const x = L + (i % 2) * ((R - L) / 2), yy = y + Math.floor(i / 2) * 112; ctx.fillStyle = RED; ctx.font = `800 20px ${SANS}`; spaced(ctx, kk.toUpperCase(), x, yy - 22, 2.5); ctx.fillStyle = NAVY; bigNum(ctx, v, x, yy + 42, 58, (R - L) / 2 - 24, "left"); });
    ctx.restore();
    return C.lilac;
  }

  // the longest fic: a heavy-parcel label weighed in words; works in progress are still in transit
  function longhaul(ctx, st, o, k) {
    const w = st.longest, lx = M - 22, lw = W - 2 * M + 44, L = lx + 50, R = lx + lw - 50;
    ctx.fillStyle = C.ink; heading(ctx, "The long haul", 330, k, true);
    ctx.font = `italic 400 40px ${BODY}`; ctx.fillText(st.year === "all" ? "Your longest fic" : "Your longest fic this year", M, 420);
    const label = (y, h, band, col, rot, draw) => {
      ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-W / 2, -(y + h / 2));
      ctx.save(); ctx.shadowColor = "rgba(12,16,40,0.3)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.fillStyle = SHEET; ctx.beginPath(); ctx.roundRect(lx, y, lw, h, 16); ctx.fill(); ctx.restore();
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(lx + 12, y + 12, lw - 24, 74, 9); ctx.fill();
      ctx.fillStyle = WHITE; ctx.font = `800 32px ${SANS}`; spaced(ctx, band, W / 2, y + 61, 8, "center");
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(lx + 12, y + 12, lw - 24, h - 24, 9); ctx.stroke();
      draw(y); ctx.restore();
    };
    ctx.font = `italic 400 50px ${BODY}`; const tl = Math.min(2, K.lines(ctx, w.t, R - L, 2).length), ph = 560 + tl * 60;
    label(470, ph, "PARCEL POST  ·  HEAVY", RED, -0.01, y => {
      ctx.fillStyle = RED; ctx.font = `800 20px ${SANS}`; spaced(ctx, "WEIGHT", L, y + 136, 4);
      ctx.fillStyle = NAVY; const s = fitTo(ctx, K.fmt(w.w), R - L, 190, 90, disp); ctx.fillText(K.fmt(w.w), L - 4, y + 136 + s * 0.86);
      ctx.font = `600 46px ${BODY}`; ctx.fillText("words", L, y + 136 + s * 0.86 + 62);
      const yy = y + 136 + s * 0.86 + 100; ctx.strokeStyle = "rgba(22,34,74,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L, yy); ctx.lineTo(R, yy); ctx.stroke();
      ctx.fillStyle = RED; ctx.font = `800 20px ${SANS}`; spaced(ctx, "CONTENTS", L, yy + 50, 4);
      ctx.fillStyle = NAVY; ctx.font = `italic 400 50px ${BODY}`; const ny = K.text(ctx, w.t, L, yy + 110, R - L, 60, 2);
      ctx.font = `400 36px ${BODY}`; K.text(ctx, "by " + (w.a && w.a.length ? w.a.join(", ") : "Anonymous"), L, ny - 6, R - L, 46, 1);
    });
    const ty = 470 + ph + 60;
    label(ty, 1650 - ty, "STILL IN TRANSIT", BLUE, 0.012, y => {
      ctx.fillStyle = NAVY; ctx.font = disp(118); ctx.fillText(`${Math.round(st.wipShare * 100)}%`, L, y + 210);
      ctx.font = `600 40px ${BODY}`; const ny = K.text(ctx, "of your fics were still works in progress. Brave.", L, y + 272, R - L, 50, 2);
      ctx.globalAlpha = 0.85; ctx.font = `400 34px ${BODY}`; K.text(ctx, `${K.fmt(st.oneshots)} oneshots · average fic ${K.fmt(st.avgWords)} words`, L, ny + 4, R - L, 44, 1); ctx.globalAlpha = 1;
    });
    return C.sun;
  }

  // a little pile of letters, more of them for a bigger number
  function pile(ctx, x, y, n, seed) {
    const r = K.rng("pile:" + seed);
    for (let i = 0; i < n; i++) {
      ctx.save(); ctx.translate(x + i * 9 - (n - 1) * 4, y - i * 11 + (n - 1) * 5); ctx.rotate((r() - 0.5) * 0.24);
      ctx.save(); ctx.shadowColor = "rgba(12,16,40,0.3)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3; ctx.fillStyle = SHEET; ctx.fillRect(-74, -47, 148, 94); ctx.restore();
      stripes(ctx, -74, -47, 148, 94, 9, SHEET, { bar: 11, gap: 7 });
      if (i === n - 1) {
        ctx.fillStyle = INKS[(seed.length + i) % INKS.length]; ctx.fillRect(34, -34, 26, 30);
        ctx.fillStyle = "rgba(22,34,74,0.45)"; ctx.fillRect(-40, 4, 70, 5); ctx.fillRect(-40, 16, 54, 5);
      }
      ctx.restore();
    }
  }
  // writers: the mail your readers sent, a pile of letters for each kind
  function wreach(ctx, st, o, k) {
    ctx.fillStyle = C.ink; heading(ctx, "Your readers showed up", 330, k);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    const step = rows.length > 4 ? 166 : 190; let y = 640;
    rows.forEach(([n, label], i) => {
      pile(ctx, M + 82, y - 30, 1 + Math.min(4, Math.floor(Math.log10(Math.max(1, n)))), label);
      ctx.fillStyle = C.ink; bigNum(ctx, K.fmt(n), M + 210, y, 112, 420, "left");
      // the label follows the number on its baseline, like "891 comment threads"
      const lx = M + 210 + ctx.measureText(K.fmt(n)).width + 24;
      fitTo(ctx, label, W - M - lx, 42, 30, f => `600 ${f}px ${BODY}`); ctx.fillText(label, lx, y, W - M - lx);
      y += step;
    });
    if (st.userSubs) { ctx.font = `italic 400 44px ${BODY}`; ctx.fillStyle = C.ink; K.text(ctx, `And ${K.plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, y + 10, W - 2 * M, 54, 2); }
    ctx.globalAlpha = 0.75; ctx.font = `400 28px ${BODY}`; ctx.fillStyle = C.ink;
    K.text(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, M, 1650, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
    return C.sun;
  }

  F.addStyle("airmail", {
    label: "Airmail",
    files: [["Abril Fatface", "AbrilFatface-Regular.ttf"], ["Sacramento", "Sacramento-Regular.ttf"], ["IBM Plex Mono", "IBMPlexMono-Regular.ttf", { weight: "400" }]],
    // ink and violet are a navy and a deep red envelope; the light slots are envelope papers: white, buff, pink, green, airmail blue
    c: { ink: "#16224a", violet: "#8a1f2a", paper: "#fbf8f1", sun: "#f2e2b0", coral: "#f6cdc4", mint: "#d2e8da", lilac: "#d8e6f6", hot: "#b3262f" },
    // IBM Plex Mono (the typed address) has the Vietnamese letters, so a Vietnamese line keeps it
    safe: f => /Plex Mono/.test(f.split(",")[0]) ? f : null,
    font(size, weight, role, italic) {
      if (role === "serif") return `${italic ? "italic 400" : weight >= 600 ? "600" : "400"} ${size}px ${BODY}`;
      if (weight >= 800) return `${Math.round(size * 0.94)}px ${DISP}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.94)}px ${BODY}`;
      return `400 ${Math.round(size * 0.92)}px ${BODY}`;
    },
    heading,
    frame(ctx, k) {
      const d = dark(k.bg), isCover = k.id === "cover" || k.id === "wcover";
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, d ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.4)"); g.addColorStop(0.6, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,0.07)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      stripes(ctx, 0, 0, W, H, B, d ? WHITE : k.bg);
      flight(ctx, k, k.fg, isCover ? W - M : 700);
      headline(ctx, k.head, M, 178, (isCover ? W - M : 716) - M, k.fg);
      if (!isCover) corner(ctx, k, d);
      footer(ctx, k);
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, r, shadow) {
      ctx.save(); ctx.shadowColor = "rgba(12,16,40,0.32)"; ctx.shadowBlur = shadow ? 24 : 10; ctx.shadowOffsetY = shadow ? 10 : 4;
      ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); ctx.restore();
      if (shadow) stripes(ctx, x, y, w, h, 18, fill, { bar: 22, gap: 14 });
      else { ctx.strokeStyle = "rgba(22,34,74,0.55)"; ctx.lineWidth = 3; ctx.strokeRect(x + 10, y + 10, w - 20, h - 20); }
    },
    rank,
    cards: { cover, numbers, wwords, ratings, months, tags, reread, longhaul, wreach, type, summary, wsummary: summary }
  });
  F.STYLES.airmail.cards.wcover = cover;
})();
