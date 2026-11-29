'use strict';
/* =========================================================================
   CHAPTER 7 — THE UNKNOWN & THE DIMENSION'S CORE (finale)
   Shadow Yves, Conduits, and the three-phase final boss: The Fold.
   ========================================================================= */

// ---------------------------------------------------------------- MINIBOSS: Shadow Yves
const SHADOW_LOOK = { id: 'shadowyves', skin: '#3a2a5a', hair: '#1a0a2a', hairStyle: 'spiky', shirt: '#5a1a7a', shirt2: '#40e0d0', pants: '#1a1030', shoes: '#0a0614', eye: '#ff60c0' };
class ShadowYves extends ForemanKlank {
  constructor(x, y) { super(x, y); this.hp = this.maxHp = 8; this.bossName = 'Shadow Yves'; this.hb = { x: -6, y: -12, w: 12, h: 12 }; this.dir = 'down'; this.fly = false; }
  get phase2() { return this.hp <= 4; }
  update(dt) {
    if (this.state === 'dying' && this.st - dt <= 0) { this.dead = true; Game.poof(this.x, this.y - 10, 18); Game.bossDefeated('core_mini', this); return; }
    // Shadow Yves is quick: double walking speed, short wind-ups
    if (this.state === 'walk') { const p = Game.player, a = Math.atan2(p.y - this.y, p.x - this.x); Game.move(this, Math.cos(a) * 30 * dt, Math.sin(a) * 30 * dt); this.dir = U.vecDir(p.x - this.x, p.y - this.y); }
    super.update(dt);
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 12);
    if (this.state === 'raise' && Math.floor(this.t * 12) % 2) { ctx.strokeStyle = 'rgba(255,96,192,0.85)'; ctx.beginPath(); ctx.ellipse(Math.round(this.target.x - cx), Math.round(this.target.y - cy), 34, 22, 0, 0, 6.29); ctx.stroke(); }
    const pose = this.state === 'raise' || this.state === 'slam' ? 'attack' : this.state === 'stuck' ? 'hurt' : 'stand';
    let spr = Sprites.humanoid(SHADOW_LOOK, this.dir, this.state === 'walk' ? [1, 0, 2, 0][Math.floor(this.t * 8) % 4] : 0, pose);
    if (this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2)) spr = Sprites.tint(spr, '#ffffff');
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    ctx.globalAlpha = 0.9; ctx.drawImage(spr, x - 12, y - 29, 24, 30); ctx.globalAlpha = 1;
    if (this.state === 'raise' || this.state === 'slam') { ctx.save(); ctx.translate(x + 6, y - 14); ctx.rotate(this.state === 'raise' ? -2 : 1.2); ctx.drawImage(Sprites.tint(BLADE, '#ff60c0'), -3, -3); ctx.restore(); }
  }
}

// ---------------------------------------------------------------- conduits (burn them with the Flame Projector)
class Conduit extends TileObj {
  constructor(o) { super(o); this.solid = true; this.hb = { x: -7, y: -14, w: 14, h: 13 }; this.burnt = false; this.t = Math.random() * 3; }
  hit(kind) {
    if (this.burnt) return;
    if (kind !== 'fire') { AudioSys.sfx('clank'); if (!S.flags.conduitHint) { S.flags.conduitHint = true; UI.toast('The conduit is wrapped in polyester. It would burn beautifully.', 'obj'); } return; }
    this.burnt = true; AudioSys.sfx('spit'); Game.burst(this.x, this.y - 10, '#ff8020', 10);
    const f = Game.ents.find(e => e instanceof TheFold && !e.dead); if (f) f.onConduit();
  }
  reset() { this.burnt = false; }
  update(dt) { this.t += dt; }
  draw(ctx, cx, cy) {
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 7, y - 26, 14, 26);
    ctx.fillStyle = this.burnt ? '#2a2a34' : '#8a3ab0'; ctx.fillRect(x - 6, y - 25, 12, 24);
    if (!this.burnt) { for (let i = 0; i < 3; i++) { ctx.fillStyle = '#40e0d0'; ctx.fillRect(x - 6, y - 22 + i * 7 + Math.floor(this.t * 6) % 2, 12, 1); } }
    else { ctx.fillStyle = '#ff8020'; if (Math.floor(this.t * 8) % 2) ctx.fillRect(x - 2, y - 28, 4, 3); }
  }
}
// FlameJet should also be able to burn conduits
(function () {
  const orig = FlameJet.prototype.update;
  FlameJet.prototype.update = function (dt) {
    orig.call(this, dt);
    if (this.dead) return;
    const b = this.box();
    for (const e of Game.ents) if (e instanceof Conduit && !e.burnt && U.overlap(b, e.box())) e.hit('fire');
  };
})();

// ---------------------------------------------------------------- FINAL BOSS: The Fold
//   Phase 1 (12-9): burn its three polyester conduits -> the cockpit opens -> strike Badman.
//   Phase 2 (8-5):  dodge the machine's hands; grapple the glowing cape-hook to yank him out -> strike.
//   Phase 3 (4-1):  the machine dissolves into the Fold itself, visible only by lantern light,
//                   while static carpet spreads across the floor (the Boots keep you safe).
class TheFold extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 12, dmg: 0, hb: { x: -24, y: -44, w: 48, h: 40 } });
    this.boss = true; this.bossName = 'Polyester Badman & The Big Switch-On'; this.state = 'intro'; this.st = 2; this.phase = 1;
    this.open = 0; this.hookT = 3; this.hookOpen = 0; this.atkT = 2; this.hands = []; this.slashes = []; this.home = { x, y }; this.vis = 0;
  }
  get phase2() { return this.phase >= 2; }
  canHurt() { return false; }
  conduits() { return Game.ents.filter(e => e instanceof Conduit); }
  onConduit() { if (this.phase === 1 && this.conduits().every(c => c.burnt)) { this.open = 4.5; AudioSys.sfx('roar'); AudioSys.jingle('puzzle'); Game.shake(0.3, 2); } }
  hookBox() { return { x: this.x - 8, y: this.y - 52, w: 16, h: 12 }; }
  grappleTarget(h) {
    if (this.phase !== 2 || this.hookOpen <= 0 || !U.overlap(h.box(), this.hookBox())) return false;
    this.hookOpen = 0; this.open = 4; AudioSys.sfx('roar'); Game.shake(0.4, 3); Game.burst(this.x, this.y - 46, '#40e0d0', 12);
    UI.toast('You yanked Badman out of the cockpit!', 'obj');
    return true;
  }
  get vulnerable() { return this.phase === 3 ? (Game.lanternOn && U.dist(this.x, this.y, Game.player.x, Game.player.y) < 130) : this.open > 0; }
  hurt(dmg, sx, sy, kind) {
    if (this.state !== 'fight') return false;
    if (!this.vulnerable) {
      if (this.inv > 0) return false;
      this.inv = 0.3; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 24, '#a0f0ff', 5);
      if (this.phase === 3 && !S.flags.foldHint) { S.flags.foldHint = true; UI.toast('Your blade passes through nothing. It can only be seen... in the right light.', 'obj'); }
      return false;
    }
    if (this.inv > 0) return false;
    this.hp -= this.phase === 3 ? 1 : 2; this.inv = this.phase === 3 ? 0.7 : 0.45; this.flash = 0.2; AudioSys.sfx('hit'); Game.burst(this.x, this.y - 24, '#ffffff', 8);
    if (this.hp <= 0) { this.die(); return true; }
    if (this.phase === 1 && this.hp <= 8) this.nextPhase(2);
    else if (this.phase === 2 && this.hp <= 4) this.nextPhase(3);
    return true;
  }
  nextPhase(n) {
    this.phase = n; this.open = 0; this.hookOpen = 0; this.state = 'shift'; this.st = 2;
    AudioSys.sfx('roar'); Game.shake(0.8, 4); Game.setVision(true); setTimeout(() => Game.setVision(false), 900);
    if (n === 2) {
      this.conduits().forEach(c => { c.dead = true; Game.poof(c.x, c.y - 10, 8); });
      this.hands = [new ColossusHand(this, -1), new ColossusHand(this, 1)]; this.hands.forEach(h => Game.add(h));
      UI.banner('PHASE II', 'The machine reaches for you');
    } else {
      this.hands.forEach(h => { h.dead = true; Game.poof(h.x, h.y - 8, 10); }); this.hands = [];
      UI.banner('PHASE III', 'The Fold');
      const r = Game.room; for (let y = r.ry * 11 + 3; y <= r.ry * 11 + 8; y += 2) for (let x = r.rx * 20 + 2; x <= r.rx * 20 + 17; x++) if (Game.map.tile(x, y) === '_') { Game.map.set(x, y, 'a'); Tiles.rebakeTile(Game.map, x, y); Game.map.anim.push({ tx: x, ty: y, ch: 'a' }); }
      if (!S.items.boots) UI.toast('The floor crackles with static!', 'obj');
    }
  }
  die() { this.state = 'dying'; this.st = 3.4; this.inv = 99; this.open = 0; this.slashes = []; AudioSys.sfx('roar'); AudioSys.playMusic('secret'); this.hands.forEach(h => h.dead = true); Game.ents.forEach(e => { if (e instanceof StaticDisc || e instanceof GooBall) e.dead = true; }); }
  update(dt) {
    this.base(dt); this.kb.t = 0; this.stunT = 0;
    this.st -= dt; this.inv = Math.max(0, this.inv);
    const p = Game.player;
    if (this.state === 'intro') { if (this.st <= 0) { this.state = 'fight'; AudioSys.sfx('roar'); } return; }
    if (this.state === 'shift') { if (this.st <= 0) this.state = 'fight'; return; }
    if (this.state === 'dying') {
      if (Math.random() < 0.6) Game.burst(this.x + U.rnd(-30, 30), this.y - 30 + U.rnd(-20, 16), U.pick(['#ffffff', '#c070ff', '#40e0d0', '#ffd040']), 4);
      if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 20, 34); Game.bossDefeated('final', this); }
      return;
    }
    if (this.open > 0) this.open -= dt;
    // phase-specific
    if (this.phase === 1 && this.open <= 0 && this.conduits().every(c => c.burnt)) this.conduits().forEach(c => c.reset());
    if (this.phase === 2) {
      if (this.hookOpen > 0) this.hookOpen -= dt;
      else if (this.open <= 0) { this.hookT -= dt; if (this.hookT <= 0) { this.hookOpen = 2.4; this.hookT = 3.5; AudioSys.sfx('charge'); } }
      this.handT = (this.handT || 2) - dt;
      if (this.handT <= 0) { this.handT = 2.2; const h = U.pick(this.hands); h && h.slam(); }
    }
    if (this.phase === 3) {
      // drift slowly; slash lines telegraphed across the arena
      const a = Math.atan2(p.y - this.y, p.x - this.x); this.x += Math.cos(a) * 14 * dt; this.y += Math.sin(a) * 10 * dt;
      const r = Game.room; this.x = U.clamp(this.x, r.rx * 320 + 50, r.rx * 320 + 270); this.y = U.clamp(this.y, r.ry * 176 + 50, r.ry * 176 + 120);
    }
    this.atkT -= dt;
    if (this.atkT <= 0) {
      this.atkT = this.phase === 3 ? 1.7 : this.phase === 2 ? 2.4 : 2.0;
      if (this.phase === 3) { this.slashes.push({ y: p.y, t: 0 }); AudioSys.sfx('charge'); }
      else { const a = Math.atan2(p.y - this.y, p.x - this.x); [-0.3, 0, 0.3].forEach(o => Game.add(new StaticDisc(this.x, this.y - 20, Math.cos(a + o) * 90, Math.sin(a + o) * 90))); AudioSys.sfx('spit'); }
    }
    for (const s of this.slashes) { s.t += dt; if (s.t > 0.9 && !s.hit) { s.hit = true; AudioSys.sfx('slam'); Game.shake(0.2, 2); if (Math.abs(p.y - s.y) < 10) p.hurt(2, p.x, s.y - 20); } }
    this.slashes = this.slashes.filter(s => s.t < 1.2);
  }
  get sortY() { return this.y - 60; }
  draw(ctx, cx, cy) {
    for (const s of this.slashes) {
      const y = Math.round(s.y - cy);
      if (s.t < 0.9) { if (Math.floor(s.t * 14) % 2) { ctx.fillStyle = 'rgba(255,96,192,0.3)'; ctx.fillRect(0, y - 8, VW, 16); } }
      else { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(0, y - 2, VW, 4); ctx.fillStyle = 'rgba(192,112,255,0.6)'; ctx.fillRect(0, y - 6, VW, 12); }
    }
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy), t = this.t;
    const flash = this.flash > 0 || (this.state === 'dying' && Math.floor(t * 20) % 2);
    if (this.phase === 3) {
      const seen = Game.lanternOn && U.dist(this.x, this.y, Game.player.x, Game.player.y) < 130;
      ctx.globalAlpha = seen ? 0.95 : 0.12;
      for (let i = 0; i < 14; i++) { const a = t * 2 + i * 0.45, r = 10 + (i % 5) * 4; ctx.fillStyle = i % 2 ? '#c070ff' : '#40e0d0'; ctx.fillRect(Math.round(x + Math.cos(a) * r) - 2, Math.round(y - 26 + Math.sin(a) * r * 0.7) - 2, 4, 4); }
      ctx.fillStyle = flash ? '#ffffff' : '#1a0a2a'; ctx.beginPath(); ctx.arc(x, y - 26, 10, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 5, y - 28, 3, 3); ctx.fillRect(x + 2, y - 28, 3, 3);
      ctx.globalAlpha = 1;
      return;
    }
    // the Big Switch-On machine
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 34, y - 56, 68, 54);
    ctx.fillStyle = flash ? '#ffffff' : '#c8c8e0'; ctx.fillRect(x - 33, y - 55, 66, 52);
    ctx.fillStyle = '#8a3ab0'; ctx.fillRect(x - 33, y - 20, 66, 6); ctx.fillStyle = '#40e0d0'; ctx.fillRect(x - 33, y - 55, 66, 3);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#ff60c0', '#40e0d0', '#ffd040'][(i + Math.floor(t * 5)) % 3]; ctx.fillRect(x - 28 + i * 12, y - 12, 8, 4); }
    Font.draw(ctx, 'SWITCH-ON', x, y - 18, '#2a1a3a', { align: 'center' });
    // cockpit
    const open = this.open > 0;
    ctx.fillStyle = open ? '#9ad8ff' : '#5a5a6a'; ctx.fillRect(x - 14, y - 50, 28, 26);
    if (open) { ctx.drawImage(Sprites.humanoid(LOOKS.badman, 'down', 0, 'hurt'), x - 12, y - 52, 24, 30); }
    else { for (let i = 0; i < 4; i++) { ctx.fillStyle = '#4a4a5a'; ctx.fillRect(x - 14, y - 48 + i * 6, 28, 2); } }
    // cape hook (phase 2)
    if (this.phase === 2) {
      const hb = this.hookBox(), on = this.hookOpen > 0;
      ctx.fillStyle = on ? (Math.floor(t * 10) % 2 ? '#ffffff' : '#40e0d0') : '#5a3a7a'; ctx.fillRect(Math.round(hb.x - cx), Math.round(hb.y - cy), hb.w, hb.h);
      if (on) Font.draw(ctx, '!', x, y - 66, '#ffd040', { align: 'center' });
    }
  }
}

Object.assign(ENEMY_TYPES, { shadowyves: ShadowYves, thefold: TheFold });
Object.assign(OBJECT_TYPES, { conduit: Conduit });
