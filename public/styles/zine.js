/* Zine: a cut-and-paste photocopied fanzine. Ransom-note titles cut from mixed type, label-maker strips, torn paper
   taped down, highlighter swipes for the rankings, handwritten notes and doodles, photocopy grain over everything. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const MONO = "'IBM Plex Mono', 'Bricolage Grotesque', monospace", HAND = "Caveat, 'Bricolage Grotesque', cursive", ANTON = "Anton, 'Bricolage Grotesque', sans-serif";
  const CUTS = [ // the type a ransom letter can be cut from
    s => `${s}px Anton`, s => `${s}px 'Abril Fatface'`, s => `${Math.round(s * 1.08)}px 'Bebas Neue'`, s => `600 ${Math.round(s * 0.86)}px 'IBM Plex Mono'`, s => `${Math.round(s * 0.82)}px Pacifico`];
  const HI = ["#ffe94d", "#ff8fc0", "#7ee8c4", "#ffb35c"];
  const dark = bg => bg === C.ink || bg === C.violet;
  let tile = null; // photocopy grain, made once and reused
  function grain(seed) {
    if (tile) return tile;
    tile = document.createElement("canvas"); tile.width = tile.height = 240; const g = tile.getContext("2d"); const d = g.createImageData(240, 240); const r = K.rng(seed);
    for (let i = 0; i < d.data.length; i += 4) { const v = r(); d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; d.data[i + 3] = v > 0.82 ? Math.round((v - 0.82) * 1100) : 0; }
    g.putImageData(d, 0, 0); return tile;
  }
  function jagged(ctx, x, y, w, h, r, amp) { // a torn-paper outline
    const pts = [], st = 26;
    for (let t = 0; t <= w; t += st) pts.push([x + t, y + (r() - 0.5) * amp]);
    for (let t = 0; t <= h; t += st) pts.push([x + w + (r() - 0.5) * amp, y + t]);
    for (let t = w; t >= 0; t -= st) pts.push([x + t, y + h + (r() - 0.5) * amp]);
    for (let t = h; t >= 0; t -= st) pts.push([x + (r() - 0.5) * amp, y + t]);
    ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath();
  }
  function tape(ctx, x, y, w, rot, col, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = 0.62; ctx.fillStyle = col;
    const h = 46; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
    for (let i = 0; i <= 6; i++) ctx.lineTo(-w / 2 + (i % 2 ? 6 : 0), -h / 2 + h * i / 6); // zigzag torn ends
    for (let i = 6; i >= 0; i--) ctx.lineTo(w / 2 - (i % 2 ? 6 : 0), -h / 2 + h * i / 6);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function scribble(ctx, x, y, rx, ry, col, r) { // a hand-drawn ring, gone round twice
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath();
    for (let t = 0; t <= Math.PI * 4.15; t += 0.12) { const j = 1 + (r() - 0.5) * 0.08; const a = t - 0.4; const px = x + Math.cos(a) * rx * j, py = y + Math.sin(a) * ry * j; t ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); ctx.restore();
  }
  function doodleStar(ctx, x, y, s, col, r) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.beginPath();
    for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; const px = x + Math.cos(a) * s + (r() - 0.5) * 6, py = y + Math.sin(a) * s + (r() - 0.5) * 6; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); ctx.restore();
  }
  function arrow(ctx, x0, y0, x1, y1, col) { // a hand-drawn curved arrow
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath();
    const mx = (x0 + x1) / 2 + (y1 - y0) * 0.3, my = (y0 + y1) / 2 - (x1 - x0) * 0.3; ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1);
    const a = Math.atan2(y1 - my, x1 - mx); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - 0.5) * 34, y1 - Math.sin(a - 0.5) * 34); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a + 0.5) * 34, y1 - Math.sin(a + 0.5) * 34);
    ctx.stroke(); ctx.restore();
  }
  // label-maker strip: white capitals on black tape
  function label(ctx, str, x, y, size, rot, tapeCol, textCol) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `600 ${size}px ${MONO}`;
    const s = str.toUpperCase(); const w = Math.min(ctx.measureText(s).width, W - 2 * M - 40) + 40, h = size * 1.6;
    ctx.fillStyle = tapeCol || "#111"; ctx.beginPath(); ctx.roundRect(0, -h * 0.72, w, h, 8); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(0, -h * 0.72, w, h * 0.35);
    ctx.fillStyle = textCol || "#fff"; ctx.fillText(s, 20, 0, w - 40); ctx.restore(); return w;
  }
  // ransom-note title: every letter cut from different type, on its own scrap of paper
  function ransom(ctx, str, x, y, size, maxW, r, lh, dry) {
    const words = str.split(" "); const lines = [[]]; let lw = 0;
    const cut = words.map(wd => [...wd].map(ch => { const f = CUTS[Math.floor(r() * CUTS.length)](Math.round(size * (0.86 + r() * 0.26))); ctx.font = f; const tw = ctx.measureText(ch).width; return { ch, f, w: tw + size * 0.22, rot: (r() - 0.5) * 0.2, dy: (r() - 0.5) * size * 0.12, bg: Math.floor(r() * 6) }; }));
    cut.forEach(wd => { const ww = wd.reduce((a, l) => a + l.w + 4, 0); if (lw && lw + size * 0.35 + ww > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push(wd); lw += (lw ? size * 0.35 : 0) + ww; });
    if (dry) return lines.length;
    const BG = ["#fffdf6", "#141414", "#fff06a", "#ffc0d3", "#bfeedd", "#e2ded3"], FG = ["#141414", "#fffdf6", "#141414", "#141414", "#141414", "#141414"];
    lines.forEach((ln, li) => {
      let cx = x; const by = y + li * (lh || size * 1.25);
      ln.forEach(wd => { wd.forEach(l => {
        ctx.save(); ctx.translate(cx + l.w / 2, by + l.dy - size * 0.32); ctx.rotate(l.rot);
        ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(-l.w / 2 + 5, -size * 0.62 + 6, l.w, size * 1.12);
        ctx.fillStyle = BG[l.bg]; ctx.fillRect(-l.w / 2, -size * 0.62, l.w, size * 1.12);
        ctx.font = l.f; ctx.fillStyle = FG[l.bg]; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(l.ch, 0, 2);
        ctx.restore(); cx += l.w + 4; }); cx += size * 0.35; });
    });
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    return y + lines.length * (lh || size * 1.25);
  }

  // a torn-off ticket stub, centred on cx, cy: notches at the perforation, a stub on the right, photocopy grain
  function ticket(ctx, cx, cy, w, h, rot, paper, r, draw) {
    const x = -w / 2, y = -h / 2, px = x + w - 150, n = 16;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    const tear = []; for (let t = 0; t <= h; t += 18) tear.push([x + w + (t % 36 ? -7 : 0) + (r() - 0.5) * 4, y + t]);
    const path = () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px - n, y); ctx.arc(px, y, n, Math.PI, 0, true);
      tear.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.lineTo(px + n, y + h); ctx.arc(px, y + h, n, 0, Math.PI, true); ctx.lineTo(x, y + h); ctx.closePath(); };
    ctx.save(); ctx.translate(10, 12); ctx.fillStyle = "rgba(255,255,255,0.08)"; path(); ctx.fill(); ctx.restore();
    ctx.fillStyle = paper; path(); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.globalAlpha = 0.35; ctx.fillStyle = ctx.createPattern(grain("zine"), "repeat"); ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.save(); ctx.strokeStyle = "#141414"; ctx.globalAlpha = 0.7; ctx.lineWidth = 3;
    ctx.strokeRect(x + 14, y + 14, px - x - 36, h - 28);
    ctx.fillStyle = "#141414"; for (let t = y + 26; t < y + h - 20; t += 15) { ctx.beginPath(); ctx.arc(px, t, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    draw(x, y, px);
    ctx.restore();
  }

  F.addStyle("zine", {
    label: "Zine",
    files: [["Anton", "Anton-Regular.ttf"], ["Abril Fatface", "AbrilFatface-Regular.ttf"], ["Bebas Neue", "BebasNeue-Regular.ttf"], ["Pacifico", "Pacifico-Regular.ttf"],
      ["IBM Plex Mono", "IBMPlexMono-Regular.ttf", { weight: "400" }], ["IBM Plex Mono", "IBMPlexMono-SemiBold.ttf", { weight: "600" }], ["Caveat", "Caveat.ttf", { weight: "400 700" }]],
    c: { ink: "#141414", violet: "#cf1f66", paper: "#f6f2e8", sun: "#fff06a", coral: "#ffc0d3", mint: "#bfeedd", lilac: "#e8e2f3", hot: "#b8164f" },
    // a heavy display face falls back to the phone's own font in bold, not regular
    safe: (f, d) => /^\d+px (Anton|'Abril|'Bebas)/.test(f) ? "800 " + d(f) : null,
    font(size, weight, role, italic) {
      if (role === "serif") return `700 ${Math.round(size * 1.3)}px ${HAND}`;
      if (weight >= 800) return `${Math.round(size * 1.02)}px ${ANTON}`;
      if (weight >= 600) return `600 ${Math.round(size * 0.82)}px ${MONO}`;
      return `${Math.round(size * 0.86)}px ${MONO}`;
    },
    heading(ctx, str, y, k, one) {
      // as big as fits in the lines the card leaves for its title
      let size = 80; while (size > 40 && ransom(ctx, str, M, 0, size, W - 2 * M, K.rng(str + size), 100, true) > (one ? 1 : 2)) size -= 4;
      return ransom(ctx, str, M, y - 6, size, W - 2 * M, K.rng(str + size), size * 1.25);
    },
    frame(ctx, k) {
      const d = dark(k.bg), r = k.rnd;
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      // toner smudges at the edges, then grain
      for (let i = 0; i < 5; i++) { const x = r() < 0.5 ? r() * 160 : W - r() * 160, y = r() * H, g = ctx.createRadialGradient(x, y, 0, x, y, 180 + r() * 160); g.addColorStop(0, d ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.09)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      ctx.save(); ctx.globalAlpha = d ? 0.5 : 0.75; ctx.fillStyle = ctx.createPattern(grain("zine"), "repeat"); if (d) ctx.globalCompositeOperation = "lighter"; ctx.fillRect(0, 0, W, H); ctx.restore();
      // progress: hand-drawn dashes
      const n = k.total, tw = (W - 2 * M - (n - 1) * 12) / n;
      ctx.save(); ctx.strokeStyle = k.fg; ctx.lineCap = "round";
      for (let i = 0; i < n; i++) { ctx.globalAlpha = i <= k.idx ? 1 : 0.25; ctx.lineWidth = 8; ctx.beginPath(); const x = M + i * (tw + 12); ctx.moveTo(x, 56 + (r() - 0.5) * 6); ctx.lineTo(x + tw, 56 + (r() - 0.5) * 6); ctx.stroke(); }
      ctx.restore();
      label(ctx, k.head, M - 6, 136, 28, -0.02, d ? "#fffdf6" : "#141414", d ? "#141414" : "#fffdf6");
      tape(ctx, 70, 40, 170, -0.7, HI[Math.floor(r() * 3)], r); tape(ctx, W - 70, 46, 170, 0.75, HI[Math.floor(r() * 3)], r);
      // doodles in the margins
      doodleStar(ctx, 48, 520 + r() * 300, 22, d ? "#fff06a" : C.hot, r); doodleStar(ctx, W - 46, 1000 + r() * 400, 18, d ? "#fff06a" : C.hot, r);
      if (!k.opts.clean) label(ctx, "ficwrapped.yansquared.com", M - 6, 1846, 30, 0.012, d ? "#fff06a" : "#141414", d ? "#141414" : "#fff06a");
      else { ctx.fillStyle = k.fg; ctx.globalAlpha = 0.6; ctx.font = `700 40px ${HAND}`; ctx.fillText("FicWrapped", M, 1846); ctx.globalAlpha = 1; }
    },
    over(ctx, k) { ctx.globalAlpha = 0.16; ctx.fillStyle = ctx.createPattern(grain("zine"), "repeat"); ctx.fillRect(0, 0, W, H); },
    mark(ctx, x, y, s) { doodleStar(ctx, x + 36, y + 36, 30, C.hot, K.rng("mark")); },
    panel(ctx, x, y, w, h, fill, rr, shadow) {
      const r = K.rng("panel" + x + y + w);
      ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.28)"; jagged(ctx, x + 12, y + 14, w, h, r, 10); ctx.fill(); ctx.restore();
      ctx.fillStyle = fill === C.sun || fill === C.paper ? "#fffdf6" : fill; jagged(ctx, x, y, w, h, r, 10); ctx.fill();
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = ctx.createPattern(grain("zine"), "repeat"); jagged(ctx, x, y, w, h, r, 10); ctx.fill(); ctx.restore();
      if (shadow) { tape(ctx, x + 40, y + 4, 150, -0.5, HI[0], r); tape(ctx, x + w - 40, y + 6, 150, 0.45, HI[1], r); }
    },
    rank(ctx, list, y, fg, accent, o, k) {
      const max = list[0] ? list[0].n : 1, r = k ? k.rnd : K.rng("rank");
      list.slice(0, o.n).forEach((x, i) => {
        ctx.fillStyle = fg === C.paper ? "#fff06a" : C.hot; ctx.font = `700 70px ${HAND}`; ctx.fillText(String(i + 1), M + 6, y + 52);
        scribble(ctx, M + 22, y + 30, 36, 40, fg === C.paper ? "#fff06a" : C.hot, r);
        ctx.fillStyle = fg; ctx.font = `600 ${Math.round(o.size * 0.8)}px ${MONO}`;
        const ty = K.text(ctx, o.label(x), M + 96, y + 46, W - 2 * M - 96, o.size * 1.0, 2);
        const bw = Math.max(70, (W - 2 * M - 96) * x.n / max);
        ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = HI[i % HI.length]; ctx.beginPath();
        ctx.moveTo(M + 90, ty - 26); ctx.lineTo(M + 96 + bw, ty - 30); ctx.lineTo(M + 100 + bw, ty + 10); ctx.lineTo(M + 92, ty + 14); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.fillStyle = "#141414"; ctx.font = `600 30px ${MONO}`; ctx.fillText(`${K.fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`, M + 108, ty);
        y = ty + 84;
      });
      return y;
    },
    cards: {
      ratings(ctx, st, o, k) {
        const base = st.kind === "writer" ? st.matched : st.works, max = Math.max(1, ...st.ratings.map(r => r.n));
        const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("   ");
        const HL = { "General Audiences": "#7ee8c4", "Teen And Up Audiences": "#fff06a", "Mature": "#ffb35c", "Explicit": "#ff8fc0", "Not Rated": "#d9d2ff" }, r = k.rnd;
        ctx.fillStyle = "#fffdf6"; F.STYLES.zine.heading(ctx, "How spicy was your year?", 330, k, false);
        // five ticket stubs taped down two, one, two: the share printed big (bigger for a bigger share), the count on the stub
        const TW = 440, TH = 240, L = M + TW / 2 - 15, R = W - M - TW / 2 + 15;
        const SLOT = [[L, 640, -0.05], [R, 700, 0.04], [W / 2, 985, -0.02], [L, 1268, 0.035], [R, 1320, -0.045]];
        st.ratings.slice(0, 5).forEach((x, i) => {
          const [cx, cy, rot] = SLOT[i], pct = base ? Math.round(x.n / base * 100) : 0;
          ticket(ctx, cx, cy, TW, TH, rot, HL[x.name] || "#fff06a", r, (tx, ty, px) => {
            const mw = px - tx - 64;
            ctx.fillStyle = "#141414"; ctx.font = `600 32px ${MONO}`; ctx.fillText((K.RSHORT[x.name] || x.name).toUpperCase(), tx + 34, ty + 64, mw);
            let size = Math.round(96 + 56 * x.n / max); ctx.font = `${size}px ${ANTON}`;
            while (size > 60 && ctx.measureText(`${pct}%`).width > mw) { size -= 4; ctx.font = `${size}px ${ANTON}`; }
            ctx.fillText(`${pct}%`, tx + 32, ty + TH - 36);
            const sc = px + (tx + TW - px) / 2 - 4; ctx.textAlign = "center";
            ctx.font = `600 26px ${MONO}`; ctx.fillText("ADMIT", sc, ty + 74);
            let cs = 76; ctx.font = `${cs}px ${ANTON}`; while (cs > 36 && ctx.measureText(K.fmt(x.n)).width > 112) { cs -= 4; ctx.font = `${cs}px ${ANTON}`; }
            ctx.fillText(K.fmt(x.n), sc, ty + TH - 52); ctx.textAlign = "left";
          });
          tape(ctx, cx - TW / 2 + 40, cy - TH / 2 + (i % 2 ? 8 : 2), 120, -0.6 + rot, [HI[0], HI[1], HI[2], HI[0], HI[3]][i], r);
        });
        if (cats) { ctx.fillStyle = "#fff06a"; ctx.font = `700 52px ${HAND}`; ctx.fillText("categories:", M, 1530); ctx.fillStyle = "#fffdf6"; ctx.font = `600 40px ${MONO}`; K.text(ctx, cats, M, 1600, W - 2 * M, 54, 2); }
        return C.ink;
      },
      type(ctx, st, o, k) {
        const t = st.type, r = k.rnd, name = t.name.replace(/^The /, "");
        label(ctx, st.kind === "writer" ? "your writer type" : "your reader type", M, 330, 40, -0.02, "#141414", "#fffdf6");
        ctx.save(); ctx.translate(M + 10, 450); ctx.rotate(-0.05); ctx.fillStyle = "#141414"; ctx.font = `700 70px ${HAND}`; ctx.fillText("you are... the", 0, 0); ctx.restore();
        let size = 150; while (size > 70 && ransom(ctx, name, M, 0, size, W - 2 * M, K.rng(name + size), size * 1.15, true) > 3) size -= 10;
        const y = ransom(ctx, name, M, 640, size, W - 2 * M, K.rng(name + size), size * 1.15);
        K.sticker(ctx, M, y + 20, W - 2 * M, 320, "#fffdf6");
        ctx.fillStyle = "#141414"; ctx.font = `700 54px ${HAND}`; K.text(ctx, t.line, M + 44, y + 110, W - 2 * M - 88, 62, 4);
        if (t.traits.length) { ctx.save(); ctx.translate(M + 10, y + 430); ctx.rotate(-0.03); ctx.fillStyle = C.hot; ctx.font = `700 52px ${HAND}`; ctx.fillText("with a side of:", 0, 0); ctx.restore();
          t.traits.slice(0, 3).forEach((tr, i) => label(ctx, tr, M + 20 + (i % 2) * 40, y + 520 + i * 84, 34, (r() - 0.5) * 0.06, "#141414", "#fff06a")); }
        return C.coral;
      },
      numbers(ctx, st, o, k) {
        const r = k.rnd;
        ctx.save(); ctx.translate(M, 360); ctx.rotate(-0.04); ctx.fillStyle = "#fff06a"; ctx.font = `700 76px ${HAND}`; ctx.fillText(K.lx("You opened"), 0, 0); ctx.restore();
        const n = K.fmt(st.works); let size = 260; while (size > 120 && ransom(ctx, n, M, 0, size, W - 2 * M, K.rng(n + size), size, true) > 1) size -= 10;
        ransom(ctx, n, M + 10, 600, size, W - 2 * M, K.rng(n + size), size);
        label(ctx, st.works === 1 ? "fic" : "different fics", M + 10, 790, 44, 0.02, "#fffdf6", "#141414");
        const rows = [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]];
        const PAPER = ["#fffdf6", "#ffc0d3", "#bfeedd", "#fff06a"];
        rows.forEach(([a, b], i) => {
          const w = 760 + (i % 2) * 60, x = i % 2 ? W - M - w + 20 : M - 10, y = 880 + i * 178, rot = (i % 2 ? 1 : -1) * (0.02 + r() * 0.02);
          ctx.save(); ctx.translate(x + w / 2, y + 70); ctx.rotate(rot); ctx.translate(-(x + w / 2), -(y + 70));
          ctx.fillStyle = "rgba(0,0,0,0.3)"; jagged(ctx, x + 10, y + 12, w, 140, r, 9); ctx.fill();
          ctx.fillStyle = PAPER[i]; jagged(ctx, x, y, w, 140, r, 9); ctx.fill();
          ctx.fillStyle = "#141414"; ctx.font = `86px ${ANTON}`; ctx.fillText(a, x + 36, y + 106, w - 300);
          const aw = Math.min(ctx.measureText(a).width, w - 300); ctx.font = `600 32px ${MONO}`; ctx.fillText(b, x + 60 + aw, y + 100, w - aw - 90);
          ctx.restore();
          tape(ctx, i % 2 ? x + w - 30 : x + 30, y + 8, 120, (i % 2 ? 0.6 : -0.6), HI[(i + 1) % HI.length], r);
        });
        ctx.fillStyle = "#fffdf6"; ctx.globalAlpha = 0.85; ctx.font = `28px ${MONO}`; K.text(ctx, K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."), M, 1640, W - 2 * M, 40, 2); ctx.globalAlpha = 1;
        return C.ink;
      },
      months(ctx, st, o, k) {
        const r = k.rnd, ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), b = st.busiest >= 0 && st.busiest < 12 ? st.busiest : 0;
        ctx.fillStyle = "#141414"; F.STYLES.zine.heading(ctx, "Your reading year", 330, k, true);
        ctx.font = `700 52px ${HAND}`; K.text(ctx, `${K.MONTHS_LONG[b]} was your biggest month, with ${K.fmt(ms[b])} fic${ms[b] === 1 ? "" : "s"}.`, M, 440, W - 2 * M, 56, 2);
        // a photocopied year-at-a-glance wall calendar, spiral-bound and taped up: each month coloured in with highlighter
        // as high as its count, the count written in marker, the biggest month ringed and starred
        const max = Math.max(1, ...ms), sx = M - 14, sy = 566, sw = W - 2 * M + 28, sh = 980;
        ctx.save(); ctx.translate(W / 2, sy + sh / 2); ctx.rotate(-0.012); ctx.translate(-W / 2, -(sy + sh / 2));
        ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(sx + 10, sy + 12, sw, sh);
        ctx.fillStyle = "#fffdf6"; ctx.fillRect(sx, sy, sw, sh);
        ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = ctx.createPattern(grain("zine"), "repeat"); ctx.fillRect(sx, sy, sw, sh); ctx.restore();
        const gx = sx + 24, gy = sy + 58, gw = sw - 48, gh = sh - 82, cw = gw / 3, ch = gh / 4;
        ms.forEach((n, i) => {
          const x = gx + (i % 3) * cw, y = gy + Math.floor(i / 3) * ch;
          if (n) { // highlighter, coloured in back and forth up to the level
            const top = y + ch - 10 - (ch - 84) * n / max;
            ctx.save(); ctx.beginPath(); ctx.rect(x + 6, y + 6, cw - 12, ch - 12); ctx.clip();
            ctx.strokeStyle = i === b ? "#ff8fc0" : HI[i % 2 ? 2 : 0]; ctx.globalAlpha = 0.85; ctx.lineWidth = 30; ctx.lineJoin = "round"; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(x - 10, y + ch + 4); let q = 0;
            for (let yy = y + ch - 12; yy > top + 12; yy -= 22) ctx.lineTo(q++ % 2 ? x - 10 : x + cw + 10, yy + (r() - 0.5) * 6);
            ctx.lineTo(q % 2 ? x - 10 : x + cw + 10, top + 12); ctx.stroke(); ctx.restore();
          }
          ctx.fillStyle = "#141414"; ctx.font = `${Math.round(48 * 1.08)}px 'Bebas Neue', 'Bricolage Grotesque', sans-serif`; ctx.fillText(K.MONTHS_LONG[i].toUpperCase(), x + 18, y + 56, cw - 36);
          // the count in marker, right-aligned, with "fics" smaller
          const unit = n === 1 ? " fic" : " fics"; ctx.font = `700 42px ${HAND}`; const uw = ctx.measureText(unit).width;
          let size = 92; ctx.font = `700 ${size}px ${HAND}`; while (size > 50 && ctx.measureText(K.fmt(n)).width + uw > cw - 40) { size -= 6; ctx.font = `700 ${size}px ${HAND}`; }
          const nw = ctx.measureText(K.fmt(n)).width, rx = x + cw - 20, by = y + ch - 30;
          ctx.fillText(K.fmt(n), rx - uw - nw, by); ctx.font = `700 42px ${HAND}`; ctx.fillText(unit, rx - uw, by);
          if (i === b && n) { scribble(ctx, rx - (uw + nw) / 2, by - size * 0.28, Math.min((uw + nw) / 2 + 22, cw / 2 - 12), size * 0.52, C.hot, r); doodleStar(ctx, x + cw - 40, y + 44, 22, C.hot, r); }
        });
        // the printed grid lines
        ctx.strokeStyle = "#141414"; ctx.lineWidth = 4; ctx.strokeRect(gx, gy, gw, gh); ctx.lineWidth = 3; ctx.beginPath();
        for (let c = 1; c < 3; c++) { ctx.moveTo(gx + c * cw, gy); ctx.lineTo(gx + c * cw, gy + gh); }
        for (let q = 1; q < 4; q++) { ctx.moveTo(gx, gy + q * ch); ctx.lineTo(gx + gw, gy + q * ch); }
        ctx.stroke();
        // spiral binding along the top
        for (let q = 0; q < 16; q++) { const x = sx + 44 + q * (sw - 88) / 15;
          ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(x, sy + 22, 7, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#141414"; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x - 3, sy + 4, 6, 20, 0, Math.PI / 2, Math.PI * 1.5); ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = "#141414"; ctx.globalAlpha = 0.85; ctx.font = `28px ${MONO}`;
        K.text(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1620, W - 2 * M, 38, 3);
        ctx.globalAlpha = 1;
        return C.paper;
      },
      cover(ctx, st, o, k) {
        const r = k.rnd;
        label(ctx, o.user ? `${o.user}'s` : "Your", M, 420, 46, -0.03, "#141414", "#fffdf6");
        const yr = st.year === "all" ? "EVER" : String(st.year);
        ransom(ctx, yr, M, 700, 270, W - 2 * M, r, 300);
        ransom(ctx, st.kind === "writer" ? "on AO3, written." : "on AO3, wrapped.", M, 1010, 86, W - 2 * M, r, 110);
        K.sticker(ctx, M, 1220, W - 2 * M, 300, C.sun);
        ctx.fillStyle = "#141414"; ctx.font = `600 40px ${MONO}`;
        const line = st.kind === "writer" ? `${K.fmt(st.works)} works and ${K.fmt(st.words)} words, written.` : `${K.fmt(st.works)} fics, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
        K.text(ctx, line, M + 44, 1320, W - 2 * M - 88, 58, 3);
        ctx.save(); ctx.translate(640, 1660); ctx.rotate(-0.08); ctx.fillStyle = "#fff06a"; ctx.font = `700 76px ${HAND}`; ctx.fillText("no regrets!!", 0, 0); ctx.restore();
        arrow(ctx, 700, 1600, 620, 1530, "#fff06a");
        return C.violet;
      }
    }
  });
  F.STYLES.zine.cards.wcover = F.STYLES.zine.cards.cover;
})();
