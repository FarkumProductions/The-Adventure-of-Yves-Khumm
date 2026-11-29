'use strict';
/* =========================================================================
   GAME — state machine, map loading, camera, rooms, collisions, rendering,
   world events, saving glue.
   States: 'title' | 'play' | 'menu' | 'gameover'
   ========================================================================= */
const Game = {
  state: 'title', map: null, mapId: null, mapDefs: {}, ents: [], player: null,
  cam: { x: 0, y: 0 }, time: 0, particles: [], timers: {}, delays: [], whenFreeQ: [],
  shakeT: 0, shakeM: 0, roomLock: false, lockKind: null, room: null, scroll: null, fade: null,
  trail: [], settings: null, saveFlash: 0, vision: false, musicOver: null, lastEntry: null,
  lastOutdoor: null, lastOutdoorPos: null, autosavePending: false, autosaveCd: 0, discT: 0, mm: {},
  lanternOn: false,
  revealed(e) {
    if (!(e.hiddenObj || (e.o && e.o.hidden))) return true;
    return this.lanternOn && U.dist(e.x, e.y, this.player.x, this.player.y) < 76;
  },
  openBasement() {
    if (this.mapId !== 'gasstation') return;
    this.map.set(23, 17, '!'); Tiles.rebakeTile(this.map, 23, 17);
    if (!this.map.warps.some(w => w.to === 'sunken')) this.map.warps.push({ x: 23, y: 17, to: 'sunken', tx: 30, ty: 31, dir: 'up' });
    this.poof(23 * TILE + 8, 17 * TILE + 8, 14);
  },
  get cutscene() { return Dialogue.active || !!this.fade; },

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    [this.darkC, this.darkX] = U.makeCanvas(VW, PLAY_H);
    this.settings = Save.loadSettings();
    this.applySettings();
    AudioSys.playMusic('title');
  },
  applySettings() {
    const s = this.settings;
    AudioSys.setVolumes({ music: s.music, sfx: s.sfx, mute: s.mute });
    Save.saveSettings(s);
    if (typeof Main !== 'undefined') Main.layout();
  },

  // ------------------------------------------------------------------ flow
  newGame(slot) {
    S = Save.newState(slot);
    this.state = 'play'; UI.screen = 'play';
    this.roomLock = false;
    this.loadMap('house_yves', 3.5 * TILE, 3.6 * TILE, 'down');
    this.fadeIn();
    this.saveTo(slot, true);
    this.delay(0.9, () => Dialogue.start(INTRO, { onEnd: () => {
      const g = this.ents.find(e => e.def && e.def.id === 'girtha_intro');
      if (g) { g.path = [{ x: g.x, y: 9.4 * TILE }, { x: 10 * TILE, y: 9.4 * TILE }, { x: 10 * TILE, y: 10.8 * TILE }]; g.onPathEnd = () => { g.dead = true; AudioSys.sfx('door'); }; }
      this.autosave();
    } }));
  },
  loadGame(slot) {
    const d = Save.read(slot);
    if (!d) { AudioSys.sfx('error'); return; }
    S = Object.assign(Save.newState(slot), d);
    S.slot = slot;
    ['items', 'inv', 'qitems', 'keys', 'quests', 'flags', 'explored', 'discovered', 'achievements'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
    this.state = 'play'; UI.screen = 'play'; this.roomLock = false;
    if (!MAPS[S.map]) { S.map = 'khummtown'; S.x = 6.5 * TILE; S.y = 23 * TILE; }
    this.loadMap(S.map, S.x, S.y, S.dir || 'down');
    if (this.blocked(this.player.box(), this.player)) { const sp = this.safeSpawn(); this.player.x = sp.x; this.player.y = sp.y; }
    if (S.flags.introDone === undefined && S.map === 'house_yves') S.flags.introDone = true;
    this.fadeIn();
    UI.toast('Welcome back, Yves.');
  },
  saveTo(slot, silent) {
    if (!S) return false;
    S.slot = slot;
    if (this.player && this.player.state !== 'dead') { S.x = this.player.x; S.y = this.player.y; S.dir = this.player.dir; S.map = this.mapId; }
    S.savedAt = Date.now();
    const ok = Save.write(slot, S);
    if (ok && !silent) { this.saveFlash = 2; AudioSys.sfx('save'); }
    return ok;
  },
  autosave() { this.autosavePending = true; },
  toTitle() {
    this.state = 'title'; UI.screen = 'title'; S = null; this.ents = []; this.map = null; this.fade = null;
    Dialogue.active = false; UI.cardObj = null; UI.confirmObj = null; this.delays = []; this.whenFreeQ = [];
    AudioSys.playMusic('title');
  },
  playerDie() {
    this.player.state = 'dead'; this.player.deathT = 0;
    this.state = 'gameover';
    S.flags.deaths = (S.flags.deaths || 0) + 1;
    AudioSys.stop(); AudioSys.jingle('gameover');
    Menu.focus.gameover = 'go_cont';
  },
  respawn() {
    S.hp = S.maxHp;
    this.state = 'play'; this.roomLock = false;
    const e = this.lastEntry || { map: 'house_yves', x: 9.5 * TILE, y: 8 * TILE, dir: 'down' };
    S.world = e.world || 'ordinary';
    this.loadMap(e.map, e.x, e.y, e.dir);
    this.fadeIn();
  },
  safeSpawn() {
    const e = this.map.spawn;
    if (e) return { x: e.x * TILE, y: e.y * TILE };
    if (this.lastEntry && this.lastEntry.map === this.mapId) return this.lastEntry;
    return { x: this.map.w * 8, y: this.map.h * 8 };
  },

  // ------------------------------------------------------------------ maps
  loadMap(id, x, y, dir) {
    const world = S.world === 'gulep' && GULEP_MAPS[id] ? 'gulep' : 'ordinary';
    S.world = world;
    const key = id + (world === 'gulep' ? '@g' : '');
    const def = MAPS[id](world);
    this.mapDefs[key] = def;
    const map = new GameMap(def);
    this.map = map; this.mapId = id; this.mapKey = key;
    const floor = map.type === 'dungeon' ? '_' : map.type === 'interior' ? 'o' : '.';
    ((S.broken || {})[key] || []).forEach(k => { const [bx, by] = k.split(',').map(Number); map.set(bx, by, floor); });
    const clear = (tx, ty) => { const ch = map.tile(tx, ty); if (Tiles.solid(ch) && ch !== 'B' && ch !== 'f' && ch !== '~' && ch !== '%') map.set(tx, ty, floor); };
    (def.objects || []).forEach(o => { if (['sign', 'pickup', 'puddle', 'obelisk', 'chest'].includes(o.type)) clear(o.x, o.y); });
    (def.enemies || []).forEach(e => clear(Math.floor(e.x), Math.floor(e.y)));
    Tiles.bake(map);
    this.ents = []; this.particles = []; this.timers = {}; this.scroll = null;
    this.player = new Player(x, y, dir);
    this.add(this.player);
    NPCS.filter(n => n.map === id && (n.world || 'ordinary') === world && (!n.cond || n.cond())).forEach(n => this.add(new NPC(n)));
    (def.objects || []).forEach(o => {
      if (o.cond && !o.cond()) return;
      if (o.type === 'pickup') { if (!S.flags['got_' + o.id]) this.add(new Pickup(o.x * TILE + 8, o.y * TILE + 14, o.item, { id: o.id })); return; }
      const C = OBJECT_TYPES[o.type];
      if (C) this.add(new C(o));
    });
    (def.enemies || []).forEach(e => { if (e.cond && !e.cond()) return; const C = ENEMY_TYPES[e.t]; if (C) this.add(new C(e.x * TILE + 8, e.y * TILE + 14)); });
    if (S.flags.davidFollowing) this.spawnCompanion(x, y + 4);
    this.trail = [];
    this.musicOver = null;
    // explored data
    this.mm[key] = null;
    this.exploreW = Math.ceil(map.w / 4); this.exploreH = Math.ceil(map.h / 4);
    const ex = S.explored[key];
    this.explore = new Uint8Array(this.exploreW * this.exploreH);
    if (ex && ex.length === this.explore.length) for (let i = 0; i < ex.length; i++) this.explore[i] = ex.charCodeAt(i) === 49 ? 1 : 0;
    if (map.rooms) { this.room = map.roomOf(x, y - 6); this.roomLock = false; }
    else this.room = null;
    this.updateCamera(true);
    this.markExplored();
    S.map = id; S.x = x; S.y = y; S.dir = dir;
    this.lastEntry = { map: id, x, y, dir, world };
    if (map.type !== 'interior') { this.lastOutdoor = { id, key, name: map.name }; }
    if (map.rooms && map.onRoomEnter) map.onRoomEnter(this.room.rx + ',' + this.room.ry);
    this.updateMusic();
    if (!S.discovered['map_' + key]) {
      S.discovered['map_' + key] = true;
      if (map.type !== 'interior') UI.banner(map.name.toUpperCase(), world === 'gulep' ? 'The same place. Not the same place.' : map.subtitle || (map.type === 'dungeon' ? 'A dark and murmuring place' : 'Home, sweet, slightly gooey home'));
    }
    if (world === 'gulep') { Quests.obj('m6', 'cross'); this.achieve('shifter'); }
    if (id === 'cave') Quests.obj('m2', 'cave');
    if (def.onLoad) def.onLoad();
    this.lanternOn = !!(S.flags.lanternOn && S.items.lantern);
    if (id === 'workshop' && S.flags.davidFollowing) this.delay(0.5, () => Dialogue.start(CUTSCENES.workshopReturn()));
  },
  add(e) { this.ents.push(e); return e; },
  warp(to, x, y, dir) {
    if (this.fade) return;
    AudioSys.sfx('door');
    if (this.map.type !== 'interior') this.lastOutdoorPos = { x: this.player.x / TILE, y: this.player.y / TILE };
    this.fade = { t: 0, phase: 'out', dur: 0.22, mid: () => { this.loadMap(to, x, y, dir); this.autosave(); } };
  },
  // ---- Dimension Shifter: pads to go in, anywhere (if unobstructed) to come back
  shiftBlocked(def, box) {
    const m = new GameMap(def);
    const x0 = Math.floor(box.x / TILE), x1 = Math.floor((box.x + box.w - 0.01) / TILE), y0 = Math.floor(box.y / TILE), y1 = Math.floor((box.y + box.h - 0.01) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (Tiles.solid(m.tile(tx, ty))) return true;
    const solidTypes = { chest: 1, sign: 1, obelisk: 1, fountain: 3, lectern: 1, slick: 0, block: 1, crystal: 1, rescrystal: 1 };
    for (const o of def.objects || []) {
      if (!(o.type in solidTypes) || (o.cond && !o.cond())) continue;
      const n = solidTypes[o.type];
      const r = o.type === 'slick' ? { x: o.x * TILE, y: o.y * TILE, w: o.w * TILE, h: o.h * TILE } : { x: o.x * TILE, y: o.y * TILE, w: n * TILE, h: n * TILE };
      if (U.overlap(box, r)) return true;
    }
    return false;
  },
  tryShift() {
    const p = this.player;
    if (!GULEP_MAPS[this.mapId] || (this.map.type !== 'overworld' && !this.map.shiftable)) { UI.toast('The Shifter can\'t find a seam here.'); AudioSys.sfx('error'); return; }
    const to = S.world === 'gulep' ? 'ordinary' : 'gulep';
    if (to === 'gulep' && !this.ents.some(e => e instanceof ShiftPad && e.under(p))) { UI.toast('You need to stand on a Shift Pad to cross over.'); AudioSys.sfx('error'); return; }
    if (this.shiftBlocked(MAPS[this.mapId](to), p.box())) {
      UI.toast('Something solid is in the way on the other side!'); AudioSys.sfx('error'); this.shake(0.2, 2);
      this.burst(p.x, p.y - 8, '#c070ff', 8);
      return;
    }
    AudioSys.sfx('shift');
    p.state = 'frozen';
    const x = p.x, y = p.y, dir = p.dir;
    this.fade = { t: 0, phase: 'out', dur: 0.4, color: to === 'gulep' ? '#b060ff' : '#ffffff', mid: () => {
      S.world = to;
      this.loadMap(this.mapId, x, y, dir);
      this.sparkle(x, y - 8, '#e4b8ff'); this.burst(x, y - 8, '#40e0d0', 12);
      this.autosave();
    } };
  },
  fadeIn() { this.fade = { t: 0, phase: 'in', dur: 0.35 }; },
  spawnCompanion(x, y) {
    if (this.ents.some(e => e instanceof Companion && !e.dead)) return;
    this.add(new Companion(x != null ? x : this.player.x, y != null ? y : this.player.y + 10));
  },
  removeCompanion() { this.ents.filter(e => e instanceof Companion).forEach(e => { e.dead = true; this.poof(e.x, e.y - 8); }); },
  freeDavid() {
    S.flags.davidFreed = true;
    const c = this.ents.find(e => e instanceof Prop && e.kind === 'cocoon');
    if (c) { c.dead = true; this.poof(c.x, c.y - 8, 16); this.burst(c.x, c.y - 8, '#c070ff', 14); AudioSys.sfx('splash'); this.spawnCompanion(c.x, c.y + 4); }
  },
  lockRoom(kind) {
    this.roomLock = true; this.lockKind = kind;
    AudioSys.sfx('door');
    this.updateMusic();
  },
  bossDefeated(kind, e) {
    this.roomLock = false;
    AudioSys.jingle('victory', () => this.updateMusic());
    this.shake(0.5, 3);
    if (kind === 'miniboss') {
      S.flags.cave_miniboss = true; this.achieve('miniboss1');
      UI.banner('VICTORY!', 'The Thornbug Knight crumbles');
    } else if (kind === 'factory_mini') {
      S.flags.fac_miniboss = true; this.achieve('miniboss2');
      UI.banner('VICTORY!', 'Foreman Klank clocks out for good');
    } else if (kind === 'factory_boss') {
      S.flags.fac_boss = true; this.achieve('factory');
      UI.banner('VICTORY!', 'Grindgut gutters out');
      this.add(new Pickup(30 * TILE, 6 * TILE + 14, 'heart_container', { id: 'hc_factory', pop: true }));
      this.delay(2.6, () => this.whenFree(() => Dialogue.start(CUTSCENES.furnaceDown())));
    } else if (kind === 'core_mini') {
      S.flags.core_mini = true;
      UI.banner('VICTORY!', 'Your shadow fades... and smiles');
    } else if (kind === 'final') {
      S.flags.core_boss = true; this.achieve('finale');
      this.roomLock = false;
      this.delay(1.5, () => this.whenFree(() => Dialogue.start(CUTSCENES.finale())));
    } else if (kind === 'fortress_mini') {
      S.flags.for_mini = true; this.achieve('mecha');
      UI.banner('VICTORY!', 'Mecha-Steve has been decommissioned');
    } else if (kind === 'badman') {
      S.flags.for_boss = true; this.achieve('badman');
      UI.banner('...VICTORY?', 'Polyester Badman is wrinkled — but not beaten');
      this.add(new Pickup(29 * TILE + 8, 6 * TILE + 14, 'heart_container', { id: 'hc_fortress', pop: true }));
      this.add(new Prop({ type: 'rift', x: 34, y: 6 }));
      this.delay(2.2, () => this.whenFree(() => Dialogue.start(CUTSCENES.badmanDown())));
    } else if (kind === 'neon_mini') {
      S.flags.und_mini = true; this.achieve('dj');
      UI.banner('VICTORY!', 'DJ Glowbot has left the building');
    } else if (kind === 'neon_boss') {
      S.flags.neon_boss = true; this.achieve('staticking');
      UI.banner('VICTORY!', 'The Static King is grounded');
      this.add(new Pickup(29 * TILE + 8, 7 * TILE + 14, 'heart_container', { id: 'hc_under', pop: true }));
      this.delay(2.6, () => this.whenFree(() => Dialogue.start(CUTSCENES.staticDown())));
    } else if (kind === 'warden') {
      S.flags[S.world === 'gulep' ? 'warden_g' : 'warden_o'] = true;
      if (S.flags.warden_o && S.flags.warden_g) { this.achieve('wardens'); UI.banner('VICTORY!', 'Both Wardens rest at last'); }
      else { this.roomLock = true; this.updateMusic(); UI.banner('ONE FALLS...', 'Its twin still stands on the other side'); }
    } else if (kind === 'temple_boss') {
      S.flags.temple_boss = true; this.achieve('colossus');
      UI.banner('VICTORY!', 'The Hymn Colossus falls silent');
      this.add(new Pickup(29 * TILE + 8, 7 * TILE + 14, 'heart_container', { id: 'hc_temple', pop: true }));
      this.delay(2.6, () => this.whenFree(() => Dialogue.start(CUTSCENES.colossusDown())));
    } else if (kind === 'sunken_mini') {
      S.flags.sun_miniboss = true; this.achieve('miniboss3');
      UI.banner('VICTORY!', 'The Night Clerk\'s shift is over');
    } else if (kind === 'sunken_boss') {
      S.flags.sun_boss = true; this.achieve('siphon');
      UI.banner('VICTORY!', 'The Siphon sinks for good');
      this.add(new Pickup(30 * TILE, 9 * TILE + 14, 'heart_container', { id: 'hc_sunken', pop: true }));
      this.delay(2.6, () => this.whenFree(() => Dialogue.start(CUTSCENES.siphonDown())));
    } else if (kind === 'slick') {
      S.flags.slickGone = true; this.achieve('slick');
      Quests.obj('m6', 'destroy');
      UI.banner('THE HEART IS STILL', 'Somewhere, a slick of goo sighs and lets go');
      this.ents.forEach(e => { if (e instanceof Slime || e instanceof GooBall) { e.dead = true; this.poof(e.x, e.y - 6); } });
      this.add(new Pickup(e.x, e.y + 4, 'farkle20', { pop: true }));
      this.delay(2.5, () => this.whenFree(() => Dialogue.start([N('The goo moat shudders. Far away, on the ordinary side, something wet gives a long, defeated sigh.'), Y('That should clear the East Road. Time to tell Brunt.')])));
    } else {
      S.flags.cave_boss = true; this.achieve('boss1');
      UI.banner('VICTORY!', 'Glumbo dissolves into harmless goo');
      this.add(new Pickup(30 * TILE + 8, 5 * TILE + 14, 'heart_container', { id: 'hc_cave', pop: true }));
      this.add(new Prop({ type: 'rift', x: 37, y: 2 }));
      this.delay(2.6, () => this.whenFree(() => Dialogue.start(CUTSCENES.davidFreed())));
    }
    this.autosave();
  },
  chapterEnd() {
    if (S.flags.chapter1) return;
    S.flags.chapter1 = true;
    this.whenFree(() => {
      AudioSys.jingle('victory');
      UI.card('CHAPTER 1 COMPLETE', ['The Murmuring Cave', '', 'The Gulep is leaking into Khummtown, and the', 'road east is sealed by a slick of living goo.', '', 'Girtha has an idea. Visit her workshop.', ''], () => this.autosave());
    });
  },
  ending(type) {
    S.flags.ending = type; S.flags.gameComplete = true;
    this.achieve({ seal: 'end_seal', open: 'end_open', unique: 'end_unique' }[type]);
    Quests.obj('m17', 'fold'); Quests.complete('m17');
    const cards = {
      seal: ['THE ORDINARY WORLD', ['The seams close with a sound like a zipper', 'on a very, very long coat.', '', 'The goo dries up. The fountain runs clear.', 'Khummtown is ordinary again. Mostly.', '', 'Sometimes, late at night, Yves hears a music box', 'he never wound. Zue hua piao piao...']],
      open: ['TWO WORLDS, ONE TOWN', ['The seams stay open — gently, carefully, on purpose.', '', 'Girtha and Echo Girtha start a podcast. The Melted', 'Mayor wins a second term. David writes four books.', '', 'Khummtown becomes the only town with two of', 'everything. Including problems. Especially problems.']],
      unique: ['THE UNIQUE ONE', ['Yves turns his back on both worlds and walks home.', '', '"I have set my affair on nothing," he says,', 'to no one in particular.', '', 'The worlds sort themselves out. They always do.', 'Yves makes a sandwich. It is HIS sandwich.']],
    }[type];
    AudioSys.playMusic('title');
    UI.card(cards[0], cards[1], () => UI.card('THE END', ['Thank you for playing', 'THE ADVENTURES OF YVES KHUMM', '', 'A Farkum Productions game.', '', 'Your save continues after the credits —', 'the world is still out there to explore.'], () => {
      S.map = 'house_yves'; S.x = 9.5 * TILE; S.y = 6 * TILE; S.world = 'ordinary'; S.hp = S.maxHp;
      Save.write(S.slot, S);
      UI.creditsEnding = cards[0];
      this.toTitle(); UI.screen = 'credits'; UI.creditsT = 0;
    }));
  },
  chapter6End() {
    if (S.flags.chapter6) return;
    S.flags.chapter6 = true;
    this.whenFree(() => {
      AudioSys.jingle('victory');
      UI.card('CHAPTER 6 COMPLETE', ['The Polyester Fortress', '', 'Badman is wrinkled, furious, and gone — through', 'a seam into The Unknown, where the Big Switch-On', 'is already folding both worlds together.', '', 'The seam in the penthouse is still open.'], () => this.autosave());
    });
  },
  chapter5End() {
    if (S.flags.chapter5) return;
    S.flags.chapter5 = true;
    this.whenFree(() => {
      AudioSys.jingle('victory');
      UI.card('CHAPTER 5 COMPLETE', ['The Neon Underground', '', 'The generators are dark, and Polyester Badman has', 'finally shown his face — and sent an invitation.', '', 'Still to find: six neon letters across the world,', 'Gulep peppers, and one very lost crystal ball.', '', 'Chapter 6: The Polyester Fortress — coming soon.'], () => this.autosave());
    });
  },
  chapter4End() {
    if (S.flags.chapter4) return;
    S.flags.chapter4 = true;
    this.whenFree(() => {
      AudioSys.jingle('victory');
      UI.card('CHAPTER 4 COMPLETE', ['The Gulep Temple', '', 'The Colossus sang its last note — and showed you', 'where every tanker of goo has been going:', 'the generators of the Neon District.', '', 'Chapter 5: The Neon District — coming soon.'], () => this.autosave());
    });
  },
  chapter3End() {
    if (S.flags.chapter3) return;
    S.flags.chapter3 = true;
    this.whenFree(() => {
      AudioSys.jingle('victory');
      UI.card('CHAPTER 3 COMPLETE', ['The Sunken Gas Station', '', 'The Siphon is drained and the Incantation sung.', 'But the tankers already rolled north, full of goo,', 'to a place called the Gulep Plains Relay.', '', 'Chapter 4: The Gulep Plains — coming soon.'], () => this.autosave());
    });
  },
  chapter2End() {
    if (S.flags.chapter2) return;
    S.flags.chapter2 = true;
    this.whenFree(() => {
      AudioSys.jingle('victory');
      UI.card('CHAPTER 2 COMPLETE', ['The Abandoned Factory', '', 'The furnace is cold, the parts are home, and a', 'name keeps turning up stamped on everything: P.B.', '', 'Still to find: cogs, posters, a sharper blade,', 'and a pub nobody admits exists.', '', 'Chapter 3: The Gas Station awaits, east of the district.'], () => this.autosave());
    });
  },
  vanishNPC(id) {
    const n = this.ents.find(e => e instanceof NPC && e.def.id === id);
    if (n) { n.dead = true; this.sparkle(n.x, n.y - 10, '#e4b8ff'); this.burst(n.x, n.y - 10, '#40e0d0', 12); }
  },
  stageEnd() {
    if (S.flags.roadOpen) return;
    S.flags.roadOpen = true;
    this.map.set(58, 23, '='); this.map.set(58, 24, '=');
    Tiles.rebakeTile(this.map, 58, 23); Tiles.rebakeTile(this.map, 58, 24);
    this.map.warps.push({ x: 59, y: 23, h: 2, card: true });
    AudioSys.sfx('door');
    this.whenFree(() => {
      AudioSys.jingle('victory');
      UI.card('THE EAST ROAD IS OPEN', ['You crossed between worlds and stopped the', 'Slick Heart. The gate to the east stands open.', '', 'Still to find in Khummtown: heart pieces on both', 'sides, and three citizens lost in the Gulep Dimension.', '', 'Chapter 2: The Industrial District — coming soon.'], () => this.autosave());
    });
  },
  setVision(on) {
    this.vision = on;
    if (on) { AudioSys.playMusic('gulep'); this.shake(0.3, 2); AudioSys.sfx('roar'); }
    else this.updateMusic();
  },
  musicOverride(slot) { this.musicOver = slot; this.updateMusic(); },
  updateMusic() {
    if (!this.map) return;
    let slot = this.map.music;
    if (this.roomLock) slot = this.lockKind === 'miniboss' ? 'miniboss' : (this.map.bossMusic || 'boss');
    else if (this.musicOver) slot = this.musicOver;
    else if (this.vision) slot = 'gulep';
    else if (this.map.musicZones) {
      const tx = this.player.x / TILE, ty = this.player.y / TILE;
      for (const z of this.map.musicZones) if (tx >= z.x && ty >= z.y && tx < z.x + z.w && ty < z.y + z.h) { slot = z.slot; break; }
    }
    if (AudioSys.slot !== slot) AudioSys.playMusic(slot);
  },

  // ------------------------------------------------------------------ helpers
  delay(t, fn) { this.delays.push({ t, fn }); },
  whenFree(fn) { this.whenFreeQ.push(fn); },
  setTimer(k, v) { this.timers[k] = Math.max(this.timers[k] || 0, v); },
  timer(k) { return this.timers[k] || 0; },
  shake(t, m) { this.shakeT = Math.max(this.shakeT, t); this.shakeM = m; },
  heal(n) { S.hp = Math.min(S.maxHp, S.hp + n); },
  achieve(id) {
    if (!S || S.achievements[id]) return;
    S.achievements[id] = Date.now();
    UI.toast('★ Achievement: ' + ACHIEVEMENTS[id].name, 'ach');
    AudioSys.sfx('key');
    this.autosave();
  },
  inActiveRoom(e) {
    if (!this.map.rooms || !this.room) return true;
    const x0 = this.room.rx * 320, y0 = this.room.ry * 176;
    return e.x >= x0 && e.x < x0 + 320 && e.y - 4 >= y0 && e.y - 4 < y0 + 176;
  },
  resetBlocks(room) { this.ents.forEach(e => { if (e instanceof Block && e.o.room === room) e.reset(); }); },

  // ------------------------------------------------------------------ collision
  blocked(box, self, opts = {}) {
    const x0 = Math.floor(box.x / TILE), x1 = Math.floor((box.x + box.w - 0.01) / TILE);
    const y0 = Math.floor(box.y / TILE), y1 = Math.floor((box.y + box.h - 0.01) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const d = Tiles.get(this.map.tile(tx, ty));
      if (d.s && !(opts.fly && d.w) && !(d.lantern && this.lanternOn)) return true;
    }
    for (const e of this.ents) if (e !== self && e.solid && !e.dead && U.overlap(box, e.box()) && (!e.o || !e.o.hidden || this.revealed(e))) return true;
    return false;
  },
  tryMove(e, dx, dy, opts) {
    const b = e.box(); b.x += dx; b.y += dy;
    if (!this.blocked(b, e, opts)) { e.x += dx; e.y += dy; return true; }
    const n = Math.floor(Math.abs(dx || dy)), sx = Math.sign(dx), sy = Math.sign(dy);
    for (let i = 0; i < n; i++) { const b2 = e.box(); b2.x += sx; b2.y += sy; if (this.blocked(b2, e, opts)) break; e.x += sx; e.y += sy; }
    return false;
  },
  move(e, dx, dy, opts = {}) {
    const r = { hitX: false, hitY: false };
    if (dx && !this.tryMove(e, dx, 0, opts)) { r.hitX = true; if (opts.nudge && Math.abs(dy) < 0.01) this.nudge(e, 'x', Math.sign(dx), opts); }
    if (dy && !this.tryMove(e, 0, dy, opts)) { r.hitY = true; if (opts.nudge && Math.abs(dx) < 0.01) this.nudge(e, 'y', Math.sign(dy), opts); }
    return r;
  },
  nudge(e, axis, s, opts) {   // slide around corners (Zelda-style)
    for (let off = 1; off <= 6; off++) for (const sg of [-1, 1]) {
      const b = e.box();
      if (axis === 'x') { b.y += off * sg; b.x += s; } else { b.x += off * sg; b.y += s; }
      if (!this.blocked(b, e, opts)) {
        const b2 = e.box(); if (axis === 'x') b2.y += sg; else b2.x += sg;
        if (!this.blocked(b2, e, opts)) { if (axis === 'x') e.y += sg; else e.x += sg; }
        return;
      }
    }
  },
  projBlocked(x, y) {
    if (Tiles.blocksProj(this.map.tile(Math.floor(x / TILE), Math.floor(y / TILE)))) return true;
    for (const e of this.ents) if (e.solid && !e.dead && (e instanceof Gate || e instanceof LockDoor || e instanceof Block) && U.pointIn(x, y, e.box())) return true;
    return false;
  },
  entAhead(p, pred) {
    const v = U.dirVec[p.dir], b = p.box(); b.x += v.x * 4; b.y += v.y * 4;
    return this.ents.find(e => !e.dead && pred(e) && U.overlap(b, e.box()));
  },
  findInteractive(probe) {
    return this.ents.find(e => e.interactive && !e.dead && e !== this.player && U.overlap(probe, e.box()) && (!(e instanceof Chest) || e.visible) && this.revealed(e));
  },
  interact(p) {
    const v = U.dirVec[p.dir];
    const px = p.x + v.x * 12, py = p.y - 4 + v.y * 12;
    let e = this.findInteractive({ x: px - 5, y: py - 5, w: 10, h: 10 });
    if (!e && this.map.tile(Math.floor(px / TILE), Math.floor(py / TILE)) === 'K') e = this.findInteractive({ x: px + v.x * 16 - 5, y: py + v.y * 16 - 5, w: 10, h: 10 });
    if (e && e.interact(p) !== false) return true;
    const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
    const r = this.map.reads && this.map.reads[tx + ',' + ty];
    if (r) { Dialogue.start(THINGS[r] ? THINGS[r]() : [N(r)]); return true; }
    const ch = this.map.tile(tx, ty);
    if (ch === 'x' || ch === 'y') { Dialogue.start(THINGS.cracked()); return true; }
    if (ch === 'r') { Dialogue.start([N(S.items.hammer ? 'A big rock. Your hammer hand twitches.' : 'A big, stubborn rock. Something heavy might break it.')]); return true; }
    return false;
  },
  // ---- Industrial Hammer
  hammerStrike(box, p) {
    AudioSys.sfx('slam'); this.shake(0.12, 2);
    const v = U.dirVec[p.dir];
    for (let i = 0; i < 5; i++) this.dust(p.x + v.x * 14 + U.rnd(-6, 6), p.y + v.y * 12);
    for (const e of this.ents) {
      if (e.dead || e === p) continue;
      if (e.enemy && this.inActiveRoom(e) && U.overlap(box, e.box())) e.hurt(2, p.x, p.y - 6, 'hammer', p.dir);
      else if (e instanceof Peg && U.overlap(box, e.box())) e.pound();
      else if (e.hit && e instanceof TileObj && U.overlap(box, e.box())) e.hit('hammer');
      else if (e instanceof GooBall && U.overlap(box, e.box())) e.pop();
    }
    this.cutBushes(box);
    const x0 = Math.floor(box.x / TILE), x1 = Math.floor((box.x + box.w) / TILE), y0 = Math.floor(box.y / TILE), y1 = Math.floor((box.y + box.h) / TILE);
    let broke = false;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const ch = this.map.tile(tx, ty);
      if (ch === 'x' || ch === 'y' || ch === 'r') { this.breakCrack(tx, ty, ch); broke = true; }
    }
    if (broke) { AudioSys.jingle('secret'); this.shake(0.3, 3); }
  },
  breakCrack(tx, ty, ch) {
    const floor = this.map.type === 'dungeon' ? '_' : '.';
    const stack = [[tx, ty]];
    S.broken = S.broken || {};
    const list = S.broken[this.mapKey] = S.broken[this.mapKey] || [];
    while (stack.length) {
      const [x, y] = stack.pop();
      if (this.map.tile(x, y) !== ch) continue;
      this.map.set(x, y, floor); list.push(x + ',' + y);
      Tiles.rebakeTile(this.map, x, y); Tiles.rebakeTile(this.map, x, y + 1); Tiles.rebakeTile(this.map, x, y - 1);
      for (let i = 0; i < 6; i++) this.particles.push({ x: x * TILE + 8, y: y * TILE + 8, vx: U.rnd(-60, 60), vy: U.rnd(-80, 0), g: 200, life: 0.6, max: 0.6, c: U.pick(['#6a6e78', '#8a4a3a', '#4a5060', '#a0a0a8']), s: 2 });
      if (ch !== 'r') [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => stack.push([x + dx, y + dy]));
    }
    this.mm[this.mapKey] = null;
  },
  cutBushes(box) {
    const x0 = Math.floor(box.x / TILE), x1 = Math.floor((box.x + box.w) / TILE), y0 = Math.floor(box.y / TILE), y1 = Math.floor((box.y + box.h) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (this.map.tile(tx, ty) !== 'b') continue;
      const cx = tx * TILE + 8, cy = ty * TILE + 8;
      if (!U.overlap(box, { x: tx * TILE + 3, y: ty * TILE + 3, w: 10, h: 10 })) continue;
      this.map.set(tx, ty, '.');
      Tiles.rebakeTile(this.map, tx, ty);
      AudioSys.sfx('bush');
      for (let i = 0; i < 8; i++) this.particles.push({ x: cx, y: cy, vx: U.rnd(-50, 50), vy: U.rnd(-70, 10), g: 160, life: U.rnd(0.4, 0.7), max: 0.7, c: U.pick(['#3e8f3a', '#6cc050', '#1f5a26']), s: 2 });
      S.bushesCut = (S.bushesCut || 0) + 1;
      if (this.map.theme === 'desert') { S.flags.tumbleweeds = (S.flags.tumbleweeds || 0) + 1; if (Quests.active('s_dusty') && S.flags.tumbleweeds <= 8) UI.toast('Tumbleweeds: ' + S.flags.tumbleweeds + '/8', 'obj'); }
      if (S.bushesCut >= 50) this.achieve('bushes');
      const loot = this.map.bushLoot && this.map.bushLoot[tx + ',' + ty];
      if (loot && !S.flags['got_' + loot.id]) this.add(new Pickup(cx, cy + 6, loot.item, { id: loot.id, pop: true }));
      else { const r = Math.random(); if (r < 0.12) this.add(new Pickup(cx, cy + 6, 'farkle', { pop: true })); else if (r < 0.2 && S.hp < S.maxHp) this.add(new Pickup(cx, cy + 6, 'heart', { pop: true })); }
    }
  },

  // ------------------------------------------------------------------ items
  give(item, n = 1) {
    if (/^neon[A-Z]$/.test(item)) {
      S.flags['farkum_' + item[4]] = true;
      if (!Quests.has('s_farkum')) Quests.start('s_farkum');
      return;
    }
    switch (item) {
      case 'farkles': S.farkles = Math.min(9999, S.farkles + n); break;
      case 'heartpiece': S.heartPieces++; if (S.heartPieces >= 4) { S.heartPieces -= 4; S.maxHp += 2; S.hp = S.maxHp; this.achieve('hearts'); } break;
      case 'heart_container': S.maxHp += 2; S.hp = S.maxHp; break;
      case 'key': S.keys[this.mapId] = (S.keys[this.mapId] || 0) + n; break;
      case 'goo': S.inv.goo = (S.inv.goo || 0) + n; this.achieve('first_goo'); break;
      case 'fragment': S.inv.fragment = (S.inv.fragment || 0) + n; break;
      case 'tonic': case 'stew': S.inv[item] = (S.inv[item] || 0) + n; if (!S.equipped || (ITEMS[S.equipped].type === 'consumable' && !(S.inv[S.equipped] > 0))) S.equipped = item; break;
      case 'ball': S.qitems.ball = true; Quests.obj('s_ball', 'find'); break;
      case 'shanty': S.qitems.shanty = true; Quests.obj('s_shanty', 'find'); break;
      case 'letter': case 'jacket': case 'book': case 'jar': case 'seam': case 'parts': S.qitems[item] = true; if (item === 'parts') Quests.obj('m8', 'core'); break;
      case 'bosskey': S.keys[this.mapId + '_boss'] = 1; break;
      case 'cog': S.inv.cog = (S.inv.cog || 0) + n; break;
      case 'cap': S.inv.cap = (S.inv.cap || 0) + n; break;
      case 'page': S.inv.page = (S.inv.page || 0) + n; break;
      case 'pepper': S.inv.pepper = (S.inv.pepper || 0) + n; break;
      case 'crest': S.keys[this.mapId + '_boss'] = 1; Quests.obj('m17', 'crest'); break;
      case 'thread': case 'resignation': S.qitems[item] = true; if (item === 'thread') Quests.obj('s_thread', 'find'); break;
      case 'mkey': S.qitems.mkey = true; S.flags.subwayOpen = true; break;
      case 'crystalball': S.qitems.crystalball = true; Quests.obj('s_fortune', 'find'); break;
      case 'lamb': S.qitems.lamb = true; break;
      case 'ring': case 'nightpass': S.qitems[item] = true; if (item === 'nightpass') S.keys[this.mapId + '_boss'] = 1; break;
      default:
        S.items[item] = true;
        if (ITEMS[item] && ITEMS[item].usable) S.equipped = item;
        if (item === 'boomerang') Quests.obj('m2', 'treasure');
        if (item === 'hammer') { Quests.obj('m8', 'hammer'); this.achieve('hammer'); }
        if (item === 'boots') { Quests.obj('m15', 'boots'); this.achieve('boots'); }
        if (item === 'flame') { Quests.obj('m14', 'flame'); this.achieve('flame'); }
        if (item === 'grapple') { Quests.obj('m12', 'grapple'); this.achieve('grapple'); }
        if (item === 'lantern') { Quests.obj('m10', 'lantern'); this.achieve('lantern'); this.lanternOn = true; S.flags.lanternOn = true; }
    }
  },
  itemGetSteps(item, n = 1) {
    const def = item === 'farkles' ? { name: n + ' Farkles', icon: 'farkle', desc: 'Farkles: the official currency of Khummtown. Shiny. Slightly sticky.' } : ITEMS[item];
    const unique = ['crest', 'boots', 'thread', 'sword', 'boomerang', 'jacket', 'shanty', 'ball', 'letter', 'hammer', 'bosskey', 'parts', 'lantern', 'ring', 'grapple', 'lamb', 'flame', 'mkey', 'crystalball'];
    const name = item === 'farkles' ? def.name : (unique.includes(item) ? 'the ' : /^[AEIOU]/.test(def.name) ? 'an ' : 'a ') + def.name;
    const p = this.player;
    let msg = null;
    return [
      { fn: () => { const before = S.maxHp; this.give(item, n); p.state = 'hold'; p.holdItem = def.icon; AudioSys.jingle(item === 'heartpiece' || item === 'heart_container' ? 'heart' : 'item');
        if (item === 'heartpiece') msg = S.maxHp > before ? 'Four pieces! They form a new Heart Container. Your maximum health increased!' : 'You have ' + S.heartPieces + ' of 4 pieces. Collect ' + (4 - S.heartPieces) + ' more to form a new heart.'; } },
      { n: 'You got ' + name + '!' },
      { n: def.desc },
      { fn: () => { if (msg) Dialogue.push([{ n: msg }]); } },
      { fn: () => { p.state = 'normal'; p.holdItem = null; if (item === 'boomerang') UI.toast('Boomerang equipped — press ' + (Input.isTouch() ? 'ITEM' : 'Q') + ' to throw!', 'quest'); if (item === 'boots') UI.toast('Ancient Boots! You\'re faster now, and ' + (Input.isTouch() ? 'ITEM' : 'Q') + ' dashes.', 'quest'); if (item === 'flame') UI.toast('Flame Projector equipped! Burn curtains, light fire torches.', 'quest'); if (item === 'grapple') UI.toast('Grappling Device equipped! Aim at posts to cross gaps.', 'quest'); if (item === 'lantern') UI.toast('Lantern lit! Press ' + (Input.isTouch() ? 'ITEM' : 'Q') + ' to toggle it.', 'quest'); if (item === 'hammer') UI.toast('Hammer equipped — press ' + (Input.isTouch() ? 'ITEM' : 'Q') + ' to swing! Switch items in the menu.', 'quest'); this.autosave(); } },
    ];
  },
  collectPickup(p) {
    const big = () => { const st = this.itemGetSteps(p.item, p.n); if (Dialogue.active) Dialogue.push(st); else Dialogue.start(st); };
    switch (p.item) {
      case 'farkle': S.farkles += 1; AudioSys.sfx('coin'); break;
      case 'farkle5': S.farkles += 5; AudioSys.sfx('coin'); break;
      case 'farkle20': S.farkles += 20; AudioSys.sfx('coin'); break;
      case 'heart': this.heal(2); AudioSys.sfx('heart'); break;
      case 'goo': this.give('goo'); AudioSys.sfx('pickup'); UI.toast('Gulep Goo +1  (' + S.inv.goo + ' total)'); break;
      case 'cog': S.inv.cog = (S.inv.cog || 0) + 1; AudioSys.sfx('pickup'); UI.toast('Cog +1  (' + S.inv.cog + ' total)'); break;
      case 'pepper': this.give('pepper'); AudioSys.sfx('pickup'); UI.toast('Gulep Pepper +1  (' + S.inv.pepper + ')', 'obj'); break;
      case 'cap': S.inv.cap = (S.inv.cap || 0) + 1; AudioSys.sfx('key'); UI.toast('Gulep Cola cap! (' + S.inv.cap + '/4)', 'obj'); break;
      default:
        if (/^neon[A-Z]$/.test(p.item)) { this.give(p.item); AudioSys.jingle('secret'); UI.toast('Neon letter "' + p.item[4] + '" found! (' + 'FARKUM'.split('').filter(l => S.flags['farkum_' + l]).length + '/6)', 'quest'); break; }
        big();
    }
  },
  drop(x, y, kind) {
    const r = Math.random();
    if (kind === 'slime' && Math.random() < 0.4) { this.add(new Pickup(x, y, 'goo', { pop: true })); return; }
    if (kind === 'none') return;
    if (kind === 'gear' && Math.random() < 0.6) { this.add(new Pickup(x, y, 'cog', { pop: true })); return; }
    if (r < 0.3) this.add(new Pickup(x, y, 'farkle', { pop: true }));
    else if (r < 0.48 && S.hp < S.maxHp) this.add(new Pickup(x, y, 'heart', { pop: true }));
    else if (r < 0.54) this.add(new Pickup(x, y, 'farkle5', { pop: true }));
  },

  // ------------------------------------------------------------------ particles
  burst(x, y, c, n = 6) { for (let i = 0; i < n; i++) this.particles.push({ x, y, vx: U.rnd(-60, 60), vy: U.rnd(-60, 60), g: 0, life: U.rnd(0.2, 0.4), max: 0.4, c, s: 2 }); },
  poof(x, y, n = 8) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; this.particles.push({ x, y, vx: Math.cos(a) * U.rnd(20, 50), vy: Math.sin(a) * U.rnd(20, 50) - 10, g: -20, life: U.rnd(0.3, 0.6), max: 0.6, c: U.pick(['#ffffff', '#d8d0e8', '#a8a0c0']), s: 3 }); } },
  dust(x, y) { this.particles.push({ x: x + U.rnd(-3, 3), y: y - 1, vx: U.rnd(-10, 10), vy: U.rnd(-15, -5), g: 0, life: 0.3, max: 0.3, c: '#d8c8a0', s: 2 }); },
  sparkle(x, y, c) { for (let i = 0; i < 10; i++) this.particles.push({ x: x + U.rnd(-8, 8), y: y + U.rnd(-8, 8), vx: 0, vy: -20, g: 0, life: U.rnd(0.3, 0.7), max: 0.7, c, s: 1 }); },

  // ------------------------------------------------------------------ exploration / minimap
  markExplored() {
    if (!this.map || !this.explore) return;
    let changed = false;
    const set = (cx, cy) => { if (cx < 0 || cy < 0 || cx >= this.exploreW || cy >= this.exploreH) return; const i = cy * this.exploreW + cx; if (!this.explore[i]) { this.explore[i] = 1; changed = true; } };
    if (this.map.rooms) {
      const r = this.room;
      for (let cy = Math.floor(r.ry * 11 / 4); cy <= Math.floor((r.ry * 11 + 10) / 4); cy++) for (let cx = r.rx * 5; cx < r.rx * 5 + 5; cx++) set(cx, cy);
    } else {
      const x0 = Math.floor(this.cam.x / 64), x1 = Math.floor((this.cam.x + VW) / 64), y0 = Math.floor(this.cam.y / 64), y1 = Math.floor((this.cam.y + PLAY_H) / 64);
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) set(cx, cy);
    }
    if (changed) { this.mm[this.mapKey] = null; S.explored[this.mapKey] = Array.from(this.explore).join(''); }
  },
  tileColor(ch, theme) {
    const TH = { industrial: { '.': '#8a8578', ',': '#8a8578', '=': '#3a3a42', 'T': '#4a3a2a' }, desert: { '.': '#d8b878', ',': '#c8a868', '=': '#3a3a42', 'T': '#3a8a4a', 'C': '#b0603a' },
      neon: { '.': '#2a2434', ',': '#3a2a4a', '=': '#1e1a26', 'B': '#3a2a5a' }, plains: { '.': '#7ab08a', ',': '#8ab09a', 'T': '#8a5ac0', '#': '#8a809a' } };
    if (theme && TH[theme] && TH[theme][ch]) return TH[theme][ch];
    return ({ '.': '#4a9a3a', ',': '#5aaa40', '=': '#c9a46a', ':': '#b4aea4', 'T': '#1f5a26', 't': '#16401c', 'h': '#1f5a26', 'b': '#2f7a32', 'r': '#8a8a94',
      '~': '#3a7bd5', 'd': '#a87a4a', 'F': '#8b5a2b', 'C': '#8a6a4a', 'c': '#1a1020', 'B': '#c05a40', 'D': '#6a3a1e', 'f': '#7ab4f8', 'g': '#9a4ad0', '*': '#7a5a30',
      '#': this.map && this.map.theme === 'factory' ? '#3a404c' : '#2b263d', '_': this.map && this.map.theme === 'factory' ? '#7a808e' : '#6a6488',
      'H': '#8a4a3a', 'y': '#8a4a3a', 'S': '#6a5a4a', 'e': '#3a5aa0', 'I': '#a8acb8', 'p': '#4a6a5a', 'O': '#1a1a22', '6': '#c8a030', '4': '#c8a030', '8': '#c8a030', '2': '#c8a030',
      '7': '#10201c', '9': '#d8e0d8', 'G': '#3a2650', 'Z': '#7a2aa0', 'V': '#30b0b0', 'R': '#4a4058', 'N': '#a87a4a', '%': '#2a4a8a', '+': '#ff9030', 'x': '#3b3550', '!': '#ffd84a', 'i': '#3b3550', '0': null })[ch] || '#5a5470';
  },
  minimap(otherId) {
    const id = otherId || this.mapKey;
    if (this.mm[id]) return this.mm[id];
    const def = otherId ? this.mapDefs[otherId] : null;
    const map = otherId ? (def ? new GameMap(def) : null) : this.map;
    if (!map) return null;
    const ew = Math.ceil(map.w / 4);
    const ex = otherId ? S.explored[otherId] || '' : null;
    const isExp = (tx, ty) => { const i = Math.floor(ty / 4) * ew + Math.floor(tx / 4); return otherId ? ex[i] === '1' : this.explore[i]; };
    const [c, x] = U.makeCanvas(map.w, map.h);
    for (let ty = 0; ty < map.h; ty++) for (let tx = 0; tx < map.w; tx++) {
      if (!isExp(tx, ty)) continue;
      const col = this.tileColor(map.tile(tx, ty), map.theme);
      if (col) { x.fillStyle = col; x.fillRect(tx, ty, 1, 1); }
    }
    if (map.world === 'gulep') Tiles.recolor(x, 0, 0, map.w, map.h);
    this.mm[id] = c;
    return c;
  },

  // ------------------------------------------------------------------ update
  update(dt) {
    this.time += dt;
    UI.update(dt);
    this.saveFlash = Math.max(0, this.saveFlash - dt);
    if (this.fade) {
      this.fade.t += dt;
      if (this.fade.t >= this.fade.dur) {
        if (this.fade.phase === 'out') { const m = this.fade.mid; this.fade = { t: 0, phase: 'in', dur: 0.25 }; m && m(); }
        else this.fade = null;
      }
    }
    if (this.state === 'play' || this.state === 'menu') S.playtime += dt;
    if (this.autosaveCd > 0) this.autosaveCd -= dt;
    if (this.autosavePending && this.autosaveCd <= 0 && S && this.state === 'play') { this.autosavePending = false; this.autosaveCd = 1; this.saveTo(S.slot, true); this.saveFlash = 1.2; }
    switch (this.state) {
      case 'play': {
        if (UI.cardObj) return;
        // timed delays / queued events
        for (const d of this.delays) { d.t -= dt; if (d.t <= 0) { d.done = true; d.fn(); } }
        this.delays = this.delays.filter(d => !d.done);
        if (!Dialogue.active && !this.fade && this.whenFreeQ.length) this.whenFreeQ.shift()();
        if (Dialogue.active) { Dialogue.update(dt); this.updateWorld(dt, true); return; }
        if (this.scroll) { this.updateScroll(dt); return; }
        if (this.fade) { this.updateWorld(dt, true); return; }
        if (Input.pressed('menu') || Input.pressed('inventory')) { UI.openPause(0); return; }
        if (Input.pressed('map')) { UI.openPause(2); return; }
        this.updateWorld(dt, false);
        break;
      }
      case 'gameover': this.player.update(dt); this.updateParticles(dt); break;
    }
  },
  updateWorld(dt, frozen) {
    // puzzle timers
    for (const k in this.timers) {
      const before = this.timers[k];
      this.timers[k] = Math.max(0, before - dt);
      if (this.timers[k] > 0 && Math.floor(before * 2) !== Math.floor(this.timers[k] * 2)) AudioSys.sfx('tick');
    }
    if (this.shakeT > 0) this.shakeT -= dt;
    const p = this.player;
    if (!frozen) {
      p.update(dt);
      const under = this.map.tile(Math.floor(p.x / TILE), Math.floor((p.y - 2) / TILE));
      if (under === 'a' && !S.items.boots && p.state !== 'dash') {
        this.zapT = (this.zapT || 0) - dt;
        if (this.zapT <= 0) { this.zapT = 0.6; if (p.hurt(1, p.x, p.y - 4)) { this.burst(p.x, p.y - 6, '#a0f0ff', 6); if (!S.flags.zapHint) { S.flags.zapHint = true; UI.toast('Static carpet! Something insulated on your feet would help.', 'obj'); } } }
      } else this.zapT = 0;
      const cv = Tiles.conv(under);
      if (cv && p.state !== 'dead' && p.state !== 'hold') {
        const f = this.map.convFlip && this.map.convFlip(Math.floor(p.x / TILE), Math.floor((p.y - 2) / TILE)) ? -1 : 1;
        this.move(p, cv[0] * f * 80 * dt, cv[1] * f * 80 * dt);
      }
      for (const e of this.ents) {
        if (e === p || e.dead) continue;
        if (this.map.rooms && !this.inActiveRoom(e) && !(e instanceof Boomerang) && !(e instanceof Companion) && !(e instanceof Pickup && e.carried)) continue;
        e.update(dt);
      }
    } else {
      for (const e of this.ents) if (!e.dead && (e instanceof NPC || e instanceof Prop || e instanceof Companion)) e.update(dt);
    }
    this.ents = this.ents.filter(e => !e.dead);
    this.updateParticles(dt);
    if (!frozen && p.state !== 'dead') {
      const last = this.trail[this.trail.length - 1];
      if (!last || U.dist(last.x, last.y, p.x, p.y) > 2) { this.trail.push({ x: p.x, y: p.y }); if (this.trail.length > 60) this.trail.shift(); }
      this.checkWarps();
      if (this.map.rooms) this.checkRoom();
      this.discT -= dt;
      if (this.discT <= 0) { this.discT = 0.25; this.discover(); this.updateMusic(); }
    }
    this.updateCamera();
  },
  updateParticles(dt) {
    for (const q of this.particles) { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    this.particles = this.particles.filter(q => q.life > 0);
  },
  checkWarps() {
    const p = this.player;
    const tx = Math.floor(p.x / TILE), ty = Math.floor((p.y - 2) / TILE);
    for (const w of this.map.warps || []) {
      if (tx >= w.x && tx < w.x + (w.w || 1) && ty >= w.y && ty < w.y + (w.h || 1)) {
        if (w.locked) { p.y += 6; Dialogue.start([N(w.locked)]); return; }
        if (w.card) { p.x -= 10; UI.card('THE INDUSTRIAL DISTRICT', ['Factories. Warehouses. Tunnels. Something humming', 'deep underground.', '', 'Chapter 2 is under construction at', 'Farkum Productions. Check back soon!'], null); return; }
        this.warp(w.to, w.tx * TILE, w.ty * TILE, w.dir);
        return;
      }
    }
  },
  checkRoom() {
    const p = this.player;
    const r = this.map.roomOf(p.x, p.y - 6);
    if (r.rx === this.room.rx && r.ry === this.room.ry) return;
    const dx = r.rx - this.room.rx, dy = r.ry - this.room.ry;
    this.scroll = { fx: this.cam.x, fy: this.cam.y, tx: r.rx * 320, ty: r.ry * 176, t: 0 };
    this.room = r;
    p.x += dx * 24; p.y += dy * 24;
    this.ents.forEach(e => { if (e instanceof GooBall) e.dead = true; });
    if (p.boomerang) p.boomerang.finish();
    if (p.state === 'attack' || p.state === 'charge' || p.state === 'spin' || p.state === 'roll') p.state = 'normal';
    this.trail = [];
    this.ents.forEach(e => { if (e instanceof Companion) { e.x = p.x - dx * 12; e.y = p.y - dy * 12; } });
  },
  updateScroll(dt) {
    const s = this.scroll;
    s.t = Math.min(1, s.t + dt / 0.45);
    const e = s.t < 0.5 ? 2 * s.t * s.t : 1 - Math.pow(-2 * s.t + 2, 2) / 2;
    this.cam.x = U.lerp(s.fx, s.tx, e); this.cam.y = U.lerp(s.fy, s.ty, e);
    if (s.t >= 1) {
      this.scroll = null;
      this.markExplored();
      if (this.map.onRoomEnter) this.map.onRoomEnter(this.room.rx + ',' + this.room.ry);
      this.updateMusic();
    }
  },
  updateCamera() {
    if (this.scroll || !this.map) return;
    if (this.map.rooms) { this.cam.x = this.room.rx * 320; this.cam.y = this.room.ry * 176; return; }
    const mw = this.map.w * TILE, mh = this.map.h * TILE, p = this.player;
    let tx = p.x - VW / 2, ty = p.y - 10 - PLAY_H / 2;
    tx = mw <= VW ? (mw - VW) / 2 : U.clamp(tx, 0, mw - VW);
    ty = mh <= PLAY_H ? (mh - PLAY_H) / 2 : U.clamp(ty, 0, mh - PLAY_H);
    this.cam.x = tx; this.cam.y = ty;
    this.markExplored();
  },
  discover() {
    for (const l of this.map.landmarks || []) {
      const k = this.mapKey + ':' + l.id;
      if (S.discovered[k] || (l.cond && !l.cond())) continue;
      if (U.dist(this.player.x, this.player.y, l.x * TILE, l.y * TILE) < 7 * TILE) {
        S.discovered[k] = true;
        if (l.icon === 'dungeon' || l.id === 'obelisk' || l.id === 'gate') UI.toast('Discovered: ' + l.label, 'obj');
      }
    }
  },

  // ------------------------------------------------------------------ render
  render() {
    const ctx = this.ctx;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
    if (this.state === 'title') { UI.drawTitle(ctx); this.drawFade(ctx); return; }
    if (!this.map) return;
    ctx.save();
    ctx.translate(0, HUD_H);
    ctx.beginPath(); ctx.rect(0, 0, VW, PLAY_H); ctx.clip();
    let cx = Math.round(this.cam.x), cy = Math.round(this.cam.y);
    if (this.shakeT > 0 && this.settings.shake) { cx += Math.round(U.rnd(-this.shakeM, this.shakeM)); cy += Math.round(U.rnd(-this.shakeM, this.shakeM)); }
    ctx.drawImage(this.map.baked, -cx, -cy);
    Tiles.drawAnimated(ctx, this.map, cx, cy, this.time);
    const vis = e => e.x > cx - 64 && e.x < cx + VW + 64 && e.y > cy - 32 && e.y < cy + PLAY_H + 80;
    const show = e => vis(e) && this.revealed(e);
    for (const e of this.ents) if (e.layer === 0 && show(e)) e.draw(ctx, cx, cy);
    const mid = this.ents.filter(e => e.layer === 1 && show(e)).sort((a, b) => a.sortY - b.sortY);
    for (const e of mid) e.draw(ctx, cx, cy);
    for (const e of this.ents) if (e.layer === 2 && show(e)) e.draw(ctx, cx, cy);
    if (this.lanternOn) for (const e of this.ents) if (((e.o && e.o.hidden) || e.hiddenObj) && show(e) && Math.floor(this.time * 3) % 2) { this.ctx.fillStyle = '#c0fff0'; this.ctx.fillRect(Math.round(e.x - cx) + 5, Math.round(e.y - cy) - 16, 1, 1); }
    for (const q of this.particles) {
      ctx.globalAlpha = U.clamp(q.life / q.max * 1.5, 0, 1);
      ctx.fillStyle = q.c; ctx.fillRect(Math.round(q.x - cx), Math.round(q.y - cy), q.s, q.s);
    }
    ctx.globalAlpha = 1;
    if (this.map.dark) this.drawDark(ctx, cx, cy);
    if (this.vision) this.drawVision(ctx);
    if (this.map.world === 'gulep') this.drawGulepAir(ctx);
    // timed-gate countdown
    for (const k in this.timers) if (this.timers[k] > 0) { Font.draw(ctx, Math.ceil(this.timers[k]) + '', VW / 2, 6, '#ffd84a', { align: 'center', scale: 2, shadow: true }); break; }
    ctx.restore();
    UI.drawHUD(ctx);
    if (this.state === 'play' && !Dialogue.active) UI.drawMinimap(ctx);
    UI.drawBossBar(ctx);
    if (this.state !== 'menu') { UI.drawBanner(ctx); UI.drawToasts(ctx); }
    Dialogue.draw(ctx);
    if (this.state === 'menu') UI.drawPause(ctx);
    if (this.state === 'gameover' && this.player.deathT > 1.6) UI.drawGameOver(ctx);
    UI.drawCard(ctx);
    this.drawFade(ctx);
  },
  drawFade(ctx) {
    if (!this.fade) return;
    const a = this.fade.phase === 'out' ? this.fade.t / this.fade.dur : 1 - this.fade.t / this.fade.dur;
    ctx.globalAlpha = U.clamp(a, 0, 1);
    ctx.fillStyle = this.fade.color || '#000'; ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = 1;
  },
  drawGulepAir(ctx) {
    const t = this.time;
    for (let i = 0; i < 26; i++) {
      const x = (U.hash(i, 3) * VW + t * 8 * (1 + i % 3) + Math.sin(t + i) * 6) % VW;
      const y = (U.hash(i, 7) * PLAY_H - t * 10 * (1 + i % 2) + PLAY_H * 50) % PLAY_H;
      ctx.fillStyle = i % 4 ? 'rgba(228,184,255,0.55)' : 'rgba(64,224,208,0.7)';
      ctx.fillRect(x | 0, y | 0, 1, i % 3 ? 1 : 2);
    }
    const g = ctx.createRadialGradient(VW / 2, PLAY_H / 2, PLAY_H * 0.45, VW / 2, PLAY_H / 2, VW * 0.65);
    g.addColorStop(0, 'rgba(40,0,60,0)'); g.addColorStop(1, 'rgba(40,0,60,0.45)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, PLAY_H);
  },
  drawDark(ctx, cx, cy) {
    const d = this.darkX;
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, VW, PLAY_H);
    d.fillStyle = 'rgba(8,2,20,' + this.map.dark + ')'; d.fillRect(0, 0, VW, PLAY_H);
    d.globalCompositeOperation = 'destination-out';
    const light = (x, y, r) => { const g = d.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(x - r, y - r, r * 2, r * 2); };
    light(this.player.x - cx, this.player.y - 8 - cy, this.lanternOn ? 118 : this.map.dark > 0.6 ? 42 : 78);
    for (const e of this.ents) if (e.lit && e instanceof TileObj) light(e.x - cx, e.y - 14 - cy, 56 + Math.sin(this.time * 9 + e.x) * 3);
    for (const a of this.map.anim) if (a.ch === '+') { const x = a.tx * TILE + 8 - cx, y = a.ty * TILE + 8 - cy; if (x > -60 && x < VW + 60 && y > -60 && y < PLAY_H + 60) light(x, y, 52 + Math.sin(this.time * 9 + a.tx) * 3); }
    for (const e of this.ents) if (e instanceof Crystal || (e instanceof Prop && e.kind === 'rift') || e instanceof Boomerang) light(e.x - cx, e.y - 8 - cy, 26);
    ctx.drawImage(this.darkC, 0, 0);
  },
  drawVision(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#b070ff'; ctx.fillRect(0, 0, VW, PLAY_H);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(80,10,90,0.5)'; ctx.fillRect(0, 0, VW, PLAY_H);
    ctx.restore();
    for (let i = 0; i < 40; i++) {
      const x = (U.hash(i, 9) * VW + this.time * 12 * (i % 3 + 1)) % VW, y = (U.hash(i, 5) * PLAY_H - this.time * 20 * (i % 2 + 1) + PLAY_H * 10) % PLAY_H;
      ctx.fillStyle = i % 3 ? '#40e0d0' : '#ffffff'; ctx.fillRect(x | 0, y | 0, 1, 2);
    }
    for (let y = 0; y < PLAY_H; y += 4) { const o = Math.sin(y * 0.1 + this.time * 4) * 2; ctx.fillStyle = 'rgba(255,200,255,0.05)'; ctx.fillRect(o, y, VW, 1); }
  },
  onDialogueEnd() {},
};
