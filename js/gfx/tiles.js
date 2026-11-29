'use strict';
/* =========================================================================
   TILES — definitions + procedural pixel-art renderer.
   Static tiles are baked once per map into a big canvas (neighbour-aware);
   animated tiles (water, torches) are drawn per frame on top.
   ========================================================================= */
const Tiles = (() => {
  // flags: s = solid, p = blocks projectiles, w = water, a = animated
  const DEF = {
    '.': { n: 'grass' }, ',': { n: 'flowers' }, '=': { n: 'path' }, ':': { n: 'plaza' },
    'T': { n: 'tree', s: 1, p: 1 }, 't': { n: 'darktree', s: 1, p: 1 }, 'h': { n: 'hiddentree' },
    'b': { n: 'bush', s: 1, p: 1, cut: 1 }, 'r': { n: 'rock', s: 1, p: 1 }, '~': { n: 'water', s: 1, w: 1, a: 1 },
    'd': { n: 'dock' }, 'F': { n: 'fence', s: 1, p: 1 }, 'C': { n: 'cliff', s: 1, p: 1 }, 'c': { n: 'cavemouth' },
    'B': { n: 'building', s: 1, p: 1 }, 'D': { n: 'door' }, 'f': { n: 'fountain', s: 1 }, 'g': { n: 'gate', s: 1, p: 1 },
    '*': { n: 'crops' },
    'W': { n: 'wall', s: 1, p: 1 }, 'n': { n: 'window', s: 1, p: 1 }, 'o': { n: 'wood' }, 'k': { n: 'tilefloor' }, 'u': { n: 'rug' },
    'E': { n: 'bed', s: 1 }, 'L': { n: 'shelf', s: 1, p: 1 }, 'Y': { n: 'tv', s: 1 }, 'M': { n: 'musicbox', s: 1 }, 'K': { n: 'counter', s: 1 },
    'Q': { n: 'table', s: 1 }, 'X': { n: 'crate', s: 1, p: 1 }, 'P': { n: 'plant', s: 1 }, 'v': { n: 'mat' }, 'j': { n: 'bench', s: 1 },
    'z': { n: 'stove', s: 1 }, 'l': { n: 'tubes', s: 1, a: 1 }, 'q': { n: 'chair', s: 1 },
    '#': { n: 'cwall', s: 1, p: 1 }, '_': { n: 'cfloor' }, '%': { n: 'cwater', s: 1, w: 1, a: 1 }, '+': { n: 'torch', s: 1, p: 1, a: 1 },
    'x': { n: 'cracked', s: 1, p: 1, crack: 1 }, '!': { n: 'stairs' }, 'i': { n: 'pillar', s: 1, p: 1 }, '0': { n: 'void', s: 1, p: 1 },
    // ---- Gulep Dimension terrain ----
    'G': { n: 'gulepbed' }, 'Z': { n: 'goo', s: 1, w: 1, a: 1 }, 'V': { n: 'crystal', s: 1, p: 1 }, 'R': { n: 'rubble', s: 1, p: 1 },
    'N': { n: 'bridge' },
    // ---- Industrial ----
    'H': { n: 'brick', s: 1, p: 1 }, 'S': { n: 'scrap', s: 1, p: 1 }, 'e': { n: 'barrels', s: 1, p: 1 }, 'I': { n: 'rails' },
    'y': { n: 'crackedbrick', s: 1, p: 1, crack: 1 }, 'p': { n: 'pipe', s: 1, p: 1 }, 'O': { n: 'oil' },
    '3': { n: 'pit', s: 1, w: 1 },
    'U': { n: 'curtain', s: 1, p: 1, burn: 1 },
    'a': { n: 'staticcarpet', a: 1, zap: 1 },
    '7': { n: 'spectral', s: 1, w: 1, a: 1, lantern: 1 }, '9': { n: 'veil', s: 1, p: 1, a: 1, lantern: 1 },
    '6': { n: 'convR', a: 1, conv: [1, 0] }, '4': { n: 'convL', a: 1, conv: [-1, 0] }, '8': { n: 'convU', a: 1, conv: [0, -1] }, '2': { n: 'convD', a: 1, conv: [0, 1] },
  };
  const get = ch => DEF[ch] || DEF['0'];
  const isWalkFloor = ch => !get(ch).s;

  let X; // current ctx while baking
  const R = (x, y, w, h, c) => { X.fillStyle = c; X.fillRect(x, y, w, h); };

  function grass(px, py, tx, ty, dark) {
    R(px, py, 16, 16, dark ? '#3f8a30' : '#5aa53a');
    for (let i = 0; i < 7; i++) {
      const hx = Math.floor(U.hash(tx, ty, i) * 15), hy = Math.floor(U.hash(tx, ty, i + 20) * 14);
      R(px + hx, py + hy, 1, 2, i % 3 === 0 ? '#7cc850' : '#478f2e');
    }
  }
  function tree(px, py, tx, ty, dark, marked) {
    const c = dark ? ['#16401c', '#225a28', '#2f7a32', '#3f9440'] : ['#1f5a26', '#2f7a32', '#3f9440', '#5ab04a'];
    R(px + 6, py + 11, 4, 5, '#5a3a1e'); R(px + 6, py + 11, 1, 5, '#7a5230');
    // canopy (pixel circle with shading)
    for (let y = 0; y < 13; y++) for (let x = 0; x < 16; x++) {
      const dx = (x - 7.5) / 8, dy = (y - 6.5) / 6.8;
      const d = dx * dx + dy * dy;
      if (d <= 1) {
        const l = -dx * 0.6 - dy * 0.8 + (U.hash(tx * 16 + x, ty * 16 + y) - 0.5) * 0.5;
        R(px + x, py + y, 1, 1, d > 0.82 ? c[0] : l > 0.5 ? c[3] : l > -0.1 ? c[2] : c[1]);
      }
    }
    if (marked) R(px + 9, py + 7, 1, 1, '#16401c');
  }
  function water(px, py, f, cave, above, x, y) {
    const base = cave ? '#24407a' : '#3a7bd5', hi = cave ? '#4a70b0' : '#7ab4f8', dk = cave ? '#1a3060' : '#2f68c0';
    R(px, py, 16, 16, base);
    for (let i = 0; i < 3; i++) {
      const ox = ((i * 6 + f * 2 + x * 5) % 16), oy = (i * 5 + y * 3) % 14 + 1;
      R(px + ox, py + oy, 4, 1, hi);
      R(px + (ox + 8) % 16, py + (oy + 7) % 15, 3, 1, dk);
    }
    if (above) { R(px, py, 16, 2, cave ? '#3a3448' : '#cfe8ff'); R(px, py + 2, 16, 1, hi); }
  }
  function torchFlame(ctx, px, py, t) {
    const fl = Math.sin(t * 20 + px) > 0 ? 1 : 0;
    ctx.fillStyle = '#ff7020'; ctx.fillRect(px + 6, py + 3 - fl, 4, 5 + fl);
    ctx.fillStyle = '#ffd040'; ctx.fillRect(px + 7, py + 5 - fl, 2, 3 + fl);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(px + 7, py + 7, 1, 1);
  }

  // draw one static tile at pixel position
  function drawTile(map, tx, ty, px, py) {
    const ch = map.tile(tx, ty);
    if (map.theme === 'industrial' && industrialTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'factory' && factoryTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'desert' && desertTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'sunken' && sunkenTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'plains' && plainsTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'temple' && templeTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'neon' && neonTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'subway' && subwayTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'fortress' && fortressTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'unknown' && unknownTile(map, ch, tx, ty, px, py)) return;
    if (map.theme === 'core' && coreTile(map, ch, tx, ty, px, py)) return;
    if (ch === 'a') { R(px, py, 16, 16, '#5a2a7a'); R(px + 1, py + 1, 14, 14, '#7a3a9a'); for (let i = 2; i < 16; i += 5) R(px + i, py + 2, 1, 12, '#8a4aaa'); return; }
    if (ch === 'U') { base(map, px, py, tx, ty); curtain(px, py, tx); return; }
    if (ch === '3') { pit(map, tx, ty, px, py); return; }
    if (sharedIndustrial(map, ch, tx, ty, px, py)) return;
    const up = map.tile(tx, ty - 1), down = map.tile(tx, ty + 1);
    const h = U.hash(tx, ty, 7);
    switch (ch) {
      case '.': grass(px, py, tx, ty); break;
      case ',': grass(px, py, tx, ty);
        for (let i = 0; i < 3; i++) {
          const fx = 2 + Math.floor(U.hash(tx, ty, i + 40) * 11), fy = 2 + Math.floor(U.hash(tx, ty, i + 50) * 11);
          const col = ['#ffffff', '#ffe060', '#ff80b0', '#b0a0ff'][Math.floor(U.hash(tx, ty, i + 60) * 4)];
          R(px + fx, py + fy, 1, 1, col); R(px + fx - 1, py + fy, 1, 1, col); R(px + fx + 1, py + fy, 1, 1, col); R(px + fx, py + fy - 1, 1, 1, col); R(px + fx, py + fy, 1, 1, '#ffd040');
        }
        break;
      case '=': {
        R(px, py, 16, 16, '#c9a46a');
        for (let i = 0; i < 5; i++) R(px + Math.floor(U.hash(tx, ty, i) * 15), py + Math.floor(U.hash(tx, ty, i + 9) * 15), 2, 1, i % 2 ? '#b08850' : '#dcc08a');
        const g = c => !'=:Dcd'.includes(c);
        if (g(up)) for (let x = 0; x < 16; x += 2) R(px + x, py, 1, 1 + ((x + tx) % 3 ? 1 : 0), '#5aa53a');
        if (g(down)) for (let x = 1; x < 16; x += 2) R(px + x, py + 15 - ((x + tx) % 3 ? 1 : 0), 1, 2, '#5aa53a');
        if (g(map.tile(tx - 1, ty))) for (let y = 0; y < 16; y += 2) R(px, py + y, 1 + ((y + ty) % 3 ? 1 : 0), 1, '#5aa53a');
        if (g(map.tile(tx + 1, ty))) for (let y = 1; y < 16; y += 2) R(px + 15 - ((y + ty) % 3 ? 1 : 0), py + y, 2, 1, '#5aa53a');
        break;
      }
      case ':': {
        R(px, py, 16, 16, '#b4aea4');
        const off = ty % 2 ? 4 : 0;
        R(px, py + 7, 16, 1, '#948e86'); R(px, py + 15, 16, 1, '#948e86');
        R(px + ((off + 2) % 16), py, 1, 7, '#948e86'); R(px + ((off + 10) % 16), py + 8, 1, 7, '#948e86');
        R(px + 1, py + 1, 3, 1, '#ccc8c0'); R(px + 9, py + 9, 3, 1, '#ccc8c0');
        if (h > 0.8) R(px + 5, py + 4, 2, 1, '#8a847c');
        break;
      }
      case 'T': case 't': case 'h': {
        const darkBg = ch === 't';
        grass(px, py, tx, ty, darkBg);
        tree(px, py, tx, ty, ch === 't', ch === 'h' && map.tile(tx, ty + 1) !== 'h' && map.tile(tx, ty + 1) !== 'T');
        break;
      }
      case 'b':
        grass(px, py, tx, ty);
        drawBush(X, px, py, tx, ty);
        break;
      case 'r':
        base(map, px, py, tx, ty);
        R(px + 2, py + 4, 12, 11, '#6a6a74'); R(px + 3, py + 3, 10, 11, '#8a8a94'); R(px + 4, py + 4, 5, 3, '#b0b0ba'); R(px + 3, py + 13, 11, 2, '#4a4a54');
        R(px + 10, py + 7, 2, 1, '#5a5a64');
        break;
      case 'd':
        R(px, py, 16, 16, '#2f68c0');
        for (let y = 0; y < 16; y += 4) { R(px + 1, py + y, 14, 3, '#a87a4a'); R(px + 1, py + y, 14, 1, '#c89a64'); R(px + 1, py + y + 3, 14, 1, '#5a3a1e'); }
        R(px, py, 1, 16, '#5a3a1e'); R(px + 15, py, 1, 16, '#5a3a1e');
        break;
      case 'F':
        grass(px, py, tx, ty);
        R(px + 1, py + 4, 3, 11, '#8b5a2b'); R(px + 12, py + 4, 3, 11, '#8b5a2b');
        R(px, py + 6, 16, 2, '#a8743a'); R(px, py + 11, 16, 2, '#a8743a'); R(px + 1, py + 4, 3, 1, '#c89050'); R(px + 12, py + 4, 3, 1, '#c89050');
        break;
      case 'C': {
        R(px, py, 16, 16, '#8a6a4a');
        for (let i = 0; i < 4; i++) R(px + Math.floor(U.hash(tx, ty, i) * 12), py + 2 + i * 4, 4 + Math.floor(U.hash(tx, ty, i + 5) * 6), 1, '#6b5036');
        R(px, py + 15, 16, 1, '#5a4028');
        R(px + Math.floor(h * 10), py + 6, 3, 2, '#a88a62');
        if (up !== 'C' && up !== 'c') { R(px, py, 16, 3, '#5aa53a'); R(px, py + 3, 16, 1, '#3f8a30'); }
        break;
      }
      case 'c':
        R(px, py, 16, 16, '#8a6a4a');
        R(px + 1, py + 3, 14, 13, '#1a1020'); R(px + 3, py + 1, 10, 2, '#1a1020'); R(px + 2, py + 2, 12, 2, '#1a1020');
        R(px + 1, py + 3, 1, 13, '#5a4028'); R(px + 14, py + 3, 1, 13, '#5a4028');
        if (up !== 'C' && up !== 'c') { R(px, py, 16, 1, '#5aa53a'); }
        break;
      case '*':
        R(px, py, 16, 16, '#7a5a30');
        for (let y = 2; y < 16; y += 5) { R(px, py + y, 16, 2, '#5a3a1e'); for (let x = 2; x < 16; x += 5) { R(px + x, py + y - 2, 1, 2, '#5ab04a'); R(px + x - 1, py + y - 1, 3, 1, '#3f9440'); } }
        break;
      case 'g':
        R(px, py, 16, 16, '#c9a46a');
        for (let x = 1; x < 16; x += 4) { R(px + x, py, 2, 16, '#4a4a5a'); R(px + x, py, 1, 16, '#7a7a8a'); }
        R(px, py + 3, 16, 2, '#3a3a4a'); R(px, py + 11, 16, 2, '#3a3a4a');
        R(px + 4, py + 6, 8, 4, '#9a4ad0'); R(px + 5, py + 7, 3, 1, '#e4b8ff');
        break;
      case 'B': case 'D': grass(px, py, tx, ty); break;
      case 'f': R(px, py, 16, 16, '#b4aea4'); break;
      // ------------------------- interior -------------------------
      case 'o': case 'v': case 'E': case 'Y': case 'M': case 'Q': case 'X': case 'P': case 'j': case 'z': case 'q': case 'K': case 'l':
        wood(px, py, tx, ty);
        if (ch === 'v') { R(px + 1, py + 3, 14, 11, '#7a2a2a'); R(px + 2, py + 4, 12, 9, '#a04040'); R(px + 6, py + 6, 4, 1, '#e0c080'); R(px + 7, py + 7, 2, 3, '#e0c080'); }
        else if (ch !== 'o') furniture(ch, px, py, tx, ty, map);
        break;
      case 'k': R(px, py, 16, 16, (tx + ty) % 2 ? '#d8d0c0' : '#a8a098'); R(px, py, 16, 1, '#ece4d4'); break;
      case 'u': {
        R(px, py, 16, 16, '#9a3040');
        const e = c => c !== 'u';
        R(px + 2, py + 2, 12, 12, '#b84050');
        if (e(up)) R(px, py, 16, 2, '#e0b050'); if (e(down)) R(px, py + 14, 16, 2, '#e0b050');
        if (e(map.tile(tx - 1, ty))) R(px, py, 2, 16, '#e0b050'); if (e(map.tile(tx + 1, ty))) R(px + 14, py, 2, 16, '#e0b050');
        R(px + 6, py + 6, 4, 4, '#e0b050'); R(px + 7, py + 7, 2, 2, '#9a3040');
        break;
      }
      case 'W': case 'n': case 'L': {
        const face = down && isWalkFloor(down) || '_EYMQXPjzqKl'.includes(down);
        if (!face) { R(px, py, 16, 16, map.wallTop || '#3a2a3a'); R(px, py + 15, 16, 1, '#2a1a2a'); break; }
        const wc = map.wallColor || '#d8c8a8';
        R(px, py, 16, 16, wc);
        for (let x = 2; x < 16; x += 5) R(px + x, py, 1, 11, U.shade(wc, 0.9));
        R(px, py + 11, 16, 5, '#8a5a3a'); R(px, py + 11, 16, 1, '#b07848');
        if (ch === 'n') { R(px + 3, py + 2, 10, 8, '#5a3a20'); R(px + 4, py + 3, 8, 6, '#9ad8ff'); R(px + 8, py + 3, 1, 6, '#5a3a20'); R(px + 4, py + 6, 8, 1, '#5a3a20'); R(px + 5, py + 4, 2, 1, '#ffffff'); }
        if (ch === 'L') {
          R(px + 1, py, 14, 16, '#6a4423'); R(px + 2, py + 1, 12, 14, '#3a2414');
          const cols = ['#c03030', '#3060c0', '#30a050', '#e0b030', '#9a4ad0', '#e0e0e0'];
          for (let s = 0; s < 3; s++) for (let i = 0; i < 6; i++) R(px + 2 + i * 2, py + 1 + s * 5, 2, 4, cols[Math.floor(U.hash(tx * 7 + i, ty + s) * 6)]);
          R(px + 2, py + 5, 12, 1, '#6a4423'); R(px + 2, py + 10, 12, 1, '#6a4423');
        }
        break;
      }
      // ------------------------- cave -------------------------
      case '#': case '+': case 'x': {
        const face = !get(down).s || down === '%';
        if (!face) {
          R(px, py, 16, 16, '#2b263d');
          for (let i = 0; i < 3; i++) R(px + Math.floor(U.hash(tx, ty, i) * 14), py + Math.floor(U.hash(tx, ty, i + 3) * 14), 2, 2, '#352f4a');
          break;
        }
        R(px, py, 16, 16, '#524a6e');
        R(px, py, 16, 2, '#6a6290');
        for (let r = 0; r < 3; r++) {
          const yy = py + 3 + r * 4, off = (r % 2) * 5 + Math.floor(h * 4);
          R(px, yy + 3, 16, 1, '#3b3550');
          R(px + (off % 16), yy, 1, 3, '#3b3550'); R(px + ((off + 8) % 16), yy, 1, 3, '#3b3550');
        }
        R(px, py + 15, 16, 1, '#241f33');
        if (ch === '+') { R(px + 6, py + 8, 4, 6, '#5a3a1e'); R(px + 5, py + 8, 6, 1, '#8a5a2a'); }
        if (ch === 'x') { X.strokeStyle = '#1a1626'; X.beginPath(); X.moveTo(px + 4, py + 2); X.lineTo(px + 8, py + 7); X.lineTo(px + 5, py + 11); X.lineTo(px + 10, py + 15); X.moveTo(px + 8, py + 7); X.lineTo(px + 13, py + 6); X.stroke(); }
        break;
      }
      case '_': case '!': case 'i': {
        R(px, py, 16, 16, '#5a5470');
        for (let i = 0; i < 4; i++) R(px + Math.floor(U.hash(tx, ty, i) * 15), py + Math.floor(U.hash(tx, ty, i + 9) * 15), 2, 1, i % 2 ? '#4e4864' : '#6a6488');
        if (get(up).s && up !== '%') R(px, py, 16, 2, '#3a3450');
        if (ch === '!') { for (let s = 0; s < 4; s++) { R(px + 1, py + s * 4, 14, 3, U.shade('#8a84a8', 1 - s * 0.12)); R(px + 1, py + s * 4 + 3, 14, 1, '#2b263d'); } }
        if (ch === 'i') { R(px + 3, py, 10, 15, '#6a6290'); R(px + 3, py, 3, 15, '#8a84a8'); R(px + 11, py, 2, 15, '#3b3550'); R(px + 2, py + 13, 12, 3, '#3b3550'); }
        break;
      }
      case '0': R(px, py, 16, 16, '#08060c'); break;
      case 'G': case 'Z': gulepBed(px, py, tx, ty); break;
      case 'V':
        gulepBed(px, py, tx, ty);
        [[3, 3, 4, 11], [8, 1, 5, 13], [11, 6, 3, 8]].forEach(([x, y, w, h], i) => {
          R(px + x, py + y + 1, w, h - 1, i === 1 ? '#30b0b0' : '#208a90'); R(px + x, py + y, w - 1, 2, '#a0fff0');
          R(px + x, py + y + 2, 1, h - 3, '#70f0e0'); R(px + x + w - 1, py + y + 1, 1, h - 1, '#185a68');
        });
        R(px + 2, py + 13, 13, 2, '#1a1028');
        break;
      case 'R':
        gulepBed(px, py, tx, ty);
        [[1, 7, 6, 6], [7, 4, 7, 8], [4, 11, 8, 4]].forEach(([x, y, w, h], i) => { R(px + x, py + y, w, h, '#4a4058'); R(px + x, py + y, w, 2, '#7a6a90'); R(px + x + w - 1, py + y, 1, h, '#2a2238'); });
        R(px + 9, py + 6, 2, 1, '#c070ff');
        break;
      case 'N':
        R(px, py, 16, 16, '#2f68c0');
        for (let x = 0; x < 16; x += 4) { R(px + x, py, 3, 16, '#a87a4a'); R(px + x, py, 1, 16, '#c89a64'); R(px + x + 3, py, 1, 16, '#5a3a1e'); }
        R(px, py, 16, 1, '#5a3a1e'); R(px, py + 15, 16, 1, '#5a3a1e');
        break;
      default: R(px, py, 16, 16, '#ff00ff');
    }
  }
  // ---------------- industrial theme ----------------
  function concrete(px, py, tx, ty) {
    R(px, py, 16, 16, '#8a8578');
    for (let i = 0; i < 5; i++) R(px + Math.floor(U.hash(tx, ty, i) * 15), py + Math.floor(U.hash(tx, ty, i + 9) * 15), 2, 1, i % 2 ? '#7a756a' : '#9a968a');
    if (U.hash(tx, ty, 31) > 0.82) { R(px + 3, py + 6, 5, 1, '#6a665c'); R(px + 7, py + 7, 4, 1, '#6a665c'); R(px + 10, py + 8, 1, 3, '#6a665c'); }
    if (tx % 4 === 0) R(px, py, 1, 16, '#7e796e'); if (ty % 4 === 0) R(px, py, 16, 1, '#7e796e');
  }
  function industrialTile(map, ch, tx, ty, px, py) {
    switch (ch) {
      case '.': concrete(px, py, tx, ty); return true;
      case ',': concrete(px, py, tx, ty); for (let i = 0; i < 3; i++) { const x = 2 + Math.floor(U.hash(tx, ty, i + 40) * 11), y = 4 + Math.floor(U.hash(tx, ty, i + 50) * 9); R(px + x, py + y, 1, 3, '#6a7a3a'); R(px + x - 1, py + y + 1, 1, 2, '#5a6a30'); } return true;
      case '=': {
        R(px, py, 16, 16, '#3a3a42');
        for (let i = 0; i < 4; i++) R(px + Math.floor(U.hash(tx, ty, i) * 15), py + Math.floor(U.hash(tx, ty, i + 9) * 15), 1, 1, '#4a4a54');
        if (map.tile(tx, ty + 1) === '=' && map.tile(tx, ty - 1) !== '=' && tx % 2 === 0) R(px + 2, py + 15, 10, 1, '#d8c040');
        if (map.tile(tx, ty - 1) !== '=' && map.tile(tx, ty - 1) !== 'I') R(px, py, 16, 1, '#6a665c');
        if (map.tile(tx, ty + 1) !== '=' && map.tile(tx, ty + 1) !== 'I') R(px, py + 15, 16, 1, '#2a2a30');
        return true;
      }
      case 'T': concrete(px, py, tx, ty);
        R(px + 7, py + 5, 2, 11, '#4a3a2a'); R(px + 4, py + 3, 1, 5, '#4a3a2a'); R(px + 5, py + 7, 2, 1, '#4a3a2a'); R(px + 10, py + 2, 1, 6, '#4a3a2a'); R(px + 9, py + 6, 1, 1, '#4a3a2a'); R(px + 12, py + 4, 1, 1, '#4a3a2a');
        R(px + 5, py + 14, 6, 2, 'rgba(0,0,0,0.25)'); return true;
      case 'b': concrete(px, py, tx, ty);
        R(px + 2, py + 5, 12, 9, '#5a5a2a'); R(px + 3, py + 4, 10, 9, '#7a7a3a'); R(px + 4, py + 5, 4, 2, '#9a9a4a'); R(px + 2, py + 13, 12, 2, '#3a3a1a'); return true;
      case 'F': concrete(px, py, tx, ty);
        R(px + 1, py + 2, 2, 13, '#6a6e78'); R(px + 13, py + 2, 2, 13, '#6a6e78');
        for (let i = 0; i < 16; i += 3) { R(px + i, py + 3, 1, 11, 'rgba(160,170,180,0.55)'); }
        R(px, py + 3, 16, 1, '#9aa0aa'); R(px, py + 13, 16, 1, '#5a5e68'); return true;
      case 'B': case 'D': concrete(px, py, tx, ty); return true;
    }
    return false;
  }
  function sharedIndustrial(map, ch, tx, ty, px, py) {
    const nb = c => map.tile(tx - 1, ty) === c || map.tile(tx + 1, ty) === c;
    switch (ch) {
      case 'H': case 'y': {
        const face = !get(map.tile(tx, ty + 1)).s;
        R(px, py, 16, 16, face ? '#8a4a3a' : '#4a2a22');
        if (face || true) for (let r = 0; r < 4; r++) { R(px, py + r * 4 + 3, 16, 1, face ? '#5a2a20' : '#3a1a16'); const o = r % 2 ? 4 : 0; R(px + o, py + r * 4, 1, 3, face ? '#5a2a20' : '#3a1a16'); R(px + o + 8, py + r * 4, 1, 3, face ? '#5a2a20' : '#3a1a16'); }
        if (face) R(px, py, 16, 1, '#a86a52');
        if (ch === 'y') { R(px + 5, py + 2, 2, 3, '#1a0a08'); R(px + 7, py + 5, 2, 4, '#1a0a08'); R(px + 6, py + 9, 2, 3, '#1a0a08'); R(px + 8, py + 11, 3, 2, '#1a0a08'); R(px + 9, py + 6, 3, 1, '#1a0a08'); R(px + 3, py + 13, 3, 1, '#1a0a08'); }
        return true;
      }
      case 'S': base(map, px, py, tx, ty);
        [[1, 6, 7, 8, '#8a4a2a'], [6, 3, 8, 9, '#6a6e78'], [3, 9, 10, 6, '#a0602a'], [9, 8, 6, 7, '#5a5e68']].forEach(([x, y, w, h, c]) => { R(px + x, py + y, w, h, c); R(px + x, py + y, w, 1, U.shade(c, 1.35)); });
        R(px + 7, py + 5, 3, 1, '#2a2a30'); R(px + 4, py + 11, 1, 3, '#2a2a30'); return true;
      case 'e': base(map, px, py, tx, ty);
        [[1, '#3a5aa0'], [8, '#a03a2a']].forEach(([x, c]) => { R(px + x, py + 3, 7, 12, c); R(px + x, py + 3, 7, 2, U.shade(c, 1.4)); R(px + x, py + 8, 7, 1, U.shade(c, 0.6)); R(px + x + 1, py + 4, 1, 10, U.shade(c, 1.2)); });
        R(px + 10, py + 9, 3, 3, '#f0d040'); R(px + 11, py + 10, 1, 1, '#1a1a1a'); return true;
      case 'I': {
        base(map, px, py, tx, ty);
        const horiz = nb('I') || (map.tile(tx, ty - 1) !== 'I' && map.tile(tx, ty + 1) !== 'I');
        if (horiz) { for (let x = 1; x < 16; x += 5) R(px + x, py + 3, 3, 10, '#6a4a2a'); R(px, py + 5, 16, 2, '#a8acb8'); R(px, py + 10, 16, 2, '#a8acb8'); R(px, py + 6, 16, 1, '#6a6e78'); R(px, py + 11, 16, 1, '#6a6e78'); }
        else { for (let y = 1; y < 16; y += 5) R(px + 3, py + y, 10, 3, '#6a4a2a'); R(px + 5, py, 2, 16, '#a8acb8'); R(px + 10, py, 2, 16, '#a8acb8'); }
        return true;
      }
      case 'p': {
        base(map, px, py, tx, ty);
        const horiz = nb('p');
        if (horiz) { R(px, py + 4, 16, 9, '#4a6a5a'); R(px, py + 5, 16, 2, '#7a9a8a'); R(px, py + 11, 16, 2, '#2a4a3a'); if (tx % 3 === 0) { R(px + 6, py + 3, 3, 11, '#5a7a6a'); R(px + 7, py + 4, 1, 1, '#c8c8c8'); } }
        else { R(px + 3, py, 10, 16, '#4a6a5a'); R(px + 4, py, 2, 16, '#7a9a8a'); R(px + 11, py, 2, 16, '#2a4a3a'); if (ty % 3 === 0) { R(px + 2, py + 6, 12, 3, '#5a7a6a'); } }
        return true;
      }
      case 'O': base(map, px, py, tx, ty);
        R(px + 2, py + 5, 12, 7, '#1a1a22'); R(px + 3, py + 4, 9, 9, '#1a1a22'); R(px + 4, py + 6, 3, 1, '#5a3a8a'); R(px + 8, py + 8, 3, 1, '#3a7a6a'); R(px + 6, py + 10, 2, 1, '#8a6a2a'); return true;
      case '6': case '4': case '8': case '2': {
        const v = DEF[ch].conv;
        R(px, py, 16, 16, '#2a2a30');
        if (v[0]) { R(px, py + 1, 16, 1, '#6a6e78'); R(px, py + 14, 16, 1, '#6a6e78'); }
        else { R(px + 1, py, 1, 16, '#6a6e78'); R(px + 14, py, 1, 16, '#6a6e78'); }
        return true;
      }
    }
    return false;
  }
  function base(map, px, py, tx, ty) { if (map.theme === 'neon') pavement(px, py, tx, ty); else if (map.theme === 'subway') { R(px, py, 16, 16, '#5a5a64'); R(px, py, 16, 1, '#6a6a74'); } else if (map.theme === 'plains') meadow(px, py, tx, ty); else if (map.theme === 'temple') { R(px, py, 16, 16, '#8a7a8a'); } else if (map.theme === 'desert') sand(px, py, tx, ty); else if (map.theme === 'sunken') { R(px, py, 16, 16, (tx + ty) % 2 ? '#8a9a90' : '#7a8a80'); } else if (map.theme === 'factory') { R(px, py, 16, 16, '#5a5e68'); R(px, py, 16, 1, '#6a6e78'); } else if (map.theme === 'industrial') concrete(px, py, tx, ty); else grass(px, py, tx, ty); }
  // ---------------- desert theme (The Gas Station) ----------------
  function sand(px, py, tx, ty) {
    R(px, py, 16, 16, '#d8b878');
    for (let i = 0; i < 6; i++) R(px + Math.floor(U.hash(tx, ty, i) * 15), py + Math.floor(U.hash(tx, ty, i + 9) * 15), 1, 1, i % 3 ? '#c8a060' : '#ecd8a0');
    if (U.hash(tx, ty, 61) > 0.85) { R(px + 4, py + 9, 6, 1, '#c4a068'); R(px + 6, py + 8, 4, 1, '#e4cc94'); }
  }
  function desertTile(map, ch, tx, ty, px, py) {
    switch (ch) {
      case '.': sand(px, py, tx, ty); return true;
      case ',': sand(px, py, tx, ty); [[4, 8], [10, 5], [7, 11]].forEach(([x, y], i) => { if (U.hash(tx, ty, i + 70) > 0.4) { R(px + x, py + y, 1, 3, '#7a8a3a'); R(px + x - 1, py + y + 1, 1, 2, '#6a7a30'); R(px + x + 1, py + y + 1, 1, 2, '#8a9a4a'); } }); return true;
      case '=': return industrialTile(map, '=', tx, ty, px, py);
      case 'T': sand(px, py, tx, ty);
        R(px + 6, py + 1, 4, 14, '#3a8a4a'); R(px + 6, py + 1, 1, 14, '#5ab06a'); R(px + 9, py + 1, 1, 14, '#2a6a3a');
        R(px + 2, py + 5, 2, 5, '#3a8a4a'); R(px + 2, py + 9, 4, 2, '#3a8a4a'); R(px + 12, py + 3, 2, 5, '#3a8a4a'); R(px + 10, py + 7, 4, 2, '#3a8a4a');
        R(px + 7, py, 2, 1, '#f07090'); R(px + 5, py + 14, 6, 2, 'rgba(0,0,0,0.2)'); return true;
      case 'b': sand(px, py, tx, ty);
        for (let i = 0; i < 26; i++) { const a = i * 0.9, r = 3 + (i % 4); R(px + 8 + Math.round(Math.cos(a) * r) - 1, py + 9 + Math.round(Math.sin(a) * r * 0.85), 2, 1, i % 3 ? '#a07840' : '#c89858'); }
        R(px + 4, py + 14, 9, 1, 'rgba(0,0,0,0.2)'); return true;
      case 'C': {
        R(px, py, 16, 16, '#b0603a');
        for (let i = 0; i < 4; i++) R(px, py + 2 + i * 4, 16, 1, i % 2 ? '#8a4a2a' : '#c87a4a');
        R(px + Math.floor(U.hash(tx, ty, 3) * 10), py + 6, 4, 2, '#7a3a20');
        if (map.tile(tx, ty - 1) !== 'C') { R(px, py, 16, 3, '#d8b878'); R(px, py + 3, 16, 1, '#c8905a'); }
        return true;
      }
      case 'B': case 'D': sand(px, py, tx, ty); return true;
    }
    return false;
  }
  // ---------------- neon theme (The Neon District) ----------------
  function pavement(px, py, tx, ty) {
    R(px, py, 16, 16, '#2a2434'); R(px, py, 16, 1, '#342e40'); R(px, py, 1, 16, '#342e40');
    if (U.hash(tx, ty, 5) > 0.8) R(px + 4, py + 6, 6, 1, '#1e1a28');
  }
  function curtain(px, py, tx) {
    R(px, py, 16, 16, '#6a2a90');
    for (let x = 0; x < 16; x += 4) { R(px + x, py, 2, 16, '#9a4ac0'); R(px + x + 1, py, 1, 16, '#d080f0'); }
    R(px, py, 16, 2, '#40e0d0'); R(px, py + 14, 16, 2, '#4a1a6a');
  }
  function neonTile(map, ch, tx, ty, px, py) {
    switch (ch) {
      case '.': pavement(px, py, tx, ty); return true;
      case ',': pavement(px, py, tx, ty); { const c = ['#ff60c0', '#40e0d0', '#ffd040'][Math.floor(U.hash(tx, ty, 9) * 3)]; R(px + 3, py + 8, 9, 3, '#1a1622'); R(px + 4, py + 9, 6, 1, c); R(px + 6, py + 10, 3, 1, U.shade(c, 0.6)); } return true;
      case '=': {
        R(px, py, 16, 16, '#1e1a26');
        for (let i = 0; i < 3; i++) R(px + Math.floor(U.hash(tx, ty, i) * 15), py + Math.floor(U.hash(tx, ty, i + 9) * 15), 1, 1, '#2a2434');
        if (map.tile(tx, ty + 1) === '=' && map.tile(tx, ty - 1) !== '=' && tx % 2 === 0) R(px + 2, py + 15, 10, 1, '#ff60c0');
        if (map.tile(tx + 1, ty) === '=' && map.tile(tx - 1, ty) !== '=' && ty % 2 === 0) R(px + 15, py + 2, 1, 10, '#40e0d0');
        return true;
      }
      case 'b': pavement(px, py, tx, ty); R(px + 3, py + 5, 10, 10, '#1a1a1a'); R(px + 4, py + 4, 8, 9, '#2a2a30'); R(px + 7, py + 2, 2, 3, '#2a2a30'); R(px + 5, py + 6, 2, 2, '#4a4a54'); return true;
      case 'B': case 'D': pavement(px, py, tx, ty); return true;
    }
    return false;
  }
  // ---------------- subway theme (The Neon Underground) ----------------
  function subwayTile(map, ch, tx, ty, px, py) {
    const down = map.tile(tx, ty + 1), up = map.tile(tx, ty - 1);
    switch (ch) {
      case '#': case '+': case 'x': {
        const face = !get(down).s || down === '3';
        if (!face && ch === '#') { R(px, py, 16, 16, '#16141e'); return true; }
        R(px, py, 16, 16, '#e8ece8');
        for (let y = 0; y < 12; y += 3) R(px, py + y + 2, 16, 1, '#c8ccc8'); for (let x = 0; x < 16; x += 4) R(px + x, py, 1, 12, '#c8ccc8');
        R(px, py + 6, 16, 2, (Math.floor(tx / 20) + Math.floor(ty / 11)) % 2 ? '#ff60c0' : '#40c0d0');
        R(px, py + 12, 16, 4, '#3a3a44'); R(px, py + 12, 16, 1, '#5a5a64');
        if (ch === '+') R(px + 3, py + 2, 10, 3, '#3a2a3a');
        if (ch === 'x') { R(px + 4, py + 1, 2, 3, '#101018'); R(px + 6, py + 4, 2, 4, '#101018'); R(px + 9, py + 7, 3, 1, '#101018'); }
        return true;
      }
      case '_': case '!': case 'i':
        R(px, py, 16, 16, '#5a5a64'); R(px, py, 16, 1, '#6a6a74');
        if (U.hash(tx, ty, 3) > 0.85) R(px + 5, py + 8, 3, 2, '#4a4a54');
        if (map.tile(tx, ty + 1) === 'I') { R(px, py + 13, 16, 3, '#e0c030'); for (let x = 0; x < 16; x += 4) R(px + x, py + 14, 2, 1, '#3a3a44'); }
        if (map.tile(tx, ty - 1) === 'I') { R(px, py, 16, 3, '#e0c030'); }
        if (get(up).s && up !== '3' && up !== 'I') R(px, py, 16, 2, '#2a2a34');
        if (ch === '!') for (let s2 = 0; s2 < 4; s2++) { R(px + 1, py + s2 * 4, 14, 3, U.shade('#a8acb8', 1 - s2 * 0.12)); R(px + 1, py + s2 * 4 + 3, 14, 1, '#16141e'); }
        if (ch === 'i') { R(px + 4, py, 8, 15, '#c8ccd8'); R(px + 4, py, 2, 15, '#ffffff'); R(px + 10, py, 2, 15, '#8a8a94'); R(px + 3, py + 12, 10, 4, '#3a3a44'); R(px + 4, py + 5, 8, 2, '#40c0d0'); }
        return true;
    }
    return false;
  }
  // ---------------- fortress theme (The Polyester Fortress) ----------------
  function fortressTile(map, ch, tx, ty, px, py) {
    const down = map.tile(tx, ty + 1), up = map.tile(tx, ty - 1);
    switch (ch) {
      case '#': case '+': case 'x': {
        const face = !get(down).s || down === '3';
        if (!face && ch === '#') { R(px, py, 16, 16, '#2a1a3a'); R(px, py, 16, 1, '#3a2a4a'); return true; }
        R(px, py, 16, 16, '#c8b8e0'); R(px, py, 16, 2, '#e0d0f0');
        for (let x = 1; x < 16; x += 5) { R(px + x, py + 2, 1, 10, '#a898c0'); R(px + x + 1, py + 2, 1, 10, '#f0e8ff'); }
        R(px, py + 11, 16, 1, '#e0b040'); R(px, py + 12, 16, 4, '#6a3a8a'); R(px, py + 12, 16, 1, '#8a5aaa');
        if (ch === '+') { R(px + 5, py + 3, 6, 4, '#e0b040'); R(px + 6, py + 4, 4, 2, '#fff0a0'); }
        return true;
      }
      case '_': case '!': case 'i':
        R(px, py, 16, 16, (tx + ty) % 2 ? '#e8e0f0' : '#b8a8d0'); R(px, py, 16, 1, 'rgba(255,255,255,0.6)');
        if ((tx + ty) % 2 === 0) R(px + 2, py + 2, 3, 1, '#d8d0e8');
        if (get(up).s && up !== '3') R(px, py, 16, 2, '#6a5a7a');
        if (ch === '!') for (let s2 = 0; s2 < 4; s2++) { R(px + 1, py + s2 * 4, 14, 3, U.shade('#e0d0f0', 1 - s2 * 0.12)); R(px + 1, py + s2 * 4 + 3, 14, 1, '#2a1a3a'); }
        if (ch === 'i') { R(px + 4, py, 8, 15, '#e0b040'); R(px + 4, py, 2, 15, '#fff0a0'); R(px + 10, py, 2, 15, '#a07820'); R(px + 3, py + 12, 10, 4, '#6a3a8a'); }
        return true;
    }
    return false;
  }
  // ---------------- the Unknown (a patchwork of both worlds) ----------------
  function unknownTile(map, ch, tx, ty, px, py) {
    const cell = (Math.floor(tx / 5) + Math.floor(ty / 4)) % 5;
    const patch = () => [meadow, sand, pavement, gulepBed, (a, b, c, d) => grass(a, b, c, d)][cell](px, py, tx, ty);
    switch (ch) {
      case '.': patch(); return true;
      case ',': patch(); if (U.hash(tx, ty, 8) > 0.5) { R(px + 7, py + 7, 2, 2, '#40e0d0'); R(px + 8, py + 6, 1, 1, '#ffffff'); } return true;
      case '3': R(px, py, 16, 16, '#05020c'); for (let i = 0; i < 2; i++) if (U.hash(tx, ty, i + 30) > 0.6) R(px + Math.floor(U.hash(tx, ty, i) * 15), py + Math.floor(U.hash(tx, ty, i + 5) * 15), 1, 1, i ? '#c070ff' : '#ffffff');
        if (map.tile(tx, ty - 1) !== '3') { R(px, py, 16, 4, '#5a4a6a'); R(px, py + 4, 16, 2, '#2a1a3a'); } return true;
      case '=': R(px, py, 16, 16, '#05020c'); for (let x = 0; x < 16; x += 4) { R(px + x, py, 3, 16, '#6a3a9a'); R(px + x, py, 1, 16, '#c070ff'); } return true;
      case 'B': case 'D': patch(); return true;
    }
    return false;
  }
  // ---------------- the Dimension's Core ----------------
  function coreTile(map, ch, tx, ty, px, py) {
    const down = map.tile(tx, ty + 1), up = map.tile(tx, ty - 1);
    switch (ch) {
      case '#': case '+': case 'x': case '9': {
        const face = !get(down).s || down === '3' || down === '9';
        if (!face && ch === '#') { R(px, py, 16, 16, '#0e0818'); if ((tx + ty) % 4 === 0) R(px + 7, py + 7, 2, 2, '#2a1a40'); return true; }
        R(px, py, 16, 16, '#2a1a44'); R(px, py, 16, 2, '#4a3a6a');
        R(px + 3, py + 4, 10, 1, '#40e0d0'); R(px + 3, py + 4, 1, 6, '#40e0d0'); R(px + 12, py + 7, 1, 5, '#c070ff'); R(px + 6, py + 11, 7, 1, '#c070ff');
        R(px, py + 14, 16, 2, '#0e0818');
        if (ch === '+') { R(px + 6, py + 3, 4, 7, '#40e0d0'); R(px + 7, py + 2, 2, 2, '#c0fff0'); }
        return true;
      }
      case '_': case '!': case 'i':
        R(px, py, 16, 16, '#2a1a40'); R(px, py, 16, 1, '#3a2a5a'); R(px, py, 1, 16, '#3a2a5a');
        if ((tx * 3 + ty * 5) % 7 === 0) R(px + 6, py + 6, 4, 4, '#3a2a5a');
        if (get(up).s && up !== '3') R(px, py, 16, 2, '#0e0818');
        if (ch === '!') for (let s2 = 0; s2 < 4; s2++) { R(px + 1, py + s2 * 4, 14, 3, U.shade('#6a5a9a', 1 - s2 * 0.12)); R(px + 1, py + s2 * 4 + 3, 14, 1, '#0e0818'); }
        if (ch === 'i') { R(px + 4, py, 8, 15, '#30b0b0'); R(px + 4, py, 2, 15, '#a0fff0'); R(px + 10, py, 2, 15, '#185a68'); R(px + 3, py + 12, 10, 4, '#0e0818'); }
        return true;
    }
    return false;
  }
  // ---------------- pits ----------------
  function pit(map, tx, ty, px, py) {
    R(px, py, 16, 16, '#05030a');
    const up = map.tile(tx, ty - 1);
    if (up !== '3') { R(px, py, 16, 5, map.theme === 'temple' ? '#5a4a5a' : '#6a5a4a'); R(px, py + 5, 16, 2, '#2a1a2a'); R(px, py, 16, 1, map.theme === 'plains' ? '#7ab08a' : '#9a8a9a'); }
    if (map.tile(tx - 1, ty) !== '3') R(px, py, 1, 16, '#2a1a2a');
    if (map.tile(tx + 1, ty) !== '3') R(px + 15, py, 1, 16, '#2a1a2a');
    if (U.hash(tx, ty, 3) > 0.8) R(px + 7, py + 11, 1, 1, '#3a2a5a');
  }
  // ---------------- plains theme (The Gulep Plains) ----------------
  function meadow(px, py, tx, ty) {
    R(px, py, 16, 16, '#7ab08a');
    for (let i = 0; i < 7; i++) { const hx = Math.floor(U.hash(tx, ty, i) * 15), hy = Math.floor(U.hash(tx, ty, i + 20) * 14); R(px + hx, py + hy, 1, 2, i % 3 === 0 ? '#a8a0d8' : '#5a9070'); }
  }
  function plainsTile(map, ch, tx, ty, px, py) {
    switch (ch) {
      case '.': meadow(px, py, tx, ty); return true;
      case ',': meadow(px, py, tx, ty);
        for (let i = 0; i < 3; i++) { const fx = 2 + Math.floor(U.hash(tx, ty, i + 40) * 11), fy = 2 + Math.floor(U.hash(tx, ty, i + 50) * 11), c = ['#c070ff', '#70c0ff', '#ff90d0'][i % 3]; R(px + fx, py + fy, 1, 1, '#ffffff'); R(px + fx - 1, py + fy, 1, 1, c); R(px + fx + 1, py + fy, 1, 1, c); R(px + fx, py + fy - 1, 1, 1, c); R(px + fx, py + fy + 1, 1, 1, c); }
        return true;
      case 'T': meadow(px, py, tx, ty);
        R(px + 7, py + 9, 2, 7, '#e8e0f0'); R(px + 7, py + 9, 1, 7, '#ffffff');
        for (let y = 0; y < 11; y++) for (let x = 0; x < 16; x++) { const d = ((x - 7.5) / 7.5) ** 2 + ((y - 5) / 5.2) ** 2; if (d <= 1) R(px + x, py + y, 1, 1, d > 0.8 ? '#5a3a8a' : (x + y) % 5 === 0 ? '#e4b8ff' : x < 7 ? '#a070d8' : '#8a5ac0'); }
        return true;
      case '#': {
        const face = !get(map.tile(tx, ty + 1)).s;
        if (!face) { R(px, py, 16, 16, '#5a5068'); R(px, py, 16, 1, '#6a6078'); return true; }
        R(px, py, 16, 16, '#8a809a'); R(px, py, 16, 2, '#aaa0ba'); R(px, py + 7, 16, 1, '#6a6078'); R(px + 7, py + 2, 1, 5, '#6a6078'); R(px + 3, py + 8, 1, 8, '#6a6078'); R(px + 11, py + 8, 1, 8, '#6a6078');
        if (U.hash(tx, ty, 2) > 0.6) { R(px + 4, py + 10, 3, 1, '#c070ff'); R(px + 5, py + 9, 1, 3, '#c070ff'); }
        R(px, py + 15, 16, 1, '#4a4058'); return true;
      }
      case 'B': case 'D': meadow(px, py, tx, ty); return true;
    }
    return false;
  }
  // ---------------- temple theme (The Gulep Temple) ----------------
  function templeTile(map, ch, tx, ty, px, py) {
    const down = map.tile(tx, ty + 1), up = map.tile(tx, ty - 1);
    switch (ch) {
      case '#': case '+': case 'x': {
        const face = !get(down).s || down === '%' || down === '3';
        if (!face && ch === '#') { R(px, py, 16, 16, '#2a2234'); if ((tx + ty * 2) % 4 === 0) R(px + 6, py + 6, 3, 3, '#342a40'); return true; }
        R(px, py, 16, 16, '#9a8a7a'); R(px, py, 16, 2, '#bcac98');
        for (let r = 0; r < 3; r++) { R(px, py + 5 + r * 4, 16, 1, '#6a5a4a'); R(px + (r % 2 ? 4 : 10), py + 2 + r * 4, 1, 3, '#6a5a4a'); }
        if ((tx * 7 + ty) % 5 === 0) { R(px + 5, py + 4, 6, 1, '#7a3aa0'); R(px + 7, py + 4, 2, 6, '#7a3aa0'); R(px + 5, py + 9, 6, 1, '#7a3aa0'); }
        R(px, py + 15, 16, 1, '#4a3a2a');
        if (ch === '+') { R(px + 6, py + 5, 4, 6, '#3a2a4a'); R(px + 7, py + 3, 2, 3, '#40e0d0'); }
        if (ch === 'x') { R(px + 4, py + 2, 2, 3, '#201820'); R(px + 6, py + 5, 2, 3, '#201820'); R(px + 5, py + 8, 2, 3, '#201820'); R(px + 8, py + 6, 4, 1, '#201820'); }
        return true;
      }
      case '_': case '!': case 'i': case '%':
        R(px, py, 16, 16, '#8a7a8a'); R(px, py, 16, 1, '#9a8a9a'); R(px, py, 1, 16, '#9a8a9a'); R(px + 15, py, 1, 16, '#6a5a6a'); R(px, py + 15, 16, 1, '#6a5a6a');
        if (U.hash(tx, ty, 4) > 0.75) R(px + 5, py + 5, 6, 6, '#7a6a7a');
        if (get(up).s && up !== '%' && up !== '3') R(px, py, 16, 2, '#4a3a4a');
        if (ch === '!') for (let s2 = 0; s2 < 4; s2++) { R(px + 1, py + s2 * 4, 14, 3, U.shade('#bcac98', 1 - s2 * 0.12)); R(px + 1, py + s2 * 4 + 3, 14, 1, '#2a2234'); }
        if (ch === 'i') { R(px + 3, py, 10, 15, '#bcac98'); R(px + 3, py, 3, 15, '#d8c8b0'); R(px + 11, py, 2, 15, '#7a6a5a'); R(px + 2, py + 12, 12, 4, '#5a4a3a'); R(px + 5, py + 3, 6, 5, '#7a3aa0'); R(px + 6, py + 4, 4, 3, '#c070ff'); }
        return true;
    }
    return false;
  }
  // ---------------- sunken theme (The Sunken Gas Station) ----------------
  function sunkenTile(map, ch, tx, ty, px, py) {
    const down = map.tile(tx, ty + 1), up = map.tile(tx, ty - 1);
    switch (ch) {
      case '#': case '+': case 'x': case '9': {
        const face = !get(down).s || down === '%' || down === '7' || down === '9';
        if (!face && ch === '#') { R(px, py, 16, 16, '#14222a'); if ((tx * 3 + ty) % 5 === 0) R(px + 5, py + 6, 3, 2, '#1c2e36'); return true; }
        R(px, py, 16, 16, '#d8e0d8');
        for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 * 4; x < 16; x += 8) R(px + x, py + y, 4, 4, '#2a8a8a');
        R(px, py, 16, 1, '#ffffff'); R(px, py + 12, 16, 4, '#3a4a48'); R(px, py + 12, 16, 1, '#5a6a68');
        for (let i = 0; i < 3; i++) R(px + Math.floor(U.hash(tx, ty, i + 5) * 13), py + 2 + Math.floor(U.hash(tx, ty, i) * 9), 2, 3, '#4a5a3a');
        if (ch === '+') { R(px + 3, py + 3, 10, 3, '#3a2a3a'); }
        if (ch === 'x') { R(px + 4, py + 2, 2, 3, '#101818'); R(px + 6, py + 5, 2, 3, '#101818'); R(px + 5, py + 8, 2, 3, '#101818'); R(px + 8, py + 6, 4, 1, '#101818'); }
        return true;
      }
      case '_': case '!': case 'i': case '%': case '7':
        R(px, py, 16, 16, (tx + ty) % 2 ? '#8a9a90' : '#7a8a80');
        R(px, py, 16, 1, '#6a7a70'); R(px, py, 1, 16, '#6a7a70');
        if (U.hash(tx, ty, 9) > 0.7) R(px + 4, py + 6, 5, 3, '#5a6a50');
        if (get(up).s && up !== '%' && up !== '7') R(px, py, 16, 2, '#3a4a48');
        if (ch === '!') for (let s2 = 0; s2 < 4; s2++) { R(px + 1, py + s2 * 4, 14, 3, U.shade('#a0b0a8', 1 - s2 * 0.12)); R(px + 1, py + s2 * 4 + 3, 14, 1, '#14222a'); }
        if (ch === 'i') { R(px + 3, py, 10, 15, '#d8e0d8'); R(px + 3, py, 3, 15, '#ffffff'); R(px + 11, py, 2, 15, '#8a9a98'); R(px + 2, py + 12, 12, 4, '#3a4a48'); R(px + 5, py + 4, 6, 2, '#2a8a8a'); }
        return true;
    }
    return false;
  }
  // ---------------- factory dungeon theme ----------------
  function factoryTile(map, ch, tx, ty, px, py) {
    const down = map.tile(tx, ty + 1), up = map.tile(tx, ty - 1);
    switch (ch) {
      case '#': case '+': case 'x': {
        const face = !get(down).s || down === '%';
        if (!face && ch !== 'x') { R(px, py, 16, 16, '#22262e'); if ((tx + ty) % 3 === 0) R(px + 4, py + 4, 2, 2, '#2e333c'); return true; }
        R(px, py, 16, 16, '#4a5060'); R(px, py, 16, 2, '#6a7080'); R(px, py + 7, 16, 1, '#3a404c');
        R(px + 2, py + 3, 1, 1, '#8a90a0'); R(px + 13, py + 3, 1, 1, '#8a90a0'); R(px + 2, py + 10, 1, 1, '#8a90a0'); R(px + 13, py + 10, 1, 1, '#8a90a0');
        for (let x = 0; x < 16; x += 4) { R(px + x, py + 13, 2, 3, '#e0c030'); R(px + x + 2, py + 13, 2, 3, '#1a1a1a'); }
        if (ch === '+') { R(px + 5, py + 3, 6, 7, '#2a2a30'); R(px + 6, py + 4, 4, 5, '#8a8040'); }
        if (ch === 'x') { R(px + 4, py + 2, 2, 3, '#14161c'); R(px + 6, py + 5, 2, 3, '#14161c'); R(px + 5, py + 8, 2, 3, '#14161c'); R(px + 8, py + 6, 4, 1, '#14161c'); R(px + 10, py + 9, 2, 3, '#14161c'); }
        return true;
      }
      case '_': case '!': case 'i': case '%':
        R(px, py, 16, 16, '#5a5e68');
        for (let y = 2; y < 16; y += 4) for (let x = (y / 2) % 4; x < 16; x += 4) R(px + x, py + y, 2, 1, '#6a6e7a');
        if (get(up).s && up !== '%') R(px, py, 16, 2, '#33373f');
        if (ch === '!') for (let s = 0; s < 4; s++) { R(px + 1, py + s * 4, 14, 3, U.shade('#8a90a0', 1 - s * 0.12)); R(px + 1, py + s * 4 + 3, 14, 1, '#22262e'); }
        if (ch === 'i') { R(px + 3, py, 10, 15, '#6a7080'); R(px + 3, py, 3, 15, '#8a90a0'); R(px + 11, py, 2, 15, '#3a404c'); R(px + 2, py + 12, 12, 4, '#3a404c'); for (let y = 3; y < 12; y += 4) R(px + 4, py + y, 8, 1, '#4a5060'); }
        return true;
    }
    return false;
  }
  function gulepBed(px, py, tx, ty) {
    R(px, py, 16, 16, '#3a2650');
    for (let i = 0; i < 5; i++) R(px + Math.floor(U.hash(tx, ty, i) * 15), py + Math.floor(U.hash(tx, ty, i + 9) * 15), 2, 1, i % 2 ? '#2a1a3c' : '#5a3a78');
    if (U.hash(tx, ty, 77) > 0.7) { R(px + 3, py + 8, 6, 1, '#24163a'); R(px + 8, py + 9, 4, 1, '#24163a'); }
  }
  // Gulep palette: hue-rotate + darken everything that isn't native Gulep terrain
  const GULEP_EXEMPT = 'GZVR';
  const HUE = (() => {
    const a = 165 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
      0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283,
      0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072];
  })();
  function recolor(ctx, x, y, w, h) {
    const img = ctx.getImageData(x, y, w, h), d = img.data, m = HUE;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const nr = m[0] * r + m[1] * g + m[2] * b, ng = m[3] * r + m[4] * g + m[5] * b, nb = m[6] * r + m[7] * g + m[8] * b;
      const l = (nr + ng + nb) / 3;   // pull toward grey a little, then darken into a dusky violet
      d[i] = U.clamp((nr * 0.7 + l * 0.3) * 0.62 + 12, 0, 255);
      d[i + 1] = U.clamp((ng * 0.7 + l * 0.3) * 0.5 + 4, 0, 255);
      d[i + 2] = U.clamp((nb * 0.7 + l * 0.3) * 0.72 + 26, 0, 255);
    }
    ctx.putImageData(img, x, y);
  }
  function drawBush(ctx, px, py, tx, ty) {
    const old = X; X = ctx;
    R(px + 1, py + 3, 14, 12, '#1f5a26');
    R(px + 2, py + 2, 12, 12, '#3e8f3a');
    R(px + 3, py + 3, 5, 3, '#6cc050'); R(px + 9, py + 6, 3, 2, '#5ab04a'); R(px + 4, py + 9, 3, 2, '#5ab04a');
    R(px + 2, py + 13, 12, 2, '#1f5a26');
    R(px + 10, py + 3, 1, 1, '#e8f0a0');
    X = old;
  }
  function wood(px, py, tx, ty) {
    R(px, py, 16, 16, '#a8703f');
    for (let y = 0; y < 16; y += 4) {
      R(px, py + y + 3, 16, 1, '#7a4a24');
      const o = ((ty * 4 + y) * 7 + 3) % 16;
      R(px + o, py + y, 1, 3, '#7a4a24');
      R(px + ((o + 3) % 16), py + y + 1, 3, 1, '#b8804a');
    }
  }
  function furniture(ch, px, py, tx, ty, map) {
    switch (ch) {
      case 'E':
        R(px + 1, py, 14, 16, '#6a4423'); R(px + 2, py + 1, 12, 4, '#f0f0f0'); R(px + 2, py + 5, 12, 10, '#c03030'); R(px + 2, py + 5, 12, 2, '#e05050');
        R(px + 2, py + 9, 12, 1, '#a02020'); break;
      case 'Y':
        R(px + 1, py + 13, 14, 3, '#5a3a20');
        R(px + 1, py + 2, 14, 11, '#2a2a34'); R(px + 2, py + 3, 12, 8, '#3a5a8a');
        R(px + 6, py, 1, 2, '#888'); R(px + 10, py, 1, 2, '#888');
        // Farkum logo on screen
        R(px + 6, py + 4, 4, 1, '#ffd84a'); R(px + 6, py + 4, 1, 6, '#ffd84a'); R(px + 6, py + 7, 3, 1, '#ffd84a');
        break;
      case 'M':
        R(px + 2, py + 6, 12, 9, '#7a4a2a'); R(px + 3, py + 7, 10, 7, '#9a6a3a');
        R(px + 4, py + 2, 8, 5, '#d8b060'); R(px + 5, py + 3, 6, 3, '#f0d080'); R(px + 12, py + 4, 2, 1, '#f0d080');
        break;
      case 'Q':
        R(px + 1, py + 2, 14, 10, '#7a4a24'); R(px + 2, py + 3, 12, 8, '#b07848'); R(px + 3, py + 12, 2, 4, '#5a3a1e'); R(px + 11, py + 12, 2, 4, '#5a3a1e');
        R(px + 4, py + 4, 4, 3, '#f0f0f0'); break;
      case 'X':
        R(px + 1, py + 1, 14, 14, '#8a5a2a'); R(px + 2, py + 2, 12, 12, '#b07838'); R(px + 2, py + 7, 12, 2, '#8a5a2a'); R(px + 7, py + 2, 2, 12, '#8a5a2a'); break;
      case 'P':
        R(px + 4, py + 10, 8, 6, '#b05a30'); R(px + 5, py + 11, 3, 3, '#d07a48');
        R(px + 3, py + 2, 10, 8, '#2f7a32'); R(px + 5, py + 1, 6, 4, '#5ab04a'); R(px + 2, py + 5, 3, 3, '#3f9440'); R(px + 11, py + 5, 3, 3, '#3f9440'); break;
      case 'j':
        R(px, py + 3, 16, 9, '#6a4423'); R(px, py + 3, 16, 2, '#8a6a3a'); R(px + 1, py + 12, 2, 4, '#4a2a14'); R(px + 13, py + 12, 2, 4, '#4a2a14');
        R(px + 3, py + 1, 2, 5, '#8a8a9a'); R(px + 2, py + 1, 4, 2, '#5a5a6a'); R(px + 9, py + 2, 5, 2, '#c8a040'); R(px + 10, py + 6, 3, 3, '#9a4ad0'); break;
      case 'z':
        R(px + 1, py + 1, 14, 15, '#3a3a44'); R(px + 2, py + 2, 12, 4, '#5a5a64'); R(px + 3, py + 3, 3, 2, '#202024'); R(px + 10, py + 3, 3, 2, '#202024'); R(px + 3, py + 8, 10, 6, '#2a2a30'); R(px + 5, py + 10, 6, 1, '#ff7020'); break;
      case 'q':
        R(px + 4, py + 2, 8, 8, '#8a5a2a'); R(px + 4, py + 9, 8, 3, '#b07838'); R(px + 4, py + 12, 2, 4, '#5a3a1e'); R(px + 10, py + 12, 2, 4, '#5a3a1e'); break;
      case 'K': {
        const l = map.tile(tx - 1, ty) !== 'K', r = map.tile(tx + 1, ty) !== 'K';
        R(px, py + 2, 16, 14, '#8a5a2a'); R(px, py + 2, 16, 4, '#d0a060'); R(px, py + 6, 16, 1, '#5a3a1e');
        for (let x = 2; x < 16; x += 6) R(px + x, py + 8, 1, 7, '#6a4423');
        if (l) R(px, py + 2, 1, 14, '#5a3a1e'); if (r) R(px + 15, py + 2, 1, 14, '#5a3a1e');
        break;
      }
      case 'l':
        R(px + 1, py + 12, 14, 4, '#4a4a5a');
        [2, 7, 12].forEach((x, i) => { R(px + x - 1, py + 1, 4, 11, '#a0c0d0'); R(px + x, py + 4 + i, 2, 8 - i, i === 1 ? '#60e0a0' : '#b050e0'); R(px + x - 1, py + 1, 4, 1, '#6a6a7a'); });
        break;
    }
  }

  // ------------- bake a whole map -------------
  function bake(map) {
    const [c, x] = U.makeCanvas(map.w * TILE, map.h * TILE);
    X = x;
    map.anim = [];
    for (let ty = 0; ty < map.h; ty++) for (let tx = 0; tx < map.w; tx++) {
      drawTile(map, tx, ty, tx * TILE, ty * TILE);
      const ch = map.tile(tx, ty);
      if (get(ch).a) map.anim.push({ tx, ty, ch });
    }
    (map.buildings || []).forEach(b => drawBuilding(x, b));
    if (map.world === 'gulep') {
      recolor(x, 0, 0, c.width, c.height);
      X = x;
      for (let ty = 0; ty < map.h; ty++) for (let tx = 0; tx < map.w; tx++) if (GULEP_EXEMPT.includes(map.tile(tx, ty))) drawTile(map, tx, ty, tx * TILE, ty * TILE);
    }
    map.baked = c;
    return c;
  }
  function rebakeTile(map, tx, ty) {
    if (!map.baked) return;
    X = map.baked.getContext('2d');
    drawTile(map, tx, ty, tx * TILE, ty * TILE);
    if (map.world === 'gulep' && !GULEP_EXEMPT.includes(map.tile(tx, ty))) recolor(X, tx * TILE, ty * TILE, TILE, TILE);
  }
  function drawBuilding(ctx, b) {
    X = ctx;
    const px = b.x * TILE, py = b.y * TILE, w = b.w * TILE, h = b.h * TILE;
    const roofH = h - 32;
    const wall = b.wall || '#e8d8b0', roof = b.roof || '#b04a3a';
    // walls
    R(px, py + roofH, w, 32, wall);
    R(px, py + roofH, w, 3, U.shade(wall, 0.7));
    for (let x = 0; x < w; x += 8) R(px + x, py + roofH + 3, 1, 29, U.shade(wall, 0.9));
    R(px, py + h - 3, w, 3, U.shade(wall, 0.65));
    // roof with shingles
    R(px - 2, py, w + 4, roofH + 2, U.shade(roof, 0.6));
    R(px - 1, py, w + 2, roofH, roof);
    for (let y = 2; y < roofH; y += 5) {
      R(px - 1, py + y, w + 2, 1, U.shade(roof, 0.75));
      for (let x = (y / 5 % 2) * 4; x < w; x += 8) R(px + x, py + y + 1, 1, 4, U.shade(roof, 0.8));
    }
    R(px - 1, py, w + 2, 2, U.shade(roof, 1.3));
    if (b.chimney) { R(px + w - 22, py - 8, 8, 12, '#8a5a4a'); R(px + w - 23, py - 9, 10, 3, '#5a3a3a'); }
    // windows
    (b.windows || []).forEach(wx => {
      const x0 = px + wx * TILE + 3, y0 = py + roofH + 7;
      R(x0 - 1, y0 - 1, 12, 11, '#5a3a20'); R(x0, y0, 10, 9, b.night ? '#ffe080' : '#9ad8ff'); R(x0 + 4, y0, 1, 9, '#5a3a20'); R(x0, y0 + 4, 10, 1, '#5a3a20'); R(x0 + 1, y0 + 1, 2, 1, '#ffffff');
      R(x0 - 1, y0 + 9, 12, 2, '#6a4423');
    });
    // door
    if (b.door != null) {
      const dx = px + b.door * TILE, dy = py + h - 26;
      R(dx + 1, dy - 1, 14, 27, U.shade(wall, 0.55));
      R(dx + 2, dy, 12, 26, b.doorColor || '#6a3a1e'); R(dx + 3, dy + 1, 10, 24, U.shade(b.doorColor || '#6a3a1e', 1.25));
      R(dx + 7, dy + 1, 1, 24, b.doorColor || '#6a3a1e'); R(dx + 10, dy + 13, 2, 2, '#f0c040');
    }
    // sign board
    if (b.sign) {
      const sw = Font.width(b.sign) + 6, sx = px + Math.floor((w - sw) / 2), sy = py + roofH - 9;
      R(sx, sy, sw, 11, '#4a2a14'); R(sx + 1, sy + 1, sw - 2, 9, b.signColor || '#e8c878');
      Font.draw(ctx, b.sign, sx + 3, sy + 2, '#3a1a0a');
    }
  }
  // per-frame animated tiles in view
  function drawAnimated(ctx, map, camX, camY, t) {
    const f = Math.floor(t * 4) % 8;
    for (const a of map.anim) {
      const px = a.tx * TILE - camX, py = a.ty * TILE - camY;
      if (px < -16 || py < -16 || px > VW || py > PLAY_H) continue;
      if (a.ch === 'Z') {
        const t2 = t * 3 + a.tx * 0.7 + a.ty * 0.4;
        ctx.fillStyle = '#6a1a90'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#9a3ad0';
        for (let i = 0; i < 3; i++) ctx.fillRect(px + ((i * 6 + Math.floor(t2 * 2)) % 14), py + 3 + i * 5, 4, 2);
        ctx.fillStyle = '#e4b8ff'; if (Math.sin(t2 + a.tx) > 0.85) ctx.fillRect(px + 7, py + 7, 2, 2);
        ctx.fillStyle = '#3a0a58'; if (map.tile(a.tx, a.ty - 1) !== 'Z') ctx.fillRect(px, py, 16, 2);
      } else if ((a.ch === '%' || a.ch === '7') && map.theme === 'sunken') {
        const t2 = t * 1.5 + a.tx * 0.8 + a.ty * 0.6;
        ctx.fillStyle = '#10201c'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#1e3a30'; for (let i = 0; i < 3; i++) ctx.fillRect(px + ((i * 6 + Math.floor(t2 * 2)) % 14), py + 3 + i * 5, 4, 1);
        ctx.fillStyle = ['#7a3a8a', '#3a8a8a', '#8a8a3a'][Math.floor(t2 + a.tx) % 3]; if (Math.sin(t2 * 1.7 + a.ty) > 0.6) ctx.fillRect(px + 5, py + 8, 5, 1);
        if (!'%7'.includes(map.tile(a.tx, a.ty - 1))) { ctx.fillStyle = '#3a4a48'; ctx.fillRect(px, py, 16, 2); }
        if (a.ch === '7' && Game.lanternOn) {
          ctx.fillStyle = 'rgba(120,255,230,' + (0.55 + Math.sin(t * 4 + a.tx) * 0.15) + ')';
          for (let y = 1; y < 16; y += 4) ctx.fillRect(px + 1, py + y, 14, 3);
          ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(px + 1, py + 1, 14, 1);
        }
      } else if (a.ch === '%' && map.theme === 'temple') {
        const t2 = t * 1.6 + a.tx * 0.7 + a.ty * 0.5;
        ctx.fillStyle = '#3a1a5a'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#6a3a9a'; for (let i = 0; i < 3; i++) ctx.fillRect(px + ((i * 6 + Math.floor(t2 * 2)) % 14), py + 3 + i * 5, 4, 1);
        ctx.fillStyle = '#40e0d0'; if (Math.sin(t2 * 1.3 + a.tx) > 0.8) ctx.fillRect(px + 7, py + 8, 2, 2);
        if (map.tile(a.tx, a.ty - 1) !== '%') { ctx.fillStyle = '#4a3a4a'; ctx.fillRect(px, py, 16, 2); }
      } else if (a.ch === 'a') {
        ctx.fillStyle = '#5a2a7a'; ctx.fillRect(px, py, 16, 16); ctx.fillStyle = '#7a3a9a'; ctx.fillRect(px + 1, py + 1, 14, 14);
        const k = Math.floor(t * 12 + a.tx * 3 + a.ty * 5);
        ctx.fillStyle = k % 5 === 0 ? '#ffffff' : '#a0f0ff';
        ctx.fillRect(px + (k * 7) % 13 + 1, py + (k * 5) % 13 + 1, 2, 1); ctx.fillRect(px + (k * 3 + 6) % 13 + 1, py + (k * 11) % 13 + 1, 1, 2);
      } else if (a.ch === '9') {
        if (Game.lanternOn) {
          ctx.fillStyle = 'rgba(16,24,28,' + (0.55 + Math.sin(t * 5 + a.ty) * 0.15) + ')'; ctx.fillRect(px, py, 16, 16);
          ctx.fillStyle = 'rgba(160,255,240,0.5)'; for (let i = 0; i < 4; i++) ctx.fillRect(px + ((i * 5 + Math.floor(t * 10)) % 15), py + ((i * 7 + Math.floor(t * 6)) % 15), 1, 2);
        }
      } else if (a.ch === '+' && (map.theme === 'sunken' || map.theme === 'subway')) {
        const on = Math.sin(t * 17 + a.tx * 3) > -0.6;
        ctx.fillStyle = on ? '#ff60c0' : '#5a2a4a'; ctx.fillRect(px + 3, py + 3, 10, 3); if (on) { ctx.fillStyle = '#ffd0f0'; ctx.fillRect(px + 4, py + 4, 8, 1); }
      } else if (a.ch === '%' && map.theme === 'factory') {
        const t2 = t * 2 + a.tx * 0.9 + a.ty * 0.5;
        ctx.fillStyle = '#a02a08'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#e05a10'; for (let i = 0; i < 3; i++) ctx.fillRect(px + ((i * 7 + Math.floor(t2 * 3)) % 14), py + 2 + i * 5, 5, 2);
        ctx.fillStyle = '#ffd040'; if (Math.sin(t2 * 2 + a.tx) > 0.7) ctx.fillRect(px + 6, py + 8, 2, 2);
        if (!'%'.includes(map.tile(a.tx, a.ty - 1))) { ctx.fillStyle = '#33373f'; ctx.fillRect(px, py, 16, 2); }
      } else if (DEF[a.ch] && DEF[a.ch].conv) {
        const v = DEF[a.ch].conv, rev = map.convFlip && map.convFlip(a.tx, a.ty) ? -1 : 1;
        const o = Math.floor(t * 24) % 8;
        ctx.fillStyle = '#c8a030';
        for (let k = -1; k < 2; k++) {
          const d = (k * 8 + o * rev + 16) % 16;
          if (v[0]) { const x = px + (v[0] * rev > 0 ? d : 15 - d); for (let j = 0; j < 3; j++) ctx.fillRect(x - j * v[0] * rev, py + 5 + j, 1, 6 - j * 2); }
          else { const y = py + (v[1] * rev > 0 ? d : 15 - d); for (let j = 0; j < 3; j++) ctx.fillRect(px + 5 + j, y - j * v[1] * rev, 6 - j * 2, 1); }
        }
      } else if (a.ch === '~' || a.ch === '%') {
        X = ctx;
        if (a.ch === '~' && map.theme === 'industrial') { ctx.fillStyle = '#4a5a48'; ctx.fillRect(px, py, 16, 16); ctx.fillStyle = '#6a7a58'; ctx.fillRect(px + ((Math.floor(t * 3) + a.tx * 5) % 12), py + 5, 4, 1); ctx.fillRect(px + ((Math.floor(t * 3) + a.tx * 3 + 6) % 12), py + 11, 3, 1); if (map.tile(a.tx, a.ty - 1) !== '~') { ctx.fillStyle = '#6a665c'; ctx.fillRect(px, py, 16, 2); } continue; }
        const above = map.tile(a.tx, a.ty - 1);
        water(px, py, f, a.ch === '%', above !== a.ch && above !== 'd', a.tx, a.ty);
        if (a.ch === '~' && above === 'd') { /* under dock */ }
      } else if (a.ch === '+' && map.theme === 'factory') {
        const on = Math.sin(t * 13 + a.tx * 7) > -0.85;
        ctx.fillStyle = on ? '#ffe070' : '#8a8040'; ctx.fillRect(px + 6, py + 4, 4, 5); if (on) { ctx.fillStyle = '#ffffff'; ctx.fillRect(px + 7, py + 5, 1, 2); }
      } else if (a.ch === '+') torchFlame(ctx, px, py, t);
      else if (a.ch === 'l') {
        ctx.fillStyle = '#ffffff';
        const bub = Math.floor(t * 6 + a.tx) % 8;
        ctx.fillRect(px + 2, py + 11 - bub, 1, 1); ctx.fillRect(px + 12, py + 11 - ((bub + 4) % 8), 1, 1);
      }
    }
  }
  return { DEF, get, conv: ch => (DEF[ch] && DEF[ch].conv) || null, bake, recolor, rebakeTile, drawAnimated, drawBush, drawTile, solid: ch => !!get(ch).s, blocksProj: ch => !!get(ch).p, isWater: ch => !!get(ch).w };
})();
