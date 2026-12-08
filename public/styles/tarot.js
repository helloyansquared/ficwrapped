/* Tarot: every card is a card from a reader's tarot deck. Midnight and parchment cards in a gold double frame,
   a numeral and a card name on a banner at the bottom, star-dusted night skies, roman-numeral rankings on gold rules.
   Generic pastiche of tarot conventions (major arcana names are public domain); no specific deck's art. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const GOLD = "#d4b062", GOLD_D = "#8c6a22";
  const DISP = "'Instrument Serif', Literata, Georgia, serif", BOOK = "Fraunces, Literata, Georgia, serif", BODY = "Literata, Georgia, serif";
  // the card name on each card's banner (major arcana numbering)
  const NAMES = {
    cover: ["0", "The Reader"], numbers: ["IX", "The Hermit"], fandoms: ["XVII", "The Star"], ships: ["VI", "The Lovers"], characters: ["XVIII", "The Moon"],
    tags: ["X", "Wheel of Fortune"], ratings: ["XV", "The Devil"], reread: ["II", "The High Priestess"], longhaul: ["VIII", "Strength"], months: ["XXI", "The World"],
    type: ["I", "The Magician"], summary: ["XIX", "The Sun"],
    wcover: ["0", "The Writer"], wwords: ["IX", "The Hermit"], wreach: ["III", "The Empress"], wtop: ["XIX", "The Sun"], wloved: ["XVII", "The Star"],
    wfandoms: ["XXI", "The World"], wships: ["VI", "The Lovers"], wchars: ["XVIII", "The Moon"], wsummary: ["XX", "Judgement"]
  };
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const dark = bg => bg === C.ink || bg === C.violet;
  // letter-spaced capitals, drawn one character at a time (ctx.letterSpacing isn't on every phone)
  function spaced(ctx, str, x, y, gap, align) {
    const ws = [...str].map(ch => ctx.measureText(ch).width); const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    let cx = align === "center" ? x - total / 2 : x; ctx.textAlign = "left";
    [...str].forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + gap; });
    return total;
  }
  function diamond(ctx, x, y, s, fill, stroke) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.7, y); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); } }
  function sparkle(ctx, x, y, s, col) { K.shape(ctx, "sparkle", x, y, s, 0, col); }
  function sky(ctx, rnd, col, n, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    for (let i = 0; i < n; i++) { const x = 60 + rnd() * (W - 120), y = 60 + rnd() * (H - 120), r = rnd();
      if (r < 0.18) sparkle(ctx, x, y, 14 + rnd() * 18, col); else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 1.5 + rnd() * 2.5, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
  }
  function goldFrame(ctx, col) {
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.strokeRect(30, 30, W - 60, H - 60);
    ctx.lineWidth = 2; ctx.strokeRect(48, 48, W - 96, H - 96);
    [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]].forEach(([x, y]) => diamond(ctx, x, y, 16, col));
  }
  function banner(ctx, k, gold, ink, fill) {
    const [num, name] = NAMES[k.id] || [ROMAN[k.idx] || "", "The Reader"];
    const y = 1712, w = 640, x = (W - w) / 2, h = 92;
    ctx.beginPath(); // a ribbon with notched ends
    ctx.moveTo(x - 34, y); ctx.lineTo(x + w + 34, y); ctx.lineTo(x + w + 10, y + h / 2); ctx.lineTo(x + w + 34, y + h); ctx.lineTo(x - 34, y + h); ctx.lineTo(x - 10, y + h / 2); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = ink; ctx.font = `46px ${DISP}`;
    let nm = name.toUpperCase(); let gap = 7;
    while (spacedWidth(ctx, nm, gap) > w - 20 && gap > 1) gap--;
    spaced(ctx, nm, W / 2, y + 62, gap, "center");
    ctx.fillStyle = gold; ctx.font = `600 40px ${BOOK}`; ctx.textAlign = "center"; ctx.fillText(num, W / 2, 214); ctx.textAlign = "left";
    ctx.strokeStyle = gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 150, 201); ctx.lineTo(W / 2 - 60, 201); ctx.moveTo(W / 2 + 60, 201); ctx.lineTo(W / 2 + 150, 201); ctx.stroke();
    diamond(ctx, W / 2 - 160, 201, 7, gold); diamond(ctx, W / 2 + 160, 201, 7, gold);
  }
  function spacedWidth(ctx, str, gap) { return [...str].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + gap * ([...str].length - 1); }

  F.addStyle("tarot", {
    label: "Tarot",
    files: [["Instrument Serif", "instrument-serif-latin-400-normal.woff2", { weight: "400" }], ["Instrument Serif", "instrument-serif-latin-400-italic.woff2", { weight: "400", style: "italic" }],
      ["Fraunces", "fraunces-latin-600-normal.woff2", { weight: "600" }], ["Fraunces", "fraunces-latin-700-normal.woff2", { weight: "700" }]],
    // ink and violet are the night cards; the light slots are parchments in four tints
    c: { ink: "#141936", violet: "#231d47", paper: "#f4ead3", sun: "#ecd9a4", coral: "#efd3c6", mint: "#dde2c8", lilac: "#e5dfee", hot: "#8a2f3c" },
    font(size, weight, role, italic) {
      if (role === "serif") return `italic ${Math.round(size * 1.12)}px ${DISP}`;
      if (weight >= 800) return `${Math.round(size * 1.1)}px ${DISP}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.9)}px ${BOOK}`;
      return `${Math.round(size * 0.95)}px ${BODY}`;
    },
    frame(ctx, k) {
      const d = dark(k.bg), gold = d ? GOLD : GOLD_D;
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      if (d) { const g = ctx.createRadialGradient(W / 2, H * 0.42, 100, W / 2, H * 0.42, 1100); g.addColorStop(0, "rgba(90,80,160,0.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); sky(ctx, k.rnd, GOLD, 110, 0.55); }
      else { const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(110,80,30,0.22)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); sky(ctx, k.rnd, GOLD_D, 40, 0.18); }
      goldFrame(ctx, gold);
      // progress: a row of small diamonds
      const n = k.total, step = 30, x0 = W / 2 - (n - 1) * step / 2;
      for (let i = 0; i < n; i++) diamond(ctx, x0 + i * step, 86, 8, i <= k.idx ? gold : null, i <= k.idx ? null : gold);
      ctx.fillStyle = k.fg; ctx.font = `italic 34px ${DISP}`; ctx.textAlign = "center"; ctx.fillText(k.head, W / 2, 150, W - 2 * M); ctx.textAlign = "left";
      banner(ctx, k, gold, k.fg, k.bg);
      ctx.fillStyle = k.fg; ctx.globalAlpha = 0.85;
      if (!k.opts.clean) { ctx.font = `26px ${DISP}`; spaced(ctx, "FICWRAPPED.YANSQUARED.COM", W / 2, 1852, 4, "center"); }
      else { ctx.font = `24px ${DISP}`; spaced(ctx, "FICWRAPPED", W / 2, 1852, 6, "center"); }
      ctx.globalAlpha = 1;
    },
    mark() {},
    panel(ctx, x, y, w, h, fill, r, shadow) {
      const gold = dark(fill) ? GOLD : GOLD_D;
      ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 1.5; ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
      if (shadow) [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([a, b]) => diamond(ctx, a, b, 12, gold));
    },
    rank(ctx, list, y, fg, accent, o) {
      const max = list[0] ? list[0].n : 1, d = fg === C.paper, gold = d ? GOLD : GOLD_D;
      list.slice(0, o.n).forEach((x, i) => {
        ctx.fillStyle = gold; ctx.font = `600 40px ${BOOK}`; ctx.fillText(ROMAN[i], M, y + 50);
        ctx.fillStyle = fg; ctx.font = `600 ${Math.round(o.size * 0.92)}px ${BOOK}`;
        const ty = K.text(ctx, o.label(x), M + 96, y + 50, W - 2 * M - 96, o.size * 1.05, 2);
        const bw = Math.max(30, (W - 2 * M - 96 - 30) * x.n / max);
        ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(M + 96, ty - 8); ctx.lineTo(M + 96 + bw, ty - 8); ctx.stroke();
        diamond(ctx, M + 96 + bw + 12, ty - 8, 10, gold);
        ctx.fillStyle = fg; ctx.font = `italic 36px ${DISP}`; ctx.fillText(`${K.fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`, M + 96, ty + 40);
        y = ty + 88;
      });
      return y;
    },
    cards: {
      ratings(ctx, st) {
        const base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(r => r.n));
        const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
        const WAX = { "General Audiences": "#9fc9a8", "Teen And Up Audiences": "#ecd9a4", "Mature": "#e8b48a", "Explicit": "#d98b8b", "Not Rated": "#c9c3dc" };
        ctx.fillStyle = C.paper; ctx.font = `${Math.round(96 * 1.1)}px ${DISP}`; K.text(ctx, "How spicy was your year?", M, 330, W - 2 * M, 104, 2);
        const n = st.ratings.length, slot = (W - 2 * M) / n, baseY = 1300, hMax = 640;
        ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(M - 10, baseY + 2); ctx.lineTo(W - M + 10, baseY + 2); ctx.stroke();
        st.ratings.forEach((r, i) => {
          const cx = M + slot * i + slot / 2, h = Math.max(30, hMax * r.n / max), w = Math.min(96, slot * 0.5);
          ctx.fillStyle = WAX[r.name] || "#ecd9a4"; ctx.fillRect(cx - w / 2, baseY - h, w, h);
          ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(cx - w / 2 + 8, baseY - h, 10, h);
          ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.strokeRect(cx - w / 2, baseY - h, w, h);
          ctx.strokeStyle = C.paper; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, baseY - h); ctx.lineTo(cx, baseY - h - 18); ctx.stroke();
          if (r.n) { const g = ctx.createRadialGradient(cx, baseY - h - 50, 4, cx, baseY - h - 50, 70); g.addColorStop(0, "rgba(255,210,120,0.55)"); g.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = g; ctx.fillRect(cx - 80, baseY - h - 130, 160, 160);
            ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(cx, baseY - h - 70); ctx.quadraticCurveTo(cx + 18, baseY - h - 36, cx, baseY - h - 20); ctx.quadraticCurveTo(cx - 18, baseY - h - 36, cx, baseY - h - 70); ctx.fill(); }
          ctx.fillStyle = C.paper; ctx.textAlign = "center"; ctx.font = `600 34px ${BOOK}`; ctx.fillText(K.RSHORT[r.name], cx, baseY + 56, slot - 10);
          ctx.font = `italic 38px ${DISP}`; ctx.fillText(`${K.fmt(r.n)} · ${base ? Math.round(r.n / base * 100) : 0}%`, cx, baseY + 102, slot - 10); ctx.textAlign = "left";
        });
        if (cats) { ctx.fillStyle = C.paper; ctx.font = `italic 44px ${DISP}`; ctx.fillText("Categories", M, 1530); ctx.font = `600 42px ${BOOK}`; K.text(ctx, cats, M, 1596, W - 2 * M, 54, 2); }
        return C.ink;
      },
      type(ctx, st) {
        const t = st.type, cx = W / 2, name = t.name.replace(/^The /, "");
        ctx.save(); ctx.strokeStyle = GOLD; ctx.globalAlpha = 0.8;
        for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, r0 = 250, r1 = i % 2 ? 300 : 340; ctx.lineWidth = i % 2 ? 2 : 4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, 700 + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, 700 + Math.sin(a) * r1); ctx.stroke(); }
        ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, 700, 232, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        ctx.textAlign = "center"; ctx.fillStyle = GOLD; ctx.font = `600 30px ${BOOK}`; ctx.textAlign = "left"; spaced(ctx, st.kind === "writer" ? "YOUR WRITER TYPE" : "YOUR READER TYPE", cx, 318, 6, "center");
                let size = 120; ctx.font = `${size}px ${DISP}`; const words = name.split(" ");
        const ls = K.lines(ctx, name, 440, 3); while (size > 64 && (ls.length > 2 || ls.some(l => ctx.measureText(l).width > 440))) { size -= 8; ctx.font = `${size}px ${DISP}`; ls.splice(0, ls.length, ...K.lines(ctx, name, 440, 3)); }
        const lh = size * 0.95, first = 700 - ls.length * lh / 2 + size * 0.72;
        ctx.textAlign = "center"; ctx.fillStyle = C.paper; ctx.font = `italic 56px ${DISP}`; ctx.fillText("The", cx, first - size * 0.8 - 6);
        ctx.font = `${size}px ${DISP}`; ls.forEach((l, i) => ctx.fillText(l, cx, first + i * lh, 460));
        sparkle(ctx, cx, 1090, 26, GOLD); sparkle(ctx, cx - 70, 1092, 12, GOLD); sparkle(ctx, cx + 70, 1092, 12, GOLD);
        ctx.fillStyle = C.paper; ctx.font = `italic 50px ${DISP}`; K.lines(ctx, t.line, W - 2 * M - 60, 4).forEach((l, i) => ctx.fillText(l, cx, 1190 + i * 62));
        if (t.traits.length) { ctx.fillStyle = GOLD; ctx.font = `600 30px ${BOOK}`; ctx.textAlign = "left"; spaced(ctx, "WITH A SIDE OF", cx, 1470, 5, "center"); ctx.textAlign = "center"; ctx.fillStyle = C.paper; ctx.font = `600 40px ${BOOK}`; K.lines(ctx, t.traits.join(" · "), W - 2 * M - 40, 2).forEach((l, i) => ctx.fillText(l, cx, 1530 + i * 52)); }
        ctx.textAlign = "left";
        return C.violet;
      },
      // a four-card spread under the big number
      numbers(ctx, st) {
        const cx = W / 2; ctx.textAlign = "center";
        ctx.fillStyle = C.paper; ctx.font = `italic 58px ${DISP}`; ctx.fillText(K.lx("You opened"), cx, 380);
        ctx.font = `${Math.min(300, Math.floor(900 / Math.max(3, K.fmt(st.works).length) * 1.7))}px ${DISP}`; ctx.fillStyle = GOLD; ctx.fillText(K.fmt(st.works), cx, 640, W - 2 * M);
        ctx.fillStyle = C.paper; ctx.font = `italic 50px ${DISP}`; ctx.fillText(st.works === 1 ? "fic" : "different fics", cx, 720);
        [[cx - 260, 700], [cx + 260, 700]].forEach(([x, y]) => sparkle(ctx, x, y - 14, 18, GOLD));
        const rows = [[K.fmt(st.words), "words, give or take", "I"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth", "II"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading", "III"], [K.fmt(st.visits), K.lx("visits in total"), "IV"]];
        const cw = 380, ch = 360, gx = 36, gy = 34, x0 = cx - cw - gx / 2, y0 = 800;
        rows.forEach(([a, b, n], i) => {
          const x = x0 + (i % 2) * (cw + gx), y = y0 + Math.floor(i / 2) * (ch + gy), mx = x + cw / 2;
          ctx.save(); ctx.translate(mx, y + ch / 2); ctx.rotate((i % 2 ? 1 : -1) * 0.025); ctx.translate(-mx, -(y + ch / 2));
          ctx.fillStyle = "#f4ead3"; ctx.fillRect(x, y, cw, ch);
          ctx.strokeStyle = GOLD_D; ctx.lineWidth = 3; ctx.strokeRect(x + 10, y + 10, cw - 20, ch - 20); ctx.lineWidth = 1.5; ctx.strokeRect(x + 20, y + 20, cw - 40, ch - 40);
          ctx.fillStyle = GOLD_D; ctx.font = `600 30px ${BOOK}`; ctx.fillText(n, mx, y + 70);
          ctx.fillStyle = "#141936"; ctx.font = `96px ${DISP}`; ctx.fillText(a, mx, y + 200, cw - 60);
          ctx.font = `italic 38px ${DISP}`; ctx.fillText(b, mx, y + 270, cw - 60);
          diamond(ctx, mx, y + 312, 8, GOLD_D);
          ctx.restore();
        });
        ctx.textAlign = "left";
        ctx.fillStyle = C.paper; ctx.globalAlpha = 0.8; ctx.font = `28px ${BODY}`; K.text(ctx, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."), M, 1630, W - 2 * M, 38, 2); ctx.globalAlpha = 1;
        return C.ink;
      },
      // the wheel of the year: one ray per month, the longest month in gold
      months(ctx, st) {
        const cx = W / 2, cy = 1010, r0 = 140, r1 = 380, max = Math.max(1, ...st.months), b = st.busiest;
        ctx.fillStyle = C.ink; ctx.font = `${Math.round(96 * 1.1)}px ${DISP}`; ctx.fillText("Your reading year", M, 330, W - 2 * M);
        ctx.font = `italic ${Math.round(44 * 1.12)}px ${DISP}`; K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(st.months[b])} fic${st.months[b] === 1 ? "" : "s"}.`, M, 430, W - 2 * M, 56, 2);
        ctx.strokeStyle = GOLD_D; ctx.lineWidth = 2; [r0 - 18, r1 + 26, r1 + 36].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
        st.months.forEach((n, i) => {
          const a = -Math.PI / 2 + i * Math.PI / 6, a0 = a - 0.2, a1 = a + 0.2, r = r0 + (r1 - r0) * n / max;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0); ctx.lineTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
          ctx.arc(cx, cy, r, a0, a1); ctx.lineTo(cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0); ctx.arc(cx, cy, r0, a1, a0, true); ctx.closePath();
          ctx.fillStyle = i === b ? GOLD : "#231d47"; ctx.fill(); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#141936"; ctx.font = `600 30px ${BOOK}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(K.MONTHS[i][0], cx + Math.cos(a) * (r1 + 66), cy + Math.sin(a) * (r1 + 66));
          ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
        });
        ctx.fillStyle = "#231d47"; ctx.beginPath(); ctx.arc(cx, cy, r0 - 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = GOLD; ctx.textAlign = "center"; ctx.font = `110px ${DISP}`; ctx.fillText(K.fmt(st.months[b]), cx, cy + 20, 200);
        ctx.font = `600 24px ${BOOK}`; ctx.fillText(K.MONTHS[b].toUpperCase(), cx, cy + 62); ctx.textAlign = "left";
        sparkle(ctx, cx + Math.cos(-Math.PI / 2 + b * Math.PI / 6) * (r1 + 30), cy + Math.sin(-Math.PI / 2 + b * Math.PI / 6) * (r1 + 30), 22, GOLD_D);
        ctx.fillStyle = C.ink; ctx.globalAlpha = 0.8; ctx.font = `28px ${BODY}`;
        K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1600, W - 2 * M, 38, 3);
        ctx.globalAlpha = 1;
        return C.paper;
      },
      cover(ctx, st, o) {
        const cx = W / 2, cy = 860;
        ctx.save(); ctx.strokeStyle = GOLD; ctx.fillStyle = GOLD;
        for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r0 = 330, r1 = i % 2 ? 372 : 420; ctx.lineWidth = i % 2 ? 2 : 4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); }
        ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 310, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 292, 0, Math.PI * 2); ctx.stroke();
        // a crescent cradling the year
        ctx.beginPath(); ctx.arc(cx, cy + 40, 250, Math.PI * 0.12, Math.PI * 0.88); ctx.arc(cx, cy - 10, 262, Math.PI * 0.86, Math.PI * 0.14, true); ctx.closePath(); ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
        [[cx - 200, cy - 170, 30], [cx + 205, cy - 150, 22], [cx + 150, cy - 230, 14], [cx - 130, cy - 240, 16]].forEach(([x, y, s]) => sparkle(ctx, x, y, s, GOLD));
        ctx.restore();
        ctx.fillStyle = C.paper; ctx.textAlign = "center";
        ctx.font = `italic 64px ${DISP}`; ctx.fillText(o.user ? `${o.user}'s` : "Your", cx, 760, 520);
        const yr = st.year === "all" ? "Ever" : String(st.year);
        ctx.font = `210px ${DISP}`; ctx.fillText(yr, cx, 950, 500);
        ctx.font = `30px ${DISP}`; ctx.textAlign = "left"; spaced(ctx, st.kind === "writer" ? "ON AO3, WRITTEN" : "ON AO3, WRAPPED", cx, 1050, 6, "center");
        ctx.fillStyle = C.paper; ctx.textAlign = "center"; ctx.font = `italic 50px ${DISP}`;
        const line = st.kind === "writer" ? `${K.fmt(st.works)} works and ${K.fmt(st.words)} words, written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
        K.lines(ctx, line, 760, 3).forEach((l, i) => ctx.fillText(l, cx, 1400 + i * 62));
        ctx.textAlign = "left";
        sparkle(ctx, cx, 1320, 26, GOLD); sparkle(ctx, cx - 60, 1322, 12, GOLD); sparkle(ctx, cx + 60, 1322, 12, GOLD);
        return C.violet;
      }
    }
  });
  F.STYLES.tarot.cards.wcover = F.STYLES.tarot.cards.cover;
})();
