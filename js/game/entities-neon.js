'use strict';
/* =========================================================================
   CHAPTER 5 — THE NEON DISTRICT & THE NEON UNDERGROUND
   Flame Projector, subway trains, sound waves, DJ Glowbot, the Static King.
   ========================================================================= */

// ---------------------------------------------------------------- Flame Projector
class FlameJet extends Ent {
  constructor(p) { super(p.x, p.y); this.p = p; this.t = 0; this.layer = 2; this.hitSet = new Set(); AudioSys.sfx('spit'); AudioSys.sfx('roll'); }
  box() {
    const p = this.p, v = U.dirVec[p.dir], len = 46, w = 16;
    const cx = p.x + v.x * (len / 2 + 6), cy = p.y - 8 + v.y * (len / 2 + 4);
    return v.x ? { x: cx - len / 2, y: cy - w / 2, w: len, h: w } : { x: cx - w / 2, y: cy - len / 2, w, h: len };
  }
  update(dt) {
    this.t += dt;
    this.x = this.p.x; this.y = this.p.y;
    if (this.t > 0.4) { this.dead = true; this.p.flame = null; return; }
    const b = this.box();
    for (const e of Game.ents) {
      if (e.dead || this.hitSet.has(e) || e === this.p) continue;
      if (e.enemy && Game.inActiveRoom(e) && U.overlap(b, e.box())) { this.hitSet.add(e); if (e.burn) e.burn(); else e.hurt(2, this.p.x, this.p.y - 6, 'fire'); }
      else if (e instanceof Brazier && e.o.fire && !e.lit && U.overlap(b, e.box())) { this.hitSet.add(e); e.light(); }
      else if (e instanceof GooBall && U.overlap(b, e.box())) e.pop();
    }
    Game.cutBushes(b);
    const x0 = Math.floor(b.x / TILE), x1 = Math.floor((b.x + b.w) / TILE), y0 = Math.floor(b.y / TILE), y1 = Math.floor((b.y + b.h) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (Game.map.tile(tx, ty) === 'U') { Game.breakCrack(tx, ty, 'U'); AudioSys.sfx('spit'); }
    if (Math.random() < 0.8) Game.particles.push({ x: b.x + Math.random() * b.w, y: b.y + Math.random() * b.h, vx: U.rnd(-20, 20), vy: U.rnd(-40, -10), g: 0, life: 0.35, max: 0.35, c: U.pick(['#ffd040', '#ff8020', '#ff4010', '#ffffff']), s: 2 });
  }
  draw(ctx, cx, cy) {
    const b = this.box(), p = this.p, v = U.dirVec[p.dir];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const f = i / n, r = 3 + f * 5 + Math.sin(this.t * 40 + i) * 1.5;
      const x = p.x + v.x * (8 + f * 44) - cx, y = p.y - 8 + v.y * (6 + f * 44) - cy;
      ctx.fillStyle = f < 0.3 ? '#ffffff' : f < 0.6 ? '#ffd040' : '#ff6020';
      ctx.globalAlpha = 1 - f * 0.5;
      ctx.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), Math.round(r), Math.round(r));
    }
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- subway trains
class TrainLane extends TileObj {
  constructor(o) { super(o); this.layer = 2; this.period = o.period || 5; this.phase = o.phase || 0; this.state = 'idle'; this.hornDone = false; }
  carBox() {
    const r = Game.room, x0 = r ? r.rx * 320 : 0, t = ((Game.time + this.phase) % this.period) - (this.period - 1.0);
    const x = x0 - 160 + t * 520;
    return { x, y: this.ty * TILE, w: 150, h: (this.o.h || 2) * TILE };
  }
  update() {
    const t = (Game.time + this.phase) % this.period;
    const prev = this.state;
    this.state = t > this.period - 1.0 ? 'pass' : t > this.period - 2.2 ? 'warn' : 'idle';
    if (this.state === 'warn' && prev !== 'warn' && Game.inActiveRoom(this)) AudioSys.sfx('roar');
    if (this.state === 'pass') {
      const b = this.carBox(), p = Game.player;
      if (U.overlap(b, p.box())) { p.hurt(2, b.x + b.w / 2, p.y + 20); }
    }
  }
  draw(ctx, cx, cy) {
    const y = Math.round(this.ty * TILE - cy), h = (this.o.h || 2) * TILE;
    if (this.state === 'warn' && Math.floor(Game.time * 8) % 2) {
      ctx.fillStyle = 'rgba(255,40,60,0.25)'; ctx.fillRect(0, y, VW, h);
      ctx.fillStyle = '#ff3040'; for (let x = 8; x < VW; x += 40) ctx.fillRect(x, y - 2, 4, 2);
    }
    if (this.state === 'pass') {
      const b = this.carBox(), x = Math.round(b.x - cx);
      ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 1, y - 6, b.w + 2, h + 4);
      ctx.fillStyle = '#c8ccd8'; ctx.fillRect(x, y - 5, b.w, h + 2);
      ctx.fillStyle = '#ff60c0'; ctx.fillRect(x, y + h / 2 - 2, b.w, 3);
      ctx.fillStyle = '#ffe080'; for (let wx = 8; wx < b.w - 10; wx += 18) ctx.fillRect(x + wx, y - 2, 12, 7);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x + b.w - 4, y + 2, 4, 4);
    }
  }
}

// ---------------------------------------------------------------- sound waves (dodge-roll through them)
class SoundWave extends Ent {
  constructor(x, y, speed = 70, max = 150) { super(x, y); this.r = 6; this.speed = speed; this.max = max; this.layer = 2; this.hit = false; }
  update(dt) {
    this.r += this.speed * dt;
    if (this.r > this.max) { this.dead = true; return; }
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y - 6);
    if (!this.hit && Math.abs(d - this.r) < 5 && p.state !== 'roll') { this.hit = true; p.hurt(1, this.x, this.y); }
  }
  get sortY() { return this.y + 400; }
  draw(ctx, cx, cy) {
    ctx.strokeStyle = 'rgba(255,96,192,' + (1 - this.r / this.max) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(Math.round(this.x - cx), Math.round(this.y - cy), this.r, this.r * 0.65, 0, 0, 6.29); ctx.stroke();
    ctx.lineWidth = 1;
  }
}

// ---------------------------------------------------------------- MINIBOSS: DJ Glowbot and its speakers
class Speaker extends Enemy {
  constructor(x, y, dj) { super(x, y, { hp: 3, dmg: 0, hb: { x: -9, y: -18, w: 18, h: 18 } }); this.dj = dj; this.solid = true; this.st = U.rnd(1, 2); this.drops = 'none'; }
  hurt(dmg, sx, sy, kind) {
    if (kind !== 'hammer' && kind !== 'fire') { if (this.inv > 0) return false; this.inv = 0.3; AudioSys.sfx('clank'); if (!S.flags.speakerHint) { S.flags.speakerHint = true; UI.toast('The speaker\'s grille is too tough for a blade.', 'obj'); } return false; }
    return super.hurt(dmg >= 2 ? 3 : dmg, sx, sy);
  }
  boomHit() { AudioSys.sfx('clank'); }
  die() { this.dead = true; AudioSys.sfx('enemyDie'); Game.poof(this.x, this.y - 10, 12); }
  update(dt) {
    this.base(dt); this.kb.t = 0; this.stunT = 0;
    if (!this.dj || this.dj.state === 'dying' || this.dj.dead) return;
    this.st -= dt;
    if (this.st <= 0) { this.st = this.dj.phase2 ? 1.8 : 2.6; Game.add(new SoundWave(this.x, this.y - 8, this.dj.phase2 ? 85 : 70)); AudioSys.sfx('charge'); }
  }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - cx), py = Math.round(this.y - cy), pulse = Math.sin(this.t * 10) > 0.6 ? 1 : 0;
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 10, py - 20, 20, 20);
    ctx.fillStyle = this.flash > 0 ? '#ffffff' : '#2a2a34'; ctx.fillRect(px - 9, py - 19, 18, 18);
    ctx.fillStyle = '#5a5a6a'; ctx.beginPath(); ctx.arc(px, py - 13, 4 + pulse, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.arc(px, py - 5, 3, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ff60c0'; ctx.fillRect(px - 9, py - 19, 18, 1);
  }
}
class DJGlowbot extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 6, dmg: 0, hb: { x: -14, y: -22, w: 28, h: 22 } });
    this.boss = true; this.bossName = 'DJ Glowbot'; this.state = 'intro'; this.st = 1.2; this.speakers = []; this.recT = 2; this.solid = true;
  }
  get phase2() { return this.hp <= 3; }
  canHurt() { return false; }
  hurt(dmg, sx, sy, kind) {
    if (this.state === 'dying') return false;
    if (this.speakers.some(s => !s.dead)) { if (this.inv > 0) return false; this.inv = 0.3; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 16, '#ff60c0', 4); if (!S.flags.djHint) { S.flags.djHint = true; UI.toast('The music shields the DJ. Silence the speakers first!', 'obj'); } return false; }
    return super.hurt(dmg, sx, sy);
  }
  boomHit() { AudioSys.sfx('clank'); }
  die() { this.state = 'dying'; this.st = 2; this.inv = 99; AudioSys.sfx('roar'); }
  update(dt) {
    this.base(dt); this.kb.t = 0; this.stunT = 0;
    this.st -= dt;
    if (this.state === 'intro') {
      if (!this.speakers.length) { this.speakers = [new Speaker(this.x - 80, this.y + 10, this), new Speaker(this.x + 80, this.y + 10, this)]; this.speakers.forEach(s => Game.add(s)); }
      if (this.st <= 0) this.state = 'play';
      return;
    }
    if (this.state === 'dying') {
      if (Math.random() < 0.4) Game.burst(this.x + U.rnd(-12, 12), this.y - 14 + U.rnd(-8, 8), U.pick(['#ff60c0', '#40e0d0', '#ffffff']), 3);
      if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 12, 16); Game.bossDefeated('neon_mini', this); }
      return;
    }
    this.recT -= dt;
    if (this.recT <= 0) {
      this.recT = this.phase2 ? 1.1 : 1.8;
      const p = Game.player, a = Math.atan2(p.y - 8 - (this.y - 12), p.x - this.x);
      Game.add(new GooBall(this.x, this.y - 12, Math.cos(a) * 110, Math.sin(a) * 110, 'record'));
      if (this.phase2) Game.add(new SoundWave(this.x, this.y - 6, 90, 130));
      AudioSys.sfx('spit');
    }
    // once both speakers fall, a fresh one is wheeled out in phase 2
    if (this.phase2 && !this.respawned && this.speakers.every(s => s.dead)) { this.respawned = true; const s = new Speaker(this.x + U.pick([-80, 80]), this.y + 10, this); this.speakers.push(s); Game.add(s); Game.poof(s.x, s.y - 8, 10); }
  }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - cx), py = Math.round(this.y - cy), t = this.t;
    const flash = this.flash > 0 || (this.state === 'dying' && Math.floor(t * 20) % 2);
    // booth
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 26, py - 12, 52, 14);
    ctx.fillStyle = '#3a2a4a'; ctx.fillRect(px - 25, py - 11, 50, 12);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#ff60c0', '#40e0d0', '#ffd040'][(i + Math.floor(t * 6)) % 3]; ctx.fillRect(px - 22 + i * 8, py - 8, 5, 3); }
    // robot
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 11, py - 34, 22, 22);
    ctx.fillStyle = flash ? '#ffffff' : '#9aa0ae'; ctx.fillRect(px - 10, py - 33, 20, 20);
    ctx.fillStyle = '#1a1a22'; ctx.fillRect(px - 8, py - 29, 16, 7);
    ctx.fillStyle = Math.floor(t * 4) % 2 ? '#ff60c0' : '#40e0d0'; ctx.fillRect(px - 7, py - 27, 5, 3); ctx.fillRect(px + 2, py - 27, 5, 3);
    ctx.fillStyle = '#2a2a34'; ctx.fillRect(px - 13, py - 32, 3, 10); ctx.fillRect(px + 10, py - 32, 3, 10); ctx.fillRect(px - 11, py - 36, 22, 3);
  }
}

// ---------------------------------------------------------------- BOSS: the Static King
class StaticKing extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 6, dmg: 2, hb: { x: -16, y: -30, w: 32, h: 28 } });
    this.boss = true; this.bossName = 'The Static King'; this.state = 'intro'; this.st = 1.5; this.cape = 1; this.exposed = 0; this.boltT = 2.5; this.strikes = []; this.home = { x, y };
  }
  get phase2() { return this.hp <= 2; }
  canHurt() { return this.state !== 'dying'; }
  burn() {
    if (this.state === 'dying' || this.exposed > 0) return;
    this.cape -= 0.5; AudioSys.sfx('spit'); Game.burst(this.x, this.y - 20, '#ff8020', 10);
    if (this.cape <= 0) { this.exposed = this.phase2 ? 3.5 : 4.5; AudioSys.sfx('roar'); AudioSys.jingle('puzzle'); UI.toast('The polyester cape melts away!', 'obj'); }
  }
  hurt(dmg, sx, sy, kind) {
    if (this.state === 'dying') return false;
    if (kind === 'fire') { this.burn(); return false; }
    if (this.exposed <= 0) { if (this.inv > 0) return false; this.inv = 0.3; AudioSys.sfx('clank'); Game.player.knock(this.x, this.y - 14, 150); if (!S.flags.kingHint) { S.flags.kingHint = true; UI.toast('A crackling polyester cape insulates him from every blow...', 'obj'); } return false; }
    const r = super.hurt(2, sx, sy);
    if (r && this.state !== 'dying') { this.exposed = 0; this.cape = 1; AudioSys.sfx('roar'); }
    return r;
  }
  boomHit() { AudioSys.sfx('clank'); }
  die() { this.state = 'dying'; this.st = 2.6; this.inv = 99; this.strikes = []; AudioSys.sfx('roar'); AudioSys.playMusic('secret'); }
  update(dt) {
    this.base(dt); this.kb.t = 0; this.stunT = 0;
    this.st -= dt;
    const p = Game.player;
    if (this.state === 'intro') { if (this.st <= 0) { this.state = 'fight'; AudioSys.sfx('roar'); } return; }
    if (this.state === 'dying') {
      if (Math.random() < 0.5) Game.burst(this.x + U.rnd(-18, 18), this.y - 20 + U.rnd(-14, 12), U.pick(['#ffffff', '#40e0ff', '#ff60c0']), 4);
      if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 16, 26); Game.bossDefeated('neon_boss', this); }
      return;
    }
    if (this.exposed > 0) { this.exposed -= dt; if (this.exposed <= 0) { this.cape = 1; AudioSys.sfx('door'); } }
    // slow drift toward Yves (not while exposed)
    if (this.exposed <= 0) { const a = Math.atan2(p.y - this.y, p.x - this.x); Game.move(this, Math.cos(a) * 16 * dt, Math.sin(a) * 16 * dt, { fly: true }); }
    // lightning: telegraphed strike circles
    this.boltT -= dt;
    if (this.boltT <= 0) {
      this.boltT = this.phase2 ? 1.4 : 2.2;
      this.strikes.push({ x: p.x, y: p.y, t: 0 });
      if (this.phase2) { const a = Math.random() * 6.28; this.strikes.push({ x: p.x + Math.cos(a) * 36, y: p.y + Math.sin(a) * 24, t: 0 }); }
      AudioSys.sfx('charge');
    }
    for (const s of this.strikes) {
      s.t += dt;
      if (s.t >= 0.9 && !s.hit) { s.hit = true; AudioSys.sfx('slam'); Game.shake(0.15, 2); if (U.dist(p.x, p.y, s.x, s.y) < 16) p.hurt(2, s.x, s.y - 10); for (let i = 0; i < 6; i++) Game.particles.push({ x: s.x, y: s.y - 6, vx: U.rnd(-60, 60), vy: U.rnd(-60, 20), g: 0, life: 0.3, max: 0.3, c: '#a0f0ff', s: 2 }); }
    }
    this.strikes = this.strikes.filter(s => s.t < 1.2);
  }
  draw(ctx, cx, cy) {
    for (const s of this.strikes) {
      const x = Math.round(s.x - cx), y = Math.round(s.y - cy);
      if (s.t < 0.9) { ctx.strokeStyle = Math.floor(s.t * 14) % 2 ? '#a0f0ff' : '#ff60c0'; ctx.beginPath(); ctx.ellipse(x, y, 16, 7, 0, 0, 6.29); ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(200,250,255,0.9)'; ctx.fillRect(x - 2, 0, 4, y); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, 0, 2, y); }
    }
    shadow(ctx, this.x - cx, this.y - cy, 28);
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy - 4 + Math.sin(this.t * 3) * 2), t = this.t;
    const flash = this.flash > 0 || (this.state === 'dying' && Math.floor(t * 20) % 2);
    // body of crackling static
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 13, y - 34, 26, 30);
    ctx.fillStyle = flash ? '#ffffff' : '#3a5aa0'; ctx.fillRect(x - 12, y - 33, 24, 28);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#a0f0ff'; const zx = x - 10 + ((i * 7 + Math.floor(t * 20)) % 20); ctx.fillRect(zx, y - 30 + i * 5, 3, 1); }
    // crown
    ctx.fillStyle = '#ffd040'; ctx.fillRect(x - 10, y - 40, 20, 5); ctx.fillRect(x - 10, y - 44, 3, 4); ctx.fillRect(x - 2, y - 45, 4, 5); ctx.fillRect(x + 7, y - 44, 3, 4);
    // eyes
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 7, y - 26, 4, 3); ctx.fillRect(x + 3, y - 26, 4, 3);
    // the polyester cape
    if (this.exposed <= 0) {
      const c = this.cape > 0.5 ? '#8a3ab0' : '#b05ad0';
      ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 18, y - 22, 36, 22);
      ctx.fillStyle = c; ctx.fillRect(x - 17, y - 21, 34, 20);
      ctx.fillStyle = '#40e0d0'; ctx.fillRect(x - 17, y - 21, 34, 2);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x - 14 + i * 9, y - 18 + (Math.floor(t * 8 + i) % 3), 1, 14); }
      if (this.cape <= 0.5) { ctx.fillStyle = '#ff8020'; ctx.fillRect(x - 6, y - 10, 12, 4); }
    } else { ctx.fillStyle = '#ffe080'; ctx.fillRect(x - 5, y - 18, 10, 8); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y - 16, 4, 4); }
  }
}

// ---------------------------------------------------------------- district props
class Lamp extends TileObj {
  constructor(o) { super(o); this.solid = true; this.hb = { x: -3, y: -6, w: 6, h: 6 }; this.lit = true; this.t = Math.random() * 5; }
  update(dt) { this.t += dt; }
  draw(ctx, cx, cy) {
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 2, y - 30, 4, 30); ctx.fillStyle = '#4a4e58'; ctx.fillRect(x - 1, y - 29, 2, 29);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 5, y - 34, 10, 6);
    ctx.fillStyle = Math.sin(this.t * 17) > -0.9 ? (this.o.color || '#ffe080') : '#6a5a3a'; ctx.fillRect(x - 4, y - 33, 8, 4);
  }
}
class NeonSign extends TileObj {
  constructor(o) { super(o); this.layer = 2; this.t = Math.random() * 6; this.lit = true; }
  update(dt) { this.t += dt; }
  draw(ctx, cx, cy) {
    const on = this.o.broken ? Math.sin(this.t * 13) > 0.3 : Math.sin(this.t * 20 + this.tx) > -0.95;
    const x = Math.round(this.tx * TILE - cx), y = Math.round(this.ty * TILE - cy);
    const w = Font.width(this.o.text) + 8;
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 1, y - 1, w + 2, 12);
    ctx.fillStyle = '#1a1028'; ctx.fillRect(x, y, w, 10);
    Font.draw(ctx, this.o.text, x + 4, y + 2, on ? this.o.color : '#3a2a4a');
    if (on) { ctx.fillStyle = this.o.color; ctx.globalAlpha = 0.15; ctx.fillRect(x - 4, y - 4, w + 8, 18); ctx.globalAlpha = 1; }
  }
}
class Generator extends TileObj {
  constructor(o) { super(o); this.solid = true; this.interactive = true; this.hb = { x: -8, y: -26, w: 32, h: 26 }; this.t = Math.random() * 4; this.lit = true; }
  update(dt) { this.t += dt; }
  interact() { Dialogue.start(THINGS.generator()); return true; }
  get sortY() { return this.y; }
  draw(ctx, cx, cy) {
    const x = Math.round(this.tx * TILE - cx), y = Math.round(this.ty * TILE - 16 - cy), off = S.flags.neon_boss;
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 1, y - 1, 34, 34);
    ctx.fillStyle = '#4a4e58'; ctx.fillRect(x, y, 32, 32); ctx.fillStyle = '#6a7080'; ctx.fillRect(x, y, 32, 3);
    ctx.fillStyle = '#1a1a22'; ctx.fillRect(x + 6, y + 7, 20, 16);
    const glow = off ? '#3a3a44' : Math.floor(this.t * 6) % 2 ? '#c070ff' : '#9a4ad0';
    ctx.fillStyle = glow; ctx.fillRect(x + 8, y + 9, 16, 12);
    if (!off) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 10 + Math.floor(this.t * 20) % 12, y + 14, 2, 2); }
    ctx.fillStyle = '#e0c030'; for (let i = 0; i < 4; i++) ctx.fillRect(x + 2 + i * 8, y + 26, 4, 4);
  }
}
class FarkumSign extends TileObj {
  constructor(o) { super(o); this.layer = 2; this.t = 0; this.interactive = true; this.hb = { x: -8, y: -16, w: 6 * 14 + 8, h: 16 }; this.lit = true; }
  update(dt) { this.t += dt; }
  interact() { Dialogue.start(THINGS.farkumSign()); return true; }
  draw(ctx, cx, cy) {
    const x = Math.round(this.tx * TILE - cx), y = Math.round(this.ty * TILE - cy - 8);
    const L = 'FARKUM';
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 3, y - 3, 6 * 14 + 6, 22);
    ctx.fillStyle = '#1a1028'; ctx.fillRect(x - 2, y - 2, 6 * 14 + 4, 20);
    for (let i = 0; i < 6; i++) {
      const has = S.flags['farkum_' + L[i]];
      const on = has && (S.flags.farkumLit || Math.sin(this.t * 6 + i) > -0.6);
      Font.draw(ctx, L[i], x + i * 14 + 3, y + 1, on ? '#ffd84a' : '#3a2a4a', { scale: 2 });
    }
    Font.draw(ctx, 'PRODUCTIONS', x + 42, y + 20, S.flags.farkumLit ? '#ff60c0' : '#3a2a4a', { align: 'center' });
  }
}

Object.assign(ENEMY_TYPES, { djglowbot: DJGlowbot, staticking: StaticKing });
Object.assign(OBJECT_TYPES, { lamp: Lamp, trainlane: TrainLane, neonsign: NeonSign, generator: Generator, farkumsign: FarkumSign });
