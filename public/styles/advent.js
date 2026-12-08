/* Advent Calendar: every card is a printed cardboard advent calendar hanging from its ribbon. Numbered doors with a
   die-cut edge, a scored hinge and a half-moon thumb notch; opened doors swing out toward you showing their plain back,
   throw a shadow on the board, and the stat sits in the little box behind. The cover is a calendar front of 24 doors,
   the months twelve doors as wide as their counts, the ratings five doors as big as theirs, the reader type door 24.
   Generic advent-calendar conventions, all drawn here; no real calendar, shop or brand. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const DISP = "'Abril Fatface', 'Bricolage Grotesque', Georgia, serif";
  const BODY = "'Bricolage Grotesque', system-ui, sans-serif", SERIF = "Literata, Georgia, serif";
  const RED = "#c41f30", CHOC = "#2a1913", CREAM = "#fdf3df", MUST = "#d9962a", KRAFT = "#c4935e", SAGE = "#74a56f", SKY = "#6f9fcb", HOT = "#a3162a";
  const BACK = "#e6d5b6", BUTTER = "#fff0c8", PINK = "#f6c9c3", MINT2 = "#d3e8c9", SKY2 = "#d3e3f3", DEEP = "#140a06";
  const dark = bg => bg === C.ink || bg === C.violet;
  const disp = s => `${Math.round(s)}px ${DISP}`;
  // 700 is drawn with the 800 cut. The site's @font-face serves Bricolage 500-700 from the 600 file and 800 from the 800 file,
  // so a plain 700 would come out lighter on the site than in the reviewed design (which used the heavy cut for it).
  const body = (s, w) => `${w === 700 ? 800 : w || 400} ${Math.round(s)}px ${BODY}`;
  const ital = s => `italic ${Math.round(s)}px ${SERIF}`;
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  const NOTE_R = K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute.");
  // the largest size (down to min) at which str fits in maxW
  function fitF(ctx, str, maxW, size, f, min) { let s = size; ctx.font = f(s); while (s > (min || 20) && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = f(s); } return s; }
  // word wrap without cutting words: how many lines, and whether every word fits on a line by itself
  function wraps(ctx, str, maxW) {
    const words = String(str).split(/\s+/); let n = 1, cur = "", ok = true;
    for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // shrink a font until str wraps into at most n lines with no word cut, then give back the lines
  function fitLines(ctx, str, maxW, n, size, f, min) {
    let s = size; ctx.font = f(s);
    for (;;) { const w = wraps(ctx, str, maxW); if ((w.n <= n && w.ok) || s <= min) break; s -= 4; ctx.font = f(s); }
    return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
  function shuffled(n, r, from) { const a = Array.from({ length: n }, (_, i) => i + (from || 1)); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // printed board: short paper fibres, one small tile made once and reused
  let tile = null;
  function fibres() {
    if (tile) return tile;
    const S = 256; tile = document.createElement("canvas"); tile.width = tile.height = S;
    const g = tile.getContext("2d"), r = K.rng("advent-fibres"); g.lineCap = "round";
    for (let i = 0; i < 380; i++) {
      const x = r() * S, y = r() * S, a = r() * Math.PI * 2, l = 3 + r() * 12;
      g.strokeStyle = r() < 0.55 ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.6)"; g.lineWidth = 0.7 + r() * 1.1;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); }
    }
    return tile;
  }

  // ── the door kit ──
  // A closed door: a printed face standing a hair proud of the board, cut on three sides, scored (dashed) along the hinge,
  // a half-moon thumb notch in the free edge, and its day number. hinge: L, R or T.
  function shut(ctx, x, y, w, h, o) {
    o = o || {}; const face = o.face || CREAM, hinge = o.hinge || "L", thin = o.thin;
    ctx.save();
    ctx.fillStyle = "rgba(25,12,6,0.34)"; ctx.fillRect(x + (thin ? 3 : 5), y + (thin ? 4 : 7), w, h);
    ctx.fillStyle = face; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(x + 3, y + 3, w - 6, thin ? 2 : 3);
    ctx.fillStyle = "rgba(70,35,10,0.13)"; ctx.fillRect(x, y + h - (thin ? 3 : 6), w, thin ? 3 : 6);
    const P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cut = { L: [0, 1, 2, 3], R: [1, 0, 3, 2], T: [0, 3, 2, 1] }[hinge];
    ctx.strokeStyle = CHOC; ctx.lineJoin = "miter"; ctx.lineWidth = thin ? 2 : 3;
    ctx.beginPath(); cut.forEach((i, j) => j ? ctx.lineTo(P[i][0], P[i][1]) : ctx.moveTo(P[i][0], P[i][1])); ctx.stroke();
    ctx.setLineDash(thin ? [4, 4] : [9, 7]); ctx.lineWidth = thin ? 1.5 : 2.5;
    ctx.beginPath(); ctx.moveTo(P[cut[0]][0], P[cut[0]][1]); ctx.lineTo(P[cut[3]][0], P[cut[3]][1]); ctx.stroke(); ctx.setLineDash([]);
    if (!thin) { // the thumb notch, cut in the free edge
      const nr = Math.max(7, Math.min(13, Math.min(w, h) * 0.08)); ctx.beginPath();
      if (hinge === "L") ctx.arc(x + w, y + h / 2, nr, Math.PI / 2, Math.PI * 1.5);
      else if (hinge === "R") ctx.arc(x, y + h / 2, nr, -Math.PI / 2, Math.PI / 2);
      else ctx.arc(x + w / 2, y + h, nr, Math.PI, Math.PI * 2);
      ctx.closePath(); ctx.fillStyle = "rgba(25,12,6,0.6)"; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    }
    if (o.num != null) {
      const str = String(o.num), s = o.size || Math.min(w * 0.6, h * 0.56);
      ctx.fillStyle = o.ink || RED; ctx.textAlign = "center";
      ctx.font = s < 40 ? body(s, 800) : disp(s);
      ctx.fillText(str, x + w / 2 + (o.dx || 0), o.ny != null ? o.ny : y + h / 2 + s * 0.36, w - 12);
      ctx.textAlign = "left";
    }
    ctx.restore();
  }
  // the box behind an opened door: its inside colour, the board's top edge throwing a shadow in, the cut edge round it
  function hole(ctx, x, y, w, h, inside, thin) {
    ctx.save();
    ctx.fillStyle = inside; ctx.fillRect(x, y, w, h);
    const d = Math.min(thin ? 10 : 30, h * 0.2), e = Math.min(thin ? 6 : 22, w * 0.12);
    let g = ctx.createLinearGradient(0, y, 0, y + d); g.addColorStop(0, "rgba(20,8,4,0.55)"); g.addColorStop(1, "rgba(20,8,4,0)");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, d);
    g = ctx.createLinearGradient(x, 0, x + e, 0); g.addColorStop(0, "rgba(20,8,4,0.3)"); g.addColorStop(1, "rgba(20,8,4,0)");
    ctx.fillStyle = g; ctx.fillRect(x, y, e, h);
    ctx.strokeStyle = CHOC; ctx.lineWidth = thin ? 2 : 3; ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }
  // the door swung out toward us on its hinge: a foreshortened panel (its free edge, nearer to us, a little longer) showing
  // the plain back, shaded toward the fold, with its shadow on the board. side L: hinged on the hole's left edge, R, T.
  function flapPts(x, y, w, h, sd, f) {
    const p = Math.min(f * 0.26, 16);
    if (sd === "L") return [[x, y], [x - f, y - p], [x - f, y + h + p], [x, y + h]];
    if (sd === "R") return [[x + w, y], [x + w + f, y - p], [x + w + f, y + h + p], [x + w, y + h]];
    return [[x, y], [x - p, y - f], [x + w + p, y - f], [x + w, y]];
  }
  function flap(ctx, x, y, w, h, sd, f, back, thin) {
    const pts = flapPts(x, y, w, h, sd, f), dx = sd === "L" ? -1 : sd === "R" ? 1 : 0.7, dy = sd === "T" ? 0.25 : 0.32, sh = thin ? 4 : 12;
    ctx.save();
    ctx.fillStyle = "rgba(25,12,6,0.15)"; poly(ctx, pts.map(([a, b]) => [a + dx * sh * 2, b + dy * sh * 2])); ctx.fill();
    ctx.fillStyle = "rgba(25,12,6,0.24)"; poly(ctx, pts.map(([a, b]) => [a + dx * sh, b + dy * sh])); ctx.fill();
    const [ax, ay] = pts[0], [bx, by] = pts[1], g = ctx.createLinearGradient(sd === "T" ? 0 : ax, sd === "T" ? ay : 0, sd === "T" ? 0 : bx, sd === "T" ? by : 0);
    back = back || BACK; g.addColorStop(0, K.mix(back, "#4a3020", 0.4)); g.addColorStop(0.3, K.mix(back, "#4a3020", 0.14)); g.addColorStop(1, back);
    ctx.fillStyle = g; poly(ctx, pts); ctx.fill();
    ctx.strokeStyle = CHOC; ctx.lineWidth = thin ? 2 : 3; ctx.lineJoin = "round"; ctx.stroke();
    if (!thin) { // the fold: a pale crease just off the hinge
      ctx.strokeStyle = "rgba(255,250,240,0.55)"; ctx.lineWidth = 2; ctx.beginPath();
      if (sd === "L") { ctx.moveTo(x - 5, y + 3); ctx.lineTo(x - 5, y + h - 3); } else if (sd === "R") { ctx.moveTo(x + w + 5, y + 3); ctx.lineTo(x + w + 5, y + h - 3); } else { ctx.moveTo(x + 3, y - 5); ctx.lineTo(x + w - 3, y - 5); }
      ctx.stroke();
    }
    ctx.restore();
  }
  // a whole opened door (box, then flap); LR is a pair of double doors
  function opened(ctx, x, y, w, h, o) {
    o = o || {}; const sd = o.side || "L", f = o.f == null ? Math.min(60, Math.max(18, (sd === "T" ? h : w) * 0.22)) : o.f;
    hole(ctx, x, y, w, h, o.inside || CHOC, o.thin);
    (sd === "LR" ? ["L", "R"] : [sd]).forEach(s => flap(ctx, x, y, w, h, s, f, o.back, o.thin));
  }
  const flaps = (ctx, late) => late.forEach(([x, y, w, h, sd, f]) => (sd === "LR" ? ["L", "R"] : [sd]).forEach(s => flap(ctx, x, y, w, h, s, f)));
  // an opened door holding one number and what it counts (flap drawn later, so neighbours never cover it)
  function statDoor(ctx, late, x, y, w, h, v, label, o) {
    o = o || {}; const ink = o.ink || CHOC, ls0 = o.ls || 32;
    hole(ctx, x, y, w, h, o.inside || BUTTER);
    late.push([x, y, w, h, o.side || "L", o.f == null ? 50 : o.f]);
    ctx.save(); ctx.fillStyle = ink; ctx.textAlign = "center";
    ctx.font = body(ls0, 700); const ls = label ? K.lines(ctx, label, w - 40, o.n || 2) : [], lh = Math.round(ls0 * 1.18);
    const vs = fitF(ctx, v, w - 44, o.size || Math.min(h * 0.5 - ls.length * lh * 0.3, 150), disp, 28);
    const cap = vs * 0.7, block = cap + (ls.length ? 22 + ls.length * lh : 0), top = y + (h - block) / 2 + 6;
    ctx.font = disp(vs); ctx.fillText(v, x + w / 2, top + cap);
    ctx.font = body(ls0, 700); ls.forEach((l, i) => ctx.fillText(l, x + w / 2, top + cap + 22 + lh * 0.8 + i * lh));
    ctx.restore();
  }
  // a notched ribbon, the bars of the ranked lists
  function ribbon(ctx, x, y, w, h, col) {
    const n = Math.min(h * 0.55, w * 0.4);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - n, y + h / 2); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  }
  // lay a mosaic of doors on a 6-column grid: cells [col, row, cols, rows]
  function grid(y0, rh, gap) { const cw = (W - 2 * M - 5 * gap) / 6; return ([c, r, w, h]) => [M + c * (cw + gap), y0 + r * (rh + gap), w * cw + (w - 1) * gap, h * rh + (h - 1) * gap]; }
  const FACES = [CREAM, CREAM, CREAM, BUTTER, PINK, MINT2, SKY2];
  const face = r => FACES[Math.floor(r() * FACES.length)];
  function note(ctx, str, col, y) { ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = col === CREAM ? 1 : 0.85; ctx.font = body(28); K.text(ctx, str, M, y || 1650, W - 2 * M, 38, 2); ctx.restore(); }
  // the rest of the board: a row of shut doors with their day numbers across the band y0..y1 (left out when it won't fit)
  function shutRow(ctx, r, y0, y1) {
    const h = Math.min(190, y1 - y0); if (h < 110) return;
    const n = r() < 0.5 ? 4 : 5, gp = 22, ws = Array.from({ length: n }, () => 0.7 + r() * 0.8), tot = ws.reduce((s, v) => s + v, 0), avail = W - 2 * M - (n - 1) * gp, nums = shuffled(24, r);
    let x = M;
    ws.forEach((v, i) => { const w = avail * v / tot; shut(ctx, x, y0, w, h, { num: nums[i], face: face(r), hinge: r() < 0.5 ? "L" : "R", size: Math.min(h * 0.5, w * 0.5, 84) }); x += w + gp; });
  }

  // ── the board ──
  // the calendar hangs from a ribbon looped through a punched hole at the top
  function hanger(ctx, k) {
    const cx = W / 2, hy = 46, col = k.bg === C.violet ? CREAM : RED;
    ctx.save(); ctx.lineCap = "butt";
    ctx.strokeStyle = "rgba(25,12,6,0.3)"; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(cx - 52, -4); ctx.lineTo(cx - 7, hy + 4); ctx.moveTo(cx + 46, -4); ctx.lineTo(cx + 11, hy + 4); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(cx - 58, -6); ctx.lineTo(cx - 9, hy); ctx.moveTo(cx + 40, -6); ctx.lineTo(cx + 7, hy); ctx.stroke();
    ctx.strokeStyle = "rgba(25,12,6,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 52, -6); ctx.lineTo(cx - 4, hy - 2); ctx.moveTo(cx + 34, -6); ctx.lineTo(cx + 2, hy - 2); ctx.stroke();
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(cx, hy, 17, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = CHOC; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = DEEP; ctx.beginPath(); ctx.arc(cx, hy, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // progress: a row of little doors, the ones up to this card opened
  function progress(ctx, k) {
    const n = Math.max(1, k.total), gap = 16, s = Math.min(50, (W - 2 * M - 60 - (n - 1) * gap) / n), x0 = W / 2 - (n * s + (n - 1) * gap) / 2 + 6, y = 88;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (s + gap);
      if (i <= k.idx) { hole(ctx, x, y, s, s, i === k.idx ? (k.bg === C.violet ? MUST : RED) : DEEP, true); flap(ctx, x, y, s, s, "L", 11, BACK, true); }
      else shut(ctx, x, y, s, s, { num: i + 1, size: Math.round(s * 0.5), thin: true });
    }
  }

  // ── cards ──
  // the cover: a calendar front of 24 doors in a few sizes with the numbers shuffled; the big one is flung open on the year
  const FRONT = [[0, 0, 1, 1], [1, 0, 1, 1], [2, 0, 2, 1], [4, 0, 1, 1], [5, 0, 1, 1], [0, 1, 2, 1], [2, 1, 1, 1], [3, 1, 1, 1], [4, 1, 2, 1],
    [0, 2, 6, 3, "big"],
    [0, 5, 2, 2, 0], [2, 5, 1, 1], [3, 5, 1, 2], [4, 5, 2, 2], [2, 6, 1, 1], [0, 7, 2, 1], [2, 7, 2, 2, 1], [4, 7, 1, 1], [5, 7, 1, 1],
    [0, 8, 1, 1], [1, 8, 1, 2], [4, 8, 2, 2, 2], [0, 9, 1, 1], [2, 9, 2, 1]];
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", r = k.rnd, cx = W / 2;
    ctx.textAlign = "center"; ctx.fillStyle = CREAM;
    const nm = o.user ? `${o.user}'s` : "Your"; fitF(ctx, nm, W - 2 * M, 70, disp, 30); ctx.fillText(nm, cx, 300, W - 2 * M);
    ctx.textAlign = "left";
    const rect = grid(340, 122, 18), nums = shuffled(23, r);
    const stats = [[K.fmt(st.works), writer ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "fic" : "fics")], [K.fmt(st.words), st.words === 1 ? "word" : "words"], [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"]];
    const SIDE = ["L", "T", "R"], late = [];
    let q = 0;
    FRONT.forEach(d => {
      const [x, y, w, h] = rect(d), role = d[4];
      if (role === "big") {
        hole(ctx, x, y, w, h, BUTTER); late.push([x, y, w, h, "LR", 62]);
        const yr = st.year === "all" ? "Ever" : String(st.year), sub = writer ? "on AO3, written." : "on AO3, wrapped.";
        ctx.fillStyle = RED; ctx.textAlign = "center"; fitF(ctx, yr, w - 120, 270, disp, 120); ctx.fillText(yr, x + w / 2, y + 268);
        ctx.fillStyle = CHOC; fitF(ctx, sub, w - 120, 58, disp, 36); ctx.fillText(sub, x + w / 2, y + h - 40);
        ctx.textAlign = "left";
      } else if (role != null) {
        const [v, u] = stats[role];
        hole(ctx, x, y, w, h, CHOC); late.push([x, y, w, h, SIDE[role], SIDE[role] === "T" ? 34 : 56]);
        ctx.fillStyle = CREAM; ctx.textAlign = "center";
        const s = fitF(ctx, v, w - 44, 104, disp, 34); ctx.fillText(v, x + w / 2, y + h / 2 + s * 0.22);
        ctx.font = body(34, 700); ctx.fillText(u, x + w / 2, y + h / 2 + s * 0.22 + 52, w - 30); ctx.textAlign = "left";
      } else shut(ctx, x, y, w, h, { num: nums[q++], face: face(r), hinge: r() < 0.5 ? "L" : "R", size: Math.min(h * 0.56, 70) });
    });
    flaps(ctx, late);
    return C.violet;
  }

  // the numbers: a mosaic of doors, the big count behind the biggest, the others behind four more; the rest stay shut
  const TALLY = [[0, 0, 4, 4, "big"], [4, 0, 1, 1], [5, 0, 1, 1], [4, 1, 2, 2, 1, "R"], [4, 3, 1, 1], [5, 3, 1, 1], [0, 4, 4, 2, 0, "L"], [4, 4, 2, 2],
    [0, 6, 1, 1], [1, 6, 1, 1], [2, 6, 2, 2, 2, "L"], [4, 6, 2, 2, 3, "R"], [0, 7, 2, 1]];
  function tally(ctx, k, top, big, unit, rows, foot) {
    const r = k.rnd, rect = grid(290, 140, 18), nums = shuffled(8, r, 2), late = [], INS = [PINK, MINT2, SKY2, CREAM];
    let q = 0;
    TALLY.forEach(d => {
      const [x, y, w, h] = rect(d), role = d[4];
      if (role === "big") {
        hole(ctx, x, y, w, h, BUTTER); late.push([x, y, w, h, "L", 60]);
        ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = CHOC; ctx.font = body(46, 700); ctx.fillText(top, x + w / 2, y + 100);
        ctx.fillStyle = RED; const s = fitF(ctx, big, w - 70, 290, disp, 80); ctx.fillText(big, x + w / 2, y + 140 + (h - 270) / 2 + s * 0.36);
        ctx.fillStyle = CHOC; fitF(ctx, unit, w - 60, 46, s2 => body(s2, 700), 28); ctx.fillText(unit, x + w / 2, y + h - 60); ctx.restore();
      } else if (role != null) { const [a, b] = rows[role]; statDoor(ctx, late, x, y, w, h, a, b, { inside: INS[role], side: d[5], f: d[5] === "L" && d[0] ? 40 : 56, ls: 30 }); }
      else shut(ctx, x, y, w, h, { num: nums[q++], face: face(r), hinge: d[0] === 0 ? "R" : "L", size: Math.min(h * 0.5, w * 0.5, 80) });
    });
    flaps(ctx, late);
    note(ctx, foot, CREAM, 1640);
    return C.ink;
  }
  function numbers(ctx, st, o, k) {
    return tally(ctx, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels > 1 ? "novels' worth" : "novel's worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]], NOTE_R);
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    return tally(ctx, k, "You wrote", K.fmt(st.words), all ? "words on AO3" : `words in ${st.year}`,
      [[K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels > 1 ? "novels' worth" : "novel's worth"],
        [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
      all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // the months: four rows of three doors; a row is as tall as its three months together, a door as wide as its own count
  // (with a floor, so an empty month still fits its name). Months with fics are open, the flap swung wider the bigger the
  // month; empty months stay shut and say so; the biggest is red inside.
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
    ctx.fillStyle = CHOC; F.STYLES.advent.heading(ctx, "Your reading year", 330, k, true);
    const sub = `${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`; fitF(ctx, sub, W - 2 * M, 42, ital, 36); K.text(ctx, sub, M, 420, W - 2 * M, 54, 2);
    const max = Math.max(1, ...ms), gx = 46, gy = 44, top = 556, bot = 1590;
    const rows = [0, 1, 2, 3].map(q => ms.slice(q * 3, q * 3 + 3)), sums = rows.map(a => a.reduce((s, n) => s + n, 0)), tot = sums.reduce((s, n) => s + n, 0);
    const minH = 180, hs = sums.map(s => minH + (bot - top - 3 * gy - 4 * minH) * (tot ? s / tot : 0.25));
    const late = []; let y = top;
    rows.forEach((row, q) => {
      const minW = 200, avail = W - 2 * M - 2 * gx, rs = sums[q], h = hs[q];
      const ws = row.map(n => rs ? minW + (avail - 3 * minW) * n / rs : avail / 3);
      let x = M;
      row.forEach((n, j) => {
        const i = q * 3 + j, w = ws[j];
        if (n) {
          const sd = j === 0 ? "L" : j === 2 ? "R" : "T", fr = n / max, f = sd === "T" ? 18 + 22 * fr : 30 + 40 * fr;
          hole(ctx, x, y, w, h, i === b ? RED : CHOC); late.push([x, y, w, h, sd, f]);
          ctx.fillStyle = CREAM; ctx.font = body(30, 700); ctx.fillText(K.MONTHS_LONG[i], x + 24, y + 54, w - 104);
          ctx.fillStyle = i === b ? BUTTER : PINK; ctx.font = disp(46); ctx.textAlign = "right"; ctx.fillText(String(i + 1), x + w - 18, y + 60); ctx.textAlign = "left"; ctx.fillStyle = CREAM; // the day number, printed inside the box too
          const cs = Math.min(110, Math.max(56, h * 0.42)), unit = n === 1 ? " fic" : " fics";
          fitF(ctx, K.fmt(n), w - 130, cs, disp, 40); const nw = ctx.measureText(K.fmt(n)).width; ctx.fillText(K.fmt(n), x + 22, y + h - 28);
          ctx.font = body(28, 600); ctx.fillText(unit, x + 28 + nw, y + h - 30);
        } else {
          // an empty month stays shut and says so. Its day number sits small in the corner, as on the open doors, so the one
          // big numeral on every door is that month's count (a muted 0 here); a big door number read like a count.
          shut(ctx, x, y, w, h, { hinge: j === 2 ? "R" : "L" });
          const dn = String(i + 1); ctx.fillStyle = RED; ctx.font = disp(40); const dw = ctx.measureText(dn).width;
          ctx.textAlign = "right"; ctx.fillText(dn, x + w - 18, y + 50); ctx.textAlign = "left";
          ctx.fillStyle = CHOC; fitF(ctx, K.MONTHS_LONG[i], w - 50 - dw, 28, s => body(s, 700), 20); ctx.fillText(K.MONTHS_LONG[i], x + 22, y + 46, w - 50 - dw);
          const zs = Math.min(76, Math.max(40, (h - 112) / 0.72));
          ctx.fillStyle = "#8a7462"; ctx.font = disp(zs); ctx.textAlign = "center"; ctx.fillText("0", x + w / 2, y + 60 + (h - 110 - zs * 0.72) / 2 + zs * 0.72);
          ctx.fillStyle = CHOC; ctx.font = body(24, 600); ctx.fillText("fics · still shut", x + w / 2, y + h - 22, w - 30); ctx.textAlign = "left";
        }
        x += w + gx;
      });
      y += h + gy;
    });
    flaps(ctx, late);
    note(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), CHOC);
    return C.coral;
  }

  // squarified treemap: rects with areas in proportion to v, packed into x, y, w, h (items sorted biggest first)
  function worst(row, side, sc) { const a = row.map(it => it.v * sc), s = a.reduce((p, q) => p + q, 0); return Math.max(side * side * Math.max(...a) / (s * s), s * s / (side * side * Math.min(...a))); }
  function squarify(items, x, y, w, h) {
    const out = []; let rest = items.slice();
    while (rest.length) {
      const side = Math.min(w, h), sc = w * h / rest.reduce((s, it) => s + it.v, 0);
      let row = [rest[0]];
      for (let i = 1; i < rest.length; i++) { const nr = row.concat(rest[i]); if (worst(nr, side, sc) <= worst(row, side, sc)) row = nr; else break; }
      const thick = row.reduce((s, it) => s + it.v, 0) * sc / side; let off = 0;
      row.forEach(it => { const len = it.v * sc / thick; out.push(w >= h ? { it, x, y: y + off, w: thick, h: len } : { it, x: x + off, y, w: len, h: thick }); off += len; });
      if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
      rest = rest.slice(row.length);
    }
    return out;
  }
  // the ratings: the ratings you read are opened doors as big as their counts, packed like a calendar front; the ones you
  // never read are low shut doors in a row along the bottom (or, if nothing has a rating, five equal shut doors)
  const RIN = { "General Audiences": "#b4dca9", "Teen And Up Audiences": "#f6e3a9", "Mature": "#f7bf93", "Explicit": "#f3a3a0", "Not Rated": "#d3dbe6" };
  const RCODE = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  function zeroDoor(ctx, x, y, w, h, r, unit, hinge) {
    const name = K.RSHORT[r.name] || r.name, code = RCODE[r.name] || "", str = `0 ${unit}s · still shut`;
    if (w >= 380) { // wide and low: the letter on the left, the words beside it
      const s = Math.min(h * 0.56, 72);
      shut(ctx, x, y, w, h, { num: code, size: s, ny: y + h / 2 + s * 0.36, dx: -w / 2 + s * 0.75 + 18, hinge });
      ctx.fillStyle = CHOC; const tx = x + s * 1.5 + 40; ctx.font = body(30, 700); ctx.fillText(name, tx, y + h / 2 - 6, x + w - 30 - tx);
      ctx.font = body(25, 600); ctx.fillText(str, tx, y + h / 2 + 30, x + w - 30 - tx);
    } else { // narrow: the letter on top, the words under it
      const s = Math.min(h * 0.4, w * 0.3, 70), ny = y + 22 + s * 0.74;
      shut(ctx, x, y, w, h, { num: code, size: s, ny, hinge });
      ctx.fillStyle = CHOC; ctx.textAlign = "center"; ctx.font = body(25, 700); ctx.fillText(name, x + w / 2, ny + 40, w - 28);
      ctx.font = body(21, 600); ctx.fillText(str, x + w / 2, ny + 70, w - 28); ctx.textAlign = "left";
    }
  }
  function ratings(ctx, st, o, k) {
    const base = st.kind === "writer" ? st.matched : st.works, unit = st.kind === "writer" ? "work" : "fic";
    ctx.fillStyle = CREAM; F.STYLES.advent.heading(ctx, "How spicy was your year?", 330, k, false);
    const on = st.ratings.filter(r => r.n), off = on.length ? st.ratings.filter(r => !r.n) : [], tot = Math.max(1, on.reduce((s, r) => s + r.n, 0));
    const X0 = M, Y0 = 560, X1 = W - M, Y1 = 1470, g = 15, late = [], zh = off.length ? ((X1 - X0 - 2 * g - (off.length - 1) * 24) / off.length >= 380 ? 124 : 176) : 0;
    const items = (on.length ? on : st.ratings).map(r => ({ r, v: on.length ? Math.max(r.n, tot * 0.08) : 1 })).sort((a, b) => b.v - a.v);
    squarify(items, X0, Y0, X1 - X0, Y1 - Y0 - (zh ? zh + 24 : 0)).forEach(({ it, x, y, w, h }) => {
      x += g; y += g; w -= 2 * g; h -= 2 * g;
      const r = it.r, pct = base ? Math.round(r.n / base * 100) : 0, name = K.RSHORT[r.name] || r.name, code = RCODE[r.name] || "";
      if (r.n) {
        const sd = x - X0 < 30 ? "L" : X1 - (x + w) < 30 ? "R" : y - Y0 < 30 ? "T" : "L", f = sd === "T" ? Math.min(26, h * 0.2) : (sd === "L" && x - X0 >= 30) ? 24 : 54;
        hole(ctx, x, y, w, h, RIN[r.name] || CREAM); late.push([x, y, w, h, sd, f]);
        const sz = Math.max(0.55, Math.min(1.4, Math.min(w / 300, h / 260)));
        ctx.fillStyle = CHOC; ctx.font = body(34 * sz, 700); ctx.fillText(name, x + 24, y + 30 + 34 * sz, w - 48 - 40 * sz);
        ctx.font = body(24 * sz + 4, 800); ctx.globalAlpha = 0.8; ctx.textAlign = "right"; ctx.fillText(code, x + w - 20, y + 26 + 28 * sz); ctx.textAlign = "left"; ctx.globalAlpha = 1;
        fitF(ctx, `${pct}%`, w - 48, 150 * sz, disp, 40); ctx.fillText(`${pct}%`, x + 22, y + h - 30 - 40 * sz);
        ctx.font = body(30 * sz + 2, 600); ctx.fillText(plural(r.n, unit), x + 26, y + h - 26, w - 48);
      } else zeroDoor(ctx, x, y, w, h, r, unit, "L");
    });
    off.forEach((r, i, a) => { const dw = (X1 - X0 - 2 * g - (a.length - 1) * 24) / a.length; zeroDoor(ctx, X0 + g + i * (dw + 24), Y1 - g - zh, dw, zh, r, unit, i % 2 ? "R" : "L"); });
    flaps(ctx, late);
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("    ");
    if (cats) { ctx.fillStyle = CREAM; ctx.font = ital(40); ctx.fillText("Categories", M, 1560); ctx.font = body(42, 700); K.text(ctx, cats, M, 1624, W - 2 * M, 54, 2); }
    return C.ink;
  }

  // the tags: each tag on its own door, as big as how often it came up; the three biggest are open
  function tags(ctx, st, o, k) {
    ctx.fillStyle = CHOC; F.STYLES.advent.heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.font = ital(40); ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 420, W - 2 * M);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), maxW = W - 2 * M, gap = 22, pad = 30, r = k.rnd;
    const doors = list.map((t, i) => {
      let s = Math.round(30 + 32 * Math.sqrt(t.n / max)); ctx.font = body(s, i < 3 ? 800 : 700);
      const lim = maxW - 2 * pad - 30; let lb = t.name;
      while (s > 30 && ctx.measureText(lb).width > lim) { s -= 2; ctx.font = body(s, i < 3 ? 800 : 700); } // a long tag shrinks before it is cut
      if (ctx.measureText(lb).width > lim) { while (lb.length > 1 && ctx.measureText(lb + "…").width > lim) lb = lb.slice(0, -1); lb = lb.trimEnd() + "…"; }
      return { i, s, lb, w: ctx.measureText(lb).width + 2 * pad + 30, h: Math.round(s * 1.9 + 14), face: face(r), hinge: r() < 0.5 ? "L" : "R" };
    });
    const rows = []; let cur = [], cw = 0;
    doors.forEach(d => { if (cur.length && cw + gap + d.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + d.w; cur.push(d); });
    if (cur.length) rows.push(cur);
    let y = 500, drawn = 0; const late = [];
    for (const row of rows) {
      const rh = Math.max(...row.map(d => d.h)); if (y + rh > 1700) break;
      drawn += row.length;
      const used = row.reduce((s, d) => s + d.w, 0) + gap * (row.length - 1), extra = (maxW - used) / row.length;
      const grow = row === rows[rows.length - 1] ? Math.min(extra, 70) : extra;
      let x = M;
      row.forEach(d => {
        const w = d.w + grow, open = d.i < 3;
        if (open) { hole(ctx, x, y, w, rh, CHOC); late.push([x, y, w, rh, "T", 24]); }
        else shut(ctx, x, y, w, rh, { face: d.face, hinge: d.hinge });
        ctx.font = body(22, 800); ctx.fillStyle = open ? PINK : HOT; ctx.fillText(String(d.i + 1), x + (d.hinge === "R" && !open ? w - 34 : 14), y + 30);
        ctx.fillStyle = open ? CREAM : CHOC; ctx.font = body(d.s, open ? 800 : 700); ctx.textAlign = "center"; ctx.fillText(d.lb, x + w / 2, y + rh / 2 + d.s * 0.36 + 4, w - 40); ctx.textAlign = "left";
        x += w + gap;
      });
      y += rh + 46;
    }
    // a short list leaves the places no tag filled shut, in full rows, as far down the board as they fit
    const left = 14 - list.length, dh = 150;
    if (drawn === list.length && left > 0 && y + dh <= 1700) {
      const nr = Math.ceil(left / 5), per = Math.ceil(left / nr); let num = list.length + 1;
      while (num <= 14 && y + dh <= 1700) {
        const cnt = Math.min(per, 15 - num), dw = (maxW - (cnt - 1) * gap) / cnt;
        for (let c = 0; c < cnt; c++, num++) {
          const x = M + c * (dw + gap); shut(ctx, x, y, dw, dh, { num, face: face(r), hinge: c % 2 ? "R" : "L", size: 60, ny: y + 82 });
          ctx.fillStyle = CHOC; ctx.font = body(22, 600); ctx.textAlign = "center"; ctx.fillText("still shut", x + dw / 2, y + dh - 24, dw - 24); ctx.textAlign = "left";
        }
        y += dh + 30;
      }
    }
    flaps(ctx, late);
    return C.lilac;
  }

  // the reader type is the big door 24
  function medallion(ctx, x, y, r, str) {
    ctx.save();
    ctx.fillStyle = "rgba(25,12,6,0.3)"; ctx.beginPath(); ctx.arc(x + 5, y + 7, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = CHOC; ctx.lineWidth = 3; ctx.stroke();
    ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r - 10, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = RED; ctx.textAlign = "center"; ctx.font = disp(r * 1.05); ctx.fillText(str, x, y + r * 0.37); ctx.restore();
  }
  function type(ctx, st, o, k) {
    const t = st.type, cx = W / 2, name = t.name.replace(/^The /, ""), x = M, y = 430, w = W - 2 * M, h = 990, late = [];
    ctx.fillStyle = CHOC; ctx.textAlign = "center"; ctx.font = body(46, 700); ctx.fillText(st.kind === "writer" ? "Your writer type" : "Your reader type", cx, 318);
    hole(ctx, x, y, w, h, RED); late.push([x, y, w, h, "LR", 64]);
    // "The", the name, the line, centred in the door below the medallion
    const { s, ls } = fitLines(ctx, name, w - 130, 3, 124, disp, 64), lh = s * 1.04;
    ctx.font = ital(44); const tl = K.lines(ctx, t.line, w - 130, 4);
    const nameY = 70 + s * 0.78, lineY = nameY + (ls.length - 1) * lh + 110, block = lineY + (tl.length - 1) * 60 + 14;
    const top = y + 70 + Math.max(30, (h - 70 - block) / 2);
    ctx.fillStyle = CREAM; ctx.font = ital(54); ctx.fillText("The", cx, top + 40);
    ctx.font = disp(s); ls.forEach((l, i) => ctx.fillText(l, cx, top + nameY + i * lh, w - 110));
    ctx.font = ital(44); tl.forEach((l, i) => ctx.fillText(l, cx, top + lineY + i * 60));
    flaps(ctx, late); medallion(ctx, cx, y, 62, "24");
    if (t.traits.length) { ctx.fillStyle = CHOC; ctx.font = body(36, 700); ctx.fillText("With a side of:", cx, y + h + 82); ctx.font = body(40, 800); K.lines(ctx, t.traits.join(" · "), W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, cx, y + h + 136 + i * 50)); }
    ctx.textAlign = "left";
    return C.coral;
  }

  // a work behind an opened door: its title, then the lines under it; returns the door's foot
  function workDoor(ctx, late, y, title, sub, inside) {
    const x = M, w = W - 2 * M; ctx.font = ital(58); const tl = K.lines(ctx, title, w - 110, 3);
    const subs = sub.filter(s => s && s[0]), h = 92 + tl.length * 70 + subs.length * 50 + 40;
    hole(ctx, x, y, w, h, inside || BUTTER); late.push([x, y, w, h, "L", 56]);
    ctx.fillStyle = CHOC; ctx.font = ital(58); tl.forEach((l, i) => ctx.fillText(l, x + 52, y + 100 + i * 70));
    let yy = y + 100 + (tl.length - 1) * 70 + 62;
    subs.forEach(([str, col, f]) => { ctx.fillStyle = col || CHOC; ctx.font = f || body(36); K.text(ctx, str, x + 52, yy, w - 104, 46, 1); yy += 50; });
    return y + h;
  }
  function reread(ctx, st, o, k) {
    const w = st.reread, late = [];
    ctx.fillStyle = CREAM; F.STYLES.advent.heading(ctx, "The one you couldn't put down", 330, k, false);
    const yb = workDoor(ctx, late, 540, w.t, [["by " + w.a.join(", ")], [(w.f || []).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", "), RED, body(36, 700)], [`${K.fmt(w.w)} words`, CHOC, body(32)]]);
    flaps(ctx, late);
    // a little board of 24 doors, one opened for every visit (the latest one mustard inside), the rest still shut
    const v = Math.max(1, w.v), n = Math.min(24, v), cols = 8, gp = 16, dw = (W - 2 * M - (cols - 1) * gp) / cols, gy = yb + 70;
    const dh = Math.max(64, Math.min(96, (1700 - gy - 60 - 140 - 95 - 2 * gp) / 3)), small = [];
    for (let i = 0; i < 24; i++) {
      const x = M + (i % cols) * (dw + gp), yy = gy + Math.floor(i / cols) * (dh + gp);
      if (i < n) { hole(ctx, x, yy, dw, dh, i === n - 1 ? MUST : DEEP, true); small.push([x, yy]); }
      else shut(ctx, x, yy, dw, dh, { num: i + 1, size: Math.min(44, dh * 0.5), thin: true });
    }
    small.forEach(([x, yy]) => flap(ctx, x, yy, dw, dh, "L", 18, BACK, true));
    const by = gy + 3 * dh + 2 * gp + 60, str = `${K.fmt(w.v)}×`;
    ctx.fillStyle = CREAM; const s = fitF(ctx, str, W - 2 * M, 200, disp, 80); ctx.fillText(str, M, by + s * 0.7);
    ctx.font = body(46, 700); ctx.fillText(w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", M, by + s * 0.7 + 92, W - 2 * M);
    return C.violet;
  }
  function longhaul(ctx, st, o, k) {
    const w = st.longest, late = [];
    ctx.fillStyle = CHOC; F.STYLES.advent.heading(ctx, "The long haul", 330, k, true);
    ctx.font = ital(40); ctx.fillText(st.year === "all" ? "Your longest fic" : "Your longest fic this year", M, 420);
    // the longest fic behind a long door: the word count, the title
    const x = M, y = 480, dw = W - 2 * M; ctx.font = ital(50); const tl = K.lines(ctx, w.t, dw - 100, 2), h = 360 + tl.length * 60 + 60;
    hole(ctx, x, y, dw, h, CHOC); late.push([x, y, dw, h, "L", 56]);
    ctx.fillStyle = CREAM; const s = fitF(ctx, K.fmt(w.w), dw - 100, 220, disp, 90); ctx.fillText(K.fmt(w.w), x + 46, y + 50 + s * 0.74);
    ctx.font = body(46, 700); ctx.fillText("words", x + 50, y + 80 + s * 0.74 + 46);
    ctx.font = ital(50); tl.forEach((l, i) => ctx.fillText(l, x + 50, y + 80 + s * 0.74 + 140 + i * 60));
    ctx.globalAlpha = 0.85; ctx.font = body(34); K.text(ctx, "by " + w.a.join(", "), x + 50, y + 80 + s * 0.74 + 140 + (tl.length - 1) * 60 + 56, dw - 100, 44, 1); ctx.globalAlpha = 1;
    // three more doors: still in progress, oneshots, the average fic
    const y2 = y + h + 64, gw = (dw - 2 * 46) / 3, gh = 380;
    statDoor(ctx, late, x, y2, gw, gh, `${Math.round(st.wipShare * 100)}%`, "still works in progress. Brave.", { inside: CREAM, side: "L", f: 54, ls: 28, n: 3 });
    statDoor(ctx, late, x + gw + 46, y2, gw, gh, K.fmt(st.oneshots), st.oneshots === 1 ? "oneshot" : "oneshots", { inside: PINK, side: "T", f: 30, ls: 28 });
    statDoor(ctx, late, x + 2 * (gw + 46), y2, gw, gh, K.fmt(st.avgWords), "words in the average fic", { inside: MINT2, side: "R", f: 54, ls: 28, n: 3 });
    // the rest of the board: a row of doors still shut, with their day numbers
    shutRow(ctx, k.rnd, y2 + gh + 56, 1700);
    flaps(ctx, late);
    return C.sun;
  }

  // the summary: everything behind one big double door, the totals behind four small ones
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", late = [], x = M, y = 330, w = W - 2 * M, h = 960;
    ctx.fillStyle = CHOC; ctx.font = ital(44); ctx.fillText(writer ? (st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`), M, 288, W - 2 * M);
    hole(ctx, x, y, w, h, CREAM); late.push([x, y, w, h, "LR", 60]);
    let yy = y + 96; const L = x + 44, R = x + w - 44, kw = 290;
    // rows stop well above the rule; a row that runs short of room gets fewer lines (and an ellipsis)
    const lim = y + h - 252;
    const row = (key, v, col) => {
      if (!v || yy > lim) return; ctx.fillStyle = CHOC; ctx.font = body(30, 800); ctx.fillText(key, L, yy);
      ctx.fillStyle = col || HOT; ctx.font = body(34, 400); const ny = K.text(ctx, v, L + kw, yy, R - L - kw, 44, Math.min(3, 1 + Math.floor((lim - yy) / 44))); yy = Math.max(ny, yy + 44) + 26;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "", CHOC);
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.fillStyle = CHOC; ctx.fillRect(L, y + h - 214, R - L, 4);
    const nm = `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`; fitF(ctx, nm, R - L, 66, disp, 34); ctx.fillText(nm, L, y + h - 118, R - L);
    ctx.font = ital(36); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L, y + h - 56, R - L);
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    const gw = (W - 2 * M - 3 * 30) / 4, gy = y + h + 64, INS = [BUTTER, PINK, MINT2, SKY2];
    stats.forEach(([a, b], i) => {
      const gx = M + i * (gw + 30); hole(ctx, gx, gy, gw, 280, INS[i]); late.push([gx, gy, gw, 280, "T", 26]);
      ctx.fillStyle = CHOC; ctx.textAlign = "center"; ctx.font = body(28, 700); ctx.fillText(a, gx + gw / 2, gy + 80, gw - 24);
      fitF(ctx, b, gw - 30, 78, disp, 30); ctx.fillText(b, gx + gw / 2, gy + 200); ctx.textAlign = "left";
    });
    flaps(ctx, late);
    return C.lilac;
  }

  // writer: the readers' numbers behind a mosaic of doors
  function wreach(ctx, st, o, k) {
    const late = [];
    ctx.fillStyle = CHOC; F.STYLES.advent.heading(ctx, "Your readers showed up", 330, k, false);
    const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
    const gw = (W - 2 * M - 40) / 2, INS = [BUTTER, PINK, MINT2, SKY2, CREAM];
    statDoor(ctx, late, M, 530, W - 2 * M, 280, K.fmt(rows[0][0]), rows[0][1], { inside: INS[0], side: "L", f: 56, size: 150, ls: 38 });
    rows.slice(1).forEach(([n, lb], i) => {
      const col = i % 2, x = M + col * (gw + 40), y = 870 + Math.floor(i / 2) * 290;
      statDoor(ctx, late, x, y, gw, 250, K.fmt(n), lb, { inside: INS[i + 1], side: col ? "R" : "L", f: 54, ls: 30 });
    });
    if (rows.length === 4) shut(ctx, M + gw + 40, 1160, gw, 250, { num: 25, face: CREAM, hinge: "R", size: 90 });
    flaps(ctx, late);
    if (st.userSubs) { ctx.fillStyle = CHOC; ctx.font = ital(42); K.text(ctx, `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, 1490, W - 2 * M, 52, 2); }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, CHOC);
    return C.sun;
  }
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
  function wtop(ctx, st, o, k) {
    const w = st.topHits, late = [];
    ctx.fillStyle = CREAM; F.STYLES.advent.heading(ctx, "Your most-read work", 330, k, false);
    const yb = workDoor(ctx, late, 500, w.t, [[fandomLine(w), RED, body(36, 700)]]);
    const gw = (W - 2 * M - 2 * 36) / 3, y2 = yb + 50;
    statDoor(ctx, late, M, y2, W - 2 * M, 270, K.fmt(w.h), w.h === 1 ? "hit" : "hits", { inside: CHOC, ink: CREAM, side: "L", f: 56, size: 150, ls: 38 });
    [[K.fmt(w.k), "kudos"], [K.fmt(w.cm), w.cm === 1 ? "comment thread" : "comment threads"], [K.fmt(w.b), w.b === 1 ? "bookmark" : "bookmarks"]].forEach(([a, b], i) =>
      statDoor(ctx, late, M + i * (gw + 36), y2 + 320, gw, 230, a, b, { inside: [PINK, MINT2, SKY2][i], side: ["L", "T", "R"][i], f: i === 1 ? 28 : 54, ls: 26 }));
    flaps(ctx, late);
    note(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, CREAM);
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, rr = Math.round(w.k / w.h * 1000) / 10, late = [];
    ctx.fillStyle = CHOC; F.STYLES.advent.heading(ctx, "The one they loved most", 330, k, false);
    const yb = workDoor(ctx, late, 500, w.t, [[fandomLine(w), HOT, body(36, 700)]]);
    statDoor(ctx, late, M, yb + 50, W - 2 * M, 330, String(rr), "kudos per 100 hits", { inside: CHOC, ink: CREAM, side: "L", f: 56, size: 190, ls: 40 });
    // behind three more doors: this work's kudos and hits, and the rate across every work on these cards
    const y2 = yb + 430, gw = (W - 2 * M - 2 * 36) / 3, gh = Math.min(300, 1600 - y2);
    if (gh >= 220) [[K.fmt(w.k), "kudos"], [K.fmt(w.h), w.h === 1 ? "hit" : "hits"], [String(st.kph), "across all the works on these cards"]].forEach(([a, b], i) =>
      statDoor(ctx, late, M + i * (gw + 36), y2, gw, gh, a, b, { inside: [PINK, MINT2, SKY2][i], side: ["L", "T", "R"][i], f: i === 1 ? 28 : 54, ls: 26, n: 3 }));
    flaps(ctx, late);
    if (gh < 220) { ctx.fillStyle = CHOC; ctx.font = ital(42); K.text(ctx, `Across all the works on these cards, it was ${st.kph}.`, M, yb + 470, W - 2 * M, 54, 2); }
    note(ctx, "Works with fewer than 100 hits are left out.", CHOC);
    return C.coral;
  }

  F.addStyle("advent", {
    label: "Advent Calendar",
    files: [["Abril Fatface", "AbrilFatface-Regular.ttf"]],
    // violet is the cherry-red board, ink dark chocolate; the light slots are mid-tone boards (mustard, kraft, sage, sky)
    // so the cream doors still stand off them; doors are cream; no gold on the dark boards
    c: { ink: CHOC, violet: RED, paper: CREAM, sun: MUST, coral: KRAFT, mint: SAGE, lilac: SKY, hot: HOT },
    font(size, weight, role, italic) {
      if (role === "serif") return `${italic ? "italic " : ""}${Math.round(size * 0.96)}px ${SERIF}`;
      if (weight >= 800) return disp(size * 0.92);
      if (weight >= 600) return body(size * 0.94, weight >= 700 ? 800 : 600);
      return body(size, 400);
    },
    heading(ctx, str, y, k, one) {
      const maxW = W - 2 * M;
      if (one) { fitF(ctx, str, maxW, 90, disp, 52); ctx.fillText(str, M, y); return y + 100; }
      const { s, ls } = fitLines(ctx, str, maxW, 2, 86, disp, 54), lh = Math.min(100, Math.round(s * 1.12));
      ls.forEach((l, i) => ctx.fillText(l, M, y + i * lh));
      return y + ls.length * lh;
    },
    frame(ctx, k) {
      const d = dark(k.bg);
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = d ? 0.1 : 0.14; ctx.fillStyle = ctx.createPattern(fibres(), "repeat"); ctx.fillRect(0, 0, W, H); ctx.restore();
      const g = ctx.createRadialGradient(W / 2, H * 0.45, 380, W / 2, H * 0.45, 1250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(30,10,0,0.24)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      hanger(ctx, k); progress(ctx, k);
      ctx.fillStyle = k.fg; ctx.textAlign = "center"; fitF(ctx, k.head, W - 2 * M, 34, s => body(s, 600), 18); ctx.fillText(k.head, W / 2, 196, W - 2 * M); ctx.textAlign = "left";
      // the last door on the board is the way to the site
      const fy = 1786, fh = 84;
      if (!k.opts.clean) {
        const url = "ficwrapped.yansquared.com"; ctx.font = body(40, 800); const fw = Math.min(W - 2 * M, ctx.measureText(url).width + 150);
        shut(ctx, W / 2 - fw / 2, fy, fw, fh, { hinge: "L" });
        ctx.fillStyle = CHOC; ctx.textAlign = "center"; ctx.fillText(url, W / 2, fy + fh / 2 + 14); ctx.textAlign = "left";
      } else { ctx.fillStyle = k.fg; ctx.globalAlpha = 0.85; ctx.font = body(30, 700); ctx.textAlign = "center"; ctx.fillText("FicWrapped", W / 2, fy + fh / 2 + 12); ctx.textAlign = "left"; ctx.globalAlpha = 1; }
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, r, shadow) {
      ctx.save();
      if (shadow) opened(ctx, x, y, w, h, { inside: fill, side: "LR", f: Math.max(20, Math.min(62, x - 26)) });
      else shut(ctx, x, y, w, h, { face: fill });
      ctx.restore();
    },
    // ranked lists: a column of opened doors, hinged left and right in turn, each with the rank, the name, a ribbon as
    // long as its share of the top one, and the count. A short list is drawn bigger, and its missing places stay shut.
    rank(ctx, list, y, fg, accent, o, k) {
      const items = list.slice(0, o.n); if (!items.length) return y;
      const max = Math.max(1, items[0].n), x = M, w = W - 2 * M, bottom = 1720, RIB = [PINK, BUTTER, MINT2, SKY2, CREAM];
      let sc = 1.7, L;
      for (;;) {
        const ns = Math.round(o.size * 0.84 * sc), lh = Math.round(ns * 1.12), pad = Math.round(24 * sc), bar = Math.round(18 * sc), numW = Math.round(78 * sc), cs = Math.round(28 * Math.min(sc, 1.2));
        ctx.font = body(ns, 800);
        const rows = items.map(it => { const ls = K.lines(ctx, o.label(it), w - numW - 64, 2); return { ls, h: pad + ls.length * lh + 12 + Math.max(bar, cs) + pad }; });
        const gap = Math.round(28 * sc), tot = rows.reduce((s, r) => s + r.h, 0) + gap * (rows.length - 1);
        L = { ns, lh, pad, bar, numW, cs, rows, gap, tot };
        // stop once the list fits and (down to the usual size) no name has to be cut to two lines
        const cut = sc > 1 && items.some(it => { const r = wraps(ctx, o.label(it), w - numW - 64); return r.n > 2 || !r.ok; });
        if (sc <= 0.8 || (y + tot <= bottom && !cut)) break;
        sc -= 0.04;
      }
      const late = [];
      ctx.save();
      items.forEach((it, i) => {
        const { ls, h } = L.rows[i], sd = i % 2 ? "R" : "L";
        hole(ctx, x, y, w, h, CHOC); late.push([x, y, w, h, sd, 46]);
        ctx.fillStyle = i ? CREAM : PINK; ctx.textAlign = "center"; const rs = Math.min(L.numW * 0.95, h * 0.62); ctx.font = disp(rs); ctx.fillText(String(i + 1), x + 22 + L.numW / 2, y + h / 2 + rs * 0.36); ctx.textAlign = "left";
        const tx = x + 40 + L.numW;
        ctx.fillStyle = CREAM; ctx.font = body(L.ns, 800); ls.forEach((l, j) => ctx.fillText(l, tx, y + L.pad + L.ns * 0.8 + j * L.lh));
        const cnt = `${K.fmt(it.n)} ${o.unit}${it.n === 1 ? "" : "s"}`; ctx.font = body(L.cs, 600); const cw = ctx.measureText(cnt).width;
        const by = y + L.pad + ls.length * L.lh + 12, bw = Math.max(26, (x + w - 30 - tx - cw - 22) * it.n / max);
        ribbon(ctx, tx, by, bw, L.bar, RIB[i % RIB.length]);
        ctx.fillStyle = CREAM; ctx.fillText(cnt, tx + bw + 18, by + L.bar / 2 + L.cs * 0.36);
        y += h + L.gap;
      });
      flaps(ctx, late);
      // the places nobody filled stay shut
      if (items.length < (o.n || 5) && y < bottom - 200) {
        const n = Math.min(5, (o.n || 5) - items.length), gp = 26, dw = (w - (n - 1) * gp) / n, dh = Math.min(200, bottom - y - 20);
        for (let i = 0; i < n; i++) { const dx = x + i * (dw + gp); shut(ctx, dx, y, dw, dh, { num: items.length + i + 1, hinge: i % 2 ? "R" : "L", size: Math.min(dh * 0.5, 80), ny: y + dh * 0.55 });
          ctx.fillStyle = CHOC; ctx.font = body(22, 600); ctx.textAlign = "center"; ctx.fillText("still shut", dx + dw / 2, y + dh - 22, dw - 20); ctx.textAlign = "left"; }
        y += dh + 20;
      }
      ctx.restore();
      return y;
    },
    cards: { cover, numbers, wwords, months, ratings, tags, type, reread, longhaul, summary, wsummary: summary, wreach, wtop, wloved }
  });
  F.STYLES.advent.cards.wcover = cover;
})();
