/* Holiday Sweater: every card is a hand-knit holiday jumper. Knit-stitch texture, Fair Isle bands of snowflakes,
   reindeer and trees knitted stitch by stitch, a giant knitted year on the cover, ornament numbers for the rankings,
   sewn-on patches, and the web address on a woven label in the hem. All motifs are drawn here, stitch by stitch. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const SERIF = "Fraunces, Literata, Georgia, serif", BODY = "'Bricolage Grotesque', system-ui, sans-serif";
  const CREAM = "#fbf3e4", GOLD = "#e3b23c", RED = "#9a1d2e", PINE = "#173f2c";
  const dark = bg => bg === C.ink || bg === C.violet;
  // motifs: # is a stitch in the motif colour
  const MOTIF = {
    deer: ["..........#..#..", "..........#.##..", "...........##...", "..........###...", "..........#####.", "..........##....", ".##########.....", "############....", "############....", ".##########.....", ".#..#...#..#....", ".#..#...#..#....", ".#..#...#..#...."],
    tree: [".....#.....", "....###....", "...#####...", "....###....", "..#######..", ".#########.", "...#####...", "..#######..", ".#########.", "###########", ".....#.....", ".....#....."],
    flake: ["#...#...#", ".#..#..#.", "..#.#.#..", "...###...", "#########", "...###...", "..#.#.#..", ".#..#..#.", "#...#...#"],
    small: ["#.#.#", ".###.", "#####", ".###.", "#.#.#"],
    heart: [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."]
  };
  const flip = m => m.map(r => [...r].reverse().join(""));
  MOTIF.deerL = flip(MOTIF.deer);
  // one knit stitch: a V of two leaves. Many go into one path, filled once.
  function vee(ctx, x, y, s) {
    const cx = x + s / 2, b = y + s * 1.04;
    ctx.moveTo(cx, b); ctx.quadraticCurveTo(x - s * 0.04, y + s * 0.55, x + s * 0.06, y - s * 0.04); ctx.quadraticCurveTo(x + s * 0.44, y + s * 0.22, cx, b);
    ctx.moveTo(cx, b); ctx.quadraticCurveTo(x + s * 1.04, y + s * 0.55, x + s * 0.94, y - s * 0.04); ctx.quadraticCurveTo(x + s * 0.56, y + s * 0.22, cx, b);
  }
  // knit a grid of cells: cells is [[col, row], ...]
  // solid: lay a darker yarn under the stitches, so a motif on a bare background reads as one shape
  function knit(ctx, cells, x0, y0, s, col, solid) {
    if (!cells.length) return;
    ctx.save();
    if (solid) { ctx.fillStyle = col; ctx.beginPath(); cells.forEach(([c, r]) => ctx.rect(x0 + c * s, y0 + r * s, s, s)); ctx.fill(); ctx.globalAlpha = 0.12; ctx.fillStyle = "#000"; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = col; ctx.beginPath(); cells.forEach(([c, r]) => vee(ctx, x0 + c * s, y0 + r * s, s)); ctx.fill();
    ctx.globalAlpha = 0.18; ctx.fillStyle = "#000"; ctx.beginPath(); cells.forEach(([c, r]) => { const x = x0 + c * s, y = y0 + r * s; ctx.rect(x + s * 0.47, y + s * 0.1, s * 0.06, s * 0.8); }); ctx.fill();
    ctx.restore();
  }
  function motifCells(m, c0, r0) { const out = []; m.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "#") out.push([c0 + c, r0 + r]); })); return out; }
  // a background knit texture: one small tile, made once
  let tile = null;
  function texture(ctx, alpha, light) {
    if (!tile) {
      tile = document.createElement("canvas"); tile.width = 24; tile.height = 24; const g = tile.getContext("2d");
      for (let i = 0; i < 4; i++) { const x = (i % 2) * 12, y = Math.floor(i / 2) * 12; g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(x + 5.5, y, 1, 12); g.fillRect(x, y + 11, 12, 1);
        g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(x + 3, y + 5, 1.6, 3.6, -0.5, 0, Math.PI * 2); g.ellipse(x + 9, y + 5, 1.6, 3.6, 0.5, 0, Math.PI * 2); g.fill(); }
    }
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = ctx.createPattern(tile, "repeat"); ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  // the band colours for a card: a red band on light and green cards, a green band on red ones
  function bandCols(bg) { const ground = bg === C.violet ? PINE : RED; return { ground, motif: CREAM, edge: bg === C.violet ? GOLD : (bg === C.ink ? GOLD : PINE) }; }
  const S = 12, COLS = Math.ceil(W / S);
  function rowCells(r, test) { const out = []; for (let c = 0; c < COLS; c++) if (test(c)) out.push([c, r]); return out; }
  function topBand(ctx, bg) { // rows 0..8 (0..108 px)
    const b = bandCols(bg);
    ctx.fillStyle = b.ground; ctx.fillRect(0, 0, W, 9 * S);
    knit(ctx, rowCells(0, () => true).concat(rowCells(8, () => true)), 0, 0, S, b.ground);
    knit(ctx, rowCells(1, c => c % 2 === 0).concat(rowCells(7, c => c % 2 === 1)), 0, 0, S, b.edge);
    const cells = []; for (let c = 1; c < COLS; c += 8) cells.push(...motifCells(MOTIF.small, c, 2)); for (let c = 6; c < COLS; c += 8) cells.push([c, 4]);
    knit(ctx, cells, 0, 0, S, b.motif);
    const fillers = []; for (let r = 1; r < 8; r++) for (let c = 0; c < COLS; c++) if (!cells.some(([a, bb]) => a === c && bb === r) && !((r === 1 && c % 2 === 0) || (r === 7 && c % 2 === 1))) fillers.push([c, r]);
    knit(ctx, fillers, 0, 0, S, b.ground);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(0, 9 * S, W, 3);
  }
  function bottomBand(ctx, bg) { // rows from y0 to the hem, reindeer and trees, then ribbing
    const b = bandCols(bg), y0 = 1752, rows = Math.floor((H - y0) / S) - 2; // 12 knitted rows + 2 rows of ribbing
    ctx.fillStyle = b.ground; ctx.fillRect(0, y0, W, H - y0);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(0, y0 - 3, W, 3);
    const edge = rowCells(0, c => c % 2 === 0).concat(rowCells(rows - 1, c => c % 2 === 1));
    const cells = [], deerTop = 1, tree = MOTIF.tree.slice(1, 11); // 10 rows of each, so the band stays shallow
    const deer = MOTIF.deer.slice(0, 10).map((r, i) => i < 2 ? r : r), deerL = MOTIF.deerL.slice(0, 10);
    const unit = [[deer, 0], [tree, 18], [deerL, 31], [MOTIF.flake.slice(0, 9), 49]]; // repeats every 60 stitches
    for (let base = -10; base < COLS; base += 60) unit.forEach(([m, dx]) => cells.push(...motifCells(m, base + dx, deerTop)));
    const inBand = cells.filter(([c, r]) => c >= 0 && c < COLS && r < rows - 1);
    const taken = new Set(inBand.map(([c, r]) => c + "," + r).concat(edge.map(([c, r]) => c + "," + r)));
    const fill = []; for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) if (!taken.has(c + "," + r)) fill.push([c, r]);
    knit(ctx, fill, 0, y0, S, b.ground); knit(ctx, edge, 0, y0, S, b.edge); knit(ctx, inBand, 0, y0, S, b.motif);
    // ribbing at the hem: vertical ribs
    const ry = y0 + rows * S; ctx.fillStyle = b.ground; ctx.fillRect(0, ry, W, H - ry);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = "#000"; for (let x = 0; x < W; x += 16) ctx.fillRect(x, ry, 5, H - ry); ctx.restore();
  }
  // the woven label sewn into the hem
  function label(ctx, str, cx, cy, size) {
    ctx.save(); ctx.font = `600 ${size}px ${BODY}`; const w = ctx.measureText(str).width + 64, h = size + 34, x = cx - w / 2, y = cy - h / 2;
    ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(x + 5, y + 6, w, h);
    ctx.fillStyle = CREAM; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.strokeRect(x + 9, y + 9, w - 18, h - 18); ctx.setLineDash([]);
    ctx.fillStyle = "#3a1218"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(str, cx, cy + 2);
    ctx.restore();
  }
  function bauble(ctx, x, y, r, col, n, txt) { // a tree ornament with the rank in it
    ctx.save(); ctx.fillStyle = GOLD; ctx.fillRect(x - r * 0.28, y - r - 12, r * 0.56, 14);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - r - 18, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.4, r * 0.18, r * 0.3, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = txt; ctx.font = `700 ${Math.round(r * 1.05)}px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(n), x, y + 3);
    ctx.restore();
  }
  // knitted lettering: a hand-made 6×9 stitch font (digits, comma and the letters of EVER), the same on every phone
  const GLYPH = {
    "0": [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
    "1": ["..##..", ".###..", "####..", "..##..", "..##..", "..##..", "..##..", "..##..", "######"],
    "2": [".####.", "##..##", "....##", "....##", "...##.", "..##..", ".##...", "##....", "######"],
    "3": [".####.", "##..##", "....##", "....##", "..###.", "....##", "....##", "##..##", ".####."],
    "4": ["...##.", "..###.", ".####.", "##.##.", "##.##.", "######", "...##.", "...##.", "...##."],
    "5": ["######", "##....", "##....", "#####.", "....##", "....##", "....##", "##..##", ".####."],
    "6": [".####.", "##..##", "##....", "##....", "#####.", "##..##", "##..##", "##..##", ".####."],
    "7": ["######", "....##", "....##", "...##.", "...##.", "..##..", "..##..", "..##..", "..##.."],
    "8": [".####.", "##..##", "##..##", "##..##", ".####.", "##..##", "##..##", "##..##", ".####."],
    "9": [".####.", "##..##", "##..##", "##..##", ".#####", "....##", "....##", "##..##", ".####."],
    ",": ["...", "...", "...", "...", "...", "...", ".##", ".##", "##."],
    ".": ["..", "..", "..", "..", "..", "..", "..", "##", "##"],
    "E": ["######", "##....", "##....", "##....", "#####.", "##....", "##....", "##....", "######"],
    "V": ["##..##", "##..##", "##..##", "##..##", "##..##", "##..##", ".####.", ".####.", "..##.."],
    "R": ["#####.", "##..##", "##..##", "##..##", "#####.", "####..", "##.##.", "##..##", "##..##"]
  };
  const knitWidth = str => [...str].reduce((a, ch) => a + (GLYPH[ch] || GLYPH["0"])[0].length, 0) + Math.max(0, [...str].length - 1);
  // knit str centred on cx (or from x when align is "left"), top edge at top, stitches as big as fit in maxW (up to maxS)
  function knitText(ctx, str, cx, top, maxS, col, maxW, align) {
    const cw = knitWidth(str), s = Math.max(6, Math.min(maxS, Math.floor((maxW || W - 2 * M) / cw)));
    const x0 = align === "left" ? cx : cx - cw * s / 2, cells = []; let c0 = 0;
    [...str].forEach(ch => { const g = GLYPH[ch] || GLYPH["0"]; cells.push(...motifCells(g, c0, 0)); c0 += g[0].length + 1; });
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); cells.forEach(([c, r]) => ctx.rect(x0 + c * s + 4, top + r * s + 5, s, s)); ctx.fill(); ctx.restore();
    knit(ctx, cells, x0, top, s, col, true);
    return { bottom: top + 9 * s, right: x0 + cw * s, s };
  }

  // a knitted stocking, foot to the right: c = the white cuff, # = the body. Filled with yarn from the toe up to frac,
  // the rest knitted in a dark ground yarn, all on a cream felt backing so the shape reads in greyscale.
  const STOCK = Array(4).fill("cccccccccccc....").concat(Array(12).fill(".##########....."),
    [".###########....", ".############...", ".#############..", ".##############.", ".###############", ".###############", "..##############", "...############.", ".....########..."]);
  function stocking(ctx, x0, y0, s, frac, col) {
    const cuff = [], body = [], last = STOCK.length - 1;
    STOCK.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "c") cuff.push([c, r]); else if (ch === "#") body.push([c, r]); }));
    const rows = STOCK.length - 4, filled = frac > 0 ? Math.max(1, Math.round(rows * frac)) : 0, cut = last + 1 - filled;
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); body.concat(cuff).forEach(([c, r]) => ctx.rect(x0 + c * s + 6, y0 + r * s + 8, s, s)); ctx.fill();
    ctx.fillStyle = CREAM; ctx.beginPath(); body.concat(cuff).forEach(([c, r]) => ctx.rect(x0 + c * s - 4, y0 + r * s - 4, s + 8, s + 8)); ctx.fill(); ctx.restore();
    knit(ctx, body.filter(([, r]) => r < cut), x0, y0, s, "#0c2618", true);
    knit(ctx, body.filter(([, r]) => r >= cut), x0, y0, s, col, true);
    knit(ctx, cuff, x0, y0, s, CREAM, true);
  }
  // a twisted gold cord swagged between hooks, with a red pompom on each hook
  function garland(ctx, pts) {
    ctx.save(); ctx.lineCap = "round";
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; ctx.quadraticCurveTo((a + c) / 2, Math.max(b, d) + 30, c, d); } };
    ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 9; ctx.translate(3, 5); path(); ctx.stroke(); ctx.translate(-3, -5);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 9; path(); ctx.stroke();
    ctx.strokeStyle = "#8a6416"; ctx.lineWidth = 9; ctx.lineCap = "butt"; ctx.setLineDash([5, 9]); path(); ctx.stroke(); ctx.setLineDash([]);
    pts.slice(1, -1).forEach(([x, y]) => { ctx.fillStyle = "#c22d40"; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.beginPath(); ctx.arc(x - 4, y - 4, 4, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }

  F.addStyle("sweater", {
    label: "Holiday Sweater",
    files: [["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }]],
    c: { ink: PINE, violet: "#8e1b2b", paper: "#f8f1e3", sun: "#f6e3b0", coral: "#f6d2cb", mint: "#d5e8d2", lilac: "#e3ecef", hot: "#a3192c" },
    font(size, weight, role, italic) {
      if (role === "serif") return `${italic ? "italic " : ""}${Math.round(size * 1.02)}px Literata, Georgia, serif`;
      if (weight >= 800) return `700 ${Math.round(size * 0.98)}px ${SERIF}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.95)}px ${SERIF}`;
      return `${weight} ${size}px ${BODY}`;
    },
    frame(ctx, k) {
      const d = dark(k.bg);
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      texture(ctx, d ? 0.16 : 0.12);
      if (d) { ctx.save(); ctx.fillStyle = CREAM; for (let i = 0; i < 70; i++) { const x = k.rnd() * W, y = 140 + k.rnd() * 1580; ctx.globalAlpha = 0.25 + k.rnd() * 0.35; ctx.beginPath(); ctx.arc(x, y, 2 + k.rnd() * 4, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
      topBand(ctx, k.bg); bottomBand(ctx, k.bg);
      // progress: a string of little pompoms
      const n = k.total, step = Math.min(56, (W - 2 * M) / n), x0 = W / 2 - (n - 1) * step / 2;
      for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x0 + i * step, 140, 9, 0, Math.PI * 2); if (i <= k.idx) { ctx.fillStyle = i === k.idx ? (d ? GOLD : C.violet) : k.fg; ctx.fill(); } else { ctx.strokeStyle = k.fg; ctx.globalAlpha = 0.45; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1; } }
      ctx.fillStyle = k.fg; ctx.font = `600 32px ${SERIF}`; ctx.textAlign = "center"; ctx.fillText(k.head, W / 2, 200, W - 2 * M); ctx.textAlign = "left";
      if (!k.opts.clean) label(ctx, "ficwrapped.yansquared.com", W / 2, 1842, 34);
      else label(ctx, "FicWrapped", W / 2, 1842, 28);
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, r, shadow) { // a sewn-on patch
      ctx.save();
      if (shadow) { ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.roundRect(x + 8, y + 10, w, h, 22); ctx.fill(); }
      ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.fill();
      ctx.clip(); texture(ctx, 0.1); ctx.restore();
      ctx.save(); ctx.strokeStyle = dark(fill) ? CREAM : C.violet; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.roundRect(x + 14, y + 14, w - 28, h - 28, 12); ctx.stroke(); ctx.restore();
    },
    rank(ctx, list, y, fg, accent, o, k) {
      const max = list[0] ? list[0].n : 1, onDark = fg === C.paper;
      const BALL = [C.violet === "#8e1b2b" ? "#b3263a" : C.violet, "#2f7a4f", GOLD, "#2c5d8a", "#b3263a"];
      list.slice(0, o.n).forEach((x, i) => {
        bauble(ctx, M + 34, y + 30, 32, BALL[i % BALL.length], i + 1, i === 2 ? "#3a2a08" : CREAM);
        ctx.fillStyle = fg; ctx.font = `600 ${Math.round(o.size * 0.92)}px ${SERIF}`;
        const ty = K.text(ctx, o.label(x), M + 100, y + 44, W - 2 * M - 100, o.size * 1.05, 2);
        // a knitted strip as the bar, one stitch per few percent
        const cols = Math.max(2, Math.round((W - 2 * M - 100) / 14 * x.n / max)), cells = [];
        for (let c = 0; c < cols; c++) { cells.push([c, 0]); cells.push([c, 1]); }
        knit(ctx, cells, M + 100, ty - 18, 14, onDark ? CREAM : BALL[i % BALL.length], true);
        ctx.fillStyle = fg; ctx.globalAlpha = 0.85; ctx.font = `500 32px ${BODY}`; ctx.fillText(`${K.fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`, M + 100, ty + 50); ctx.globalAlpha = 1;
        y = ty + 92;
      });
      return y;
    },
    cards: {
      ratings(ctx, st) {
        const base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(r => r.n));
        const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
        // light yarns, so a filled stocking stands out from its dark empty part even in greyscale
        const YARN = { "General Audiences": "#57a86c", "Teen And Up Audiences": GOLD, "Mature": "#e07a3a", "Explicit": "#ea5a6b", "Not Rated": "#9fb4c4" };
        ctx.fillStyle = CREAM; ctx.font = `700 92px ${SERIF}`; K.text(ctx, "How spicy was your year?", M, 330, W - 2 * M, 100, 2);
        // five stockings hung on two garlands (three, then two), each knitted up from the toe as far as its count
        const s = 13, sw = 16 * s, unit = st.kind === "writer" ? "work" : "fic", col3 = (W - 2 * M) / 3;
        const rowsAt = [[532, [M + col3 / 2, W / 2, W - M - col3 / 2]], [1042, [W / 2 - col3 / 2, W / 2 + col3 / 2]]];
        let i = 0;
        rowsAt.forEach(([gy, xs]) => {
          const list = st.ratings.slice(i, i + xs.length), hooks = xs.slice(0, list.length).map(cx => [cx - sw / 2 + 1.5 * s, gy]);
          if (!list.length) return;
          garland(ctx, [[-20, gy - 26]].concat(hooks, [[W + 20, gy - 26]]));
          list.forEach((r, j) => {
            const cx = xs[j], x0 = Math.round(cx - sw / 2), y0 = gy + 30, [hx] = hooks[j], pct = base ? Math.round(r.n / base * 100) : 0;
            ctx.save(); ctx.strokeStyle = CREAM; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(hx, gy + 14, 7, 17, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
            stocking(ctx, x0, y0, s, r.n / max, YARN[r.name] || CREAM);
            ctx.save(); ctx.textAlign = "center";
            ctx.fillStyle = PINE; ctx.font = `700 40px ${SERIF}`; ctx.fillText(`${pct}%`, x0 + 6 * s, y0 + 41, 12 * s - 14);
            ctx.fillStyle = CREAM; ctx.font = `600 44px ${SERIF}`; ctx.fillText(K.RSHORT[r.name] || r.name, cx, y0 + STOCK.length * s + 58, col3 - 12);
            ctx.globalAlpha = 0.9; ctx.font = `500 34px ${BODY}`; ctx.fillText(`${K.fmt(r.n)} ${unit}${r.n === 1 ? "" : "s"}`, cx, y0 + STOCK.length * s + 101, col3 - 12);
            ctx.restore();
          });
          i += list.length;
        });
        if (cats) { ctx.fillStyle = CREAM; ctx.font = `italic 40px Literata, Georgia, serif`; ctx.fillText("Categories", M, 1590); ctx.font = `600 46px ${SERIF}`; K.text(ctx, cats, M, 1646, W - 2 * M, 54, 2); }
        return C.ink;
      },
      type(ctx, st) {
        const t = st.type, cx = W / 2, name = t.name.replace(/^The /, ""), s = 14;
        ctx.textAlign = "center"; ctx.fillStyle = C.violet; ctx.font = `600 48px ${SERIF}`; ctx.fillText(st.kind === "writer" ? "Your writer type" : "Your reader type", cx, 360);
        const bx = M, by = 410, bw = W - 2 * M, bh = 560, cols = Math.floor(bw / s), rows = Math.floor(bh / s), border = [];
        for (let c = 0; c < cols; c++) { border.push([c, 0], [c, rows - 1]); if (c % 2 === 0) border.push([c, 2], [c, rows - 3]); }
        for (let r = 1; r < rows - 1; r++) { border.push([0, r], [cols - 1, r]); if (r % 2 === 0) border.push([2, r], [cols - 3, r]); }
        knit(ctx, border, bx, by, s, C.violet, true);
        [[4, 4], [cols - 11, 4], [4, rows - 10], [cols - 11, rows - 10]].forEach(([c, r]) => knit(ctx, motifCells(MOTIF.heart, c, r), bx, by, s, "#2f7a4f", true));
        ctx.fillStyle = PINE; ctx.font = `italic 50px Literata, Georgia, serif`; ctx.fillText("The", cx, by + 140);
        let size = 112; ctx.font = `700 ${size}px ${SERIF}`; let ls = K.lines(ctx, name, bw - 160, 3);
        while (size > 60 && ls.length > 2) { size -= 8; ctx.font = `700 ${size}px ${SERIF}`; ls = K.lines(ctx, name, bw - 160, 3); }
        ls.forEach((l, i) => ctx.fillText(l, cx, by + 140 + size * 1.05 + i * size * 1.02, bw - 140));
        ctx.textAlign = "left";
        F.STYLES.sweater.panel(ctx, M, 1030, W - 2 * M, 300, C.paper, 22, true);
        ctx.fillStyle = PINE; ctx.font = `italic 46px Literata, Georgia, serif`; K.text(ctx, t.line, M + 50, 1120, W - 2 * M - 100, 60, 3);
        if (t.traits.length) { ctx.font = `600 40px ${SERIF}`; K.text(ctx, "With a side of: " + t.traits.join(", "), M, 1430, W - 2 * M, 52, 2); }
        return C.coral;
      },
      numbers(ctx, st) {
        const cx = W / 2; ctx.textAlign = "center";
        ctx.fillStyle = CREAM; ctx.font = `italic 56px Literata, Georgia, serif`; ctx.fillText(K.lx("You opened"), cx, 360);
        const big = knitText(ctx, K.fmt(st.works), cx, 420, 40, GOLD);
        ctx.fillStyle = CREAM; ctx.font = `700 64px ${SERIF}`; ctx.fillText(st.works === 1 ? "fic" : "different fics", cx, big.bottom + 100);
        // four sewn-on patches
        const rows = [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]];
        const PATCH = [C.paper, C.coral, C.mint, C.sun], gw = (W - 2 * M - 30) / 2, gh = 250, gy = Math.max(big.bottom + 160, 900);
        rows.forEach(([a, b], i) => {
          const x = M + (i % 2) * (gw + 30), y = gy + Math.floor(i / 2) * (gh + 30);
          F.STYLES.sweater.panel(ctx, x, y, gw, gh, PATCH[i], 22, true);
          ctx.fillStyle = PINE; ctx.font = `700 76px ${SERIF}`; ctx.fillText(a, x + gw / 2, y + 128, gw - 60);
          ctx.font = `500 34px ${BODY}`; ctx.fillText(b, x + gw / 2, y + 188, gw - 60);
        });
        ctx.textAlign = "left";
        ctx.fillStyle = CREAM; ctx.globalAlpha = 0.8; ctx.font = `30px ${BODY}`; K.text(ctx, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."), M, 1640, W - 2 * M, 40, 2); ctx.globalAlpha = 1;
        return C.ink;
      },
      months(ctx, st) {
        ctx.fillStyle = C.violet; ctx.font = `700 92px ${SERIF}`; ctx.fillText("Your reading year", M, 330, W - 2 * M);
        const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
        ctx.fillStyle = PINE; ctx.font = `italic 44px Literata, Georgia, serif`;
        K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`, M, 430, W - 2 * M, 56, 2);
        // the year as one striped scarf: a stripe per month, January at the top, as many rows as that month had fics
        // (at least two, so every month shows), cream rows between stripes, fringe at both ends. The biggest month is gold with stars.
        const s = 12, cols = 19, sw = cols * s, x0 = Math.round(W / 2 - sw / 2), x1 = x0 + sw, top = 604, R = 74;
        const avail = R - 11, extra = avail - 24, sum = ms.reduce((a, n) => a + n, 0);
        const raw = ms.map(n => sum ? extra * n / sum : extra / 12), rows = raw.map(v => 2 + Math.floor(v));
        let left = avail - rows.reduce((a, n) => a + n, 0);
        raw.map((v, i) => [v - Math.floor(v), i]).sort((p, q) => q[0] - p[0]).forEach(([, i]) => { if (left > 0) { rows[i]++; left--; } });
        const GREEN = "#2f7a4f", OAT = "#e8d9bb", NONE = "#b9ad98";
        const colOf = i => i === b && ms[i] ? GOLD : !ms[i] ? NONE : (i % 2 ? GREEN : RED);
        ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.13)"; ctx.fillRect(x0 + 9, top + 12, sw, R * s); ctx.restore();
        // fringe: tassels of three strands at each end
        const fringe = (y, dir, col) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath();
          for (let c = 1; c < cols; c += 3) { const x = x0 + c * s + s / 2; [-5, 0, 5].forEach((d, q) => { ctx.moveTo(x + d * 0.4, y); ctx.lineTo(x + d + (q - 1) * 2, y + dir * (48 + (c % 2) * 6)); }); }
          ctx.stroke(); ctx.restore(); };
        fringe(top + 2, -1, colOf(0)); fringe(top + R * s - 2, 1, colOf(11));
        const mids = []; let r0 = 0;
        ms.forEach((n, i) => {
          const h = rows[i], col = colOf(i), all = [], accent = [];
          for (let r = r0; r < r0 + h; r++) for (let c = 0; c < cols; c++) all.push([c, r]);
          if (i === b && n && h >= 5) { const mr = r0 + Math.floor((h - 5) / 2); [1, 7, 13].forEach(c0 => accent.push(...motifCells(MOTIF.small, c0, mr))); }
          else if (n && h >= 5) { const mr = r0 + Math.floor(h / 2); for (let c = 1; c < cols; c += 2) accent.push([c, mr]); }
          else if (i === b && n && h >= 3) { const mr = r0 + Math.floor(h / 2); for (let c = 1; c < cols; c += 2) accent.push([c, mr]); }
          const taken = new Set(accent.map(([c, r]) => c + "," + r));
          knit(ctx, all.filter(([c, r]) => !taken.has(c + "," + r)), x0, top, s, col, true);
          knit(ctx, accent, x0, top, s, i === b ? RED : CREAM, true);
          mids.push(top + (r0 + h / 2) * s);
          r0 += h;
          if (i < 11) { const sep = []; for (let c = 0; c < cols; c++) sep.push([c, r0]); knit(ctx, sep, x0, top, s, OAT, true); r0++; }
        });
        // labels on alternate sides, pushed apart where stripes are thin, each tied to its stripe with a strand of yarn
        [0, 1].forEach(side => {
          const idx = ms.map((_, i) => i).filter(i => i % 2 === side), gap = 98, lo = top + 20, hi = top + R * s - 30;
          const ys = idx.map(i => mids[i] + 8);
          for (let q = 0; q < ys.length; q++) ys[q] = Math.max(ys[q], q ? ys[q - 1] + gap : lo);
          for (let q = ys.length - 1; q >= 0; q--) ys[q] = Math.min(ys[q], q < ys.length - 1 ? ys[q + 1] - gap : hi);
          idx.forEach((i, q) => {
            const y = ys[q], ex = side ? x1 + 4 : x0 - 4, lx = side ? x1 + 50 : x0 - 50, n = ms[i];
            ctx.save(); ctx.strokeStyle = i === b ? C.violet : PINE; ctx.globalAlpha = 0.7; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(ex, mids[i]); ctx.lineTo(side ? lx - 14 : lx + 14, y - 10); ctx.stroke(); ctx.restore();
            ctx.save(); ctx.textAlign = side ? "left" : "right";
            ctx.fillStyle = i === b ? C.violet : PINE; ctx.font = `700 42px ${SERIF}`; ctx.fillText(K.MONTHS_LONG[i], lx, y + 4, x0 - 60 - M);
            const tw = Math.min(ctx.measureText(K.MONTHS_LONG[i]).width, x0 - 60 - M);
            ctx.fillStyle = PINE; ctx.globalAlpha = 0.85; ctx.font = `500 32px ${BODY}`; ctx.fillText(`${K.fmt(n)} fic${n === 1 ? "" : "s"}`, lx, y + 44, x0 - 60 - M);
            ctx.restore();
            if (i === b && n) knit(ctx, motifCells(MOTIF.small, 0, 0), side ? lx + tw + 16 : lx - tw - 16 - 5 * 8, y - 30, 8, RED, true);
          });
        });
        ctx.fillStyle = PINE; ctx.globalAlpha = 0.8; ctx.font = `30px ${BODY}`;
        K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1640, W - 2 * M, 40, 3);
        ctx.globalAlpha = 1;
        return C.paper;
      },
      cover(ctx, st, o, k) {
        const cx = W / 2;
        ctx.fillStyle = CREAM; ctx.textAlign = "center";
        ctx.font = `italic 60px Literata, Georgia, serif`; ctx.fillText(o.user ? `${o.user}'s` : "Your", cx, 400, W - 2 * M);
        // a pair of reindeer facing each other over the year
        knit(ctx, motifCells(MOTIF.deer, 0, 0), cx - 16 * 18 - 30, 470, 18, CREAM, true);
        knit(ctx, motifCells(MOTIF.deerL, 0, 0), cx + 30, 470, 18, CREAM, true);
        knit(ctx, motifCells(MOTIF.heart, 0, 0), cx - 3.5 * 14, 560, 14, GOLD, true);
        const yr = st.year === "all" ? "EVER" : String(st.year);
        const bottom = knitText(ctx, yr, cx, 760, 30, CREAM).bottom;
        ctx.fillStyle = CREAM; ctx.font = `700 92px ${SERIF}`; ctx.fillText(st.kind === "writer" ? "AO3, written" : "AO3, wrapped", cx, bottom + 150, W - 2 * M);
        ctx.font = `600 44px ${SERIF}`;
        const line = st.kind === "writer" ? `${K.fmt(st.works)} works and ${K.fmt(st.words)} words, knitted into one year.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
        K.lines(ctx, line, 820, 3).forEach((l, i) => ctx.fillText(l, cx, bottom + 290 + i * 60));
        [[150, 1540], [930, 1520], [210, 330], [880, 300]].forEach(([x, y]) => knit(ctx, motifCells(MOTIF.flake, 0, 0), x - 4.5 * 10, y, 10, "rgba(251,243,228,0.55)"));
        [[cx - 190, 1500, 12], [cx, 1460, 16], [cx + 190, 1500, 12]].forEach(([x, y, z]) => knit(ctx, motifCells(MOTIF.tree, 0, 0), x - 5.5 * z, y, z, "#2f7a4f", true));
        ctx.textAlign = "left";
        return C.violet;
      }
    }
  });
  F.STYLES.sweater.cards.wcover = F.STYLES.sweater.cards.cover;
})();
