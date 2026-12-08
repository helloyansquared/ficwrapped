/* FicWrapped card renderer: draws each Wrapped card on a 1080×1920 canvas, plus the printable poster (reader and Writer's Edition). */
(function (root) {
  "use strict";
  const W = 1080, H = 1920, M = 96;
  const C = { ink: "#1d1b36", paper: "#fffefa", violet: "#7b5cff", sun: "#ffd23f", coral: "#ff6b57", mint: "#3ddc97", lilac: "#e9e4ff", hot: "#ff6b57",
    G: "#3ddc97", T: "#ffd23f", Mt: "#ff9f43", E: "#ff4d5e", NR: "#b8b3cc" };
  // Card colours. "original" is free; the others come with the Supporter Pack. Every palette gives each slot the same job:
  // ink and violet are dark (cards on them get light text), paper, sun, coral, mint and lilac are light (ink text on them),
  // hot is the coral used as text on lilac (tags card). The AO3 rating colours (G, T, Mt, E, NR) never change.
  // Contrast for every Pack colour is checked in test/core.test.js (light text on ink / violet, ink on the light slots, tag colours on lilac).
  // pattern (some Pack colours): tex = shapes scattered faintly over the whole card, in a tint of the card colour kept light enough
  // that its text stays readable; edge = bolder shapes in the side margins only (x < 80 and x > 1000), where card content never goes.
  const BASE = Object.assign({}, C);
  const THEMES = {
    original:  { label: "Original",  free: true, c: {} },
    starlit:   { label: "Starlit",   c: { ink: "#0e1430", violet: "#1f2c63", paper: "#fbf6e8", sun: "#f4d06f", coral: "#f3b5a3", mint: "#a9dacd", lilac: "#e4e5f5", hot: "#a9452d" },
      pattern: { tex: [["sparkle", 30], ["dot", 7], ["dot", 5]], step: 150, k: 0.12, edge: [["sparkle", 48], ["dot", 9], ["sparkle", 30], ["star", 20]], dark: ["sun", "paper"], light: ["violet", "hot"] } },
    firstsnow: { label: "First Snow", c: { ink: "#10243a", violet: "#2a5782", paper: "#fcfdff", sun: "#f1e3b8", coral: "#f4c1c8", mint: "#cbe7ee", lilac: "#e3eaf6", hot: "#a3304a" },
      pattern: { tex: [["snow", 36], ["dot", 8]], step: 160, k: 0.12, edge: [["snow", 46], ["dot", 10], ["snow", 30], ["dot", 7]], dark: ["paper", "mint"], light: ["violet", "hot"] } },
    lovestruck: { label: "Lovestruck", c: { ink: "#35101f", violet: "#a3204f", paper: "#fff7f8", sun: "#ffd9b2", coral: "#ffb7c7", mint: "#c9ecdc", lilac: "#fde3ee", hot: "#c2185b" },
      pattern: { tex: [["heart", 28], ["dot", 6]], step: 150, k: 0.12, edge: [["heart", 46], ["dot", 9], ["heart", 30], ["heart", 20]], dark: ["coral", "paper"], light: ["hot", "violet"] } },
    holly: { label: "Holly", c: { ink: "#0b2617", violet: "#126b3f", paper: "#fffdf6", sun: "#fff0c4", coral: "#ffa3a3", mint: "#c8efd6", lilac: "#fff1f1", hot: "#c0182f" },
      pattern: { tex: [["holly", 34], ["dot", 6]], step: 160, k: 0.12, edge: [["holly", 50], ["dot", 9], ["holly", 32], ["dot", 7]], dark: ["coral", "paper"], light: ["violet", "hot"] } },
    giftwrap: { label: "Gift Wrap", c: { ink: "#240a10", violet: "#7a1c2b", paper: "#fffaf5", sun: "#f5d27a", coral: "#f6c3b4", mint: "#d4e6cf", lilac: "#fbf0e6", hot: "#8f1f2e" },
      pattern: { tex: [["gift", 30], ["star", 16], ["dot", 6]], step: 150, k: 0.12, edge: [["gift", 46], ["star", 24], ["gift", 30], ["dot", 9]], dark: ["sun", "paper"], light: ["violet", "hot"] } },
    bows: { label: "Bows", c: { ink: "#1f1318", violet: "#3b2330", paper: "#fffafb", sun: "#ffe1ea", coral: "#f6b2c6", mint: "#fbe9df", lilac: "#fdeef3", hot: "#b02a5f" },
      pattern: { tex: [["bow", 32], ["dot", 6]], step: 150, k: 0.12, edge: [["bow", 48], ["dot", 9], ["bow", 30], ["dot", 7]], dark: ["coral", "sun"], light: ["violet", "hot"] } },
    snowman: { label: "Snowman", c: { ink: "#182042", violet: "#4a55b5", paper: "#fbfcff", sun: "#ffd9b0", coral: "#ffb08f", mint: "#d3ecf6", lilac: "#e8ebff", hot: "#c2410c" },
      pattern: { tex: [["snowman", 34], ["snow", 22], ["dot", 6]], step: 160, k: 0.12, edge: [["snowman", 50], ["snow", 30], ["dot", 9], ["snowman", 32]], dark: ["paper", "mint"], light: ["violet", "hot"] } },
    peppermint: { label: "Peppermint", c: { ink: "#2a0b12", violet: "#b3132f", paper: "#fffcfa", sun: "#d4f1e3", coral: "#ffc2c8", mint: "#a9e5cc", lilac: "#fdecee", hot: "#c4122f" },
      pattern: { tex: [["swirl", 30], ["candy", 30], ["dot", 6]], step: 150, k: 0.12, edge: [["swirl", 46], ["candy", 46], ["dot", 9], ["swirl", 30]], dark: ["paper", "mint"], light: ["violet", "hot"] } },
    gingerbread: { label: "Gingerbread", c: { ink: "#2b1a10", violet: "#6e3b1f", paper: "#fff8ee", sun: "#f7d38a", coral: "#f0ae8e", mint: "#d3e7cb", lilac: "#f6e7d8", hot: "#a03c22" },
      pattern: { tex: [["ginger", 34], ["star", 18], ["dot", 7]], step: 160, k: 0.12, edge: [["ginger", 52], ["heart", 26], ["star", 24], ["dot", 9]], dark: ["sun", "paper"], light: ["violet", "hot"] } },
    cosmic: { label: "Cosmic", c: { ink: "#140b2b", violet: "#43207a", paper: "#fbf9ff", sun: "#ffe27a", coral: "#ffaab9", mint: "#aef0e0", lilac: "#ece5ff", hot: "#a8327f" },
      pattern: { tex: [["planet", 34], ["sparkle", 16], ["dot", 6]], step: 160, k: 0.12, edge: [["planet", 52], ["moon", 34], ["sparkle", 26], ["dot", 9]], dark: ["sun", "mint"], light: ["violet", "hot"] } },
    blossom: { label: "Blossom", c: { ink: "#14302e", violet: "#1f6e68", paper: "#fffafb", sun: "#ffe7b8", coral: "#ffc0cf", mint: "#cdeee6", lilac: "#fde8ef", hot: "#c03c6e" },
      pattern: { tex: [["blossom", 30], ["petal", 20], ["dot", 6]], step: 150, k: 0.12, edge: [["blossom", 46], ["petal", 28], ["blossom", 30], ["petal", 20]], dark: ["coral", "paper"], light: ["hot", "violet"] } },
    butterfly: { label: "Butterfly", c: { ink: "#141c3d", violet: "#2557c9", paper: "#fbfcff", sun: "#ffe066", coral: "#ffb8e0", mint: "#a8e6cf", lilac: "#e6e8ff", hot: "#a62f86" },
      pattern: { tex: [["butterfly", 32], ["dot", 7], ["dot", 5]], step: 160, k: 0.12, edge: [["butterfly", 50], ["dot", 9], ["butterfly", 32], ["dot", 7]], dark: ["sun", "coral"], light: ["violet", "hot"] } },
    daisy: { label: "Daisy", c: { ink: "#2b1d3a", violet: "#b4532a", paper: "#fffbf2", sun: "#ffe066", coral: "#a9d6f5", mint: "#b5e3a1", lilac: "#efe6ff", hot: "#7a3fb0" },
      pattern: { tex: [["daisy", 30], ["dot", 6]], step: 150, k: 0.12, edge: [["daisy", 48], ["dot", 9], ["daisy", 30], ["daisy", 20]], dark: ["paper", "sun"], light: ["violet", "hot"] } },
    confetti: { label: "Confetti", c: { ink: "#1d1030", violet: "#a3178a", paper: "#fffdf8", sun: "#ffd94a", coral: "#ffb37a", mint: "#8fe3e8", lilac: "#f3e8ff", hot: "#0e6b74" },
      pattern: { tex: [["confetti", 24], ["squiggle", 28], ["dot", 7]], step: 140, k: 0.12, edge: [["confetti", 40], ["squiggle", 44], ["dot", 10], ["confetti", 28]], dark: ["sun", "mint"], light: ["violet", "hot"] } },
    midnight:  { label: "Midnight",  c:{ ink: "#0f1630", paper: "#f8f4ea", violet: "#2b3d7a", sun: "#f4c74f", coral: "#f2917f", mint: "#8fd8c4", lilac: "#e2e6f5", hot: "#c0553f" } },
    sorbet:    { label: "Sorbet",    c: { ink: "#35213f", paper: "#fffaf5", violet: "#7d4aa3", sun: "#ffe08c", coral: "#ffa99c", mint: "#b4ebd0", lilac: "#f2e7ff", hot: "#c4475e" } },
    forest:    { label: "Forest",    c: { ink: "#17291f", paper: "#fbf7ec", violet: "#2f5f45", sun: "#efc865", coral: "#e7a07a", mint: "#b4d9a3", lilac: "#e8efdd", hot: "#b0552e" } },
    rose:      { label: "Rose",      c: { ink: "#2f1121", paper: "#fff6f4", violet: "#8e2c57", sun: "#f8d391", coral: "#f2a0a6", mint: "#abdcca", lilac: "#f9e3e8", hot: "#c03a52" } },
    newsprint: { label: "Newsprint", c: { ink: "#151515", paper: "#fbfaf6", violet: "#3b3b3b", sun: "#e6e2d6", coral: "#a9a59a", mint: "#d4d1c6", lilac: "#efede5", hot: "#8a1c1c" } }
  };
  Object.values(THEMES).forEach(t => { t.swatch = [t.c.violet || BASE.violet, t.c.sun || BASE.sun, t.c.coral || BASE.coral, t.c.mint || BASE.mint]; });
  // Card styles (Supporter Pack): a style restyles every card through hooks (fonts, background and frame, panels, ranked lists,
  // an overlay, its own version of some cards). styles.js registers them with FWCards.addStyle; THEMES are plain colours.
  const STYLES = {}; let STYLE = null, CUR = null;
  const LATIN = /^[\u0000-\u00ff\u0131\u0152\u0153\u02bb\u02bc\u02c6\u02da\u02dc\u0304\u0308\u2000-\u206f\u20ac\u2122\u2190-\u22ff\ufeff]*$/;
  const SAFE = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif';
  const safeFont = f => { const m = /^(.*?)(\d+(?:\.\d+)?px)\s/.exec(f); return m ? `${m[1]}${m[2]} ${SAFE}` : f; };
  function guard(ctx) {
    if (!ctx || ctx.__fwGuard) return; ctx.__fwGuard = true;
    ["fillText", "strokeText", "measureText"].forEach(m => { const f = ctx[m]; if (typeof f !== "function") return;
      ctx[m] = function (str, ...a) {
        if (!STYLE || LATIN.test(String(str))) return f.call(this, str, ...a);
        const keep = this.font; this.font = (STYLE.safe && STYLE.safe(keep, safeFont)) || safeFont(keep); try { return f.call(this, str, ...a); } finally { this.font = keep; }
      }; });
  }
  function usePalette(name) { const s = STYLES[name] || null; Object.assign(C, BASE, s ? s.c : (THEMES[name] || THEMES.original).c); STYLE = s; }

  // ── patterns ── shapes are SVG paths in a 24×24 box centred on 0,0, drawn at size/26 like the design proposals
  const SHAPES = {
    sparkle: { d: "M0 -12C1.2 -3.6 3.6 -1.2 12 0C3.6 1.2 1.2 3.6 0 12C-1.2 3.6 -3.6 1.2 -12 0C-3.6 -1.2 -1.2 -3.6 0 -12Z" },
    dot: { d: "M-12 0a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" },
    star: { d: "M0 -12L3.06 -4.21L11.41 -3.71L4.95 1.61L7.05 9.71L0 5.2L-7.05 9.71L-4.95 1.61L-11.41 -3.71L-3.06 -4.21Z" },
    heart: { d: "M0 10.5C-3 8 -12 2.5 -12 -3.5C-12 -8 -8.5 -10.5 -5.5 -10.5C-3 -10.5 -1 -9 0 -7C1 -9 3 -10.5 5.5 -10.5C8.5 -10.5 12 -8 12 -3.5C12 2.5 3 8 0 10.5Z" },
    snow: { stroke: 1.9, d: "M0 0L11 0M6 0L8.93 -2.73M6 0L8.93 2.73M0 0L5.5 9.53M3 5.2L6.82 6.37M3 5.2L2.1 9.09M0 0L-5.5 9.53M-3 5.2L-2.1 9.09M-3 5.2L-6.82 6.37M0 0L-11 0M-6 0L-8.93 2.73M-6 0L-8.93 -2.73M0 0L-5.5 -9.53M-3 -5.2L-6.82 -6.37M-3 -5.2L-2.1 -9.09M0 0L5.5 -9.53M3 -5.2L2.1 -9.09M3 -5.2L6.82 -6.37" },
    swirl: { d: "M-12 0a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM-8.5 0a8.5 8.5 0 1 1 17 0a8.5 8.5 0 1 1 -17 0ZM0 0C1 -3.5 4.5 -6.5 8.2 -2.6C5 -1.6 2.6 -0.6 0 0ZM0 0C2.5 1.9 3.2 6.4 -1.8 7.9C-1.2 5.1 -0.6 2.6 0 0ZM0 0C-3.5 1.6 -8 0.6 -6.4 -4.6C-4.2 -3 -2.1 -1.5 0 0Z" },
    candy: { d: "M-5 0L-12 -5.6L-10.4 0L-12 5.6ZM5 0L12 -5.6L10.4 0L12 5.6ZM-6.4 0a6.4 5 0 1 0 12.8 0a6.4 5 0 1 0 -12.8 0Z" },
    ginger: { d: "M-4.2 -8.3a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0ZM-2.6 -4.4L-8.8 -3.2C-11 -2.7 -10.8 0.6 -8.6 0.4L-4 0L-6.4 8.8C-7.1 11.4 -4.5 12.6 -3.3 10.5L0 5.2L3.3 10.5C4.5 12.6 7.1 11.4 6.4 8.8L4 0L8.6 0.4C10.8 0.6 11 -2.7 8.8 -3.2L2.6 -4.4Z" },
    planet: { d: "M-12.5 0a12.5 3.6 0 1 0 25 0a12.5 3.6 0 1 0 -25 0ZM-9.6 0a9.6 2 0 1 1 19.2 0a9.6 2 0 1 1 -19.2 0ZM-6.6 0a6.6 6.6 0 1 0 13.2 0a6.6 6.6 0 1 0 -13.2 0Z" },
    moon: { d: "M3 -11.6A12 12 0 1 0 3 11.6A9.2 9.2 0 1 1 3 -11.6Z" },
    blossom: { d: "M0 -3C-2.6 -3.9 -5.4 -7.4 -3.4 -11.4C-2.2 -12.5 -0.9 -11.8 0 -10.6C0.9 -11.8 2.2 -12.5 3.4 -11.4C5.4 -7.4 2.6 -3.9 0 -3ZM2.85 -0.93C2.91 -3.68 5.37 -7.42 9.79 -6.76C11.21 -5.96 10.94 -4.5 10.08 -3.28C11.5 -2.79 12.57 -1.77 11.89 -0.29C8.71 2.85 4.51 1.27 2.85 -0.93ZM1.76 2.43C4.4 1.63 8.72 2.81 9.45 7.22C9.13 8.82 7.66 9.02 6.23 8.58C6.21 10.08 5.57 11.41 3.95 11.22C-0.02 9.16 0.19 4.68 1.76 2.43ZM-1.76 2.43C-0.19 4.68 0.02 9.16 -3.95 11.22C-5.57 11.41 -6.21 10.08 -6.23 8.58C-7.66 9.02 -9.13 8.82 -9.45 7.22C-8.72 2.81 -4.4 1.63 -1.76 2.43ZM-2.85 -0.93C-4.51 1.27 -8.71 2.85 -11.89 -0.29C-12.57 -1.77 -11.5 -2.79 -10.08 -3.28C-10.94 -4.5 -11.21 -5.96 -9.79 -6.76C-5.37 -7.42 -2.91 -3.68 -2.85 -0.93ZM-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" },
    petal: { d: "M-3.6 9.86C-6.28 4.09 -6.83 -4.62 -1.78 -9.7C0.44 -11.12 2.25 -10.25 2.95 -8.08C4.88 -9.29 6.83 -8.79 7.61 -6.27C8.2 0.86 2.17 7.18 -3.6 9.86Z" },
    butterfly: { d: "M0.8 -1.5C3 -9 9.5 -13 11.6 -9.6C13.2 -7 10 -2.2 0.9 0.2ZM-0.8 -1.5L-0.9 0.2C-10 -2.2 -13.2 -7 -11.6 -9.6C-9.5 -13 -3 -9 -0.8 -1.5ZM0.9 0.9C6.5 0.6 10.5 3.2 9.2 7.6C8 11 3.6 10.8 0.8 3.8ZM-0.9 0.9L-0.8 3.8C-3.6 10.8 -8 11 -9.2 7.6C-10.5 3.2 -6.5 0.6 -0.9 0.9ZM0.3 -5.8C1.2 -8.6 2.6 -10.6 4.4 -11.6C4.4 -11.6 4.9 -10.9 4.9 -10.9C3.3 -10 2.1 -8.3 1.3 -5.6ZM-0.3 -5.8L-1.3 -5.6C-2.1 -8.3 -3.3 -10 -4.9 -10.9C-4.9 -10.9 -4.4 -11.6 -4.4 -11.6C-2.6 -10.6 -1.2 -8.6 -0.3 -5.8ZM-1.25 0.8a1.25 7.2 0 1 1 2.5 0a1.25 7.2 0 1 1 -2.5 0ZM3.9 -11.6a1 1 0 1 1 2 0a1 1 0 1 1 -2 0ZM-5.9 -11.6a1 1 0 1 1 2 0a1 1 0 1 1 -2 0Z" },
    daisy: { d: "M4.3 0A3.85 1.75 0 1 1 12 0A3.85 1.75 0 1 1 4.3 0ZM3.48 2.53A3.85 1.75 36 1 1 9.71 7.05A3.85 1.75 36 1 1 3.48 2.53ZM1.33 4.09A3.85 1.75 72 1 1 3.71 11.41A3.85 1.75 72 1 1 1.33 4.09ZM-1.33 4.09A3.85 1.75 108 1 1 -3.71 11.41A3.85 1.75 108 1 1 -1.33 4.09ZM-3.48 2.53A3.85 1.75 144 1 1 -9.71 7.05A3.85 1.75 144 1 1 -3.48 2.53ZM-4.3 0A3.85 1.75 180 1 1 -12 0A3.85 1.75 180 1 1 -4.3 0ZM-3.48 -2.53A3.85 1.75 216 1 1 -9.71 -7.05A3.85 1.75 216 1 1 -3.48 -2.53ZM-1.33 -4.09A3.85 1.75 252 1 1 -3.71 -11.41A3.85 1.75 252 1 1 -1.33 -4.09ZM1.33 -4.09A3.85 1.75 288 1 1 3.71 -11.41A3.85 1.75 288 1 1 1.33 -4.09ZM3.48 -2.53A3.85 1.75 324 1 1 9.71 -7.05A3.85 1.75 324 1 1 3.48 -2.53ZM-2.9 0a2.9 2.9 0 1 1 5.8 0a2.9 2.9 0 1 1 -5.8 0Z" },
    confetti: { d: "M-7.5 -3.2h15v6.4h-15Z" },
    squiggle: { stroke: 2.6, d: "M-11.5 0c2.3-5 4.6-5 6.9 0s4.6 5 6.9 0 4.6-5 6.9 0 2.3 2.4 3.1 1.6" },
    holly: { d: "M-0.8 -1.4Q-2.09 0.45 -4.48 0.78Q-5.35 -1.08 -7.77 0.64Q-8.39 -2.09 -10.48 -1.21Q-11 -4.44 -12.48 -6.12Q-10.25 -6.3 -7.63 -8.26Q-6.74 -6.17 -4.4 -7.71Q-3.85 -4.79 -1.94 -5.53Q-0.44 -3.63 -0.8 -1.4ZM0.8 -1.4Q0.44 -3.63 1.94 -5.53Q3.85 -4.79 4.4 -7.71Q6.74 -6.17 7.63 -8.26Q10.25 -6.3 12.48 -6.12Q11 -4.44 10.48 -1.21Q8.39 -2.09 7.77 0.64Q5.35 -1.08 4.48 0.78Q2.09 0.45 0.8 -1.4ZM-5.2 2.4C-5.2 0.96 -4.04 -0.2 -2.6 -0.2C-1.16 -0.2 0 0.96 0 2.4C0 3.84 -1.16 5 -2.6 5C-4.04 5 -5.2 3.84 -5.2 2.4ZM0 2.4C0 0.96 1.16 -0.2 2.6 -0.2C4.04 -0.2 5.2 0.96 5.2 2.4C5.2 3.84 4.04 5 2.6 5C1.16 5 0 3.84 0 2.4ZM-2.6 6.4C-2.6 4.96 -1.44 3.8 0 3.8C1.44 3.8 2.6 4.96 2.6 6.4C2.6 7.84 1.44 9 0 9C-1.44 9 -2.6 7.84 -2.6 6.4Z" },
    bow: { d: "M-1.6 -1.2L-1.6 1.4C-5.6 2.2 -11.6 1.8 -11.6 -2.6C-11.6 -8.4 -4.2 -6.8 -1.6 -1.2ZM1.6 -1.2C4.2 -6.8 11.6 -8.4 11.6 -2.6C11.6 1.8 5.6 2.2 1.6 1.4L1.6 -1.2ZM-2.8 0C-2.8 -1.55 -1.55 -2.8 0 -2.8C1.55 -2.8 2.8 -1.55 2.8 0C2.8 1.55 1.55 2.8 0 2.8C-1.55 2.8 -2.8 1.55 -2.8 0ZM-1.2 2L0.7 2.8L-2.1 11.9L-3.4 9.9L-5.8 10.6L-1.2 2ZM1.2 2L5.8 10.6L3.4 9.9L2.1 11.9L-0.7 2.8L1.2 2Z" },
    gift: { d: "M-8.6 -0.4L-1.6 -0.4L-1.6 11L-8.6 11L-8.6 -0.4ZM1.6 -0.4L8.6 -0.4L8.6 11L1.6 11L1.6 -0.4ZM-9.8 -4.4L-1.6 -4.4L-1.6 -1.4L-9.8 -1.4L-9.8 -4.4ZM1.6 -4.4L9.8 -4.4L9.8 -1.4L1.6 -1.4L1.6 -4.4ZM-0.5 -5C-3.6 -5 -7.2 -5.4 -7.6 -7.2C-8.4 -11.2 -2.6 -10.4 -0.5 -5ZM0.5 -5C2.6 -10.4 8.4 -11.2 7.6 -7.2C7.2 -5.4 3.6 -5 0.5 -5Z" },
    snowman: { d: "M-6.2 5.4C-6.2 1.98 -3.42 -0.8 0 -0.8C3.42 -0.8 6.2 1.98 6.2 5.4C6.2 8.82 3.42 11.6 0 11.6C-3.42 11.6 -6.2 8.82 -6.2 5.4ZM-4.3 -3.6C-4.3 -5.97 -2.37 -7.9 0 -7.9C2.37 -7.9 4.3 -5.97 4.3 -3.6C4.3 -1.23 2.37 0.7 0 0.7C-2.37 0.7 -4.3 -1.23 -4.3 -3.6ZM-5.6 -7.2L5.6 -7.2L5.6 -5.5L-5.6 -5.5L-5.6 -7.2ZM-3.5 -12L3.5 -12L3.5 -6.8L-3.5 -6.8L-3.5 -12ZM-5.2 3.2L-11.2 -0.6L-10.5 -1.6L-4.6 2.1L-5.2 3.2ZM5.2 3.2L4.6 2.1L10.5 -1.6L11.2 -0.6L5.2 3.2Z" },
  };
  const SLOTS = ["ink", "violet", "paper", "sun", "coral", "mint", "lilac"];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = h => { const c = rgb(h).map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const contrast = (a, b) => { const p = lum(a), q = lum(b); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); };
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  // the text colours that sit on each card colour, and the contrast each needs
  function textsOn(slot) {
    if (slot === "ink") return [[C.paper, 4.5], [C.sun, 4.5]];
    if (slot === "violet") return [[C.paper, 4.5]];
    if (slot === "lilac") return [[C.ink, 4.5], [C.violet, 3], [C.hot, 3]];
    return [[C.ink, 4.5]];
  }
  // texture colour: the card colour moved toward its text colour, at most k of the way and only as far as its text stays readable
  function texColour(slot, k) {
    const bg = C[slot], fg = slot === "ink" || slot === "violet" ? C.paper : C.ink;
    for (let t = k; t > 0.005; t = Math.round((t - 0.01) * 100) / 100) { const c = mix(bg, fg, t); if (textsOn(slot).every(([tc, need]) => contrast(tc, c) >= need)) return c; }
    return null;
  }
  // seeded, so a card looks the same in the preview, the thumbnails and the saved image
  function rng(seed) {
    let s = 0; for (const ch of seed) s = (Math.imul(s, 31) + ch.charCodeAt(0)) | 0;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shape(ctx, name, x, y, size, rot, col) {
    const sh = SHAPES[name]; const p = sh.p || (sh.p = new Path2D(sh.d));
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot * Math.PI / 180); ctx.scale(size / 26, size / 26);
    if (sh.stroke) { ctx.strokeStyle = col; ctx.lineWidth = sh.stroke; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(p); }
    else { ctx.fillStyle = col; ctx.fill(p); }
    ctx.restore();
  }
  function pattern(ctx, pat, slot, seed) {
    const r = rng(seed), u = (a, b) => a + (b - a) * r(), ri = (a, b) => Math.floor(u(a, b + 1));
    const col = texColour(slot, pat.k), s = pat.step;
    let n = 0;
    if (col) for (let gy = 0; gy <= Math.floor(H / s); gy++) for (let gx = 0; gx <= Math.floor(W / s); gx++) {
      const x = gx * s + (gy % 2 ? s / 2 : 0) + u(-s * 0.22, s * 0.22), y = gy * s + 40 + u(-s * 0.22, s * 0.22);
      const [name, size] = pat.tex[n++ % pat.tex.length]; shape(ctx, name, x, y, size, ri(-30, 30), col);
    }
    const dark = slot === "ink" || slot === "violet";
    let cols = (dark ? pat.dark : pat.light).map(k => C[k]).filter(c => contrast(c, C[slot]) >= 1.35);
    if (!cols.length) cols = [dark ? C.paper : C.ink];
    n = 0;
    for (const side of [0, 1]) for (let y = 190 + side * 60; y < 1780; y += 112) {
      const [name, size] = pat.edge[n % pat.edge.length];
      shape(ctx, name, (side ? W - 40 : 40) + u(-10, 10), y + u(-14, 14), size, ri(-28, 28), cols[Math.floor(n / 2) % cols.length]); n++;
    }
  }
  const D = '"Bricolage Grotesque", system-ui, sans-serif', S = 'Literata, Georgia, serif';
  const fmt = n => Number(n || 0).toLocaleString("en-US");
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const RCOL = { "General Audiences": C.G, "Teen And Up Audiences": C.T, "Mature": C.Mt, "Explicit": C.E, "Not Rated": C.NR };
  const RSHORT = { "General Audiences": "General", "Teen And Up Audiences": "Teen and up", "Mature": "Mature", "Explicit": "Explicit", "Not Rated": "Not rated" };

  function font(ctx, size, weight, fam, italic) { const f = STYLE && STYLE.font && STYLE.font(size, weight, fam === S ? "serif" : "sans", !!italic); ctx.font = f || `${italic ? "italic " : ""}${weight} ${size}px ${fam}`; }
  function lines(ctx, text, maxW, maxLines) {
    const words = String(text).split(/\s+/); const out = []; let cur = "";
    for (const w of words) {
      const t = cur ? cur + " " + w : w;
      if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { out.push(cur); cur = w; }
    }
    if (cur) out.push(cur);
    for (let i = 0; i < out.length; i++) while (ctx.measureText(out[i]).width > maxW && out[i].length > 1) out[i] = out[i].slice(0, -1);
    if (out.length > maxLines) { out.length = maxLines; let l = out[maxLines - 1]; while (ctx.measureText(l + "…").width > maxW && l.length) l = l.slice(0, -1); out[maxLines - 1] = l.replace(/[\s,.;:]+$/, "") + "…"; }
    return out;
  }
  function text(ctx, str, x, y, maxW, lh, maxLines) { const ls = lines(ctx, str, maxW, maxLines || 99); ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return y + ls.length * lh; }
  function fit(ctx, str, maxW, size, weight, fam, min) { let s = size; font(ctx, s, weight, fam); while (ctx.measureText(str).width > maxW && s > (min || 40)) { s -= 4; font(ctx, s, weight, fam); } return s; }
  function box(ctx, x, y, w, h, fill, r) { if (STYLE && STYLE.panel) return STYLE.panel(ctx, x, y, w, h, fill, r, false); ctx.beginPath(); ctx.roundRect(x, y, w, h, r == null ? 18 : r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
  function sticker(ctx, x, y, w, h, fill, r) { if (STYLE && STYLE.panel) return STYLE.panel(ctx, x, y, w, h, fill, r, true); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 14, y + 14, w, h, r == null ? 18 : r); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); box(ctx, x, y, w, h, fill, r); }
  // the four AO3-style symbol squares, used as FicWrapped's mark
  function squares(ctx, x, y, s, cols) { if (STYLE && STYLE.mark) return STYLE.mark(ctx, x, y, s); (cols || [C.mint, C.sun, C.coral, C.violet]).forEach((c, i) => { const xx = x + (i % 2) * (s + 8), yy = y + Math.floor(i / 2) * (s + 8); ctx.fillStyle = c; ctx.fillRect(xx, yy, s, s); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(xx, yy, s, s); }); }

  const headline = (st, opts) => `${opts.user ? opts.user + "'s " : ""}${st.year === "all" ? "all-time" : st.year} AO3 Wrapped${st.kind === "writer" ? ": Writer's Edition" : ""}`;
  function frame(ctx, bg, fg, st, opts, idx, total, deco, k) {
    if (STYLE && STYLE.frame) { STYLE.frame(ctx, k); return; }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (deco) { ctx.save(); try { deco(); } catch (e) { /* a pattern is decoration: the card still draws without it */ } ctx.restore(); }
    ctx.fillStyle = fg; ctx.textBaseline = "alphabetic";
    const head = headline(st, opts);
    fit(ctx, head, W - 2 * M, 34, 600, D, 24); ctx.fillText(head, M, 120);
    if (total) { // progress ticks like a story
      const tw = (W - 2 * M - (total - 1) * 8) / total;
      for (let i = 0; i < total; i++) { ctx.globalAlpha = i <= idx ? 1 : 0.25; ctx.fillRect(M + i * (tw + 8), 52, tw, 8); }
      ctx.globalAlpha = 1;
    }
    if (!opts.clean) { font(ctx, 44, 700, D); ctx.fillText("ficwrapped.yansquared.com", M, H - 78); }
    else { font(ctx, 30, 600, D); ctx.globalAlpha = 0.55; ctx.fillText("FicWrapped", M, H - 78); ctx.globalAlpha = 1; }
    squares(ctx, W - M - 64, H - 122, 28);
  }

  // a card's title: at most two lines; one: a single line, shrunk to fit
  function heading(ctx, str, y, one) {
    if (STYLE && STYLE.heading) return STYLE.heading(ctx, str, y, CUR, one);
    if (one) { fit(ctx, str, W - 2 * M, 96, 800, D, 60); ctx.fillText(str, M, y); return y + 100; }
    font(ctx, 96, 800, D); return text(ctx, str, M, y, W - 2 * M, 100, 2);
  }
  function rankList(ctx, list, y, fg, accent, opts) {
    const max = list[0] ? list[0].n : 1; const o = Object.assign({ n: 5, label: x => x.name, unit: "fic", size: 54 }, opts || {});
    if (STYLE && STYLE.rank) return STYLE.rank(ctx, list, y, fg, accent, o, CUR);
    list.slice(0, o.n).forEach((x, i) => {
      ctx.fillStyle = fg; font(ctx, 44, 800, D); ctx.fillText(String(i + 1), M, y + 50);
      font(ctx, o.size, 700, D); const ty = text(ctx, o.label(x), M + 80, y + 50, W - 2 * M - 80, o.size * 1.08, 2);
      const bw = Math.max(24, (W - 2 * M - 80) * x.n / max);
      ctx.fillStyle = accent; ctx.fillRect(M + 80, ty - 18, bw, 22); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(M + 80, ty - 18, bw, 22);
      ctx.fillStyle = fg; font(ctx, 32, 400, D); ctx.fillText(`${fmt(x.n)} ${o.unit}${x.n === 1 ? "" : "s"}`, M + 80, ty + 42);
      y = ty + 92;
    });
    return y;
  }

  const CARDS = {
    cover(ctx, st, o) {
      ctx.fillStyle = C.paper; font(ctx, 72, 600, D); text(ctx, o.user ? `${o.user}'s` : "Your", M, 470, W - 2 * M, 80, 2);
      const yr = st.year === "all" ? "Ever" : String(st.year);
      fit(ctx, yr, W - 2 * M, 400, 800, D, 120); ctx.fillText(yr, M - 10, 830);
      font(ctx, 72, 600, D); ctx.fillText("on AO3,", M, 960); ctx.fillText("wrapped.", M, 1045);
      sticker(ctx, M, 1220, W - 2 * M, 300, C.sun);
      ctx.fillStyle = C.ink; font(ctx, 46, 400, S, true);
      text(ctx, `${fmt(st.works)} fics, ${fmt(st.words)} words, and one very full ${lx("History")} page.`, M + 44, 1310, W - 2 * M - 88, 62, 3);
      return C.violet;
    },
    numbers(ctx, st) {
      ctx.fillStyle = C.paper; font(ctx, 60, 600, D); ctx.fillText(lx("You opened"), M, 400);
      fit(ctx, fmt(st.works), W - 2 * M, 360, 800, D, 120); ctx.fillStyle = C.sun; ctx.fillText(fmt(st.works), M - 8, 720);
      ctx.fillStyle = C.paper; font(ctx, 60, 600, D); ctx.fillText(st.works === 1 ? "fic" : "different fics", M, 810);
      const rows = [[fmt(st.words), "words, give or take"], [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"], [fmt(st.hours), st.hours === 1 ? "hour of reading" : "hours of reading"], [fmt(st.visits), lx("visits in total")]];
      let y = 980;
      rows.forEach(([a, b], i) => { ctx.fillStyle = [C.mint, C.coral, C.violet, C.sun][i]; ctx.fillRect(M, y - 52, 18, 64); ctx.fillStyle = C.paper; font(ctx, 70, 800, D); ctx.fillText(a, M + 44, y); const aw = ctx.measureText(a).width; font(ctx, 40, 400, D); ctx.fillText(b, M + 64 + aw, y); y += 150; });
      ctx.globalAlpha = 0.7; font(ctx, 30, 400, D); text(ctx, lx("Words count every fic you opened, finished or not. Reading time assumes 250 words a minute."), M, 1640, W - 2 * M, 40, 2); ctx.globalAlpha = 1;
      return C.ink;
    },
    fandoms(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "Where you lived", 330);
      font(ctx, 40, 400, S, true); ctx.fillText(`${st.fandoms.length} fandom${st.fandoms.length === 1 ? "" : "s"} this year`, M, 420);
      rankList(ctx, st.fandoms, 520, C.ink, C.paper, { label: x => x.short });
      return C.sun;
    },
    ships(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "The ships you sailed", 330);
      rankList(ctx, st.ships, 560, C.ink, C.paper, { size: 50 });
      return C.coral;
    },
    characters(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "Who you kept coming back to", 330);
      rankList(ctx, st.chars, 560, C.ink, C.paper);
      return C.mint;
    },
    tags(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "Your tags, wrangled", 330, true);
      font(ctx, 40, 400, S, true); ctx.fillText(st.kind === "writer" ? "The additional tags you used most" : "The additional tags you read most", M, 420);
      const list = st.tags.slice(0, 14); const max = list[0] ? list[0].n : 1;
      let x = M, y = 560;
      list.forEach((t, i) => {
        const size = Math.round(40 + 44 * Math.sqrt(t.n / max));
        font(ctx, size, i < 3 ? 800 : 600, D);
        let label = t.name.length > 34 ? t.name.slice(0, 33) + "…" : t.name;
        while (ctx.measureText(label + ",").width > W - 2 * M && label.length > 4) label = label.slice(0, -2) + "…";
        const w = ctx.measureText(label + ",").width;
        if (x + w > W - M && x > M) { x = M; y += size + 34; }
        if (y > 1640) return;
        ctx.fillStyle = [C.violet, C.ink, C.hot][i % 3];
        ctx.fillText(label, x, y);
        ctx.fillRect(x, y + 8, ctx.measureText(label).width, 5);
        ctx.fillStyle = C.ink; if (i < list.length - 1) ctx.fillText(",", x + ctx.measureText(label).width, y);
        x += w + 24;
      });
      return C.lilac;
    },
    ratings(ctx, st) {
      ctx.fillStyle = C.paper; heading(ctx, "How spicy was your year?", 330);
      const max = Math.max(1, ...st.ratings.map(r => r.n)); let y = 620;
      st.ratings.forEach(r => {
        ctx.fillStyle = RCOL[r.name]; ctx.fillRect(M, y - 54, 64, 64); ctx.lineWidth = 4; ctx.strokeStyle = C.paper; ctx.strokeRect(M, y - 54, 64, 64);
        ctx.fillStyle = C.paper; font(ctx, 48, 700, D); ctx.fillText(RSHORT[r.name], M + 96, y);
        font(ctx, 40, 400, D); const base = st.kind === "writer" ? st.matched : st.works; const pct = base ? Math.round(r.n / base * 100) : 0; ctx.fillText(`${fmt(r.n)} · ${pct}%`, M + 96, y + 52);
        ctx.fillStyle = RCOL[r.name]; ctx.fillRect(M + 520, y - 30, Math.max(6, (W - 2 * M - 520) * r.n / max), 34);
        y += 170;
      });
      const cats = st.cats.slice(0, 4).map(c => `${c.name} ${Math.round(c.n / Math.max(1, st.kind === "writer" ? st.matched : st.works) * 100)}%`).join("   ");
      if (cats) { ctx.fillStyle = C.paper; font(ctx, 40, 400, S, true); ctx.fillText("Categories", M, 1530); font(ctx, 46, 700, D); text(ctx, cats, M, 1600, W - 2 * M, 56, 2); }
      return C.ink;
    },
    reread(ctx, st) {
      const w = st.reread;
      ctx.fillStyle = C.paper; heading(ctx, "The one you couldn't put down", 330);
      font(ctx, 64, 600, S, true); const tl = Math.min(4, lines(ctx, w.t, W - 2 * M - 100, 4).length);
      const boxH = 360 + tl * 76;
      sticker(ctx, M, 560, W - 2 * M, boxH, C.paper);
      ctx.fillStyle = C.ink; font(ctx, 64, 600, S, true); let y = text(ctx, w.t, M + 50, 680, W - 2 * M - 100, 76, 4);
      font(ctx, 40, 400, D); y = text(ctx, "by " + w.a.join(", "), M + 50, y + 30, W - 2 * M - 100, 50, 1);
      ctx.fillStyle = C.violet; y = text(ctx, (w.f || []).map(f => root.FW ? root.FW.shortFandom(f) : f).join(", "), M + 50, y + 10, W - 2 * M - 100, 50, 1);
      ctx.fillStyle = C.ink; font(ctx, 36, 400, D); ctx.fillText(`${fmt(w.w)} words`, M + 50, 560 + boxH - 50);
      ctx.fillStyle = C.paper; font(ctx, 150, 800, D); ctx.fillText(`${fmt(w.v)}×`, M, 1560);
      font(ctx, 46, 600, D); ctx.fillText(w.v > 1 ? "visits. You kept coming back." : "Every fic got one visit. Restraint!", M, 1640);
      return C.violet;
    },
    longhaul(ctx, st) {
      const w = st.longest;
      ctx.fillStyle = C.ink; heading(ctx, "The long haul", 330, true);
      font(ctx, 40, 400, S, true); ctx.fillText("Your longest fic this year", M, 420);
      fit(ctx, fmt(w.w), W - 2 * M, 220, 800, D, 100); ctx.fillText(fmt(w.w), M - 6, 640);
      font(ctx, 48, 600, D); ctx.fillText("words", M, 710);
      font(ctx, 54, 600, S, true); let y = text(ctx, w.t, M, 820, W - 2 * M, 66, 3);
      font(ctx, 38, 400, D); text(ctx, "by " + w.a.join(", "), M, y + 16, W - 2 * M, 48, 1);
      sticker(ctx, M, 1160, W - 2 * M, 400, C.paper);
      ctx.fillStyle = C.ink; font(ctx, 120, 800, D); ctx.fillText(`${Math.round(st.wipShare * 100)}%`, M + 50, 1310);
      font(ctx, 42, 600, D); text(ctx, "of your fics were still works in progress. Brave.", M + 50, 1390, W - 2 * M - 100, 52, 2);
      font(ctx, 36, 400, D); ctx.fillText(`${fmt(st.oneshots)} oneshots · average fic ${fmt(st.avgWords)} words`, M + 50, 1510);
      return C.sun;
    },
    months(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "Your reading year", 330, true);
      const b = st.busiest; font(ctx, 44, 400, S, true); text(ctx, `${MONTHS_LONG[b]} was your biggest month, with ${fmt(st.months[b])} fic${st.months[b] === 1 ? "" : "s"}.`, M, 430, W - 2 * M, 56, 2);
      const max = Math.max(1, ...st.months); const bw = (W - 2 * M) / 12; const base = 1500, hgt = 820;
      st.months.forEach((n, i) => {
        const h = Math.max(6, hgt * n / max); ctx.fillStyle = i === b ? C.coral : C.violet;
        ctx.fillRect(M + i * bw + 6, base - h, bw - 12, h); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(M + i * bw + 6, base - h, bw - 12, h);
        ctx.fillStyle = C.ink; font(ctx, 28, 600, D); ctx.textAlign = "center"; ctx.fillText(MONTHS[i][0], M + i * bw + bw / 2, base + 44); ctx.textAlign = "left";
      });
      ctx.globalAlpha = 0.7; font(ctx, 30, 400, D); text(ctx, String(st.year) === "2026" ? lx("AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.") : lx("AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited."), M, 1640, W - 2 * M, 40, 3); ctx.globalAlpha = 1;
      return C.paper;
    },
    type(ctx, st) {
      const t = st.type;
      ctx.fillStyle = C.ink; font(ctx, 52, 600, D); ctx.fillText(st.kind === "writer" ? "Your writer type" : "Your reader type", M, 380);
      const name = t.name.replace(/^The /, "");
      font(ctx, 52, 400, S, true); ctx.fillText("The", M, 520);
      font(ctx, 132, 800, D); let y = text(ctx, name, M, 670, W - 2 * M, 136, 4);
      sticker(ctx, M, y + 40, W - 2 * M, 330, C.paper);
      ctx.fillStyle = C.ink; font(ctx, 46, 400, S, true); text(ctx, t.line, M + 44, y + 130, W - 2 * M - 88, 60, 4);
      if (t.traits.length) { font(ctx, 40, 600, D); text(ctx, "With a side of: " + t.traits.join(", "), M, y + 470, W - 2 * M, 52, 2); }
      return C.coral;
    },
    summary(ctx, st, o) {
      ctx.fillStyle = C.ink; font(ctx, 46, 400, S, true); ctx.fillText(st.year === "all" ? "A reading history in one work" : `A ${st.year} in one work`, M, 270);
      sticker(ctx, M, 320, W - 2 * M, 1300, C.paper, 10);
      let y = 420; const L = M + 40, R = W - M - 40, kw = 300;
      const row = (k, v, color) => {
        if (!v) return; ctx.fillStyle = C.ink; font(ctx, 32, 700, D); ctx.fillText(k, L, y);
        ctx.fillStyle = color || C.violet; font(ctx, 36, 400, D); const ny = text(ctx, v, L + kw, y, R - L - kw, 46, 3); y = Math.max(ny, y + 46) + 26;
      };
      const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
      row("Rating:", topR && topR.n ? topR.name : "", C.ink);
      row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
      row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
      row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
      row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
      y += 10; ctx.fillStyle = C.ink; ctx.fillRect(L, y - 20, R - L, 4); y += 50;
      font(ctx, 64, 800, D); y = text(ctx, `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`, L, y, R - L, 70, 2);
      font(ctx, 36, 400, S, true); ctx.fillText("Reader type: " + st.type.name.replace(/^The /, ""), L, y + 10); y += 90;
      ctx.fillStyle = C.ink; font(ctx, 32, 700, D);
      const stats = [["Works", fmt(st.works)], ["Words", fmt(st.words)], [lx("Visits"), fmt(st.visits)], ["Fandoms", fmt(st.fandoms.length)]];
      stats.forEach(([k, v], i) => { const x = L + (i % 2) * ((R - L) / 2), yy = y + Math.floor(i / 2) * 110; font(ctx, 30, 600, D); ctx.fillText(k + ":", x, yy); font(ctx, 54, 800, D); ctx.fillText(v, x, yy + 58); });
      return C.lilac;
    }
  };

  // ── Writer's Edition cards (st.kind === "writer", from FW.computeWriterStats) ──
  const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : (many || one + "s")}`;
  const fandomLine = w => (w.m && w.m.f && w.m.f.length ? w.m.f : (w.fg && w.fg.length ? w.fg : (w.fs ? [w.fs] : []))).map(f => root.FW ? root.FW.shortFandom(f) : f).join(", ");
  function workBox(ctx, w, y, fill) {
    font(ctx, 60, 600, S, true); const tl = Math.min(3, lines(ctx, w.t, W - 2 * M - 100, 3).length);
    const fl = fandomLine(w); const boxH = 150 + tl * 72 + (fl ? 56 : 0);
    sticker(ctx, M, y, W - 2 * M, boxH, fill || C.paper);
    ctx.fillStyle = C.ink; font(ctx, 60, 600, S, true); const yy = text(ctx, w.t, M + 50, y + 110, W - 2 * M - 100, 72, 3);
    if (fl) { ctx.fillStyle = C.violet; font(ctx, 38, 400, D); text(ctx, fl, M + 50, yy + 10, W - 2 * M - 100, 48, 1); }
    return y + boxH;
  }

  const WCARDS = {
    wcover(ctx, st, o) {
      ctx.fillStyle = C.paper; font(ctx, 72, 600, D); text(ctx, o.user ? `${o.user}'s` : "Your", M, 470, W - 2 * M, 80, 2);
      const yr = st.year === "all" ? "Ever" : String(st.year);
      fit(ctx, yr, W - 2 * M, 400, 800, D, 120); ctx.fillText(yr, M - 10, 830);
      font(ctx, 72, 600, D); ctx.fillText("on AO3,", M, 960); ctx.fillText("written.", M, 1045);
      sticker(ctx, M, 1220, W - 2 * M, 300, C.sun);
      ctx.fillStyle = C.ink; font(ctx, 46, 400, S, true);
      text(ctx, `${plural(st.works, "work")} ${st.year === "all" ? "posted" : "posted or updated"}, ${fmt(st.words)} words written.`, M + 44, 1310, W - 2 * M - 88, 62, 3);
      return C.violet;
    },
    wwords(ctx, st) {
      ctx.fillStyle = C.paper; font(ctx, 60, 600, D); ctx.fillText("You wrote", M, 400);
      fit(ctx, fmt(st.words), W - 2 * M, 300, 800, D, 100); ctx.fillStyle = C.sun; ctx.fillText(fmt(st.words), M - 8, 700);
      ctx.fillStyle = C.paper; font(ctx, 60, 600, D); ctx.fillText(st.year === "all" ? "words on AO3" : `words in ${st.year}`, M, 800);
      const rows = [[fmt(st.works), st.year === "all" ? (st.works === 1 ? "work" : "works") : (st.works === 1 ? "work posted or updated" : "works posted or updated")],
        [st.novels >= 1 ? `≈ ${st.novels}` : "< 1", st.novels === 1 ? "novel's worth" : "novels' worth"],
        [fmt(st.fandoms.length), st.fandoms.length === 1 ? "fandom" : "fandoms"], [fmt(st.avgWords), "words per work"]];
      let y = 980;
      rows.forEach(([a, b], i) => { ctx.fillStyle = [C.mint, C.coral, C.violet, C.sun][i]; ctx.fillRect(M, y - 52, 18, 64); ctx.fillStyle = C.paper; font(ctx, 70, 800, D); ctx.fillText(a, M + 44, y); const aw = ctx.measureText(a).width; font(ctx, 40, 400, D); ctx.fillText(b, M + 64 + aw, y); y += 150; });
      ctx.globalAlpha = 0.7; font(ctx, 30, 400, D); text(ctx, st.year === "all" ? "From your AO3 Statistics page." : `Counts the words in the chapters you posted in ${st.year}, from your AO3 Statistics page.`, M, 1640, W - 2 * M, 40, 2); ctx.globalAlpha = 1;
      return C.ink;
    },
    wreach(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "Your readers showed up", 330);
      const rows = [[st.hits, st.hits === 1 ? "hit" : "hits"], [st.kudos, "kudos"], [st.comments, st.comments === 1 ? "comment thread" : "comment threads"], [st.bookmarks, st.bookmarks === 1 ? "bookmark" : "bookmarks"]];
      if (st.subs) rows.push([st.subs, st.subs === 1 ? "subscription" : "subscriptions"]);
      let y = 640;
      rows.forEach(([n, label], i) => {
        ctx.fillStyle = C.ink; fit(ctx, fmt(n), 540, 120, 800, D, 60); ctx.fillText(fmt(n), M, y);
        fit(ctx, label, W - M - (M + 580), 46, 600, D, 30); ctx.fillText(label, M + 580, y - 14);
        ctx.fillStyle = [C.violet, C.coral, C.mint, C.paper, C.lilac][i]; ctx.fillRect(M + 580, y + 2, 220, 14); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.strokeRect(M + 580, y + 2, 220, 14);
        y += 170;
      });
      if (st.userSubs) { font(ctx, 44, 400, S, true); ctx.fillStyle = C.ink; text(ctx, `And ${plural(st.userSubs, "person subscribes", "people subscribe")} to you.`, M, y + 10, W - 2 * M, 54, 2); }
      ctx.globalAlpha = 0.75; font(ctx, 30, 400, D); ctx.fillStyle = C.ink;
      text(ctx, st.year === "all" ? "All-time totals from your AO3 Statistics page." : `All-time totals for the works you posted or updated in ${st.year}. AO3 doesn't split these by year.`, M, 1640, W - 2 * M, 40, 2); ctx.globalAlpha = 1;
      return C.sun;
    },
    wtop(ctx, st) {
      const w = st.topHits;
      ctx.fillStyle = C.paper; heading(ctx, "Your most-read work", 330);
      const yb = workBox(ctx, w, 520, C.paper) - 40;
      ctx.fillStyle = C.paper; fit(ctx, fmt(w.h), W - 2 * M, 200, 800, D, 90); ctx.fillText(fmt(w.h), M - 6, yb + 260);
      font(ctx, 52, 600, D); ctx.fillText(w.h === 1 ? "hit" : "hits", M, yb + 330);
      font(ctx, 42, 400, D); text(ctx, `${fmt(w.k)} kudos · ${plural(w.cm, "comment thread")} · ${plural(w.b, "bookmark")}`, M, yb + 430, W - 2 * M, 52, 2);
      ctx.globalAlpha = 0.75; font(ctx, 30, 400, D); text(ctx, st.year === "all" ? "All-time numbers from your AO3 Statistics page." : `Of the works you posted or updated in ${st.year}. Hits, kudos and comments are all-time totals.`, M, 1640, W - 2 * M, 40, 2); ctx.globalAlpha = 1;
      return C.violet;
    },
    wloved(ctx, st) {
      const w = st.loved; const r = Math.round(w.k / w.h * 1000) / 10;
      ctx.fillStyle = C.ink; heading(ctx, "The one they loved most", 330);
      const yb = workBox(ctx, w, 520, C.paper) - 40;
      ctx.fillStyle = C.ink; font(ctx, 200, 800, D); ctx.fillText(String(r), M - 6, yb + 260);
      font(ctx, 52, 600, D); ctx.fillText("kudos per 100 hits", M, yb + 330);
      font(ctx, 40, 400, S, true); text(ctx, `Across all the works on these cards, it was ${st.kph}.`, M, yb + 430, W - 2 * M, 52, 2);
      ctx.globalAlpha = 0.7; font(ctx, 30, 400, D); ctx.fillText("Works with fewer than 100 hits are left out.", M, 1640); ctx.globalAlpha = 1;
      return C.coral;
    },
    wfandoms(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "Where you wrote", 330);
      font(ctx, 40, 400, S, true); ctx.fillText(`${plural(st.fandoms.length, "fandom")} ${st.year === "all" ? "so far" : "this year"}`, M, 420);
      rankList(ctx, st.fandoms, 520, C.ink, C.paper, { label: x => x.short, unit: "work" });
      return C.sun;
    },
    wships(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "The ships you wrote", 330);
      rankList(ctx, st.ships, 560, C.ink, C.paper, { size: 50, unit: "work" });
      return C.coral;
    },
    wchars(ctx, st) {
      ctx.fillStyle = C.ink; heading(ctx, "Who you wrote about", 330);
      rankList(ctx, st.chars, 560, C.ink, C.paper, { unit: "work" });
      return C.mint;
    },
    wsummary(ctx, st, o) {
      ctx.fillStyle = C.ink; font(ctx, 46, 400, S, true); ctx.fillText(st.year === "all" ? "A writing life in one work" : `A ${st.year} of writing in one work`, M, 270);
      sticker(ctx, M, 320, W - 2 * M, 1300, C.paper, 10);
      let y = 420; const L = M + 40, R = W - M - 40, kw = 300;
      const row = (k, v, color) => {
        if (!v) return; ctx.fillStyle = C.ink; font(ctx, 32, 700, D); ctx.fillText(k, L, y);
        ctx.fillStyle = color || C.violet; font(ctx, 36, 400, D); const ny = text(ctx, v, L + kw, y, R - L - kw, 46, 3); y = Math.max(ny, y + 46) + 26;
      };
      const topR = st.ratings.slice().sort((a, b) => b.n - a.n)[0];
      row("Rating:", topR && topR.n ? topR.name : "", C.ink);
      row("Fandoms:", st.fandoms.slice(0, 4).map(f => f.short).join(", "));
      row("Relationships:", st.ships.slice(0, 3).map(s => s.name).join(", "));
      row("Characters:", st.chars.slice(0, 4).map(s => s.name).join(", "));
      row("Additional Tags:", st.tags.slice(0, 6).map(s => s.name).join(", "));
      y += 10; ctx.fillStyle = C.ink; ctx.fillRect(L, y - 20, R - L, 4); y += 50;
      font(ctx, 64, 800, D); y = text(ctx, `${o.user ? o.user + "'s" : "My"} ${st.year === "all" ? "AO3" : st.year}`, L, y, R - L, 70, 2);
      font(ctx, 36, 400, S, true); ctx.fillText("Writer type: " + st.type.name.replace(/^The /, ""), L, y + 10); y += 90;
      const stats = [["Works", fmt(st.works)], ["Words", fmt(st.words)], [st.year === "all" ? "Hits" : "Hits, all-time", fmt(st.hits)], [st.year === "all" ? "Kudos" : "Kudos, all-time", fmt(st.kudos)]];
      ctx.fillStyle = C.ink;
      stats.forEach(([k, v], i) => { const x = L + (i % 2) * ((R - L) / 2), yy = y + Math.floor(i / 2) * 110; font(ctx, 30, 600, D); ctx.fillText(k + ":", x, yy); fit(ctx, v, (R - L) / 2 - 20, 54, 800, D, 36); ctx.fillText(v, x, yy + 58); });
      return C.lilac;
    }
  };
  Object.assign(CARDS, WCARDS);

  function planWriter(st) {
    const ids = ["wcover", "wwords", "wreach"];
    if (st.topHits && st.topHits.h) ids.push("wtop");
    if (st.loved && st.works >= 2 && (!st.topHits || st.loved.id !== st.topHits.id)) ids.push("wloved");
    if (st.fandoms.length) ids.push("wfandoms");
    if (st.ships.length) ids.push("wships");
    if (st.chars.length) ids.push("wchars");
    if (st.tags.length >= 3) ids.push("tags");
    if (st.matched >= 2) ids.push("ratings");
    ids.push("type", "wsummary");
    return ids;
  }

  function plan(st) {
    if (st.kind === "writer") return planWriter(st);
    const ids = ["cover", "numbers", "fandoms"];
    if (st.ships.length) ids.push("ships");
    if (st.chars.length) ids.push("characters");
    if (st.tags.length >= 3) ids.push("tags");
    ids.push("ratings");
    if (st.reread) ids.push("reread");
    if (st.longest && st.longest.w) ids.push("longhaul");
    if (st.year !== "all") ids.push("months");
    ids.push("type", "summary");
    return ids;
  }

  // opts.palette picks the card colours (THEMES); opts.preview stamps PREVIEW across the card (a Pack colour before it's unlocked).
  let scratch = null;
  function draw(canvas, id, st, opts) {
    opts = opts || {};
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d"); guard(ctx);
    const ids = plan(st); const idx = ids.indexOf(id);
    usePalette(opts.palette);
    try {
      // draw content first on a scratch canvas to learn its background colour, then compose.
      // One scratch canvas is reused (setting its size clears it): iOS Safari caps total canvas memory.
      const tmp = scratch || (scratch = document.createElement("canvas")); tmp.width = W; tmp.height = H;
      const t = tmp.getContext("2d"); guard(t);
      const k = CUR = { id, st, opts, idx, total: ids.length, head: headline(st, opts), rnd: rng(id + ":" + opts.palette) };
      const bg = ((STYLE && STYLE.cards && STYLE.cards[id]) || CARDS[id])(t, st, opts, k);
      const fg = bg === C.ink || bg === C.violet ? C.paper : C.ink;
      Object.assign(k, { bg, fg, slot: SLOTS.find(s => C[s] === bg) });
      const pat = THEMES[opts.palette] && THEMES[opts.palette].pattern, slot = pat && k.slot;
      frame(ctx, bg, fg, st, opts, idx, ids.length, slot ? () => pattern(ctx, pat, slot, id + ":" + opts.palette) : null, k);
      ctx.drawImage(tmp, 0, 0);
      if (STYLE && STYLE.over) { ctx.save(); STYLE.over(ctx, k); ctx.restore(); }
      if (opts.preview) { // three slanted rows, light fill with a dark outline, like the poster preview
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-Math.PI / 3); ctx.textAlign = "center";
        font(ctx, 210, 800, D); ctx.lineWidth = 8; ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink;
        [[0, -380], [0, 0], [0, 380]].forEach(([x, y]) => { ctx.globalAlpha = 0.34; ctx.fillText("PREVIEW", x, y); ctx.globalAlpha = 0.4; ctx.strokeText("PREVIEW", x, y); });
        ctx.restore();
      }
    } finally { usePalette("original"); CUR = null; }
    return canvas;
  }

  // Printable poster (Supporter Pack): A-series ratio, 2480×3508 = A4 at 300 dpi.
  // st.kind === "writer" (FW.computeWriterStats) gives the Writer's Edition poster, laid out the same way.
  // opts.scale draws it smaller (0.5 for the preview on the page); opts.watermark stamps PREVIEW across it.
  function poster(canvas, st, opts) {
    opts = opts || {};
    const PW = 2480, PH = 3508, pm = 180, sc = opts.scale || 1; canvas.width = Math.round(PW * sc); canvas.height = Math.round(PH * sc);
    const ctx = canvas.getContext("2d"); ctx.setTransform(sc, 0, 0, sc, 0, 0);
    const writer = st.kind === "writer", yearly = st.year !== "all";
    const theme = opts.theme || "violet";
    const bg = { violet: C.violet, ink: C.ink, paper: C.paper }[theme] || C.violet;
    const fg = theme === "paper" ? C.ink : C.paper;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, PW, PH);
    const head = `${opts.user ? opts.user + "'s" : "My"} AO3 ${writer ? (yearly ? "writing year" : "writing") : "year"}`;
    ctx.fillStyle = fg; fit(ctx, head, PW - 2 * pm, 90, 600, D, 50); ctx.fillText(head, pm, 300);
    const yr = st.year === "all" ? "All time" : String(st.year);
    fit(ctx, yr, PW - 2 * pm, 620, 800, D, 200); ctx.fillText(yr, pm - 20, 860);
    // big numbers. Writer: AO3 only splits words by year, so hits and kudos are marked all-time, as on the cards.
    const nums = writer
      ? [[fmt(st.works), "works"], [fmt(st.words), "words"], [fmt(st.hits), yearly ? "hits, all-time" : "hits"], [fmt(st.kudos), yearly ? "kudos, all-time" : "kudos"]]
      : [[fmt(st.works), "fics"], [fmt(st.words), "words"], [fmt(st.hours), "hours"], [fmt(st.fandoms.length), "fandoms"]];
    const colW = (PW - 2 * pm) / 4;
    nums.forEach(([v, k], i) => { const x = pm + i * colW; ctx.fillStyle = [C.sun, C.mint, C.coral, C.lilac][i]; fit(ctx, v, colW - 50, 130, 800, D, 60); ctx.fillText(v, x, 1120); ctx.fillStyle = fg; fit(ctx, k, colW - 50, 56, 600, D, 36); ctx.fillText(k, x, 1200); });
    if (writer && yearly) { const note = `Words count the chapters posted in ${st.year}. Hits and kudos are all-time totals for those works.`; ctx.fillStyle = fg; ctx.globalAlpha = 0.8; fit(ctx, note, PW - 2 * pm, 40, 400, D, 28); ctx.fillText(note, pm, 1285); ctx.globalAlpha = 1; }
    // panels. unit: what the numbers on the right count, when it isn't works; none: what to say when the list is empty
    const panel = (x, y, w, h, title, list, label, unit, none) => {
      sticker(ctx, x, y, w, h, C.paper, 24);
      ctx.fillStyle = C.ink; font(ctx, 72, 800, D); ctx.fillText(title, x + 60, y + 130);
      if (unit && list && list.length) { const tw = ctx.measureText(title).width; fit(ctx, unit, w - 160 - tw, 40, 400, D, 26); ctx.textAlign = "right"; ctx.fillText(unit, x + w - 60, y + 130); ctx.textAlign = "left"; }
      let yy = y + 240; (list || []).slice(0, 5).forEach((it, i) => { font(ctx, 52, 800, D); ctx.fillText(String(i + 1), x + 60, yy); font(ctx, 48, 400, D); const cnt = fmt(it.n); const cw = ctx.measureText(cnt).width; ctx.textAlign = "right"; ctx.fillText(cnt, x + w - 60, yy); ctx.textAlign = "left";
        font(ctx, 52, 600, D); text(ctx, label ? label(it) : it.name, x + 130, yy, w - 230 - cw, 60, 1); yy += 100; });
      if (!list || !list.length) { font(ctx, 48, 400, S, true); ctx.fillText(none || "Nothing tagged here", x + 60, yy); }
    };
    const pw = (PW - 2 * pm - 80) / 2;
    panel(pm, 1360, pw, 760, "Fandoms", st.fandoms, x => x.short);
    panel(pm + pw + 80, 1360, pw, 760, "Ships", st.ships);
    if (writer) panel(pm, 2200, pw, 760, "Most-read works", st.topWorks, null, yearly ? "hits, all-time" : "hits", "No hits yet");
    else panel(pm, 2200, pw, 760, "Characters", st.chars);
    panel(pm + pw + 80, 2200, pw, 760, "Tags", st.tags);
    ctx.fillStyle = fg; font(ctx, 64, 400, S, true); ctx.fillText(writer ? "Writer type" : "Reader type", pm, 3130);
    font(ctx, 110, 800, D); text(ctx, st.type.name.replace(/^The /, ""), pm, 3260, PW - 2 * pm - 300, 120, 1);
    squares(ctx, PW - pm - 150, 3120, 64);
    ctx.globalAlpha = 0.7; font(ctx, 40, 400, D); ctx.fillText(writer ? "Made with FicWrapped from my AO3 Statistics" : lx("Made with FicWrapped from my AO3 History"), pm, 3410); ctx.globalAlpha = 1;
    if (opts.watermark) { // three slanted rows, light fill with a dark outline so it shows on all three colours and on the panels
      ctx.save(); ctx.translate(PW / 2, PH / 2); ctx.rotate(-Math.PI / 5); ctx.textAlign = "center";
      font(ctx, 400, 800, D); ctx.lineWidth = 12; ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink;
      [[300, -1160], [0, 140], [-300, 1440]].forEach(([x, y]) => { ctx.globalAlpha = 0.32; ctx.fillText("PREVIEW", x, y); ctx.globalAlpha = 0.38; ctx.strokeText("PREVIEW", x, y); });
      ctx.restore();
    }
    return canvas;
  }

  // Minimal one-page PDF with a full-bleed JPEG (A4).
  async function pdfFromCanvas(canvas) {
    const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.92));
    const jpg = new Uint8Array(await blob.arrayBuffer());
    const enc = new TextEncoder(); const parts = []; const offs = []; let len = 0;
    const push = b => { const u = typeof b === "string" ? enc.encode(b) : b; parts.push(u); len += u.length; };
    const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push("\nendobj\n"); };
    const pw = 595.28, ph = 841.89;
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
    obj(2, () => push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
    obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
    obj(4, () => { push(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push("\nendstream"); });
    const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
    const xref = len;
    push(`xref\n0 6\n0000000000 65535 f \n${offs.slice(1).map(o => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: "application/pdf" });
  }

  // what a style can draw with
  // Bookmarks Edition: the same cards, worded for bookmarks. Only our own copy goes through lx(), never fic titles or tags.
  const LEX = {"Words count every fic you opened, finished or not. Reading time assumes 250 words a minute.": "Words count every fic you saved, finished or not. Reading time assumes 250 words a minute.", "Words count every fic I opened, finished or not. Reading time assumes 250 words a minute.": "Words count every fic I saved, finished or not. Reading time assumes 250 words a minute.", "AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month you last opened them.": "AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Each fic counts in the month you bookmarked it.", "AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Rereads count in the month I last opened them.": "AO3 was offline 29 Oct to 15 Nov 2026, so those days are blank for everyone. Each fic counts in the month I bookmarked it.", "AO3 only remembers the last time you opened each fic, so rereads count in the month you last visited.": "Each fic counts once, in the month you bookmarked it.", "AO3 only remembers the last time I opened each fic, so rereads count in the month I last visited.": "Each fic counts once, in the month I bookmarked it.", "visits in total": "authors in total", "visit in total": "author in total", "VISITS IN TOTAL": "AUTHORS IN TOTAL", "You opened": "You saved", "YOU OPENED": "YOU SAVED", "I opened": "I saved", "You opened…": "You saved…", "FICS OPENED": "FICS SAVED", "Fics opened": "Fics saved", "Fic opened": "Fic saved", "Nothing opened": "Nothing saved", "No fics opened this year, so far.": "No fics saved this year, so far.", "Visits": "Authors", "VISITS": "AUTHORS", "Visit": "Author", "VISIT": "AUTHOR", "A quiet year on the History page.": "A quiet year on the Bookmarks page.", "VERY FULL HISTORY PAGE": "VERY FULL BOOKMARKS PAGE", "Made with FicWrapped from my AO3 History": "Made with FicWrapped from my AO3 Bookmarks", "No visit dates to sort by month.": "No bookmark dates to sort by month.", "History": "Bookmarks"};
  function lx(s) { return root.FWCards && root.FWCards.mode === "bookmarks" && Object.prototype.hasOwnProperty.call(LEX, s) ? LEX[s] : s; }
  const K = { lx, heading: (...a) => { const s = STYLE; STYLE = null; try { return heading(...a); } finally { STYLE = s; } }, W, H, M, C, BASE, get D() { return D; }, get S() { return S; }, font, lines, text, fit, box, sticker, squares, fmt, plural, rng, mix, contrast, shape, SHAPES,
    MONTHS, MONTHS_LONG, RCOL, RSHORT, CARDS, rankList: (...a) => { const s = STYLE; STYLE = null; try { return rankList(...a); } finally { STYLE = s; } } };
  root.FWCards = { mode: null, W, H, plan, draw, poster, pdfFromCanvas, C, RSHORT, THEMES, STYLES, K, addStyle(key, def) { STYLES[key] = def; } };
})(typeof self !== "undefined" ? self : this);
