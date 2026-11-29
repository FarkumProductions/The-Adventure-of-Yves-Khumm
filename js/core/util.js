'use strict';
/* =========================================================================
   CORE UTILITIES & CONSTANTS
   The Adventures of Yves Khumm — Farkum Productions
   ========================================================================= */

const TILE = 16;
const VW = 320;            // internal render width
const VH = 192;            // internal render height
const HUD_H = 16;          // HUD band at top
const PLAY_H = VH - HUD_H; // 176 px = 11 tiles
const ROOM_W = 20;         // dungeon room size in tiles (matches viewport)
const ROOM_H = 11;

const U = {
  clamp: (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp: (a, b, t) => a + (b - a) * t,
  sign: v => (v < 0 ? -1 : v > 0 ? 1 : 0),
  dist: (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay),
  rnd: (a, b) => a + Math.random() * (b - a),
  irnd: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  pick: arr => arr[Math.floor(Math.random() * arr.length)],
  overlap: (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y,
  pointIn: (px, py, r) => px >= r.x && py >= r.y && px < r.x + r.w && py < r.y + r.h,
  approach: (v, target, amt) => (v < target ? Math.min(v + amt, target) : Math.max(v - amt, target)),
  // deterministic hash for tile variation
  hash(x, y, s = 0) {
    let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  },
  // seeded RNG (mulberry32)
  rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  dirVec: { down: { x: 0, y: 1 }, up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } },
  vecDir: (x, y) => (Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down')),
  opposite: { up: 'down', down: 'up', left: 'right', right: 'left' },
  makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return [c, x];
  },
  // brighten / darken a #rrggbb colour
  shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (f < 1) { r *= f; g *= f; b *= f; }
    else { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); }
    const h = v => U.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  },
  mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
    return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
  },
  fmtTime(sec) {
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  },
  key: (x, y) => x + ',' + y,
};
