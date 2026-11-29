'use strict';
/* =========================================================================
   CHAPTER 6 — THE POLYESTER FORTRESS
   Ancient Boots dash, Mecha-Steve, vanity mirrors and Polyester Badman.
   ========================================================================= */

// ---------------------------------------------------------------- MINIBOSS: Mecha-Steve
class MechaSteve extends ForemanKlank {
  constructor(x, y) { super(x, y); this.hp = this.maxHp = 7; this.bossName = 'Mecha-Steve'; }
  get phase2() { return this.hp <= 3; }
  update(dt) {
    if (this.state === 'dying' && this.st - dt <= 0) { this.dead = true; Game.poof(this.x, this.y - 14, 18); Game.bossDefeated('fortress_mini', this); return; }
    super.update(dt);
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 26);
    if (this.state === 'raise' && Math.floor(this.t * 12) % 2) {
      ctx.strokeStyle = 'rgba(64,224,208,0.85)'; ctx.beginPath(); ctx.ellipse(Math.round(this.target.x - cx), Math.round(this.target.y - cy), 34, 22, 0, 0, 6.29); ctx.stroke();
    }
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    const flash = this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2);
    // mech legs & body
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 17, y - 26, 34, 26);
    ctx.fillStyle = flash ? '#ffffff' : '#b0b0c8'; ctx.fillRect(x - 16, y - 25, 32, 24);
    ctx.fillStyle = '#8a3ab0'; ctx.fillRect(x - 16, y - 12, 32, 3); ctx.fillStyle = '#40e0d0'; ctx.fillRect(x - 16, y - 25, 32, 2);
    ctx.fillStyle = '#5a5a6a'; ctx.fillRect(x - 14, y - 2, 9, 4); ctx.fillRect(x + 5, y - 2, 9, 4);
    // cockpit with Steve inside (2x sprite, cropped)
    ctx.fillStyle = '#9ad8ff'; ctx.fillRect(x - 10, y - 42, 20, 17);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 10, y - 42, 20, 17); ctx.clip();
    ctx.drawImage(Sprites.humanoid(LOOKS.steve, 'down', 0, this.state === 'stuck' ? 'hurt' : 'stand'), x - 8, y - 44, 16, 20);
    ctx.restore();
    ctx.strokeStyle = '#140a1c'; ctx.strokeRect(x - 10.5, y - 42.5, 21, 18);
    // arm
    const arm = this.state === 'raise' ? [-46, -30] : this.state === 'slam' || this.state === 'stuck' ? [-6, 4] : [-22, -6];
    const side = Game.player.x < this.x ? -1 : 1;
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x + side * 18 - 4, y + arm[0], 9, arm[1] - arm[0] + 8);
    ctx.fillStyle = '#c8c8e0'; ctx.fillRect(x + side * 18 - 3, y + arm[0] + 1, 7, arm[1] - arm[0] + 6);
    ctx.fillStyle = '#ffd040'; ctx.fillRect(x + side * 18 - 5, y + arm[1], 11, 7);
  }
}

// ---------------------------------------------------------------- lint (small chasers)
class Lint extends Slime {
  constructor(x, y) { super(x, y, true); this.hp = this.maxHp = 1; this.drops = 'common'; }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 8);
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy - this.z);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 5, y - 10, 10, 10);
    ctx.fillStyle = this.flash > 0 ? '#ffffff' : '#c8b8e0'; ctx.fillRect(x - 4, y - 9, 8, 8);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#e8e0f8'; ctx.fillRect(x - 6 + ((i * 3 + Math.floor(this.t * 9)) % 12), y - 11 + (i * 2) % 10, 1, 1); }
    ctx.fillStyle = '#1a0a2a'; ctx.fillRect(x - 2, y - 6, 1, 2); ctx.fillRect(x + 1, y - 6, 1, 2);
  }
}

// ---------------------------------------------------------------- vanity mirrors (boss room)
class Mirror extends TileObj {
  constructor(o) { super(o); this.solid = true; this.hb = { x: -7, y: -14, w: 14, h: 13 }; this.glint = 0; this.cracked = false; this.t = Math.random() * 4; }
  hit() {
    if (this.cracked) { AudioSys.sfx('clank'); return; }
    const b = Game.ents.find(e => e instanceof Badman && !e.dead);
    this.glint = 1.2; AudioSys.sfx('key');
    if (b) b.admire(this);
  }
  update(dt) { this.t += dt; this.glint = Math.max(0, this.glint - dt); }
  draw(ctx, cx, cy) {
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 8, y - 30, 16, 30);
    ctx.fillStyle = '#e0b040'; ctx.fillRect(x - 7, y - 29, 14, 28);
    ctx.fillStyle = this.cracked ? '#6a7a8a' : this.glint > 0 ? '#ffffff' : '#b8e0f0'; ctx.fillRect(x - 5, y - 27, 10, 22);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 4, y - 26, 2, 8);
    if (this.cracked) { ctx.fillStyle = '#2a2a34'; ctx.fillRect(x - 3, y - 22, 1, 6); ctx.fillRect(x - 2, y - 17, 4, 1); ctx.fillRect(x + 2, y - 16, 1, 7); }
  }
}

// ---------------------------------------------------------------- BOSS: Polyester Badman
class StaticDisc extends GooBall {
  constructor(x, y, vx, vy) { super(x, y, vx, vy, 'bolt'); this.bounces = 2; this.life = 5; }
  update(dt) {
    this.t += dt; this.life -= dt;
    const nx = this.x + this.vx * dt, ny = this.y + this.vy * dt;
    if (Game.projBlocked(nx, this.y)) { this.vx *= -1; this.bounces--; } else this.x = nx;
    if (Game.projBlocked(this.x, ny)) { this.vy *= -1; this.bounces--; } else this.y = ny;
    if (this.bounces < 0 || this.life <= 0) { this.pop(); return; }
    if (U.overlap(this.box(), Game.player.bodyBox())) { if (Game.player.hurt(1, this.x, this.y)) this.pop(); }
  }
}
class Badman extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 8, dmg: 1, hb: { x: -7, y: -18, w: 14, h: 18 } });
    this.boss = true; this.bossName = 'Polyester Badman'; this.fly = true; this.state = 'intro'; this.st = 2; this.atkT = 2; this.clingT = 6; this.v = { x: 1, y: 0.4 }; this.dir = 'down'; this.mirrorUses = 0;
  }
  get phase2() { return this.hp <= 4; }
  canHurt() { return this.state !== 'admire' && this.state !== 'dying' && this.state !== 'intro'; }
  admire(m) {
    if (this.state === 'dying' || this.state === 'admire' || this.state === 'intro') return;
    this.state = 'admire'; this.st = this.phase2 ? 2.4 : 3.2; this.mirror = m;
    this.dir = U.vecDir(m.x - this.x, m.y - this.y);
    UI.toast(U.pick(['"Oh my. Look at that SHEEN."', '"Who IS that handsome devil?"', '"Not a single wrinkle. Magnificent."']), 'obj');
    if (this.phase2) { m.cracked = true; AudioSys.sfx('clank'); }
  }
  hurt(dmg, sx, sy, kind) {
    if (this.state === 'dying' || this.state === 'intro') return false;
    if (this.state !== 'admire') {
      if (this.inv > 0) return false;
      this.inv = 0.3; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 12, '#40e0d0', 5); Game.player.knock(this.x, this.y - 10, 140);
      if (!S.flags.badmanHint) { S.flags.badmanHint = true; UI.toast('Static repels every blow. If only something could distract him...', 'obj'); }
      return false;
    }
    const r = super.hurt(kind === 'fire' ? 2 : dmg >= 2 ? 2 : 1, sx, sy);
    if (r && this.state !== 'dying') { this.kb.t = 0; if (this.hp % 2 === 0) { this.state = 'float'; this.st = 1; AudioSys.sfx('roar'); } }
    return r;
  }
  boomHit() { if (this.state === 'admire') return; AudioSys.sfx('clank'); }
  die() { this.state = 'dying'; this.st = 2.8; this.inv = 99; AudioSys.sfx('roar'); AudioSys.playMusic('secret'); Game.ents.forEach(e => { if (e instanceof StaticDisc || e instanceof Lint) { e.dead = true; Game.poof(e.x, e.y - 6); } }); }
  update(dt) {
    this.base(dt); this.kb.t = 0; this.stunT = 0;
    this.st -= dt;
    const p = Game.player, r = Game.room;
    if (this.state === 'intro') { if (this.st <= 0) { this.state = 'float'; AudioSys.sfx('roar'); } return; }
    if (this.state === 'dying') {
      if (Math.random() < 0.5) Game.burst(this.x + U.rnd(-10, 10), this.y - 12 + U.rnd(-10, 6), U.pick(['#ffffff', '#40e0d0', '#8a3ab0']), 3);
      if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 12, 20); Game.bossDefeated('badman', this); }
      return;
    }
    if (this.state === 'admire') { if (this.st <= 0) { this.state = 'float'; this.st = 0.5; } return; }
    // glide around the penthouse
    const x0 = r.rx * 320 + 40, x1 = r.rx * 320 + 280, y0 = r.ry * 176 + 40, y1 = r.ry * 176 + 140;
    const sp = this.phase2 ? 58 : 42;
    this.x += this.v.x * sp * dt; this.y += this.v.y * sp * dt;
    if (this.x < x0 || this.x > x1) this.v.x *= -1; if (this.y < y0 || this.y > y1) this.v.y *= -1;
    this.x = U.clamp(this.x, x0, x1); this.y = U.clamp(this.y, y0, y1);
    this.dir = U.vecDir(p.x - this.x, p.y - this.y);
    if (this.state === 'cling') {
      // static cling: drags Yves toward him unless he's wearing the Ancient Boots and running
      const a = Math.atan2(this.y - p.y, this.x - p.x), pull = S.items.boots && Input.down('run') ? 15 : 50;
      if (p.state === 'normal') Game.move(p, Math.cos(a) * pull * dt, Math.sin(a) * pull * dt);
      if (Math.random() < 0.5) Game.particles.push({ x: p.x + U.rnd(-6, 6), y: p.y - 8 + U.rnd(-6, 6), vx: 0, vy: 0, g: 0, life: 0.2, max: 0.2, c: '#a0f0ff', s: 1 });
      if (this.st <= 0) { this.state = 'float'; }
      return;
    }
    this.atkT -= dt;
    if (this.atkT <= 0) {
      this.atkT = this.phase2 ? 1.5 : 2.2;
      const a = Math.atan2(p.y - this.y, p.x - this.x), n = this.phase2 ? 5 : 3;
      for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.35; Game.add(new StaticDisc(this.x, this.y - 10, Math.cos(a + o) * 90, Math.sin(a + o) * 90)); }
      AudioSys.sfx('spit');
    }
    this.clingT -= dt;
    if (this.clingT <= 0) { this.clingT = this.phase2 ? 5 : 7; this.state = 'cling'; this.st = 1.6; AudioSys.sfx('charge'); UI.toast('STATIC CLING! Run!', 'obj'); }
    if (this.phase2 && Math.random() < dt * 0.25 && Game.ents.filter(e => e instanceof Lint && !e.dead).length < 3) { Game.add(new Lint(this.x, this.y + 8)); Game.poof(this.x, this.y, 4); }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 12);
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy + Math.sin(this.t * 3) * 2 - 6);
    const flash = this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2);
    if (this.state === 'cling' || this.state === 'intro') { ctx.strokeStyle = 'rgba(160,240,255,' + (0.4 + Math.sin(this.t * 20) * 0.3) + ')'; ctx.beginPath(); ctx.ellipse(x, y - 10, 18, 20, 0, 0, 6.29); ctx.stroke(); }
    // cape
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 13, y - 26, 26, 26);
    ctx.fillStyle = flash ? '#ffffff' : '#8a3ab0'; ctx.fillRect(x - 12, y - 25, 24, 24);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - 10 + i * 6, y - 22 + (Math.floor(this.t * 6 + i) % 3), 1, 18); }
    ctx.fillStyle = '#40e0d0'; ctx.fillRect(x - 12, y - 25, 24, 2);
    // the man himself (2x)
    let spr = Sprites.humanoid(LOOKS.badman, this.state === 'admire' ? this.dir : this.dir, 0, this.state === 'cling' ? 'attack' : 'stand');
    if (flash) spr = Sprites.tint(spr, '#ffffff');
    ctx.drawImage(spr, x - 16, y - 38, 32, 40);
    if (this.state === 'admire' && Math.floor(this.t * 4) % 2) Font.draw(ctx, '♥', x + 10, y - 40, '#ff60c0');
  }
}

class ForceField extends Gate {
  constructor(o) { super(o); this.interactive = true; this.t = 0; }
  update(dt) { this.t += dt; super.update(dt); this.interactive = !this.isOpen; }
  interact() { Dialogue.start(THINGS.forcefield()); return true; }
  draw(ctx, cx, cy) {
    if (this.amt >= 1) return;
    const x = Math.round(this.tx * TILE - cx), y = Math.round(this.ty * TILE - cy), w = this.o.w * TILE, h = this.o.h * TILE;
    ctx.globalAlpha = (1 - this.amt) * (0.6 + Math.sin(this.t * 6) * 0.15);
    ctx.fillStyle = '#8a3ab0'; ctx.fillRect(x, y - 8, w, h + 8);
    ctx.fillStyle = '#40e0d0'; for (let i = 0; i < w; i += 3) ctx.fillRect(x + i, y - 8 + ((i * 7 + Math.floor(this.t * 20)) % (h + 8)), 1, 3);
    ctx.globalAlpha = 1;
  }
}
Object.assign(ENEMY_TYPES, { mechasteve: MechaSteve, lint: Lint, badman: Badman });
Object.assign(OBJECT_TYPES, { mirror: Mirror, forcefield: ForceField });
