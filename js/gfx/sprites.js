'use strict';
/* =========================================================================
   SPRITES — all artwork is generated in code as pixel art (auto-outlined).
   - Humanoids: parametric "look" → consistent proportions for every NPC
   - Creatures: palette grids
   - Bosses / icons / objects: procedural pixel drawing
   ========================================================================= */
const OUTLINE = '#140a1c';

class PixBuf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x |= 0; y |= 0; if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  clear(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = null; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  circle(cx, cy, r, c) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, c); }
  grid(rows, pal, ox = 0, oy = 0) {
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const ch = row[x]; if (ch !== '.' && pal[ch]) this.set(ox + x, oy + y, pal[ch]); } });
  }
  outline(c = OUTLINE) {
    const out = this.d.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.d[y * this.w + x]) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) out[y * this.w + x] = c;
    }
    this.d = out; return this;
  }
  flipX() { const n = new PixBuf(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) n.d[y * this.w + x] = this.d[y * this.w + (this.w - 1 - x)]; return n; }
  canvas() {
    const [c, x] = U.makeCanvas(this.w, this.h);
    for (let i = 0; i < this.d.length; i++) if (this.d[i]) { x.fillStyle = this.d[i]; x.fillRect(i % this.w, (i / this.w) | 0, 1, 1); }
    return c;
  }
}

const Sprites = (() => {
  const cache = {};
  function cached(key, fn) { return cache[key] || (cache[key] = fn()); }

  // tinted copy (hurt flash etc.)
  const tintCache = new WeakMap();
  function tint(canvas, color) {
    let m = tintCache.get(canvas);
    if (!m) { m = {}; tintCache.set(canvas, m); }
    if (m[color]) return m[color];
    const [c, x] = U.makeCanvas(canvas.width, canvas.height);
    x.drawImage(canvas, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    return (m[color] = c);
  }

  // ------------------------------------------------------------------
  // HUMANOID — 16x20 canvas, feet at row 18
  // look: {id, skin, hair, hairStyle, hat, hatColor, hatBand, shirt, shirt2,
  //        pants, shoes, beard, glasses, goggles, coat, dress, overalls, apron, sash}
  // ------------------------------------------------------------------
  function humanoid(L, dir, frame = 0, pose = 'stand', blink = false) {
    const key = ['H', L.id, dir, frame, pose, blink ? 1 : 0].join(':');
    return cached(key, () => {
      const pose2 = pose;
      if (pose2 === 'hold') dir = 'down';
      const side = dir === 'left' || dir === 'right';
      let b = new PixBuf(16, 20);
      const O = 4;
      const R = (x, y, w, h, c) => b.rect(x, y + O, w, h, c);
      const P = (x, y, c) => b.set(x, y + O, c);
      const skin = L.skin || '#f2c49a', skinS = U.shade(skin, 0.82);
      const hair = L.hair || '#5a3a20', hairS = U.shade(hair, 0.72), hairL = U.shade(hair, 1.3);
      const shirt = L.shirt || '#c03030', shirtS = U.shade(shirt, 0.72), shirtL = U.shade(shirt, 1.25);
      const acc = L.shirt2 || shirtL;
      const pants = L.pants || '#34406e', pantsS = U.shade(pants, 0.72);
      const shoes = L.shoes || '#3a2418';
      const eye = L.eye || '#1a1020';
      const hatC = L.hatColor || '#444', hatS = U.shade(hatC, 0.7);
      const style = L.hairStyle || 'short';
      const f = pose2 === 'stand' || pose2 === 'walk' ? frame : 0;
      // ---------------- LEGS ----------------
      if (L.dress || L.coat) {
        const sk = L.dress ? acc : shirt, skS = U.shade(sk, 0.75);
        if (!side) {
          R(4, 12, 8, 2, sk); R(4, 13, 8, 1, skS);
          if (L.coat) { b.clear(7, 13 + O); b.clear(8, 13 + O); R(7, 13, 2, 1, pantsS); }
          R(5, 14, 2, 1, shoes); R(9, 14, 2, 1, shoes);
          if (f === 1) { b.clear(9, 14 + O); b.clear(10, 14 + O); }
          if (f === 2) { b.clear(5, 14 + O); b.clear(6, 14 + O); }
        } else {
          R(5, 12, 6, 2, sk); R(5, 13, 6, 1, skS);
          if (f === 1) { R(4, 14, 2, 1, shoes); R(9, 14, 2, 1, shoes); }
          else if (f === 2) { R(6, 14, 3, 1, shoes); }
          else { R(5, 14, 2, 1, shoes); R(8, 14, 2, 1, shoes); }
        }
      } else if (!side) {
        R(5, 12, 6, 1, L.belt || pantsS);
        const leg = (x, raised) => { if (raised) { R(x, 13, 2, 1, shoes); } else { R(x, 13, 2, 1, pants); R(x, 14, 2, 1, shoes); } };
        leg(5, f === 2); leg(9, f === 1);
      } else {
        R(6, 12, 4, 1, L.belt || pantsS);
        if (f === 1) { R(5, 13, 2, 1, pants); R(4, 14, 2, 1, shoes); R(9, 13, 2, 1, pantsS); R(10, 14, 2, 1, shoes); }
        else if (f === 2) { R(7, 13, 2, 1, pants); R(6, 14, 3, 1, shoes); }
        else { R(6, 13, 4, 1, pants); R(5, 14, 2, 1, shoes); R(8, 14, 2, 1, shoes); }
      }
      // ---------------- BODY ----------------
      if (!side) {
        R(5, 8, 6, 4, shirt); R(10, 8, 1, 4, shirtS);
        if (dir === 'down') {
          if (L.overalls) { R(6, 10, 4, 2, pants); P(6, 8, pants); P(9, 8, pants); P(6, 9, pants); P(9, 9, pants); }
          else if (L.apron) { R(6, 9, 4, 3, '#f0ece0'); }
          else R(7, 8, 2, 3, acc);
          if (L.sash) { P(5, 8, L.sash); P(6, 9, L.sash); P(7, 10, L.sash); P(8, 11, L.sash); }
        } else if (L.overalls) { P(6, 8, pants); P(9, 8, pants); R(6, 9, 4, 3, pants); }
        // arms
        if (pose2 === 'hold') {
          R(3, 5, 2, 4, shirt); R(3, 3, 2, 2, skin);
          R(11, 5, 2, 4, shirtS); R(11, 3, 2, 2, skin);
        } else if ((pose2 === 'attack' || pose2 === 'interact') && dir === 'down') {
          R(4, 8, 1, 3, shirt); P(4, 11, skin);
          R(11, 8, 1, 4, shirtS); R(11, 12, 1, 1, skin); R(10, 12, 1, 1, skin);
        } else if ((pose2 === 'attack' || pose2 === 'interact') && dir === 'up') {
          R(4, 8, 1, 3, shirt); P(4, 11, skin);
          R(11, 5, 1, 4, shirtS); P(11, 4, skin);
        } else {
          const lh = f === 1 ? 10 : 11, rh = f === 2 ? 10 : 11;
          R(4, 8, 1, lh - 8, shirt); P(4, lh, skin);
          R(11, 8, 1, rh - 8, shirtS); P(11, rh, skin);
        }
      } else {
        R(6, 8, 5, 4, shirt); R(10, 8, 1, 4, shirtS);
        if (L.overalls) { R(6, 9, 3, 3, pants); }
        else if (L.apron) R(5, 9, 2, 3, '#f0ece0');
        else R(6, 8, 1, 3, acc);
        if (pose2 === 'attack' || pose2 === 'interact') { R(3, 9, 4, 1, shirtS); R(2, 9, 1, 1, skin); P(3, 10, skin); }
        else if (f === 1) { R(6, 8, 2, 2, shirtS); R(5, 10, 2, 1, skin); }
        else if (f === 2) { R(9, 8, 2, 2, shirtS); R(10, 10, 2, 1, skin); }
        else { R(8, 8, 2, 3, shirtS); R(8, 11, 2, 1, skin); }
      }
      // ---------------- HEAD ----------------
      const bald = style === 'bald';
      const topC = bald ? skin : hair;
      if (dir === 'down') {
        R(5, 1, 6, 1, topC); R(4, 2, 8, 2, topC);
        R(5, 4, 6, 3, skin); R(6, 7, 4, 1, skin);
        R(4, 4, 1, 2, bald ? skinS : hair); R(11, 4, 1, 2, bald ? skinS : hair);
        P(4, 6, skinS); P(11, 6, skinS);
        if (!bald) { P(6, 1, hairL); P(7, 1, hairL); P(5, 2, hairL); }
        else { R(4, 3, 1, 2, hair); R(11, 3, 1, 2, hair); P(6, 1, U.shade(skin, 1.15)); }
        if (style === 'fringe') { b.clear(7, 3 + O); P(7, 3, skin); P(8, 3, skin); }
        // eyes
        if (pose2 === 'hurt') { P(6, 5, eye); P(5, 5, eye); P(9, 5, eye); P(10, 5, eye); }
        else if (blink) { P(6, 5, skinS); P(9, 5, skinS); }
        else { P(6, 4, eye); P(6, 5, eye); P(9, 4, eye); P(9, 5, eye); }
        if (L.blush) { P(5, 6, L.blush); P(10, 6, L.blush); }
        if (L.mouth) P(8, 7, skinS);
      } else if (dir === 'up') {
        R(5, 1, 6, 1, topC); R(4, 2, 8, 5, topC); R(6, 7, 4, 1, skinS);
        if (bald) { R(4, 4, 8, 2, hair); }
        else { P(6, 1, hairL); P(7, 1, hairL); R(4, 6, 8, 1, hairS); }
      } else {
        R(5, 1, 6, 1, topC); R(4, 2, 8, 2, topC);
        R(4, 4, 4, 1, skin); R(3, 5, 5, 1, skin); R(4, 6, 5, 1, skin); R(5, 7, 4, 1, skin);
        R(8, 4, 4, 2, bald ? skin : hair); P(8, 5, skinS); R(9, 6, 2, 1, bald ? skinS : hair);
        if (bald) { R(9, 3, 3, 2, hair); }
        else { P(6, 1, hairL); P(5, 2, hairL); }
        if (pose2 === 'hurt') { P(5, 5, eye); P(4, 5, eye); }
        else if (blink) P(5, 5, skinS);
        else { P(5, 4, eye); P(5, 5, eye); }
        if (L.blush) P(5, 6, L.blush);
      }
      // hair styles
      if (style === 'spiky') {
        if (dir === 'down' || dir === 'up') { P(5, 0, hair); P(7, 0, hair); P(9, 0, hair); P(10, 0, hairS); P(4, 1, hair); P(11, 1, hair); P(3, 2, hair); P(12, 2, hairS); }
        else { P(6, 0, hair); P(9, 0, hair); P(11, 1, hair); P(12, 2, hair); P(12, 3, hairS); }
      } else if (style === 'long' || style === 'ponytail') {
        if (dir === 'down') { R(4, 6, 1, 4, hair); R(11, 6, 1, 4, hairS); P(3, 4, hair); P(12, 4, hairS); }
        else if (dir === 'up') { R(5, 7, 6, 3, hair); R(10, 7, 1, 3, hairS); if (style === 'ponytail') R(7, 10, 2, 2, hairS); }
        else { R(9, 6, 3, 4, hair); P(11, 6, hairS); if (style === 'ponytail') { R(12, 5, 1, 4, hairS); } }
      } else if (style === 'bun') {
        if (dir === 'side' || side) { R(10, -1, 3, 3, hair); P(11, -1, hairL); }
        else { R(6, -1, 4, 2, hair); P(7, -1, hairL); }
      } else if (style === 'afro') {
        if (!side) { R(3, -1, 10, 4, hair); R(2, 1, 12, 3, hair); P(5, -1, hairL); P(6, -1, hairL); if (dir === 'down') { R(2, 4, 2, 2, hair); R(12, 4, 2, 2, hairS); } else R(2, 4, 12, 3, hair); }
        else { R(4, -1, 9, 4, hair); R(8, 3, 5, 4, hair); P(6, -1, hairL); }
      }
      // hats
      const hat = L.hat;
      if (hat === 'cap') {
        R(4, 1, 8, 2, hatC); P(6, 1, U.shade(hatC, 1.3));
        if (dir === 'down') R(3, 3, 10, 1, hatS);
        else if (side) R(2, 3, 5, 1, hatS);
      } else if (hat === 'tophat') {
        R(5, -3, 6, 5, hatC); R(5, 0, 6, 1, L.hatBand || '#c03030'); R(3, 2, 10, 1, hatS);
      } else if (hat === 'hood') {
        if (dir === 'down') { R(4, 1, 8, 3, hatC); R(3, 2, 2, 6, hatC); R(11, 2, 2, 6, hatS); P(5, 1, U.shade(hatC, 1.2)); }
        else if (dir === 'up') { R(4, 1, 8, 8, hatC); R(3, 2, 10, 6, hatC); R(11, 2, 2, 6, hatS); }
        else { R(4, 1, 8, 3, hatC); R(8, 1, 5, 8, hatC); R(11, 3, 2, 5, hatS); }
      } else if (hat === 'bandana') {
        R(4, 2, 8, 2, hatC); if (dir !== 'down') { R(side ? 11 : 7, 4, 2, 2, hatS); }
      } else if (hat === 'beanie') {
        R(4, 0, 8, 3, hatC); R(4, 3, 8, 1, hatS); P(7, -1, U.shade(hatC, 1.3)); P(8, -1, U.shade(hatC, 1.3));
      } else if (hat === 'captain') {
        R(4, 0, 8, 3, hatC); R(3, 2, 10, 1, '#f0f0f0'); if (dir === 'down') R(4, 3, 8, 1, '#202030'); P(7, 1, '#f0d040');
      }
      // accessories
      if (L.goggles && dir !== 'up') {
        if (dir === 'down') { R(4, 3, 8, 1, '#3a2a20'); R(5, 3, 2, 1, '#7fe0ff'); R(9, 3, 2, 1, '#7fe0ff'); }
        else { R(4, 3, 8, 1, '#3a2a20'); R(4, 3, 2, 1, '#7fe0ff'); }
      }
      if (L.glasses && dir !== 'up') {
        const gc = L.glasses === true ? '#d8f0ff' : L.glasses;
        if (dir === 'down') { R(5, 4, 6, 1, '#20202a'); P(5, 5, gc); P(6, 5, eye); P(9, 5, eye); P(10, 5, gc); P(7, 5, '#20202a'); P(8, 5, '#20202a'); }
        else { R(3, 4, 4, 1, '#20202a'); P(4, 5, gc); P(5, 5, eye); }
      }
      if (L.beard && dir !== 'up') {
        if (dir === 'down') { R(5, 6, 6, 2, L.beard); R(6, 8, 4, 1, L.beard); P(7, 6, skinS); P(8, 6, skinS); }
        else { R(4, 6, 5, 2, L.beard); P(5, 8, L.beard); }
      }
      if (L.mustache && dir !== 'up') { if (dir === 'down') R(6, 6, 4, 1, L.mustache); else R(3, 6, 3, 1, L.mustache); }
      b.outline();
      if (dir === 'right') b = b.flipX();
      return b.canvas();
    });
  }

  // ------------------------------------------------------------------
  // CREATURE GRIDS
  // ------------------------------------------------------------------
  const G = {
    slimeA: ['................', '................', '................', '................', '................',
      '......aaaa......', '....aaaaaaaa....', '...aabaaaaaaa...', '..aabbaaaaaaaa..', '..aaaawaaawaaa..', '..aaaakaaakaaa..', '..aaaaaaaaaaaa..', '..daaaaaaaaaad..', '...dddddddddd...'],
    slimeB: ['................', '................', '................', '......aaaa......', '.....aaaaaa.....', '....aabaaaaa....', '....abbaaaaa....', '...aaaaaaaaaa...',
      '...aaawaawaaa...', '...aaakaakaaa...', '...aaaaaaaaaa...', '...aaaaaaaaaa...', '...daaaaaaaad...', '....dddddddd....'],
    batA: ['................', '.d............d.', '.dd..........dd.', '.ddd..a..a..ddd.', '..ddd.aaaa.ddd..', '..dddaaaaaaddd..', '...ddawaawadd...', '....aakaakaa....', '.....aaaaaa.....', '......a..a......'],
    batB: ['................', '................', '................', '......a..a......', '......aaaa......', '....aaaaaaaa....', '..ddaawaawaadd..', '.dddaakaakaaddd.', '.ddd.aaaaaa.ddd.', '..d...a..a...d..'],
    bugA: ['................', '................', '......dddd......', '.....dbbbbd.....', '....dbbabbbd....', '...dbbaabbbbd...', '.l.dbaabbbbbd.l.', '..ldbbbbbbbbdl..', '.l.dbbbbbbbbd.l.', '...dddddddddd...', '..ldhhhhhhhhdl..', '....dhwhhwhd....', '.....dhhhhd.....', '......dyyd......', '.......yy.......'],
    bugB: ['................', '................', '......dddd......', '.....dbbbbd.....', '....dbbabbbd....', '...dbbaabbbbd...', 'l..dbaabbbbbd..l', '.l.dbbbbbbbbd.l.', '..ldbbbbbbbbdl..', '...dddddddddd...', '.l.dhhhhhhhhd.l.', '....dhwhhwhd....', '.....dhhhhd.....', '......dyyd......', '.......yy.......'],
    plantA: ['................', '......gggg......', '.....gGGGGg.....', '....gGmmmmGg....', '....gmkmmkmg....', '....gmmmmmmg....', '....gGmoomGg....', '.....gGGGGg.....', '......gssg......', '..ll...ss...ll..', '.lLLl..ss..lLLl.', '..lLLl.ss.lLLl..', '...lll.ss.lll...', '.....dssssd.....'],
    plantB: ['................', '......gggg......', '.....gGGGGg.....', '....gGmmmmGg....', '....gmkmmkmg....', '....gmooooomg...', '....gGooooGg....', '.....gGGGGg.....', '......gssg......', '..ll...ss...ll..', '.lLLl..ss..lLLl.', '..lLLl.ss.lLLl..', '...lll.ss.lll...', '.....dssssd.....'],
    chickA: ['................', '................', '................', '....rr..........', '...wwww.........', '..ywkwww........', '...wwwww....w...', '....wwwwwwwww...', '....wwwwwwwgw...', '.....wwwwwww....', '......wwwww.....', '......y...y.....', '......y...y.....'],
    chickB: ['................', '................', '................', '....rr..........', '...wwww.........', '..ywkwww........', '...wwwww....w...', '....wwwwwwwww...', '....wwwwwwwgw...', '.....wwwwwww....', '......wwwww.....', '......y..y......', '.....y....y.....'],
  };
  const PAL = {
    slime: { a: '#9a4ad0', b: '#e4b8ff', d: '#5a2090', w: '#ffffff', k: '#1a0a2a' },
    slime2: { a: '#d04a8a', b: '#ffc0e0', d: '#802050', w: '#ffffff', k: '#1a0a2a' },
    bat: { a: '#5a3a7a', d: '#3a2050', w: '#ffffff', k: '#ff3050' },
    bug: { b: '#a03a2a', a: '#e07050', d: '#401010', h: '#3a2a2a', w: '#ffe060', y: '#e8d8a0', l: '#2a1a10' },
    plant: { g: '#5a2070', G: '#8a40a0', m: '#c070d0', k: '#ffff60', o: '#200818', s: '#3a7a30', l: '#2f7a2f', L: '#5ab04a', d: '#5a3a20' },
    chick: { w: '#f8f4ec', r: '#e03030', y: '#f0a020', k: '#101010', g: '#d8d0c0' },
  };
  function creature(name, pal, palName, flip = false) {
    return cached('C:' + name + palName + (flip ? 'f' : ''), () => {
      let b = new PixBuf(16, 16);
      b.grid(G[name], pal);
      b.outline();
      if (flip) b = b.flipX();
      return b.canvas();
    });
  }
  // rotated variant of a down-facing canvas
  function rotated(canvas, dir, key) {
    if (dir === 'down') return canvas;
    return cached('rot:' + key + dir, () => {
      const [c, x] = U.makeCanvas(canvas.width, canvas.height);
      x.translate(c.width / 2, c.height / 2);
      x.rotate({ up: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[dir]);
      x.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
      return c;
    });
  }

  // ------------------------------------------------------------------
  // BOSS: GLUMBO, THE GULEP MOUND (48x40)
  // state: 'normal' | 'hard' | 'stun' | 'angry'
  // ------------------------------------------------------------------
  function glumbo(state, frame) {
    return cached('glumbo:' + state + frame, () => {
      const W = 48, H = 40;
      const b = new PixBuf(W, H);
      const angry = state === 'angry' || state === 'angryhard';
      const pal = angry ? ['#5a1040', '#9a2a6a', '#d04a90', '#ff9ad0'] : ['#3a1060', '#6a2a9a', '#9a4ad0', '#e4b8ff'];
      const cx = 24, cy = 24, rx = 21 + (frame ? 1 : 0), ry = 14 - (frame ? 1 : 0);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const top = y < cy ? dy * 1.25 : dy;
        if (dx * dx + top * top <= 1) {
          const l = -dx * 0.5 - top * 0.8;
          const idx = l > 0.55 ? 3 : l > 0.0 ? 2 : l > -0.55 ? 1 : 0;
          b.set(x, y, pal[idx]);
        }
      }
      // drips & crown blobs
      [[10, 14], [17, 10], [24, 9], [31, 10], [38, 14]].forEach(([x, y], i) => b.circle(x, y + (frame && i % 2 ? 1 : 0), 2, pal[2]));
      [[12, 36], [20, 37], [30, 37], [37, 36]].forEach(([x, y]) => { b.set(x, y, pal[1]); b.set(x, y + 1, pal[1]); });
      // eyes
      const eyeY = 20;
      const eye = (ex) => {
        if (state === 'stun') {
          b.rect(ex - 2, eyeY - 2, 5, 5, '#ffffff');
          b.set(ex - 1, eyeY - 1, '#1a0a2a'); b.set(ex, eyeY, '#1a0a2a'); b.set(ex + 1, eyeY + 1, '#1a0a2a'); b.set(ex + 1, eyeY - 1, '#1a0a2a'); b.set(ex - 1, eyeY + 1, '#1a0a2a');
        } else {
          b.rect(ex - 2, eyeY - 3, 5, 6, '#ffffff');
          b.rect(ex - 1, eyeY - 1, 3, 3, angry ? '#ff2040' : '#1a0a2a');
          b.set(ex - 1, eyeY - 1, '#ffffff');
          if (angry) { b.line(ex - 3, eyeY - 5, ex + 2, eyeY - 3, '#1a0a2a'); }
        }
      };
      eye(17); eye(31);
      // mouth
      if (state === 'stun') b.line(19, 29, 29, 29, '#1a0a2a');
      else { b.rect(18, 27, 12, 3, '#1a0a2a'); b.rect(20, 28, 8, 2, angry ? '#ff4060' : '#c03070'); b.set(19, 27, '#ffffff'); b.set(28, 27, '#ffffff'); }
      // hard shell glints
      if (state === 'hard' || state === 'angryhard') {
        b.line(8, 18, 14, 12, '#ffffff'); b.line(9, 20, 16, 13, '#ffffffaa'.slice(0, 7));
        b.line(34, 12, 40, 18, '#ffffff');
      }
      b.outline();
      return b.canvas();
    });
  }

  // ------------------------------------------------------------------
  // MINIBOSS: THORNBUG KNIGHT (24x24, facing down; rotate for others)
  // ------------------------------------------------------------------
  function thornKnight(state, frame) {
    return cached('tk:' + state + frame, () => {
      const b = new PixBuf(24, 24);
      const shell = state === 'flip' ? '#e0c080' : '#7a2a3a', shellL = state === 'flip' ? '#fff0c0' : '#c04a5a', shellD = state === 'flip' ? '#a08050' : '#401018';
      // legs
      const lo = frame ? 1 : 0;
      [[3, 8 + lo], [2, 12 - lo], [3, 16 + lo], [20, 8 - lo], [21, 12 + lo], [20, 16 - lo]].forEach(([x, y]) => b.rect(x, y, 2, 2, '#2a1a10'));
      // body
      for (let y = 3; y < 21; y++) for (let x = 4; x < 20; x++) {
        const dx = (x - 11.5) / 8, dy = (y - 11) / 9;
        if (dx * dx + dy * dy <= 1) b.set(x, y, dx < -0.3 && dy < 0 ? shellL : dx > 0.4 ? shellD : shell);
      }
      if (state !== 'flip') {
        b.line(11, 3, 11, 15, shellD); b.line(12, 3, 12, 15, shellD);
        // shield (front) plate
        b.rect(6, 15, 12, 5, '#8a8a9a'); b.rect(7, 16, 10, 3, '#c8c8d8'); b.rect(11, 15, 2, 5, '#6a6a7a');
        b.set(8, 17, '#ffffff');
        // eyes peeking above shield
        b.rect(8, 13, 2, 2, state === 'windup' ? '#ff3030' : '#ffe060'); b.rect(14, 13, 2, 2, state === 'windup' ? '#ff3030' : '#ffe060');
        // horn
        b.rect(11, 20, 2, 3, '#e8d8a0'); b.set(11, 23, '#e8d8a0');
      } else {
        // belly up, legs flailing
        for (let i = 0; i < 4; i++) b.line(7, 6 + i * 3, 16, 6 + i * 3, '#c0a060');
        b.rect(8, 2, 8, 2, '#2a1a10');
      }
      b.outline();
      return b.canvas();
    });
  }

  // ------------------------------------------------------------------
  // ICONS (16x16)
  // ------------------------------------------------------------------
  function icon(name) {
    return cached('I:' + name, () => {
      const b = new PixBuf(16, 16);
      const g = (rows, pal) => b.grid(rows, pal);
      switch (name) {
        case 'sword':
          for (let i = 0; i < 9; i++) { b.set(5 + i, 10 - i, '#ffffff'); b.set(6 + i, 10 - i, '#b8c8e0'); b.set(6 + i, 11 - i, '#7888a8'); }
          b.set(14, 2, '#ffffff'); b.set(15, 1, '#ffffff');
          b.line(2, 8, 7, 13, '#f0c040'); b.line(3, 8, 8, 13, '#c09020');
          b.line(2, 13, 4, 11, '#8a5a2a'); b.set(1, 14, '#f0c040'); b.set(2, 14, '#f0c040');
          break;
        case 'boomerang':
          g(['................', '................', '..aaa...........', '..abba..........', '...abba.........', '....abba........', '.....abbaa......', '......abbbaaaa..', '......abbbbbbba.', '.....abbaaaaaa..', '....abba........', '...abba.........', '..abba..........', '..aaa...........'],
            { a: '#5a2090', b: '#b870f0' });
          b.set(7, 8, '#7fffa0'); b.set(8, 8, '#7fffa0');
          break;
        case 'heart': case 'heart_container':
          g(['................', '................', '...aaa....aaa...', '..abbaa..abbaa..', '.abwbaaaaaaaaaa.', '.abbaaaaaaaaaaa.', '.aaaaaaaaaaaaaa.', '.aaaaaaaaaaaaad.', '..aaaaaaaaaaad..', '...aaaaaaaaad...', '....aaaaaaad....', '.....aaaaad.....', '......aaad......', '.......ad.......'],
            { a: '#e8283c', b: '#ff8090', w: '#ffffff', d: '#a01828' });
          if (name === 'heart_container') { b.set(3, 4, '#ffe060'); b.set(12, 3, '#ffe060'); }
          break;
        case 'heartpiece':
          g(['................', '................', '...aaa..........', '..abbaa.........', '.abwbaaa........', '.abbaaaa........', '.aaaaaaa........', '.aaaaaaa........', '..aaaaaa........', '...aaaaa........', '....aaaa........', '.....aaa........', '......aa........', '.......a........'],
            { a: '#e8283c', b: '#ff8090', w: '#ffffff' });
          b.line(8, 4, 8, 13, '#ffd84a');
          break;
        case 'key':
          b.circle(5, 5, 3, '#f0c040'); b.rect(4, 4, 3, 3, null); b.clear(5, 5); b.clear(4, 5); b.clear(5, 4); b.clear(6, 5); b.clear(5, 6);
          b.line(7, 7, 13, 13, '#f0c040'); b.line(8, 7, 14, 13, '#c09020'); b.rect(10, 12, 2, 2, '#f0c040'); b.rect(12, 10, 2, 2, '#f0c040');
          break;
        case 'farkle': case 'farkle5': case 'farkle20': {
          const c = name === 'farkle' ? ['#f0c040', '#fff0a0', '#a07010'] : name === 'farkle5' ? ['#40a0f0', '#c0e8ff', '#1050a0'] : ['#f04060', '#ffc0d0', '#a01030'];
          b.circle(8, 8, 5, c[0]); b.circle(7, 7, 2, c[1]);
          b.rect(7, 5, 3, 1, c[2]); b.rect(7, 5, 1, 6, c[2]); b.rect(7, 8, 2, 1, c[2]);
          break;
        }
        case 'tonic':
          g(['................', '......kkkk......', '......cccc......', '.......gg.......', '.......gg.......', '......gppg......', '.....gpwppg.....', '....gpwpppg.....', '....gppppppg....', '....gpppppdg....', '....gppppddg....', '.....gpdddg.....', '......gggg......'],
            { k: '#8a5a2a', c: '#c8a070', g: '#d8f0ff', p: '#b050e0', w: '#f0d0ff', d: '#7020a0' });
          break;
        case 'stew':
          g(['................', '................', '.....w..w.......', '......w..w......', '.....w..w.......', '................', '..ssssssssssss..', '..sbbbbbbbbbbs..', '...sbbcbbbcbs...', '...wwwwwwwwww...', '....wwwwwwww....', '.....dwwwwd.....', '......dddd......'],
            { w: '#f0ece0', s: '#c87040', b: '#8a4020', c: '#e0a040', d: '#a09890' });
          break;
        case 'goo':
          g(['................', '................', '................', '.......aa.......', '......abba......', '.....abbbaa.....', '....aabaaaaa....', '...aaaaaaaaaa...', '...aaaaaaaaaa...', '..aaaaaaaaaaad..', '..daaaaaaaaadd..', '...dddddddddd...'],
            { a: '#9a4ad0', b: '#e4b8ff', d: '#5a2090' });
          break;
        case 'fragment':
          g(['................', '........a.......', '.......aba......', '.......abba.....', '......abwba.....', '......abbbca....', '.....abbbbca....', '.....abbbcca....', '....abbbbcca....', '....abbbccca....', '.....abbcca.....', '......abca......', '.......aa.......'],
            { a: '#3a1060', b: '#c070ff', w: '#ffffff', c: '#7030c0' });
          break;
        case 'ball':
          b.circle(8, 8, 5, '#e03030'); b.circle(6, 6, 2, '#ff8080'); b.line(3, 9, 13, 9, '#ffffff');
          break;
        case 'letter':
          b.rect(2, 4, 12, 9, '#f0ece0'); b.line(2, 4, 8, 9, '#b0a890'); b.line(13, 4, 8, 9, '#b0a890'); b.rect(7, 8, 2, 2, '#e03030');
          break;
        case 'shanty':
          b.rect(3, 2, 10, 12, '#e8d8a8'); b.rect(2, 2, 12, 1, '#c8a870'); b.rect(2, 13, 12, 1, '#c8a870');
          for (let i = 0; i < 4; i++) b.line(5, 5 + i * 2, 11, 5 + i * 2, '#6a4a2a');
          b.set(10, 4, '#1a1a1a'); b.set(10, 3, '#1a1a1a'); b.set(9, 5, '#1a1a1a');
          break;
        case 'jacket':
          g(['................', '...aaa....aaa...', '..aabaa..aabaa..', '.aaabaaaaaabaaa.', '.aaaabwwwwbaaaa.', '.aa.abwwwwba.aa.', '.aa.abwwwwba.aa.', '.aa.abwwwwba.aa.', '.dd.abwwwwba.dd.', '....abaaaaba....', '....abaaaaba....', '....aaaaaaaa....'],
            { a: '#8a3ab0', b: '#c070e0', w: '#40e0d0', d: '#f2c49a' });
          break;
        case 'hammer':
          b.rect(3, 2, 10, 5, '#8a8a9a'); b.rect(3, 2, 10, 1, '#c8c8d8'); b.rect(7, 7, 2, 8, '#8a5a2a'); b.rect(12, 3, 2, 3, '#f0c040');
          break;
        case 'lantern':
          b.rect(6, 1, 4, 2, '#6a6a7a'); b.rect(4, 3, 8, 10, '#3a3a4a'); b.rect(5, 4, 6, 8, '#d080ff'); b.rect(6, 5, 2, 4, '#ffffff'); b.rect(5, 13, 6, 2, '#6a6a7a');
          break;
        case 'grapple':
          b.rect(2, 9, 8, 4, '#5a6a7a'); b.rect(9, 8, 3, 6, '#3a4a5a'); b.line(12, 10, 15, 7, '#c8c8d8'); b.line(12, 11, 15, 14, '#c8c8d8'); b.rect(3, 13, 2, 2, '#8a5a2a');
          break;
        case 'flame':
          b.rect(2, 8, 9, 4, '#a04020'); b.rect(10, 7, 3, 6, '#5a5a6a'); b.circle(5, 6, 2, '#ff9030'); b.set(5, 3, '#ffe060'); b.rect(3, 12, 2, 3, '#3a3a4a');
          break;
        case 'boots':
          b.rect(3, 3, 4, 9, '#8a6a3a'); b.rect(3, 11, 7, 3, '#6a4a2a'); b.rect(9, 3, 4, 9, '#8a6a3a'); b.rect(9, 11, 6, 3, '#6a4a2a'); b.rect(3, 4, 4, 1, '#f0c040'); b.rect(9, 4, 4, 1, '#f0c040');
          break;
        case 'shifter':
          b.circle(8, 8, 6, '#2a1a40'); b.circle(8, 8, 4, '#9a4ad0'); b.circle(8, 8, 2, '#40e0d0'); b.set(8, 8, '#ffffff'); b.line(8, 0, 8, 2, '#f0c040'); b.line(8, 14, 8, 16, '#f0c040');
          break;
        case 'book':
          b.rect(3, 2, 10, 12, '#1a1a1a'); b.rect(4, 3, 8, 10, '#2a2a2a'); b.rect(12, 3, 1, 10, '#e8e0d0'); b.rect(6, 6, 4, 1, '#c8c8c8');
          break;
        case 'cog':
          b.circle(8, 8, 6, '#c8a040'); b.circle(8, 8, 3, '#8a6a20'); b.circle(8, 8, 1, null);
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; b.rect(8 + Math.round(Math.cos(a) * 7) - 1, 8 + Math.round(Math.sin(a) * 7) - 1, 2, 2, '#c8a040'); }
          b.set(6, 5, '#f0d880'); b.rect(7, 7, 2, 2, null); b.clear(7, 7); b.clear(8, 7); b.clear(7, 8); b.clear(8, 8);
          break;
        case 'crest':
          b.circle(8, 8, 6, '#e0b040'); b.circle(8, 8, 4, '#2a1a44'); for (let i = 0; i < 10; i++) { const a = i * 0.6; b.set(8 + Math.round(Math.cos(a) * (i / 3)), 8 + Math.round(Math.sin(a) * (i / 3)), i % 2 ? '#40e0d0' : '#c070ff'); }
          b.line(8, 2, 8, 14, '#e0b040');
          break;
        case 'thread':
          for (let i = 0; i < 12; i++) b.set(3 + i, 8 + Math.round(Math.sin(i * 0.9) * 3), i % 2 ? '#40e0d0' : '#c070ff');
          b.circle(4, 8, 2, '#8a3ab0'); b.set(4, 7, '#ffffff');
          break;
        case 'neon':
          b.rect(3, 2, 10, 12, '#2a1a3a'); b.rect(5, 4, 2, 8, '#ff60c0'); b.rect(5, 4, 6, 2, '#ff60c0'); b.rect(5, 7, 4, 2, '#ff60c0'); b.set(6, 5, '#ffe0f0');
          break;
        case 'pepper':
          b.rect(7, 1, 2, 3, '#3a8a3a'); b.circle(8, 8, 4, '#8a3ab0'); b.rect(6, 9, 4, 5, '#8a3ab0'); b.rect(7, 13, 2, 2, '#6a2a90'); b.set(6, 6, '#e0b0ff');
          break;
        case 'crystalball':
          b.rect(4, 12, 8, 3, '#8a6a3a'); b.circle(8, 7, 5, '#a0e8ff'); b.circle(8, 7, 3, '#c070ff'); b.set(6, 4, '#ffffff'); b.set(7, 4, '#ffffff');
          break;
        case 'page':
          b.rect(3, 2, 10, 12, '#f0ece0'); b.rect(3, 2, 10, 1, '#c8c0a8'); for (let i = 0; i < 4; i++) b.rect(5, 5 + i * 2, 6 - (i % 2) * 2, 1, '#3a5aa0'); b.rect(10, 11, 2, 2, '#c03030'); b.set(12, 3, '#c8c0a8');
          break;
        case 'lamb':
          b.circle(8, 9, 5, '#f0e8ff'); b.circle(6, 7, 2, '#ffffff'); b.circle(11, 8, 2, '#e4d8ff'); b.rect(11, 9, 4, 3, '#3a2a3a'); b.set(13, 10, '#c070ff');
          b.rect(5, 13, 1, 2, '#3a2a3a'); b.rect(10, 13, 1, 2, '#3a2a3a');
          break;
        case 'cap':
          b.circle(8, 8, 6, '#c03a30'); b.circle(8, 8, 4, '#e8e0c8'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b.set(8 + Math.round(Math.cos(a) * 7), 8 + Math.round(Math.sin(a) * 7), '#a02a20'); }
          b.rect(6, 6, 4, 1, '#9a4ad0'); b.rect(6, 8, 4, 1, '#9a4ad0'); b.rect(6, 10, 4, 1, '#9a4ad0');
          break;
        case 'ring':
          b.circle(8, 9, 5, '#d8d8e8'); b.circle(8, 9, 3, null); for (let y = 7; y <= 11; y++) for (let x = 6; x <= 10; x++) if ((x - 8) ** 2 + (y - 9) ** 2 <= 7) b.clear(x, y);
          b.rect(7, 2, 3, 3, '#40e0d0'); b.set(7, 2, '#ffffff');
          break;
        case 'nightpass':
          b.rect(2, 3, 12, 10, '#d0f0e8'); b.rect(2, 3, 12, 3, '#2a8a8a'); b.rect(4, 8, 4, 4, '#ff60c0'); b.rect(9, 8, 4, 1, '#3a3a3a'); b.rect(9, 10, 3, 1, '#3a3a3a'); b.rect(12, 1, 1, 3, '#8a8a94');
          break;
        case 'pass':
          b.rect(2, 3, 12, 10, '#e8e0c8'); b.rect(2, 3, 12, 3, '#c04030'); b.rect(4, 8, 4, 4, '#6a6e78'); b.rect(9, 8, 4, 1, '#3a3a3a'); b.rect(9, 10, 3, 1, '#3a3a3a'); b.rect(12, 1, 1, 3, '#8a8a94');
          break;
        case 'parts':
          b.rect(2, 5, 12, 10, '#8a5a2a'); b.rect(2, 5, 12, 2, '#b07838'); b.circle(6, 4, 3, '#c8a040'); b.rect(9, 1, 3, 6, '#6a6e78'); b.rect(8, 1, 5, 1, '#9aa0aa'); b.rect(5, 9, 6, 1, '#5a3a1e');
          break;
        case 'jar': case 'seam':
          b.rect(5, 1, 6, 2, '#8a8a9a'); b.rect(4, 3, 8, 1, '#5a5a6a');
          b.rect(3, 4, 10, 11, '#c8e8f0'); b.rect(4, 5, 8, 9, name === 'seam' ? '#2a1040' : '#e8f8ff');
          if (name === 'seam') { b.line(8, 5, 7, 8, '#c070ff'); b.line(7, 8, 9, 11, '#40e0d0'); b.line(9, 11, 8, 13, '#c070ff'); b.set(6, 6, '#ffffff'); }
          else b.rect(5, 5, 1, 6, '#ffffff');
          break;
        case 'crest':
          b.circle(8, 8, 6, '#e0b040'); b.circle(8, 8, 4, '#2a1a44'); for (let i = 0; i < 10; i++) { const a = i * 0.6; b.set(8 + Math.round(Math.cos(a) * (i / 3)), 8 + Math.round(Math.sin(a) * (i / 3)), i % 2 ? '#40e0d0' : '#c070ff'); }
          b.line(8, 2, 8, 14, '#e0b040');
          break;
        case 'thread':
          for (let i = 0; i < 12; i++) b.set(3 + i, 8 + Math.round(Math.sin(i * 0.9) * 3), i % 2 ? '#40e0d0' : '#c070ff');
          b.circle(4, 8, 2, '#8a3ab0'); b.set(4, 7, '#ffffff');
          break;
        case 'neon':
          b.rect(3, 2, 10, 12, '#2a1a3a'); b.rect(5, 4, 2, 8, '#ff60c0'); b.rect(5, 4, 6, 2, '#ff60c0'); b.rect(5, 7, 4, 2, '#ff60c0'); b.set(6, 5, '#ffe0f0');
          break;
        case 'pepper':
          b.rect(7, 1, 2, 3, '#3a8a3a'); b.circle(8, 8, 4, '#8a3ab0'); b.rect(6, 9, 4, 5, '#8a3ab0'); b.rect(7, 13, 2, 2, '#6a2a90'); b.set(6, 6, '#e0b0ff');
          break;
        case 'crystalball':
          b.rect(4, 12, 8, 3, '#8a6a3a'); b.circle(8, 7, 5, '#a0e8ff'); b.circle(8, 7, 3, '#c070ff'); b.set(6, 4, '#ffffff'); b.set(7, 4, '#ffffff');
          break;
        case 'page':
          b.rect(3, 2, 10, 12, '#f0ece0'); b.rect(3, 2, 10, 1, '#c8c0a8'); for (let i = 0; i < 4; i++) b.rect(5, 5 + i * 2, 6 - (i % 2) * 2, 1, '#3a5aa0'); b.rect(10, 11, 2, 2, '#c03030'); b.set(12, 3, '#c8c0a8');
          break;
        case 'lamb':
          b.circle(8, 9, 5, '#f0e8ff'); b.circle(6, 7, 2, '#ffffff'); b.circle(11, 8, 2, '#e4d8ff'); b.rect(11, 9, 4, 3, '#3a2a3a'); b.set(13, 10, '#c070ff');
          b.rect(5, 13, 1, 2, '#3a2a3a'); b.rect(10, 13, 1, 2, '#3a2a3a');
          break;
        case 'cap':
          b.rect(3, 6, 10, 5, '#3060c0'); b.rect(2, 10, 13, 2, '#2040a0'); b.rect(5, 7, 3, 2, '#6090f0');
          break;
        default:
          b.rect(4, 4, 8, 8, '#888');
      }
      b.outline();
      return b.canvas();
    });
  }
  // HUD heart (9x8): kind 'full'|'half'|'empty'
  function hudHeart(kind) {
    return cached('hh:' + kind, () => {
      const rows = ['.aa..aa..', 'abwaabaa.', 'abaaaaaa.', 'aaaaaaaa.', '.aaaaaa..', '..aaaa...', '...aa....'];
      const b = new PixBuf(10, 9);
      const full = { a: '#e8283c', b: '#ff8090', w: '#ffffff' }, empty = { a: '#3a2030', b: '#4a3040', w: '#4a3040' };
      rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch === '.') continue; const p = kind === 'full' || (kind === 'half' && x < 4) ? full : empty; b.set(x + 1, y + 1, p[ch]); } });
      b.outline('#100810');
      return b.canvas();
    });
  }

  // ------------------------------------------------------------------
  // OBJECT SPRITES
  // ------------------------------------------------------------------
  function object(name, v = 0) {
    return cached('O:' + name + v, () => {
      const b = new PixBuf(16, 16);
      switch (name) {
        case 'chest': {
          const big = v >= 2, open = v % 2 === 1;
          const wood = big ? '#5a3a8a' : '#a0602a', woodL = big ? '#8a5ac0' : '#d08a40', band = big ? '#f0c040' : '#6a6a7a';
          if (!open) {
            b.rect(1, 4, 14, 11, wood); b.rect(1, 4, 14, 4, woodL); b.rect(1, 8, 14, 1, U.shade(wood, 0.6));
            b.rect(1, 4, 1, 11, band); b.rect(14, 4, 1, 11, band); b.rect(7, 7, 2, 3, '#f0c040'); b.set(7, 9, '#2a1a10');
          } else {
            b.rect(1, 2, 14, 4, U.shade(wood, 0.7)); b.rect(1, 6, 14, 9, wood); b.rect(2, 7, 12, 3, '#1a0a10');
            b.rect(1, 6, 1, 9, band); b.rect(14, 6, 1, 9, band);
          }
          break;
        }
        case 'block':
          b.rect(0, 0, 16, 16, '#6a6488'); b.rect(1, 1, 14, 2, '#9a94b8'); b.rect(1, 1, 2, 14, '#8a84a8'); b.rect(2, 13, 13, 2, '#4a4468'); b.rect(13, 2, 2, 13, '#4a4468');
          b.rect(5, 5, 6, 6, '#5a5478'); b.rect(6, 6, 4, 4, '#7a74a0');
          return b.canvas();
        case 'plate':
          b.rect(1, 1, 14, 14, '#3a3448'); b.rect(2, 2, 12, 12, v ? '#4a7a5a' : '#8a7a5a'); if (!v) { b.rect(2, 2, 12, 2, '#b8a878'); b.rect(3, 4, 10, 8, '#9a8a64'); }
          else { b.rect(3, 3, 10, 10, '#3a6a4a'); }
          return b.canvas();
        case 'crystal': {
          const c = v ? ['#2060d0', '#80c0ff', '#103080'] : ['#d02040', '#ff90a0', '#801020'];
          b.rect(4, 12, 8, 3, '#5a5470'); b.rect(3, 14, 10, 2, '#3a3448');
          for (let y = 1; y < 13; y++) { const w = y < 7 ? y : 13 - y; for (let x = -w / 1.5; x <= w / 1.5; x++) b.set(8 + Math.round(x), y, x < 0 ? c[1] : c[0]); }
          b.line(8, 2, 8, 11, c[2]); b.set(6, 5, '#ffffff');
          break;
        }
        case 'bars':
          b.rect(0, 0, 16, 2, '#3a3a4a'); b.rect(0, 14, 16, 2, '#3a3a4a');
          for (let x = 1; x < 16; x += 4) { b.rect(x, 0, 2, 16, '#9a9ab0'); b.rect(x, 0, 1, 16, '#d0d0e0'); }
          return b.canvas();
        case 'lockdoor':
          b.rect(0, 0, 16, 16, '#6a4a2a'); b.rect(1, 1, 14, 14, '#8a6a3a'); b.rect(0, 4, 16, 2, '#4a4a5a'); b.rect(0, 11, 16, 2, '#4a4a5a');
          b.rect(5, 5, 6, 6, '#f0c040'); b.rect(7, 6, 2, 2, '#1a1010'); b.rect(7, 8, 2, 2, '#1a1010');
          return b.canvas();
        case 'sign':
          b.rect(7, 9, 2, 6, '#6a4423'); b.rect(1, 2, 14, 8, '#b8844a'); b.rect(2, 3, 12, 6, '#d8a868'); b.rect(3, 4, 8, 1, '#6a4423'); b.rect(3, 6, 10, 1, '#6a4423');
          break;
        case 'lectern':
          b.rect(6, 7, 4, 8, '#3a2a1a'); b.rect(3, 13, 10, 2, '#2a1a10'); b.rect(2, 3, 12, 5, '#4a3020'); b.rect(3, 2, 10, 4, '#101010'); b.rect(4, 3, 3, 2, '#e8e0d0'); b.rect(9, 3, 3, 2, '#e8e0d0');
          break;
        case 'cocoon':
          for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = (x - 7.5) / 7, dy = (y - 8) / 8; if (dx * dx + dy * dy <= 1) b.set(x, y, (x + y * 2) % 5 === 0 ? '#e4b8ff' : dx < -0.2 ? '#b06ae0' : '#8a3ac0'); }
          b.rect(6, 5, 4, 3, '#f2c49a'); b.set(6, 6, '#1a1020'); b.set(9, 6, '#1a1020'); b.rect(6, 4, 4, 1, '#2a2020');
          break;
        case 'pot':
          b.rect(4, 2, 8, 2, '#8a5a3a'); b.rect(3, 4, 10, 10, '#b07848'); b.rect(4, 5, 3, 7, '#d09a68'); b.rect(3, 13, 10, 2, '#7a4a2a');
          break;
        case 'heartpickup': return icon('heart');
        default: b.rect(2, 2, 12, 12, '#888');
      }
      b.outline();
      return b.canvas();
    });
  }

  return { humanoid, creature, rotated, glumbo, thornKnight, icon, hudHeart, object, tint, PAL, PixBuf };
})();
