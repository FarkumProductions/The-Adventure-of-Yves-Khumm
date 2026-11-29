'use strict';
/* =========================================================================
   INDUSTRIAL DISTRICT & ABANDONED FACTORY ENTITIES (Chapter 2)
   ========================================================================= */
const ISPR = {};
function icached(k, fn) { return ISPR[k] || (ISPR[k] = fn()); }

// ---------------------------------------------------------------- sprites
function gearbotSprite(f, flipped) {
  return icached('gb' + f + flipped, () => {
    const b = new PixBuf(16, 16);
    if (flipped) {
      b.circle(8, 9, 6, '#6a6e78'); b.circle(8, 9, 4, '#8a90a0'); b.rect(4, 5, 8, 2, '#3a3e48');
      [[3, 3], [12, 3], [2, 12], [13, 12]].forEach(([x, y], i) => b.rect(x + (f && i % 2 ? 1 : 0), y, 2, 2, '#2a2a30'));
      b.set(7, 9, '#ff6040'); b.set(9, 9, '#ff6040');
    } else {
      b.rect(3, 3, 2, 10, '#2a2a30'); b.rect(11, 3, 2, 10, '#2a2a30');
      for (let y = 3 + (f ? 1 : 0); y < 13; y += 2) { b.set(3, y, '#5a5a64'); b.set(12, y, '#5a5a64'); }
      b.circle(8, 7, 4, '#8a90a0'); b.circle(7, 6, 2, '#b0b6c4');
      b.rect(5, 10, 6, 4, '#6a6e78'); b.rect(4, 12, 8, 3, '#c8a030'); b.rect(5, 13, 1, 1, '#1a1a1a'); b.rect(8, 13, 1, 1, '#1a1a1a'); b.rect(10, 13, 1, 1, '#1a1a1a');
      b.rect(6, 9, 4, 1, '#ff6040');
    }
    b.outline();
    return b.canvas();
  });
}
function ratSprite(f) {
  return icached('rat' + f, () => {
    const b = new PixBuf(16, 16);
    b.grid(['................', '................', '................', '................', '................', '................',
      '......bbbbbb....', '....bbbbbbbbbe..', '...bbbbbbbbbbbb.', '..kbbbbbbbbbbpw.', 'tt.bbbbbbbbbbb..', '.t..l..l..l..l..'],
      { b: '#8a5a3a', e: '#c08a6a', k: '#5a3a2a', t: '#c08a6a', l: f ? '#5a3a2a' : null, p: '#ff5050', w: '#1a1010' });
    if (f) { b.set(4, 11, '#5a3a2a'); b.set(9, 11, '#5a3a2a'); } else { b.set(5, 11, '#5a3a2a'); b.set(11, 11, '#5a3a2a'); }
    b.outline();
    return b.canvas();
  });
}
function turretSprite(warn) {
  return icached('tur' + warn, () => {
    const b = new PixBuf(16, 16);
    b.rect(2, 9, 12, 6, '#4a5060'); b.rect(2, 9, 12, 1, '#6a7080');
    b.circle(8, 8, 5, '#6a6e78'); b.circle(7, 7, 2, '#9aa0ae');
    b.rect(7, 10, 2, 6, '#3a3e48'); b.set(8, 8, warn ? '#ffffff' : '#ffd040');
    b.outline();
    return b.canvas();
  });
}
function klankSprite(pose, f, hurt) {
  return icached('kl' + pose + f + hurt, () => {
    const b = new PixBuf(40, 40);
    const body = hurt ? '#c0c4d0' : '#7a808e', dark = '#4a5060', y0 = f ? 1 : 0;
    // treads
    b.rect(8, 33, 10, 6, '#2a2a30'); b.rect(22, 33, 10, 6, '#2a2a30');
    for (let x = 9; x < 32; x += 3) b.set(x, 34 + (f ? 1 : 0), '#5a5a64');
    // body
    b.rect(9, 16 + y0, 22, 17, body); b.rect(9, 16 + y0, 22, 2, '#a0a6b4'); b.rect(29, 16 + y0, 2, 17, dark);
    for (let x = 10; x < 30; x += 4) { b.rect(x, 29 + y0, 2, 3, '#e0c030'); b.rect(x + 2, 29 + y0, 2, 3, '#1a1a1a'); }
    b.rect(16, 20 + y0, 8, 6, '#3a3e48'); b.rect(17, 21 + y0, 6, 4, pose === 'stuck' ? '#ff4060' : '#40e0d0');
    // head with hard hat
    b.rect(13, 7 + y0, 14, 9, body); b.rect(12, 4 + y0, 16, 4, '#f0c020'); b.rect(10, 7 + y0, 20, 2, '#d0a010'); b.rect(19, 3 + y0, 2, 2, '#f0c020');
    b.rect(15, 10 + y0, 10, 3, '#1a1a22'); b.rect(16, 11 + y0, 2, 1, '#ff6040'); b.rect(22, 11 + y0, 2, 1, '#ff6040');
    // left arm
    b.rect(4, 18 + y0, 5, 10, dark); b.rect(3, 27 + y0, 7, 5, body);
    // right arm (the big one)
    if (pose === 'raise') { b.rect(31, 4, 5, 14, dark); b.rect(29, 0, 10, 7, '#5a5e68'); b.rect(29, 0, 10, 2, '#8a90a0'); }
    else if (pose === 'slam' || pose === 'stuck') { b.rect(31, 20, 5, 10, dark); b.rect(28, 30, 11, 8, '#5a5e68'); b.rect(28, 30, 11, 2, '#8a90a0'); }
    else { b.rect(31, 18 + y0, 5, 10, dark); b.rect(30, 27 + y0, 8, 6, '#5a5e68'); }
    b.outline();
    return b.canvas();
  });
}
function furnaceSprite(open, angry, f) {
  return icached('fur' + open + angry + f, () => {
    const W = 72, H = 56, b = new PixBuf(W, H);
    // chimneys
    b.rect(10, 0, 8, 12, '#3a3e48'); b.rect(54, 0, 8, 12, '#3a3e48'); b.rect(9, 0, 10, 2, '#5a5e68'); b.rect(53, 0, 10, 2, '#5a5e68');
    // body
    b.rect(4, 10, 64, 42, '#3a3e48'); b.rect(4, 10, 64, 3, '#6a7080'); b.rect(64, 10, 4, 42, '#22262e');
    for (let y = 16; y < 50; y += 8) for (let x = 8; x < 64; x += 8) b.set(x, y, '#8a90a0');
    // eyes (Gulep possession)
    const ec = angry ? '#ff4080' : '#c070ff';
    b.rect(16, 18, 10, 5, '#1a1a22'); b.rect(46, 18, 10, 5, '#1a1a22'); b.rect(18, 19, 6, 3, ec); b.rect(48, 19, 6, 3, ec);
    if (angry) { b.line(14, 15, 26, 18, '#1a1a22'); b.line(58, 15, 46, 18, '#1a1a22'); }
    // mouth / core
    if (open) {
      b.rect(22, 28, 28, 20, '#1a0a20'); b.circle(36, 38, 8, '#9a3ad0'); b.circle(36, 38, 5, '#e4b8ff'); b.circle(36, 38, 2, '#ffffff');
      b.rect(18, 26, 4, 24, '#6a7080'); b.rect(50, 26, 4, 24, '#6a7080');
    } else {
      b.rect(22, 28, 28, 20, '#5a5e68'); for (let x = 24; x < 48; x += 4) b.rect(x, 30, 2, 16, '#2a1008');
      for (let x = 24; x < 48; x += 4) { b.set(x + 2, 40 + (f ? 1 : 0), '#ff8020'); b.set(x + 3, 44, '#ffd040'); }
    }
    // pipes
    b.rect(0, 30, 4, 4, '#4a6a5a'); b.rect(68, 30, 4, 4, '#4a6a5a');
    b.outline();
    return b.canvas();
  });
}

// ---------------------------------------------------------------- enemies
class Gearbot extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 3, dmg: 1, hb: { x: -6, y: -11, w: 12, h: 10 }, drops: 'gear' });
    this.dir = U.pick(['up', 'down', 'left', 'right']); this.st = U.rnd(0.5, 1.5); this.flipped = 0; this.armored = true;
  }
  canHurt() { return this.flipped <= 0; }
  hurt(dmg, sx, sy, kind) {
    if (this.dead) return false;
    if (kind === 'hammer') {
      if (this.inv > 0) return false;
      this.flipped = 2.6; AudioSys.sfx('slam'); Game.burst(this.x, this.y - 6, '#ffd040', 6);
      return super.hurt(2, sx, sy);
    }
    if (this.flipped <= 0) {
      const v = U.dirVec[this.dir], px = sx - this.x, py = sy - (this.y - 6), m = Math.hypot(px, py) || 1;
      if ((px * v.x + py * v.y) / m > 0.3) {
        if (this.inv > 0) return false;
        this.inv = 0.25; AudioSys.sfx('clank'); Game.burst(this.x + v.x * 7, this.y - 6 + v.y * 7, '#ffffaa', 4);
        Game.player.knock(this.x, this.y - 6, 120);
        if (!S.flags.gearbotHint) { S.flags.gearbotHint = true; UI.toast('Its front plate is armoured. Try the sides... or something heavier.', 'obj'); }
        return false;
      }
    }
    return super.hurt(dmg, sx, sy);
  }
  boomHit() { if (this.flipped > 0) return; this.stunT = 1.5; AudioSys.sfx('clank'); }
  update(dt) {
    this.base(dt);
    if (this.flipped > 0) { this.flipped -= dt; return; }
    if (this.kb.t > 0 || this.stunT > 0) return;
    this.st -= dt;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    if (d < 90 && this.st <= 0) { this.dir = U.vecDir(p.x - this.x, p.y - this.y); this.st = 0.9; }
    const v = U.dirVec[this.dir], sp = d < 90 ? 30 : 22;
    const r = Game.move(this, v.x * sp * dt, v.y * sp * dt);
    if ((r.hitX || r.hitY) && d >= 90) { this.dir = U.pick(['up', 'down', 'left', 'right']); }
    if (this.st <= 0 && d >= 90) { this.dir = U.pick(['up', 'down', 'left', 'right']); this.st = U.rnd(1, 2.5); }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 12);
    const f = Math.floor(this.t * 8) % 2;
    let spr = gearbotSprite(f, this.flipped > 0);
    if (this.flipped <= 0) spr = Sprites.rotated(spr, this.dir, 'gb' + f);
    this.drawSpr(ctx, spr, cx, cy, 16, 15);
  }
}
class RustRat extends Enemy {
  constructor(x, y) { super(x, y, { hp: 1, dmg: 1, hb: { x: -6, y: -7, w: 12, h: 7 } }); this.boomKills = true; this.state = 'idle'; this.st = U.rnd(0.3, 1); this.v = { x: 1, y: 0 }; }
  update(dt) {
    this.base(dt);
    if (this.kb.t > 0 || this.stunT > 0) return;
    this.st -= dt;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    if (this.state === 'idle') {
      if (this.st <= 0) {
        if (d < 100) { this.state = 'dash'; this.st = 1.1; const a = Math.atan2(p.y - this.y, p.x - this.x); this.v = { x: Math.cos(a), y: Math.sin(a) }; }
        else { const a = Math.random() * 6.28; this.v = { x: Math.cos(a), y: Math.sin(a) }; this.state = 'wander'; this.st = U.rnd(0.4, 1); }
      }
    } else {
      const sp = this.state === 'dash' ? 88 : 30;
      const r = Game.move(this, this.v.x * sp * dt, this.v.y * sp * dt);
      if (r.hitX) this.v.x *= -1; if (r.hitY) this.v.y *= -1;
      if (this.st <= 0) { this.state = 'idle'; this.st = U.rnd(0.4, 0.8); }
    }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 10);
    let spr = ratSprite(Math.floor(this.t * 12) % 2);
    if (this.v.x < 0) spr = icached('ratf' + (Math.floor(this.t * 12) % 2), () => { const [c, x] = U.makeCanvas(16, 16); x.translate(16, 0); x.scale(-1, 1); x.drawImage(spr, 0, 0); return c; });
    this.drawSpr(ctx, spr, cx, cy, 16, 13);
  }
}
class Turret extends Enemy {
  constructor(x, y, o = {}) { super(x, y, { hp: 2, dmg: 0, hb: { x: -6, y: -12, w: 12, h: 12 } }); this.solid = false; this.st = U.rnd(1, 2); this.warn = false; this.aimDir = 'down'; }
  update(dt) {
    this.base(dt);
    this.kb.t = 0;
    if (this.stunT > 0) return;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    this.st -= dt;
    if (!this.warn && this.st <= 0 && d < 170) { this.warn = true; this.st = 0.45; this.aimDir = U.vecDir(p.x - this.x, p.y - this.y); }
    else if (this.warn && this.st <= 0) {
      this.warn = false; this.st = 2;
      const v = U.dirVec[this.aimDir];
      Game.add(new GooBall(this.x + v.x * 8, this.y - 8 + v.y * 8, v.x * 120, v.y * 120, 'bolt'));
      AudioSys.sfx('spit');
    } else if (this.st <= 0) this.st = 0.6;
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 12);
    const v = U.dirVec[this.aimDir];
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(Math.round(this.x - cx + v.x * 7 - 1), Math.round(this.y - cy - 9 + v.y * 6 - 1), 3, 3);
    this.drawSpr(ctx, turretSprite(this.warn && Math.floor(this.t * 16) % 2), cx, cy, 16, 15);
  }
}

// ---------------------------------------------------------------- MINIBOSS: Foreman Klank
class ForemanKlank extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 8, dmg: 2, hb: { x: -13, y: -16, w: 26, h: 15 } });
    this.boss = true; this.bossName = 'Foreman Klank'; this.state = 'walk'; this.st = 1.5; this.slams = 0; this.target = { x, y };
  }
  get phase2() { return this.hp <= 4; }
  canHurt() { return this.state !== 'stuck' && this.state !== 'dying'; }
  hurt(dmg, sx, sy, kind) {
    if (this.dead || this.state === 'dying') return false;
    if (this.state !== 'stuck' && kind !== 'hammer') {
      if (this.inv > 0) return false;
      this.inv = 0.25; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 18, '#ffffaa', 5); Game.player.knock(this.x, this.y - 10, 140);
      return false;
    }
    return super.hurt(kind === 'hammer' ? 2 : dmg, sx, sy);
  }
  boomHit() { AudioSys.sfx('clank'); }
  die() { this.state = 'dying'; this.st = 1.8; this.inv = 99; AudioSys.sfx('roar'); }
  update(dt) {
    this.base(dt);
    this.kb.t = 0; this.stunT = 0;
    this.st -= dt;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    switch (this.state) {
      case 'walk': {
        const a = Math.atan2(p.y - this.y, p.x - this.x), sp = this.phase2 ? 38 : 26;
        Game.move(this, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt);
        if (this.st <= 0 && d < 70) {
          this.state = 'raise'; this.st = this.phase2 ? 0.5 : 0.75;
          this.target = { x: this.x + Math.cos(a) * 22, y: this.y + Math.sin(a) * 16 };
          AudioSys.sfx('charge');
        }
        break;
      }
      case 'raise':
        if (this.st <= 0) {
          this.state = 'slam'; this.st = 0.15;
          Game.shake(0.35, 4); AudioSys.sfx('slam');
          if (U.dist(p.x, p.y, this.target.x, this.target.y) < 34) p.hurt(2, this.target.x, this.target.y - 4);
          const n = this.phase2 ? 10 : 6;
          for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; Game.add(new GooBall(this.target.x, this.target.y - 4, Math.cos(a) * 90, Math.sin(a) * 90, 'spark')); }
          for (let i = 0; i < 6; i++) Game.dust(this.target.x + U.rnd(-14, 14), this.target.y + U.rnd(-4, 4));
        }
        break;
      case 'slam':
        if (this.st <= 0) {
          this.slams++;
          if (this.phase2 && this.slams < 2) { this.state = 'raise'; this.st = 0.4; const a = Math.atan2(p.y - this.y, p.x - this.x); this.target = { x: this.x + Math.cos(a) * 22, y: this.y + Math.sin(a) * 16 }; }
          else { this.slams = 0; this.state = 'stuck'; this.st = this.phase2 ? 1.3 : 1.8; }
        }
        break;
      case 'stuck':
        if (Math.random() < 0.2) Game.burst(this.x + 14, this.y - 4, '#ffd040', 1);
        if (this.st <= 0) { this.state = 'walk'; this.st = this.phase2 ? 0.8 : 1.4; }
        break;
      case 'dying':
        if (Math.random() < 0.45) Game.burst(this.x + U.rnd(-14, 14), this.y - 16 + U.rnd(-12, 10), U.pick(['#ffffff', '#ffd040', '#ff6040']), 3);
        if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 14, 18); Game.bossDefeated('factory_mini', this); }
        break;
    }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 26);
    if (this.state === 'raise' && Math.floor(this.t * 12) % 2) {
      ctx.strokeStyle = 'rgba(255,60,80,0.8)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(Math.round(this.target.x - cx), Math.round(this.target.y - cy), 34, 22, 0, 0, 6.29); ctx.stroke();
    }
    const pose = this.state === 'raise' ? 'raise' : this.state === 'slam' ? 'slam' : this.state === 'stuck' ? 'stuck' : 'walk';
    const f = this.state === 'walk' ? Math.floor(this.t * 6) % 2 : 0;
    let spr = klankSprite(pose, f, this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2));
    const flipX = Game.player.x < this.x;
    const px = Math.round(this.x - 20 - cx), py = Math.round(this.y - 40 - cy + 2);
    if (flipX) { ctx.save(); ctx.translate(px + 40, py); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore(); } else ctx.drawImage(spr, px, py);
  }
}

// ---------------------------------------------------------------- BOSS: Grindgut, the Gulep Furnace
class Grindgut extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 6, dmg: 2, hb: { x: -32, y: -40, w: 64, h: 38 } });
    this.boss = true; this.bossName = 'Grindgut'; this.state = 'intro'; this.st = 1.5; this.open = 0; this.press = 0; this.spitT = 2; this.pourT = 3.5; this.pours = [];
  }
  get phase2() { return this.hp <= 2; }
  get sortY() { return this.y - 30; }
  valves() { return Game.ents.filter(e => e instanceof Valve); }
  canHurt() { return this.state !== 'dying'; }
  hurt(dmg, sx, sy, kind) {
    if (this.dead || this.state === 'dying') return false;
    if (this.open <= 0) {
      if (this.inv > 0) return false;
      this.inv = 0.3; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 20, '#ffd040', 5); Game.player.knock(this.x, this.y - 20, 150);
      if (!S.flags.furnaceHint) { S.flags.furnaceHint = true; UI.toast('The furnace is sealed tight. The valves are hissing with pressure...', 'obj'); }
      return false;
    }
    const r = super.hurt(2, sx, sy);
    if (r && this.state !== 'dying') { this.open = 0; this.press = 1.5; this.valves().forEach(v => v.reset()); AudioSys.sfx('roar'); Game.shake(0.4, 3); }
    return r;
  }
  boomHit() { AudioSys.sfx('clank'); }
  die() { this.state = 'dying'; this.st = 2.6; this.inv = 99; this.open = 0; this.pours = []; AudioSys.sfx('roar'); AudioSys.playMusic('secret'); }
  onVent() {
    if (this.valves().every(v => v.vented)) { this.open = this.phase2 ? 3.5 : 4.5; AudioSys.jingle('puzzle'); Game.shake(0.3, 2); Game.burst(this.x, this.y - 16, '#e4b8ff', 14); }
  }
  update(dt) {
    this.base(dt);
    this.kb.t = 0; this.stunT = 0;
    this.st -= dt;
    const p = Game.player;
    if (this.state === 'intro') { if (this.st <= 0) { this.state = 'fight'; this.press = 1; AudioSys.sfx('roar'); } return; }
    if (this.state === 'dying') {
      if (Math.random() < 0.5) Game.burst(this.x + U.rnd(-30, 30), this.y - 24 + U.rnd(-16, 16), U.pick(['#ffffff', '#ff8020', '#c070ff']), 4);
      if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 20, 30); Game.bossDefeated('factory_boss', this); }
      return;
    }
    // pressure cycle: valves heat up, you vent them with the hammer
    if (this.open > 0) { this.open -= dt; if (this.open <= 0) { this.valves().forEach(v => v.reset()); this.press = 1.2; AudioSys.sfx('door'); } }
    else if (this.press > 0) { this.press -= dt; if (this.press <= 0) this.valves().forEach(v => v.heat(this.phase2 ? 7 : 9)); }
    else if (this.valves().every(v => !v.hot && !v.vented)) this.press = 1.5;
    // attacks
    this.spitT -= dt;
    if (this.spitT <= 0) {
      this.spitT = this.phase2 ? 1.6 : 2.4;
      const a = Math.atan2(p.y - (this.y - 10), p.x - this.x);
      [-0.3, 0, 0.3].forEach(o => Game.add(new GooBall(this.x, this.y - 10, Math.cos(a + o) * 95, Math.sin(a + o) * 95, 'molten')));
      AudioSys.sfx('spit');
    }
    this.pourT -= dt;
    if (this.pourT <= 0) {
      this.pourT = this.phase2 ? 3.2 : 4.6;
      this.pours.push({ x: p.x, t: 0 });
      if (this.phase2) this.pours.push({ x: U.clamp(p.x + U.pick([-48, 48]), this.x - 140, this.x + 140), t: 0 });
      AudioSys.sfx('charge');
    }
    for (const c of this.pours) {
      c.t += dt;
      if (c.t > 0.9 && c.t < 1.5 && Math.abs(p.x - c.x) < 10 && p.y > this.y) p.hurt(2, c.x, p.y - 10);
      if (c.t > 0.9 && c.t < 0.95) { AudioSys.sfx('slam'); Game.shake(0.15, 2); }
    }
    this.pours = this.pours.filter(c => c.t < 1.5);
  }
  draw(ctx, cx, cy) {
    const top = Game.room.ry * 176;
    for (const c of this.pours) {
      const x = Math.round(c.x - cx);
      if (c.t < 0.9) { if (Math.floor(c.t * 14) % 2) { ctx.fillStyle = 'rgba(255,60,40,0.35)'; ctx.fillRect(x - 10, Math.round(this.y - cy), 20, 176); } }
      else { const w = 18 + Math.sin(c.t * 40) * 2; ctx.fillStyle = 'rgba(255,128,32,0.85)'; ctx.fillRect(x - w / 2, Math.round(this.y - cy), w, 176); ctx.fillStyle = 'rgba(255,224,96,0.9)'; ctx.fillRect(x - 4, Math.round(this.y - cy), 8, 176); }
    }
    const f = Math.floor(this.t * 6) % 2;
    let spr = furnaceSprite(this.open > 0, this.phase2, f);
    if (this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2)) spr = Sprites.tint(spr, '#ffffff');
    ctx.drawImage(spr, Math.round(this.x - 36 - cx), Math.round(this.y - 54 - cy));
    // smoke
    if (Math.random() < 0.3) Game.particles.push({ x: this.x + U.pick([-22, 22]), y: top + 4, vx: U.rnd(-5, 5), vy: -12, g: 0, life: 0.8, max: 0.8, c: this.phase2 ? '#5a2a3a' : '#4a4a54', s: 3 });
  }
}

// ---------------------------------------------------------------- objects
class Peg extends TileObj {
  constructor(o) { super(o); this.key = 'peg_' + Game.mapKey + '_' + o.x + ',' + o.y; this.down = !!S.flags[this.key]; this.solid = !this.down; this.layer = this.down ? 0 : 1; }
  pound() {
    if (this.down) return;
    this.down = true; this.solid = false; this.layer = 0; S.flags[this.key] = true;
    AudioSys.sfx('push'); Game.dust(this.x, this.y);
  }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 16 - cy);
    if (this.down) { ctx.fillStyle = '#5a3a1e'; ctx.fillRect(px + 4, py + 6, 8, 6); ctx.fillStyle = '#8a5a2a'; ctx.fillRect(px + 5, py + 7, 6, 4); return; }
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px + 3, py + 1, 10, 15);
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(px + 4, py + 4, 8, 11); ctx.fillStyle = '#c08a4a'; ctx.fillRect(px + 4, py + 2, 8, 3); ctx.fillStyle = '#e0b070'; ctx.fillRect(px + 5, py + 2, 6, 1);
    ctx.fillStyle = '#6a4423'; ctx.fillRect(px + 10, py + 5, 2, 10);
  }
}
class Lever extends TileObj {
  constructor(o) { super(o); this.solid = true; this.hb = { x: -6, y: -12, w: 12, h: 11 }; this.anim = S.flags[o.id] ? 1 : 0; this.cd = 0; }
  hit(kind) {
    if (this.cd > 0) return;
    if (this.o.heavy && kind !== 'hammer') { AudioSys.sfx('clank'); this.cd = 0.3; if (!S.flags.heavyHint) { S.flags.heavyHint = true; UI.toast('This lever is rusted solid. It needs a heavier blow.', 'obj'); } return; }
    if (this.o.brake && S.flags[this.o.id]) return;
    S.flags[this.o.id] = !S.flags[this.o.id]; this.cd = 0.4;
    AudioSys.sfx('switch'); Game.burst(this.x, this.y - 10, '#ffd040', 5);
    if (this.o.msg) UI.toast(this.o.msg, 'obj');
  }
  update(dt) { this.cd -= dt; this.anim = U.approach(this.anim, S.flags[this.o.id] ? 1 : 0, dt * 6); }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - cx), py = Math.round(this.y - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 7, py - 6, 14, 6);
    ctx.fillStyle = this.o.heavy ? '#7a4a2a' : '#5a5e68'; ctx.fillRect(px - 6, py - 5, 12, 4);
    const a = -2.3 + this.anim * 1.6;
    ctx.strokeStyle = '#140a1c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py - 4); ctx.lineTo(px + Math.cos(a) * 11, py - 4 + Math.sin(a) * 11); ctx.stroke();
    ctx.strokeStyle = '#b0b6c4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py - 4); ctx.lineTo(px + Math.cos(a) * 10, py - 4 + Math.sin(a) * 10); ctx.stroke();
    ctx.fillStyle = this.anim > 0.5 ? '#40e070' : '#ff4040'; ctx.fillRect(Math.round(px + Math.cos(a) * 11) - 2, Math.round(py - 4 + Math.sin(a) * 11) - 2, 4, 4);
  }
}
class Vent extends TileObj {
  constructor(o) { super(o); this.layer = 0; this.period = o.period || 3.2; this.phase = o.phase || 0; this.state = 'off'; this.hitCd = 0; }
  update(dt) {
    const t = (Game.time + this.phase) % this.period;
    const on = this.o.on || 1.1;
    this.state = t < on ? 'on' : t > this.period - 0.55 ? 'warn' : 'off';
    if (this.state === 'on') {
      if (Math.random() < 0.6) Game.particles.push({ x: this.x + U.rnd(-5, 5), y: this.y - 4, vx: U.rnd(-6, 6), vy: U.rnd(-70, -40), g: 0, life: U.rnd(0.25, 0.45), max: 0.45, c: U.pick(['#ffffff', '#e0e8f0', '#c8d0dc']), s: 3 });
      const r = { x: this.tx * TILE + 2, y: this.ty * TILE + 2, w: 12, h: 12 };
      if (U.overlap(r, Game.player.box())) Game.player.hurt(1, this.x, this.y + 4);
    } else if (this.state === 'warn' && Math.random() < 0.25) Game.particles.push({ x: this.x + U.rnd(-4, 4), y: this.y - 4, vx: 0, vy: -15, g: 0, life: 0.3, max: 0.3, c: '#c8d0dc', s: 2 });
  }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 16 - cy);
    ctx.fillStyle = '#22262e'; ctx.fillRect(px + 1, py + 1, 14, 14);
    ctx.fillStyle = this.state === 'warn' ? '#a06030' : '#4a5060';
    for (let y = 3; y < 14; y += 3) ctx.fillRect(px + 3, py + y, 10, 1);
  }
}
class BossDoor extends TileObj {
  constructor(o) { super(o); this.hb = { x: -8, y: -16, w: o.w * TILE, h: o.h * TILE }; this.opened = !!S.flags['door_' + o.id]; this.solid = !this.opened; this.interactive = !this.opened; }
  tryUnlock(bump) {
    if (this.opened) return false;
    if (!S.keys[Game.mapId + '_boss']) { if (!bump) Dialogue.start([N('A massive door, sealed with a gear-shaped lock. It needs the Factory Pass.')]); return !bump; }
    this.opened = true; this.solid = false; this.interactive = false; S.flags['door_' + this.o.id] = true;
    AudioSys.sfx('unlock'); AudioSys.sfx('door'); Game.poof(this.x + 8, this.y, 12);
    return true;
  }
  interact() { return this.tryUnlock(false); }
  draw(ctx, cx, cy) {
    if (this.opened) return;
    const px = Math.round(this.tx * TILE - cx), py = Math.round(this.ty * TILE - cy), w = this.o.w * TILE, h = this.o.h * TILE;
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px, py, w, h);
    ctx.fillStyle = '#6a3a2a'; ctx.fillRect(px + 1, py + 1, w - 2, h - 2);
    for (let x = 2; x < w; x += 6) { ctx.fillStyle = '#e0c030'; ctx.fillRect(px + x, py + 1, 3, h - 2); }
    ctx.fillStyle = '#4a5060'; ctx.beginPath(); ctx.arc(px + w / 2, py + h / 2, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#c070ff'; ctx.fillRect(px + w / 2 - 1, py + h / 2 - 3, 2, 6);
  }
}
class Cart extends Block {
  constructor(o) {
    super(o);
    const saved = S.flags['cart_' + o.id];
    if (saved) { const [tx, ty] = saved.split(',').map(Number); this.tx = tx; this.ty = ty; this.x = tx * TILE + 8; this.y = ty * TILE + 16; }
  }
  push(dir) {
    if (this.move) return false;
    if (!S.flags[this.o.brake]) { if (!this.warned) { this.warned = true; UI.toast('The cart\'s brakes are locked. Find the brake lever.', 'obj'); } AudioSys.sfx('error'); return false; }
    const d = U.dirVec[dir];
    if (Game.map.tile(this.tx + d.x, this.ty + d.y) !== 'I') { AudioSys.sfx('clank'); return false; }
    const ok = super.push(dir);
    if (ok) S.flags['cart_' + this.o.id] = this.tx + ',' + this.ty;
    return ok;
  }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 16 - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px, py + 2, 16, 13);
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(px + 1, py + 3, 14, 9); ctx.fillStyle = '#a0602a'; ctx.fillRect(px + 1, py + 3, 14, 2);
    ctx.fillStyle = '#4a4a54'; ctx.fillRect(px + 2, py + 5, 12, 5); ctx.fillStyle = '#8a8a94'; ctx.fillRect(px + 3, py + 5, 4, 2);
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(px + 2, py + 12, 4, 3); ctx.fillRect(px + 10, py + 12, 4, 3);
  }
}
class Valve extends TileObj {
  constructor(o) { super(o); this.solid = true; this.hb = { x: -7, y: -13, w: 14, h: 12 }; this.hot = false; this.vented = false; this.t = 0; this.heatT = 0; }
  heat(t) { this.hot = true; this.vented = false; this.heatT = t; }
  reset() { this.hot = false; this.vented = false; }
  hit(kind) {
    const boss = Game.ents.find(e => e instanceof Grindgut && !e.dead);
    if (!boss || !this.hot) { AudioSys.sfx('clank'); return; }
    if (kind !== 'hammer') { AudioSys.sfx('clank'); if (!S.flags.valveHint) { S.flags.valveHint = true; UI.toast('The valve wheel won\'t turn. Maybe hit it HARDER.', 'obj'); } return; }
    this.hot = false; this.vented = true;
    AudioSys.sfx('slam'); AudioSys.sfx('splash');
    for (let i = 0; i < 16; i++) Game.particles.push({ x: this.x, y: this.y - 10, vx: U.rnd(-40, 40), vy: U.rnd(-80, -20), g: 0, life: 0.6, max: 0.6, c: '#ffffff', s: 3 });
    boss.onVent();
  }
  update(dt) {
    this.t += dt;
    if (this.hot) {
      this.heatT -= dt;
      if (Math.random() < 0.15) Game.particles.push({ x: this.x + U.rnd(-3, 3), y: this.y - 14, vx: 0, vy: -20, g: 0, life: 0.4, max: 0.4, c: '#ffd0a0', s: 2 });
      if (this.heatT <= 0) {   // overpressure: scalding burst, then it cools
        this.hot = false;
        AudioSys.sfx('slam');
        for (let i = 0; i < 20; i++) { const a = Math.random() * 6.28; Game.particles.push({ x: this.x, y: this.y - 8, vx: Math.cos(a) * 70, vy: Math.sin(a) * 50, g: 0, life: 0.5, max: 0.5, c: '#ffffff', s: 3 }); }
        if (U.dist(this.x, this.y, Game.player.x, Game.player.y) < 28) Game.player.hurt(1, this.x, this.y - 8);
      }
    }
  }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - cx), py = Math.round(this.y - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 6, py - 12, 12, 12);
    ctx.fillStyle = this.vented ? '#4a8a6a' : this.hot ? (Math.floor(this.t * 8) % 2 ? '#ff4030' : '#c03020') : '#5a5e68';
    ctx.fillRect(px - 5, py - 11, 10, 10);
    ctx.strokeStyle = '#e0c030'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py - 6, 4, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#e0c030'; ctx.fillRect(px - 1, py - 10, 2, 8); ctx.fillRect(px - 4, py - 7, 8, 2);
  }
}
class Jukebox extends TileObj {
  constructor(o) { super(o); this.solid = true; this.interactive = true; this.t = 0; this.hb = { x: -8, y: -14, w: 16, h: 14 }; }
  update(dt) { this.t += dt; }
  interact() { Dialogue.start(THINGS[this.o.talk]()); return true; }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 16 - cy);
    const on = this.o.isOn ? this.o.isOn() : true;
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px, py - 8, 16, 24);
    ctx.fillStyle = '#7a2a5a'; ctx.fillRect(px + 1, py - 7, 14, 22); ctx.fillStyle = '#c04a8a'; ctx.fillRect(px + 2, py - 6, 12, 8);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = on ? ['#ffd040', '#40e0d0', '#ff6080', '#c070ff'][(i + Math.floor(this.t * 6)) % 4] : '#3a2a3a'; ctx.fillRect(px + 3 + i * 3, py + 5, 2, 6); }
    if (on && Math.floor(this.t * 3) % 2) Font.draw(ctx, '♪', px + 16, py - 12 - Math.floor(this.t * 6) % 4, '#ffd040');
  }
}

class Poster extends Sign {
  interact() {
    const k = 'poster_' + this.o.id;
    const first = !S.flags[k];
    S.flags[k] = true;
    const steps = this.o.text.split('\n').map(t => N(t));
    if (first && Quests.active('s_posters')) steps.push({ fn: () => { const n = ['p1', 'p2', 'p3'].filter(p => S.flags['poster_' + p]).length; UI.toast('Incantation posters read: ' + n + '/3', 'obj'); } });
    Dialogue.start(steps);
    return true;
  }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 16 - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px + 1, py - 9, 14, 19); ctx.fillRect(px + 7, py + 9, 2, 7);
    ctx.fillStyle = '#4a3a2a'; ctx.fillRect(px + 7, py + 9, 2, 7);
    ctx.fillStyle = '#e8e0c0'; ctx.fillRect(px + 2, py - 8, 12, 17);
    ctx.fillStyle = '#c03030'; ctx.fillRect(px + 3, py - 7, 10, 3);
    ctx.fillStyle = '#9a4ad0'; ctx.fillRect(px + 5, py - 2, 6, 5); ctx.fillStyle = '#ffd040'; ctx.fillRect(px + 7, py - 1, 2, 3);
    ctx.fillStyle = '#3a3a3a'; ctx.fillRect(px + 3, py + 5, 10, 1); ctx.fillRect(px + 3, py + 7, 7, 1);
    if (S.flags['poster_' + this.o.id]) { ctx.fillStyle = '#40e070'; ctx.fillRect(px + 12, py - 9, 3, 3); }
  }
}
Object.assign(ENEMY_TYPES, { gearbot: Gearbot, rustrat: RustRat, turret: Turret, klank: ForemanKlank, grindgut: Grindgut });
Object.assign(OBJECT_TYPES, { poster: Poster, peg: Peg, lever: Lever, vent: Vent, bossdoor: BossDoor, cart: Cart, valve: Valve, jukebox: Jukebox });
