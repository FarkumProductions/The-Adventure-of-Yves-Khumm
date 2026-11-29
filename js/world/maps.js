'use strict';
/* =========================================================================
   MAPS — every location is built here.
   Coordinates are in tiles unless noted. To add a region, write a builder
   returning a map definition and register it in MAPS.
   Map definition fields:
     id, name, region, type ('overworld'|'interior'|'dungeon'), music,
     rows (array of strings) | grid, outside (tile char beyond edges),
     rooms (true = Zelda-style screen rooms of 20x11), dark (0..1),
     buildings, objects, enemies, warps, reads (tile text), landmarks,
     musicZones, bushLoot, onRoomEnter(roomKey), world ('ordinary'|'gulep')
   ========================================================================= */
class GameMap {
  constructor(def) {
    Object.assign(this, def);
    this.grid = def.rows.map(r => r.split(''));
    this.h = this.grid.length;
    this.w = this.grid[0].length;
  }
  tile(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this.outside || '0'; return this.grid[y][x]; }
  set(x, y, ch) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.grid[y][x] = ch; }
  roomOf(px, py) { return { rx: Math.floor(px / (ROOM_W * TILE)), ry: Math.floor(py / (ROOM_H * TILE)) }; }
}

const MapBuild = {
  grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); },
  rect(g, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && i >= 0 && i < g[0].length) g[j][i] = ch; },
  rows: g => g.map(r => r.join('')),
};

// ---------------------------------------------------------------------------
// KHUMMTOWN (overworld, 60x44)
// ---------------------------------------------------------------------------
function buildKhummtown(world) {
  const W = 60, H = 44, B = MapBuild;
  const g = B.grid(W, H, '.');
  const R = U.rng(4242);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (R() < 0.05) g[y][x] = ',';
  // border woods
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x > 57 || y > 41) g[y][x] = 'T';
  // Whispering Woods (NW)
  for (let y = 2; y <= 15; y++) for (let x = 2; x <= 23; x++) if (R() < (y === 15 ? 0.5 : 0.85)) g[y][x] = 't';
  // cliff & Murmur Cave
  B.rect(g, 6, 2, 16, 3, 'C');
  g[4][13] = 'c'; g[4][14] = 'c';
  // forest trail
  B.rect(g, 13, 5, 2, 6, '='); B.rect(g, 13, 9, 6, 2, '='); B.rect(g, 17, 9, 2, 6, '=');
  B.rect(g, 17, 13, 7, 2, '='); B.rect(g, 22, 13, 2, 10, '=');
  // soften trail edges
  for (let y = 5; y <= 16; y++) for (let x = 2; x <= 24; x++) if (g[y][x] === '=') {
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (g[y + dy] && g[y + dy][x + dx] === 't' && R() < 0.45) g[y + dy][x + dx] = '.'; });
  }
  // hidden clearing (heart piece) behind two bushes
  B.rect(g, 3, 6, 6, 5, '.'); B.rect(g, 9, 8, 4, 1, '.'); g[8][11] = 'b'; g[8][12] = 'b';
  // east clearing (Pip's ball)
  B.rect(g, 19, 3, 5, 5, '.'); B.rect(g, 19, 6, 2, 4, '.');
  // spitter nook
  g[11][20] = '.'; g[11][19] = '.'; g[12][20] = '.';
  // ---- town ----
  B.rect(g, 2, 23, 58, 2, '=');                          // main road
  g[23][58] = 'g'; g[24][58] = 'g';                      // east gate
  B.rect(g, 24, 16, 15, 13, ':');                        // plaza
  B.rect(g, 30, 21, 3, 3, 'f');                          // fountain
  B.rect(g, 31, 29, 2, 6, '=');                          // south road
  B.rect(g, 4, 35, 49, 2, '=');                          // residential street
  B.rect(g, 6, 22, 1, 1, '=');                           // Yves door path
  B.rect(g, 43, 20, 1, 3, '=');                          // workshop path
  B.rect(g, 10, 32, 1, 3, '='); B.rect(g, 17, 32, 1, 3, '='); B.rect(g, 42, 33, 1, 2, '=');
  // farm
  B.rect(g, 6, 38, 17, 1, 'F'); B.rect(g, 6, 38, 1, 4, 'F'); B.rect(g, 22, 38, 1, 4, 'F'); g[38][14] = '.';
  B.rect(g, 7, 39, 15, 3, '.'); B.rect(g, 8, 40, 6, 2, '*'); B.rect(g, 16, 40, 5, 2, '*');
  // pond & dock
  B.rect(g, 42, 38, 12, 4, '~'); B.rect(g, 44, 37, 8, 1, '~'); B.rect(g, 47, 37, 2, 4, 'd');
  // NE meadow trees + Stirner grove
  [[26, 4], [30, 3], [35, 7], [41, 4], [44, 7], [27, 8], [46, 3], [33, 9], [24, 12], [36, 12]].forEach(([x, y]) => g[y][x] = 'T');
  B.rect(g, 48, 2, 10, 7, 'T');
  [[50, 8], [50, 7], [51, 7], [52, 7], [52, 6], [53, 6], [53, 5], [54, 5], [54, 3], [55, 3], [56, 3], [54, 4], [55, 4], [56, 4], [55, 5], [56, 5]].forEach(([x, y]) => g[y][x] = 'h');
  // bush ring (fragment) in meadow
  [[37, 5], [38, 5], [39, 5], [37, 6], [39, 6], [37, 7], [38, 7], [39, 7]].forEach(([x, y]) => g[y][x] = 'b');
  g[6][38] = '.';
  // decorative bushes
  [[11, 18], [12, 18], [11, 19], [3, 26], [4, 26], [20, 28], [21, 28], [37, 30], [38, 30], [47, 26], [48, 26], [55, 30], [55, 31], [2, 31],
   [44, 13], [45, 13], [25, 32], [21, 20], [34, 33], [49, 33], [3, 37], [4, 37], [56, 12], [56, 13]].forEach(([x, y]) => { if (g[y][x] === '.' || g[y][x] === ',') g[y][x] = 'b'; });
  // flowers around houses
  [[3, 21], [10, 21], [7, 32], [13, 32], [14, 32], [20, 32], [46, 32], [39, 32], [40, 21], [47, 20]].forEach(([x, y]) => { if (g[y][x] === '.') g[y][x] = ','; });
  // pond island (only reachable by crossing between worlds)
  [[51, 39], [52, 39], [51, 40], [52, 40]].forEach(([x, y]) => g[y][x] = '.');
  // meadow stream with a footbridge (it is a goo moat with a broken bridge on the Gulep side)
  B.rect(g, 47, 12, 1, 9, '~'); g[15][47] = 'N'; g[16][47] = 'N';
  // bush ring hiding the meadow Shift Pad
  [[50, 17], [51, 17], [52, 17], [50, 18], [52, 18], [50, 19], [51, 19], [52, 19]].forEach(([x, y]) => g[y][x] = 'b');
  g[18][51] = '.';
  // rocks guarding a cache (Industrial Hammer)
  [[42, 10], [44, 10], [43, 9], [43, 11]].forEach(([x, y]) => g[y][x] = 'r');
  const roadOpen = !!S.flags.roadOpen;
  if (roadOpen) { g[23][58] = '='; g[24][58] = '='; }

  const buildings = [
    { x: 4, y: 17, w: 6, h: 5, door: 2, roof: '#3a6ab0', wall: '#f0e0c0', windows: [0, 4], chimney: true },
    { x: 27, y: 10, w: 7, h: 6, door: 3, roof: '#c04a3a', wall: '#f0d8a8', windows: [1, 5], sign: 'SHOP' },
    { x: 41, y: 15, w: 6, h: 5, door: 2, roof: '#6a6a7a', wall: '#c8b898', windows: [0, 4], sign: 'WORKSHOP', chimney: true },
    { x: 8, y: 27, w: 5, h: 5, door: 2, roof: '#8a4ab0', wall: '#f0e8d8', windows: [0, 4] },
    { x: 15, y: 27, w: 5, h: 5, door: 2, roof: '#3a9a5a', wall: '#f0e0c8', windows: [0, 4] },
    { x: 24, y: 30, w: 5, h: 5, door: 2, roof: '#d08a30', wall: '#f0e0c0', windows: [0, 4], sign: 'POST' },
    { x: 40, y: 28, w: 6, h: 5, door: 2, roof: '#4a8a9a', wall: '#e0e8e8', windows: [0, 4], sign: 'LAB', signColor: '#c0f0e0' },
  ];
  buildings.forEach(b => { MapBuild.rect(g, b.x, b.y, b.w, b.h, 'B'); g[b.y + b.h - 1][b.x + b.door] = 'D'; });

  const PADS = [[45, 21], [52, 40], [54, 24], [51, 18], [36, 27]];
  const pads = PADS.map(([x, y]) => ({ type: 'shiftpad', x, y, cond: () => !!S.items.shifter }));
  if (world === 'gulep') return buildGulepKhummtown(g, buildings, pads, PADS);
  const def = {
    id: 'khummtown', name: 'Khummtown', region: 'khummtown', type: 'overworld', music: 'town', outside: 'T', world: 'ordinary',
    rows: null, buildings,
    musicZones: [
      { x: 2, y: 2, w: 22, h: 14, slot: 'overworld' },
      { x: 42, y: 36, w: 12, h: 6, slot: 'dirty_deckhand' },
      { x: 48, y: 2, w: 10, h: 7, slot: 'secret' },
    ],
    warps: [
      { x: 6, y: 21, to: 'house_yves', tx: 10, ty: 9.6, dir: 'up' },
      { x: 30, y: 15, to: 'shop', tx: 10, ty: 9.6, dir: 'up' },
      { x: 43, y: 19, to: 'workshop', tx: 10, ty: 9.6, dir: 'up' },
      { x: 42, y: 32, to: 'lab', tx: 10, ty: 9.6, dir: 'up' },
      { x: 13, y: 4, w: 2, to: 'cave', tx: 30, ty: 31, dir: 'up' },
      { x: 10, y: 31, locked: 'Old Mabel\'s house. A note on the door: "On the porch. Always on the porch."' },
      { x: 17, y: 31, locked: 'Pip\'s house. From inside: "PIP? Is that you? Don\'t track goo in!"' },
      { x: 26, y: 34, locked: 'Khummtown Post. CLOSED — "Postman\'s back went Gulep."' },
      ...(roadOpen ? [{ x: 59, y: 23, h: 2, to: 'industrial', tx: 3, ty: 24.6, dir: 'right' }] : []),
    ],
    objects: [
      { type: 'fountain', x: 30, y: 21 },
      { type: 'sign', x: 8, y: 22, text: 'YVES KHUMM\'S HOUSE\nVisitors: knock. Gulep: keep out.' },
      { type: 'sign', x: 25, y: 17, text: 'KHUMMTOWN SQUARE\nFountain installed crooked on purpose. (It wasn\'t.)' },
      { type: 'sign', x: 21, y: 18, text: 'WHISPERING WOODS  ▲  MURMUR CAVE\nDO NOT' },
      { type: 'sign', x: 55, y: 22, text: 'EAST ROAD  ►  INDUSTRIAL DISTRICT\nCLOSED BY ORDER OF THE MAYOR (and the goo)' },
      { type: 'sign', x: 41, y: 37, text: 'KHUMM POND\nNo swimming. No fishing for compliments. No Gulep.' },
      { type: 'sign', x: 16, y: 11, text: '"Gone to the cave. Back by supper. Do NOT eat my sandwich." — D.N.\n(The sandwich is gone.)' },
      { type: 'puddle', x: 27, y: 25 }, { type: 'puddle', x: 35, y: 19 }, { type: 'puddle', x: 20, y: 30 },
      { type: 'obelisk', x: 32, y: 5 },
      { type: 'pickup', id: 'hp_woods', item: 'heartpiece', x: 5, y: 8 },
      { type: 'pickup', id: 'ball', item: 'ball', x: 22, y: 4, cond: () => Quests.active('s_ball') && !S.qitems.ball && !Quests.objDone('s_ball', 'find') },
      { type: 'pickup', id: 'frag_meadow', item: 'fragment', x: 38, y: 6 },
      { type: 'lectern', x: 55, y: 3 },
      { type: 'chest', id: 'island_hp', x: 51, y: 39, item: 'heartpiece' },
      { type: 'chest', id: 'meadow_cache', x: 43, y: 10, item: 'farkles', n: 100 },
      { type: 'slick', x: 56, y: 22, w: 2, h: 4, cond: () => !S.flags.slickGone },
      ...pads,
    ],
    bushLoot: { '12,18': { id: 'frag_bush', item: 'fragment' } },
    enemies: [
      { t: 'slime', x: 14, y: 7 }, { t: 'slime', x: 18, y: 11 }, { t: 'slime', x: 21, y: 5 }, { t: 'slime', x: 20, y: 4 },
      { t: 'spitter', x: 20, y: 11 }, { t: 'slime', x: 23, y: 15 },
      { t: 'thornbug', x: 51, y: 13 }, { t: 'thornbug', x: 54, y: 17 }, { t: 'thornbug', x: 52, y: 20 },
      { t: 'chicken', x: 10, y: 40 }, { t: 'chicken', x: 15, y: 39 }, { t: 'chicken', x: 19, y: 40 }, { t: 'chicken', x: 12, y: 41 },
    ],
    landmarks: [
      { id: 'home', x: 6, y: 20, label: 'Home', icon: 'house' },
      { id: 'square', x: 31, y: 22, label: 'Town Square', icon: 'star' },
      { id: 'shop', x: 30, y: 13, label: 'Wendel\'s Shop', icon: 'shop' },
      { id: 'workshop', x: 43, y: 17, label: 'Girtha\'s Workshop', icon: 'house' },
      { id: 'lab', x: 42, y: 30, label: 'Quill\'s Lab', icon: 'house' },
      { id: 'woods', x: 15, y: 10, label: 'Whispering Woods', icon: 'tree' },
      { id: 'cave', x: 13.5, y: 4, label: 'Murmur Cave', icon: 'dungeon' },
      { id: 'pond', x: 48, y: 39, label: 'Khumm Pond', icon: 'water' },
      { id: 'gate', x: 58, y: 23.5, label: 'East Gate', icon: 'gate' },
      { id: 'obelisk', x: 32, y: 5, label: 'The Obelisk', icon: 'star' },
    ],
  };
  def.rows = MapBuild.rows(g);
  return def;
}

// ---------------------------------------------------------------------------
// GULEP KHUMMTOWN — same geography, different contents.
// Rules: you can only cross INTO this world on a Shift Pad; you can return
// to the ordinary world from anywhere that isn't blocked on the other side.
// ---------------------------------------------------------------------------
function buildGulepKhummtown(g, buildings, pads, PADS) {
  const B = MapBuild, R = U.rng(777);
  const slickGone = !!S.flags.slickGone;
  // crystal forest
  for (let y = 2; y <= 15; y++) for (let x = 2; x <= 23; x++) if (g[y][x] === 't' && R() < 0.35) g[y][x] = 'V';
  // a path that only exists here: west through the woods
  B.rect(g, 4, 13, 13, 1, 'G'); g[12][4] = 'G'; g[12][5] = 'G'; g[11][4] = 'G';
  // the pond (and stream) have drained away
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (g[y][x] === '~') g[y][x] = 'G';
  [[43, 41], [53, 38], [44, 38]].forEach(([x, y]) => g[y][x] = 'Z');
  // Murmur Cave is sealed by crystal
  g[4][13] = 'V'; g[4][14] = 'V';
  // east gate: rubble, and the road beyond is pure goo
  g[23][58] = 'R'; g[24][58] = 'R'; g[23][59] = 'Z'; g[24][59] = 'Z';
  // goo moat around the Slick Heart plateau (the footbridge is broken here)
  B.rect(g, 47, 11, 11, 1, 'Z'); B.rect(g, 47, 21, 11, 1, 'Z'); B.rect(g, 47, 11, 1, 11, 'Z');
  for (let y = 12; y <= 20; y++) for (let x = 48; x <= 57; x++) if ('b,'.includes(g[y][x])) g[y][x] = '.';
  [[48, 20], [57, 12], [57, 20], [48, 12]].forEach(([x, y]) => g[y][x] = 'V');
  // ruined houses: Mabel's and Pip's are rubble, the post office is gone
  const ruin = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) g[y][x] = R() < 0.55 ? 'R' : 'G'; };
  ruin(8, 27, 5, 5); ruin(15, 27, 5, 5);
  B.rect(g, 24, 30, 5, 5, 'G'); g[30][24] = 'V'; g[34][28] = 'V';
  // crystal growths in Echo Square
  [[24, 16], [38, 16], [24, 28], [38, 28]].forEach(([x, y]) => g[y][x] = 'V');
  // Shift Pad sites are always solid ground on both sides
  PADS.forEach(([x, y]) => { if (Tiles.solid(g[y][x]) || g[y][x] === 'G') g[y][x] = '.'; });
  g[40][52] = 'G'; g[39][51] = 'G';
  const keep = [0, 1, 2, 6].map(i => Object.assign({}, buildings[i], { sign: buildings[i].sign ? '???' : undefined }));
  const sealed = 'The door is sealed with humming crystal. Nothing on this side lives indoors.';
  return {
    id: 'khummtown', name: 'Gulep Khummtown', region: 'khummtown', type: 'overworld', music: 'gulep_overworld', outside: 'T', world: 'gulep',
    rows: B.rows(g), buildings: keep,
    musicZones: slickGone ? [] : [{ x: 48, y: 12, w: 10, h: 9, slot: 'boss' }],
    warps: [
      { x: 6, y: 21, locked: 'Your front door. On this side, it opens onto a wall of purple crystal. Rude.' },
      { x: 30, y: 15, locked: sealed }, { x: 43, y: 19, locked: sealed }, { x: 42, y: 32, locked: sealed },
    ],
    objects: [
      { type: 'fountain', x: 30, y: 21 },
      { type: 'obelisk', x: 32, y: 5 },
      { type: 'sign', x: 25, y: 17, text: 'ECHO SQUARE\nPopulation: everyone who isn\'t here.' },
      { type: 'sign', x: 41, y: 37, text: 'KHUMM POND (EMPTY)\nThe water went somewhere. Probably your side.' },
      { type: 'sign', x: 45, y: 14, text: 'Beyond the goo, something beats like a heart.\nThe bridge is broken here. Is it broken everywhere?' },
      { type: 'chest', id: 'gulep_hp', x: 4, y: 12, item: 'heartpiece' },
      { type: 'pickup', id: 'n_A', item: 'neonA', x: 45, y: 40, hidden: true },
      { type: 'rescrystal', id: 'rc1', x: 49, y: 13, cond: () => !S.flags.slickGone },
      { type: 'rescrystal', id: 'rc2', x: 56, y: 19, cond: () => !S.flags.slickGone },
      ...pads,
    ],
    enemies: [
      { t: 'wisp', x: 15, y: 8 }, { t: 'wisp', x: 30, y: 6 }, { t: 'wisp', x: 40, y: 26 }, { t: 'wisp', x: 21, y: 33 },
      { t: 'echoslime', x: 36, y: 34 }, { t: 'echoslime', x: 10, y: 22 }, { t: 'echoslime', x: 20, y: 5 }, { t: 'echoslime', x: 49, y: 39 },
      { t: 'echoslime', x: 17, y: 11 }, { t: 'wisp', x: 52, y: 27 },
      { t: 'slickheart', x: 53, y: 15, cond: () => !S.flags.slickGone },
    ],
    landmarks: [
      { id: 'echo_square', x: 31, y: 22, label: 'Echo Square', icon: 'star' },
      { id: 'dry_pond', x: 48, y: 39, label: 'The Dry Pond', icon: 'water' },
      { id: 'crystal_woods', x: 12, y: 10, label: 'Crystal Woods', icon: 'tree' },
      { id: 'heart', x: 53, y: 16, label: 'The Slick Heart', icon: 'dungeon' },
      { id: 'inv_obelisk', x: 32, y: 5, label: 'Inverted Obelisk', icon: 'star' },
    ],
  };
}

// ---------------------------------------------------------------------------
// INTERIORS (20x11, one screen)
// ---------------------------------------------------------------------------
function interior(id, name, rows, extra) {
  return Object.assign({
    id, name, region: 'khummtown', type: 'interior', music: 'house', rows, outside: '0',
    warps: [{ x: 9, y: 10, w: 2, to: 'khummtown', exit: true }],
    objects: [], enemies: [], reads: {},
  }, extra);
}
function buildHouse() {
  return interior('house_yves', 'Yves\'s House', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWWnWWWWWLLWWWWnWWWW',
    'WoEoooYooooooooMoPoW',
    'WooooooooooooooooooW',
    'WooooooouuuuuooooooW',
    'WooooooouuuuuooQqooW',
    'WooooooouuuuuooooooW',
    'WooooooooooooooooooW',
    'WPooooooooooooooooXW',
    'WooooooooooooooooooW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    warps: [{ x: 9, y: 10, w: 2, to: 'khummtown', tx: 6.5, ty: 22.6, dir: 'down' }],
    spawn: { x: 3.5, y: 3.2, dir: 'down' },
    objects: [{ type: 'chest', id: 'house_chest', x: 3, y: 8, item: 'farkles', n: 10 }],
    reads: {
      '2,2': 'Your bed. It still has a Yves-shaped dent from the dream. The purple one.',
      '6,2': 'tv', '15,2': 'musicbox',
      '9,1': 'A shelf of books. "Khummtown: A History." Pages 2 through 400 are blank.',
      '10,1': '"Farkum Productions: The Early Years." Somebody has underlined the word GULEP in every chapter. It was you.',
      '17,2': 'A potted fern. You named it Kevin. Kevin is thriving.',
      '15,5': 'Breakfast. Cold. It has been cold since Tuesday.',
      '18,8': 'A crate labelled "MISC." Inside: more crates, smaller. Probably.',
      '1,8': 'Another plant. This one is plastic. It has never needed you.',
    },
  });
}
function buildShop() {
  return interior('shop', 'Wendel\'s General Goods', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWLLWWnWWWWWWnWWLLWW',
    'WXooooooooooooooooXW',
    'WooooooooooooooooooW',
    'WoooooKKKKKKKKooooPW',
    'WooooooooooooooooooW',
    'WoQqoooooooooooqQooW',
    'WooooooooooooooooooW',
    'WXoooooooooooooooPoW',
    'WooooooooooooooooooW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    music: 'shop', wallColor: '#e0c8a0',
    warps: [{ x: 9, y: 10, w: 2, to: 'khummtown', tx: 30.5, ty: 16.6, dir: 'down' }],
    reads: {
      '2,1': 'Shelves of tinned beans. The labels just say "BEANS?"', '3,1': 'A dusty poster: "POLYESTER BADMAN — HE\'S OUT THERE. HE\'S SHINY."',
      '16,1': 'Jars of pickled things. One jar blinks.', '17,1': 'A shelf of Farkum Productions merch. All of it is sold out except one sock.',
      '2,6': 'A display of fishing lures. One is shaped like a tiny man screaming.', '16,6': 'A bowl of complimentary mints. They are purple. You decline.',
      '1,2': 'Crates of "Gulep-Free Guaranteed" soap.', '18,2': 'A crate of left shoes.',
    },
  });
}
function buildWorkshop() {
  return interior('workshop', 'Girtha\'s Workshop', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWnWWWWLWWWWWLWWWnWW',
    'WjjoooooXXooooozooPW',
    'WooooooooooooooooooW',
    'WooooooooooooooooooW',
    'WoooooooQqoooooooooW',
    'WooooooooooooooooooW',
    'WjoooooooooooooooXXW',
    'WjoooooooooooooooooW',
    'WooooooooooooooooooW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    wallColor: '#b8a888',
    warps: [{ x: 9, y: 10, w: 2, to: 'khummtown', tx: 43.5, ty: 20.6, dir: 'down' }],
    reads: {
      '1,2': 'Girtha\'s workbench. Blueprints for something labelled "BIG HAMMER (BIGGER)."', '2,2': 'A half-built device with a dial reading ORDINARY <-> ???. It\'s missing a core.',
      '8,2': 'A crate of springs, gears and one suspicious sandwich.', '9,2': 'A crate stencilled FRAGILE. Someone has crossed it out and written "PROBABLY FINE."',
      '15,2': 'The forge-stove. Warm. Something purple is cooling on top.', '7,1': 'A diagram of the Gulep Dimension. It is just a circle with "??" in it.',
      '13,1': 'A framed photo of Girtha shaking hands with a toaster.', '8,5': 'A table covered in tools. You touch nothing. You have learned.',
      '1,7': 'A workbench. A note: "Do not let Yves near the explosive drawer."', '1,8': 'The explosive drawer. You leave it alone. Growth.',
    },
  });
}
function buildLab() {
  return interior('lab', 'Quill Laboratory of Possibly Science', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWLWWWnWWWWWWnWWWLWW',
    'WllloooooooooooolllW',
    'WkkkkkkkkkkkkkkkkkkW',
    'WkkkkkjjjjkkkkkkkkkW',
    'WkkkkkkkkkkkkkkkkkkW',
    'WkkkkkkkkkkkkkkkkkkW',
    'WkkkkkkkkkkkkkkkkkkW',
    'WXkkkkkkkkkkkkkkkkPW',
    'WkkkkkkkkkkkkkkkkkkW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    wallColor: '#d0e0e0',
    warps: [{ x: 9, y: 10, w: 2, to: 'khummtown', tx: 42.5, ty: 33.6, dir: 'down' }],
    reads: {
      '1,2': 'A tube of goo labelled "SAMPLE 1: ANGRY."', '2,2': '"SAMPLE 2: SMUG."', '3,2': '"SAMPLE 3: ??? (DO NOT MAKE EYE CONTACT)"',
      '16,2': 'A tube of glowing green liquid. A label: "NOT GULEP. JUST LIME."', '17,2': 'A tube containing a single floating sock.', '18,2': 'An empty tube labelled "DAVID?"',
      '6,4': 'Dr. Quill\'s notes: "Gulep resonates at the frequency of a slightly flat B. It reacts to music. It reacts to SADNESS."', '7,4': 'A microscope. Under it: a single purple cell, waving.',
      '8,4': 'A chalkboard: "GULEP = ?" — the rest has been erased many, many times.', '9,4': 'A beaker of coffee. Or goo. You cannot tell.',
      '2,1': 'Books: "Interdimensional Goo and You," "Advanced Goo," "Goo: The Sequel."', '17,1': 'A filing cabinet labelled "THINGS I SAW AT THE GAS STATION."',
    },
  });
}

// ---------------------------------------------------------------------------
// MURMUR CAVE (dungeon, 3x3 rooms of 20x11)
//   (0,0) Secret pool   (1,0) BOSS      (2,0) Treasure (timed)
//   (0,1) West/Miniboss (1,1) Hub       (2,1) East (key)
//                       (1,2) Entrance
// ---------------------------------------------------------------------------
function buildCave() {
  const B = MapBuild, W = 60, H = 33;
  const g = B.grid(W, H, '0');
  const rooms = [[1, 2], [1, 1], [2, 1], [2, 0], [0, 1], [0, 0], [1, 0], [0, 2]];
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0, y0, 20, 11, '#'); B.rect(g, x0 + 1, y0 + 1, 18, 9, '_'); });
  const vOpen = (rx, ry) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0 + 9, y0 + 10, 2, 2, '_'); };
  const hOpen = (rx, ry) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0 + 19, y0 + 4, 2, 3, '_'); };
  vOpen(1, 1); vOpen(1, 0); vOpen(2, 0); vOpen(0, 0); hOpen(1, 1); hOpen(0, 1);
  g[32][29] = '!'; g[32][30] = '!';
  // torches on top walls
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; g[y0][x0 + 4] = '+'; g[y0][x0 + 15] = '+'; });
  // entrance: decor pool, pillars, cracked wall (future hammer secret)
  B.rect(g, 33, 28, 4, 2, '%'); g[29][24] = 'i'; g[25][36] = 'i'; g[27][20] = 'x'; g[27][19] = 'x';
  // secret room (0,2), behind the cracked wall
  B.rect(g, 3, 24, 2, 2, '%'); g[29][15] = 'i'; g[24][15] = 'i';
  // hub: crystal island in moat
  [[35, 12], [36, 12], [37, 12], [35, 13], [37, 13], [35, 14], [36, 14], [37, 14]].forEach(([x, y]) => g[y][x] = '%');
  // east: pillars
  g[15][52] = 'i'; g[17][46] = 'i'; g[14][44] = 'i';
  // west: crystal island
  [[2, 12], [3, 12], [4, 12], [2, 13], [4, 13], [2, 14], [3, 14], [4, 14]].forEach(([x, y]) => g[y][x] = '%');
  // secret pool with island
  B.rect(g, 12, 1, 6, 4, '%'); g[2][15] = '_';
  // treasure room pillars
  g[5][44] = 'i'; g[5][55] = 'i';
  // boss arena pillars (corners)
  g[2][24] = 'i'; g[2][35] = 'i'; g[8][24] = 'i'; g[8][35] = 'i';

  const F = S => S.flags;
  return {
    id: 'cave', name: 'Murmur Cave', region: 'khummtown', type: 'dungeon', music: 'dungeon', rooms: true, dark: 0.55, outside: '0',
    rows: B.rows(g),
    warps: [{ x: 29, y: 32, w: 2, to: 'khummtown', tx: 14, ty: 5.6, dir: 'down' }],
    objects: [
      { type: 'sign', x: 25, y: 25, text: 'A note pinned to a rock: "Went deeper. The goo is singing. If I\'m not back by Tuesday, it was the Gulep. — David N."\n(It is Thursday.)' },
      // hub block puzzle
      { type: 'block', x: 24, y: 17, room: '1,1' }, { type: 'block', x: 35, y: 18, room: '1,1' },
      { type: 'plate', x: 24, y: 14, group: 'cave_blocks' }, { type: 'plate', x: 32, y: 18, group: 'cave_blocks' },
      { type: 'gate', id: 'gEast', x: 39, y: 15, w: 1, h: 3, open: () => F(S).cave_blocks },
      { type: 'lockdoor', id: 'cave_lock1', x: 20, y: 15, w: 1, h: 3 },
      { type: 'crystal', id: 'cave_crystal_hub', x: 36, y: 13 },
      { type: 'gate', id: 'gNorth', x: 29, y: 11, w: 2, h: 1, open: () => F(S).cave_crystal_hub },
      // east room + timed treasure room
      { type: 'chest', id: 'cave_c_key', x: 55, y: 13, item: 'key' },
      { type: 'plate', x: 57, y: 19, timer: 'cave_timed', dur: 8 },
      { type: 'gate', id: 'gTimed', x: 49, y: 11, w: 2, h: 1, open: () => Game.timer('cave_timed') > 0 },
      { type: 'plate', x: 47, y: 8, timer: 'cave_timed', dur: 8 },
      { type: 'chest', id: 'cave_c_frag', x: 45, y: 2, item: 'fragment' },
      { type: 'chest', id: 'cave_c_f30', x: 54, y: 2, item: 'farkles', n: 30 },
      // west miniboss room
      { type: 'gate', id: 'shutW', x: 19, y: 15, w: 1, h: 3, open: () => !Game.roomLock },
      { type: 'chest', id: 'cave_c_boom', x: 9, y: 13, item: 'boomerang', big: true, appear: () => F(S).cave_miniboss },
      { type: 'crystal', id: 'cave_crystal_west', x: 3, y: 13 },
      { type: 'gate', id: 'gWestN', x: 9, y: 11, w: 2, h: 1, open: () => F(S).cave_crystal_west },
      // secret room
      { type: 'chest', id: 'cave_c_shanty', x: 4, y: 3, item: 'shanty' },
      { type: 'pickup', id: 'hp_cave', item: 'heartpiece', x: 15, y: 2 },
      { type: 'chest', id: 'cave_c_secret', x: 9, y: 26, item: 'heartpiece' },
      { type: 'sign', x: 12, y: 30, text: 'Scratched into the stone: "G.K. WAS HERE. THE GOO WAS HERE FIRST."\nThe handwriting looks a lot like Girtha\'s. A much younger Girtha.' },
      // boss room
      { type: 'gate', id: 'shutBoss', x: 29, y: 10, w: 2, h: 1, open: () => !Game.roomLock },
      { type: 'cocoon', x: 22, y: 2, cond: () => !F(S).davidFreed },
      { type: 'rift', x: 37, y: 2, cond: () => F(S).cave_boss },
      { type: 'pickup', id: 'hc_cave', item: 'heart_container', x: 30, y: 5, cond: () => F(S).cave_boss },
    ],
    enemies: [
      { t: 'bat', x: 25, y: 27 }, { t: 'bat', x: 35, y: 25 }, { t: 'slime', x: 30, y: 27 },
      { t: 'thornbug', x: 46, y: 14 }, { t: 'thornbug', x: 54, y: 18 }, { t: 'slime', x: 50, y: 17 },
      { t: 'slime', x: 48, y: 4 }, { t: 'slime', x: 52, y: 6 }, { t: 'spitter', x: 57, y: 5 },
      { t: 'bat', x: 5, y: 6 }, { t: 'bat', x: 9, y: 4 },
      { t: 'thornknight', x: 9.5, y: 17, cond: () => !F(S).cave_miniboss },
      { t: 'glumbo', x: 30, y: 6, cond: () => !F(S).cave_boss },
    ],
    landmarks: [{ id: 'cave_exit', x: 30, y: 31, label: 'Exit', icon: 'gate' }],
    onRoomEnter(key) {
      if (key === '1,1' && !S.flags.cave_blocks) Game.resetBlocks('1,1');
      if (key === '1,1') Quests.obj('m2', 'deeper');
      if (key === '0,1' && !S.flags.cave_miniboss) { Game.lockRoom('miniboss'); UI.banner('THORNBUG KNIGHT', 'Armoured Sentinel'); }
      if (key === '1,0' && !S.flags.cave_boss) { Game.lockRoom('boss'); UI.banner('GLUMBO', 'The Gulep Mound'); }
    },
  };
}

/* Maps that have a Gulep Dimension counterpart (builder receives the world). */
const GULEP_MAPS = { khummtown: true };
const MAPS = {
  khummtown: buildKhummtown,
  house_yves: buildHouse,
  shop: buildShop,
  workshop: buildWorkshop,
  lab: buildLab,
  cave: buildCave,
};

/* World regions (for the world map). Later chapters flip `built` to true. */
const REGIONS = [
  { id: 'khummtown', name: 'Khummtown', x: 0, y: 1, built: true },
  { id: 'industrial', name: 'Industrial District', x: 1, y: 1 },
  { id: 'gasstation', name: 'The Gas Station', x: 2, y: 2 },
  { id: 'plains', name: 'Gulep Plains', x: 1, y: 0 },
  { id: 'neon', name: 'Neon District', x: 2, y: 1 },
  { id: 'unknown', name: 'The Unknown', x: 2, y: 0 },
];


// ===========================================================================
// CHAPTER 2 — THE INDUSTRIAL DISTRICT (overworld, 60x44)
// ===========================================================================
function buildIndustrial() {
  const W = 60, H = 44, B = MapBuild;
  const g = B.grid(W, H, '.');
  const R = U.rng(9090);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (R() < 0.06) g[y][x] = ',';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x > 57 || y > 41) g[y][x] = 'H';
  B.rect(g, 0, 23, 2, 2, '=');                               // west gate from Khummtown
  B.rect(g, 58, 23, 2, 2, '=');                              // east road to the Gas Station
  B.rect(g, 2, 23, 56, 2, '=');                              // main road
  B.rect(g, 24, 13, 2, 24, '=');                             // north-south road
  B.rect(g, 2, 35, 40, 2, '=');                              // warehouse road
  // factory yard + fence
  B.rect(g, 27, 3, 1, 17, 'F'); B.rect(g, 50, 3, 1, 17, 'F'); B.rect(g, 27, 19, 24, 1, 'F');
  B.rect(g, 37, 19, 3, 4, '=');
  B.rect(g, 29, 12, 6, 1, 'p'); [[30, 16], [31, 16], [47, 13], [47, 14], [29, 17]].forEach(([x, y]) => g[y][x] = 'e'); [[45, 17], [46, 17], [33, 18]].forEach(([x, y]) => g[y][x] = 'S');
  // hidden courtyard (The Dirty Deckhand pub) behind a cracked brick wall
  B.rect(g, 13, 2, 1, 10, 'H'); B.rect(g, 2, 12, 12, 1, 'H'); g[7][13] = 'y'; g[8][13] = 'y';
  [[11, 3], [11, 4], [3, 10]].forEach(([x, y]) => g[y][x] = 'e');
  // loading conveyor in front of warehouses 1 & 2
  B.rect(g, 3, 34, 19, 1, '6');
  // canal
  B.rect(g, 2, 39, 56, 2, '~');
  // rail yard + tunnel pocket
  B.rect(g, 41, 33, 16, 1, 'I');
  B.rect(g, 51, 27, 1, 6, 'S'); B.rect(g, 53, 27, 1, 6, 'S'); B.rect(g, 51, 27, 3, 1, 'S');
  B.rect(g, 52, 28, 1, 5, '.'); g[28][52] = '!';
  [[44, 28], [45, 28], [56, 29], [56, 30], [48, 37], [55, 36]].forEach(([x, y]) => g[y][x] = 'S');
  [[42, 30], [42, 31]].forEach(([x, y]) => g[y][x] = 'e');
  // scraggly trees & shrubs
  [[21, 4], [17, 6], [19, 10], [5, 25], [12, 27], [36, 26], [56, 20], [52, 15]].forEach(([x, y]) => g[y][x] = 'T');
  [[16, 21], [17, 21], [38, 31], [39, 31], [22, 31], [46, 21], [3, 20]].forEach(([x, y]) => g[y][x] = 'b');
  [[44, 25], [8, 37], [33, 21]].forEach(([x, y]) => g[y][x] = 'O');
  const buildings = [
    { x: 28, y: 3, w: 22, h: 8, door: 10, roof: '#4a4e58', wall: '#7a6a5a', windows: [2, 5, 15, 18], sign: 'ABANDONED FACTORY', chimney: true },
    { x: 3, y: 3, w: 7, h: 5, door: 3, roof: '#3a2a20', wall: '#6a4a30', windows: [1, 5], sign: 'THE DIRTY DECKHAND', signColor: '#e0b060' },
    { x: 4, y: 14, w: 7, h: 5, door: 3, roof: '#5a6a7a', wall: '#9a8a7a', windows: [1, 5], sign: 'RIVET\'S' },
    { x: 4, y: 28, w: 8, h: 6, door: 3, roof: '#6a6e78', wall: '#8a7a6a', windows: [1, 6], sign: 'WH 1' },
    { x: 13, y: 28, w: 8, h: 6, door: 3, roof: '#6a6e78', wall: '#8a7a6a', windows: [1, 6], sign: 'WH 2' },
    { x: 27, y: 28, w: 8, h: 6, door: 3, roof: '#5a5e68', wall: '#8a6a5a', windows: [1, 6], sign: 'WAREHOUSE 3' },
  ];
  buildings.forEach(b => { B.rect(g, b.x, b.y, b.w, b.h, 'B'); g[b.y + b.h - 1][b.x + b.door] = 'D'; });
  return {
    id: 'industrial', name: 'Industrial District', subtitle: 'Smokestacks, steel and something humming', region: 'industrial', type: 'overworld', theme: 'industrial', music: 'industrial', outside: 'H', world: 'ordinary',
    rows: B.rows(g), buildings,
    musicZones: [
      { x: 2, y: 2, w: 11, h: 10, slot: 'dirty_deckhand' },
      ...(S.flags.noiseOff ? [] : [{ x: 25, y: 26, w: 12, h: 9, slot: 'polyester_badman' }]),
      { x: 28, y: 11, w: 22, h: 8, slot: 'dungeon' },
    ],
    warps: [
      { x: 0, y: 23, h: 2, to: 'khummtown', tx: 56.5, ty: 24.6, dir: 'left' },
      S.flags.chapter2 ? { x: 59, y: 23, h: 2, to: 'gasstation', tx: 2.5, ty: 17.6, dir: 'right' } : { x: 59, y: 23, h: 2, locked: 'ROAD CLOSED — "Goo-related roadworks. Ask Girtha Khumm, she\'s usually behind this sort of thing."' },
      { x: 52, y: 28, to: 'factory', tx: 30, ty: 31, dir: 'up' },
      { x: 30, y: 33, to: 'warehouse', tx: 10, ty: 9.6, dir: 'up' },
      { x: 6, y: 7, to: 'pub', tx: 10, ty: 9.6, dir: 'up' },
      { x: 38, y: 10, locked: 'The factory\'s front doors are chained shut. A sign: "CLOSED DUE TO GOO. TRESPASSERS WILL BE GOO\'D."' },
      { x: 7, y: 18, locked: 'Rivet\'s Garage. A note: "I\'M OUTSIDE. I\'M ALWAYS OUTSIDE."' },
      { x: 7, y: 33, locked: 'Warehouse 1. Locked. It smells of rubber and regret.' },
      { x: 16, y: 33, locked: 'Warehouse 2. Locked. Something inside is ticking. Politely.' },
    ],
    objects: [
      { type: 'sign', x: 3, y: 22, text: 'INDUSTRIAL DISTRICT\nWelcome! Wear a hard hat. Wear two.' },
      { type: 'sign', x: 36, y: 21, text: 'ABANDONED FACTORY ▲\nShut down "temporarily" since the Goo Incident.' },
      { type: 'sign', x: 50, y: 34, text: 'RAIL YARD\nOld loading tunnel below. Cart crossing. Mind the brakes.' },
      { type: 'sign', x: 26, y: 37, text: 'WAREHOUSE ROW\nNo loitering. No dancing. (Warehouse 3, we mean you.)' },
      { type: 'poster', id: 'p1', x: 22, y: 14, text: 'TONIGHT ONLY: THE GAS STATION INCANTATION.\nPump 4. Midnight. Bring exact change.' },
      { type: 'poster', id: 'p2', x: 41, y: 25, text: 'HAVE YOU HEARD THE INCANTATION?\nThe attendant knows. The pumps know. Your car already knows.' },
      { type: 'poster', id: 'p3', x: 20, y: 37, text: 'LOST: ONE GAS STATION.\nLast seen humming, east of here. Reward: unleaded.' },
      { type: 'lever', id: 'cart_brake', x: 45, y: 30, brake: true, msg: 'With a clunk, the rail cart\'s brakes release.' },
      { type: 'cart', id: 'tunnelcart', x: 52, y: 33, brake: 'cart_brake' },
      { type: 'vent', x: 24, y: 27, period: 3, phase: 0 }, { type: 'vent', x: 25, y: 27, period: 3, phase: 0 },
      { type: 'vent', x: 24, y: 30, period: 3, phase: 1.5 }, { type: 'vent', x: 25, y: 30, period: 3, phase: 1.5 },
      { type: 'chest', id: 'pub_yard', x: 10, y: 10, item: 'farkles', n: 40 },
      { type: 'pickup', id: 'n_R', item: 'neonR', x: 30, y: 40 },
    ],
    enemies: [
      { t: 'gearbot', x: 32, y: 15 }, { t: 'gearbot', x: 42, y: 16 }, { t: 'gearbot', x: 37, y: 13 }, { t: 'turret', x: 44, y: 12 },
      { t: 'rustrat', x: 12, y: 22 }, { t: 'rustrat', x: 20, y: 38 }, { t: 'rustrat', x: 46, y: 36 }, { t: 'rustrat', x: 55, y: 26 },
      { t: 'slime', x: 33, y: 26 }, { t: 'slime', x: 16, y: 25 }, { t: 'gearbot', x: 48, y: 29 },
    ],
    onLoad() {
      S.discovered.region_industrial = true;
      if (Quests.active('m7')) { Quests.obj('m7', 'go'); Quests.complete('m7'); }
      if (Quests.done('m7') && !Quests.has('m8')) Quests.start('m8');
    },
    landmarks: [
      { id: 'factory', x: 38, y: 8, label: 'Abandoned Factory', icon: 'house' },
      { id: 'tunnel', x: 52, y: 28, label: 'Loading Tunnel', icon: 'dungeon' },
      { id: 'wh3', x: 30.5, y: 31, label: 'Warehouse 3', icon: 'house' },
      { id: 'rivet', x: 7, y: 17, label: 'Rivet\'s Garage', icon: 'shop' },
      { id: 'railyard', x: 48, y: 33, label: 'Rail Yard', icon: 'star' },
      { id: 'canal', x: 30, y: 39.5, label: 'The Canal', icon: 'water' },
      { id: 'pub', x: 6, y: 5, label: 'The Dirty Deckhand', icon: 'star' },
    ],
  };
}
function buildWarehouse() {
  return interior('warehouse', 'Warehouse 3', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWnWWWWWWWWWWWWWnWWW',
    'WXXooooXXoooooooooXW',
    'WooooooooooooooooooW',
    'WooXXooooXXoooXXoooW',
    'WooXXooooXXoooXXoooW',
    'WooooooooooooooooooW',
    'WoooXXooooooXXoooooW',
    'WooooooooooooooooooW',
    'WooooooooooooooooooW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    region: 'industrial', wallColor: '#8a7a6a', dark: 0.3, music: S.flags.noiseOff ? 'dungeon' : 'polyester_badman',
    warps: [{ x: 9, y: 10, w: 2, to: 'industrial', tx: 30.5, ty: 34.6, dir: 'down' }],
    objects: [{ type: 'jukebox', x: 16, y: 2, talk: 'jukeboxWH', isOn: () => !S.flags.noiseOff }, { type: 'chest', id: 'wh3_chest', x: 1, y: 3, item: 'farkles', n: 25 }],
    enemies: [{ t: 'gearbot', x: 6, y: 6 }, { t: 'gearbot', x: 13, y: 8 }, { t: 'rustrat', x: 16, y: 6 }, { t: 'rustrat', x: 4, y: 9 }],
    reads: { '1,2': 'Crates of "Polyester Badman" action figures. Every single one is facing the wall.', '7,2': 'Crates stamped "P.B. — HANDLE WITH STATIC."', '18,2': 'An empty crate. Something shiny was in here. It left.' },
  });
}
function buildPub() {
  return interior('pub', 'The Dirty Deckhand', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWLLWWnWWWWnWWWWLLWW',
    'WXooooooooooooooooXW',
    'WooooooooooooooooooW',
    'WoKKKKKKKKoooooooooW',
    'WooooooooooooooooooW',
    'WoqoqoqoooooQqoooooW',
    'WooooooooooooooooooW',
    'WXoooooooooooooooPoW',
    'WooooooooooooooooooW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    region: 'industrial', wallColor: '#7a5a3a', music: 'dirty_deckhand', onLoad: () => Game.achieve('last_orders'),
    warps: [{ x: 9, y: 10, w: 2, to: 'industrial', tx: 6.5, ty: 8.6, dir: 'down' }],
    objects: [{ type: 'jukebox', x: 16, y: 2, talk: 'jukeboxPub' }],
    reads: {
      '2,1': 'Bottles labelled "BILGE," "MORE BILGE," and "BILGE (PREMIUM)."', '3,1': 'A ship in a bottle. The ship is also drinking.',
      '16,1': 'A framed photo of a man in a bandana flexing on a dock. Signed: "TO MESELF. — THE D.D."', '17,1': 'A shelf of tankards. One has teeth marks.',
      '12,6': 'A table carved with initials. "D.N. + NOBODY" — David has been here.', '1,2': 'A barrel of something that sloshes the wrong way.',
    },
  });
}

// ===========================================================================
// CHAPTER 2 DUNGEON — THE ABANDONED FACTORY (3x3 rooms)
//   (0,0) Peg Store    (1,0) FURNACE (boss)   (2,0) Pass Office (heavy lever)
//   (0,1) Foreman      (1,1) Hub              (2,1) Gearbot Gallery
//   (0,2) Steam Hall   (1,2) Loading Dock     (2,2) Conveyor Floor
// ===========================================================================
function buildFactory() {
  const B = MapBuild, W = 60, H = 33;
  const g = B.grid(W, H, '0');
  const rooms = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0, y0, 20, 11, '#'); B.rect(g, x0 + 1, y0 + 1, 18, 9, '_'); });
  const vOpen = (rx, ry) => B.rect(g, rx * 20 + 9, ry * 11 + 10, 2, 2, '_');
  const hOpen = (rx, ry) => B.rect(g, rx * 20 + 19, ry * 11 + 4, 2, 3, '_');
  vOpen(1, 1); vOpen(1, 0); vOpen(0, 0); vOpen(2, 0); hOpen(0, 2); hOpen(1, 2); hOpen(0, 1); hOpen(1, 1);
  g[32][29] = '!'; g[32][30] = '!';
  rooms.forEach(([rx, ry]) => { g[ry * 11][rx * 20 + 4] = '+'; g[ry * 11][rx * 20 + 15] = '+'; });
  // loading dock: a conveyor to cross, pillars
  B.rect(g, 23, 27, 14, 1, '6'); g[24][24] = 'i'; g[24][35] = 'i'; g[30][24] = 'i'; g[30][35] = 'i';
  // conveyor floor: belts push you back west
  B.rect(g, 44, 25, 12, 5, '4');
  // hub: molten channels
  B.rect(g, 22, 13, 4, 2, '%'); B.rect(g, 34, 13, 4, 2, '%');
  // gallery: north passage sealed by a cracked wall
  B.rect(g, 49, 10, 2, 2, 'x');
  g[13][46] = 'i'; g[18][53] = 'i';
  // pass office: molten pit with a single conveyor bridge to the platform
  B.rect(g, 52, 1, 7, 8, '%'); B.rect(g, 54, 1, 3, 1, '_'); B.rect(g, 55, 2, 1, 7, '2');
  // boss room: pillars
  g[2][22] = 'i'; g[2][37] = 'i';
  // steam hall pipes
  B.rect(g, 1, 23, 3, 1, 'p');
  const F = () => S.flags;
  const vents = [];
  [[14, 0], [10, 1.0], [6, 2.0]].forEach(([x, ph]) => { for (let y = 23; y <= 31; y++) vents.push({ type: 'vent', x, y, period: 3, phase: ph, on: 1.1 }); });
  return {
    id: 'factory', name: 'Abandoned Factory', subtitle: 'Shut down. Mostly.', region: 'industrial', type: 'dungeon', theme: 'factory', music: 'factory', rooms: true, dark: 0.35, outside: '0',
    rows: B.rows(g),
    convFlip: (tx, ty) => { const rx = Math.floor(tx / 20), ry = Math.floor(ty / 11); return (rx === 2 && ry === 2 && !!S.flags.fac_lever_a) || (rx === 2 && ry === 0 && !!S.flags.fac_lever_b); },
    warps: [{ x: 29, y: 32, w: 2, to: 'industrial', tx: 52.5, ty: 29.8, dir: 'down' }],
    objects: [
      { type: 'sign', x: 28, y: 24, text: 'SAFETY BOARD: "0 DAYS SINCE LAST GOO INCIDENT."\nSomeone has scratched underneath: "-3 DAYS?"' },
      ...vents,
      { type: 'chest', id: 'fac_key1', x: 2, y: 27, item: 'key' },
      { type: 'lever', id: 'fac_lever_a', x: 42, y: 24, msg: 'Clunk! The conveyor belts reverse direction.' },
      { type: 'chest', id: 'fac_key2', x: 57, y: 27, item: 'key' },
      { type: 'lockdoor', id: 'fac_lock1', x: 20, y: 15, w: 1, h: 3 },
      { type: 'lockdoor', id: 'fac_lock2', x: 39, y: 15, w: 1, h: 3 },
      { type: 'bossdoor', id: 'fac_boss', x: 29, y: 11, w: 2, h: 1 },
      { type: 'sign', x: 32, y: 12, text: 'FURNACE ROOM ▲\nAUTHORISED PERSONNEL ONLY. FACTORY PASS REQUIRED.' },
      { type: 'gate', id: 'fShutW', x: 19, y: 15, w: 1, h: 3, open: () => !Game.roomLock },
      { type: 'chest', id: 'fac_c_hammer', x: 9, y: 13, item: 'hammer', big: true, appear: () => F().fac_miniboss },
      { type: 'peg', x: 9, y: 11 }, { type: 'peg', x: 10, y: 11 },
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(y => ({ type: 'peg', x: 6, y })), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(y => ({ type: 'peg', x: 12, y })),
      { type: 'chest', id: 'fac_hp', x: 3, y: 2, item: 'heartpiece' },
      { type: 'chest', id: 'fac_f50', x: 16, y: 2, item: 'farkles', n: 50 },
      { type: 'lever', id: 'fac_lever_b', x: 44, y: 3, heavy: true, msg: 'With a mighty CLANG, the conveyor reverses!' },
      { type: 'lever', id: 'fac_lever_b', x: 56, y: 1, heavy: true, msg: 'With a mighty CLANG, the conveyor reverses!' },
      { type: 'chest', id: 'fac_pass', x: 54, y: 1, item: 'bosskey', big: true },
      { type: 'vent', x: 55, y: 4, period: 2.4, phase: 0, on: 0.8 }, { type: 'vent', x: 55, y: 7, period: 2.4, phase: 1.2, on: 0.8 },
      { type: 'gate', id: 'fShutBoss', x: 29, y: 10, w: 2, h: 1, open: () => !Game.roomLock },
      { type: 'valve', x: 23, y: 6 }, { type: 'valve', x: 36, y: 6 }, { type: 'valve', x: 30, y: 8 },
      { type: 'pickup', id: 'hc_factory', item: 'heart_container', x: 29, y: 6, cond: () => F().fac_boss },
    ],
    enemies: [
      { t: 'gearbot', x: 25, y: 25 }, { t: 'gearbot', x: 34, y: 29 },
      { t: 'rustrat', x: 16, y: 28 },
      { t: 'turret', x: 57, y: 24 },
      { t: 'gearbot', x: 26, y: 18 },
      { t: 'klank', x: 9.5, y: 16.5, cond: () => !F().fac_miniboss },
      { t: 'gearbot', x: 8, y: 4 }, { t: 'gearbot', x: 14, y: 7 },
      { t: 'gearbot', x: 45, y: 14 }, { t: 'gearbot', x: 52, y: 18 }, { t: 'gearbot', x: 55, y: 13 }, { t: 'turret', x: 57, y: 12 }, { t: 'turret', x: 42, y: 20 },
      { t: 'gearbot', x: 46, y: 6 }, { t: 'rustrat', x: 48, y: 8 },
      { t: 'grindgut', x: 30, y: 4.4, cond: () => !F().fac_boss },
    ],
    landmarks: [{ id: 'fac_exit', x: 30, y: 31, label: 'Exit', icon: 'gate' }],
    onRoomEnter(key) {
      if (key === '1,2') Quests.obj('m8', 'tunnel');
      if (key === '0,1' && !S.flags.fac_miniboss) { Game.lockRoom('miniboss'); UI.banner('FOREMAN KLANK', 'He never takes a break'); }
      if (key === '1,0' && !S.flags.fac_boss) { Game.lockRoom('boss'); UI.banner('GRINDGUT', 'The Gulep Furnace'); }
    },
  };
}
MAPS.industrial = buildIndustrial;
MAPS.warehouse = buildWarehouse;
MAPS.pub = buildPub;
MAPS.factory = buildFactory;
REGIONS.find(r => r.id === 'industrial').built = true;


// ===========================================================================
// CHAPTER 3 — THE GAS STATION (overworld, 48x34, desert)
// ===========================================================================
function buildGasStation() {
  const W = 48, H = 34, B = MapBuild;
  const g = B.grid(W, H, '.');
  const R = U.rng(415);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (R() < 0.07) g[y][x] = ',';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x > 45 || y > 31) g[y][x] = 'C';
  B.rect(g, 0, 16, 2, 2, '=');
  B.rect(g, 2, 16, 17, 2, '=');                     // the long road in
  B.rect(g, 23, 0, 2, 12, '=');                     // tanker tracks north
  B.rect(g, 18, 12, 17, 10, '=');                   // forecourt
  // junkyard
  B.rect(g, 30, 23, 15, 1, 'F'); B.rect(g, 30, 23, 1, 8, 'F'); B.rect(g, 44, 23, 1, 8, 'F'); g[23][32] = '.';
  [[34, 25], [35, 25], [38, 27], [41, 25], [41, 26], [36, 29], [39, 29], [33, 28]].forEach(([x, y]) => g[y][x] = 'S');
  // rocks guarding a cache
  [[4, 5], [6, 5], [5, 4], [5, 6], [41, 28], [43, 28], [42, 27], [42, 29]].forEach(([x, y]) => g[y][x] = 'r');
  // cacti & tumbleweeds
  [[8, 4], [14, 7], [4, 11], [13, 26], [7, 22], [24, 28], [42, 5], [38, 4], [27, 6], [16, 29], [9, 29]].forEach(([x, y]) => g[y][x] = 'T');
  [[6, 9], [11, 6], [15, 10], [5, 20], [10, 25], [20, 26], [26, 25], [22, 5], [33, 4], [40, 9], [3, 27], [17, 21], [27, 29]].forEach(([x, y]) => g[y][x] = 'b');
  if (S.flags.basementOpen) g[17][23] = '!';
  const buildings = [
    { x: 30, y: 6, w: 8, h: 6, door: 3, roof: '#c03a30', wall: '#e8e0c8', windows: [1, 6], sign: 'GAS & GO', signColor: '#ffe060' },
    { x: 38, y: 13, w: 6, h: 5, door: 2, roof: '#3a6ab0', wall: '#d8e0e8', windows: [0, 4], sign: 'CAR WASH' },
  ];
  buildings.forEach(b => { B.rect(g, b.x, b.y, b.w, b.h, 'B'); g[b.y + b.h - 1][b.x + b.door] = 'D'; });
  const F = () => S.flags;
  return {
    id: 'gasstation', name: 'The Gas Station', subtitle: 'Open 24 hours. Closed since 1974.', region: 'gasstation', type: 'overworld', theme: 'desert', music: 'gas_station_incantation', outside: 'C', world: 'ordinary',
    rows: B.rows(g), buildings,
    warps: [
      { x: 0, y: 16, h: 2, to: 'industrial', tx: 57, ty: 24.6, dir: 'left' },
      S.flags.chapter3 ? { x: 23, y: 0, w: 2, to: 'plains', tx: 28, ty: 37.6, dir: 'up' } : { x: 23, y: 0, w: 2, locked: 'Fresh tanker tracks lead north, but a rockslide blocks the canyon. Orvel says it clears "when the station stops humming."' },
      { x: 33, y: 11, to: 'gasstore', tx: 10, ty: 9.6, dir: 'up' },
      { x: 40, y: 17, locked: 'The car wash is closed. A sign: "BRUSHES HAVE GONE FERAL. DO NOT ENTER."' },
      ...(S.flags.basementOpen ? [{ x: 23, y: 17, to: 'sunken', tx: 30, ty: 31, dir: 'up' }] : []),
    ],
    objects: [
      { type: 'pump', n: 1, x: 20, y: 14 }, { type: 'pump', n: 2, x: 22, y: 14 }, { type: 'pump', n: 3, x: 24, y: 14 }, { type: 'pump', n: 4, x: 26, y: 14 },
      { type: 'canopy', x: 19, y: 11 },
      { type: 'sign', x: 4, y: 15, text: 'THE GAS STATION ►\nLast fuel for 300 miles. First fuel for 2.' },
      { type: 'sign', x: 10, y: 10, text: 'BILLBOARD: "DRINK GULEP COLA — IT DRINKS YOU BACK."\nThe smiling face on it has been scratched out. Recently.' },
      { type: 'sign', x: 8, y: 18, text: 'BUS STOP — Route 4:15\nNext bus: 4:15. (The sign does not say which day.)' },
      { type: 'sign', x: 32, y: 22, text: 'JUNKYARD\nEverything here was once important to someone.' },
      { type: 'truck', x: 6, y: 12 },
      { type: 'ghostcar', x: 15, y: 14, hidden: true, cond: () => !F().carlDone },
      { type: 'chest', id: 'gs_rockcache', x: 5, y: 5, item: 'farkles', n: 60 },
      { type: 'pickup', id: 'n_K', item: 'neonK', x: 42, y: 28 },
      { type: 'pickup', id: 'cap1', item: 'cap', x: 7, y: 27, hidden: true },
      { type: 'pickup', id: 'cap2', item: 'cap', x: 37, y: 27, hidden: true },
      { type: 'pickup', id: 'cap3', item: 'cap', x: 43, y: 8, hidden: true },
      { type: 'pickup', id: 'cap4', item: 'cap', x: 14, y: 4, hidden: true },
    ],
    enemies: [
      { t: 'rustrat', x: 36, y: 26 }, { t: 'rustrat', x: 40, y: 28 }, { t: 'slime', x: 12, y: 22 }, { t: 'slime', x: 25, y: 7 },
      { t: 'phantom', x: 10, y: 7, cond: () => !!S.items.lantern }, { t: 'phantom', x: 40, y: 20, cond: () => !!S.items.lantern },
    ],
    onLoad() {
      S.discovered.region_gasstation = true;
      if (Quests.active('m9')) { Quests.obj('m9', 'go'); Quests.complete('m9'); }
      if (Quests.done('m9') && !Quests.has('m10')) Quests.start('m10');
    },
    landmarks: [
      { id: 'store', x: 34, y: 9, label: 'Gas & Go', icon: 'shop' },
      { id: 'pumps', x: 23, y: 14, label: 'The Pumps', icon: 'star' },
      { id: 'basement', x: 23, y: 17, label: 'The Basement', icon: 'dungeon', cond: () => !!S.flags.basementOpen },
      { id: 'junkyard', x: 37, y: 27, label: 'Junkyard', icon: 'star' },
      { id: 'busstop', x: 8, y: 18, label: 'Bus Stop', icon: 'gate' },
    ],
  };
}
function buildGasStore() {
  return interior('gasstore', 'Gas & Go', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWLLWWWnWWWWnWWWLLWW',
    'WlloooooooooooooollW',
    'WooooooooooooooooooW',
    'WooKKKKKKooooooQqooW',
    'WooooooooooooooooooW',
    'WoXXooooooooooooXXoW',
    'WooooooooooooooooooW',
    'WPooooooooooooooooPW',
    'WooooooooooooooooooW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    region: 'gasstation', wallColor: '#e8e0c8', music: 'shop',
    warps: [{ x: 9, y: 10, w: 2, to: 'gasstation', tx: 33.5, ty: 12.6, dir: 'down' }],
    reads: {
      '1,2': 'A cooler of Gulep Cola. "NOW WITH 40% MORE COLA." The other 60% is not explained.', '2,2': 'More Gulep Cola. One bottle is fizzing even though it\'s sealed.',
      '17,2': 'Ice. Purple ice.', '18,2': 'Energy drinks called "PUMP 4." The can hums.',
      '2,1': 'Shelves of motor oil, beef jerky, and a single, ominous snow globe of the gas station.', '17,1': 'Maps of the region. Every one has a hand-drawn circle around Pump 4.',
      '2,6': 'A rack of postcards: "GREETINGS FROM THE MIDDLE OF NOWHERE."', '16,6': 'A crate of Polyester Badman air fresheners. Scent: "Static Cling."',
      '15,4': 'A table with a half-finished jigsaw. The picture is of this table.',
    },
  });
}

// ===========================================================================
// CHAPTER 3 DUNGEON — THE SUNKEN GAS STATION (dark; the Gulep Lantern)
//   (0,0) Records      (1,0) SIPHON (boss)   (2,0) Pump Room
//   (0,1) Office       (1,1) Hub              (2,1) Cold Storage (miniboss)
//   (0,2) Restrooms    (1,2) Stairwell        (2,2) Stockroom
// ===========================================================================
function buildSunken() {
  const B = MapBuild, W = 60, H = 33;
  const g = B.grid(W, H, '0');
  const rooms = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0, y0, 20, 11, '#'); B.rect(g, x0 + 1, y0 + 1, 18, 9, '_'); });
  const vOpen = (rx, ry) => B.rect(g, rx * 20 + 9, ry * 11 + 10, 2, 2, '_');
  const hOpen = (rx, ry) => B.rect(g, rx * 20 + 19, ry * 11 + 4, 2, 3, '_');
  vOpen(1, 1); vOpen(1, 0); vOpen(0, 0); vOpen(2, 0); hOpen(0, 2); hOpen(1, 2); hOpen(0, 1); hOpen(1, 1);
  g[32][29] = '!'; g[32][30] = '!';
  rooms.forEach(([rx, ry]) => { g[ry * 11][rx * 20 + 4] = '+'; g[ry * 11][rx * 20 + 15] = '+'; });
  // stairwell pools
  B.rect(g, 22, 24, 3, 2, '%'); B.rect(g, 35, 29, 3, 2, '%');
  // restrooms: a tiled partition with one gated gap
  B.rect(g, 5, 23, 1, 9, '#'); g[27][5] = '_';
  // stockroom: a channel of fuel water
  B.rect(g, 50, 23, 4, 9, '%');
  // hub: fuel channels + the veil (east)
  B.rect(g, 23, 13, 4, 2, '%'); B.rect(g, 33, 18, 4, 2, '%');
  B.rect(g, 39, 15, 2, 3, '9');
  // records: a pit crossed only by a spectral bridge
  B.rect(g, 1, 4, 18, 3, '%'); B.rect(g, 9, 4, 2, 3, '7');
  // boss: the fuel tank pool
  B.rect(g, 26, 3, 8, 5, '%');
  const F = () => S.flags;
  return {
    id: 'sunken', name: 'Sunken Gas Station', subtitle: 'Below the pumps, something is breathing', region: 'gasstation', type: 'dungeon', theme: 'sunken', music: 'sunken', rooms: true, dark: 0.8, outside: '0',
    rows: B.rows(g),
    warps: [{ x: 29, y: 32, w: 2, to: 'gasstation', tx: 23.5, ty: 18.8, dir: 'down' }],
    objects: [
      { type: 'sign', x: 26, y: 26, text: 'STAFF NOTICE: "EMPLOYEES MUST WASH HANDS."\nUnderneath, in newer ink: "EMPLOYEES MUST NOT BE GHOSTS."' },
      // restrooms
      { type: 'block', x: 10, y: 24, room: '0,2' }, { type: 'block', x: 14, y: 29, room: '0,2' },
      { type: 'plate', x: 10, y: 26, group: 'sun_rest' }, { type: 'plate', x: 12, y: 29, group: 'sun_rest' },
      { type: 'gate', id: 'gRest', x: 5, y: 27, w: 1, h: 1, open: () => F().sun_rest },
      { type: 'chest', id: 'sun_key1', x: 2, y: 27, item: 'key' },
      // stockroom
      { type: 'crystal', id: 'sun_crystal', x: 55, y: 24 },
      { type: 'xbridge', x: 50, y: 27, tiles: [[50, 27], [51, 27], [52, 27], [53, 27]], when: () => F().sun_crystal },
      { type: 'chest', id: 'sun_key2', x: 57, y: 28, item: 'key' },
      // hub
      { type: 'lockdoor', id: 'sun_lock1', x: 20, y: 15, w: 1, h: 3 },
      { type: 'bossdoor', id: 'sun_boss', x: 29, y: 11, w: 2, h: 1 },
      { type: 'sign', x: 35, y: 13, text: 'The east wall looks... thin. Like it\'s only pretending to be there.' },
      { type: 'sign', x: 28, y: 13, text: 'TANK ROOM ▲ — NIGHT PASS REQUIRED.\nThe Night Clerk keeps it. The Night Clerk keeps everything.' },
      // office
      { type: 'chest', id: 'sun_lantern', x: 9, y: 14, item: 'lantern', big: true },
      { type: 'lockdoor', id: 'sun_lock2', x: 9, y: 11, w: 2, h: 1 },
      // records
      { type: 'brazier', id: 'sr1', x: 3, y: 2, group: 'sun_records' }, { type: 'brazier', id: 'sr2', x: 15, y: 2, group: 'sun_records' }, { type: 'brazier', id: 'sr3', x: 9, y: 1, group: 'sun_records' },
      { type: 'chest', id: 'sun_hp', x: 9, y: 3, item: 'heartpiece', appear: () => F().sun_records },
      // cold storage
      { type: 'gate', id: 'sShutE', x: 40, y: 15, w: 1, h: 3, open: () => !Game.roomLock },
      { type: 'chest', id: 'sun_pass', x: 49, y: 13, item: 'nightpass', big: true, appear: () => F().sun_miniboss },
      // pump room
      ...[[42, 2], [57, 2], [42, 8], [57, 8]].map(([x, y], i) => ({ type: 'brazier', id: 'sp' + i, x, y, group: 'sun_pumps' })),
      { type: 'chest', id: 'sun_c75', x: 50, y: 4, item: 'farkles', n: 75, appear: () => F().sun_pumps },
      // boss
      { type: 'gate', id: 'sShutBoss', x: 29, y: 10, w: 2, h: 1, open: () => !Game.roomLock },
      ...[[22, 2], [37, 2], [22, 8], [37, 8]].map(([x, y], i) => ({ type: 'brazier', id: 'sb' + i, x, y, temp: true })),
      { type: 'pickup', id: 'hc_sunken', item: 'heart_container', x: 29, y: 9, cond: () => F().sun_boss },
    ],
    enemies: [
      { t: 'slime', x: 27, y: 28 }, { t: 'slime', x: 33, y: 25 }, { t: 'bat', x: 31, y: 30 },
      { t: 'bat', x: 15, y: 25 },
      { t: 'slime', x: 45, y: 25 }, { t: 'rustrat', x: 46, y: 30 },
      { t: 'slime', x: 25, y: 17 },
      { t: 'phantom', x: 5, y: 17, cond: () => !!S.items.lantern }, { t: 'phantom', x: 14, y: 18, cond: () => !!S.items.lantern },
      { t: 'phantom', x: 4, y: 8 }, { t: 'phantom', x: 15, y: 8 },
      { t: 'nightclerk', x: 49.5, y: 16, cond: () => !F().sun_miniboss },
      { t: 'phantom', x: 46, y: 5 }, { t: 'phantom', x: 54, y: 6 },
      { t: 'siphon', x: 29.5, y: 7.125, cond: () => !F().sun_boss },
    ],
    landmarks: [{ id: 'sun_exit', x: 30, y: 31, label: 'Exit', icon: 'gate' }],
    onRoomEnter(key) {
      if (key === '0,2' && !S.flags.sun_rest) Game.resetBlocks('0,2');
      if (key === '2,1' && !S.flags.sun_miniboss) { Game.lockRoom('miniboss'); UI.banner('THE NIGHT CLERK', 'Open all night. Forever.'); }
      if (key === '1,0' && !S.flags.sun_boss) { Game.lockRoom('boss'); UI.banner('THE SIPHON', 'It drinks the dark'); }
    },
  };
}
MAPS.gasstation = buildGasStation;
MAPS.plains = buildPlains;
MAPS.relay = buildRelay;
MAPS.temple = buildTemple;
MAPS.neon = buildNeon;
MAPS.karaoke = buildKaraoke;
MAPS.underground = buildUnderground;
MAPS.fortress = buildFortress;
MAPS.unknown = buildUnknown;
MAPS.core = buildCore;
GULEP_MAPS.plains = true;
GULEP_MAPS.temple = true;
MAPS.gasstore = buildGasStore;
MAPS.sunken = buildSunken;
REGIONS.find(r => r.id === 'gasstation').built = true;
REGIONS.find(r => r.id === 'plains').built = true;
REGIONS.find(r => r.id === 'neon').built = true;


// ===========================================================================
// CHAPTER 4 — THE GULEP PLAINS (overworld, 56x40, two worlds)
//   Waking world: a deep chasm splits the plains; the temple is a ruin; the
//   P.B. Relay is fenced in. Dreaming (Gulep) world: the chasm is hardened
//   goo you can walk on; the temple stands whole; the fence is gone.
// ===========================================================================
function buildPlains(world) {
  const W = 56, H = 40, B = MapBuild, gulep = world === 'gulep';
  const g = B.grid(W, H, '.');
  const R = U.rng(808);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (R() < 0.08) g[y][x] = ',';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x > 53 || y > 37) g[y][x] = 'T';
  B.rect(g, 27, 20, 2, 20, '=');                             // tanker road from the south
  B.rect(g, 27, 11, 2, 6, '=');                              // and on toward the temple
  if (!gulep) B.rect(g, 44, 0, 2, 4, '=');                   // the neon glow to the north
  B.rect(g, 29, 31, 11, 2, '=');                             // spur to the relay
  B.rect(g, 2, 17, 52, 3, gulep ? 'G' : '3');                // THE CHASM
  // standing stones (west)
  [[8, 26], [12, 26], [7, 29], [13, 29], [8, 32], [12, 32]].forEach(([x, y]) => g[y][x] = '#');
  // shepherd's pond with an island
  B.rect(g, 15, 24, 6, 5, '~'); g[26][18] = '.';
  if (gulep) for (let y = 24; y <= 28; y++) for (let x = 15; x <= 20; x++) if (g[y][x] === '~') g[y][x] = 'Z';
  // purple trees
  [[5, 6], [9, 4], [15, 8], [43, 6], [48, 10], [40, 13], [6, 12], [17, 13], [36, 36], [22, 33], [4, 22], [49, 21]].forEach(([x, y]) => g[y][x] = 'T');
  [[33, 26], [21, 29], [6, 35], [45, 15], [10, 9]].forEach(([x, y]) => g[y][x] = 'r');
  // temple site
  if (gulep) {
    [[20, 6], [35, 6], [20, 9], [35, 9]].forEach(([x, y]) => g[y][x] = 'V');
  } else {
    [[22, 4], [23, 4], [26, 4], [29, 4], [32, 4], [33, 4], [22, 5], [33, 5], [22, 8], [33, 8], [23, 10], [32, 10], [24, 7], [31, 7]].forEach(([x, y]) => g[y][x] = '#');
    [[25, 6], [30, 8], [27, 5]].forEach(([x, y]) => g[y][x] = 'r');
  }
  // P.B. Relay compound (waking world only)
  if (!gulep) {
    B.rect(g, 38, 24, 15, 1, 'F'); B.rect(g, 38, 34, 15, 1, 'F'); B.rect(g, 38, 24, 1, 11, 'F'); B.rect(g, 52, 24, 1, 11, 'F');
    g[31][38] = S.flags.relayGate ? '=' : 'g'; g[32][38] = S.flags.relayGate ? '=' : 'g';
    B.rect(g, 40, 32, 12, 1, 'p');
  } else {
    [[41, 26], [47, 30], [44, 33]].forEach(([x, y]) => g[y][x] = 'Z');
  }
  const PADS = [[25, 22], [25, 14], [44, 21]];
  PADS.forEach(([x, y]) => { g[y][x] = '.'; });
  const buildings = gulep
    ? [{ x: 22, y: 3, w: 12, h: 8, door: 6, roof: '#5a3a8a', wall: '#9a8a7a', windows: [2, 9], sign: 'TEMPLE' }]
    : [{ x: 42, y: 25, w: 7, h: 5, door: 3, roof: '#8a3ab0', wall: '#d8d8e0', windows: [1, 5], sign: 'P.B. RELAY', signColor: '#40e0d0' }];
  buildings.forEach(b => { B.rect(g, b.x, b.y, b.w, b.h, 'B'); g[b.y + b.h - 1][b.x + b.door] = 'D'; });
  const pads = PADS.map(([x, y]) => ({ type: 'shiftpad', x, y, cond: () => !!S.items.shifter }));
  const F = () => S.flags;
  const def = {
    id: 'plains', name: gulep ? 'Dreaming Plains' : 'The Gulep Plains', subtitle: 'The ground here hums underfoot', region: 'plains', type: 'overworld', theme: 'plains', world,
    music: gulep ? 'gulep_overworld' : 'plains', outside: 'T',
    rows: B.rows(g), buildings,
    warps: [
      { x: 27, y: 39, w: 2, to: 'gasstation', tx: 24, ty: 1.6, dir: 'down' },
      ...(gulep ? [{ x: 28, y: 10, to: 'temple', tx: 30, ty: 31, dir: 'up' }] : [{ x: 45, y: 29, to: 'relay', tx: 10, ty: 9.6, dir: 'up' },
        S.flags.chapter4 ? { x: 44, y: 0, w: 2, to: 'neon', tx: 26, ty: 34.6, dir: 'up' } : { x: 44, y: 0, w: 2, locked: 'A path north toward a far-off glow. A P.B. Logistics barrier blocks it: "AUTHORISED TANKERS ONLY."' }]),
    ],
    objects: [
      ...pads,
      { type: 'sign', x: 26, y: 35, text: gulep ? 'THE DREAMING PLAINS\nThe chasm here is full. Something filled it.' : 'THE GULEP PLAINS\nWARNING: CHASM AHEAD. The bridge washed away in a "goo event."' },
      { type: 'sign', x: 29, y: 21, text: 'The chasm drops into total darkness. A cold, purple wind rises out of it.\nOn the far side, the ruins of something enormous.' },
      ...(gulep ? [
        { type: 'pickup', id: 'page3', item: 'page', x: 10, y: 29 },
        { type: 'pickup', id: 'n_U', item: 'neonU', x: 50, y: 18, hidden: true },
        { type: 'pickup', id: 'pep1', item: 'pepper', x: 6, y: 8, cond: () => Quests.has('s_peppers') }, { type: 'pickup', id: 'pep2', item: 'pepper', x: 40, y: 34, cond: () => Quests.has('s_peppers') }, { type: 'pickup', id: 'pep3', item: 'pepper', x: 49, y: 6, cond: () => Quests.has('s_peppers') },
        { type: 'sign', x: 30, y: 12, text: 'Carved over the temple door: "WHAT SLEEPS IN ONE WORLD WAKES IN THE OTHER."' },
      ] : [
        { type: 'lever', id: 'relayGate', x: 40, y: 30, brake: true, msg: 'The relay gate grinds open.' },
        { type: 'truck', x: 46, y: 31 },
        { type: 'chest', id: 'stones_chest', x: 10, y: 29, item: 'farkles', n: 80, hidden: true },
        { type: 'glyph', id: 'g1', x: 8, y: 26, hidden: true, text: 'A glyph glows under the lantern: a circle split in two halves, one solid, one dotted.' },
        { type: 'glyph', id: 'g2', x: 33, y: 8, hidden: true, text: 'A glyph: a figure standing on a circle, half of it fading into purple.' },
        { type: 'glyph', id: 'g3', x: 49, y: 21, hidden: true, text: 'A glyph: a hook, a pillar, and a gap between them. Someone liked climbing.' },
        { type: 'pickup', id: 'lamb', item: 'lamb', x: 18, y: 26, cond: () => Quests.active('s_lamb') && !S.qitems.lamb },
        { type: 'post', x: 28, y: 15 }, { type: 'post', x: 26, y: 21 },
      ]),
    ],
    enemies: gulep ? [
      { t: 'wisp', x: 10, y: 10 }, { t: 'wisp', x: 44, y: 9 }, { t: 'echoslime', x: 20, y: 30 }, { t: 'echoslime', x: 35, y: 28 }, { t: 'wisp', x: 46, y: 31 }, { t: 'echoslime', x: 14, y: 14 },
    ] : [
      { t: 'slime', x: 22, y: 30 }, { t: 'slime', x: 34, y: 23 }, { t: 'thornbug', x: 10, y: 34 }, { t: 'thornbug', x: 44, y: 14 }, { t: 'bat', x: 16, y: 6 }, { t: 'gearbot', x: 45, y: 33 },
    ],
    onLoad() {
      S.discovered.region_plains = true;
      if (Quests.active('m11')) { Quests.obj('m11', 'go'); Quests.complete('m11'); }
      if (Quests.done('m11') && !Quests.has('m12')) Quests.start('m12');
    },
    landmarks: gulep ? [
      { id: 'temple', x: 28, y: 8, label: 'The Gulep Temple', icon: 'dungeon' },
      { id: 'filled', x: 27, y: 18, label: 'The Filled Chasm', icon: 'star' },
    ] : [
      { id: 'chasm', x: 27, y: 18, label: 'The Chasm', icon: 'star' },
      { id: 'ruins', x: 28, y: 7, label: 'Temple Ruins', icon: 'star' },
      { id: 'relay', x: 45, y: 28, label: 'P.B. Relay', icon: 'house' },
      { id: 'stones', x: 10, y: 29, label: 'Standing Stones', icon: 'star' },
      { id: 'pond', x: 18, y: 26, label: 'Shepherd\'s Pond', icon: 'water' },
    ],
  };
  return def;
}
function buildRelay() {
  return interior('relay', 'P.B. Relay Office', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWLLWWnWWWWnWWWWLLWW',
    'WlloooooooooooooollW',
    'WooooooooooooooooooW',
    'WooQqooooQqooooQqooW',
    'WooooooooooooooooooW',
    'WooooooooooooooooooW',
    'WXXooooooooooooooXXW',
    'WooooooooooooooooooW',
    'WooooooooooooooooooW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    region: 'plains', wallColor: '#c8c8d8', music: 'polyester_badman', onLoad: () => Quests.obj('m12', 'relay'),
    warps: [{ x: 9, y: 10, w: 2, to: 'plains', tx: 45.5, ty: 30.6, dir: 'down' }],
    objects: [{ type: 'chest', id: 'relay_page', x: 17, y: 8, item: 'page' }, { type: 'chest', id: 'relay_cash', x: 2, y: 8, item: 'farkles', n: 50 }],
    reads: {
      '1,2': 'Tanks of Gulep, labelled "GRADE A GOO."', '2,2': '"GRADE B GOO." It is noticeably angrier.', '17,2': 'A tank labelled "DO NOT OPEN UNTIL THE NEON NIGHT."', '18,2': 'An empty tank. Its label has been peeled off.',
      '2,1': 'Binders: "SHIPPING MANIFESTS — NEON DISTRICT GENERATORS (ALL OF THEM)."', '3,1': 'A framed motivational poster: "SHINE BRIGHTER. CLING HARDER." Signed P.B.',
      '16,1': 'A wall chart: arrows from the Gas Station and the Factory, all pointing toward a building marked "THE FORTRESS."', '17,1': 'A calendar with every date circled. One says "THE BIG SWITCH-ON."',
      '3,4': 'A desk. The chair is upholstered in polyester. It squeaks when you look at it.', '9,4': 'A desk covered in invoices paid in cogs.', '15,4': 'A desk with a nameplate: "MR. TARP — REGIONAL MANAGER (SHINY DIVISION)."',
    },
  });
}

// ===========================================================================
// CHAPTER 4 DUNGEON — THE GULEP TEMPLE (exists in BOTH worlds)
//   (0,0) Sky Ledge     (1,0) COLOSSUS (dreaming only)  (2,0) Reliquary (boss key)
//   (0,1) Twin Wardens  (1,1) Hall of Both Sides        (2,1) Pit Gallery
//                       (1,2) Antechamber
//   Waking world: the Hall's east and north are sealed.  Dreaming world: the west is.
// ===========================================================================
function buildTemple(world) {
  const B = MapBuild, W = 60, H = 33, gulep = world === 'gulep';
  const g = B.grid(W, H, '0');
  const rooms = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]];
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0, y0, 20, 11, '#'); B.rect(g, x0 + 1, y0 + 1, 18, 9, '_'); });
  const vOpen = (rx, ry) => B.rect(g, rx * 20 + 9, ry * 11 + 10, 2, 2, '_');
  const hOpen = (rx, ry) => B.rect(g, rx * 20 + 19, ry * 11 + 4, 2, 3, '_');
  vOpen(1, 1); vOpen(1, 0); vOpen(0, 0); hOpen(0, 1); hOpen(1, 1);
  B.rect(g, 56, 10, 2, 2, '_');                              // gallery -> reliquary
  g[32][29] = '!'; g[32][30] = '!';
  rooms.forEach(([rx, ry]) => { g[ry * 11][rx * 20 + 4] = '+'; g[ry * 11][rx * 20 + 15] = '+'; });
  g[24][24] = 'i'; g[24][35] = 'i'; g[29][24] = 'i'; g[29][35] = 'i';
  // hall: each world seals different doors
  if (gulep) B.rect(g, 19, 15, 2, 3, '#');
  else { B.rect(g, 39, 15, 2, 3, '#'); B.rect(g, 29, 10, 2, 2, '#'); }
  B.rect(g, 23, 12, 2, 2, '%'); B.rect(g, 35, 12, 2, 2, '%');
  // sky ledge: a pit crossed by grapple
  B.rect(g, 1, 3, 18, 4, '3');
  // pit gallery: islands in a great pit
  B.rect(g, 43, 12, 13, 9, '3'); B.rect(g, 48, 15, 4, 4, '_');
  // reliquary: a pit around an island holding the boss key
  B.rect(g, 41, 2, 18, 6, '3'); B.rect(g, 47, 3, 6, 4, '_');
  // boss arena edges
  g[2][22] = 'i'; g[2][37] = 'i'; g[8][22] = 'i'; g[8][37] = 'i';
  const F = () => S.flags;
  const bothWardens = () => F().warden_o && F().warden_g;
  return {
    id: 'temple', name: gulep ? 'Gulep Temple (Dreaming)' : 'Gulep Temple (Waking)', subtitle: 'What sleeps in one world wakes in the other', region: 'plains', type: 'dungeon', theme: 'temple', world,
    music: 'temple', rooms: true, dark: gulep ? 0.3 : 0.45, outside: '0', shiftable: true,
    rows: B.rows(g),
    warps: [{ x: 29, y: 32, w: 2, to: 'plains', tx: 28.5, ty: 11.8, dir: 'down' }],
    objects: [
      { type: 'shiftpad', x: 26, y: 28 }, { type: 'shiftpad', x: 24, y: 18 }, { type: 'shiftpad', x: 35, y: 18 }, { type: 'shiftpad', x: 3, y: 18 },
      { type: 'sign', x: 32, y: 26, text: 'Glyphs on the wall: "THE TEMPLE REMEMBERS BOTH SIDES. SO MUST YOU."' },
      { type: 'sign', x: 30, y: 13, text: 'Carved into the floor: "WEST SLEEPS IN THE WAKING WORLD. EAST WAKES IN THE DREAMING ONE."' },
      // twin wardens
      { type: 'gate', id: 'tShutW', x: 19, y: 15, w: 1, h: 3, open: () => !Game.roomLock, cond: () => !gulep },
      { type: 'chest', id: 'temple_grapple', x: 9, y: 13, item: 'grapple', big: true, appear: bothWardens },
      // sky ledge (grapple across)
      { type: 'post', x: 9, y: 1 }, { type: 'post', x: 11, y: 9 },
      { type: 'chest', id: 'temple_hp', x: 3, y: 2, item: 'heartpiece' },
      { type: 'pickup', id: 'page2', item: 'page', x: 16, y: 2 },
      // pit gallery
      { type: 'post', x: 51, y: 16 }, { type: 'post', x: 57, y: 15 }, { type: 'post', x: 48, y: 17 }, { type: 'post', x: 41, y: 18 },
      // reliquary
      { type: 'post', x: 49, y: 3 }, { type: 'post', x: 51, y: 9 },
      { type: 'chest', id: 'temple_key', x: 51, y: 3, item: 'bosskey', big: true },
      // boss
      ...(gulep ? [
        { type: 'bossdoor', id: 'temple_boss', x: 29, y: 11, w: 2, h: 1 },
        { type: 'gate', id: 'tShutB', x: 29, y: 10, w: 2, h: 1, open: () => !Game.roomLock },
        { type: 'pickup', id: 'hc_temple', item: 'heart_container', x: 29, y: 7, cond: () => F().temple_boss },
      ] : []),
    ],
    enemies: [
      { t: gulep ? 'echoslime' : 'slime', x: 27, y: 25 }, { t: 'bat', x: 33, y: 29 },
      { t: 'warden', x: 9.5, y: 16.5, cond: () => !F()[gulep ? 'warden_g' : 'warden_o'] },
      { t: 'bat', x: 6, y: 8 }, { t: 'bat', x: 14, y: 8 },
      { t: 'bat', x: 45, y: 13 }, { t: 'bat', x: 53, y: 19 }, { t: 'wisp', x: 57, y: 13 },
      { t: 'bat', x: 44, y: 8 }, { t: 'wisp', x: 56, y: 6 },
      ...(gulep ? [{ t: 'colossus', x: 29.5, y: 3.2, cond: () => !F().temple_boss }] : []),
    ],
    landmarks: [{ id: 'temple_exit', x: 30, y: 31, label: 'Exit', icon: 'gate' }],
    onRoomEnter(key) {
      if (key === '1,2') Quests.obj('m12', 'temple');
      if (key === '0,1' && !bothWardens()) {
        Game.lockRoom('miniboss');
        if (!S.flags.wardenBanner) { S.flags.wardenBanner = true; UI.banner('THE TWIN WARDENS', 'One for each side of the world'); }
      }
      if (key === '1,0' && gulep && !S.flags.temple_boss) { Game.lockRoom('boss'); UI.banner('THE HYMN COLOSSUS', 'Guardian of the Gulep Temple'); }
    },
  };
}


// ===========================================================================
// CHAPTER 5 — THE NEON DISTRICT (overworld, 52x36, night)
// ===========================================================================
function buildNeon() {
  const W = 52, H = 36, B = MapBuild;
  const g = B.grid(W, H, '.');
  const R = U.rng(5150);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (R() < 0.07) g[y][x] = ',';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x > 49 || y > 33) g[y][x] = 'H';
  B.rect(g, 25, 2, 2, 34, '=');                               // Main Street (north-south)
  B.rect(g, 2, 17, 48, 2, '=');                               // Glow Avenue (east-west)
  B.rect(g, 25, 0, 2, 2, '=');                               // fortress gate (force-field object below)
  // subway kiosk
  B.rect(g, 10, 25, 5, 4, 'H'); B.rect(g, 11, 26, 3, 2, '.'); g[25][12] = '.'; g[27][12] = '!';
  // back alley with a polyester curtain
  B.rect(g, 2, 28, 5, 1, 'H'); g[30][6] = 'U'; g[31][6] = 'U'; B.rect(g, 6, 29, 1, 1, 'H'); B.rect(g, 6, 32, 1, 2, 'H');
  [[3, 21], [4, 21], [47, 22], [22, 31], [33, 14], [9, 14]].forEach(([x, y]) => g[y][x] = 'b');
  [[18, 22], [19, 22], [34, 28], [35, 28]].forEach(([x, y]) => g[y][x] = 'e');
  const buildings = [
    { x: 4, y: 4, w: 8, h: 6, door: 4, roof: '#2a1a3a', wall: '#4a3a5a', windows: [1, 6], night: true },
    { x: 14, y: 4, w: 8, h: 6, door: 4, roof: '#1a2a3a', wall: '#3a4a5a', windows: [1, 6], night: true },
    { x: 30, y: 4, w: 8, h: 6, door: 4, roof: '#3a1a1a', wall: '#5a3a3a', windows: [1, 6], night: true },
    { x: 39, y: 4, w: 9, h: 6, door: 4, roof: '#3a1a4a', wall: '#6a3a7a', windows: [1, 7], night: true },
    { x: 30, y: 21, w: 8, h: 6, door: 4, roof: '#1a1a1a', wall: '#2a2a3a', windows: [1, 6], night: true },
    { x: 40, y: 22, w: 8, h: 6, door: 4, roof: '#2a2a3a', wall: '#3a3a4a', windows: [1, 6], night: true },
  ];
  buildings.forEach(b => { B.rect(g, b.x, b.y, b.w, b.h, 'B'); g[b.y + b.h - 1][b.x + b.door] = 'D'; });
  const lamp = (x, y, color) => ({ type: 'lamp', x, y, color });
  return {
    id: 'neon', name: 'The Neon District', subtitle: 'The city that never sleeps (because of the generators)', region: 'neon', type: 'overworld', theme: 'neon',
    music: 'neon', outside: 'H', world: 'ordinary', dark: 0.5,
    rows: B.rows(g), buildings,
    warps: [
      { x: 25, y: 35, w: 2, to: 'plains', tx: 45, ty: 1.6, dir: 'down' },
      { x: 8, y: 9, to: 'karaoke', tx: 10, ty: 9.6, dir: 'up' },
      { x: 12, y: 27, to: 'underground', tx: 30, ty: 31, dir: 'up' },
      { x: 18, y: 9, locked: 'PIXEL PALACE ARCADE. A sign: "CLOSED FOR A TOURNAMENT. THE TOURNAMENT IS ONE KID. HE IS WINNING."' },
      { x: 34, y: 9, locked: 'LUMEN NOODLES. "BACK IN 5 MINUTES." The sign is dated three weeks ago.' },
      { x: 43, y: 9, locked: 'POLY-ESTHER\'S BOUTIQUE. "BY APPOINTMENT ONLY. APPOINTMENTS BY STATIC ONLY."' },
      { x: 34, y: 26, locked: 'THE STATIC — the hottest club in the district. The door crackles when you touch it. Members only.' },
      { x: 44, y: 27, locked: 'An empty office under the giant sign. The door has FARKUM PRODUCTIONS stencilled on it in faded paint.' },
      { x: 25, y: 0, w: 2, to: 'fortress', tx: 30, ty: 31, dir: 'up' },
    ],
    objects: [
      { type: 'neonsign', x: 4, y: 3, text: 'ZUE HUA KARAOKE', color: '#ff60c0' },
      { type: 'neonsign', x: 14, y: 3, text: 'PIXEL PALACE', color: '#40e0d0' },
      { type: 'neonsign', x: 30, y: 3, text: 'LUMEN NOODLES', color: '#ffd040' },
      { type: 'neonsign', x: 39, y: 3, text: 'POLY-ESTHER\'S', color: '#c070ff' },
      { type: 'neonsign', x: 30, y: 20, text: 'THE STATIC', color: '#a0f0ff', broken: true },
      { type: 'neonsign', x: 10, y: 24, text: 'UNDERGROUND', color: '#ff8020' },
      { type: 'farkumsign', x: 40, y: 20 },
      { type: 'gate', id: 'subwayGate', x: 12, y: 25, w: 1, h: 1, open: () => !!S.flags.subwayOpen },
      { type: 'forcefield', x: 25, y: 1, w: 2, h: 1, open: () => !!S.flags.chapter5 && S.outfit === 'poly' },
      { type: 'generator', x: 3, y: 13 }, { type: 'generator', x: 46, y: 12 }, { type: 'generator', x: 19, y: 29 }, { type: 'generator', x: 37, y: 30 },
      lamp(24, 6, '#ff60c0'), lamp(27, 6, '#40e0d0'), lamp(24, 13, '#ffd040'), lamp(27, 13, '#ff60c0'), lamp(24, 24, '#40e0d0'), lamp(27, 24, '#ffd040'),
      lamp(24, 30, '#ff60c0'), lamp(27, 30, '#40e0d0'), lamp(8, 16, '#ffd040'), lamp(16, 19, '#ff60c0'), lamp(38, 16, '#40e0d0'), lamp(45, 19, '#ffd040'),
      { type: 'sign', x: 28, y: 32, text: 'WELCOME TO THE NEON DISTRICT\nPowered 100% by "renewable" generators. (Please do not ask what they renew.)' },
      { type: 'sign', x: 23, y: 3, text: 'NORTH: THE POLYESTER FORTRESS\nVIP ONLY. Dress code: SHINY.' },
      { type: 'pickup', id: 'n_F', item: 'neonF', x: 3, y: 31 },
    ],
    enemies: [
      { t: 'gearbot', x: 20, y: 14 }, { t: 'gearbot', x: 33, y: 19 }, { t: 'rustrat', x: 8, y: 22 }, { t: 'rustrat', x: 42, y: 30 },
      { t: 'wisp', x: 14, y: 30 }, { t: 'wisp', x: 46, y: 16 }, { t: 'turret', x: 28, y: 3 },
    ],
    onLoad() {
      S.discovered.region_neon = true;
      if (Quests.active('m13')) { Quests.obj('m13', 'go'); Quests.complete('m13'); }
      if (Quests.done('m13') && !Quests.has('m14')) Quests.start('m14');
    },
    landmarks: [
      { id: 'karaoke', x: 8, y: 7, label: 'Zue Hua Karaoke', icon: 'shop' },
      { id: 'subway', x: 12, y: 27, label: 'The Underground', icon: 'dungeon' },
      { id: 'farkum', x: 44, y: 21, label: 'The FARKUM Sign', icon: 'star' },
      { id: 'static', x: 34, y: 24, label: 'The Static', icon: 'house' },
      { id: 'fortress', x: 25.5, y: 1, label: 'Fortress Gate', icon: 'gate' },
    ],
  };
}
function buildKaraoke() {
  return interior('karaoke', 'Zue Hua Karaoke', [
    'WWWWWWWWWWWWWWWWWWWW',
    'WWnWWWWLLWWLLWWWWnWW',
    'WuuuuuuuuuuuuuuuuuuW',
    'WuuuuuuuuuuuuuuuuuuW',
    'WooooooooooooooooooW',
    'WoQqooQqooooQqooQqoW',
    'WooooooooooooooooooW',
    'WoKKKKoooooooooooooW',
    'WooooooooooooooooPoW',
    'WooooooooooooooooooW',
    'WWWWWWWWWvvWWWWWWWWW'], {
    region: 'neon', wallColor: '#4a2a5a', music: 'zue_hua_piao_piao', dark: 0.25,
    warps: [{ x: 9, y: 10, w: 2, to: 'neon', tx: 8.5, ty: 10.6, dir: 'down' }],
    objects: [{ type: 'lamp', x: 3, y: 3, color: '#ff60c0' }, { type: 'lamp', x: 16, y: 3, color: '#40e0d0' }],
    reads: {
      '7,1': 'lyrics', '8,1': 'lyrics',
      '11,1': 'A signed photo: "TO VOLT — KEEP THE MIC WARM. — THE DIRTY DECKHAND." The Deckhand gets around.', '12,1': 'A poster: "TONIGHT: THE BIG SWITCH-ON AFTER-PARTY. HOSTED BY P.B." Someone has drawn a moustache on it.',
      '2,7': 'The bar. Drinks are named after songs. "The Zue Hua" is purple and hums.', '17,8': 'A potted neon cactus. It is plugged in.',
    },
  });
}

// ===========================================================================
// CHAPTER 5 DUNGEON — THE NEON UNDERGROUND (subway tunnels)
//   (0,0) Fire Shrine    (1,0) GENERATOR CORE (boss)  (2,0) Lost & Found (boss key)
//   (0,1) DJ Booth       (1,1) Concourse              (2,1) Curtain Gallery
//   (0,2) West Platform  (1,2) Station Entrance       (2,2) Maintenance Tunnel
// ===========================================================================
function buildUnderground() {
  const B = MapBuild, W = 60, H = 33;
  const g = B.grid(W, H, '0');
  const rooms = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0, y0, 20, 11, '#'); B.rect(g, x0 + 1, y0 + 1, 18, 9, '_'); });
  const vOpen = (rx, ry) => B.rect(g, rx * 20 + 9, ry * 11 + 10, 2, 2, '_');
  const hOpen = (rx, ry) => B.rect(g, rx * 20 + 19, ry * 11 + 4, 2, 3, '_');
  vOpen(1, 1); vOpen(1, 0); vOpen(0, 0); vOpen(2, 0); hOpen(0, 2); hOpen(1, 2); hOpen(0, 1); hOpen(1, 1);
  g[32][29] = '!'; g[32][30] = '!';
  rooms.forEach(([rx, ry]) => { g[ry * 11][rx * 20 + 4] = '+'; g[ry * 11][rx * 20 + 15] = '+'; });
  // tracks
  B.rect(g, 21, 26, 18, 2, 'I');                                     // entrance
  B.rect(g, 1, 24, 18, 2, 'I'); B.rect(g, 1, 28, 18, 2, 'I');        // west platform (two lines)
  // DJ booth -> fire shrine: curtain over the north door
  B.rect(g, 9, 10, 2, 2, 'U');
  // curtain gallery: curtain walls
  B.rect(g, 45, 12, 1, 9, 'U'); B.rect(g, 51, 12, 1, 9, 'U'); B.rect(g, 49, 10, 2, 2, 'U');
  // lost & found: a pit with posts
  B.rect(g, 41, 3, 18, 3, '3');
  // concourse pillars
  g[13][23] = 'i'; g[13][36] = 'i'; g[19][23] = 'i'; g[19][36] = 'i';
  const F = () => S.flags;
  return {
    id: 'underground', name: 'The Neon Underground', subtitle: 'Mind the gap. Mind the goo.', region: 'neon', type: 'dungeon', theme: 'subway', music: 'underground', rooms: true, dark: 0.55, outside: '0',
    rows: B.rows(g),
    warps: [{ x: 29, y: 32, w: 2, to: 'neon', tx: 12.5, ty: 26.6, dir: 'up' }],
    objects: [
      { type: 'trainlane', x: 21, y: 26, h: 2, period: 4.6, phase: 0 },
      { type: 'sign', x: 33, y: 23, text: 'PLATFORM NOTICE: "TRAINS RUN EVERY FEW SECONDS. WATCH FOR THE RED LIGHTS."\nAlso: "DO NOT FEED THE GOO."' },
      { type: 'trainlane', x: 1, y: 24, h: 2, period: 4, phase: 1 }, { type: 'trainlane', x: 1, y: 28, h: 2, period: 4, phase: 3 },
      { type: 'chest', id: 'und_key1', x: 3, y: 26, item: 'key' },
      { type: 'chest', id: 'und_key2', x: 56, y: 24, item: 'key', hidden: true },
      { type: 'pickup', id: 'cball', item: 'crystalball', x: 42, y: 30, hidden: true },
      { type: 'sign', x: 43, y: 29, text: 'MAINTENANCE: "Lost something? Things down here only show up in the right light."' },
      { type: 'lockdoor', id: 'und_lock1', x: 20, y: 15, w: 1, h: 3 },
      { type: 'lockdoor', id: 'und_lock2', x: 39, y: 15, w: 1, h: 3 },
      { type: 'bossdoor', id: 'und_boss', x: 29, y: 11, w: 2, h: 1 },
      { type: 'sign', x: 31, y: 13, text: 'GENERATOR CORE ▲ — STAFF PASS REQUIRED.\nThe hum from above makes your teeth itch.' },
      { type: 'gate', id: 'uShutW', x: 19, y: 15, w: 1, h: 3, open: () => !Game.roomLock },
      { type: 'chest', id: 'und_flame', x: 9, y: 18, item: 'flame', big: true, appear: () => F().und_mini },
      ...[[3, 2], [16, 2], [3, 8], [16, 8]].map(([x, y], i) => ({ type: 'brazier', id: 'uf' + i, x, y, fire: true, group: 'und_fire' })),
      { type: 'chest', id: 'und_hp', x: 9, y: 3, item: 'heartpiece', appear: () => F().und_fire },
      { type: 'chest', id: 'und_neonM', x: 10, y: 3, item: 'neonM', appear: () => F().und_fire },
      { type: 'post', x: 49, y: 1 }, { type: 'post', x: 51, y: 7 },
      { type: 'chest', id: 'und_pass', x: 52, y: 1, item: 'bosskey', big: true },
      { type: 'gate', id: 'uShutB', x: 29, y: 10, w: 2, h: 1, open: () => !Game.roomLock },
      { type: 'pickup', id: 'hc_under', item: 'heart_container', x: 29, y: 7, cond: () => F().neon_boss },
    ],
    enemies: [
      { t: 'rustrat', x: 25, y: 30 }, { t: 'gearbot', x: 34, y: 23 },
      { t: 'rustrat', x: 10, y: 27 },
      { t: 'wisp', x: 48, y: 26 }, { t: 'phantom', x: 54, y: 29 }, { t: 'phantom', x: 45, y: 23 },
      { t: 'gearbot', x: 27, y: 17 }, { t: 'turret', x: 33, y: 20 },
      { t: 'djglowbot', x: 9.5, y: 13.4, cond: () => !F().und_mini },
      { t: 'bat', x: 6, y: 5 }, { t: 'bat', x: 13, y: 5 },
      { t: 'gearbot', x: 43, y: 16 }, { t: 'gearbot', x: 48, y: 18 }, { t: 'turret', x: 56, y: 13 },
      { t: 'wisp', x: 44, y: 8 }, { t: 'bat', x: 55, y: 8 },
      { t: 'staticking', x: 29.5, y: 3.5, cond: () => !F().neon_boss },
    ],
    landmarks: [{ id: 'und_exit', x: 30, y: 31, label: 'Exit', icon: 'gate' }],
    onRoomEnter(key) {
      if (key === '1,2') Quests.obj('m14', 'underground');
      if (key === '0,1' && !S.flags.und_mini) { Game.lockRoom('miniboss'); UI.banner('DJ GLOWBOT', 'Now playing: your doom (extended mix)'); }
      if (key === '1,0' && !S.flags.neon_boss) { Game.lockRoom('boss'); UI.banner('THE STATIC KING', 'Ruler of the Generator Core'); }
    },
  };
}


// ===========================================================================
// CHAPTER 6 DUNGEON — THE POLYESTER FORTRESS
//   (0,0) The Vault        (1,0) PENTHOUSE (Badman)   (2,0) Wardrobe (boss key)
//   (0,1) Steve's Hangar   (1,1) Grand Hall           (2,1) Static Gauntlet
//   (0,2) Laundry          (1,2) Foyer                (2,2) Dressing Room
// ===========================================================================
function buildFortress() {
  const B = MapBuild, W = 60, H = 33;
  const g = B.grid(W, H, '0');
  const rooms = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0, y0, 20, 11, '#'); B.rect(g, x0 + 1, y0 + 1, 18, 9, '_'); });
  const vOpen = (rx, ry) => B.rect(g, rx * 20 + 9, ry * 11 + 10, 2, 2, '_');
  const hOpen = (rx, ry) => B.rect(g, rx * 20 + 19, ry * 11 + 4, 2, 3, '_');
  vOpen(1, 1); vOpen(1, 0); vOpen(0, 0); hOpen(0, 2); hOpen(1, 2); hOpen(0, 1); hOpen(1, 1);
  B.rect(g, 56, 10, 2, 2, '_');
  g[32][29] = '!'; g[32][30] = '!';
  rooms.forEach(([rx, ry]) => { g[ry * 11][rx * 20 + 4] = '+'; g[ry * 11][rx * 20 + 15] = '+'; });
  // foyer: static carpet with a visible safe cross-shaped path
  B.rect(g, 21, 24, 18, 5, 'a'); B.rect(g, 29, 24, 2, 5, '_'); B.rect(g, 21, 26, 18, 1, '_');
  // laundry: conveyors pushing west
  B.rect(g, 3, 24, 14, 7, '4');
  // dressing room: curtains hiding an alcove
  B.rect(g, 52, 23, 1, 9, 'U');
  // grand hall: carpet ring decor
  B.rect(g, 24, 13, 12, 1, 'a'); B.rect(g, 24, 19, 12, 1, 'a');
  // vault: carpet band
  B.rect(g, 1, 4, 18, 3, 'a');
  // gauntlet: carpet everywhere but the edges
  B.rect(g, 42, 12, 16, 9, 'a');
  // wardrobe: pit
  B.rect(g, 41, 3, 18, 3, '3');
  // penthouse pillars
  g[2][22] = 'i'; g[2][37] = 'i';
  const F = () => S.flags;
  const vents = [];
  [[8, 0], [12, 1.2]].forEach(([x, ph]) => { for (let y = 24; y <= 30; y++) vents.push({ type: 'vent', x, y, period: 2.6, phase: ph, on: 0.9 }); });
  return {
    id: 'fortress', name: 'Polyester Fortress', subtitle: 'Shiny. Static. Utterly wrinkle-free.', region: 'unknown', type: 'dungeon', theme: 'fortress', music: 'fortress', bossMusic: 'polyester_badman', rooms: true, dark: 0.15, outside: '0',
    rows: B.rows(g),
    warps: [{ x: 29, y: 32, w: 2, to: 'neon', tx: 25.5, ty: 2.8, dir: 'down' }],
    objects: [
      { type: 'sign', x: 33, y: 30, text: 'A gold plaque: "WELCOME TO THE POLYESTER FORTRESS. PLEASE KEEP TO THE INSULATED PATH. STATIC IS FOR VIPs."' },
      ...vents,
      { type: 'chest', id: 'for_key1', x: 2, y: 27, item: 'key' },
      { type: 'chest', id: 'for_key2', x: 57, y: 27, item: 'key', hidden: true },
      { type: 'pickup', id: 'thread', item: 'thread', x: 55, y: 24, cond: () => Quests.active('s_thread') || !S.flags.got_thread },
      { type: 'lockdoor', id: 'for_lock1', x: 20, y: 15, w: 1, h: 3 },
      { type: 'lockdoor', id: 'for_lock2', x: 39, y: 15, w: 1, h: 3 },
      { type: 'bossdoor', id: 'for_boss', x: 29, y: 11, w: 2, h: 1 },
      { type: 'sign', x: 32, y: 12, text: 'PENTHOUSE ▲ — PRIVATE. Mr. Badman is "getting ready." He has been getting ready for six hours.' },
      { type: 'gate', id: 'fShutW2', x: 19, y: 15, w: 1, h: 3, open: () => !Game.roomLock },
      { type: 'chest', id: 'for_boots', x: 9, y: 13, item: 'boots', big: true, appear: () => F().for_mini },
      { type: 'plate', x: 2, y: 8, timer: 'vault', dur: 3.6 },
      { type: 'gate', id: 'vaultGate', x: 15, y: 2, w: 1, h: 1, open: () => Game.timer('vault') > 0 },
      { type: 'chest', id: 'for_hp', x: 17, y: 2, item: 'heartpiece' },
      { type: 'sign', x: 4, y: 9, text: 'THE VAULT: "Only the very fast deserve the very shiny."' },
      { type: 'post', x: 49, y: 1 }, { type: 'post', x: 51, y: 7 },
      { type: 'chest', id: 'for_pass', x: 52, y: 1, item: 'bosskey', big: true },
      { type: 'gate', id: 'fShutB2', x: 29, y: 10, w: 2, h: 1, open: () => !Game.roomLock },
      { type: 'mirror', x: 23, y: 3 }, { type: 'mirror', x: 36, y: 3 }, { type: 'mirror', x: 30, y: 8 },
      { type: 'pickup', id: 'hc_fortress', item: 'heart_container', x: 29, y: 6, cond: () => F().for_boss },
      { type: 'rift', x: 34, y: 6, cond: () => F().for_boss },
    ],
    enemies: [
      { t: 'lint', x: 25, y: 30 }, { t: 'lint', x: 34, y: 30 }, { t: 'gearbot', x: 33, y: 23 },
      { t: 'gearbot', x: 15, y: 26 },
      { t: 'phantom', x: 46, y: 28 }, { t: 'lint', x: 44, y: 24 },
      { t: 'lint', x: 26, y: 16 }, { t: 'lint', x: 34, y: 16 }, { t: 'turret', x: 30, y: 20 },
      { t: 'mechasteve', x: 9.5, y: 17, cond: () => !F().for_mini },
      { t: 'wisp', x: 9, y: 2 },
      { t: 'gearbot', x: 48, y: 17 }, { t: 'gearbot', x: 53, y: 14 }, { t: 'turret', x: 57, y: 12 },
      { t: 'wisp', x: 44, y: 8 },
      { t: 'badman', x: 29.5, y: 4.5, cond: () => !F().for_boss },
    ],
    landmarks: [{ id: 'for_exit', x: 30, y: 31, label: 'Exit', icon: 'gate' }],
    onLoad() { S.discovered.region_unknown = true; Quests.obj('m15', 'dress'); },
    onRoomEnter(key) {
      if (key === '0,1' && !S.flags.for_mini) { Game.lockRoom('miniboss'); UI.banner('MECHA-STEVE', 'He got a promotion. And a robot.'); }
      if (key === '1,0' && !S.flags.for_boss) { Game.lockRoom('boss'); UI.banner('POLYESTER BADMAN', 'Seven feet of synthetic menace'); }
    },
  };
}


// ===========================================================================
// CHAPTER 7 — THE UNKNOWN (islands of both worlds over the void)
// ===========================================================================
function buildUnknown() {
  const B = MapBuild, W = 40, H = 32;
  const g = B.grid(W, H, '3');
  B.rect(g, 15, 25, 10, 6, '.');                     // south island (arrival)
  B.rect(g, 19, 21, 2, 4, '=');                      // bridge of light
  B.rect(g, 11, 13, 18, 8, '.');                     // middle island
  B.rect(g, 31, 14, 5, 4, '.');                      // east islet
  B.rect(g, 14, 3, 12, 7, '.');                      // north island (the Core)
  const R = U.rng(7777);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '.' && R() < 0.1) g[y][x] = ',';
  B.rect(g, 12, 18, 6, 2, 'a');                      // static patch (Ancient Boots)
  const buildings = [{ x: 16, y: 3, w: 8, h: 5, door: 4, roof: '#1a0a2a', wall: '#3a2a5a', windows: [1, 6], sign: 'THE CORE', signColor: '#40e0d0', night: true }];
  buildings.forEach(b => { B.rect(g, b.x, b.y, b.w, b.h, 'B'); g[b.y + b.h - 1][b.x + b.door] = 'D'; });
  return {
    id: 'unknown', name: 'The Unknown', subtitle: 'Where every seam meets', region: 'unknown', type: 'overworld', theme: 'unknown', music: 'gulep', outside: '3', world: 'ordinary', dark: 0.25,
    rows: B.rows(g), buildings,
    warps: [{ x: 20, y: 7, to: 'core', tx: 30, ty: 31, dir: 'up' }],
    objects: [
      { type: 'rift', x: 20, y: 30 },
      { type: 'post', x: 18, y: 8 }, { type: 'post', x: 22, y: 17 },
      { type: 'post', x: 33, y: 15 }, { type: 'post', x: 27, y: 17 },
      { type: 'chest', id: 'unk_hp', x: 34, y: 16, item: 'heartpiece' },
      { type: 'sign', x: 17, y: 26, text: 'A sign made of light: "YOU ARE HERE." Then, smaller: "AND ALSO THERE."' },
      { type: 'sign', x: 24, y: 19, text: 'Something has scratched into the ground: "THE CORE IS NORTH. THE VOID IS EVERYWHERE ELSE. HOOKS RECOMMENDED."' },
    ],
    enemies: [{ t: 'wisp', x: 13, y: 15 }, { t: 'wisp', x: 26, y: 14 }, { t: 'echoslime', x: 18, y: 16 }, { t: 'phantom', x: 21, y: 5 }],
    onLoad() {
      S.discovered.region_unknown = true;
      if (Quests.active('m16')) { Quests.obj('m16', 'go'); Quests.complete('m16'); }
      if (Quests.done('m16') && !Quests.has('m17')) Quests.start('m17');
    },
    landmarks: [{ id: 'core', x: 20, y: 5, label: 'The Dimension\'s Core', icon: 'dungeon' }, { id: 'seam', x: 20, y: 30, label: 'The Seam', icon: 'gate' }],
  };
}

// ===========================================================================
// FINAL DUNGEON — THE DIMENSION'S CORE (every room a memory, every tool a key)
//   (0,0) Memory: Plains (grapple)   (1,0) THE CREASE (final boss)   (2,0) Memory: Khummtown (boomerang)
//   (0,1) Shadow Yves                (1,1) The Nexus                 (2,1) Memory: Neon (trains/boots/flame)
//   (0,2) Memory: Factory (hammer)   (1,2) Threshold                 (2,2) Memory: Station (lantern)
// ===========================================================================
function buildCore() {
  const B = MapBuild, W = 60, H = 33;
  const g = B.grid(W, H, '0');
  const rooms = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0, y0, 20, 11, '#'); B.rect(g, x0 + 1, y0 + 1, 18, 9, '_'); });
  const vOpen = (rx, ry) => B.rect(g, rx * 20 + 9, ry * 11 + 10, 2, 2, '_');
  const hOpen = (rx, ry) => B.rect(g, rx * 20 + 19, ry * 11 + 4, 2, 3, '_');
  vOpen(1, 1); vOpen(1, 0); vOpen(0, 0); hOpen(0, 2); hOpen(1, 2); hOpen(0, 1); hOpen(1, 1);
  B.rect(g, 56, 10, 2, 2, '_');
  g[32][29] = '!'; g[32][30] = '!';
  rooms.forEach(([rx, ry]) => { g[ry * 11][rx * 20 + 4] = '+'; g[ry * 11][rx * 20 + 15] = '+'; });
  g[24][24] = 'i'; g[24][35] = 'i'; g[30][24] = 'i'; g[30][35] = 'i';
  B.rect(g, 5, 24, 12, 7, '6');                      // factory memory: conveyors push away from the key
  B.rect(g, 50, 23, 1, 9, '9');                      // station memory: a veil
  B.rect(g, 41, 13, 18, 2, 'I'); B.rect(g, 41, 17, 18, 3, 'a'); B.rect(g, 54, 15, 1, 2, 'U'); B.rect(g, 54, 12, 1, 1, '#'); B.rect(g, 54, 17, 1, 4, '#');   // neon memory
  B.rect(g, 1, 3, 18, 3, '3');                       // plains memory pit
  [[49, 3], [50, 3], [51, 3], [49, 4], [51, 4], [49, 5], [50, 5], [51, 5]].forEach(([x, y]) => g[y][x] = '3');   // khummtown memory: crystal island
  g[1][56] = '#'; g[3][56] = '#';
  const F = () => S.flags;
  return {
    id: 'core', name: 'The Dimension\'s Core', subtitle: 'Every road you walked, folded into one', region: 'unknown', type: 'dungeon', theme: 'core', music: 'core', bossMusic: 'final', rooms: true, dark: 0.35, outside: '0',
    rows: B.rows(g),
    warps: [{ x: 29, y: 32, w: 2, to: 'unknown', tx: 20.5, ty: 9.2, dir: 'down' }],
    objects: [
      { type: 'sign', x: 27, y: 25, text: 'Words float in the air: "EVERY ROOM HERE IS A MEMORY. EVERY MEMORY NEEDS ITS TOOL."' },
      ...[23, 24, 25, 26, 27, 28, 29, 30, 31].map(y => ({ type: 'peg', x: 4, y })),
      { type: 'chest', id: 'core_key1', x: 2, y: 27, item: 'key' },
      { type: 'chest', id: 'core_key2', x: 56, y: 27, item: 'key' },
      { type: 'lockdoor', id: 'core_lock1', x: 20, y: 15, w: 1, h: 3 },
      { type: 'lockdoor', id: 'core_lock2', x: 39, y: 15, w: 1, h: 3 },
      { type: 'bossdoor', id: 'core_boss', x: 29, y: 11, w: 2, h: 1 },
      { type: 'sign', x: 32, y: 13, text: 'THE CREASE ▲ — Where the Big Switch-On hums. You can feel both worlds pulling at your jacket.' },
      { type: 'gate', id: 'cShutW', x: 19, y: 15, w: 1, h: 3, open: () => !Game.roomLock },
      { type: 'chest', id: 'core_crest', x: 9, y: 13, item: 'crest', big: true, appear: () => F().core_mini },
      { type: 'post', x: 9, y: 1 }, { type: 'post', x: 11, y: 9 },
      { type: 'chest', id: 'core_hp1', x: 3, y: 2, item: 'heartpiece' },
      { type: 'trainlane', x: 41, y: 13, h: 2, period: 4, phase: 0.5 },
      { type: 'chest', id: 'core_hp2', x: 57, y: 15, item: 'heartpiece' },
      { type: 'crystal', id: 'core_crystal', x: 50, y: 4 },
      { type: 'gate', id: 'coreAlcove', x: 56, y: 2, w: 1, h: 1, open: () => F().core_crystal },
      { type: 'chest', id: 'core_f', x: 57, y: 2, item: 'farkles', n: 150 },
      { type: 'gate', id: 'cShutB', x: 29, y: 10, w: 2, h: 1, open: () => !Game.roomLock },
      { type: 'conduit', x: 23, y: 3 }, { type: 'conduit', x: 36, y: 3 }, { type: 'conduit', x: 30, y: 8 },
    ],
    enemies: [
      { t: 'wisp', x: 26, y: 27 }, { t: 'echoslime', x: 33, y: 29 },
      { t: 'gearbot', x: 12, y: 27 },
      { t: 'phantom', x: 45, y: 25 }, { t: 'phantom', x: 54, y: 29 },
      { t: 'lint', x: 26, y: 17 }, { t: 'lint', x: 33, y: 17 },
      { t: 'shadowyves', x: 9.5, y: 17, cond: () => !F().core_mini },
      { t: 'bat', x: 6, y: 8 }, { t: 'bat', x: 14, y: 7 },
      { t: 'gearbot', x: 46, y: 16 }, { t: 'turret', x: 57, y: 19 },
      { t: 'wisp', x: 44, y: 7 }, { t: 'wisp', x: 54, y: 8 },
      { t: 'thefold', x: 29.5, y: 5.5, cond: () => !F().core_boss },
    ],
    landmarks: [{ id: 'core_exit', x: 30, y: 31, label: 'Exit', icon: 'gate' }],
    onRoomEnter(key) {
      if (key === '1,2') Quests.obj('m17', 'core');
      if (key === '0,1' && !S.flags.core_mini) { Game.lockRoom('miniboss'); UI.banner('SHADOW YVES', 'Everything you are, inside out'); }
      if (key === '1,0' && !S.flags.core_boss) { Game.lockRoom('boss'); UI.banner('THE BIG SWITCH-ON', 'Polyester Badman\'s final machine'); }
    },
  };
}
