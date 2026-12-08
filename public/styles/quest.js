/* Quest Log: the reading year as a retro pixel-art RPG save file. Every card is a game screen: chunky stepped
   pixel windows, a level and XP bar for the card count, headings in blocky pixel capitals, rankings as party lists
   with segmented gauges, tags as an inventory of item slots, the months as stacked blocks, a title screen for the cover.
   The pixel letters and item icons are drawn here from our own bitmaps (no game's font, sprites or screens). */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const U = 6; // one "pixel" of the chrome
  const MONO = "'IBM Plex Mono', 'Bricolage Grotesque', monospace";
  const OUT = "#0c0e24", CREAM = "#fff4d8", GOLD = "#ffcf4d", AMBER = "#f39a2e", MINTB = "#5fe0a4", ROSE = "#ff8a9a", SKY = "#8fb0ff";
  const dark = bg => bg === C.ink || bg === C.violet;
  const isLight = col => typeof col === "string" && col[0] === "#" && col.length === 7 && K.contrast(col, "#000000") >= 9;

  // ── pixel letters: our own 6×7 bold capitals (2-pixel stems), drawn block by block ──
  const GL = {
    A: [".####.", "##..##", "##..##", "######", "##..##", "##..##", "##..##"], B: ["#####.", "##..##", "##..##", "#####.", "##..##", "##..##", "#####."],
    C: [".####.", "##..##", "##....", "##....", "##....", "##..##", ".####."], D: ["####..", "##.##.", "##..##", "##..##", "##..##", "##.##.", "####.."],
    E: ["######", "##....", "##....", "#####.", "##....", "##....", "######"], F: ["######", "##....", "##....", "#####.", "##....", "##....", "##...."],
    G: [".####.", "##..##", "##....", "##.###", "##..##", "##..##", ".#####"], H: ["##..##", "##..##", "##..##", "######", "##..##", "##..##", "##..##"],
    I: ["####", ".##.", ".##.", ".##.", ".##.", ".##.", "####"], J: ["..####", "....##", "....##", "....##", "##..##", "##..##", ".####."],
    K: ["##..##", "##.##.", "####..", "###...", "####..", "##.##.", "##..##"], L: ["##....", "##....", "##....", "##....", "##....", "##....", "######"],
    M: ["##...##", "###.###", "#######", "##.#.##", "##...##", "##...##", "##...##"], N: ["##..##", "###.##", "######", "##.###", "##..##", "##..##", "##..##"],
    O: [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."], P: ["#####.", "##..##", "##..##", "#####.", "##....", "##....", "##...."],
    Q: [".####.", "##..##", "##..##", "##..##", "##..##", ".####.", "...###"], R: ["#####.", "##..##", "##..##", "#####.", "##.##.", "##..##", "##..##"],
    S: [".####.", "##..##", "##....", ".####.", "....##", "##..##", ".####."], T: ["######", "..##..", "..##..", "..##..", "..##..", "..##..", "..##.."],
    U: ["##..##", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."], V: ["##..##", "##..##", "##..##", "##..##", ".####.", ".####.", "..##.."],
    W: ["##...##", "##...##", "##...##", "##.#.##", "#######", "###.###", "##...##"], X: ["##..##", "##..##", ".####.", "..##..", ".####.", "##..##", "##..##"],
    Y: ["##..##", "##..##", "##..##", ".####.", "..##..", "..##..", "..##.."], Z: ["######", "....##", "...##.", "..##..", ".##...", "##....", "######"],
    0: [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."], 1: [".##.", "###.", ".##.", ".##.", ".##.", ".##.", "####"],
    2: [".####.", "##..##", "....##", "...##.", "..##..", ".##...", "######"], 3: [".####.", "##..##", "....##", "..###.", "....##", "##..##", ".####."],
    4: ["...##.", "..###.", ".####.", "##.##.", "######", "...##.", "...##."], 5: ["######", "##....", "#####.", "....##", "....##", "##..##", ".####."],
    6: [".####.", "##....", "##....", "#####.", "##..##", "##..##", ".####."], 7: ["######", "....##", "...##.", "..##..", ".##...", ".##...", ".##..."],
    8: [".####.", "##..##", "##..##", ".####.", "##..##", "##..##", ".####."], 9: [".####.", "##..##", "##..##", ".#####", "....##", "....##", ".####."],
    ",": ["..", "..", "..", "..", "..", "##", "##", "#."], ".": ["..", "..", "..", "..", "..", "##", "##"], "'": ["##", "##", "#.", "..", "..", "..", ".."],
    "?": [".####.", "##..##", "....##", "...##.", "..##..", "......", "..##.."], "!": ["##", "##", "##", "##", "##", "..", "##"],
    "-": ["....", "....", "....", "####", "....", "....", "...."], ":": ["..", "##", "##", "..", "##", "##", ".."],
    "/": ["....##", "...##.", "...##.", "..##..", ".##...", ".##...", "##...."], "%": ["##...#", "##..##", "...##.", "..##..", ".##...", "##..##", "#...##"],
    "×": ["......", "##..##", ".####.", "..##..", ".####.", "##..##", "......"], "≈": [".##..#", "######", "#..##.", "......", ".##..#", "######", "#..##."],
    "<": ["...##", "..##.", ".##..", "##...", ".##..", "..##.", "...##"], ">": ["##...", ".##..", "..##.", "...##", "..##.", ".##..", "##..."],
    "+": ["......", "..##..", "..##..", "######", "..##..", "..##..", "......"], "(": [".##", "##.", "##.", "##.", "##.", "##.", ".##"], ")": ["##.", ".##", ".##", ".##", ".##", ".##", "##."],
    "▶": ["##...", "###..", "####.", "#####", "####.", "###..", "##..."], "▼": [".......", "#######", ".#####.", "..###..", "...#...", ".......", "......."],
    "·": ["..", "..", "..", "##", "##", "..", ".."], "♥": [".##.##.", "#######", "#######", "#######", ".#####.", "..###..", "...#..."], "★": ["...#...", "...#...", "..###..", "#######", ".#####.", ".##.##.", "##...##"]
  };
  const GLYPH = { " ": { w: 3, rows: [], y0: 0 } };
  Object.keys(GL).forEach(ch => { GLYPH[ch] = { w: GL[ch][0].length, rows: GL[ch], y0: 0 }; });
  // a character we have no bitmap for (an accent, a symbol): draw it small on one cached canvas and keep the solid pixels
  let gcv = null;
  function glyph(ch) {
    if (GLYPH[ch]) return GLYPH[ch];
    if (!gcv) { gcv = document.createElement("canvas"); gcv.width = gcv.height = 32; }
    const g = gcv.getContext("2d"); g.clearRect(0, 0, 32, 32); g.fillStyle = "#000"; g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.font = `600 10px ${MONO}`; g.fillText(ch, 4, 22);
    const d = g.getImageData(0, 0, 32, 32).data, on = {}; let x0 = 32, x1 = -1;
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (d[(y * 32 + x) * 4 + 3] >= 110) { (on[y] = on[y] || []).push(x); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    const ys = Object.keys(on).map(Number);
    if (!ys.length) return (GLYPH[ch] = { w: 4, rows: [], y0: 0 });
    const w = x1 - x0 + 2, rows = []; // thickened by one pixel to match the 2-pixel stems
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = Array(w).fill("."); (on[y] || []).forEach(x => { r[x - x0] = "#"; r[x - x0 + 1] = "#"; }); rows.push(r.join("")); }
    return (GLYPH[ch] = { w, rows, y0: Math.min(...ys) - 15 });
  }
  const chars = str => [...String(str).toUpperCase()];
  function pw(str, s) { const cs = chars(str); return cs.reduce((a, ch, i) => a + glyph(ch).w + (i ? 1 : 0), 0) * s; }
  // y is the baseline (bottom of the capitals). col: a colour or one colour per row (a two-tone ramp).
  // o: {align, outline, ow (outline width in px, default one letter pixel), shadow, sd (shadow offset in letter pixels)}
  function ptext(ctx, str, x, y, s, col, o) {
    o = o || {}; const cs = chars(str), w = pw(str, s);
    const x0 = Math.round(o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x), top = Math.round(y) - 7 * s;
    const pass = (c, ox, oy) => {
      let cx = x0;
      cs.forEach(ch => {
        const g = glyph(ch);
        g.rows.forEach((row, r) => {
          const ry = r + g.y0; ctx.fillStyle = Array.isArray(c) ? c[Math.max(0, Math.min(c.length - 1, ry))] : c;
          for (let i = 0; i < row.length;) { if (row[i] !== "#") { i++; continue; } let j = i; while (row[j] === "#") j++; ctx.fillRect(cx + i * s + ox, top + ry * s + oy, (j - i) * s, s); i = j; }
        });
        cx += (g.w + 1) * s;
      });
    };
    const ow = o.ow || s, sd = (o.sd || 1) * s, ring = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].map(([a, b]) => [a * ow, b * ow]);
    if (o.shadow) (o.outline ? ring : [[0, 0]]).forEach(([dx, dy]) => pass(o.shadow, dx + sd, dy + sd));
    if (o.outline) ring.forEach(([dx, dy]) => pass(o.outline, dx, dy));
    pass(col, 0, 0);
    return w;
  }
  // wrap pixel text at spaces and after hyphens and slashes
  function pwrap(str, s, maxW, spacesOnly) {
    const toks = [];
    String(str).toUpperCase().split(/\s+/).filter(Boolean).forEach(word => {
      let cur = "";
      for (const ch of word) { cur += ch; if (!spacesOnly && (ch === "-" || ch === "/")) { toks.push([cur, false]); cur = ""; } }
      if (cur) toks.push([cur, true]); else if (toks.length) toks[toks.length - 1][1] = true;
    });
    const out = []; let line = "", sp = false;
    toks.forEach(([t, space]) => { const cand = line ? line + (sp ? " " : "") + t : t; if (!line || pw(cand, s) <= maxW) line = cand; else { out.push(line); line = t; } sp = space; });
    if (line) out.push(line);
    return out;
  }
  const ramp = (a, b) => [a, a, a, a, b, b, b, b];

  // ── pixel icons (our own 10×10 bitmaps): o = outline, other letters from each icon's palette ──
  const ICONS = {
    potion: [["...oooo...", "...occo...", "....oo....", "...oggo...", "..oaaaao..", ".oabaaaao.", ".oaaaaaao.", ".oaaaaaao.", "..oaaaao..", "...oooo..."], { a: "#e8455f", b: "#ffd0d6", c: "#c08a46", g: "#cfe9ff" }],
    gem: [["..........", "..oooooo..", ".obbaabao.", "obaaaaaaao", "occcccccco", ".oaaaaaao.", "..oaaaao..", "...oaao...", "....oo....", ".........."], { a: "#4fd2e8", b: "#e0fcff", c: "#2a8fb0" }],
    scroll: [[".oooooooo.", "obbbbbbbbo", ".oaaaaaao.", ".oacccaao.", ".oaaaaaao.", ".oaccccao.", ".oaaaaaao.", ".oacccaao.", "obbbbbbbbo", ".oooooooo."], { a: "#f6e7c1", b: "#d2a86a", c: "#9a7b55" }],
    key: [["..........", ".ooo......", "oaaao.....", "oa.aoooooo", "oaaaaaaaao", ".oooooaoao", ".....ooooo", ".........."], { a: "#ffcf4d" }],
    heart: [[".oo...oo.", "oaaooobao", "oaaaaaabo", "oaaaaaaao", ".oaaaaao.", "..oaaao..", "...oao...", "....o...."], { a: "#ff6f86", b: "#ffd2da" }],
    star: [["....o....", "...oao...", "oooobaooo", "oabaaaaao", ".oaaaaao.", "..oaaao..", ".oaaoaao.", ".oao.oao.", ".oo...oo."], { a: "#ffd84a", b: "#fff6c0" }],
    coin: [["..oooo..", ".obbbao.", "obaaaaco", "obacaaco", "obacaaco", "obaaaaco", ".occcco.", "..oooo.."], { a: "#ffc83d", b: "#fff0a8", c: "#c98a1c" }],
    book: [["oooooooooo", "ocaaaaaaao", "ocabbbbaao", "ocaaaaaaao", "ocabbbaaao", "ocaaaaaaao", "ocaaaaaaao", "ocpppppppo", "oooooooooo"], { a: "#5d7cf0", b: "#c7d4ff", c: "#2f47a8", p: "#fff4d8" }],
    glass: [["oooooooo", "obbbbbbo", ".oaaaao.", "..oaao..", "...oo...", "..o..o..", ".o.aa.o.", ".oaaaao.", "obbbbbbo", "oooooooo"], { a: "#ffd36b", b: "#b0773a" }]
  };
  const ITEM_ORDER = ["potion", "gem", "scroll", "key", "heart", "star", "coin", "book"];
  function sprite(ctx, name, cx, cy, s) { // centred on cx, cy
    const [rows, pal] = ICONS[name], w = rows[0].length * s, h = rows.length * s, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    rows.forEach((row, r) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === ".") continue; ctx.fillStyle = ch === "o" ? OUT : pal[ch]; ctx.fillRect(x0 + i * s, y0 + r * s, s, s); } });
  }
  function twinkle(ctx, x, y, s, col) { ctx.fillStyle = col; ctx.fillRect(x - s / 2, y - s * 1.5, s, s * 3); ctx.fillRect(x - s * 1.5, y - s / 2, s * 3, s); }

  // ── windows: a rectangle with stepped pixel corners ──
  function notch(ctx, x, y, w, h, s, n, keep) { // keep: add to the current path instead of starting a new one
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (!keep) ctx.beginPath(); ctx.moveTo(x + n * s, y); ctx.lineTo(x + w - n * s, y);
    for (let i = n; i > 0; i--) { ctx.lineTo(x + w - i * s, y + (n - i + 1) * s); ctx.lineTo(x + w - (i - 1) * s, y + (n - i + 1) * s); }
    ctx.lineTo(x + w, y + h - n * s);
    for (let i = 1; i <= n; i++) { ctx.lineTo(x + w - i * s, y + h - (n - i) * s - s + s); ctx.lineTo(x + w - i * s, y + h - (n - i) * s); }
    ctx.lineTo(x + n * s, y + h);
    for (let i = n; i > 0; i--) { ctx.lineTo(x + n * s - (n - i) * s, y + h - (n - i + 1) * s); ctx.lineTo(x + (i - 1) * s, y + h - (n - i + 1) * s); }
    ctx.lineTo(x, y + n * s);
    for (let i = 1; i <= n; i++) { ctx.lineTo(x + i * s, y + (n - i + 1) * s); ctx.lineTo(x + i * s, y + (n - i) * s); }
    ctx.closePath();
  }
  // outer outline, a rim, an inner line, then the fill: 3U = 18px of border
  function win(ctx, x, y, w, h, fill, rim, shadow) {
    ctx.save();
    if (shadow) { ctx.fillStyle = OUT; notch(ctx, x + 2 * U, y + 2 * U, w, h, U, 2); ctx.fill(); }
    ctx.fillStyle = OUT; notch(ctx, x, y, w, h, U, 2); ctx.fill();
    ctx.fillStyle = rim; notch(ctx, x + U, y + U, w - 2 * U, h - 2 * U, U, 1); ctx.fill();
    ctx.fillStyle = OUT; notch(ctx, x + 2 * U, y + 2 * U, w - 4 * U, h - 4 * U, U, 1); ctx.fill();
    ctx.fillStyle = fill; ctx.fillRect(x + 3 * U, y + 3 * U, w - 6 * U, h - 6 * U);
    ctx.restore();
  }
  function cursor(ctx, x, y, col) { ptext(ctx, "▼", x, y, U, col, { shadow: OUT }); } // the "more text" triangle
  function tab(ctx, x, y, label, fill, ink, right) { // a small label window sitting on a window's top border
    const s = 4, tw = pw(label, s) + 4 * U + 2 * U; if (right) x -= tw;
    ctx.save(); ctx.fillStyle = OUT; notch(ctx, x, y - 26, tw, 52, U, 1); ctx.fill();
    ctx.fillStyle = fill; ctx.fillRect(x + U, y - 26 + U, tw - 2 * U, 52 - 2 * U); ctx.restore();
    ptext(ctx, label, x + tw / 2, y + 14, s, ink, { align: "center" });
  }
  // segmented gauge: n blocks, the first `on` lit
  function gauge(ctx, x, y, w, h, n, on, col, off) {
    x = Math.round(x); w = Math.round(w);
    ctx.fillStyle = OUT; ctx.fillRect(x, y, w, h);
    const sw = (w - U * (n + 1)) / n;
    for (let i = 0; i < n; i++) {
      const sx = Math.round(x + U + i * (sw + U)), ex = Math.round(x + U + i * (sw + U) + sw);
      ctx.fillStyle = i < on ? col : off; ctx.fillRect(sx, y + U, ex - sx, h - 2 * U);
      if (i < on) { ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fillRect(sx, y + U, ex - sx, U); }
    }
  }
  function block(ctx, x, y, w, h, col) { // a bevelled block
    ctx.fillStyle = OUT; ctx.fillRect(x - U, y - U, w + 2 * U, h + 2 * U);
    ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = K.mix(col, "#ffffff", 0.35); ctx.fillRect(x, y, w, U); ctx.fillRect(x, y, U, h);
    ctx.fillStyle = K.mix(col, "#000000", 0.3); ctx.fillRect(x, y + h - U, w, U); ctx.fillRect(x + w - U, y + U, U, h - U);
  }
  // Bayer-dithered band: density rises from 0 at y0 to `max` at y1
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ctx, y0, y1, col, max, s) {
    ctx.fillStyle = col; ctx.beginPath();
    const a = Math.min(y0, y1), b = Math.max(y0, y1);
    for (let y = a; y < b; y += s) {
      const t = Math.abs((y + s / 2) - y0) / Math.abs(y1 - y0) * max;
      for (let x = 0, c = 0; x < W; x += s, c++) if ((BAYER[((y / s) % 4) * 4 + (c % 4)] + 0.5) / 16 < t) ctx.rect(x, y, s, s);
    }
    ctx.fill();
  }
  function stars(ctx, r, n) {
    for (let i = 0; i < n; i++) {
      const x = Math.round((40 + r() * (W - 80)) / U) * U, y = Math.round((200 + r() * (H - 420)) / U) * U, t = r();
      if (y > 1590 && x > M - 20 && x < W - M + 20) continue; // keep the footnotes clean
      const col = t < 0.15 ? GOLD : t < 0.3 ? MINTB : CREAM;
      if (t > 0.9 && (x < M - 30 || x > W - M + 30)) { ctx.globalAlpha = 0.85; twinkle(ctx, x, y, U, col); }
      else { ctx.globalAlpha = 0.18 + r() * 0.4; ctx.fillStyle = col; ctx.fillRect(x, y, U, U); }
    }
    ctx.globalAlpha = 1;
  }
  // the cover's landscape: a moon rising behind two stepped ridges, a lone tower with a lit window
  function scenery(ctx) {
    const s = 12;
    // moon
    const mx = 800, my = 1500, R = 8;
    for (let by = -R; by <= R; by++) for (let bx = -R; bx <= R; bx++) {
      if (bx * bx + by * by > R * R + 2) continue;
      const crater = (bx + 3) ** 2 + (by + 2) ** 2 < 4 || (bx - 3) ** 2 + (by - 3) ** 2 < 3 || (bx - 2) ** 2 + (by + 5) ** 2 < 2;
      ctx.fillStyle = crater ? "#e0cf98" : bx + by < -6 ? "#fffbe6" : "#f7e8b4"; ctx.fillRect(mx + bx * s, my + by * s, s, s);
    }
    const ridge = (col, peaks, base) => {
      ctx.fillStyle = col;
      for (let x = 0; x < W; x += s) { let y = base; peaks.forEach(([px, py, sl]) => { y = Math.min(y, py + Math.abs(x + s / 2 - px) * sl); }); y = Math.round(y / s) * s; ctx.fillRect(x, y, s, H - y); }
    };
    ridge("#283070", [[170, 1500, 0.55], [520, 1560, 0.5], [1000, 1530, 0.6]], 1700);
    ridge("#3d1f4c", [[-40, 1610, 0.3], [380, 1660, 0.25], [700, 1620, 0.32], [1100, 1640, 0.3]], 1720);
    ctx.fillStyle = "#1c0f28"; ctx.fillRect(0, 1740, W, H - 1740);
    // tower
    const tx = 180, tw = 72;
    ctx.fillStyle = "#24132f"; ctx.fillRect(tx, 1530, tw, 210);
    for (let i = 0; i < 6; i++) ctx.fillRect(tx + i * U, 1530 - (i + 1) * s, tw - 2 * i * U, s);
    ctx.fillRect(tx + tw / 2 - U / 2, 1446, U, 24);
    ctx.fillStyle = GOLD; ctx.fillRect(tx + 24, 1566, 24, 36); ctx.fillStyle = AMBER; ctx.fillRect(tx + 24, 1590, 24, 12);
    ctx.fillStyle = "#24132f"; ctx.fillRect(tx + 33, 1566, U, 36); ctx.fillRect(tx + 24, 1581, 24, U);
  }

  // ── stat screen shared by the reader and writer number cards ──
  function statScreen(ctx, k, top, big, under, rows, note) {
    ptext(ctx, "LEVEL UP", W / 2, 286, 8, ramp(GOLD, AMBER), { align: "center", outline: OUT, shadow: C.hot, sd: 1 });
    const lw = pw("LEVEL UP", 8);
    twinkle(ctx, W / 2 - lw / 2 - 50, 250, U, GOLD); twinkle(ctx, W / 2 + lw / 2 + 50, 262, U, MINTB); twinkle(ctx, W / 2 + lw / 2 + 92, 218, U, CREAM);
    ptext(ctx, top, W / 2, 392, 6, CREAM, { align: "center" });
    let s = 30; while (s > 8 && pw(big, s) > W - 2 * M) s--;
    ptext(ctx, big, W / 2, 440 + 7 * s, s, ["#fff6c8", "#ffe58a", GOLD, GOLD, "#ffbd3a", AMBER, AMBER, AMBER], { align: "center", outline: OUT, ow: U, shadow: C.hot, sd: 1 });
    ptext(ctx, under, W / 2, 440 + 7 * s + 100, 6, CREAM, { align: "center" });
    const X0 = 72, X1 = W - 72, wy = 800, RH = 150, wh = 36 + 40 + rows.length * RH - 20;
    win(ctx, X0, wy, X1 - X0, wh, C.violet, GOLD, true);
    tab(ctx, X0 + 32, wy, "STATS", CREAM, OUT);
    const VC = [MINTB, ROSE, GOLD, SKY];
    rows.forEach(([v, label, icon], i) => {
      const y = wy + 18 + 40 + i * RH, x = X0 + 18 + 26;
      sprite(ctx, icon, x + 30, y + 46, 6);
      ptext(ctx, v, x + 92, y + 49, 7, VC[i % 4]);
      ctx.fillStyle = CREAM; ctx.font = `400 32px ${MONO}`; K.text(ctx, label, x + 92, y + 100, X1 - 18 - 26 - x - 92, 38, 1);
    });
    ctx.fillStyle = CREAM; ctx.globalAlpha = 0.8; ctx.font = `400 26px ${MONO}`; K.text(ctx, note, M, 1640, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
  }

  function heading(ctx, str, y, k, one) {
    const col = ctx.fillStyle, light = isLight(col), maxW = W - 2 * M;
    let s = 12; while (s > 4 && pw(str, s) > maxW) s--;
    let ls = [str];
    if (!one && s < 8) { // two lines: break at spaces if that keeps the letters big enough, else after hyphens too
      let sp = 11; while (sp > 8 && pwrap(str, sp, maxW, true).length > 2) sp--;
      const keep = pwrap(str, sp, maxW, true).length <= 2 && pwrap(str, sp, maxW, true).every(l => pw(l, sp) <= maxW);
      if (keep) { s = sp; ls = pwrap(str, s, maxW, true); }
      else { s = 11; while (s > 4 && pwrap(str, s, maxW).length > 2) s--; ls = pwrap(str, s, maxW); }
    }
    ctx.save();
    ls.forEach((l, i) => ptext(ctx, l, M, y + i * 100, s, light ? ramp(CREAM, GOLD) : col, { shadow: light ? C.hot : "rgba(168,32,63,0.45)" }));
    ctx.restore();
    return y + ls.length * 100;
  }

  F.addStyle("quest", {
    label: "Quest Log",
    files: [["IBM Plex Mono", "IBMPlexMono-Regular.ttf", { weight: "400" }], ["IBM Plex Mono", "IBMPlexMono-SemiBold.ttf", { weight: "600" }]],
    // dark: night blue and plum; light: parchment, pale gold, pale peach, pale mint, pale lavender; hot: crimson
    c: { ink: "#161a3f", violet: "#3d1f4c", paper: "#f3e6c4", sun: "#f6da8e", coral: "#f5c4ad", mint: "#c3eccf", lilac: "#dcd5f2", hot: "#a8203f" },
    // IBM Plex Mono (the full font) has the Vietnamese letters, so a Vietnamese line keeps it
    safe: f => /Plex Mono/.test(f.split(",")[0]) ? f : null,
    font(size, weight, role, italic) {
      if (role === "serif") return `400 ${Math.round(size * 0.8)}px ${MONO}`;
      if (weight >= 800) return `600 ${Math.round(size * 0.8)}px ${MONO}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.8)}px ${MONO}`;
      return `400 ${Math.round(size * 0.84)}px ${MONO}`;
    },
    heading,
    frame(ctx, k) {
      const d = dark(k.bg), fg = k.fg, r = k.rnd;
      ctx.save();
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      if (d) stars(ctx, r, 90);
      else { const t = K.mix(k.bg, C.ink, 0.09); dither(ctx, 230, 0, t, 0.55, 12); dither(ctx, 1560, 1920, t, 0.6, 12); }
      if (k.id === "cover" || k.id === "wcover") scenery(ctx);
      // screen edge: a stepped border
      ctx.fillStyle = d ? K.mix(k.bg, CREAM, 0.22) : K.mix(k.bg, C.ink, 0.8);
      notch(ctx, 24, 24, W - 48, H - 48, U, 3); notch(ctx, 36, 36, W - 72, H - 72, U, 2, true); ctx.fill("evenodd");
      // level and XP bar: one segment per card
      const lv = "LV" + String(k.idx + 1).padStart(2, "0");
      ptext(ctx, lv, M, 98, 4, d ? GOLD : fg);
      const bx = M + pw(lv, 4) + 28;
      gauge(ctx, bx, 68, W - M - bx, 32, k.total, k.idx + 1, d ? GOLD : C.violet, d ? K.mix(k.bg, CREAM, 0.14) : K.mix(k.bg, C.ink, 0.12));
      ctx.fillStyle = fg; ctx.font = `600 30px ${MONO}`; ctx.textAlign = "left"; ctx.fillText(k.head, M, 158, W - 2 * M);
      if (!k.opts.clean) {
        const y = 1774, h = 92;
        win(ctx, 60, y, W - 120, h, k.bg === C.ink ? C.violet : C.ink, d ? GOLD : CREAM, false);
        ctx.fillStyle = CREAM; ctx.font = `600 36px ${MONO}`; ctx.textAlign = "center"; ctx.fillText("ficwrapped.yansquared.com", W / 2, y + 60, W - 300); ctx.textAlign = "left";
        cursor(ctx, W - 60 - 18 - 64, y + 70, GOLD);
      } else {
        ctx.globalAlpha = 0.7; ptext(ctx, "FICWRAPPED", W / 2, 1846, 4, fg, { align: "center" }); ctx.globalAlpha = 1;
      }
      ctx.restore();
    },
    mark(ctx, x, y, s) { sprite(ctx, "star", x + s, y + s, Math.max(2, Math.round(s / 5))); },
    panel(ctx, x, y, w, h, fill, r, shadow) {
      win(ctx, x, y, w, h, fill, K.mix(fill, "#ffffff", 0.7), shadow);
      if (shadow) cursor(ctx, x + w - 3 * U - 54, y + h - 3 * U - 2, dark(fill) ? GOLD : C.hot);
    },
    rank(ctx, list, y, fg, accent, o, k) {
      const items = list.slice(0, o.n); if (!items.length) return y;
      const id = (k && k.id) || "", max = items[0].n || 1;
      const kind = /ship/.test(id) ? 1 : /fandom/.test(id) ? 0 : 2;
      const TAB = ["WORLDS", "BONDS", "PARTY"][kind], LAB = ["XP", "♥", "HP"][kind], BAR = [GOLD, ROSE, MINTB][kind];
      const X0 = 72, X1 = W - 72, inL = X0 + 18 + 24, inR = X1 - 18 - 24, nameX = inL + 84, LH = Math.round(o.size * 0.92);
      ctx.save();
      const nf = `600 ${Math.round(o.size * 0.76)}px ${MONO}`; ctx.font = nf;
      const names = items.map(x => K.lines(ctx, o.label(x), inR - nameX, 2));
      const counts = items.map(x => `${K.fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`.toUpperCase());
      const cw = Math.max(...counts.map(c => pw(c, 4)));
      const rowH = n => n.length * LH + 76 + Math.max(0, 5 - items.length) * 16;
      const top = y - 36, h = 18 + 44 + names.reduce((a, n) => a + rowH(n), 0) + 6;
      win(ctx, X0, top, X1 - X0, h, C.violet, GOLD, true);
      tab(ctx, X0 + 32, top, TAB, CREAM, OUT);
      let yy = top + 18 + 44 + LH * 0.72;
      items.forEach((x, i) => {
        // rank in a small slot; the leader's slot is gold
        const sy = Math.round(yy - LH * 0.72);
        ctx.fillStyle = OUT; ctx.fillRect(inL, sy, 60, 60); ctx.fillStyle = i ? K.mix(C.violet, CREAM, 0.16) : GOLD; ctx.fillRect(inL + U, sy + U, 48, 48);
        ptext(ctx, String(i + 1), inL + 30, sy + 44, 4, i ? CREAM : OUT, { align: "center" });
        ctx.fillStyle = CREAM; ctx.font = nf; names[i].forEach((l, j) => ctx.fillText(l, nameX, yy + j * LH));
        const by = Math.round(yy + (names[i].length - 1) * LH + 22);
        ptext(ctx, LAB, nameX, by + 30, 4, BAR);
        const gx = nameX + 64, gw = inR - cw - 24 - gx;
        gauge(ctx, gx, by + 2, gw, 30, 14, Math.max(1, Math.round(14 * x.n / max)), BAR, K.mix(C.violet, CREAM, 0.12));
        ptext(ctx, counts[i], inR, by + 30, 4, CREAM, { align: "right" });
        yy += rowH(names[i]);
      });
      ctx.restore();
      return top + h + 30;
    },
    cards: {
      cover(ctx, st, o, k) {
        const writer = st.kind === "writer", cx = W / 2;
        ctx.fillStyle = CREAM; ctx.textAlign = "center"; ctx.font = `600 50px ${MONO}`;
        ctx.fillText(o.user ? `${o.user}'s` : "Your", cx, 400, W - 2 * M);
        const yr = st.year === "all" ? "EVER" : String(st.year);
        let s = 32; while (s > 10 && pw(yr, s) > W - 2 * M) s--;
        ptext(ctx, yr, cx, 446 + 7 * s, s, ["#fff6c8", "#ffe58a", GOLD, GOLD, "#ffbd3a", AMBER, "#e8782a"], { align: "center", outline: OUT, ow: U, shadow: C.hot, sd: 1 });
        ptext(ctx, writer ? "ON AO3, WRITTEN" : "ON AO3, WRAPPED", cx, 446 + 7 * s + 124, 8, ramp(CREAM, "#ffe9b0"), { align: "center", shadow: C.hot });
        // the dialog box
        ctx.font = `600 38px ${MONO}`;
        const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
        const ls = K.lines(ctx, line, W - 2 * M - 120, 3), by = 900, bh = 80 + ls.length * 54 + 30;
        win(ctx, 72, by, W - 144, bh, C.violet, GOLD, true);
        ctx.fillStyle = CREAM; ctx.textAlign = "left"; ls.forEach((l, i) => ctx.fillText(l, 72 + 18 + 40, by + 100 + i * 54));
        cursor(ctx, W - 72 - 18 - 58, by + bh - 18 - 4, GOLD);
        // title menu
        const my = by + bh + 120, mx = 300;
        ptext(ctx, "▶", mx - 56, my, 6, GOLD);
        ptext(ctx, "CONTINUE", mx, my, 6, GOLD, { shadow: OUT });
        ctx.globalAlpha = 0.72; ptext(ctx, st.year === "all" ? "KEEP READING" : `START ${Number(st.year) + 1}`, mx, my + 80, 6, CREAM); ctx.globalAlpha = 1;
        ctx.textAlign = "left";
        return C.ink;
      },
      numbers(ctx, st, o, k) {
        statScreen(ctx, k, K.lx("YOU OPENED"), K.fmt(st.works), st.works === 1 ? "FIC" : "DIFFERENT FICS",
          [[K.fmt(st.words), "words, give or take", "scroll"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth", "book"],
            [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading", "glass"], [K.fmt(st.visits), K.lx("visits in total"), "key"]],
          K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
        return C.ink;
      },
      wwords(ctx, st, o, k) {
        statScreen(ctx, k, "YOU WROTE", K.fmt(st.words), st.year === "all" ? "WORDS ON AO3" : `WORDS IN ${st.year}`,
          [[K.fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated"), "scroll"],
            [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth", "book"],
            [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms", "gem"], [K.fmt(st.avgWords), "words per work", "coin"]],
          st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
        return C.ink;
      },
      tags(ctx, st, o, k) {
        ctx.fillStyle = C.ink; heading(ctx, "Your tags, wrangled", 330, k, true);
        ctx.font = `400 32px ${MONO}`; ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 420, W - 2 * M);
        const list = st.tags.slice(0, 14), n = list.length, slots = Math.max(8, n + (n % 2)), rowsN = slots / 2;
        const X0 = 72, X1 = W - 72, top = 500, inL = X0 + 18 + 24, inR = X1 - 18 - 24;
        const RH = Math.min(164, Math.floor((1720 - top - 18 * 2 - 40) / rowsN)), h = 18 * 2 + 40 + rowsN * RH - 10;
        win(ctx, X0, top, X1 - X0, h, C.violet, GOLD, true);
        tab(ctx, X0 + 32, top, "ITEMS", CREAM, OUT);
        tab(ctx, X1 - 32, top, `${n}/${slots}`, GOLD, OUT, true);
        const colW = (inR - inL - 28) / 2, SB = 108;
        for (let i = 0; i < slots; i++) {
          const cx = Math.round(inL + (i % 2) * (colW + 28)), cy = top + 18 + 40 + Math.floor(i / 2) * RH;
          ctx.fillStyle = OUT; ctx.fillRect(cx, cy, SB, SB);
          ctx.fillStyle = i < 3 && i < n ? GOLD : K.mix(C.violet, CREAM, 0.2); ctx.fillRect(cx + U, cy + U, SB - 2 * U, SB - 2 * U);
          ctx.fillStyle = K.mix(C.violet, "#000000", 0.25); ctx.fillRect(cx + 2 * U, cy + 2 * U, SB - 4 * U, SB - 4 * U);
          if (i >= n) continue;
          const t = list[i];
          sprite(ctx, ITEM_ORDER[i % ITEM_ORDER.length], cx + SB / 2, cy + SB / 2, 7);
          ctx.fillStyle = CREAM; ctx.font = `600 30px ${MONO}`;
          const ty = K.text(ctx, t.name, cx + SB + 18, cy + 30, colW - SB - 18, 36, 2);
          ptext(ctx, "×" + K.fmt(t.n), cx + SB + 18, ty + 2, 4, i < 3 ? GOLD : MINTB);
        }
        return C.lilac;
      },
      ratings(ctx, st, o, k) {
        ctx.fillStyle = C.paper; heading(ctx, "How spicy was your year?", 330, k);
        const writer = st.kind === "writer", base = writer ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(r => r.n));
        const LET = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "-" };
        const X0 = 72, X1 = W - 72, top = 520, RH = 148, h = 18 * 2 + 44 + st.ratings.length * RH - 24, inL = X0 + 18 + 26, inR = X1 - 18 - 26;
        win(ctx, X0, top, X1 - X0, h, C.violet, GOLD, true);
        tab(ctx, X0 + 32, top, "SPICE METER", CREAM, OUT);
        st.ratings.forEach((r, i) => {
          const y = top + 18 + 44 + i * RH, col = K.RCOL[r.name];
          ctx.fillStyle = OUT; ctx.fillRect(inL, y, 80, 80); ctx.fillStyle = col; ctx.fillRect(inL + U, y + U, 68, 68);
          ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(inL + U, y + U, 68, U);
          ptext(ctx, LET[r.name] || "?", inL + 40, y + 61, 6, OUT, { align: "center" });
          const pct = base ? Math.round(r.n / base * 100) : 0;
          ptext(ctx, K.RSHORT[r.name], inL + 108, y + 35, 5, CREAM);
          ptext(ctx, `${K.fmt(r.n)} · ${pct}%`, inR, y + 35, 4, CREAM, { align: "right" });
          gauge(ctx, inL + 108, y + 50, inR - inL - 108, 30, 20, r.n ? Math.max(1, Math.round(20 * r.n / max)) : 0, col, K.mix(C.violet, CREAM, 0.12));
        });
        const cats = st.cats.slice(0, 4);
        if (cats.length) {
          const cy = top + h + 80; ptext(ctx, "CATEGORIES", M, cy, 4, CREAM);
          const gap = 20, cwid = (W - 2 * M - gap * 3) / 4;
          cats.forEach((c, i) => {
            const x = Math.round(M + i * (cwid + gap)), y = cy + 30;
            win(ctx, x, y, cwid, 130, C.violet, K.mix(C.violet, CREAM, 0.3), false);
            if (/^(F\/F|F\/M|Gen|M\/M|Multi|Other)$/.test(c.name)) { let s = 5; while (s > 3 && pw(c.name, s) > cwid - 50) s--; ptext(ctx, c.name, x + cwid / 2, y + 66, s, CREAM, { align: "center" }); }
            else { ctx.fillStyle = CREAM; ctx.font = `600 28px ${MONO}`; ctx.textAlign = "center"; ctx.fillText(c.name, x + cwid / 2, y + 66, cwid - 50); ctx.textAlign = "left"; } // AO3's six categories are fixed; anything else is drawn as data
            ptext(ctx, `${Math.round(c.n / Math.max(1, base) * 100)}%`, x + cwid / 2, y + 108, 4, GOLD, { align: "center" });
          });
        }
        return C.ink;
      },
      type(ctx, st, o, k) {
        const t = st.type, writer = st.kind === "writer", name = t.name.replace(/^The /, "");
        ptext(ctx, writer ? "YOUR WRITER TYPE" : "YOUR READER TYPE", M, 300, 6, C.ink);
        sprite(ctx, writer ? "scroll" : "book", W - M - 50, 300, 10);
        let s = 16, ls = pwrap(name, s, W - 2 * M); while (s > 4 && (ls.length > 3 || ls.some(l => pw(l, s) > W - 2 * M))) { s--; ls = pwrap(name, s, W - 2 * M); }
        ctx.font = `400 36px ${MONO}`; const tl0 = K.lines(ctx, t.line, W - 2 * M - 110, 4).length;
        const tall = 450 + 7 * s + (ls.length - 1) * 10 * s + 70 + 96 + tl0 * 52 + (t.traits.length ? 90 + 76 + t.traits.length * 70 : 0);
        const dy = Math.max(0, Math.min(170, Math.round((1690 - tall) / 2)));
        ptext(ctx, "THE", M, 420 + dy, 6, C.hot);
        let y = 450 + dy + 7 * s;
        ls.forEach((l, i) => ptext(ctx, l, M, y + i * 10 * s, s, ramp(C.ink, C.violet), { shadow: "rgba(168,32,63,0.45)" }));
        y += (ls.length - 1) * 10 * s + 70;
        ctx.font = `400 36px ${MONO}`; const tl = K.lines(ctx, t.line, W - 2 * M - 110, 4), bh = 96 + tl.length * 52;
        win(ctx, M - 24, y, W - 2 * M + 48, bh, C.paper, K.mix(C.paper, "#ffffff", 0.7), true);
        ctx.fillStyle = C.ink; tl.forEach((l, i) => ctx.fillText(l, M + 30, y + 78 + i * 52));
        cursor(ctx, W - M + 24 - 18 - 54, y + bh - 18 - 2, C.hot);
        if (t.traits.length) {
          const py = y + bh + 90, ph = 18 * 2 + 40 + t.traits.length * 70;
          win(ctx, M - 24, py, W - 2 * M + 48, ph, C.violet, GOLD, false);
          tab(ctx, M + 8, py, "WITH A SIDE OF", CREAM, OUT);
          t.traits.forEach((tr, i) => {
            let ss = 5; while (ss > 3 && pw("+ " + tr, ss) > W - 2 * M - 40) ss--;
            ptext(ctx, "+ " + tr, M + 20, py + 18 + 40 + 40 + i * 70, ss, i ? MINTB : GOLD);
          });
        }
        return C.coral;
      },
      reread(ctx, st, o, k) {
        const w = st.reread, FWG = typeof FW !== "undefined" ? FW : null;
        ctx.fillStyle = C.paper; heading(ctx, "The one you couldn't put down", 330, k);
        ctx.font = `400 50px ${MONO}`; const tl = K.lines(ctx, w.t, W - 2 * M - 70, 4);
        const fl = (w.f || []).map(f => FWG && FWG.shortFandom ? FWG.shortFandom(f) : f).join(", ");
        const top = 540, bx = M - 24, bw = W - 2 * M + 48, bh = 74 + tl.length * 62 + 40 + (fl ? 48 : 0) + 76;
        win(ctx, bx, top, bw, bh, C.paper, K.mix(C.paper, "#ffffff", 0.7), true);
        tab(ctx, bx + 32, top, "SAVE POINT", GOLD, OUT);
        ctx.fillStyle = C.ink; ctx.font = `400 50px ${MONO}`; tl.forEach((l, i) => ctx.fillText(l, M + 24, top + 96 + i * 62));
        let y = top + 96 + (tl.length - 1) * 62 + 64;
        ctx.font = `400 34px ${MONO}`; K.text(ctx, "by " + w.a.join(", "), M + 24, y, W - 2 * M - 70, 46, 1);
        if (fl) { ctx.fillStyle = C.violet; ctx.font = `600 34px ${MONO}`; K.text(ctx, fl, M + 24, y + 48, W - 2 * M - 70, 46, 1); }
        ctx.fillStyle = C.ink; ctx.font = `400 30px ${MONO}`; ctx.fillText(`${K.fmt(w.w)} words`, M + 24, top + bh - 42);
        // the visit counter: a big pixel number, one pip per visit, the line
        const big = `${K.fmt(w.v)}×`; let s = 26; while (s > 8 && pw(big, s) > W - 2 * M) s--;
        const pips = Math.min(w.v, 20), gh = 7 * s + 40 + 34 + 60 + 50, gy = Math.max(top + bh + 70, Math.round((top + bh + 1720 - gh) / 2));
        ptext(ctx, big, W / 2, gy + 7 * s, s, ["#fff6c8", "#ffe58a", GOLD, GOLD, "#ffbd3a", AMBER, AMBER], { align: "center", outline: OUT, ow: U, shadow: C.hot, sd: 1 });
        const pw0 = 30, pg = 12, px = Math.round(W / 2 - (pips * (pw0 + pg) - pg) / 2 - (w.v > 20 ? 40 : 0));
        for (let i = 0; i < pips; i++) block(ctx, px + i * (pw0 + pg), gy + 7 * s + 52, pw0, pw0, i ? MINTB : GOLD);
        if (w.v > 20) ptext(ctx, "+" + K.fmt(w.v - 20), px + pips * (pw0 + pg) + 6, gy + 7 * s + 52 + 30, 4, CREAM);
        ctx.fillStyle = CREAM; ctx.font = `600 40px ${MONO}`; ctx.textAlign = "center";
        ctx.fillText(w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", W / 2, gy + 7 * s + 40 + 34 + 76, W - 2 * M); ctx.textAlign = "left";
        return C.violet;
      },
      months(ctx, st, o, k) {
        ctx.fillStyle = C.ink; heading(ctx, "Your reading year", 330, k, true);
        const b = st.busiest; ctx.fillStyle = C.ink; ctx.font = `400 36px ${MONO}`;
        K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(st.months[b])} fic${st.months[b] === 1 ? "" : "s"}.`, M, 430, W - 2 * M, 50, 2);
        const max = Math.max(1, ...st.months), NB = 11, base = 1440, cw = (W - 2 * M) / 12, bw = 54, bh = 48, gap = 12;
        st.months.forEach((n, i) => {
          const nb = n ? Math.max(1, Math.round(NB * n / max)) : 0, x = Math.round(M + i * cw + (cw - bw) / 2);
          for (let j = 0; j < nb; j++) block(ctx, x, base - (j + 1) * (bh + gap) + gap, bw, bh, i === b ? C.hot : C.violet);
          if (!n) { ctx.strokeStyle = K.mix(C.paper, C.ink, 0.35); ctx.lineWidth = U; ctx.setLineDash([U, U]); ctx.strokeRect(x - U / 2, base - bh - U / 2, bw + U, bh + U); ctx.setLineDash([]); }
          ptext(ctx, K.MONTHS[i][0], M + i * cw + cw / 2, base + 76, 5, i === b ? C.hot : C.ink, { align: "center" });
          if (i === b) {
            const tyy = base - nb * (bh + gap) - 22;
            ptext(ctx, K.fmt(n), M + i * cw + cw / 2, tyy, 4, C.hot, { align: "center" });
            ptext(ctx, "★", M + i * cw + cw / 2, tyy - 44, 5, C.hot, { align: "center" });
          }
        });
        ctx.fillStyle = C.ink; ctx.fillRect(M - 12, base + 6, W - 2 * M + 24, U);
        ctx.globalAlpha = 0.78; ctx.font = `400 26px ${MONO}`;
        K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1626, W - 2 * M, 38, 3);
        ctx.globalAlpha = 1;
        return C.paper;
      }
    }
  });
  F.STYLES.quest.cards.wcover = F.STYLES.quest.cards.cover;
})();
