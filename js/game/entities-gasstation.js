'use strict';
/* =========================================================================
   CHAPTER 3 — THE GAS STATION & THE SUNKEN GAS STATION
   Gulep Lantern interactions, phantoms, the Night Clerk and The Siphon.
   ========================================================================= */
const PHANTOM_LOOK = { id: 'phantom', skin: '#b8f0e8', hair: '#80d0c8', hat: 'cap', hatColor: '#3a8a8a', shirt: '#5ab0a8', shirt2: '#e0fff8', pants: '#3a7a78', eye: '#ff60c0' };
const CLERK_LOOK = { id: 'clerk', skin: '#c8f8f0', hair: '#204040', hairStyle: 'short', glasses: '#ff60c0', shirt: '#2a8a8a', shirt2: '#ff60c0', pants: '#1a4a48', eye: '#ff60c0' };

function lanternNear(x, y, r = 84) { return Game.lanternOn && U.dist(x, y, Game.player.x, Game.player.y) < r; }

// ---------------------------------------------------------------- objects
class Brazier extends TileObj {
  constructor(o) { super(o); this.solid = true; this.hb = { x: -6, y: -10, w: 12, h: 10 }; this.t = Math.random() * 3; this.lit = !!(o.id && S.flags[o.id]); }
  update(dt) {
    this.t += dt;
    if (!this.lit && !this.o.fire && Game.lanternOn && U.dist(this.x, this.y, Game.player.x, Game.player.y) < 26) this.light();
  }
  light() {
    this.lit = true; if (this.o.id && !this.o.temp) S.flags[this.o.id] = true;
    AudioSys.sfx('heart'); Game.burst(this.x, this.y - 14, '#ffd060', 8);
    if (this.o.group && !S.flags[this.o.group]) {
      const all = Game.ents.filter(e => e instanceof Brazier && e.o.group === this.o.group);
      if (all.every(b => b.lit)) { S.flags[this.o.group] = true; Game.delay(0.4, () => AudioSys.jingle('puzzle')); }
    }
    if (this.onLit) this.onLit();
  }
  douse() { if (!this.lit) return; this.lit = false; Game.poof(this.x, this.y - 14, 5); }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - cx), py = Math.round(this.y - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 6, py - 12, 12, 12);
    ctx.fillStyle = '#5a5e68'; ctx.fillRect(px - 5, py - 11, 10, 4); ctx.fillStyle = '#3a3e48'; ctx.fillRect(px - 2, py - 7, 4, 7); ctx.fillRect(px - 4, py - 2, 8, 2);
    if (this.lit) {
      const f = Math.sin(this.t * 18) > 0 ? 1 : 0;
      ctx.fillStyle = this.o.fire ? '#ff7020' : '#40e0d0'; ctx.fillRect(px - 4, py - 18 - f, 8, 7 + f);
      ctx.fillStyle = this.o.fire ? '#ffd040' : '#c0fff0'; ctx.fillRect(px - 2, py - 16 - f, 4, 5 + f);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(px - 1, py - 13, 2, 2);
    }
  }
}
class Pump extends TileObj {
  constructor(o) { super(o); this.solid = true; this.interactive = true; this.hb = { x: -6, y: -12, w: 12, h: 12 }; this.t = Math.random() * 4; this.glow = 0; }
  update(dt) { this.t += dt; this.glow = Math.max(0, this.glow - dt); }
  interact() {
    const n = this.o.n, info = {
      1: 'Pump 1. A plain old pump. A label says "THE FIRST PUMP. ALWAYS FIRST. FIRST IN LINE."',
      2: 'Pump 2. It buzzes and hums louder than all the others, like it\'s singing to itself.',
      3: 'Pump 3. A faded sign is taped to it: "OUT OF ORDER." It has said that for twenty years.',
      4: 'Pump 4. The one from the poster. The nozzle is warm, as if someone just used it.',
    }[n];
    if (S.flags.basementOpen) { Dialogue.start([N(info), N('The pumps are quiet now. Below, the basement stairs wait.')]); return true; }
    Dialogue.start([N(info), { ask: 'Lift the nozzle?', opts: [['Lift it', [{ fn: () => this.play() }]], ['Leave it', []]] }]);
    return true;
  }
  play() {
    const SEQ = '4132';
    const cur = (S.flags.pumpSeq || '') + this.o.n;
    this.glow = 1.2;
    AudioSys.sfx('text');
    const notes = { 1: 'C5', 2: 'E5', 3: 'G5', 4: 'A5' };
    AudioSys.sfx('pickup');
    if (!SEQ.startsWith(cur)) {
      S.flags.pumpSeq = '';
      Dialogue.push([N('The pump lets out a sour BRAAP. The other pumps go silent. The tune has to start over.')]);
      AudioSys.sfx('error');
      return;
    }
    S.flags.pumpSeq = cur;
    if (cur === SEQ) {
      S.flags.basementOpen = true; S.flags.pumpSeq = '';
      Dialogue.push([N('The fourth note rings out... and all four pumps join in. The Gas Station Incantation, whole at last.'),
        { fn: () => { AudioSys.jingle('secret'); Game.shake(0.6, 3); Game.openBasement(); } },
        N('With a grinding of old concrete, the forecourt splits open. Stairs lead down into the dark.'),
        { fn: () => Quests.obj('m10', 'perform') }]);
    } else Dialogue.push([N('The pump hums a long, clear note (' + notes[this.o.n] + '). It hangs in the air, waiting for the next.')]);
  }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 16 - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px + 2, py - 8, 12, 24);
    const c = ['#c03030', '#3060c0', '#30a050', '#e0a020'][this.o.n - 1];
    ctx.fillStyle = c; ctx.fillRect(px + 3, py - 7, 10, 22); ctx.fillStyle = U.shade(c, 1.35); ctx.fillRect(px + 3, py - 7, 10, 2);
    ctx.fillStyle = this.glow > 0 || (S.flags.basementOpen && Math.floor(this.t * 3) % 2) ? '#c0fff0' : '#1a2a2a'; ctx.fillRect(px + 5, py - 4, 6, 4);
    Font.draw(ctx, String(this.o.n), px + 8, py + 2, '#ffffff', { align: 'center' });
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(px + 12, py + 1, 3, 2); ctx.fillRect(px + 14, py + 3, 1, 6);
    if (this.o.n === 3) { ctx.fillStyle = '#f0f0e0'; ctx.fillRect(px + 4, py + 9, 8, 4); ctx.fillStyle = '#c03030'; ctx.fillRect(px + 5, py + 10, 6, 1); }
    if (this.o.n === 2 && Math.floor(this.t * 8) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(px + 15, py - 6, 1, 1); ctx.fillRect(px, py - 3, 1, 1); }
  }
}
// a bridge that slides into place when its condition is met
class XBridge extends TileObj {
  constructor(o) { super(o); this.layer = 0; this.done = false; this.check(true); }
  check(silent) {
    if (this.done || !this.o.when()) return;
    this.done = true;
    this.o.tiles.forEach(([x, y]) => { Game.map.set(x, y, 'N'); if (!silent) Tiles.rebakeTile(Game.map, x, y); });
    if (!silent) { AudioSys.sfx('door'); Game.shake(0.2, 2); }
  }
  update() { this.check(false); }
  draw() {}
}
// a car only the lantern can show (Customer Carl's)
class GhostCar extends TileObj {
  constructor(o) { super(o); this.interactive = true; this.hb = { x: -8, y: -14, w: 32, h: 14 }; this.t = 0; }
  update(dt) { this.t += dt; }
  interact() { Dialogue.start(THINGS.ghostcar()); return true; }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 18 - cy);
    ctx.globalAlpha = 0.55 + Math.sin(this.t * 3) * 0.1;
    ctx.fillStyle = '#80f0e0'; ctx.fillRect(px + 1, py + 6, 30, 9); ctx.fillRect(px + 7, py + 1, 16, 6);
    ctx.fillStyle = '#e0fff8'; ctx.fillRect(px + 9, py + 2, 5, 4); ctx.fillRect(px + 16, py + 2, 5, 4);
    ctx.fillStyle = '#2a6a68'; ctx.fillRect(px + 4, py + 13, 6, 4); ctx.fillRect(px + 22, py + 13, 6, 4);
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- enemies
class Phantom extends Enemy {
  constructor(x, y) { super(x, y, { hp: 2, dmg: 1, hb: { x: -5, y: -12, w: 10, h: 12 } }); this.fly = true; this.dir = 'down'; this.boomKills = false; }
  get visible() { return lanternNear(this.x, this.y); }
  hurt(dmg, sx, sy, kind) { if (!this.visible) return false; return super.hurt(dmg, sx, sy, kind); }
  boomHit(b) { if (this.visible) super.boomHit(b); }
  update(dt) {
    this.base(dt);
    if (this.kb.t > 0 || this.stunT > 0) return;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    if (d < 140) {
      const a = Math.atan2(p.y - this.y, p.x - this.x) + Math.sin(this.t * 2) * 0.5;
      const sp = this.visible ? 22 : 36;   // light makes them sluggish
      Game.move(this, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt, { fly: true });
      this.dir = U.vecDir(Math.cos(a), Math.sin(a));
    }
  }
  draw(ctx, cx, cy) {
    if (!this.visible) {
      if (Math.sin(this.t * 3) > 0.96) { ctx.fillStyle = 'rgba(160,255,240,0.4)'; ctx.fillRect(Math.round(this.x - cx), Math.round(this.y - 10 - cy), 2, 2); }
      return;
    }
    ctx.globalAlpha = 0.65 + Math.sin(this.t * 5) * 0.15;
    let spr = Sprites.humanoid(PHANTOM_LOOK, this.dir, Math.floor(this.t * 4) % 3, 'stand');
    if (this.flash > 0) spr = Sprites.tint(spr, '#ffffff');
    ctx.drawImage(spr, Math.round(this.x - 8 - cx), Math.round(this.y - 21 - cy + Math.sin(this.t * 3) * 2));
    ctx.globalAlpha = 1;
  }
}
class Decoy extends Enemy {
  constructor(x, y) { super(x, y, { hp: 1, dmg: 0, hb: { x: -5, y: -14, w: 10, h: 14 } }); this.life = 6; this.dir = 'down'; this.drops = 'none'; }
  die() { this.dead = true; Game.poof(this.x, this.y - 8, 6); AudioSys.sfx('splash'); }
  update(dt) { this.base(dt); this.life -= dt; if (this.life <= 0) this.die(); this.dir = U.vecDir(Game.player.x - this.x, Game.player.y - this.y); }
  draw(ctx, cx, cy) {
    ctx.globalAlpha = 0.45 + Math.sin(this.t * 7) * 0.15;
    ctx.drawImage(Sprites.humanoid(CLERK_LOOK, this.dir, 0, 'stand'), Math.round(this.x - 8 - cx), Math.round(this.y - 21 - cy));
    ctx.globalAlpha = 1;
  }
}
// MINIBOSS — The Night Clerk: only the lantern shows which clerk is real
class NightClerk extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 6, dmg: 1, hb: { x: -6, y: -14, w: 12, h: 14 } });
    this.boss = true; this.bossName = 'The Night Clerk'; this.fly = true; this.state = 'appear'; this.st = 1; this.dir = 'down';
  }
  get phase2() { return this.hp <= 3; }
  get visible() { return lanternNear(this.x, this.y, 110) && this.state !== 'gone'; }
  canHurt() { return this.visible && this.state !== 'dying'; }
  hurt(dmg, sx, sy, kind) {
    if (!this.visible || this.state === 'dying') return false;
    const r = super.hurt(dmg, sx, sy, kind);
    if (r && this.state !== 'dying') { this.state = 'vanish'; this.st = 0.3; Game.ents.forEach(e => { if (e instanceof Decoy) e.die(); }); }
    return r;
  }
  boomHit() { if (this.visible) { this.stunT = 1; AudioSys.sfx('switch'); } }
  die() { this.state = 'dying'; this.st = 1.6; this.inv = 99; AudioSys.sfx('roar'); }
  roomPoint() { const r = Game.room; return { x: r.rx * 320 + U.rnd(48, 272), y: r.ry * 176 + U.rnd(40, 150) }; }
  update(dt) {
    this.base(dt);
    this.kb.t = 0;
    this.st -= dt;
    const p = Game.player;
    this.dir = U.vecDir(p.x - this.x, p.y - this.y);
    switch (this.state) {
      case 'appear': if (this.st <= 0) { this.state = 'attack'; this.st = 0.6; } break;
      case 'attack':
        if (this.st <= 0) {
          const a = Math.atan2(p.y - this.y, p.x - this.x), n = this.phase2 ? 5 : 3;
          for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.3; Game.add(new GooBall(this.x, this.y - 10, Math.cos(a + o) * 100, Math.sin(a + o) * 100, 'receipt')); }
          AudioSys.sfx('spit');
          this.state = 'idle'; this.st = this.phase2 ? 1.1 : 1.6;
        }
        break;
      case 'idle': if (this.st <= 0) { this.state = 'vanish'; this.st = 0.3; } break;
      case 'vanish':
        if (this.st <= 0) {
          this.state = 'gone'; this.st = 0.5;
          const q = this.roomPoint(); this.x = q.x; this.y = q.y;
          const n = this.phase2 ? 3 : 2;
          for (let i = 0; i < n; i++) { const d = this.roomPoint(); Game.add(new Decoy(d.x, d.y)); }
          AudioSys.sfx('shift');
        }
        break;
      case 'gone': if (this.st <= 0) { this.state = 'appear'; this.st = 0.8; } break;
      case 'dying':
        if (Math.random() < 0.4) Game.burst(this.x + U.rnd(-8, 8), this.y - 10 + U.rnd(-8, 8), U.pick(['#ffffff', '#80f0e0', '#ff60c0']), 3);
        if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 10, 14); Game.bossDefeated('sunken_mini', this); }
        break;
    }
  }
  draw(ctx, cx, cy) {
    if (!this.visible) return;
    ctx.globalAlpha = this.state === 'appear' ? 0.5 : 0.85;
    let spr = Sprites.humanoid(CLERK_LOOK, this.dir, 0, this.state === 'attack' ? 'attack' : 'stand');
    if (this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2)) spr = Sprites.tint(spr, '#ffffff');
    ctx.drawImage(spr, Math.round(this.x - 8 - cx), Math.round(this.y - 21 - cy));
    ctx.globalAlpha = 1;
    // the real clerk casts a lantern-lit shadow; decoys don't
    ctx.fillStyle = 'rgba(255,96,192,0.45)'; ctx.fillRect(Math.round(this.x - 6 - cx), Math.round(this.y - 1 - cy), 12, 2);
  }
}
// BOSS — The Siphon: hides in the fuel pool; light all four braziers to drive it out
class Tentacle extends Enemy {
  constructor(x, y, boss) { super(x, y, { hp: 99, dmg: 1, hb: { x: -6, y: -20, w: 12, h: 20 } }); this.boss_ = boss; this.st = 0.9; this.state = 'warn'; this.drops = 'none'; }
  canHurt() { return this.state === 'up'; }
  hurt() { if (this.state !== 'up') return false; this.state = 'down'; this.st = 0.25; AudioSys.sfx('hit'); Game.burst(this.x, this.y - 10, '#3a8a8a', 6); return true; }
  boomHit() { this.hurt(); }
  update(dt) {
    this.base(dt); this.kb.t = 0; this.stunT = 0;
    this.st -= dt;
    if (this.state === 'warn' && this.st <= 0) { this.state = 'up'; this.st = 1.1; AudioSys.sfx('splash'); Game.shake(0.1, 1); }
    else if (this.state === 'up' && this.st <= 0) { this.state = 'down'; this.st = 0.25; }
    else if (this.state === 'down' && this.st <= 0) this.dead = true;
  }
  draw(ctx, cx, cy) {
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    if (this.state === 'warn') {
      ctx.strokeStyle = Math.floor(this.t * 12) % 2 ? 'rgba(120,255,230,0.8)' : 'rgba(255,96,192,0.8)';
      ctx.beginPath(); ctx.ellipse(x, y - 2, 8, 4, 0, 0, 6.29); ctx.stroke();
      return;
    }
    const h = this.state === 'up' ? 22 : 10;
    for (let i = 0; i < h; i += 2) {
      const w = 6 - i / 6, o = Math.sin(this.t * 8 + i * 0.4) * 2;
      ctx.fillStyle = '#140a1c'; ctx.fillRect(x - w / 2 - 1 + o, y - i - 2, w + 2, 3);
      ctx.fillStyle = i % 4 ? '#2a8a8a' : '#3aaaa0'; ctx.fillRect(x - w / 2 + o, y - i - 2, w, 2);
    }
    ctx.fillStyle = '#c0c4d0'; ctx.fillRect(x - 3 + Math.sin(this.t * 8 + h * 0.4) * 2, y - h - 5, 6, 4);   // pump-nozzle tip
  }
}
class Siphon extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 6, dmg: 0, hb: { x: -14, y: -16, w: 28, h: 16 } });
    this.boss = true; this.bossName = 'The Siphon'; this.state = 'intro'; this.st = 1.5; this.exposed = 0; this.tentT = 2; this.puffT = 5;
  }
  get phase2() { return this.hp <= 2; }
  braziers() { return Game.ents.filter(e => e instanceof Brazier && e.o.temp); }
  canHurt() { return false; }
  hurt(dmg, sx, sy) {
    if (this.state === 'dying' || this.exposed <= 0) return false;
    const r = super.hurt(2, sx, sy);
    if (r && this.state !== 'dying') { this.exposed = 0; this.submerge(); }
    return r;
  }
  boomHit() { if (this.exposed > 0) { this.stunT = 0; AudioSys.sfx('switch'); } }
  submerge() { AudioSys.sfx('roar'); Game.shake(0.4, 3); this.braziers().forEach(b => b.douse()); this.state = 'fight'; this.puffT = 4; }
  onLit() { if (this.state === 'fight' && this.braziers().every(b => b.lit)) { this.exposed = this.phase2 ? 3.5 : 4.5; this.state = 'exposed'; AudioSys.sfx('roar'); AudioSys.jingle('puzzle'); Game.shake(0.3, 2); } }
  die() { this.state = 'dying'; this.st = 2.6; this.exposed = 0; this.inv = 99; AudioSys.sfx('roar'); AudioSys.playMusic('secret'); Game.ents.forEach(e => { if (e instanceof Tentacle) e.dead = true; }); }
  update(dt) {
    this.base(dt);
    this.kb.t = 0; this.stunT = 0;
    if (!this.hooked) { this.hooked = true; this.braziers().forEach(b => { b.onLit = () => this.onLit(); }); }
    this.st -= dt;
    if (this.state === 'intro') { if (this.st <= 0) { this.state = 'fight'; AudioSys.sfx('roar'); } return; }
    if (this.state === 'dying') {
      if (Math.random() < 0.5) Game.burst(this.x + U.rnd(-30, 30), this.y - 20 + U.rnd(-14, 14), U.pick(['#ffffff', '#3aaaa0', '#ff60c0']), 4);
      if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 16, 26); Game.bossDefeated('sunken_boss', this); }
      return;
    }
    if (this.state === 'exposed') {
      this.exposed -= dt;
      if (this.exposed <= 0) this.submerge();
      return;
    }
    // tentacles erupt where Yves stands (telegraphed)
    this.tentT -= dt;
    if (this.tentT <= 0) {
      this.tentT = this.phase2 ? 1.6 : 2.4;
      const p = Game.player;
      Game.add(new Tentacle(p.x, p.y, this));
      if (this.phase2) { const a = Math.random() * 6.28; Game.add(new Tentacle(U.clamp(p.x + Math.cos(a) * 40, this.x - 140, this.x + 140), U.clamp(p.y + Math.sin(a) * 30, 30, 150), this)); }
    }
    // in phase 2 it blows out a lit brazier every few seconds
    if (this.phase2) {
      this.puffT -= dt;
      if (this.puffT <= 0) { this.puffT = 4.5; const lit = this.braziers().filter(b => b.lit); if (lit.length) { U.pick(lit).douse(); AudioSys.sfx('roll'); UI.toast('The Siphon exhales... a flame gutters out!', 'obj'); } }
    }
  }
  get sortY() { return this.y - 40; }
  draw(ctx, cx, cy) {
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy), t = this.t;
    if (this.state === 'exposed' || this.state === 'dying') {
      // head rises from the pool
      const flash = this.flash > 0 || (this.state === 'dying' && Math.floor(t * 20) % 2);
      ctx.fillStyle = '#140a1c'; ctx.beginPath(); ctx.ellipse(x, y - 18, 30, 22, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : '#2a7a78'; ctx.beginPath(); ctx.ellipse(x, y - 18, 28, 20, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : '#3aaaa0'; ctx.beginPath(); ctx.ellipse(x - 6, y - 26, 12, 7, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#f0f0e0'; ctx.beginPath(); ctx.ellipse(x, y - 14, 9, 7, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ff60c0'; ctx.beginPath(); ctx.ellipse(x, y - 14, 4, 6, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y - 18, 2, 2);
      for (let i = 0; i < 4; i++) { const a = -Math.PI + i * Math.PI / 3 + 0.5; ctx.fillStyle = '#c0c4d0'; ctx.fillRect(x + Math.round(Math.cos(a) * 30) - 2, y - 18 + Math.round(Math.sin(a) * 22) - 2, 5, 4); }
    } else {
      // eyes glinting under the surface, only seen by lantern
      if (Game.lanternOn) { ctx.fillStyle = 'rgba(255,96,192,' + (0.4 + Math.sin(t * 2) * 0.3) + ')'; ctx.fillRect(x - 10, y - 14, 4, 2); ctx.fillRect(x + 6, y - 14, 4, 2); }
      ctx.strokeStyle = 'rgba(120,255,230,0.25)'; ctx.beginPath(); ctx.ellipse(x, y - 12, 10 + (t * 20) % 30, 5 + (t * 10) % 15, 0, 0, 6.29); ctx.stroke();
    }
  }
}

class Canopy extends TileObj {
  constructor(o) { super(o); this.layer = 2; }
  draw(ctx, cx, cy) {
    const px = Math.round(this.tx * TILE - cx), py = Math.round(this.ty * TILE - cy);
    ctx.fillStyle = 'rgba(10,0,20,0.25)'; ctx.fillRect(px, py + 32, 144, 6);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 1, py + 3, 146, 20);
    ctx.fillStyle = '#e8e0c8'; ctx.fillRect(px, py + 4, 144, 18);
    ctx.fillStyle = '#c03a30'; ctx.fillRect(px, py + 14, 144, 6); ctx.fillStyle = '#ffe060'; ctx.fillRect(px, py + 13, 144, 1);
    Font.draw(ctx, 'GAS & GO  ·  PUMPS 1-4', px + 72, py + 6, '#c03a30', { align: 'center' });
    ctx.fillStyle = '#8a8a94'; ctx.fillRect(px + 4, py + 22, 3, 10); ctx.fillRect(px + 137, py + 22, 3, 10);
  }
}
class Truck extends TileObj {
  constructor(o) { super(o); this.solid = true; this.interactive = true; this.hb = { x: -8, y: -24, w: 48, h: 26 }; }
  interact() { Dialogue.start(THINGS.truck()); return true; }
  get sortY() { return this.y + 10; }
  draw(ctx, cx, cy) {
    const px = Math.round(this.tx * TILE - cx), py = Math.round(this.ty * TILE - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 1, py - 9, 50, 36);
    ctx.fillStyle = '#d8d8e0'; ctx.fillRect(px, py - 8, 34, 26); ctx.fillStyle = '#b0b0ba'; ctx.fillRect(px, py + 14, 34, 4);
    ctx.fillStyle = '#8a3ab0'; ctx.fillRect(px + 2, py - 4, 30, 9); Font.draw(ctx, 'P.B.', px + 17, py - 3, '#40e0d0', { align: 'center' });
    Font.draw(ctx, 'LOGISTICS', px + 17, py + 7, '#5a5a64', { align: 'center' });
    ctx.fillStyle = '#c03a30'; ctx.fillRect(px + 34, py, 14, 18); ctx.fillStyle = '#9ad8ff'; ctx.fillRect(px + 37, py + 2, 9, 6);
    ctx.fillStyle = '#2a2a30'; [4, 22, 38].forEach(x => ctx.fillRect(px + x, py + 16, 8, 8));
  }
}
Object.assign(ENEMY_TYPES, { phantom: Phantom, nightclerk: NightClerk, siphon: Siphon });
Object.assign(OBJECT_TYPES, { canopy: Canopy, truck: Truck, brazier: Brazier, pump: Pump, xbridge: XBridge, ghostcar: GhostCar });
