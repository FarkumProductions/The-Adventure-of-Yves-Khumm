'use strict';
/* =========================================================================
   BITMAP PIXEL FONT (5x7, proportional) — drawn on the low-res canvas
   Markup: ^word^ toggles highlight colour inside a string.
   ========================================================================= */
const Font = (() => {
  const chars = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~♥►▼▲◄★—♪×·';
  const D = [
    [0,0,0,0,0,0,0],[4,4,4,4,4,0,4],[10,10,0,0,0,0,0],[10,10,31,10,31,10,10],[4,15,20,14,5,30,4],[24,25,2,4,8,19,3],[12,18,20,8,21,18,13],[4,4,0,0,0,0,0],
    [2,4,8,8,8,4,2],[8,4,2,2,2,4,8],[0,4,21,14,21,4,0],[0,4,4,31,4,4,0],[0,0,0,0,0,4,8],[0,0,0,14,0,0,0],[0,0,0,0,0,0,4],[1,1,2,4,8,16,16],
    [14,17,19,21,25,17,14],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],[31,2,4,2,1,17,14],[2,6,10,18,31,2,2],[31,16,30,1,1,17,14],[6,8,16,30,17,17,14],[31,1,2,4,8,8,8],
    [14,17,17,14,17,17,14],[14,17,17,15,1,2,12],[0,0,4,0,0,4,0],[0,0,4,0,0,4,8],[2,4,8,16,8,4,2],[0,0,31,0,31,0,0],[8,4,2,1,2,4,8],[14,17,1,2,4,0,4],
    [14,17,1,13,21,21,14],[14,17,17,31,17,17,17],[30,17,17,30,17,17,30],[14,17,16,16,16,17,14],[28,18,17,17,17,18,28],[31,16,16,30,16,16,31],[31,16,16,30,16,16,16],[14,17,16,23,17,17,15],
    [17,17,17,31,17,17,17],[14,4,4,4,4,4,14],[7,2,2,2,2,18,12],[17,18,20,24,20,18,17],[16,16,16,16,16,16,31],[17,27,21,21,17,17,17],[17,17,25,21,19,17,17],[14,17,17,17,17,17,14],
    [30,17,17,30,16,16,16],[14,17,17,17,21,18,13],[30,17,17,30,20,18,17],[15,16,16,14,1,1,30],[31,4,4,4,4,4,4],[17,17,17,17,17,17,14],[17,17,17,17,17,10,4],[17,17,17,21,21,21,10],
    [17,17,10,4,10,17,17],[17,17,10,4,4,4,4],[31,1,2,4,8,16,31],[14,8,8,8,8,8,14],[16,16,8,4,2,1,1],[14,2,2,2,2,2,14],[4,10,17,0,0,0,0],[0,0,0,0,0,0,31],
    [8,4,0,0,0,0,0],[0,0,14,1,15,17,15],[16,16,22,25,17,17,30],[0,0,14,16,16,17,14],[1,1,13,19,17,17,15],[0,0,14,17,31,16,14],[6,9,8,28,8,8,8],[0,15,17,17,15,1,14],
    [16,16,22,25,17,17,17],[4,0,12,4,4,4,14],[2,0,6,2,2,18,12],[16,16,18,20,24,20,18],[12,4,4,4,4,4,14],[0,0,26,21,21,17,17],[0,0,22,25,17,17,17],[0,0,14,17,17,17,14],
    [0,0,30,17,30,16,16],[0,0,13,19,15,1,1],[0,0,22,25,16,16,16],[0,0,14,16,14,1,30],[8,8,28,8,8,9,6],[0,0,17,17,17,19,13],[0,0,17,17,17,10,4],[0,0,17,17,21,21,10],
    [0,0,17,10,4,10,17],[0,0,17,17,15,1,14],[0,0,31,2,4,8,31],[2,4,4,8,4,4,2],[4,4,4,4,4,4,4],[8,4,4,2,4,4,8],[0,0,8,21,2,0,0],
    [0,10,31,31,14,4,0],[8,12,14,15,14,12,8],[0,31,31,14,14,4,0],[0,4,14,14,31,31,0],[2,6,14,30,14,6,2],[4,4,31,14,14,27,17],[0,0,0,31,0,0,0],[4,6,5,4,12,28,8],[0,17,10,4,10,17,0],[0,0,0,4,0,0,0],
  ];
  const glyphs = {};
  chars.split('').forEach((ch, i) => {
    const rows = D[i] || D[0];
    let min = 5, max = -1;
    rows.forEach(r => { for (let c = 0; c < 5; c++) if (r & (16 >> c)) { min = Math.min(min, c); max = Math.max(max, c); } });
    if (max < 0) { min = 0; max = 1; }
    glyphs[ch] = { i, rows, min, w: max - min + 1 };
  });
  glyphs[' '].w = 2;
  const atlases = {};
  function atlas(color) {
    if (atlases[color]) return atlases[color];
    const [c, x] = U.makeCanvas(chars.length * 6, 7);
    x.fillStyle = color;
    chars.split('').forEach((ch, i) => {
      const g = glyphs[ch];
      g.rows.forEach((r, y) => { for (let cx = 0; cx < 5; cx++) if (r & (16 >> cx)) x.fillRect(i * 6 + cx, y, 1, 1); });
    });
    atlases[color] = c;
    return c;
  }
  const HL = '#ffd84a';
  function glyph(ch) { return glyphs[ch] || glyphs['?']; }
  function width(str, scale = 1) {
    let w = 0;
    for (const ch of String(str)) { if (ch === '^') continue; w += glyph(ch).w + 1; }
    return Math.max(0, w - 1) * scale;
  }
  // draw text; opts: {shadow, align:'left'|'center'|'right', scale, hl}
  function draw(ctx, str, x, y, color = '#ffffff', opts = {}) {
    str = String(str);
    const scale = opts.scale || 1;
    if (opts.align === 'center') x -= Math.floor(width(str, scale) / 2);
    else if (opts.align === 'right') x -= width(str, scale);
    x = Math.round(x); y = Math.round(y);
    if (opts.shadow) draw(ctx, str, x + scale, y + scale, typeof opts.shadow === 'string' ? opts.shadow : '#0c0814', { scale, hl: typeof opts.shadow === 'string' ? opts.shadow : '#0c0814' });
    let hl = false;
    let cx = x;
    for (const ch of str) {
      if (ch === '^') { hl = !hl; continue; }
      const g = glyph(ch);
      const a = atlas(hl ? (opts.hl || HL) : color);
      ctx.drawImage(a, g.i * 6 + g.min, 0, g.w, 7, cx, y, g.w * scale, 7 * scale);
      cx += (g.w + 1) * scale;
    }
    return cx - x;
  }
  // word-wrap to pixel width; preserves ^ markup across lines
  function wrap(str, maxW) {
    const out = [];
    let open = false;
    const push = line => { out.push((open ? '^' : '') + line); if (countHL(line) % 2) open = !open; };
    String(str).split('\n').forEach(para => {
      const words = para.split(' ');
      let line = '';
      words.forEach(wd => {
        const test = line ? line + ' ' + wd : wd;
        if (width(test) > maxW && line) { push(line); line = wd; }
        else line = test;
      });
      push(line);
    });
    return out;
  }
  function countHL(s) { let n = 0; for (const c of s) if (c === '^') n++; return n; }
  return { draw, width, wrap, HL };
})();
