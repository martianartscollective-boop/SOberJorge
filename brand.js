// Day Won logo: the Day 1 coin from the "O" in DAY WON. Used by admin.html to draw the icon PNGs.
(function () {
  const DEF = { c1: '#5175ff', c2: '#0e2ac5', c3: '#020b40', ink: '#ffffff', text: '1' };

  // Draws the coin centered at (cx, cy) with radius r.
  function coin(g, cx, cy, r, b) {
    b = Object.assign({}, DEF, b || {});
    // same as the site's CSS: radial-gradient(circle at 50% 30%, c1, c2 55%, c3)
    const gr = g.createRadialGradient(cx, cy - r * 0.4, 0, cx, cy - r * 0.4, r * 1.72);
    gr.addColorStop(0, b.c1); gr.addColorStop(0.55, b.c2); gr.addColorStop(1, b.c3);
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    // rim
    g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = Math.max(1, r * 0.09);
    g.beginPath(); g.arc(cx, cy, r - g.lineWidth / 2, 0, Math.PI * 2); g.stroke();
    // dashed inner ring (skipped when tiny, it turns to mush)
    if (r >= 24) {
      g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, r * 0.035);
      g.setLineDash([r * 0.09, r * 0.07]); g.beginPath(); g.arc(cx, cy, r * 0.8, 0, Math.PI * 2); g.stroke(); g.restore();
    }
    // number
    g.fillStyle = b.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    const t = String(b.text || '1'), size = r * (t.length > 2 ? 0.62 : t.length > 1 ? 0.8 : 1.05);
    g.font = `800 ${size}px Raleway, "Helvetica Neue", Arial, sans-serif`;
    g.fillText(t, cx, cy + size * 0.04);
  }

  // Square icon. pad: space around the coin (0 to 0.5). bg: fill color behind the coin, or null for transparent.
  function icon(size, b, opts) {
    opts = opts || {};
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    if (opts.bg) { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size * 0.75); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#ecefff'); gr.addColorStop(1, '#c2d1ff'); g.fillStyle = gr; g.fillRect(0, 0, size, size); }
    const pad = opts.pad || 0;
    coin(g, size / 2, size / 2, size / 2 * (1 - pad * 2), b);
    return c;
  }

  // 1200x630 link preview: the DAY WON wordmark with the coin as the O.
  function preview(b) {
    const W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.62);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#ecefff'); gr.addColorStop(1, '#c2d1ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const fs = 118, sp = fs * 0.25, r = fs * 0.84 / 2 * 1.08;
    g.font = `900 ${fs}px "Space Grotesk", Arial, sans-serif`; g.textBaseline = 'alphabetic';
    const parts = ['D', 'A', 'Y', ' ', 'W', 'O', 'N'];
    const wOf = ch => ch === 'O' ? r * 2 + fs * 0.06 : ch === ' ' ? fs * 0.3 : g.measureText(ch).width;
    const total = parts.reduce((a, ch, i) => a + wOf(ch) + (i < parts.length - 1 ? sp : 0), 0);
    let x = (W - total) / 2; const base = 300;
    g.fillStyle = '#0a0a0a';
    parts.forEach(ch => {
      if (ch === 'O') { g.save(); g.shadowColor = 'rgba(14,42,197,.45)'; g.shadowBlur = 26; g.shadowOffsetY = 10; coin(g, x + r, base - fs * 0.36, r, b); g.restore(); }
      else if (ch !== ' ') { g.fillStyle = '#0a0a0a'; g.font = `900 ${fs}px "Space Grotesk", Arial, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(ch, x, base); }
      x += wOf(ch) + sp;
    });
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#262626'; g.font = '600 46px Raleway, Arial, sans-serif'; g.fillText("Earn a chip for each day you're sober.", W / 2, 420);
    g.fillStyle = '#525252'; g.font = '500 24px "JetBrains Mono", monospace'; g.fillText('O N E   D A Y   A T   A   T I M E', W / 2, 490);
    return c;
  }

  window.DayWonBrand = { DEF, coin, icon, preview };
})();
