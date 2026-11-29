'use strict';
/* =========================================================================
   GULEP DIMENSION ENTITIES (Stage 6)
   Shift Pads, the East Road slick, Gulep-only enemies and the Slick Heart.
   ========================================================================= */

// Shift Pad: the only places you can cross INTO the Gulep Dimension.
class ShiftPad extends TileObj {
  constructor(o) { super(o); this.layer = 0; this.t = Math.random() * 6; }
  under(p) { return U.overlap({ x: this.tx * TILE + 3, y: this.ty * TILE + 3, w: 10, h: 10 }, p.box()); }
  update(dt) { this.t += dt; }
  draw(ctx, cx, cy) {
    const x = Math.round(this.tx * TILE + 8 - cx), y = Math.round(this.ty * TILE + 8 - cy), t = this.t;
    const gulep = Game.map.world === 'gulep';
    if (gulep) {   // a faint seam showing where the pad is on the other side
      ctx.fillStyle = 'rgba(64,224,208,' + (0.35 + Math.sin(t * 3) * 0.15) + ')';
      for (let i = 0; i < 8; i++) { const a = t * 0.8 + i * Math.PI / 4; ctx.fillRect(x + Math.round(Math.cos(a) * 6), y + Math.round(Math.sin(a) * 4), 1, 1); }
      return;
    }
    ctx.fillStyle = '#2a1040'; ctx.beginPath(); ctx.ellipse(x, y, 8, 6, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#7a2ab0'; ctx.beginPath(); ctx.ellipse(x, y, 7, 5, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#2a1040'; ctx.beginPath(); ctx.ellipse(x, y, 5, 3.5, 0, 0, 6.29); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = t * 1.5 + i * Math.PI / 3;
      ctx.fillStyle = i % 2 ? '#40e0d0' : '#e4b8ff';
      ctx.fillRect(x + Math.round(Math.cos(a) * 6) - 1, y + Math.round(Math.sin(a) * 4.5), 2, 1);
    }
    if (Math.floor(t * 4) % 3 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y - 2 - Math.floor(t * 8) % 6, 1, 2); }
    if (this.under(Game.player) && S.items.shifter && !Dialogue.active) {
      const label = (Input.isTouch() ? 'ITEM' : 'Q') + ': SHIFT';
      const w = Font.width(label) + 6;
      ctx.fillStyle = 'rgba(12,8,24,0.8)'; ctx.fillRect(x - w / 2, y - 34, w, 11);
      Font.draw(ctx, label, x, y - 32, '#e4b8ff', { align: 'center' });
    }
  }
}

// The living goo wall blocking the East Road (ordinary world).
class Slick extends TileObj {
  constructor(o) {
    super(o);
    this.solid = true; this.interactive = true; this.t = 0;
    this.hb = { x: -8, y: -16, w: o.w * TILE, h: o.h * TILE };
  }
  get sortY() { return this.ty * TILE + this.o.h * TILE; }
  update(dt) { this.t += dt; }
  interact() { Dialogue.start(THINGS.slick()); return true; }
  draw(ctx, cx, cy) {
    const x0 = Math.round(this.tx * TILE - cx), y0 = Math.round(this.ty * TILE - cy), w = this.o.w * TILE, h = this.o.h * TILE, t = this.t;
    for (let y = 0; y < h; y += 2) {
      const wob = Math.sin(t * 3 + y * 0.25) * 2;
      ctx.fillStyle = y % 6 === 0 ? '#9a4ad0' : '#7a2ab0';
      ctx.fillRect(x0 - 2 + wob, y0 + y, w + 4 - wob * 2, 2);
    }
    ctx.fillStyle = '#5a1a80'; ctx.fillRect(x0 + 2, y0 + h - 4, w - 4, 4);
    for (let i = 0; i < 6; i++) {
      const by = (h - ((t * 14 + i * 11) % h)), bx = (i * 7) % (w - 4) + 2;
      ctx.fillStyle = '#e4b8ff'; ctx.fillRect(x0 + bx, y0 + by, 2, 2);
    }
    // eyes that follow Yves
    const p = Game.player, ex = U.clamp((p.x - (this.tx * TILE + w / 2)) / 60, -1, 1), ey = U.clamp((p.y - (this.ty * TILE + h / 2)) / 60, -1, 1);
    [[8, 18], [22, 30], [10, 46]].forEach(([x, y], i) => {
      if (Math.sin(t * 0.7 + i * 2) > 0.92) { ctx.fillStyle = '#3a0a58'; ctx.fillRect(x0 + x - 3, y0 + y, 7, 1); return; }
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 + x - 3, y0 + y - 2, 7, 5);
      ctx.fillStyle = '#1a0a2a'; ctx.fillRect(x0 + x - 1 + Math.round(ex * 2), y0 + y - 1 + Math.round(ey), 3, 3);
    });
  }
}

// Resonance crystal: strike both within a few seconds to open the Slick Heart.
class ResCrystal extends Crystal {
  constructor(o) { super(o); this.lit = 0; }
  heart() { return Game.ents.find(e => e instanceof SlickHeart && !e.dead); }
  hit() {
    const h = this.heart();
    if (!h || h.open > 0 || h.state === 'dying') { AudioSys.sfx('clank'); return; }
    this.lit = 4.5;
    AudioSys.sfx('switch'); Game.burst(this.x, this.y - 8, '#80c0ff', 8);
    const all = Game.ents.filter(e => e instanceof ResCrystal);
    if (all.every(c => c.lit > 0)) h.openUp();
  }
  update(dt) {
    if (this.lit > 0) {
      const before = this.lit;
      this.lit = Math.max(0, this.lit - dt);
      const h = this.heart();
      if (h && h.open > 0) this.lit = Math.max(this.lit, 0.01);
      if (this.lit > 0 && Math.floor(before) !== Math.floor(this.lit)) AudioSys.sfx('tick');
    }
  }
  draw(ctx, cx, cy) {
    const spr = Sprites.object('crystal', this.lit > 0 ? 1 : 0);
    const flick = this.lit > 0 && this.lit < 1.5 && Math.floor(Game.time * 10) % 2;
    ctx.drawImage(flick ? Sprites.object('crystal', 0) : spr, Math.round(this.x - 8 - cx), Math.round(this.y - 16 - cy));
  }
}

// Wisp: drifts, fades out (invulnerable) and then dashes at you.
class Wisp extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 2, dmg: 1, hb: { x: -5, y: -14, w: 10, h: 10 } });
    this.fly = true; this.boomKills = false; this.state = 'drift'; this.st = U.rnd(1, 2.5); this.v = { x: 0, y: 0 }; this.trailPts = [];
  }
  canHurt() { return this.state !== 'fade'; }
  hurt(dmg, sx, sy, kind) { if (this.state === 'fade') return false; return super.hurt(dmg, sx, sy, kind); }
  boomHit(b) { if (this.state === 'fade') return; super.boomHit(b); }
  update(dt) {
    this.base(dt);
    this.trailPts.push({ x: this.x, y: this.y }); if (this.trailPts.length > 6) this.trailPts.shift();
    if (this.kb.t > 0 || this.stunT > 0) return;
    this.st -= dt;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    if (this.state === 'drift') {
      const a = this.t * 0.9;
      Game.move(this, Math.cos(a) * 20 * dt, Math.sin(a * 1.3) * 20 * dt, { fly: true });
      if (this.st <= 0 && d < 130) { this.state = 'fade'; this.st = 1.3; }
      else if (this.st <= 0) this.st = 1;
    } else if (this.state === 'fade') {
      const a = Math.atan2(p.y - this.y, p.x - this.x);
      Game.move(this, Math.cos(a) * 30 * dt, Math.sin(a) * 30 * dt, { fly: true });
      if (this.st <= 0) { this.state = 'warn'; this.st = 0.35; this.v = { x: Math.cos(a), y: Math.sin(a) }; }
    } else if (this.state === 'warn') {
      if (this.st <= 0) { this.state = 'dash'; this.st = 0.5; const a = Math.atan2(p.y - this.y, p.x - this.x); this.v = { x: Math.cos(a), y: Math.sin(a) }; AudioSys.sfx('roll'); }
    } else if (this.state === 'dash') {
      const r = Game.move(this, this.v.x * 150 * dt, this.v.y * 150 * dt, { fly: true });
      if (this.st <= 0 || r.hitX || r.hitY) { this.state = 'drift'; this.st = U.rnd(1.5, 2.5); }
    }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 6);
    const fade = this.state === 'fade';
    ctx.globalAlpha = fade ? 0.25 : 1;
    this.trailPts.forEach((q, i) => { ctx.fillStyle = 'rgba(64,224,208,' + (i / 12) + ')'; ctx.fillRect(Math.round(q.x - cx) - 1, Math.round(q.y - cy) - 12, 3, 3); });
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy - 12 + Math.sin(this.t * 4) * 2);
    const warn = this.state === 'warn' && Math.floor(this.t * 20) % 2;
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 5, y - 4, 10, 8); ctx.fillRect(x - 4, y - 5, 8, 10);
    ctx.fillStyle = this.flash > 0 || warn ? '#ffffff' : '#30b0b0'; ctx.fillRect(x - 4, y - 3, 8, 6); ctx.fillRect(x - 3, y - 4, 6, 8);
    ctx.fillStyle = '#a0fff0'; ctx.fillRect(x - 3, y - 3, 3, 2);
    ctx.fillStyle = '#1a0a2a'; ctx.fillRect(x - 2, y, 1, 2); ctx.fillRect(x + 1, y, 1, 2);
    ctx.globalAlpha = 1;
    if (this.stunT > 0) for (let i = 0; i < 3; i++) { const a = Game.time * 5 + i * 2.1; ctx.fillStyle = '#ffe060'; ctx.fillRect(Math.round(x + Math.cos(a) * 7), y - 8, 2, 2); }
  }
}

// Echo Slime: a tougher Gulep slime that splits in two when destroyed.
class EchoSlime extends Slime {
  constructor(x, y) { super(x, y, false); this.hp = this.maxHp = 3; this.drops = 'common'; }
  die() {
    super.die();
    Game.add(new Slime(this.x - 8, this.y, true)); Game.add(new Slime(this.x + 8, this.y, true));
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 12);
    this.drawSpr(ctx, Sprites.creature(this.state === 'hop' ? 'slimeB' : 'slimeA', Sprites.PAL.slime2, 'slime2'), cx, cy, 16, 15);
  }
}

// ---------------------------------------------------------------------------
// BOSS — The Slick Heart. Armoured by a crystal shell; strike both resonance
// crystals within a few seconds to crack it open, then hit the core.
// ---------------------------------------------------------------------------
const HEART_SPR = {};
function heartSprite(open, angry, f) {
  const k = [open, angry, f].join();
  if (HEART_SPR[k]) return HEART_SPR[k];
  const b = new PixBuf(40, 36);
  const body = angry ? ['#5a0a30', '#8a1a50', '#c03a7a', '#ff8ac0'] : ['#3a0a50', '#6a1a80', '#9a3ac0', '#e4b8ff'];
  const r = f ? 15 : 14;
  for (let y = 0; y < 36; y++) for (let x = 0; x < 40; x++) {
    // two-lobed heart-ish mass
    const l1 = Math.hypot(x - 13, (y - 13) * 1.1), l2 = Math.hypot(x - 27, (y - 13) * 1.1);
    const tip = y > 12 && Math.abs(x - 20) < (34 - y) * 0.95;
    if (l1 < r - 2 || l2 < r - 2 || tip) {
      const sh = (x - 20) * -0.03 + (16 - y) * 0.05 + (U.hash(x, y) - 0.5) * 0.3;
      b.set(x, y, body[sh > 0.5 ? 3 : sh > 0.05 ? 2 : sh > -0.4 ? 1 : 0]);
    }
  }
  // veins
  for (let i = 0; i < 4; i++) b.line(20, 18, 6 + i * 9, 4 + (i % 2) * 22, body[0]);
  if (open) {
    b.circle(20, 17, 6, '#ffffff'); b.circle(20, 17, 5, '#ffd0f0'); b.circle(20, 17, 3, '#ff60c0'); b.set(18, 15, '#ffffff');
  } else {
    // crystal shell plates
    [[10, 9, 9, 13], [21, 9, 9, 13], [14, 20, 12, 8]].forEach(([x, y, w, h]) => { b.rect(x, y, w, h, '#30b0b0'); b.rect(x, y, w, 2, '#a0fff0'); b.rect(x + w - 1, y, 1, h, '#185a68'); });
    b.rect(19, 11, 2, 16, '#185a68');
  }
  b.outline();
  return (HEART_SPR[k] = b.canvas());
}
class SlickHeart extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 6, dmg: 2, hb: { x: -15, y: -26, w: 30, h: 24 } });
    this.boss = true; this.bossName = 'The Slick Heart'; this.open = 0; this.atk = 2.5; this.spawnT = 5; this.ang = 0; this.state = 'idle'; this.seen = false;
  }
  get phase2() { return this.hp <= 2; }
  canHurt() { return this.state !== 'dying'; }
  hurt(dmg, sx, sy) {
    if (this.state === 'dying') return false;
    if (this.open <= 0) {
      if (this.inv > 0) return false;
      this.inv = 0.3; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 14, '#a0fff0', 6);
      Game.player.knock(this.x, this.y - 12, 150);
      if (!S.flags.heartHint) { S.flags.heartHint = true; UI.toast('The shell is too hard... the crystals hum in time with it.', 'obj'); }
      return false;
    }
    const r = super.hurt(2, sx, sy);
    if (r && this.state !== 'dying') { this.open = 0; this.close(); AudioSys.sfx('roar'); Game.shake(0.3, 2); }
    return r;
  }
  boomHit() { AudioSys.sfx('clank'); }
  openUp() { this.open = 4.5; AudioSys.sfx('unlock'); AudioSys.jingle('puzzle'); Game.burst(this.x, this.y - 16, '#a0fff0', 14); Game.shake(0.2, 2); }
  close() { Game.ents.forEach(e => { if (e instanceof ResCrystal) e.lit = 0; }); }
  die() { this.state = 'dying'; this.st = 2.4; this.inv = 99; this.open = 0; AudioSys.sfx('roar'); }
  update(dt) {
    this.base(dt);
    this.kb.t = 0; this.stunT = 0;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    if (!this.seen && d < 110) { this.seen = true; Quests.obj('m6', 'heart'); if (!S.flags.heartBanner) { S.flags.heartBanner = true; UI.banner('THE SLICK HEART', 'Source of the East Road goo'); } }
    if (this.state === 'dying') {
      this.st -= dt;
      if (Math.random() < 0.5) Game.burst(this.x + U.rnd(-16, 16), this.y - 16 + U.rnd(-12, 10), U.pick(['#ffffff', '#e4b8ff', '#40e0d0']), 4);
      if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 14, 26); Game.bossDefeated('slick', this); }
      return;
    }
    if (this.open > 0) { this.open -= dt; if (this.open <= 0) { this.close(); AudioSys.sfx('door'); } }
    if (d > 190) return;
    this.atk -= dt;
    if (this.atk <= 0) {
      this.atk = this.phase2 ? 1.5 : 2.3;
      const n = this.phase2 ? 8 : 5;
      this.ang += 0.45;
      for (let i = 0; i < n; i++) { const a = this.ang + i * Math.PI * 2 / n; Game.add(new GooBall(this.x + Math.cos(a) * 16, this.y - 12 + Math.sin(a) * 10, Math.cos(a) * 78, Math.sin(a) * 78)); }
      AudioSys.sfx('spit');
    }
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnT = this.phase2 ? 5 : 8;
      if (Game.ents.filter(e => e instanceof Slime && !e.dead).length < 3) { const a = Math.random() * 6.28; Game.add(new Slime(this.x + Math.cos(a) * 26, this.y + 6, true)); Game.poof(this.x, this.y, 4); }
    }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 30);
    const beat = Math.sin(this.t * (this.phase2 ? 9 : 6));
    const s = 1 + Math.max(0, beat) * 0.07;
    let spr = heartSprite(this.open > 0, this.phase2, beat > 0.3 ? 1 : 0);
    if (this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2)) spr = Sprites.tint(spr, '#ffffff');
    const w = 40 * s, h = 36 * s;
    ctx.drawImage(spr, Math.round(this.x - w / 2 - cx), Math.round(this.y - h - cy + 4), Math.round(w), Math.round(h));
    // goo tendrils feeding west toward the ordinary-world slick
    ctx.fillStyle = '#7a2ab0';
    for (let i = 0; i < 6; i++) { const tx = this.x - 18 - i * 6, ty = this.y - 6 + Math.sin(this.t * 3 + i) * 3; ctx.fillRect(Math.round(tx - cx), Math.round(ty - cy), 4, 2); }
    if (this.open > 0 && this.open < 1.5 && Math.floor(Game.time * 8) % 2) Font.draw(ctx, '!', this.x - cx, this.y - cy - 44, '#ff6070', { align: 'center' });
  }
}

Object.assign(ENEMY_TYPES, { wisp: Wisp, echoslime: EchoSlime, slickheart: SlickHeart });
Object.assign(OBJECT_TYPES, { shiftpad: ShiftPad, slick: Slick, rescrystal: ResCrystal });
