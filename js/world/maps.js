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
      ...(roadOpen ? [{ x: 59, y: 23, h: 2, card: true }] : []),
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
  const rooms = [[1, 2], [1, 1], [2, 1], [2, 0], [0, 1], [0, 0], [1, 0]];
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0, y0, 20, 11, '#'); B.rect(g, x0 + 1, y0 + 1, 18, 9, '_'); });
  const vOpen = (rx, ry) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0 + 9, y0 + 10, 2, 2, '_'); };
  const hOpen = (rx, ry) => { const x0 = rx * 20, y0 = ry * 11; B.rect(g, x0 + 19, y0 + 4, 2, 3, '_'); };
  vOpen(1, 1); vOpen(1, 0); vOpen(2, 0); vOpen(0, 0); hOpen(1, 1); hOpen(0, 1);
  g[32][29] = '!'; g[32][30] = '!';
  // torches on top walls
  rooms.forEach(([rx, ry]) => { const x0 = rx * 20, y0 = ry * 11; g[y0][x0 + 4] = '+'; g[y0][x0 + 15] = '+'; });
  // entrance: decor pool, pillars, cracked wall (future hammer secret)
  B.rect(g, 33, 28, 4, 2, '%'); g[29][24] = 'i'; g[25][36] = 'i'; g[27][20] = 'x';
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
