/* Cat Café: every card is a corner of a cosy cat café. Round, chubby cats drawn with paths (ginger, tuxedo, calico, grey,
   cream, brown tabby; loafing, sitting, sleeping, peeking, stretching), cushions, yarn, food bowls, a menu board, shelves,
   paw prints. Generic cat-café pastiche; no real café, brand, mascot or cartoon cat. */
(function () {
  const F = FWCards, K = F.K, { W, H, M, C } = K;
  const FR = "Fredoka, 'Bricolage Grotesque', system-ui, sans-serif";
  const fr = (s, w) => `${w || 500} ${Math.round(s)}px ${FR}`;
  const LINE = "#3a2419", PINK = "#ec8f86", NOSE = "#e27f79";

  // ── the cat kit ── every cat is drawn in unit space: 1 unit = s px, origin at the middle of where it sits
  const COATS = {
    ginger: { base: "#ee9d52", dark: "#c8722f", light: "#fde7cb", kind: "tabby" },
    cream: { base: "#f7e2c2", dark: "#dcb27f", light: "#fff8ee", kind: "tabby" },
    grey: { base: "#a3abb5", dark: "#79838f", light: "#eceef1", kind: "smoke" },
    tux: { base: "#332d2b", dark: "#1d1918", light: "#fcf8f2", kind: "tux" },
    calico: { base: "#fdf7ee", dark: "#332d2b", light: "#fdf7ee", patch: "#ea954d", kind: "calico" },
    brown: { base: "#a97f5a", dark: "#6d4b31", light: "#f2dfc8", kind: "tabby" },
  };
  function ellipse(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }
  function headPath(ctx, cx, cy, rx, ry) {
    ctx.beginPath(); ctx.moveTo(cx, cy - ry);
    ctx.bezierCurveTo(cx + rx * 0.62, cy - ry, cx + rx, cy - ry * 0.55, cx + rx, cy + ry * 0.08);
    ctx.bezierCurveTo(cx + rx, cy + ry * 0.7, cx + rx * 0.55, cy + ry, cx, cy + ry);
    ctx.bezierCurveTo(cx - rx * 0.55, cy + ry, cx - rx, cy + ry * 0.7, cx - rx, cy + ry * 0.08);
    ctx.bezierCurveTo(cx - rx, cy - ry * 0.55, cx - rx * 0.62, cy - ry, cx, cy - ry);
    ctx.closePath();
  }
  // an ear as a soft triangle: b1, tip, b2
  function earPath(ctx, b1, tip, b2, r) {
    r = r || 0.22;
    ctx.beginPath(); ctx.moveTo(b1[0], b1[1]);
    ctx.lineTo(tip[0] + (b1[0] - tip[0]) * r, tip[1] + (b1[1] - tip[1]) * r);
    ctx.quadraticCurveTo(tip[0], tip[1], tip[0] + (b2[0] - tip[0]) * r, tip[1] + (b2[1] - tip[1]) * r);
    ctx.lineTo(b2[0], b2[1]); ctx.closePath();
  }
  // fill a path made by mk() in the coat, with its markings clipped inside, soft shading, and the outline
  function furred(ctx, mk, coat, lw, marks, shade) {
    mk(); ctx.fillStyle = coat.base; ctx.fill();
    ctx.save(); mk(); ctx.clip();
    if (marks) marks();
    if (shade) { const [x0, y0, x1, y1, r1] = shade; const g = ctx.createRadialGradient(x0, y0, 0, x1, y1, r1);
      g.addColorStop(0, "rgba(255,255,255,0.16)"); g.addColorStop(0.55, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(60,30,10,0.2)");
      ctx.fillStyle = g; ctx.fillRect(x1 - r1 * 2, y1 - r1 * 2, r1 * 4, r1 * 4); }
    ctx.restore();
    mk(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke();
  }
  function stroke(ctx, col, lw, pts) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath();
    pts(); ctx.stroke();
  }
  // a thick curved tail: outline under, fur over, a darker tip for tabbies
  function tail(ctx, coat, lw, w, path, tip) {
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = LINE; ctx.lineWidth = w + 2 * lw; ctx.beginPath(); path(); ctx.stroke();
    ctx.strokeStyle = coat.kind === "calico" ? coat.patch : coat.base; ctx.lineWidth = w; ctx.beginPath(); path(); ctx.stroke();
    if (tip && coat.kind === "tabby") { ctx.lineCap = "butt"; ctx.strokeStyle = coat.dark; ctx.lineWidth = w * 0.9; ctx.setLineDash([w * 0.32, w * 0.5]); ctx.lineDashOffset = -w * 0.2; ctx.beginPath(); path(); ctx.stroke(); ctx.setLineDash([]); }
    if (tip && coat.kind === "tux") { ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = w * 0.3; ctx.beginPath(); path(); ctx.stroke(); }
    ctx.restore();
  }
  // a head: ears, fur, markings, face. o: {eyes: "open"|"shut"|"happy", look (-1..1), blush}
  function head(ctx, cx, cy, rx, ry, coat, lw, o) {
    o = o || {};
    const ears = [[-1, coat.kind === "calico" ? coat.patch : coat.base], [1, coat.kind === "calico" ? coat.dark : coat.base]];
    ears.forEach(([sd, col]) => {
      const tilt = o.tilt || 0;
      const b1 = [cx + sd * rx * 0.95, cy - ry * 0.22], tip = [cx + sd * (rx * 0.86 + tilt * sd * rx * 0.1), cy - ry * 1.62], b2 = [cx + sd * rx * 0.22, cy - ry * 0.94];
      earPath(ctx, b1, tip, b2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke();
      const c = [(b1[0] + tip[0] + b2[0]) / 3, (b1[1] + tip[1] + b2[1]) / 3 + ry * 0.12];
      const sh = (p, t) => [c[0] + (p[0] - c[0]) * t, c[1] + (p[1] - c[1]) * t];
      earPath(ctx, sh(b1, 0.55), sh(tip, 0.62), sh(b2, 0.55), 0.3); ctx.fillStyle = coat.kind === "tux" ? "#c98a86" : PINK; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
    });
    const mk = () => headPath(ctx, cx, cy, rx, ry);
    furred(ctx, mk, coat, lw, () => {
      if (coat.kind === "tabby") { // the M on the forehead and cheek stripes
        stroke(ctx, coat.dark, rx * 0.075, () => { [-0.24, 0, 0.24].forEach(d => { ctx.moveTo(cx + d * rx, cy - ry * 1.02); ctx.lineTo(cx + d * rx * 0.8, cy - ry * (d ? 0.66 : 0.58)); }); });
        stroke(ctx, coat.dark, rx * 0.06, () => { [-1, 1].forEach(sd => { ctx.moveTo(cx + sd * rx * 1.02, cy + ry * 0.05); ctx.lineTo(cx + sd * rx * 0.8, cy + ry * 0.1); ctx.moveTo(cx + sd * rx * 1.0, cy + ry * 0.3); ctx.lineTo(cx + sd * rx * 0.8, cy + ry * 0.3); }); });
      }
      if (coat.kind === "tux") { // white blaze and muzzle
        ctx.fillStyle = coat.light; ctx.beginPath(); ctx.moveTo(cx - rx * 0.12, cy + ry * 0.2); ctx.quadraticCurveTo(cx, cy - ry * 0.55, cx + rx * 0.12, cy + ry * 0.2); ctx.fill();
        ellipse(ctx, cx - rx * 0.2, cy + ry * 0.56, rx * 0.34, ry * 0.42); ctx.fill(); ellipse(ctx, cx + rx * 0.2, cy + ry * 0.56, rx * 0.34, ry * 0.42); ctx.fill();
      }
      if (coat.kind === "calico") {
        ctx.fillStyle = coat.patch; ellipse(ctx, cx - rx * 0.62, cy - ry * 0.55, rx * 0.62, ry * 0.62, -0.4); ctx.fill();
        ctx.fillStyle = coat.dark; ellipse(ctx, cx + rx * 0.78, cy - ry * 0.35, rx * 0.5, ry * 0.58, 0.5); ctx.fill();
      }
      if (coat.kind === "smoke") { ctx.fillStyle = coat.light; ellipse(ctx, cx - rx * 0.17, cy + ry * 0.55, rx * 0.3, ry * 0.36); ctx.fill(); ellipse(ctx, cx + rx * 0.17, cy + ry * 0.55, rx * 0.3, ry * 0.36); ctx.fill(); }
      if (coat.kind === "tabby") { ctx.fillStyle = coat.light; ctx.globalAlpha = 0.85; ellipse(ctx, cx - rx * 0.16, cy + ry * 0.58, rx * 0.27, ry * 0.32); ctx.fill(); ellipse(ctx, cx + rx * 0.16, cy + ry * 0.58, rx * 0.27, ry * 0.32); ctx.fill(); ctx.globalAlpha = 1; }
    }, [cx - rx * 0.4, cy - ry * 0.6, cx, cy, rx * 1.3]);
    face(ctx, cx, cy, rx, ry, coat, lw, o);
  }
  function face(ctx, cx, cy, rx, ry, coat, lw, o) {
    const dark = coat.kind === "tux", ink = LINE, eyeY = cy + ry * 0.1, ex = rx * 0.42, look = (o.look || 0) * rx * 0.05;
    // cheeks
    ctx.fillStyle = PINK; ctx.globalAlpha = dark ? 0.5 : 0.42;
    [-1, 1].forEach(sd => { ellipse(ctx, cx + sd * rx * 0.62, cy + ry * 0.42, rx * 0.15, rx * 0.085); ctx.fill(); });
    ctx.globalAlpha = 1;
    const eyes = o.eyes || "open";
    [-1, 1].forEach(sd => {
      const x = cx + sd * ex + look;
      if (eyes === "open") {
        ctx.fillStyle = dark ? "#1a1412" : ink; ellipse(ctx, x, eyeY, rx * 0.115, rx * 0.135); ctx.fill();
        if (dark) { ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = rx * 0.03; ctx.stroke(); }
        ctx.fillStyle = "#fff"; ellipse(ctx, x + rx * 0.04, eyeY - rx * 0.05, rx * 0.045, rx * 0.045); ctx.fill();
        ellipse(ctx, x - rx * 0.035, eyeY + rx * 0.055, rx * 0.02, rx * 0.02); ctx.fill();
      } else {
        ctx.strokeStyle = dark ? coat.light : ink; ctx.lineWidth = Math.max(lw * 0.9, rx * 0.05); ctx.lineCap = "round"; ctx.beginPath();
        if (eyes === "happy") ctx.arc(x, eyeY + rx * 0.06, rx * 0.11, Math.PI * 1.15, Math.PI * 1.85);
        else ctx.arc(x, eyeY - rx * 0.05, rx * 0.11, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    });
    // nose and mouth
    const ny = cy + ry * 0.36, nw = rx * 0.075;
    ctx.fillStyle = NOSE; ctx.beginPath(); ctx.moveTo(cx - nw, ny - nw * 0.45); ctx.quadraticCurveTo(cx, ny - nw * 0.75, cx + nw, ny - nw * 0.45); ctx.quadraticCurveTo(cx + nw * 0.2, ny + nw * 0.7, cx, ny + nw * 0.72); ctx.quadraticCurveTo(cx - nw * 0.2, ny + nw * 0.7, cx - nw, ny - nw * 0.45); ctx.fill();
    ctx.strokeStyle = dark ? "#5b4a44" : ink; ctx.lineWidth = Math.max(lw * 0.7, rx * 0.032); ctx.lineCap = "round"; ctx.beginPath();
    ctx.moveTo(cx, ny + nw * 0.6); ctx.quadraticCurveTo(cx - rx * 0.02, ny + rx * 0.13, cx - rx * 0.11, ny + rx * 0.105);
    ctx.moveTo(cx, ny + nw * 0.6); ctx.quadraticCurveTo(cx + rx * 0.02, ny + rx * 0.13, cx + rx * 0.11, ny + rx * 0.105); ctx.stroke();
    // whiskers
    ctx.strokeStyle = dark ? "rgba(255,250,240,0.75)" : "rgba(58,36,25,0.55)"; ctx.lineWidth = Math.max(lw * 0.45, rx * 0.016); ctx.beginPath();
    [-1, 1].forEach(sd => { [[0.28, 0.2], [0.4, 0.42]].forEach(([a, b]) => { ctx.moveTo(cx + sd * rx * 0.72, cy + ry * a); ctx.lineTo(cx + sd * rx * 1.22, cy + ry * (a - 0.1 + b * 0.3)); }); });
    ctx.stroke();
  }
  // collar with a round tag (or a bell); returns the tag centre
  function collar(ctx, cx, cy, rx, ry, lw, col) {
    ctx.save(); ctx.lineCap = "round";
    const y = cy + ry * 0.9;
    ctx.strokeStyle = LINE; ctx.lineWidth = ry * 0.16 + 2 * lw; ctx.beginPath(); ctx.moveTo(cx - rx * 0.62, y - ry * 0.1); ctx.quadraticCurveTo(cx, y + ry * 0.3, cx + rx * 0.62, y - ry * 0.1); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = ry * 0.16; ctx.beginPath(); ctx.moveTo(cx - rx * 0.62, y - ry * 0.1); ctx.quadraticCurveTo(cx, y + ry * 0.3, cx + rx * 0.62, y - ry * 0.1); ctx.stroke();
    ctx.restore();
    return [cx, y + ry * 0.2];
  }
  function bell(ctx, x, y, r, lw) {
    ctx.fillStyle = "#f2c14e"; ellipse(ctx, x, y + r, r, r); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r * 0.7, y + r * 1.2); ctx.lineTo(x + r * 0.7, y + r * 1.2); ctx.stroke();
    ctx.fillStyle = LINE; ellipse(ctx, x, y + r * 1.5, r * 0.18, r * 0.18); ctx.fill();
  }

  // poses. o: {eyes, look, tilt, collar (colour), bell, flip}
  // loaf: tucked-in bread loaf, the commonest café pose. About 1.1 s wide and 1.05 s tall.
  function loaf(ctx, x, y, s, coat, o) {
    o = o || {}; const lw = Math.max(2.4, s * 0.02) / s;
    ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
    const body = () => { ctx.beginPath(); ctx.moveTo(-0.4, 0); ctx.lineTo(0.4, 0); ctx.bezierCurveTo(0.53, 0, 0.57, -0.12, 0.56, -0.25); ctx.bezierCurveTo(0.54, -0.5, 0.3, -0.64, 0, -0.64); ctx.bezierCurveTo(-0.3, -0.64, -0.54, -0.5, -0.56, -0.25); ctx.bezierCurveTo(-0.57, -0.12, -0.53, 0, -0.4, 0); ctx.closePath(); };
    furred(ctx, body, coat, lw, () => bodyMarks(ctx, coat, 0, -0.3, 0.56, 0.34), [-0.2, -0.5, 0, -0.3, 0.7]);
    // tucked front paws
    [-1, 1].forEach(sd => { ellipse(ctx, sd * 0.13, -0.035, 0.1, 0.055); ctx.fillStyle = coat.kind === "tux" || coat.kind === "smoke" ? coat.light : coat.kind === "calico" ? coat.base : coat.light; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke(); });
    tail(ctx, coat, lw, 0.1, () => { ctx.moveTo(0.5, -0.16); ctx.quadraticCurveTo(0.52, 0.0, 0.3, -0.03); }, true);
    head(ctx, 0, -0.62, 0.37, 0.29, coat, lw, o);
    if (o.collar) { const [tx, ty] = collar(ctx, 0, -0.62, 0.37, 0.29, lw, o.collar); if (o.bell) bell(ctx, tx, ty, 0.045, lw); }
    ctx.restore();
  }
  // sit: upright, front legs together, tail curled round the side. About 1 s wide and 1.27 s tall.
  function sit(ctx, x, y, s, coat, o) {
    o = o || {}; const lw = Math.max(2.4, s * 0.02) / s;
    ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
    tail(ctx, coat, lw, 0.1, () => { ctx.moveTo(0.3, -0.05); ctx.bezierCurveTo(0.62, 0.0, 0.7, -0.22, 0.6, -0.4); }, true);
    const body = () => { ctx.beginPath(); ctx.moveTo(-0.34, 0); ctx.lineTo(0.34, 0); ctx.bezierCurveTo(0.47, 0, 0.5, -0.16, 0.46, -0.34); ctx.bezierCurveTo(0.42, -0.58, 0.26, -0.78, 0, -0.78); ctx.bezierCurveTo(-0.26, -0.78, -0.42, -0.58, -0.46, -0.34); ctx.bezierCurveTo(-0.5, -0.16, -0.47, 0, -0.34, 0); ctx.closePath(); };
    furred(ctx, body, coat, lw, () => { bodyMarks(ctx, coat, 0, -0.36, 0.48, 0.42);
      if (coat.kind !== "calico") { ctx.fillStyle = coat.light; ctx.globalAlpha = coat.kind === "tabby" ? 0.8 : 1; ellipse(ctx, 0, -0.5, 0.2, 0.26); ctx.fill(); ctx.globalAlpha = 1; } }, [-0.18, -0.6, 0, -0.38, 0.75]);
    // front legs: short soft columns that open into the chest, ending in round paws
    const legCol = coat.kind === "tux" || coat.kind === "smoke" ? coat.light : coat.base;
    [-1, 1].forEach(sd => {
      const lx = sd * 0.12;
      ctx.beginPath(); ctx.moveTo(lx - 0.068, -0.34); ctx.bezierCurveTo(lx - 0.08, -0.2, lx - 0.08, -0.1, lx - 0.075, -0.05); ctx.lineTo(lx + 0.075, -0.05); ctx.bezierCurveTo(lx + 0.08, -0.1, lx + 0.08, -0.2, lx + 0.068, -0.34);
      ctx.fillStyle = legCol; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke();
      ellipse(ctx, lx, -0.048, 0.098, 0.052); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx - 0.03, -0.002); ctx.lineTo(lx - 0.03, -0.036); ctx.moveTo(lx + 0.03, -0.002); ctx.lineTo(lx + 0.03, -0.036); ctx.lineWidth = lw * 0.8; ctx.stroke();
    });
    head(ctx, 0, -0.8, 0.37, 0.3, coat, lw, o);
    if (o.collar) { const [tx, ty] = collar(ctx, 0, -0.8, 0.37, 0.3, lw, o.collar); if (o.bell) bell(ctx, tx, ty, 0.045, lw); }
    ctx.restore();
  }
  // curl: asleep in a round bun, head on the tail. About 1.05 s wide and 0.75 s tall.
  function curl(ctx, x, y, s, coat, o) {
    o = o || {}; const lw = Math.max(2.4, s * 0.02) / s;
    ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
    const body = () => ellipse(ctx, 0.04, -0.3, 0.5, 0.3);
    furred(ctx, body, coat, lw, () => bodyMarks(ctx, coat, 0.04, -0.3, 0.5, 0.3), [0.0, -0.5, 0.04, -0.3, 0.62]);
    // the back curve, a soft line on the body
    ctx.strokeStyle = "rgba(58,36,25,0.28)"; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0.1, -0.24, 0.28, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    // head resting at the front left, tail wrapped round under the chin
    head(ctx, -0.22, -0.3, 0.27, 0.215, coat, lw, Object.assign({ eyes: "shut" }, o, { tilt: 0 }));
    tail(ctx, coat, lw, 0.1, () => { ctx.moveTo(0.48, -0.14); ctx.bezierCurveTo(0.42, 0.0, 0.0, 0.0, -0.28, -0.04); }, true);
    ctx.restore();
  }
  // peek: a head and two paws over an edge at y (the edge itself is the caller's). About 0.8 s wide.
  function peek(ctx, x, y, s, coat, o) {
    o = o || {}; const lw = Math.max(2.4, s * 0.02) / s;
    ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
    ctx.save(); ctx.beginPath(); ctx.rect(-2, -3, 4, 3); ctx.clip();
    head(ctx, 0, -0.2, 0.37, 0.3, coat, lw, o);
    ctx.restore();
    ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-0.4, 0); ctx.lineTo(0.4, 0); ctx.stroke();
    [-1, 1].forEach(sd => {
      ellipse(ctx, sd * 0.2, 0.0, 0.11, 0.065); ctx.fillStyle = coat.kind === "tux" || coat.kind === "smoke" ? coat.light : coat.base; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sd * 0.2 - 0.035, 0.065); ctx.lineTo(sd * 0.2 - 0.035, 0.02); ctx.moveTo(sd * 0.2 + 0.035, 0.065); ctx.lineTo(sd * 0.2 + 0.035, 0.02); ctx.lineWidth = lw * 0.8; ctx.stroke();
    });
    ctx.restore();
  }
  // tabby stripes, calico patches, a tuxedo's white bib, on a body centred at cx, cy with radii rx, ry (already clipped)
  function bodyMarks(ctx, coat, cx, cy, rx, ry) {
    if (coat.kind === "tabby") stroke(ctx, coat.dark, rx * 0.1, () => { [-1, 1].forEach(sd => { [0.3, 0.0, -0.3].forEach(d => { ctx.moveTo(cx + sd * rx * 1.05, cy + d * ry); ctx.quadraticCurveTo(cx + sd * rx * 0.85, cy + d * ry - ry * 0.05, cx + sd * rx * 0.72, cy + d * ry + ry * 0.12); }); }); });
    if (coat.kind === "calico") { ctx.fillStyle = coat.patch; ellipse(ctx, cx + rx * 0.62, cy - ry * 0.35, rx * 0.55, ry * 0.7, 0.3); ctx.fill(); ctx.fillStyle = coat.dark; ellipse(ctx, cx - rx * 0.75, cy + ry * 0.1, rx * 0.4, ry * 0.55, -0.3); ctx.fill(); }
    if (coat.kind === "tux") { ctx.fillStyle = coat.light; ellipse(ctx, cx, cy + ry * 0.35, rx * 0.42, ry * 0.75); ctx.fill(); }
  }

  // ── palette and props ──
  const ESP = "#3a2419", CREAM = "#fdf2e3", SKIN = "#fbefdf";
  const COLLARS = ["#c4573a", "#6f9a6b", "#d9a43b", "#6f8fb0", "#d98c8c"];
  const FLOOR = 1752;
  const dark = bg => bg === C.ink || bg === C.violet;
  // the largest size (down to min) at which str fits in maxW
  function sz(ctx, str, maxW, size, w, min) { let s = size; ctx.font = fr(s, w); while (s > (min || 20) && ctx.measureText(str).width > maxW) { s -= 2; ctx.font = fr(s, w); } return s; }
  // word wrap without cutting words: how many lines, and whether every word fits on a line by itself
  function wraps(ctx, str, maxW) {
    const words = String(str).split(/\s+/); let n = 1, cur = "", ok = true;
    for (const w of words) { if (ctx.measureText(w).width > maxW) ok = false; const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t; }
    return { n, ok };
  }
  // shrink until str wraps into at most n lines with no word cut (or min is reached), then give back the lines
  function fitLines(ctx, str, maxW, n, size, w, min) {
    let s = size; ctx.font = fr(s, w);
    for (;;) { const r = wraps(ctx, str, maxW); if ((r.n <= n && r.ok) || s <= min) break; s -= 2; ctx.font = fr(s, w); }
    return { s, ls: K.lines(ctx, str, maxW, n) };
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // faint plaster on the walls: one small tile, made once
  let PL = null;
  function plaster() {
    if (PL) return PL;
    const S = 128; PL = document.createElement("canvas"); PL.width = PL.height = S;
    const g = PL.getContext("2d"), r = K.rng("cats-plaster");
    for (let i = 0; i < 22; i++) {
      const x = r() * S, y = r() * S, rad = 10 + r() * 26, light = r() < 0.5;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, light ? "rgba(255,255,255,0.12)" : "rgba(80,45,20,0.07)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
    for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.3)" : "rgba(70,35,15,0.14)"; g.beginPath(); g.arc(r() * S, r() * S, 0.6 + r() * 0.9, 0, Math.PI * 2); g.fill(); }
    return PL;
  }
  // a paw print, toes pointing up before rot
  function paw(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath(); ctx.moveTo(-r * 0.62, r * 0.42);
    ctx.bezierCurveTo(-r * 0.66, r * 0.02, -r * 0.3, -r * 0.12, 0, -r * 0.12); ctx.bezierCurveTo(r * 0.3, -r * 0.12, r * 0.66, r * 0.02, r * 0.62, r * 0.42);
    ctx.bezierCurveTo(r * 0.58, r * 0.78, r * 0.2, r * 0.7, 0, r * 0.66); ctx.bezierCurveTo(-r * 0.2, r * 0.7, -r * 0.58, r * 0.78, -r * 0.62, r * 0.42); ctx.fill();
    [[-0.66, -0.42, 0.21, 0.27, -0.35], [-0.24, -0.74, 0.21, 0.28, -0.1], [0.24, -0.74, 0.21, 0.28, 0.1], [0.66, -0.42, 0.21, 0.27, 0.35]].forEach(([a, b, c, d, t]) => { ellipse(ctx, a * r, b * r, c * r, d * r, t); ctx.fill(); });
    ctx.restore();
  }
  // a round plush cat bed seen from the front: back() before the cat, front() after it, so the thick rim tucks the cat in
  function bed(ctx, cx, y, w, col) {
    const h = w * 0.46, oy = y - h * 0.5, iy = oy - h * 0.2, irx = w * 0.36, iry = h * 0.2, lw = Math.max(2.4, w * 0.008);
    const inner = K.mix(col, "#2a1408", 0.32), dk = K.mix(col, "#2a1408", 0.2), lt = K.mix(col, "#ffffff", 0.25);
    const front = () => { ctx.beginPath(); ctx.ellipse(cx, iy, irx, iry, 0, Math.PI, 0, true); ctx.bezierCurveTo(cx + irx + w * 0.03, iy, cx + w * 0.5, oy - h * 0.1, cx + w * 0.5, oy); ctx.ellipse(cx, oy, w / 2, h / 2, 0, 0, Math.PI, false); ctx.bezierCurveTo(cx - w * 0.5, oy - h * 0.1, cx - irx - w * 0.03, iy, cx - irx, iy); ctx.closePath(); };
    return {
      back() {
        ctx.fillStyle = "rgba(40,20,8,0.25)"; ellipse(ctx, cx, y - h * 0.02, w * 0.52, h * 0.12); ctx.fill();
        ellipse(ctx, cx, oy, w / 2, h / 2); ctx.fillStyle = dk; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
        ellipse(ctx, cx, oy - h * 0.06, w * 0.47, h * 0.42); ctx.fillStyle = col; ctx.fill();
        ellipse(ctx, cx, iy, irx, iry); ctx.fillStyle = inner; ctx.fill(); ctx.stroke();
      },
      front() {
        front(); ctx.fillStyle = col; ctx.fill();
        ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(0, iy, 0, y); g.addColorStop(0, lt); g.addColorStop(0.4, col); g.addColorStop(1, dk); ctx.fillStyle = g; ctx.fillRect(cx - w, iy - h, 2 * w, 2 * h); ctx.restore();
        front(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
      },
      seat: iy + iry * 0.9
    };
  }
  // a plump square cushion seen from the front, bottom at y (plain fabric with piping and a tuft)
  function cushion(ctx, cx, y, w, h, col) {
    const top = y - h, lw = Math.max(2.4, w * 0.008);
    ctx.fillStyle = "rgba(40,20,8,0.22)"; ellipse(ctx, cx, y - h * 0.04, w * 0.5, h * 0.16); ctx.fill();
    const mk = () => { ctx.beginPath(); ctx.moveTo(cx - w * 0.5, top + h * 0.5); ctx.bezierCurveTo(cx - w * 0.53, top + h * 0.02, cx - w * 0.3, top - h * 0.04, cx, top + h * 0.06); ctx.bezierCurveTo(cx + w * 0.3, top - h * 0.04, cx + w * 0.53, top + h * 0.02, cx + w * 0.5, top + h * 0.5);
      ctx.bezierCurveTo(cx + w * 0.53, y - h * 0.02, cx + w * 0.3, y + h * 0.02, cx, y - h * 0.06); ctx.bezierCurveTo(cx - w * 0.3, y + h * 0.02, cx - w * 0.53, y - h * 0.02, cx - w * 0.5, top + h * 0.5); ctx.closePath(); };
    mk(); ctx.fillStyle = col; ctx.fill();
    ctx.save(); mk(); ctx.clip();
    const g = ctx.createLinearGradient(0, top, 0, y); g.addColorStop(0, "rgba(255,255,255,0.28)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(60,30,10,0.22)"); ctx.fillStyle = g; ctx.fillRect(cx - w, top - h, 2 * w, 3 * h);
    ctx.strokeStyle = K.mix(col, "#ffffff", 0.4); ctx.lineWidth = Math.max(3, h * 0.05); ctx.beginPath(); ctx.moveTo(cx - w * 0.5, top + h * 0.5); ctx.quadraticCurveTo(cx, top + h * 0.6, cx + w * 0.5, top + h * 0.5); ctx.stroke();
    ctx.restore();
    mk(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
  }
  // a ball of yarn: wound threads, a lighter cap, a loose end. y is the centre.
  function yarn(ctx, x, y, r, col, tail) {
    const dk = K.mix(col, "#2a1408", 0.3), lw = Math.max(2.4, r * 0.035);
    if (tail) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, r * 0.07); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + r * 0.6, y + r * 0.75); tail(); ctx.stroke(); }
    ellipse(ctx, x, y, r, r); ctx.fillStyle = col; ctx.fill();
    ctx.save(); ellipse(ctx, x, y, r, r); ctx.clip();
    const band = (ang, ox, oy, n, gap, bend) => { ctx.save(); ctx.translate(x + ox * r, y + oy * r); ctx.rotate(ang); ctx.beginPath(); for (let i = -n; i <= n; i++) { ctx.moveTo(-r * 1.3, i * r * gap); ctx.quadraticCurveTo(0, i * r * gap + r * bend, r * 1.3, i * r * gap); } ctx.stroke(); ctx.restore(); };
    ctx.strokeStyle = dk; ctx.lineWidth = Math.max(1.6, r * 0.04);
    band(0.5, 0, 0, 7, 0.15, 0.25);
    ctx.fillStyle = col; ellipse(ctx, x - r * 0.45, y - r * 0.4, r * 0.62, r * 0.5, -0.6); ctx.fill();
    ctx.save(); ellipse(ctx, x - r * 0.45, y - r * 0.4, r * 0.62, r * 0.5, -0.6); ctx.clip(); band(-1.1, -0.45, -0.4, 5, 0.13, -0.2); ctx.restore();
    ctx.strokeStyle = dk; ctx.lineWidth = Math.max(1.4, r * 0.03); ctx.beginPath(); ctx.ellipse(x - r * 0.45, y - r * 0.4, r * 0.62, r * 0.5, -0.6, 0, Math.PI * 2); ctx.stroke();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r * 1.1); g.addColorStop(0, "rgba(255,255,255,0.28)"); g.addColorStop(0.6, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(50,20,5,0.28)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
    ellipse(ctx, x, y, r, r); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
  }
  // a big café mug with a latte, side view, bottom-centre at x, y; s is its height
  function mug(ctx, x, y, s, col) {
    const w = s * 0.86, lw = Math.max(2.4, s * 0.025), top = y - s;
    ctx.fillStyle = "rgba(40,20,8,0.22)"; ellipse(ctx, x, y, w * 0.6, s * 0.06); ctx.fill();
    ctx.strokeStyle = LINE; ctx.lineWidth = s * 0.13 + 2 * lw; ctx.beginPath(); ctx.ellipse(x + w * 0.5, top + s * 0.48, s * 0.2, s * 0.22, 0, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = s * 0.13; ctx.stroke();
    rr(ctx, x - w / 2, top, w, s, [s * 0.05, s * 0.05, s * 0.2, s * 0.2]); ctx.fillStyle = col; ctx.fill();
    ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, "rgba(255,255,255,0.22)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(50,20,5,0.25)"); ctx.fillStyle = g; ctx.fillRect(x - w, top, 2 * w, s); ctx.restore();
    ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
    ellipse(ctx, x, top + s * 0.02, w / 2, s * 0.1); ctx.fillStyle = "#c98f5d"; ctx.fill(); ctx.stroke();
    ellipse(ctx, x, top + s * 0.03, w * 0.4, s * 0.065); ctx.fillStyle = "#f6e3c6"; ctx.fill();
    ctx.strokeStyle = "#c98f5d"; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(x - w * 0.22, top + s * 0.03); ctx.quadraticCurveTo(x, top - s * 0.03, x + w * 0.22, top + s * 0.03); ctx.moveTo(x - w * 0.14, top + s * 0.05); ctx.quadraticCurveTo(x, top + s * 0.0, x + w * 0.14, top + s * 0.05); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = lw * 1.2; ctx.lineCap = "round"; ctx.beginPath();
    [-0.14, 0.12].forEach(d => { ctx.moveTo(x + d * w, top - s * 0.12); ctx.bezierCurveTo(x + d * w - s * 0.08, top - s * 0.24, x + d * w + s * 0.08, top - s * 0.32, x + d * w, top - s * 0.45); }); ctx.stroke();
  }

  // ── the café room: wall, skirting, wooden floor, welcome mat ──
  function floor(ctx, k) {
    const d = dark(k.bg), r = K.rng("cats-floor");
    ctx.fillStyle = d ? K.mix(k.bg, "#000000", 0.22) : K.mix(k.bg, "#3a2419", 0.16); ctx.fillRect(0, FLOOR - 26, W, 26);
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(0, FLOOR - 26, W, 3);
    const rows = [30, 38, 46, 54]; let y = FLOOR;
    rows.forEach((h, i) => {
      ctx.fillStyle = i % 2 ? "#a06d45" : "#ab774d"; ctx.fillRect(0, y, W, h);
      ctx.strokeStyle = "rgba(60,30,12,0.16)"; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let j = 0; j < 3; j++) { const gy = y + h * (0.25 + j * 0.25) + (r() - 0.5) * 4, gx = r() * W * 0.5; ctx.moveTo(gx, gy); ctx.bezierCurveTo(gx + 200, gy - 3, gx + 400, gy + 3, gx + 300 + r() * 500, gy); }
      ctx.stroke();
      ctx.fillStyle = "#5e3a22"; ctx.fillRect(0, y, W, 3);
      let x = (i * 263) % 380 - 60; while (x < W) { ctx.fillRect(x, y, 3, h); x += 330 + r() * 160; }
      y += h;
    });
    ctx.fillStyle = "rgba(40,20,8,0.28)"; ctx.fillRect(0, FLOOR, W, 6);
  }
  function mat(ctx, k) {
    const clean = k.opts.clean, str = clean ? "FicWrapped" : "ficwrapped.yansquared.com", fs = clean ? 30 : 38;
    ctx.font = fr(fs, 600); const tw = ctx.measureText(str).width, mw = tw + (clean ? 150 : 132), mh = clean ? 72 : 94, x = W / 2 - mw / 2, y = clean ? 1814 : 1802;
    ctx.fillStyle = "rgba(30,14,5,0.32)"; rr(ctx, x + 3, y + 7, mw, mh, 14); ctx.fill();
    rr(ctx, x, y, mw, mh, 14); ctx.fillStyle = "#dcb87f"; ctx.fill();
    ctx.save(); rr(ctx, x, y, mw, mh, 14); ctx.clip();
    ctx.strokeStyle = "rgba(120,78,35,0.2)"; ctx.lineWidth = 2; ctx.beginPath(); let row = 0;
    for (let yy = y + 4; yy < y + mh; yy += 7, row++) for (let xx = x + (row % 2 ? 4 : 0); xx < x + mw; xx += 9) { ctx.moveTo(xx, yy); ctx.lineTo(xx + 4, yy + 5); }
    ctx.stroke(); ctx.restore();
    ctx.strokeStyle = "#9b6c3b"; ctx.lineWidth = 6; rr(ctx, x + 10, y + 10, mw - 20, mh - 20, 8); ctx.stroke();
    ctx.fillStyle = ESP; ctx.textAlign = "center"; ctx.fillText(str, W / 2, y + mh / 2 + fs * 0.36); ctx.textAlign = "left";
    ctx.fillStyle = "#9b6c3b"; [x + 38, x + mw - 38].forEach((px, i) => paw(ctx, px, y + mh / 2, clean ? 11 : 13, i ? 0.3 : -0.3));
  }
  // progress: a trail of paw prints walking across the top, the ones up to this card pressed in
  function progress(ctx, k) {
    const n = Math.max(1, k.total), step = Math.min(64, (W - 2 * M) / n), x0 = W / 2 - step * (n - 1) / 2;
    ctx.fillStyle = k.fg;
    for (let i = 0; i < n; i++) { ctx.globalAlpha = i <= k.idx ? 1 : 0.28; paw(ctx, x0 + i * step, 62 + (i % 2 ? 9 : -9), 19, Math.PI / 2 + (i % 2 ? 0.14 : -0.14)); }
    ctx.globalAlpha = 1;
  }
  function headline(ctx, k) {
    ctx.fillStyle = k.fg; ctx.textAlign = "center";
    const s = sz(ctx, k.head, W - 2 * M, 34, 500, 22);
    if (ctx.measureText(k.head).width > W - 2 * M) K.lines(ctx, k.head, W - 2 * M, 2).forEach((l, i) => ctx.fillText(l, W / 2, 128 + i * s * 1.2));
    else ctx.fillText(k.head, W / 2, 140);
    ctx.textAlign = "left";
  }

  // ── cards ──
  function cover(ctx, st, o, k) {
    const writer = st.kind === "writer", cx = W / 2;
    ctx.fillStyle = CREAM; ctx.textAlign = "center";
    const nm = o.user ? `${o.user}'s` : "Your";
    sz(ctx, nm, W - 2 * M, 78, 600, 34); ctx.fillText(nm, cx, 300);
    const yr = st.year === "all" ? "Ever" : String(st.year), base = 1196;
    sz(ctx, yr, W - 2 * M, 360, 700, 160); const top = base - ctx.measureText(yr).actualBoundingBoxAscent;
    ctx.fillText(yr, cx, base);
    ctx.font = fr(70, 600); ctx.fillText(writer ? "on AO3, written." : "on AO3, wrapped.", cx, base + 118);
    ctx.font = fr(44, 400);
    const line = writer ? `${K.plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${K.fmt(st.words)} words written.` : `${plural(st.works, "fic")}, ${K.fmt(st.words)} words, and one very full ${K.lx("History")} page.`;
    K.lines(ctx, line, W - 2 * M - 40, 3).forEach((l, i) => ctx.fillText(l, cx, base + 206 + i * 58));
    ctx.textAlign = "left";
    // the year is the warmest seat in the café
    ctx.fillStyle = "rgba(40,12,4,0.28)"; ellipse(ctx, cx + 6, top + 10, 290, 24); ctx.fill();
    loaf(ctx, cx + 6, top + 14, 520, COATS.calico, { collar: COLLARS[1], bell: true });
    // a sleepy corner by the floor
    const b = bed(ctx, 200, FLOOR + 6, 290, "#e7a07c"); b.back(); curl(ctx, 206, b.seat, 220, COATS.grey); b.front();
    yarn(ctx, 905, FLOOR - 62, 62, "#7fa46f", () => { ctx.bezierCurveTo(860 + 40, FLOOR + 10, 820, FLOOR - 6, 760, FLOOR + 2); });
    return C.violet;
  }

  // ── more props ──
  const CARD = "#fdf6ea", RUST = "#a8432a", BRICK = "#8f3a20";
  const YARNS = ["#d0674a", "#7fa46f", "#e2ad48", "#7d98b8", "#c98aa0"];
  const RCODE = { "General Audiences": "G", "Teen And Up Audiences": "T", "Mature": "M", "Explicit": "E", "Not Rated": "NR" };
  const RBOWL = { "General Audiences": "#8dbb73", "Teen And Up Audiences": "#e7bf4d", "Mature": "#ee9a4c", "Explicit": "#dc5d52", "Not Rated": "#b2afc0" };
  const plural = (n, u, us) => `${K.fmt(n)} ${n === 1 ? u : (us || u + "s")}`;
  function note(ctx, str, col, y, w) { ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.88; ctx.font = fr(28, 400); K.text(ctx, str, M, y || 1644, w || W - 2 * M, 38, 3); ctx.restore(); }
  // a cat napping on a floor cushion in the bottom-right corner, and sometimes a latte beside it
  function nap(ctx, coat, col, cup) {
    const x = W - M - 150;
    cushion(ctx, x, FLOOR - 2, 260, 66, col);
    curl(ctx, x + 4, FLOOR - 46, 206, coat);
    if (cup) mug(ctx, x - 190, FLOOR - 4, 96, cup);
  }
  // a café card; a sticker one grows cat ears
  function card(ctx, x, y, w, h, fill, r, ears) {
    const rad = r == null ? 26 : Math.max(10, r), lw = 3.5;
    if (ears) [[x + 54, x + 150, x + 66], [x + w - 150, x + w - 54, x + w - 66]].forEach(([a, b, t]) => {
      earPath(ctx, [a, y + 8], [t, y - 64], [b, y + 8], 0.24); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke();
      earPath(ctx, [a + 26, y + 6], [t + (t < x + w / 2 ? 8 : -8), y - 34], [b - 26, y + 6], 0.3); ctx.fillStyle = PINK; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1;
    });
    ctx.save(); ctx.shadowColor = "rgba(40,18,6,0.3)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    rr(ctx, x, y, w, h, rad); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
    rr(ctx, x, y, w, h, rad); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
    rr(ctx, x + 12, y + 12, w - 24, h - 24, Math.max(4, rad - 10)); ctx.strokeStyle = K.mix(fill, "#7a4a2a", 0.22); ctx.lineWidth = 2; ctx.stroke();
  }
  // a hanging name tag with a punched hole on the left; returns the hole
  function nameTag(ctx, x, y, w, h) {
    const c = Math.min(40, h * 0.3);
    ctx.save(); ctx.shadowColor = "rgba(40,18,6,0.25)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    ctx.beginPath(); ctx.moveTo(x + 44, y); ctx.lineTo(x + w - 18, y); ctx.arcTo(x + w, y, x + w, y + 18, 18); ctx.lineTo(x + w, y + h - 18); ctx.arcTo(x + w, y + h, x + w - 18, y + h, 18); ctx.lineTo(x + 44, y + h); ctx.lineTo(x, y + h - c); ctx.lineTo(x, y + c); ctx.closePath();
    ctx.fillStyle = CARD; ctx.fill(); ctx.restore();
    ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.stroke();
    const hx = x + 26, hy = y + h / 2;
    ellipse(ctx, hx, hy, 9, 9); ctx.fillStyle = "#d9b98d"; ctx.fill(); ctx.stroke(); ellipse(ctx, hx, hy, 4, 4); ctx.fillStyle = LINE; ctx.fill();
    return [hx, hy];
  }
  function hangTag(ctx, x, y, w, h) {
    const c = 34;
    ctx.save(); ctx.shadowColor = "rgba(40,18,6,0.25)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h - 18); ctx.arcTo(x + w, y + h, x + w - 18, y + h, 18); ctx.lineTo(x + 18, y + h); ctx.arcTo(x, y + h, x, y + h - 18, 18); ctx.lineTo(x, y + c); ctx.closePath();
    ctx.fillStyle = CARD; ctx.fill(); ctx.restore();
    ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.stroke();
    const hx = x + w / 2, hy = y + 28;
    ellipse(ctx, hx, hy, 10, 10); ctx.fillStyle = "#d9b98d"; ctx.fill(); ctx.stroke(); ellipse(ctx, hx, hy, 4.5, 4.5); ctx.fillStyle = LINE; ctx.fill();
    return [hx, hy];
  }
  function twine(ctx, x0, y0, x1, y1) { ctx.strokeStyle = "#c0533a"; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + (x1 - x0) * 0.4, y0 + 40, x1 - (x1 - x0) * 0.35, y1 + 30, x1, y1); ctx.stroke(); }
  // a count on a collar tag: a pill sized to the number
  function tag(ctx, x, y, str, fs, hot) {
    ctx.font = fr(fs, 700); const tw = ctx.measureText(str).width, h = Math.round(fs * 1.28), w = Math.max(h, tw + fs * 0.7);
    ctx.save(); ctx.shadowColor = "rgba(40,18,6,0.3)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    rr(ctx, x - w / 2, y, w, h, h / 2); ctx.fillStyle = hot ? "#c0533a" : CARD; ctx.fill(); ctx.restore();
    rr(ctx, x - w / 2, y, w, h, h / 2); ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = hot ? CARD : ESP; ctx.textAlign = "center"; ctx.fillText(str, x, y + h / 2 + fs * 0.36); ctx.textAlign = "left";
    return h;
  }
  function crown(ctx, x, y, w) {
    const h = w * 0.55; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h * 0.62); ctx.lineTo(x - w / 4, y - h * 0.3); ctx.lineTo(x, y - h); ctx.lineTo(x + w / 4, y - h * 0.3); ctx.lineTo(x + w / 2, y - h * 0.62); ctx.lineTo(x + w / 2, y); ctx.closePath();
    ctx.fillStyle = "#f0bf4c"; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke();
    ctx.fillStyle = "#d0674a"; ellipse(ctx, x, y - h * 0.32, w * 0.07, w * 0.07); ctx.fill();
  }
  // a pet food bowl, side view, bottom-centre at x, y; full (0..1) heaps kibble above the rim
  function bowl(ctx, x, y, w, col, full, letter) {
    const bh = w * 0.34, ry = w * 0.1, top = y - bh, lw = 3.5, r = K.rng("bowl" + letter);
    ctx.fillStyle = "rgba(25,12,4,0.3)"; ellipse(ctx, x, y + 2, w * 0.46, w * 0.05); ctx.fill();
    ellipse(ctx, x, top, w / 2, ry); ctx.fillStyle = K.mix(col, "#2a1408", 0.45); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
    if (full > 0) {
      // rows of kibble, each row narrower, piled from the rim up; height follows the count
      const hh = 12 + 112 * full, pr = w * 0.046, dy = pr * 1.3, nr = Math.max(1, Math.round(hh / dy)), ks = ["#c98448", "#9a5a2a", "#dca064", "#b36c34"];
      ctx.lineWidth = 2; ctx.strokeStyle = "#4a2610";
      for (let j = 0; j < nr; j++) {
        const t = j / nr, half = w * 0.43 * Math.sqrt(Math.max(0.04, 1 - t * t)), yy = top + 4 - j * dy, cnt = Math.max(1, Math.floor(2 * half / (pr * 1.75)));
        for (let q = 0; q < cnt; q++) {
          const kx = x - half + (q + 0.5) * (2 * half / cnt) + (r() - 0.5) * pr * 0.6, ky = yy + (r() - 0.5) * pr * 0.5, kind = r(), rot = r() * 6.28;
          ctx.fillStyle = ks[Math.floor(r() * 4)];
          ctx.save(); ctx.translate(kx, ky); ctx.rotate(rot); ctx.beginPath();
          if (kind < 0.55) ctx.ellipse(0, 0, pr, pr * 0.84, 0, 0, Math.PI * 2);
          else if (kind < 0.8) { ctx.ellipse(0, 0, pr * 1.15, pr * 0.66, 0, 0, Math.PI * 2); }
          else { const a3 = pr * 0.95; ctx.moveTo(0, -a3); ctx.quadraticCurveTo(a3 * 0.2, -a3 * 0.2, a3, a3 * 0.6); ctx.quadraticCurveTo(0, a3 * 0.9, -a3, a3 * 0.6); ctx.quadraticCurveTo(-a3 * 0.2, -a3 * 0.2, 0, -a3); }
          ctx.fill(); ctx.stroke();
          if (kind < 0.55) { ctx.fillStyle = "rgba(60,25,5,0.45)"; ctx.beginPath(); ctx.ellipse(0, 0, pr * 0.28, pr * 0.24, 0, 0, Math.PI * 2); ctx.fill(); }
          else { ctx.fillStyle = "rgba(255,235,200,0.35)"; ctx.beginPath(); ctx.ellipse(-pr * 0.25, -pr * 0.2, pr * 0.3, pr * 0.16, -0.5, 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        }
      }
    }
    const body = () => { ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.bezierCurveTo(x - w * 0.48, y - bh * 0.3, x - w * 0.4, y, x - w * 0.33, y); ctx.lineTo(x + w * 0.33, y); ctx.bezierCurveTo(x + w * 0.4, y, x + w * 0.48, y - bh * 0.3, x + w / 2, top); ctx.ellipse(x, top, w / 2, ry, 0, 0, Math.PI, false); ctx.closePath(); };
    body(); ctx.fillStyle = col; ctx.fill();
    ctx.save(); body(); ctx.clip(); const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, "rgba(255,255,255,0.3)"); g.addColorStop(0.4, "rgba(255,255,255,0.05)"); g.addColorStop(1, "rgba(40,15,0,0.25)"); ctx.fillStyle = g; ctx.fillRect(x - w, top - ry, 2 * w, bh + 2 * ry); ctx.restore();
    body(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = "rgba(40,18,6,0.72)"; ctx.textAlign = "center"; ctx.font = fr(w * (letter.length > 1 ? 0.2 : 0.24), 700); ctx.fillText(letter, x, y - bh * 0.32); ctx.textAlign = "left";
  }
  // the long cat: lying stretched out from x0 (head) to x1 (back end), belly on the line y
  function longcat(ctx, x0, x1, y, s, coat) {
    const lw = Math.max(2.4, s * 0.02), bh = s * 0.5, len = x1 - x0, limb = coat.kind === "tux" || coat.kind === "smoke" ? coat.light : coat.base;
    tail(ctx, coat, lw, s * 0.1, () => { ctx.moveTo(x1 - s * 0.1, y - bh * 0.4); ctx.bezierCurveTo(x1 + s * 0.3, y - bh * 0.5, x1 + s * 0.3, y - bh * 1.5, x1 + s * 0.05, y - bh * 1.8); }, true);
    [0.1, 0.0].forEach(dy => { ellipse(ctx, x1 + s * 0.1, y - s * dy - s * 0.06, s * 0.2, s * 0.075); ctx.fillStyle = limb; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke(); });
    const body = () => { ctx.beginPath(); ctx.moveTo(x0 + s * 0.1, y); ctx.lineTo(x1 - bh * 0.4, y); ctx.bezierCurveTo(x1 + bh * 0.15, y, x1 + bh * 0.2, y - bh, x1 - bh * 0.4, y - bh); ctx.bezierCurveTo(x1 - len * 0.3, y - bh * 1.12, x0 + len * 0.3, y - bh * 1.05, x0 + s * 0.1, y - bh * 0.95); ctx.bezierCurveTo(x0 - s * 0.15, y - bh * 0.85, x0 - s * 0.15, y, x0 + s * 0.1, y); ctx.closePath(); };
    furred(ctx, body, coat, lw, () => {
      if (coat.kind === "tabby") stroke(ctx, coat.dark, s * 0.06, () => { for (let xx = x0 + s * 0.6; xx < x1 - s * 0.3; xx += s * 0.32) { ctx.moveTo(xx, y - bh * 1.1); ctx.quadraticCurveTo(xx + s * 0.06, y - bh * 0.7, xx - s * 0.02, y - bh * 0.45); } });
      if (coat.kind === "calico") { ctx.fillStyle = coat.patch; ellipse(ctx, x0 + len * 0.45, y - bh * 0.9, len * 0.16, bh * 0.5); ctx.fill(); ctx.fillStyle = coat.dark; ellipse(ctx, x0 + len * 0.78, y - bh * 0.8, len * 0.12, bh * 0.45); ctx.fill(); }
      if (coat.kind === "tux") { ctx.fillStyle = coat.light; ellipse(ctx, x0 + s * 0.35, y - bh * 0.2, s * 0.4, bh * 0.4); ctx.fill(); }
    }, [x0 + len * 0.3, y - bh * 1.2, x0 + len * 0.5, y - bh * 0.5, len * 0.6]);
    [0.04, -0.05].forEach((dy, i) => { ellipse(ctx, x0 - s * 0.28 + i * s * 0.08, y - s * 0.06 + dy * s, s * 0.22, s * 0.075); ctx.fillStyle = limb; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.stroke(); });
    ctx.save(); ctx.translate(x0 + s * 0.12, y - bh * 0.95); ctx.scale(s, s); head(ctx, 0, 0, 0.37, 0.3, coat, lw / s, { eyes: "happy" }); ctx.restore();
  }

  // ── headings ──
  function heading(ctx, str, y, k, one) {
    const maxW = W - 2 * M;
    if (one) { sz(ctx, str, maxW, 92, 700, 54); ctx.fillText(str, M, y); return y + 100; }
    let s1 = 92; ctx.font = fr(s1, 700);
    while (s1 > 74 && ctx.measureText(str).width > maxW) { s1 -= 2; ctx.font = fr(s1, 700); }
    if (ctx.measureText(str).width <= maxW) { ctx.fillText(str, M, y); return y + Math.round(s1 * 1.1); }
    const { s } = fitLines(ctx, str, maxW, 2, 90, 700, 54), lh = Math.round(s * 1.1);
    let lo = maxW * 0.5, hi = maxW;
    for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2, r = wraps(ctx, str, mid); if (r.n <= 2 && r.ok) hi = mid; else lo = mid; }
    const ls = K.lines(ctx, str, hi + 1, 2);
    ls.forEach((l, i) => ctx.fillText(l, M, y + i * lh));
    return y + ls.length * lh;
  }

  // ── ranked lists: residents of the café. Each is a cat as big as its count with a hanging name tag; ships are pairs ──
  function rank(ctx, list, y, fg, accent, o, k) {
    const items = list.slice(0, o.n || 5); if (!items.length) return y;
    const n = items.length, id = k ? k.id : "", pair = /ship/.test(id), sitting = /char/.test(id), max = Math.max(1, items[0].n), bottom = 1712;
    const SETS = pair ? [["ginger", "cream"], ["tux", "calico"], ["grey", "brown"], ["calico", "ginger"], ["cream", "grey"]] : sitting ? ["grey", "calico", "ginger", "brown", "tux"] : ["ginger", "tux", "calico", "grey", "cream"];
    const baseS = it => { const f = Math.sqrt(it.n / max); return pair ? 100 + 60 * f : sitting ? 100 + 66 * f : 112 + 78 * f; };
    const catH = s => pair ? s * 1.12 : sitting ? s * 1.3 : s * 1.32;
    const count = it => `${K.fmt(it.n)} ${it.n === 1 ? o.unit : o.unit + "s"}`;
    // the biggest name size, from start down to 34, at which every name wraps into maxL lines without cutting a word
    const nameSize = (start, w, maxL) => { let ns = Math.round(start); ctx.font = fr(ns, 600); while (ns > 34 && items.some(it => { const r = wraps(ctx, o.label(it), w); return r.n > maxL || !r.ok; })) { ns -= 2; ctx.font = fr(ns, 600); } return ns; };
    // a resident: one cat (a pair for ships) sitting with its bottom on the line `base`; gives back the collar
    const resident = (i, cx, base, s) => {
      if (pair) {
        const [a, b] = SETS[i % 5].map(c => COATS[c]);
        ctx.fillStyle = "rgba(40,18,6,0.2)"; ellipse(ctx, cx, base, s * 0.95, s * 0.07); ctx.fill();
        loaf(ctx, cx + s * 0.32, base, s * 0.86, b, { eyes: "shut", flip: true });
        loaf(ctx, cx - s * 0.3, base, s, a, { eyes: i % 2 ? "happy" : "shut", collar: COLLARS[i % 5], bell: true });
        return [cx - s * 0.3, base - s * 0.34];
      }
      if (sitting) {
        ctx.fillStyle = "rgba(40,18,6,0.2)"; ellipse(ctx, cx, base, s * 0.55, s * 0.06); ctx.fill();
        sit(ctx, cx - s * 0.05, base, s, COATS[SETS[i % 5]], { eyes: i === 0 ? "happy" : "open", collar: COLLARS[(i + 2) % 5], bell: true, look: 0.6 });
        return [cx - s * 0.05, base - s * 0.52];
      }
      cushion(ctx, cx, base, s * 1.25, s * 0.3, YARNS[i % 5]);
      loaf(ctx, cx, base - s * 0.2, s, COATS[SETS[i % 5]], { eyes: i === 0 ? "happy" : "open", collar: COLLARS[(i + 1) % 5], bell: true, look: 0.6 });
      return [cx, base - s * 0.2 - s * 0.34];
    };

    const string = (neck, s, hx, hy) => {
      ctx.strokeStyle = "#c0533a"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(neck[0], neck[1] + s * 0.06);
      ctx.bezierCurveTo(neck[0] + 24, neck[1] + (hy - neck[1]) * 0.45, hx - 20, hy - 46, hx, hy); ctx.stroke();
      ellipse(ctx, hx, hy, 4, 4); ctx.fillStyle = LINE; ctx.fill();
    };
    // two residents side by side, sizes easy to compare, each tag hanging below its cat
    if (n === 2) {
      const gx = 40, cw = (W - 2 * M - gx) / 2, cxs = [M + cw / 2, W - M - cw / 2];
      let ns = nameSize(o.size * 0.95, cw - 70, 3); if (ns <= 40) ns = Math.max(ns, nameSize(40, cw - 70, 5));
      const lh = Math.round(ns * 1.12), cs = 40;
      ctx.font = fr(ns, 600); const lsets = items.map(it => K.lines(ctx, o.label(it), cw - 70, 5));
      const nl = Math.max(...lsets.map(l => l.length)), th = 62 + nl * lh + 12 + cs * 1.15 + 30;
      const b0 = baseS(items[0]), wcap = pair ? cw / 1.75 : sitting ? cw / 0.95 : cw / 1.3;
      let sc = Math.min(sitting ? 2.4 : 2.1, wcap / b0);
      while (sc > 0.8 && y + catH(b0 * sc) + 40 + th > bottom) sc -= 0.05;
      const chMax = catH(b0 * sc), tot = chMax + 40 + th, base = y + Math.max(0, (bottom - y - tot) * 0.4) + chMax, ty = base + 40;
      items.forEach((it, i) => {
        const cx = cxs[i], s = baseS(it) * sc, neck = resident(i, cx, base, s), [hx, hy] = hangTag(ctx, cx - cw / 2, ty, cw, th);
        string(neck, s, hx, hy);
        const ny = ty + 62 + ns * 0.8 + (nl - lsets[i].length) * lh / 2;
        ctx.textAlign = "center"; ctx.fillStyle = ESP; ctx.font = fr(ns, 600); lsets[i].forEach((l, j) => ctx.fillText(l, cx, ny + j * lh, cw - 60));
        ctx.fillStyle = RUST; ctx.font = fr(cs, 600); ctx.fillText(count(it), cx, ny + (lsets[i].length - 1) * lh + 14 + cs * 1.1); ctx.textAlign = "left";
        ctx.globalAlpha = 0.75; ctx.font = fr(26, 600); ctx.fillText(`No. ${i + 1}`, cx - cw / 2 + 30, ty + 48); ctx.globalAlpha = 1;
      });
      return ty + th;
    }
    // one resident: the cat sits big and centred, its tag hanging below it on a string
    if (n === 1) {
      const tw = W - 2 * M, ns = nameSize(o.size * (n === 1 ? 1.45 : 1.2), tw - 120, 2), lh = Math.round(ns * 1.12), cs = n === 1 ? 46 : 40;
      ctx.font = fr(ns, 600); const lsets = items.map(it => K.lines(ctx, o.label(it), tw - 120, 2));
      let sc = n === 1 ? 2.3 : 1.6, rows, tot;
      for (;;) {
        rows = items.map((it, i) => { const s = Math.min(baseS(it) * sc, pair ? 440 : 520); return { s, ch: catH(s), th: 66 + lsets[i].length * lh + 14 + cs * 1.15 + 34 }; });
        tot = rows.reduce((a, r) => a + r.ch + 40 + r.th, 0) + 56 * (n - 1);
        if (y + tot <= bottom || sc <= 0.8) break;
        sc -= 0.05;
      }
      let yy = y + Math.max(0, (bottom - y - tot) * 0.35);
      items.forEach((it, i) => {
        const R = rows[i], base = yy + R.ch, ty = base + 40;
        const neck = resident(i, W / 2, base, R.s), [hx, hy] = hangTag(ctx, M, ty, tw, R.th);
        string(neck, R.s, hx, hy);
        const ny = ty + 66 + ns * 0.8;
        ctx.textAlign = "center"; ctx.fillStyle = ESP; ctx.font = fr(ns, 600); lsets[i].forEach((l, j) => ctx.fillText(l, W / 2, ny + j * lh, tw - 100));
        const cy = ny + (lsets[i].length - 1) * lh + 14 + cs * 1.1;
        ctx.fillStyle = RUST; ctx.font = fr(cs, 600); ctx.fillText(count(it), W / 2, cy); ctx.textAlign = "left";
        ctx.globalAlpha = 0.75; ctx.font = fr(26, 600); ctx.fillText(`No. ${i + 1}`, M + 34, ty + 50); ctx.globalAlpha = 1;
        yy = ty + R.th + 56;
      });
      return yy;
    }

    // three to five: a column of cats, each with its tag to the right on a string
    let sc = n === 3 ? 1.7 : 1.45, L;
    const capCat = n === 3 ? 1.55 : 1.3, capCol = n === 3 ? 1.4 : 1.25;
    for (;;) {
      const cat = Math.min(capCat, sc), colW = Math.round(250 * Math.min(capCol, sc)), tx = M + colW + 34, tw = W - M - tx;
      const ns = nameSize(o.size * 0.86 * Math.min(sc, n === 3 ? 1.5 : 1.45), tw - 70, 2), lh = Math.round(ns * 1.14), cs = Math.round(32 * Math.min(sc, 1.3));
      ctx.font = fr(ns, 600);
      const rows = items.map(it => {
        const ls = K.lines(ctx, o.label(it), tw - 70, 2), s = baseS(it) * cat, ch = catH(s), th = 34 + ls.length * lh + 10 + cs * 1.15 + 26;
        return { ls, s, ch, th, h: Math.max(ch, th) };
      });
      const gap = Math.round(30 * Math.min(1.2, sc)), tot = rows.reduce((a, r) => a + r.h, 0) + gap * (rows.length - 1);
      L = { ns, lh, cs, colW, tx, tw, rows, gap, tot };
      if (sc <= 0.7 || y + tot <= bottom) break;
      sc -= 0.05;
    }
    const cx = M + L.colW / 2;
    items.forEach((it, i) => {
      const R = L.rows[i], base = y + R.h - (R.h - R.ch) / 2, s = R.s, ty = y + (R.h - R.th) / 2;
      const neck = resident(i, cx, base, s);
      const [hx, hy] = nameTag(ctx, L.tx, ty, L.tw, R.th);
      twine(ctx, neck[0] + s * 0.06, neck[1] + s * 0.06, hx, hy);
      ellipse(ctx, hx, hy, 4, 4); ctx.fillStyle = LINE; ctx.fill();
      // the name, the count, and the rank small at the end of the count line
      const cy = ty + 34 + L.ns * 0.82 + (R.ls.length - 1) * L.lh + 12 + L.cs * 1.1;
      ctx.fillStyle = ESP; ctx.font = fr(L.ns, 600); R.ls.forEach((l, j) => ctx.fillText(l, L.tx + 54, ty + 34 + L.ns * 0.82 + j * L.lh, L.tw - 70));
      ctx.fillStyle = RUST; ctx.font = fr(L.cs, 600); ctx.fillText(count(it), L.tx + 54, cy);
      ctx.globalAlpha = 0.75; ctx.font = fr(26, 600); ctx.textAlign = "right"; ctx.fillText(`No. ${i + 1}`, L.tx + L.tw - 28, cy); ctx.textAlign = "left"; ctx.globalAlpha = 1;
      y += R.h + L.gap;
    });
    return y;
  }

  const sofar = st => st.year === "all" ? "so far" : "this year";
  function fandoms(ctx, st, o, k) {
    ctx.fillStyle = ESP; heading(ctx, "Where you lived", 330, k);
    ctx.font = fr(40, 400); ctx.fillText(`${plural(st.fandoms.length, "fandom")} ${sofar(st)}`, M, 420);
    rank(ctx, st.fandoms, 520, ESP, CARD, { n: 5, label: x => x.short, unit: "fic", size: 54 }, k);
    return C.sun;
  }
  function wfandoms(ctx, st, o, k) {
    ctx.fillStyle = ESP; heading(ctx, "Where you wrote", 330, k);
    ctx.font = fr(40, 400); ctx.fillText(`${plural(st.fandoms.length, "fandom")} ${sofar(st)}`, M, 420);
    rank(ctx, st.fandoms, 520, ESP, CARD, { n: 5, label: x => x.short, unit: "work", size: 54 }, k);
    return C.sun;
  }

  // ── the numbers: a café menu board with a cat asleep on top ──
  function menu(ctx, st, k, lead, big, unit, rows, foot) {
    const bx = 96, bw = W - 192, by = 700, bh = 920, cx = W / 2;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rr(ctx, bx, by, bw, bh, 24); ctx.fillStyle = "#b9814f"; ctx.fill(); ctx.restore();
    rr(ctx, bx, by, bw, bh, 24); ctx.strokeStyle = LINE; ctx.lineWidth = 4; ctx.stroke();
    rr(ctx, bx + 26, by + 26, bw - 52, bh - 52, 12); ctx.fillStyle = "#f8ecd8"; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = RUST; ctx.font = fr(30, 700); const hd = "HOUSE MENU"; let hx = cx - (ctx.measureText(hd).width + (hd.length - 1) * 6) / 2;
    for (const ch of hd) { ctx.fillText(ch, hx, by + 108); hx += ctx.measureText(ch).width + 6; }
    ctx.fillStyle = "#c98a5a"; [cx - 200, cx + 200].forEach((px, i) => paw(ctx, px, by + 96, 15, i ? 0.25 : -0.25));
    ctx.textAlign = "center";
    ctx.fillStyle = ESP; ctx.font = fr(46, 500); ctx.fillText(lead, cx, by + 190);
    ctx.fillStyle = RUST; const bs = sz(ctx, big, bw - 160, 230, 700, 90); ctx.fillText(big, cx, by + 200 + bs * 0.78);
    ctx.fillStyle = ESP; ctx.font = fr(50, 600); ctx.fillText(unit, cx, by + 200 + bs * 0.78 + 78, bw - 120);
    const ry0 = by + 200 + bs * 0.78 + 150;
    ctx.strokeStyle = "#c98a5a"; ctx.lineWidth = 3; ctx.beginPath(); for (let x = bx + 70; x < bx + bw - 70; x += 40) { ctx.moveTo(x, ry0 - 40); ctx.quadraticCurveTo(x + 10, ry0 - 48, x + 20, ry0 - 40); ctx.quadraticCurveTo(x + 30, ry0 - 32, x + 40, ry0 - 40); } ctx.stroke();
    const rh = Math.min(96, (by + bh - 60 - ry0) / rows.length);
    rows.forEach(([v, lb], i) => {
      const y = ry0 + 30 + i * rh;
      ctx.textAlign = "right"; ctx.fillStyle = RUST; sz(ctx, v, 360, 54, 700, 34); ctx.fillText(v, bx + bw - 70, y);
      const vw = ctx.measureText(v).width;
      ctx.textAlign = "left"; ctx.fillStyle = ESP; sz(ctx, lb, bw - 140 - vw - 40, 38, 500, 26); ctx.fillText(lb, bx + 70, y);
      if (i < rows.length - 1) { ctx.strokeStyle = "rgba(120,70,35,0.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + 70, y + rh * 0.42); ctx.lineTo(bx + bw - 70, y + rh * 0.42); ctx.stroke(); }
    });
    ctx.textAlign = "left";
    // the cat that has claimed the board
    ctx.fillStyle = "rgba(20,8,2,0.35)"; ellipse(ctx, cx + 20, by + 6, 230, 18); ctx.fill();
    loaf(ctx, cx + 20, by + 10, 420, COATS.ginger, { eyes: "shut", collar: COLLARS[3], bell: true });
    note(ctx, foot, CREAM, 1672);
    return C.ink;
  }
  function numbers(ctx, st, o, k) {
    return menu(ctx, st, k, K.lx("You opened"), K.fmt(st.works), st.works === 1 ? "fic" : "different fics",
      [[K.fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [K.fmt(st.visits), K.lx("visits in total")]],
      K.lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."));
  }
  function wwords(ctx, st, o, k) {
    const all = st.year === "all";
    return menu(ctx, st, k, "You wrote", K.fmt(st.words), all ? "words on AO3" : `words in ${st.year}`,
      [[K.fmt(st.works), all ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [K.fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [K.fmt(st.avgWords), "words per work"]],
      all ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`);
  }

  // ── the months: a cat tree. Each month has its own spot (platforms, a round bed on top, a hammock, two cubbies, a bridge, the base),
  //    named on a little plaque; its cat wears the month's count on its collar tag, and an empty month is an empty cushion saying 0 ──
  const SISAL = "#dcc08f", CARPET = "#c86e4f", SLING = "#f4e3c8";
  // a sisal-wrapped post
  function sisal(ctx, x, y0, y1, w) {
    ctx.save(); rr(ctx, x - w / 2, y0, w, y1 - y0, 8); ctx.fillStyle = SISAL; ctx.fill(); ctx.clip();
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, "rgba(255,250,235,0.35)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(70,40,10,0.32)");
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, y0, w, y1 - y0);
    ctx.strokeStyle = "rgba(125,85,40,0.55)"; ctx.lineWidth = 2.6; ctx.beginPath();
    for (let yy = y0 + 6; yy < y1 + 14; yy += 9) { ctx.moveTo(x - w / 2, yy); ctx.lineTo(x + w / 2, yy - 12); }
    ctx.stroke(); ctx.restore();
    rr(ctx, x - w / 2, y0, w, y1 - y0, 8); ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.stroke();
  }
  // a carpeted platform: the cats sit on the line y, the front face hangs th below it
  function slab(ctx, x0, x1, y, th, seed) {
    const r = K.rng("slab" + seed), dk = K.mix(CARPET, "#2a1408", 0.24), lt = K.mix(CARPET, "#ffffff", 0.2);
    ctx.fillStyle = "rgba(40,18,6,0.22)"; rr(ctx, x0 + 12, y + th - 4, x1 - x0 - 24, 16, 8); ctx.fill();
    rr(ctx, x0, y - 12, x1 - x0, th + 12, 14); ctx.fillStyle = CARPET; ctx.fill();
    ctx.fillStyle = lt; rr(ctx, x0 + 4, y - 10, x1 - x0 - 8, 11, 6); ctx.fill();
    ctx.strokeStyle = dk; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = x0 + 12; x < x1 - 12; x += 12) { const yy = y + 10 + r() * (th - 16); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 3, yy - 4, x + 6, yy); }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0 + 10, y + 2); ctx.lineTo(x1 - 10, y + 2); ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, x0, y - 12, x1 - x0, th + 12, 14); ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.stroke();
  }
  // a carpeted cubby: a box with an arched doorway (floor fy, half-width hw, height dh); its sleeper sits on the threshold
  function cubby(ctx, x0, x1, y0, y1, hx, fy, hw, dh, seed) {
    const r = K.rng("cubby" + seed), dk = K.mix(CARPET, "#2a1408", 0.24), ay = fy - dh + hw;
    const door = () => { ctx.beginPath(); ctx.moveTo(hx - hw, fy); ctx.lineTo(hx - hw, ay); ctx.arc(hx, ay, hw, Math.PI, 0); ctx.lineTo(hx + hw, fy); ctx.closePath(); };
    ctx.fillStyle = "rgba(40,18,6,0.22)"; rr(ctx, x0 + 10, y1 - 6, x1 - x0 - 20, 16, 8); ctx.fill();
    rr(ctx, x0, y0, x1 - x0, y1 - y0, 16); ctx.fillStyle = K.mix(CARPET, "#2a1408", 0.08); ctx.fill();
    ctx.strokeStyle = dk; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0, n = Math.round((x1 - x0) * (y1 - y0) / 900); i < n; i++) {
      const x = x0 + 10 + r() * (x1 - x0 - 26), y = y0 + 12 + r() * (y1 - y0 - 24);
      if (Math.abs(x + 3 - hx) < hw + 12 && y > fy - dh - 12 && y < fy + 10) continue;
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - 4, x + 6, y);
    }
    ctx.stroke();
    rr(ctx, x0, y0, x1 - x0, y1 - y0, 16); ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.stroke();
    const g = ctx.createLinearGradient(0, fy - dh, 0, fy); g.addColorStop(0, "#24130a"); g.addColorStop(1, "#4d2e1e");
    door(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); door(); ctx.clip(); door(); ctx.strokeStyle = K.mix(CARPET, "#2a1408", 0.42); ctx.lineWidth = 24; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
    door(); ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.stroke();
  }
  // a fabric hammock slung between the posts from xa to xb at height ya; back half, or the front lip that hides the sleeper's tummy
  function sling(ctx, xa, xb, ya, sag, front) {
    const cx = (xa + xb) / 2, low = ya + sag;
    ctx.beginPath(); ctx.moveTo(xa, ya);
    if (!front) { ctx.quadraticCurveTo(cx, 2 * low + 12 - ya, xb, ya); ctx.quadraticCurveTo(cx, 2 * (ya + sag * 0.3) - ya, xa, ya); }
    else { ctx.quadraticCurveTo(cx, 2 * (low + 6) - ya, xb, ya); ctx.quadraticCurveTo(cx, 2 * (low - 40) - ya, xa, ya); }
    ctx.closePath(); ctx.fillStyle = front ? SLING : K.mix(SLING, "#2a1408", 0.28); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.stroke();
    if (front) {
      ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.moveTo(xa + 22, ya + 8); ctx.quadraticCurveTo(cx, 2 * (low - 6) - ya, xb - 22, ya + 8); ctx.strokeStyle = K.mix(SLING, "#2a1408", 0.38); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
      [xa, xb].forEach(x => { ellipse(ctx, x, ya, 10, 10); ctx.strokeStyle = "#8d8a86"; ctx.lineWidth = 6; ctx.stroke(); ellipse(ctx, x, ya, 13, 13); ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.stroke(); });
    }
  }
  // a little name plaque, centred on x, y
  function plaque(ctx, x, y, str) {
    ctx.font = fr(25, 600); const w = ctx.measureText(str).width + 26, h = 33;
    rr(ctx, x - w / 2, y - h / 2, w, h, 9); ctx.fillStyle = CARD; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = ESP; ctx.textAlign = "center"; ctx.fillText(str, x, y + 9); ctx.textAlign = "left";
  }
  // the twelve spots in reading order: [kind, x, y, coat]; y is the seat line (slab, sit), the bed's bottom (bed),
  // the hammock's anchors (sling) or the doorway's centre (hole)
  const TL = 330, TR = 770, TW = 66, SAG = 92, DOOR = [96, 190];
  const TREE = [
    ["slab", TL, 800, "ginger"], ["bed", TR, 782, "calico"],
    ["slab", 198, 1080, "grey"], ["sling", 550, 920, "cream"], ["slab", 878, 1010, "tux"],
    ["hole", 198, 1356, "brown"], ["slab", 460, 1300, "calico"], ["slab", 640, 1300, "ginger"], ["hole", 885, 1426, "grey"],
    ["slab", 210, 1690, "cream"], ["sit", 550, 1690, "tux"], ["slab", 890, 1690, "brown"]
  ];
  function months(ctx, st, o, k) {
    const ms = st.months && st.months.length === 12 ? st.months : Array(12).fill(0), max = Math.max(0, ...ms), b = max > 0 ? ms.indexOf(max) : -1, all = st.year === "all";
    ctx.fillStyle = ESP; heading(ctx, all ? "Month by month" : "Your reading year", 330, k, true);
    const sub = b < 0 ? K.lx("No visit dates to sort by month.") : `${all ? "Across the years, " : ""}${K.MONTHS_LONG[b]} was your biggest month, with ${plural(ms[b], "fic")}.`;
    let fl = fitLines(ctx, sub, W - 2 * M, 1, 40, 400, 34);
    if (wraps(ctx, sub, W - 2 * M).n > 1) fl = fitLines(ctx, sub, W - 2 * M, 2, 40, 400, 30);
    fl.ls.forEach((l, i) => ctx.fillText(l, M, 404 + i * Math.round(fl.s * 1.2)));
    note(ctx, String(st.year) === "2026" ? K.lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : K.lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), ESP, 404 + (fl.ls.length - 1) * Math.round(fl.s * 1.2) + 50);

    // the tree: posts, the hammock's back, cubbies, platforms, a toy on a string
    sisal(ctx, TL, 830, 1690, TW); sisal(ctx, TR, 800, 1690, TW);
    sling(ctx, TL + TW / 2, TR - TW / 2, 920, SAG, false);
    cubby(ctx, 78, 318, 1120, 1408, 198, 1356, DOOR[0], DOOR[1], 1);
    cubby(ctx, 765, 1005, 1192, 1478, 885, 1426, DOOR[0], DOOR[1], 2);
    slab(ctx, 180, 480, 800, 44, 1); slab(ctx, 690, 850, 782, 30, 2); slab(ctx, 740, 990, 1010, 44, 3); slab(ctx, 85, 310, 1080, 44, 4);
    slab(ctx, 755, 1015, 1170, 26, 5); slab(ctx, TL + TW / 2 - 8, TR - TW / 2 + 8, 1300, 44, 6); slab(ctx, 100, 980, 1690, 58, 7);
    ctx.strokeStyle = "#c0533a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(966, 1054); ctx.lineTo(966, 1100); ctx.stroke(); yarn(ctx, 966, 1117, 17, YARNS[2]);

    const marks = [], sizeOf = n => 118 + 52 * Math.sqrt(n / Math.max(1, max));
    TREE.forEach(([kind, x, y, coat], i) => {
      const n = ms[i] || 0, busy = i === b, c = COATS[coat], col = YARNS[i % 5], eyes = busy ? "happy" : ["open", "shut", "open", "happy"][i % 4], look = x < 540 ? 0.7 : -0.7;
      if (kind === "hole") {
        const s = sizeOf(n);
        if (n > 0) loaf(ctx, x, y - 3, s, c, { eyes, look, collar: COLLARS[i % 5] }); else cushion(ctx, x, y - 2, 156, 46, col);
        marks.push(n > 0 ? [x, y - 3, s, 0.36, 0.89] : [x, y - 50, 0, 0, 0]); plaque(ctx, x, y + 27, K.MONTHS[i]);
      } else if (kind === "bed") {
        const bd = bed(ctx, x, y, 240, "#e2ad48"), s = Math.min(160, sizeOf(n));
        bd.back(); if (n > 0) loaf(ctx, x, bd.seat, s, c, { eyes, look, collar: COLLARS[i % 5] }); else cushion(ctx, x, bd.seat + 6, 150, 40, col); bd.front();
        marks.push(n > 0 ? [x, bd.seat, s, 0.36, 0.89] : [x, bd.seat - 28, 0, 0, 0]); plaque(ctx, x, y + 18, K.MONTHS[i]);
      } else if (kind === "sling") {
        const low = y + SAG, s = sizeOf(n);
        if (n > 0) loaf(ctx, x, low - 8, s, c, { eyes: busy ? "happy" : "shut", look, collar: COLLARS[i % 5] }); else cushion(ctx, x, low - 22, 150, 46, col);
        sling(ctx, TL + TW / 2, TR - TW / 2, y, SAG, true);
        ctx.strokeStyle = LINE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 30, low + 4); ctx.lineTo(x - 30, low + 18); ctx.moveTo(x + 30, low + 4); ctx.lineTo(x + 30, low + 18); ctx.stroke();
        marks.push(n > 0 ? [x, low - 8, s, 0.36, 0.89] : [x, low - 70, 0, 0, 0]); plaque(ctx, x, low + 32, K.MONTHS[i]);
      } else {
        const s = sizeOf(n) * (kind === "sit" ? 0.95 : 1);
        if (n > 0) (kind === "sit" ? sit : loaf)(ctx, x, y, s, c, { eyes, look, collar: COLLARS[i % 5], flip: i === 7 });
        else cushion(ctx, x, y + 2, 160, 50, col);
        marks.push(n > 0 ? [x, y, s, kind === "sit" ? 0.5 : 0.36, kind === "sit" ? 1.07 : 0.89] : [x, y - 48, 0, 0, 0]); plaque(ctx, x, y + (y > 1600 ? 30 : 26), K.MONTHS[i]);
      }
    });
    // collar tags and the crown go on last, over everything
    marks.forEach(([x, base, s, neck, top], i) => {
      const n = ms[i] || 0;
      if (!s) { tag(ctx, x, base - 44, "0", 40, false); return; }
      if (i === b) crown(ctx, x, base - top * s, s * 0.3);
      tag(ctx, x, base - neck * s - 2, K.fmt(n), 40, i === b);
    });
    return C.mint;
  }

  // ── the ratings: five food bowls, filled as high as their counts ──
  function ratings(ctx, st, o, k) {
    const writer = st.kind === "writer", base = writer ? st.matched : st.works, unit = writer ? "work" : "fic";
    ctx.fillStyle = CREAM; heading(ctx, st.year === "all" ? "How spicy did it get?" : "How spicy was your year?", 330, k);
    const max = Math.max(1, ...st.ratings.map(r => r.n)), pos = [[212, 820], [540, 820], [868, 820], [376, 1232], [704, 1232]];
    st.ratings.forEach((r, i) => {
      const [x, y] = pos[i] || pos[4], pct = base ? Math.round(r.n / base * 100) : 0;
      bowl(ctx, x, y, 250, RBOWL[r.name] || "#b2afc0", r.n / max, RCODE[r.name] || "");
      ctx.fillStyle = CREAM; ctx.textAlign = "center"; sz(ctx, K.RSHORT[r.name] || r.name, 300, 42, 600, 28); ctx.fillText(K.RSHORT[r.name] || r.name, x, y + 64);
      ctx.font = fr(34, 500); ctx.fillText(`${plural(r.n, unit)} · ${pct}%`, x, y + 110, 310); ctx.textAlign = "left";
    });
    sit(ctx, 936, 1228, 160, COATS.calico, { look: -1, collar: COLLARS[0], bell: true });
    const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, base) * 100)}%`).join("  ·  ");
    if (cats) { ctx.fillStyle = CREAM; ctx.font = fr(36, 500); ctx.fillText("Categories", M, 1490); ctx.font = fr(44, 600); K.text(ctx, cats, M, 1552, W - 2 * M, 56, 2); }
    return C.ink;
  }

  // ── the tags: a basket's worth of yarn, each ball as big as how often the tag came up ──
  function tags(ctx, st, o, k) {
    const writer = st.kind === "writer";
    ctx.fillStyle = ESP; heading(ctx, "Your tags, wrangled", 330, k, true);
    ctx.font = fr(40, 400); ctx.fillText(writer ? "The additional tags you used most" : "The additional tags you read most", M, 420, W - 2 * M);
    const list = st.tags.slice(0, 14), max = Math.max(1, list[0] ? list[0].n : 1), maxW = W - 2 * M, top = 500, bottom = 1450;
    let f = list.length <= 4 ? 1.55 : list.length <= 8 ? 1.35 : 1.2, rows;
    for (;;) {
      const items = list.map((t, i) => {
        const s0 = Math.round((34 + 40 * Math.sqrt(t.n / max)) * f), r = Math.round(s0 * 0.46), lim = maxW - 2 * r - 18, wt = i < 3 ? 700 : 600;
        let s = s0, ls = [t.name]; ctx.font = fr(s, wt);
        while (ctx.measureText(t.name).width > lim && s > Math.max(24, s0 * 0.62)) { s -= 2; ctx.font = fr(s, wt); }
        if (ctx.measureText(t.name).width > lim) { const fl = fitLines(ctx, t.name, lim, 2, Math.round(s0 * 0.85), wt, Math.max(26, Math.round(s0 * 0.45))); s = fl.s; ls = fl.ls; ctx.font = fr(s, wt); }
        const lw = Math.max(...ls.map(l => ctx.measureText(l).width));
        return { i, s, s0, r, wt, ls, w: 2 * r + 18 + lw, h: Math.max(s0 * 1.62, ls.length * s * 1.12 + s * 0.7) };
      });
      rows = []; let cur = [], cw = 0;
      items.forEach(d => { if (cur.length && cw + 34 + d.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? 34 : 0) + d.w; cur.push(d); });
      if (cur.length) rows.push(cur);
      const hgt = rows.reduce((a, row) => a + Math.max(...row.map(d => d.h)), 0);
      if (top + hgt <= bottom || f <= 0.62) break;
      f -= 0.04;
    }
    let y = top;
    rows.forEach(row => {
      const rh = Math.max(...row.map(d => d.h)), mid = y + rh / 2; let x = M;
      row.forEach(d => {
        yarn(ctx, x + d.r, mid, d.r, YARNS[d.i % 5]);
        const lh = d.s * 1.12, y0 = mid + d.s * 0.35 - (d.ls.length - 1) * lh / 2;
        ctx.fillStyle = d.i < 3 ? BRICK : ESP; ctx.font = fr(d.s, d.wt); d.ls.forEach((l, j) => ctx.fillText(l, x + 2 * d.r + 16, y0 + j * lh));
        x += d.w + 34;
      });
      y += rh;
    });
    // the one doing the wrangling
    yarn(ctx, 300, FLOOR - 58, 58, YARNS[0], () => { ctx.bezierCurveTo(420, FLOOR + 10, 520, FLOOR - 40, 640, FLOOR - 8); });
    loaf(ctx, 800, FLOOR - 4, 300, COATS.tux, { eyes: "open", look: -1, collar: COLLARS[2], bell: true });
    return C.lilac;
  }

  // ── the reader type: the cat of the year, on its adoption card ──
  const TYPECOAT = { angst: "tux", fluff: "cream", slowburn: "grey", hc: "calico", au: "ginger", enemies: "tux", smut: "brown", fix: "calico", long: "ginger", oneshot: "cream", wip: "grey", multi: "calico", loyal: "ginger", explorer: "brown",
    longfic: "ginger", loved: "calico", talk: "grey", steady: "brown" };
  function type(ctx, st, o, k) {
    const t = st.type, writer = st.kind === "writer", name = t.name.replace(/^The /, ""), cx = W / 2, x = M, w = W - 2 * M;
    ctx.fillStyle = ESP; ctx.textAlign = "center"; ctx.font = fr(46, 600); ctx.fillText(writer ? "Your writer type" : "Your reader type", cx, 300);
    const { s: ns, ls } = fitLines(ctx, name, w - 110, 3, 104, 700, 56), nlh = Math.round(ns * 1.06);
    ctx.font = fr(38, 400); const tl = K.lines(ctx, t.line, w - 110, 4);
    ctx.font = fr(38, 500); const traits = t.traits.length ? K.lines(ctx, t.traits.join(", "), w - 110, 2) : [];
    const adopt = o.user ? `Adopted by ${o.user}` : "";
    const h = 96 + 54 + ls.length * nlh + 46 + 36 + tl.length * 50 + (traits.length ? 40 + 36 + traits.length * 50 : 0) + (adopt ? 76 : 0) + 40;
    const y = Math.max(740, Math.min(940, 1690 - h));
    card(ctx, x, y, w, h, CARD, 30, false);
    // a paw-print stamp in the corner, the café's seal of approval
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = RUST; paw(ctx, x + w - 84, y + 84, 42, 0.35); ctx.restore();
    // the cat, sitting proud on top of its card
    sit(ctx, cx + 10, y + 14, Math.min(400, (y - 336) / 1.3), COATS[TYPECOAT[t.id] || "ginger"], { eyes: "happy", collar: COLLARS[0], bell: true });
    let yy = y + 82;
    const label = str => { ctx.fillStyle = RUST; ctx.font = fr(26, 700); let lx = cx - (ctx.measureText(str).width + (str.length - 1) * 5) / 2; ctx.textAlign = "left"; for (const ch of str) { ctx.fillText(ch, lx, yy); lx += ctx.measureText(ch).width + 5; } ctx.textAlign = "center"; };
    label(st.year === "all" ? "CAT OF ALL TIME" : `CAT OF THE YEAR ${st.year}`);
    yy += 66; ctx.fillStyle = ESP; ctx.font = fr(44, 500); ctx.fillText("The", cx, yy);
    ctx.font = fr(ns, 700); ls.forEach((l, i) => ctx.fillText(l, cx, yy + 16 + ns * 0.8 + i * nlh)); yy += 16 + ns * 0.8 + (ls.length - 1) * nlh + 70;
    label("TEMPERAMENT"); yy += 50; ctx.fillStyle = ESP; ctx.font = fr(38, 400); tl.forEach((l, i) => ctx.fillText(l, cx, yy + i * 50)); yy += (tl.length - 1) * 50 + 70;
    if (traits.length) { label("GETS ALONG WITH"); yy += 50; ctx.fillStyle = ESP; ctx.font = fr(38, 500); traits.forEach((l, i) => ctx.fillText(l, cx, yy + i * 50)); yy += (traits.length - 1) * 50 + 70; }
    if (adopt) { ctx.fillStyle = RUST; sz(ctx, adopt, w - 120, 36, 600, 22); ctx.fillText(adopt, cx, yy + 6); }
    ctx.textAlign = "left";
    return C.coral;
  }

  // ── a fic on a card, with a cat sitting on it ──
  function ficCard(ctx, y, title, subs, catX, coat) {
    const x = M, w = W - 2 * M; ctx.font = fr(54, 600); const tl = K.lines(ctx, title, w - 100, 3);
    const subsOk = subs.filter(s => s && s[0]), h = 74 + tl.length * 64 + subsOk.length * 50 + 40;
    card(ctx, x, y, w, h, CARD, 28, false);
    sit(ctx, catX, y + 12, 300, coat, { eyes: "shut", collar: COLLARS[4], bell: true });
    ctx.fillStyle = ESP; ctx.font = fr(54, 600); tl.forEach((l, i) => ctx.fillText(l, x + 50, y + 100 + i * 64));
    let yy = y + 100 + (tl.length - 1) * 64 + 60;
    subsOk.forEach(([str, col, f]) => { ctx.fillStyle = col || ESP; ctx.font = f || fr(36, 400); K.text(ctx, str, x + 50, yy, w - 100, 46, 1); yy += 50; });
    return y + h;
  }
  function narrowHead(ctx, str, col) { ctx.fillStyle = col; const { s, ls } = fitLines(ctx, str, 560, 3, 86, 700, 54); ls.forEach((l, i) => ctx.fillText(l, M, 330 + i * Math.round(s * 1.08))); }
  function reread(ctx, st, o, k) {
    const w = st.reread;
    narrowHead(ctx, "The one you couldn't put down", CREAM);
    const yb = ficCard(ctx, 790, w.t, [["by " + w.a.join(", ")], [(w.f || []).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", "), RUST, fr(36, 600)], [`${K.fmt(w.w)} words`, ESP, fr(32, 400)]], 830, COATS.ginger);
    ctx.fillStyle = CREAM; const str = `${K.fmt(w.v)}×`, s = sz(ctx, str, W - 2 * M, 260, 700, 80), by = Math.min(1540, yb + 80 + s * 0.74);
    ctx.fillText(str, M, by);
    ctx.font = fr(46, 600); ctx.fillText(w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", M, by + 80, W - 2 * M - 300);
    nap(ctx, COATS.tux, "#e2ad48", "#7fa46f");
    return C.violet;
  }
  function longhaul(ctx, st, o, k) {
    const w = st.longest;
    ctx.fillStyle = ESP; heading(ctx, "The long haul", 330, k, true);
    ctx.font = fr(40, 400); ctx.fillText(st.year === "all" ? "Your longest fic" : "Your longest fic this year", M, 420);
    longcat(ctx, 230, 830, 680, 250, COATS.ginger);
    ctx.fillStyle = ESP; const s = sz(ctx, K.fmt(w.w), W - 2 * M, 190, 700, 90); ctx.fillText(K.fmt(w.w), M - 4, 720 + s * 0.74);
    let y = 720 + s * 0.74 + 66; ctx.font = fr(46, 600); ctx.fillText("words", M, y);
    ctx.font = fr(50, 600); y = K.text(ctx, w.t, M, y + 80, W - 2 * M, 60, 2);
    ctx.font = fr(36, 400); K.text(ctx, "by " + w.a.join(", "), M, y + 4, W - 2 * M, 44, 1);
    const py = Math.max(y + 60, 1260), ph = 1690 - py;
    card(ctx, M, py, W - 2 * M, ph, CARD, 28, true);
    yarn(ctx, W - M - 120, py + ph / 2 - 10, 70, YARNS[1], () => { ctx.bezierCurveTo(W - M - 120, py + ph - 20, W - M - 260, py + ph - 70, W - M - 330, py + ph - 40); });
    ctx.fillStyle = ESP; const ps = Math.min(120, ph * 0.36); ctx.font = fr(ps, 700); ctx.fillText(`${Math.round(st.wipShare * 100)}%`, M + 50, py + 40 + ps * 0.8);
    ctx.font = fr(40, 600); const ly = K.text(ctx, "of your fics were still works in progress. Brave.", M + 50, py + 40 + ps * 0.8 + 58, W - 2 * M - 330, 50, 2);
    ctx.font = fr(32, 400); K.text(ctx, `${plural(st.oneshots, "oneshot")} · average fic ${K.fmt(st.avgWords)} words`, M + 50, ly + 14, W - 2 * M - 100, 40, 2);
    return C.sun;
  }

  // ── the summary: the whole year on one card, a cat asleep on top of it ──
  function summary(ctx, st, o, k) {
    const writer = st.kind === "writer", x = M, w = W - 2 * M, y = 430, h = 1000;
    const hd = writer ? (st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`) : (st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`);
    ctx.fillStyle = ESP; sz(ctx, hd, 540, 46, 500, 30); ctx.fillText(hd, M, 320);
    card(ctx, x, y, w, h, CARD, 28, false);
    curl(ctx, 852, y + 16, 280, COATS.grey);
    let yy = y + 96; const L = x + 46, R = x + w - 46, kw = 290, lim = y + h - 250;
    const row = (key, v, col) => {
      if (!v || yy > lim) return; ctx.fillStyle = ESP; ctx.font = fr(30, 700); ctx.fillText(key, L, yy);
      ctx.fillStyle = col || BRICK; ctx.font = fr(34, 400); const ny = K.text(ctx, v, L + kw, yy, R - L - kw, 44, Math.min(3, 1 + Math.floor((lim - yy) / 44))); yy = Math.max(ny, yy + 44) + 24;
    };
    const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
    row("Rating:", topR && topR.n ? topR.name : "", ESP);
    row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
    row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
    row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
    row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
    ctx.fillStyle = ESP; ctx.fillRect(L, y + h - 214, R - L, 4);
    const nm = `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`; sz(ctx, nm, R - L, 66, 700, 34); ctx.fillText(nm, L, y + h - 120, R - L);
    ctx.font = fr(36, 500); ctx.fillText((writer ? "Writer type: " : "Reader type: ") + st.type.name.replace(/^The /, ""), L, y + h - 58, R - L);
    const stats = writer ? [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", K.fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", K.fmt(st.kudos)]]
      : [["Works", K.fmt(st.works)], ["Words", K.fmt(st.words)], [K.lx("Visits"), K.fmt(st.visits)], ["Fandoms", K.fmt(st.fandoms.length)]];
    const gw = w / 4, gy = y + h + 80;
    stats.forEach(([a, v], i) => {
      const gx = x + i * gw + gw / 2; ctx.textAlign = "center";
      ctx.fillStyle = BRICK; paw(ctx, gx, gy - 6, 16, 0);
      ctx.fillStyle = ESP; ctx.font = fr(28, 600); ctx.fillText(a, gx, gy + 50, gw - 16);
      sz(ctx, v, gw - 24, 58, 700, 28); ctx.fillText(v, gx, gy + 116); ctx.textAlign = "left";
    });
    return C.lilac;
  }

  // ── writer cards ──
  function wreach(ctx, st, o, k) {
    ctx.fillStyle = ESP; heading(ctx, "Your readers showed up", 330, k);
    const four = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
    const extra = st.subs || st.userSubs, gx = 36, cw = (W - 2 * M - gx) / 2, ch = 232, rowsY = extra ? [626, 1050] : [700, 1150], coats = ["ginger", "tux", "calico", "grey"];
    four.forEach(([n, lb], i) => {
      const x = M + (i % 2) * (cw + gx), y = rowsY[i >> 1], cx = x + cw / 2;
      card(ctx, x, y, cw, ch, CARD, 26, false);
      peek(ctx, cx, y + 6, 240, COATS[coats[i]], { eyes: i === 1 ? "happy" : "open", look: i % 2 ? -0.6 : 0.6 });
      ctx.textAlign = "center"; ctx.fillStyle = ESP; sz(ctx, K.fmt(n), cw - 70, 104, 700, 48); ctx.fillText(K.fmt(n), cx, y + 148);
      ctx.fillStyle = RUST; sz(ctx, lb, cw - 60, 40, 600, 26); ctx.fillText(lb, cx, y + 200); ctx.textAlign = "left";
    });
    if (extra) {
      const y = 1426, h = 164, x = M + 40;
      card(ctx, M, y, W - 2 * M, h, CARD, 26, false);
      curl(ctx, W - M - 150, y + 14, 186, COATS.cream);
      if (st.subs) {
        ctx.fillStyle = ESP; const ss = sz(ctx, K.fmt(st.subs), 360, 80, 700, 44), sy = st.userSubs ? y + 88 : y + 108; ctx.fillText(K.fmt(st.subs), x, sy);
        const nw = ctx.measureText(K.fmt(st.subs)).width; ctx.fillStyle = RUST; ctx.font = fr(40, 600); ctx.fillText(st.subs === 1 ? "subscription" : "subscriptions", x + nw + 18, sy, W - 2 * M - nw - 330); void ss;
      }
      if (st.userSubs) { ctx.fillStyle = ESP; ctx.font = fr(st.subs ? 34 : 44, 500); ctx.fillText(`${st.subs ? "And " : ""}${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, x, st.subs ? y + 134 : y + 98, W - 2 * M - 330); }
    }
    note(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, ESP);
    return C.sun;
  }
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => typeof FW !== "undefined" ? FW.shortFandom(f) : f).join(", ");
  function wtop(ctx, st, o, k) {
    const w = st.topHits;
    narrowHead(ctx, "Your most-read work", CREAM);
    const yb = ficCard(ctx, 700, w.t, [[fandomLine(w), RUST, fr(36, 600)]], 830, COATS.calico);
    ctx.fillStyle = CREAM; const s = sz(ctx, K.fmt(w.h), W - 2 * M, 200, 700, 90), y = yb + 60 + s * 0.74; ctx.fillText(K.fmt(w.h), M - 4, y);
    ctx.font = fr(52, 600); ctx.fillText(w.h === 1 ? "hit" : "hits", M, y + 72);
    ctx.font = fr(40, 500); K.text(ctx, `${K.fmt(w.k)} kudos · ${plural(w.cm, "comment thread")} · ${plural(w.b, "bookmark")}`, M, y + 160, W - 2 * M, 50, 2);
    nap(ctx, COATS.cream, "#7fa46f");
    note(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, CREAM, 1630, W - 2 * M - 330);
    return C.violet;
  }
  function wloved(ctx, st, o, k) {
    const w = st.loved, r = Math.round(w.k / w.h * 1000) / 10;
    narrowHead(ctx, "The one they loved most", ESP);
    const yb = ficCard(ctx, 700, w.t, [[fandomLine(w), RUST, fr(36, 600)]], 830, COATS.tux);
    ctx.fillStyle = ESP; const s = sz(ctx, String(r), W - 2 * M, 200, 700, 90), y = yb + 60 + s * 0.74; ctx.fillText(String(r), M - 4, y);
    ctx.font = fr(52, 600); ctx.fillText("kudos per 100 hits", M, y + 72);
    ctx.font = fr(40, 400); K.text(ctx, `Across all the works on these cards, it was ${st.kph}.`, M, y + 160, W - 2 * M, 50, 2);
    nap(ctx, COATS.grey, "#e2ad48", "#d0674a");
    note(ctx, "Works with fewer than 100 hits are left out.", ESP, 1644, W - 2 * M - 430);
    return C.coral;
  }

  F.addStyle("cats", {
    label: "Cat Café",
    files: [["Fredoka", "Fredoka-Variable.ttf", { weight: "300 700" }]],
    c: { ink: "#3a2419", violet: "#9e4a2f", paper: "#f3e6d3", sun: "#e8b878", coral: "#eda888", mint: "#b7c9a0", lilac: "#dcc2a2", hot: "#9c3f22" },
    font(size, weight, role) {
      if (role === "serif") return fr(size * 0.92, 400);
      if (weight >= 800) return fr(size * 0.94, 700);
      if (weight >= 600) return fr(size * 0.96, 600);
      return fr(size, 400);
    },
    frame(ctx, k) {
      const d = dark(k.bg);
      ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = d ? 0.38 : 0.5; ctx.fillStyle = ctx.createPattern(plaster(), "repeat"); ctx.fillRect(0, 0, W, FLOOR); ctx.restore();
      const g = ctx.createRadialGradient(W / 2, -200, 100, W / 2, 400, 1300); g.addColorStop(0, d ? "rgba(255,214,160,0.16)" : "rgba(255,250,238,0.3)"); g.addColorStop(1, "rgba(255,240,220,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, FLOOR);
      floor(ctx, k); progress(ctx, k); headline(ctx, k); mat(ctx, k);
    },
    heading,
    rank,
    panel(ctx, x, y, w, h, fill, r, shadow) { card(ctx, x, y, w, h, fill, r, shadow); },
    mark(ctx, x, y, s) { ctx.fillStyle = ESP; paw(ctx, x + s, y + s, s * 0.9, 0); },
    cards: { cover, fandoms, wfandoms, numbers, wwords, months, ratings, tags, type, reread, longhaul, summary, wsummary: summary, wreach, wtop, wloved }
  });
  F.STYLES.cats.cards.wcover = cover;
})();
