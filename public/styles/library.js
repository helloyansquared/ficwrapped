/* Library Card: every card is a piece of an old public-library checkout system. Coloured card stock with faint blue
   ruling, a red margin and head rule, a typed call number in the corner, edge-punched holes for the progress, typewritten
   headings, rubber stamps with worn ink, ranked lists as the lines of a checkout card, the monthly chart as a column of
   date-due stamps. The dark cards are library-binding cloth (oxblood and bottle green) with a cream spine label.
   Generic pastiche of library stationery; no real library's name, logo or card layout. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const MONO = "'IBM Plex Mono', 'Bricolage Grotesque', monospace", COND = "'Big Shoulders Display', 'Bricolage Grotesque', sans-serif";
  const RED = "#b0281e", PURPLE = "#4a3488", CREAM = "#f3ead2", DESK = "#2b211b";
  const RULE_RED = "rgba(188,46,36,0.62)", BLUE = "rgba(60,100,165,0.2)", BLUE_TABLE = "rgba(52,92,160,0.5)";
  const dark = col => col === C.ink || col === C.violet;
  // what each card's footer stamp says, and whether it's inked red (else purple)
  const STAMP = {
    numbers: ["INVENTORY", 0], fandoms: ["SHELVED", 0], ships: ["RESERVED", 1], characters: ["ON HOLD", 0], tags: ["CATALOGED", 0],
    ratings: ["RESTRICTED", 1], reread: ["RENEWED", 0], longhaul: ["OVERSIZE", 1], months: ["RETURNED", 0], type: ["CLASSIFIED", 1], summary: ["FILED", 0],
    wwords: ["RECEIVED", 0], wreach: ["IN CIRCULATION", 1], wtop: ["MOST BORROWED", 0], wloved: ["STAFF PICK", 1],
    wfandoms: ["SHELVED", 0], wships: ["RESERVED", 1], wchars: ["ON HOLD", 0], wsummary: ["FILED", 0]
  };
  // cards whose content draws its own ruled table, so the background stays unruled
  const TABLE = { fandoms: 1, ships: 1, characters: 1, wfandoms: 1, wships: 1, wchars: 1, months: 1 };
  const glyphs = s => String(s).match(/\P{M}\p{M}*/gu) || [];

  // typewritten fixed text: one character at a time, each a hair off the baseline and a little lighter or darker.
  // o.bold strikes every letter twice, like a typewriter's bold; o.gap adds letter spacing. Returns the width.
  function typed(ctx, str, x, y, r, o) {
    o = o || {}; const gs = glyphs(str), gap = o.gap || 0, a0 = ctx.globalAlpha, al = ctx.textAlign;
    ctx.textAlign = "left";
    const ws = gs.map(g => ctx.measureText(g).width), total = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, gs.length - 1);
    let cx = o.align === "center" ? x - total / 2 : o.align === "right" ? x - total : x;
    const jy = o.jy == null ? 2.6 : o.jy, ja = o.ja == null ? 0.16 : o.ja;
    gs.forEach((g, i) => {
      const dy = (r() - 0.5) * jy, dx = (r() - 0.5) * 1.2; ctx.globalAlpha = a0 * (1 - r() * ja);
      ctx.fillText(g, cx + dx, y + dy); if (o.bold) ctx.fillText(g, cx + dx + o.bold, y + dy);
      cx += ws[i] + gap;
    });
    ctx.globalAlpha = a0; ctx.textAlign = al; return total;
  }
  function spacedW(ctx, str, gap) { const gs = glyphs(str); return gs.reduce((a, g) => a + ctx.measureText(g).width, 0) + gap * Math.max(0, gs.length - 1); }
  function hline(ctx, x0, x1, y, col, lw) { ctx.strokeStyle = col; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  function vline(ctx, x, y0, y1, col, lw) { ctx.strokeStyle = col; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  // paper fibres and specks, kept faint enough that small type stays readable
  function fibres(ctx, r, x, y, w, h, n, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const px = x + r() * w, py = y + r() * h, a = r() * Math.PI, l = 5 + r() * 18;
      ctx.globalAlpha = 0.05 + r() * 0.08; ctx.lineWidth = 0.8 + r() * 1.1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + Math.cos(a) * l * 0.5 + (r() - 0.5) * 4, py + Math.sin(a) * l * 0.5 + (r() - 0.5) * 4, px + Math.cos(a) * l, py + Math.sin(a) * l); ctx.stroke();
    }
    ctx.fillStyle = col;
    for (let i = 0; i < n / 2; i++) { ctx.globalAlpha = 0.06 + r() * 0.1; ctx.beginPath(); ctx.arc(x + r() * w, y + r() * h, 0.6 + r() * 1.4, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // library-binding cloth: a fine weave with the odd thicker thread, and a soft sheen across it
  function cloth(ctx, r) {
    ctx.save();
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255,255,255,0.045)"; ctx.beginPath();
    for (let y = 1; y < H; y += 3) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.16)"; ctx.beginPath();
    for (let x = 1; x < W; x += 3) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 70; i++) { const y = Math.floor(r() * H), x = r() * W, l = 60 + r() * 300; ctx.moveTo(x, y); ctx.lineTo(x + l, y); } ctx.stroke();
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "rgba(255,255,255,0.05)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(0.7, "rgba(255,255,255,0.035)"); g.addColorStop(1, "rgba(0,0,0,0.08)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  // a band pressed into the cloth (blind tooling): a dark groove with a highlight under it
  function band(ctx, y) { hline(ctx, 0, W, y, "rgba(0,0,0,0.32)", 3); hline(ctx, 0, W, y + 3, "rgba(255,255,255,0.1)", 1.5); hline(ctx, 0, W, y + 10, "rgba(0,0,0,0.32)", 2); hline(ctx, 0, W, y + 12.5, "rgba(255,255,255,0.1)", 1); }

  // rubber stamp: drawn on one reused canvas, worn with specks and uneven pressure, then pressed on rotated.
  // rows: [[TEXT, size], ...]; o: {col, rot, border (0, 1 single, 2 double), seed, maxW, alpha, blend, wear (specks), soft (light patches, 3 by default)}
  let SC = null;
  function inkStamp(ctx, cx, cy, rows, o) {
    if (!SC) { SC = document.createElement("canvas"); SC.width = 1000; SC.height = 560; }
    const g = SC.getContext("2d"), r = K.rng("stamp:" + o.seed), s0 = rows[0][1];
    const gapOf = s => s * 0.09, padX = o.border ? s0 * 0.4 : 6;
    let sc = 1; const meas = () => rows.map(([t, s]) => { g.font = `800 ${Math.round(s * sc)}px ${COND}`; return spacedW(g, t, gapOf(s * sc)); });
    let ws = meas(); const lim = Math.min(o.maxW || 960, 960);
    while (Math.max(...ws) + 2 * padX * sc > lim && sc > 0.25) { sc *= 0.95; ws = meas(); }
    const pad = padX * sc, padY = o.border ? s0 * sc * 0.3 : 4, lead = s0 * sc * 0.2;
    const caps = rows.map(([, s]) => s * sc * 0.8);
    const bw = Math.max(...ws) + 2 * pad, bh = caps.reduce((a, b) => a + b, 0) + lead * (rows.length - 1) + 2 * padY;
    const ox = 12, oy = 12, fw = Math.ceil(bw + 2 * ox), fh = Math.ceil(bh + 2 * oy);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, SC.width, SC.height);
    g.fillStyle = g.strokeStyle = o.col; g.lineJoin = "round";
    if (o.border) {
      const lw = Math.max(3, s0 * sc * 0.07);
      g.lineWidth = lw; g.beginPath(); g.roundRect(ox, oy, bw, bh, 12); g.stroke();
      if (o.border > 1) { const ins = lw * 2.1; g.lineWidth = Math.max(1.6, lw * 0.45); g.beginPath(); g.roundRect(ox + ins, oy + ins, bw - 2 * ins, bh - 2 * ins, 7); g.stroke(); }
    }
    let ty = oy + padY;
    rows.forEach(([t, s], i) => {
      const fs = Math.round(s * sc); g.font = `800 ${fs}px ${COND}`; ty += caps[i];
      typed(g, t, ox + bw / 2, ty, r, { gap: gapOf(fs), align: "center", jy: fs * 0.03, ja: 0.22 });
      ty += lead;
    });
    // wear: specks knocked out of the ink, and two or three soft patches where the stamp pressed lighter
    g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
    const n = Math.round(fw * fh / 230 * (o.wear == null ? 1 : o.wear));
    for (let i = 0; i < n; i++) { g.globalAlpha = 0.3 + r() * 0.7; g.beginPath(); g.arc(r() * fw, r() * fh, 0.6 + r() * r() * 3, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
    for (let j = 0; j < (o.soft == null ? 3 : o.soft); j++) {
      const x = r() * fw, y = r() * fh, rad = 20 + r() * Math.max(fw, fh) * 0.4, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(0,0,0,${0.22 + r() * 0.26})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, fw, fh);
    }
    g.globalCompositeOperation = "source-over";
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.rot || 0); if (o.blend) ctx.globalCompositeOperation = o.blend; ctx.globalAlpha = o.alpha == null ? 0.92 : o.alpha;
    ctx.drawImage(SC, 0, 0, fw, fh, -fw / 2, -fh / 2, fw, fh); ctx.restore();
    return { w: bw, h: bh };
  }
  // typed blocks for a bar: the length carries the number, each block struck a little differently
  function blocks(ctx, x, y, cells, col, r) {
    ctx.save(); ctx.fillStyle = col;
    for (let c = 0; c < cells; c++) { ctx.globalAlpha = 0.62 + r() * 0.3; ctx.fillRect(x + c * 22 + (r() - 0.5) * 1.2, y + (r() - 0.5) * 2, 18, 20); }
    ctx.restore();
  }
  const callNo = (st) => ["FIC", st.kind === "writer" ? "WRI" : "WRA", st.year === "all" ? "ALL" : String(st.year)];
  // a long headline shrinks before it wraps; it never takes more than two lines
  function headline(ctx, str, x, y, maxW, col) {
    ctx.fillStyle = col; let s = 30; ctx.font = `400 ${s}px ${MONO}`;
    // shrink until it is 2 lines at most and no word (a 40-character username) has to be cut
    const tooWide = () => str.split(" ").some(w => ctx.measureText(w).width > maxW);
    while ((K.lines(ctx, str, maxW, 9).length > 2 || tooWide()) && s > 18) { s -= 2; ctx.font = `400 ${s}px ${MONO}`; }
    const ls = K.lines(ctx, str, maxW, 2); const lh = s * 1.3, y0 = y - (ls.length - 1) * lh / 2;
    ls.forEach((l, i) => ctx.fillText(l, x, y0 + i * lh));
  }
  // edge-punched progress: the cards done so far are notched open to the edge, the rest are printed rings
  function progress(ctx, k, d) {
    const n = k.total, step = n > 12 ? 34 : 38, x0 = W / 2 - (n - 1) * step / 2, cy = 46;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step, done = i <= k.idx;
      if (d) { ctx.fillStyle = CREAM; ctx.strokeStyle = CREAM; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, cy, 9, 0, Math.PI * 2); if (done) ctx.fill(); else { ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; } continue; }
      if (done) { ctx.fillStyle = DESK; ctx.beginPath(); ctx.arc(x, cy, 11, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, cy, 12, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
      else { ctx.strokeStyle = k.fg; ctx.globalAlpha = 0.5; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, cy, 10, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    }
  }
  // the index-card panel; a sticker is a book pocket with a thumb notch
  function cardPath(ctx, x, y, w, h, rr, notch) {
    ctx.beginPath(); ctx.moveTo(x + rr, y);
    if (notch) { ctx.lineTo(x + w / 2 - notch, y); ctx.arc(x + w / 2, y, notch, Math.PI, 0, true); }
    ctx.lineTo(x + w - rr, y); ctx.arcTo(x + w, y, x + w, y + rr, rr); ctx.lineTo(x + w, y + h - rr); ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h); ctx.arcTo(x, y + h, x, y + h - rr, rr); ctx.lineTo(x, y + rr); ctx.arcTo(x, y, x + rr, y, rr); ctx.closePath();
  }

  function heading(ctx, str, y, k, one) {
    const max = one ? 1 : 2; let size = 78;
    for (;;) { ctx.font = `600 ${size}px ${MONO}`; if (K.lines(ctx, str, W - 2 * M, 9).length <= max || size <= 44) break; size -= 2; }
    const ls = K.lines(ctx, str, W - 2 * M, max), lh = Math.round(size * 1.1), r = K.rng("h:" + str);
    ls.forEach((l, i) => typed(ctx, l, M, y + i * lh, r, { bold: 1.6 }));
    return y + ls.length * lh;
  }

  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", r = K.rng("cover:" + st.kind);
    const cw = 900, ch = 1340, y0 = 300, hole = [cw / 2, ch - 84, 30];
    ctx.save(); ctx.translate(W / 2, y0 + ch / 2); ctx.rotate(-0.021); ctx.translate(-cw / 2, -ch / 2);
    const shape = () => { cardPath(ctx, 0, 0, cw, ch, 16); ctx.moveTo(hole[0] + hole[2], hole[1]); ctx.arc(hole[0], hole[1], hole[2], 0, Math.PI * 2); };
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 46; ctx.shadowOffsetY = 20; shape(); ctx.fillStyle = C.sun; ctx.fill("evenodd"); ctx.restore();
    ctx.save(); shape(); ctx.clip("evenodd");
    fibres(ctx, r, 0, 0, cw, ch, 420, "#5a3f1c");
    for (let y = 290; y < ch - 150; y += 64) hline(ctx, 0, cw, y, BLUE, 2);
    hline(ctx, 0, cw, 204, RULE_RED, 3); hline(ctx, 0, cw, 212, RULE_RED, 1.5); vline(ctx, 196, 0, ch, RULE_RED, 2.5);
    // the rod hole's rim
    ctx.strokeStyle = "rgba(60,40,15,0.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hole[0], hole[1], hole[2] + 1.5, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = C.ink; ctx.font = `600 36px ${MONO}`;
    callNo(st).forEach((t, i) => typed(ctx, t, 40, 92 + i * 44, r));
    // whose card: the username is user data, so it's drawn whole and shrunk to fit
    const who = o.user ? `${o.user}'s` : "Your"; let s = 56; ctx.font = `600 ${s}px ${MONO}`;
    while (ctx.measureText(who).width > cw - 236 - 36 && s > 30) { s -= 2; ctx.font = `600 ${s}px ${MONO}`; }
    ctx.fillText(who, 228, 150, cw - 228 - 36);
    const yr = st.year === "all" ? "EVER" : String(st.year);
    inkStamp(ctx, cw / 2 + 4, 476, [[yr, 290]], { col: RED, rot: -0.07, border: 2, seed: "year" + yr, maxW: 780, blend: "multiply", alpha: 0.94, wear: 0.8 });
    ctx.fillStyle = C.ink; ctx.font = `600 60px ${MONO}`; typed(ctx, writer ? "on AO3, written." : "on AO3, wrapped.", 228, 768, r, { bold: 1.6 });
    ctx.font = `400 38px ${MONO}`;
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    const y = K.text(ctx, line, 228, 858, cw - 228 - 40, 56, 4);
    ctx.font = `400 28px ${MONO}`; ctx.globalAlpha = 0.86;
    K.text(ctx, writer ? "1. Fan fiction -- Authorship. 2. AO3." : "1. Fan fiction -- Reading. 2. AO3.", 228, y + 44, cw - 228 - 40, 38, 2); ctx.globalAlpha = 1;
    inkStamp(ctx, cw - 236, Math.max(1166, y + 120), [[writer ? "NEW ACQUISITION" : "CHECKED OUT", 62]], { col: PURPLE, rot: 0.09, border: 2, seed: "co" + st.kind, maxW: 470, blend: "multiply" });
    ctx.restore();
    return C.violet;
  }

  // the monthly chart: a date-due slip, one stamped month per line, typed blocks for the count
  function months(ctx, st, o, k) {
    const r = K.rng("months");
    ctx.fillStyle = C.ink; heading(ctx, "Your reading year", 330, k, true);
    const b = st.busiest; K.font(ctx, 44, 400, K.S, true);
    K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(st.months[b])} fic${st.months[b] === 1 ? "" : "s"}.`, M, 430, W - 2 * M, 56, 2);
    const max = Math.max(1, ...st.months), top = 540, rh = 80, colX = M + 300, barX = colX + 26, cellsMax = Math.floor((W - M - barX - 110) / 22);
    ctx.fillStyle = C.ink; ctx.font = `600 24px ${MONO}`;
    typed(ctx, "DATE DUE", M + 140, top + 2, r, { gap: 5, align: "center", jy: 0 }); typed(ctx, K.lx("FICS OPENED"), barX, top + 2, r, { gap: 5, jy: 0 });
    hline(ctx, M - 24, W - M + 24, top + 20, BLUE_TABLE, 3); hline(ctx, M - 24, W - M + 24, top + 27, BLUE_TABLE, 1.5);
    const yr = String(st.year);
    st.months.forEach((n, i) => {
      const y = top + 28 + i * rh, mid = y + rh / 2, busy = i === b && n > 0;
      inkStamp(ctx, M + 140 + (r() - 0.5) * 18, mid + 2, [[`${K.MONTHS[i].toUpperCase()} ${yr}`, 40]], { col: busy ? RED : PURPLE, rot: (r() - 0.5) * 0.09, seed: "m" + i + yr, alpha: n ? 0.92 : 0.62, wear: 0.6, soft: 0 });
      const cells = n ? Math.max(1, Math.round(cellsMax * n / max)) : 0;
      blocks(ctx, barX, mid - 10, cells, busy ? C.hot : C.ink, r);
      ctx.fillStyle = busy ? C.hot : C.ink; ctx.font = `600 34px ${MONO}`; ctx.fillText(n ? K.fmt(n) : "0", barX + cells * 22 + (cells ? 12 : 0), mid + 12);
      hline(ctx, M - 24, W - M + 24, y + rh, BLUE_TABLE, 1.5);
    });
    vline(ctx, colX, top - 30, top + 28 + 12 * rh, RULE_RED, 2.5);
    ctx.fillStyle = C.ink; ctx.globalAlpha = 0.7; K.font(ctx, 30, 400, K.D);
    K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1640, W - 2 * M, 40, 3);
    ctx.globalAlpha = 1;
    return C.paper;
  }

  // the numbers card: a borrower's card standing up out of a book pocket; the totals are printed on the pocket
  function bigNum(ctx, s, x, y, size, maxW, align) {
    // "≈" isn't in the display face (and its "<" reads oddly), so the sign is typed in mono in front of the number
    const approx = /^[≈<] /.test(s), num = approx ? s.slice(2) : s, sign = approx ? s.slice(0, 2) : "";
    ctx.font = `800 ${size}px ${COND}`; let nw = Math.min(ctx.measureText(num).width, maxW);
    ctx.font = `600 ${Math.round(size * 0.5)}px ${MONO}`; const aw = approx ? ctx.measureText(sign).width : 0;
    let x0 = align === "right" ? x - nw - aw : x;
    if (approx) ctx.fillText(sign, x0, y);
    ctx.font = `800 ${size}px ${COND}`; ctx.fillText(num, x0 + aw, y, maxW - aw);
  }
  function pocketCard(ctx, st, k, lead, big, after, rows, note) {
    const r = K.rng("pocket" + st.kind), cx0 = 150, cw = 780, cy0 = 290, py = 900;
    // the card
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(cx0, cy0, cw, py - cy0 + 140, 12); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx0, cy0, cw, py - cy0 + 140, 12); ctx.clip();
    fibres(ctx, r, cx0, cy0, cw, py - cy0, 260, "#5a3f1c");
    for (let y = cy0 + 170; y < py; y += 64) hline(ctx, cx0, cx0 + cw, y, BLUE, 2);
    hline(ctx, cx0, cx0 + cw, cy0 + 66, RULE_RED, 3); hline(ctx, cx0, cx0 + cw, cy0 + 73, RULE_RED, 1.5); vline(ctx, cx0 + 44, cy0, py, RULE_RED, 2.5);
    ctx.restore();
    ctx.fillStyle = C.ink; ctx.font = `600 26px ${MONO}`; typed(ctx, "BORROWER'S CARD", cx0 + 70, cy0 + 48, r, { gap: 5, jy: 0 });
    ctx.font = `600 50px ${MONO}`; typed(ctx, lead, cx0 + 70, cy0 + 150, r, { bold: 1.4 });
    let s = 330; ctx.font = `800 ${s}px ${COND}`; while (ctx.measureText(big).width > cw - 120 && s > 120) { s -= 6; ctx.font = `800 ${s}px ${COND}`; }
    ctx.fillText(big, cx0 + 62, cy0 + 150 + s * 0.88);
    ctx.font = `600 46px ${MONO}`; typed(ctx, after, cx0 + 70, Math.min(py - 40, cy0 + 150 + s * 0.88 + 76), r, { bold: 1.2 });
    // the pocket, in front of the card
    const px0 = 110, pw = 860, ph = 700, notch = 74;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.42)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = -4; cardPath(ctx, px0, py, pw, ph, 10, notch); ctx.fillStyle = C.sun; ctx.fill(); ctx.restore();
    ctx.save(); cardPath(ctx, px0, py, pw, ph, 10, notch); ctx.clip();
    fibres(ctx, r, px0, py, pw, ph, 380, "#5a3f1c");
    ctx.strokeStyle = "rgba(90,60,20,0.45)"; ctx.lineWidth = 2; ctx.strokeRect(px0 + 22, py + 22, pw - 44, ph - 44);
    ctx.restore();
    ctx.fillStyle = C.ink; ctx.font = `600 24px ${MONO}`; typed(ctx, "CIRCULATION", px0 + 52, py + 70, r, { gap: 5, jy: 0 }); typed(ctx, "RECORD", px0 + pw - 52, py + 70, r, { gap: 5, jy: 0, align: "right" });
    const top = py + 104, rh = 140, split = 520;
    hline(ctx, px0 + 22, px0 + pw - 22, top, BLUE_TABLE, 3);
    rows.forEach(([a, b], i) => {
      const y = top + i * rh, base = y + 98;
      ctx.fillStyle = C.ink; bigNum(ctx, a, split - 26, base, 100, split - 26 - (px0 + 46), "right");
      K.font(ctx, 40, 400, K.D); const ls = K.lines(ctx, b, px0 + pw - 50 - (split + 28), 2);
      ls.forEach((l, j) => ctx.fillText(l, split + 28, base - 18 - (ls.length - 1) * 20 + j * 40));
      if (i < rows.length - 1) hline(ctx, px0 + 22, px0 + pw - 22, y + rh, BLUE_TABLE, 1.5);
    });
    vline(ctx, split, top, top + rows.length * rh, RULE_RED, 2.5);
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.7; K.font(ctx, 30, 400, K.D); K.text(ctx, note, M, 1660, W - 2 * M, 40, 2); ctx.globalAlpha = 1;
    return C.ink;
  }
  function numbers(ctx, st, o, k) {
    const rows = [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]];
    return pocketCard(ctx, st, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics", rows, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const rows = [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
      [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
      [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]];
    return pocketCard(ctx, st, k, "You wrote", K.fmt(st.words), st.year === "all" ? "words on AO3" : `words in ${st.year}`, rows,
      st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }
  // ratings: a pile of books lying flat, one per rating, in the rating's colour, as long as its count
  function ratings(ctx, st, o, k) {
    const r = K.rng("ratings"), base = st.kind === "writer" ? st.matched : st.works;
    ctx.fillStyle = C.paper; heading(ctx, "How spicy was your year?", 330, k);
    const max = Math.max(1, ...st.ratings.map(x => x.n)), x0 = M + 420, full = W - M - x0, bh = 146, top = 540;
    st.ratings.forEach((x, i) => {
      const y = top + i * (bh + 8), len = Math.max(30, full * x.n / max), bx = x0 + (r() - 0.5) * 14, col = K.RCOL[x.name] || C.NR;
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(bx, y, len, bh, 7); ctx.fill(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.roundRect(bx, y, len, bh, 7); ctx.clip();
      const g = ctx.createLinearGradient(0, y, 0, y + bh); g.addColorStop(0, "rgba(255,255,255,0.28)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,0.3)"); ctx.fillStyle = g; ctx.fillRect(bx, y, len, bh);
      if (len > 70) { ctx.fillStyle = "rgba(0,0,0,0.28)"; [22, 34, len - 40, len - 28].forEach(t => ctx.fillRect(bx + t, y, 5, bh)); }
      ctx.restore();
      ctx.fillStyle = C.paper; K.font(ctx, 48, 700, K.D); ctx.fillText(K.RSHORT[x.name] || x.name, M, y + 64, 400);
      const pct = base ? Math.round(x.n / base * 100) : 0; K.font(ctx, 40, 400, K.D); ctx.fillText(`${K.fmt(x.n)} · ${pct}%`, M, y + 116, 400);
    });
    const shelf = top + st.ratings.length * (bh + 8);
    ctx.fillStyle = "#6b4a2b"; ctx.fillRect(M - 40, shelf, W - 2 * M + 80, 22); ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(M - 40, shelf + 22, W - 2 * M + 80, 8);
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
    if (cats) {
      K.font(ctx, 46, 700, K.D); const nl = K.lines(ctx, cats, W - 2 * M - 100, 2).length;
      const y = Math.max(shelf + 100, 1300), h = 150 + nl * 56;
      F.STYLES.library.panel(ctx, M, y, W - 2 * M, h, C.paper, 8, false);
      ctx.fillStyle = C.hot; ctx.font = `600 26px ${MONO}`; typed(ctx, "CATEGORIES", M + 56, y + 30, r, { gap: 5, jy: 0 });
      ctx.fillStyle = C.ink; K.font(ctx, 46, 700, K.D); K.text(ctx, cats, M + 56, y + 120, W - 2 * M - 100, 56, 2);
    }
    return C.ink;
  }

  F.addStyle("library", {
    label: "Library Card",
    files: [["IBM Plex Mono", "IBMPlexMono-Regular.ttf", { weight: "400" }], ["IBM Plex Mono", "IBMPlexMono-SemiBold.ttf", { weight: "600" }],
      ["Big Shoulders Display", "big-shoulders-display-latin-800-normal.woff2", { weight: "800" }]],
    // ink and violet are binding cloth (oxblood, bottle green); the light slots are card stock: cream, manila, salmon, green, blue
    c: { ink: "#35161b", violet: "#1d3a2b", paper: "#f8f2e2", sun: "#e9c87e", coral: "#f4c4b2", mint: "#c9e2c0", lilac: "#c8dbee", hot: "#a3261d" },
    // IBM Plex Mono (the full font) has the Vietnamese letters, so a Vietnamese line keeps it
    safe: f => /Plex Mono/.test(f.split(",")[0]) ? f : null,
    font(size, weight, role) {
      if (role === "serif") return `${weight >= 600 ? 600 : 400} ${Math.round(size * 0.85)}px ${MONO}`;
      // the condensed display face is a Latin subset: only for big numbers and fixed titles (100px and up), never names or tags
      if (weight >= 800) return size >= 100 ? `800 ${Math.round(size * 1.04)}px ${COND}` : `600 ${Math.round(size * 0.84)}px ${MONO}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.84)}px ${MONO}`;
      return `400 ${Math.round(size * 0.86)}px ${MONO}`;
    },
    heading,
    frame(ctx, k) {
      const d = dark(k.bg), r = K.rng("frame:" + k.id), st = k.st;
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      if (d) {
        cloth(ctx, r); band(ctx, 236); band(ctx, 1758);
        // spine label with the call number
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3; ctx.fillStyle = CREAM; ctx.beginPath(); ctx.roundRect(92, 76, 172, 140, 10); ctx.fill(); ctx.restore();
        ctx.strokeStyle = "rgba(60,40,20,0.35)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(100, 84, 156, 124, 6); ctx.stroke();
        ctx.fillStyle = "#231a14"; ctx.font = `600 32px ${MONO}`; callNo(st).forEach((t, i) => typed(ctx, t, 178, 123 + i * 37, r, { align: "center" }));
        headline(ctx, k.head, 300, 150, W - M - 300, C.paper);
      } else {
        fibres(ctx, r, 0, 0, W, H, 900, "#5a3f1c");
        if (!TABLE[k.id]) for (let y = 318; y < 1740; y += 64) hline(ctx, 0, W, y, BLUE, 2);
        hline(ctx, 0, W, 220, RULE_RED, 3); hline(ctx, 0, W, 227, RULE_RED, 1.5); vline(ctx, 70, 0, H, RULE_RED, 2.5);
        ctx.fillStyle = k.fg; ctx.font = `600 32px ${MONO}`; callNo(st).forEach((t, i) => typed(ctx, t, M, 112 + i * 38, r));
        headline(ctx, k.head, 240, 150, W - M - 240, k.fg);
      }
      progress(ctx, k, d);
      ctx.fillStyle = k.fg;
      if (!k.opts.clean) { ctx.font = `600 32px ${MONO}`; typed(ctx, "ficwrapped.yansquared.com", M, 1850, r, { ja: 0.08, jy: 1.6 }); }
      else { ctx.font = `400 26px ${MONO}`; ctx.globalAlpha = 0.7; ctx.fillText("FicWrapped", M, 1850); ctx.globalAlpha = 1; }
    },
    over(ctx, k) {
      let s = STAMP[k.id]; if (!s) return;
      if (k.id === "reread" && !(k.st.reread && k.st.reread.v > 1)) s = ["NO RENEWALS", 0];
      const d = dark(k.bg);
      inkStamp(ctx, 836, 1834, [[s[0], 42]], { col: d ? CREAM : s[1] ? RED : PURPLE, rot: -0.05 + (K.rng("rot" + k.id)() - 0.5) * 0.08, border: 2, seed: "f" + k.id, maxW: 300, blend: d ? null : "multiply", alpha: d ? 0.8 : 0.92 });
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, rr, shadow) {
      const r = K.rng("panel" + x + y + w + h), notch = shadow ? 44 : 0;
      ctx.save(); ctx.shadowColor = "rgba(30,18,8,0.38)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.shadowOffsetX = 3;
      cardPath(ctx, x, y, w, h, 8, notch); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
      ctx.save(); cardPath(ctx, x, y, w, h, 8, notch); ctx.clip();
      fibres(ctx, r, x, y, w, h, Math.round(w * h / 2400), "#5a3f1c");
      hline(ctx, x, x + w, y + 38, RULE_RED, 2.5); hline(ctx, x, x + w, y + 45, RULE_RED, 1.2); vline(ctx, x + 26, y + 45, y + h, RULE_RED, 2);
      ctx.restore();
    },
    // ranked lists as a checkout card: the count stamped in the left column, the name typed on the line, a bar of typed blocks
    rank(ctx, list, y, fg, accent, o, k) {
      const items = list.slice(0, o.n), max = items[0] ? items[0].n : 1, d = fg === C.paper, r = K.rng("rank:" + (k ? k.id : "") + items.length);
      const colW = 150, ruleX = M + colW + 10, numX = ruleX + 20, nameX = numX + 58, nameW = W - M - nameX;
      const lineCol = d ? "rgba(255,255,255,0.3)" : BLUE_TABLE, red = d ? "rgba(240,150,130,0.75)" : RULE_RED;
      const head = { fandoms: "FANDOM", wfandoms: "FANDOM", ships: "RELATIONSHIP", wships: "RELATIONSHIP", characters: "CHARACTER", wchars: "CHARACTER" }[k && k.id] || "NAME";
      ctx.save(); ctx.fillStyle = fg; ctx.font = `600 24px ${MONO}`;
      typed(ctx, o.unit.toUpperCase() + "S", M + colW / 2, y + 2, r, { gap: 5, align: "center", jy: 0 }); typed(ctx, head, numX, y + 2, r, { gap: 5, jy: 0 });
      hline(ctx, M - 24, W - M + 24, y + 20, lineCol, 3); hline(ctx, M - 24, W - M + 24, y + 27, lineCol, 1.5);
      let ry = y + 28; const nameSize = Math.round(o.size * 0.82), lh = Math.round(nameSize * 1.22);
      items.forEach((x, i) => {
        ctx.font = `600 ${nameSize}px ${MONO}`; const ls = K.lines(ctx, o.label(x), nameW, 2);
        const b1 = ry + nameSize + 30, barY = b1 + (ls.length - 1) * lh + 24, rowH = barY + 20 + 30 - ry;
        ctx.fillStyle = d ? CREAM : C.hot; typed(ctx, `${i + 1}.`, numX, b1, r, { bold: 1.2 });
        ctx.fillStyle = fg; ls.forEach((l, j) => ctx.fillText(l, nameX, b1 + j * lh));
        blocks(ctx, nameX, barY, Math.max(1, Math.round(Math.floor(nameW / 22) * x.n / max)), fg, r);
        const col = d ? CREAM : i === 0 ? RED : PURPLE, cy = ry + rowH / 2;
        inkStamp(ctx, M + colW / 2 + (r() - 0.5) * 10, cy - 14, [[K.fmt(x.n), 72]], { col, rot: (r() - 0.5) * 0.12, seed: "n" + i + x.n, maxW: colW, wear: 0.6, soft: 0 });
        ctx.fillStyle = col; ctx.font = `600 22px ${MONO}`; typed(ctx, (x.n === 1 ? o.unit : o.unit + "s").toUpperCase(), M + colW / 2, cy + 40, r, { gap: 4, align: "center", jy: 0 });
        ry += rowH; hline(ctx, M - 24, W - M + 24, ry, lineCol, 1.5);
      });
      // the rest of the card is blank borrower lines, as on a card that hasn't filled up yet
      while (ry + 110 <= 1610) { ry += 110; hline(ctx, M - 24, W - M + 24, ry, lineCol, 1.5); }
      vline(ctx, ruleX, y - 26, ry, red, 2.5);
      ctx.restore();
      return ry + 20;
    },
    cards: {
      cover,
      numbers,
      wwords,
      ratings,
      months,
      reread(ctx, st, o, k) {
        const bg = K.CARDS.reread(ctx, st, o, k), v = st.reread.v;
        // a date-due slip tucked in beside the count, stamped
        ctx.save(); ctx.translate(760, 1428); ctx.rotate(0.05);
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; ctx.fillStyle = C.paper; ctx.fillRect(-200, -118, 400, 236); ctx.restore();
        hline(ctx, -200, 200, -66, RULE_RED, 2.5); for (let yy = -6; yy < 118; yy += 50) hline(ctx, -200, 200, yy, BLUE, 2);
        ctx.fillStyle = C.ink; ctx.font = `600 26px ${MONO}`; typed(ctx, "DATE DUE", 0, -80, K.rng("slip"), { gap: 6, align: "center", jy: 0 });
        inkStamp(ctx, 0, 28, v > 1 ? [["OVERDUE", 72]] : [["RETURNED", 50], ["ON TIME", 50]], { col: RED, rot: -0.1, border: 2, seed: "od" + v, maxW: 360, blend: "multiply" });
        ctx.restore();
        return bg;
      }
    }
  });
  F.STYLES.library.cards.wcover = cover;
})();
