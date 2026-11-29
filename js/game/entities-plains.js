'use strict';
/* =========================================================================
   CHAPTER 4 — THE GULEP PLAINS & THE GULEP TEMPLE
   Grappling Device, grapple posts, the Twin Wardens and the Hymn Colossus.
   ========================================================================= */

// ---------------------------------------------------------------- grapple
class Post extends TileObj {
  constructor(o) { super(o); this.solid = true; this.hb = { x: -5, y: -8, w: 10, h: 8 }; }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - cx), py = Math.round(this.y - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 5, py - 15, 10, 15);
    ctx.fillStyle = '#9a8a7a'; ctx.fillRect(px - 4, py - 14, 8, 13); ctx.fillStyle = '#bcac98'; ctx.fillRect(px - 4, py - 14, 3, 13);
    ctx.fillStyle = '#e0c030'; ctx.fillRect(px - 3, py - 17, 6, 3); ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 1, py - 16, 2, 1);
  }
}
class Hook extends Ent {
  constructor(p) {
    super(p.x, p.y - 8);
    this.p = p; this.dir = p.dir; this.v = U.dirVec[p.dir]; this.dist = 0; this.max = 150;
    this.state = 'out'; this.layer = 2; this.hb = { x: -3, y: -3, w: 6, h: 6 }; this.carry = null; this.target = null;
    AudioSys.sfx('boomerang');
  }
  update(dt) {
    const p = this.p;
    if (this.state === 'out') {
      const step = 290 * dt;
      this.x += this.v.x * step; this.y += this.v.y * step; this.dist += step;
      const b = this.box();
      for (const e of Game.ents) {
        if (e.dead || e === p || e === this) continue;
        if (e instanceof Post && U.overlap(b, { x: e.tx * TILE + 2, y: e.ty * TILE - 4, w: 12, h: 20 })) { this.state = 'pull'; this.target = e; AudioSys.sfx('clank'); Game.burst(this.x, this.y, '#ffe060', 4); return; }
        if (e.grappleTarget && e.grappleTarget(this)) { this.state = 'back'; return; }
        if (e.enemy && !e.boss && Game.inActiveRoom(e) && U.overlap(b, e.box())) { e.boomHit(this); this.state = 'back'; return; }
        if (e instanceof Pickup && !e.carried && Game.revealed(e) && U.overlap(b, { x: e.x - 7, y: e.y - 18, w: 14, h: 20 })) { e.carried = this; this.carry = e; this.state = 'back'; return; }
      }
      if (Game.projBlocked(this.x, this.y)) { this.state = 'back'; AudioSys.sfx('clank'); Game.burst(this.x, this.y, '#ffffff', 3); return; }
      if (this.dist >= this.max) this.state = 'back';
    } else if (this.state === 'back') {
      const tx = p.x, ty = p.y - 8, d = U.dist(this.x, this.y, tx, ty);
      if (d < 8) { this.finish(); return; }
      const sp = 330 * dt;
      this.x += (tx - this.x) / d * Math.min(sp, d); this.y += (ty - this.y) / d * Math.min(sp, d);
      if (this.carry) { this.carry.x = this.x; this.carry.y = this.y + 6; }
    } else if (this.state === 'pull') {
      const t = this.target, v = this.v;
      const gx = t.x - v.x * 16, gy = v.y < 0 ? t.y + 9 : v.y > 0 ? t.y - 12 : t.y - 4;
      const d = U.dist(p.x, p.y, gx, gy);
      if (d < 4) {
        p.x = gx; p.y = gy;
        for (let i = 0; i < 64 && Game.blocked(p.box(), p); i++) { p.x -= v.x; p.y -= v.y; }
        this.finish();
        return;
      }
      const sp = 250 * dt;
      p.x += (gx - p.x) / d * Math.min(sp, d); p.y += (gy - p.y) / d * Math.min(sp, d);
      p.invuln = Math.max(p.invuln, 0.1);
    }
  }
  finish() {
    this.dead = true; this.p.hook = null;
    if (this.p.state === 'grapple') this.p.state = 'normal';
    if (this.carry) { const c = this.carry; c.carried = null; c.collect(); }
  }
  get sortY() { return this.y + 30; }
  draw(ctx, cx, cy) {
    const hx = Math.round(this.p.x - cx), hy = Math.round(this.p.y - 8 - cy), x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    const n = Math.max(1, Math.floor(U.dist(hx, hy, x, y) / 4));
    ctx.fillStyle = '#c8ccd8';
    for (let i = 0; i < n; i++) ctx.fillRect(Math.round(hx + (x - hx) * i / n), Math.round(hy + (y - hy) * i / n), 2, 2);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 3, y - 3, 7, 7);
    ctx.fillStyle = '#e0c030'; ctx.fillRect(x - 2, y - 2, 5, 5); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 2, 1, 1);
  }
}

// ---------------------------------------------------------------- MINIBOSS: the Twin Wardens (one in each world)
function wardenSprite(pose, f, hurt) {
  return icached('wd' + pose + f + hurt, () => {
    const b = new PixBuf(40, 40);
    const st = hurt ? '#e0d8d0' : '#9a8a7a', dk = '#6a5a4a', y0 = f ? 1 : 0;
    b.rect(11, 32, 7, 7, dk); b.rect(22, 32, 7, 7, dk);
    b.rect(10, 15 + y0, 20, 18, st); b.rect(10, 15 + y0, 20, 2, '#bcac98'); b.rect(28, 15 + y0, 2, 18, dk);
    b.rect(16, 19 + y0, 8, 8, '#5a3a7a'); b.rect(18, 21 + y0, 4, 4, pose === 'stuck' ? '#ff60c0' : '#c070ff');
    b.rect(13, 4 + y0, 14, 11, st); b.rect(11, 2 + y0, 3, 6, dk); b.rect(26, 2 + y0, 3, 6, dk); b.rect(13, 4 + y0, 14, 2, '#bcac98');
    b.rect(15, 9 + y0, 10, 3, '#2a1a2a'); b.rect(16, 10 + y0, 2, 1, '#c070ff'); b.rect(22, 10 + y0, 2, 1, '#c070ff');
    b.rect(4, 17 + y0, 6, 12, st); b.rect(2, 20 + y0, 8, 10, '#7a6a8a'); b.rect(3, 21 + y0, 2, 8, '#9a8aaa');
    if (pose === 'raise') { b.rect(31, 3, 5, 14, dk); b.rect(29, 0, 9, 6, st); }
    else if (pose === 'slam' || pose === 'stuck') { b.rect(31, 20, 5, 10, dk); b.rect(29, 30, 9, 8, st); }
    else { b.rect(31, 17 + y0, 5, 11, dk); b.rect(30, 27 + y0, 8, 6, st); }
    b.outline();
    return b.canvas();
  });
}
class Warden extends ForemanKlank {
  get phase2() { return this.hp <= 2; }
  constructor(x, y) { super(x, y); this.hp = this.maxHp = 4; this.bossName = 'Warden of the ' + (S.world === 'gulep' ? 'Dreaming' : 'Waking') + ' World'; this.wworld = S.world; }
  update(dt) {
    if (this.state === 'dying' && this.st - dt <= 0) { this.dead = true; Game.poof(this.x, this.y - 14, 18); Game.bossDefeated('warden', this); return; }
    super.update(dt);
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 26);
    if (this.state === 'raise' && Math.floor(this.t * 12) % 2) {
      ctx.strokeStyle = 'rgba(192,112,255,0.85)'; ctx.beginPath(); ctx.ellipse(Math.round(this.target.x - cx), Math.round(this.target.y - cy), 34, 22, 0, 0, 6.29); ctx.stroke();
    }
    const pose = this.state === 'raise' ? 'raise' : this.state === 'slam' ? 'slam' : this.state === 'stuck' ? 'stuck' : 'walk';
    const spr = wardenSprite(pose, this.state === 'walk' ? Math.floor(this.t * 6) % 2 : 0, this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2));
    const px = Math.round(this.x - 20 - cx), py = Math.round(this.y - 40 - cy + 2);
    if (Game.player.x < this.x) { ctx.save(); ctx.translate(px + 40, py); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore(); } else ctx.drawImage(spr, px, py);
  }
}

// ---------------------------------------------------------------- BOSS: the Hymn Colossus
class ColossusHand extends Enemy {
  constructor(boss, side) {
    super(boss.x + side * 52, boss.y + 20, { hp: 99, dmg: 0, hb: { x: -12, y: -10, w: 24, h: 10 } });
    this.boss_ = boss; this.side = side; this.state = 'idle'; this.st = 0; this.z = 0; this.target = { x: 0, y: 0 }; this.drops = 'none';
  }
  hurt() { if (this.inv > 0) return false; this.inv = 0.3; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 8 - this.z, '#ffffff', 3); return false; }
  boomHit() { AudioSys.sfx('clank'); }
  slam() { if (this.state !== 'idle') return false; this.state = 'rise'; return true; }
  update(dt) {
    this.base(dt); this.kb.t = 0; this.stunT = 0;
    const b = this.boss_, p = Game.player, fast = b.phase2;
    this.st -= dt;
    const homeX = b.x + this.side * 56, homeY = b.y + 26;
    switch (this.state) {
      case 'idle': this.x = U.lerp(this.x, homeX, 0.1); this.y = U.lerp(this.y, homeY + Math.sin(this.t * 2 + this.side) * 3, 0.1); this.z = U.lerp(this.z, 10, 0.1); break;
      case 'rise': this.z += 260 * dt; if (this.z > 90) { this.state = 'air'; this.st = fast ? 0.7 : 0.95; } break;
      case 'air': if (this.st > 0.3) { this.target.x = p.x; this.target.y = p.y; } this.x = this.target.x; this.y = this.target.y; if (this.st <= 0) this.state = 'fall'; break;
      case 'fall':
        this.z -= 520 * dt;
        if (this.z <= 0) {
          this.z = 0; this.state = 'rest'; this.st = fast ? 0.6 : 0.9; Game.shake(0.3, 3); AudioSys.sfx('slam');
          if (U.dist(p.x, p.y, this.x, this.y) < 20) p.hurt(2, this.x, this.y - 4);
          for (let i = 0; i < 6; i++) Game.dust(this.x + U.rnd(-12, 12), this.y + U.rnd(-3, 3));
        }
        break;
      case 'rest': if (this.st <= 0) this.state = 'idle'; break;
    }
  }
  get sortY() { return this.y + (this.z > 20 ? 300 : 0); }
  draw(ctx, cx, cy) {
    if (this.state === 'air' || this.state === 'fall' || this.state === 'rise') {
      const warn = this.state === 'air' && this.st < 0.3 && Math.floor(Game.time * 16) % 2;
      ctx.fillStyle = warn ? 'rgba(255,60,120,0.5)' : 'rgba(10,0,20,0.35)';
      ctx.beginPath(); ctx.ellipse(Math.round(this.x - cx), Math.round(this.y - cy), 14, 5, 0, 0, 6.29); ctx.fill();
    } else shadow(ctx, this.x - cx, this.y - cy, 20);
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy - this.z);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 13, y - 16, 26, 17);
    ctx.fillStyle = '#9a8a7a'; ctx.fillRect(x - 12, y - 15, 24, 15); ctx.fillStyle = '#bcac98'; ctx.fillRect(x - 12, y - 15, 24, 3);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#6a5a4a'; ctx.fillRect(x - 11 + i * 6, y - 4, 5, 4); }
    ctx.fillStyle = '#c070ff'; ctx.fillRect(x - 2, y - 11, 4, 4);
  }
}
class Colossus extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 8, dmg: 0, hb: { x: -22, y: -40, w: 44, h: 36 } });
    this.boss = true; this.bossName = 'The Hymn Colossus'; this.state = 'intro'; this.st = 1.5; this.open = 0; this.jt = 3; this.handT = 2.5; this.next = 1; this.baseY = y; this.hands = [];
  }
  get phase2() { return this.hp <= 4; }
  canHurt() { return false; }
  jewelBox() { return { x: this.x - 7, y: this.y - 36, w: 14, h: 12 }; }
  grappleTarget(h) {
    if (this.state !== 'hover' || this.open <= 0 || !U.overlap(h.box(), this.jewelBox())) return false;
    this.state = 'pulled'; this.st = 3.6; this.open = 0;
    AudioSys.sfx('roar'); Game.shake(0.4, 3); Game.burst(this.x, this.y - 30, '#c070ff', 12);
    return true;
  }
  hurt(dmg, sx, sy, kind) {
    if (this.state === 'dying') return false;
    if (this.state !== 'pulled') { if (this.inv > 0) return false; this.inv = 0.3; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 20, '#ffffff', 4); return false; }
    return super.hurt(kind === 'hammer' ? 3 : 2, sx, sy);
  }
  boomHit() { AudioSys.sfx('clank'); }
  die() { this.state = 'dying'; this.st = 2.8; this.inv = 99; AudioSys.sfx('roar'); AudioSys.playMusic('secret'); this.hands.forEach(h => { h.dead = true; Game.poof(h.x, h.y - 8, 10); }); }
  update(dt) {
    this.base(dt); this.kb.t = 0; this.stunT = 0;
    this.st -= dt;
    if (this.state === 'intro') {
      if (!this.hands.length) { this.hands = [new ColossusHand(this, -1), new ColossusHand(this, 1)]; this.hands.forEach(h => Game.add(h)); }
      if (this.st <= 0) { this.state = 'hover'; AudioSys.sfx('roar'); }
      return;
    }
    if (this.state === 'dying') {
      if (Math.random() < 0.5) Game.burst(this.x + U.rnd(-24, 24), this.y - 24 + U.rnd(-16, 14), U.pick(['#ffffff', '#c070ff', '#bcac98']), 4);
      if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 20, 30); Game.bossDefeated('temple_boss', this); }
      return;
    }
    if (this.state === 'pulled') {
      this.y = U.lerp(this.y, this.baseY + 46, 0.15);
      if (this.st <= 0) { this.state = 'hover'; this.jt = this.phase2 ? 2.2 : 3; }
      return;
    }
    // hover: bob, open the jewel now and then, slam hands
    this.y = U.lerp(this.y, this.baseY + Math.sin(this.t * 1.5) * 4, 0.1);
    if (this.open > 0) { this.open -= dt; }
    else { this.jt -= dt; if (this.jt <= 0) { this.open = this.phase2 ? 1.7 : 2.4; this.jt = this.phase2 ? 3.2 : 4; AudioSys.sfx('charge'); } }
    this.handT -= dt;
    if (this.handT <= 0) {
      this.handT = this.phase2 ? 1.6 : 2.6;
      const h = this.hands[this.next % 2]; this.next++;
      if (h && h.slam() && this.phase2) { const h2 = this.hands[this.next % 2]; setTimeout(() => h2 && !h2.dead && h2.slam(), 450); }
    }
  }
  get sortY() { return this.y - 60; }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.baseY + 50 - cy, 40);
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    const flash = this.flash > 0 || (this.state === 'dying' && Math.floor(this.t * 20) % 2);
    const st = flash ? '#ffffff' : '#9a8a7a', hi = flash ? '#ffffff' : '#bcac98', dk = '#6a5a4a';
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 25, y - 46, 50, 46);
    ctx.fillStyle = st; ctx.fillRect(x - 24, y - 45, 48, 44); ctx.fillStyle = hi; ctx.fillRect(x - 24, y - 45, 48, 4);
    ctx.fillStyle = dk; ctx.fillRect(x - 24, y - 20, 48, 2); ctx.fillRect(x - 2, y - 41, 4, 4);
    // crown of temple spires
    for (let i = -2; i <= 2; i++) { ctx.fillStyle = '#140a1c'; ctx.fillRect(x + i * 10 - 3, y - 54, 6, 9); ctx.fillStyle = hi; ctx.fillRect(x + i * 10 - 2, y - 53, 4, 8); }
    // eyes & mouth
    const stunned = this.state === 'pulled';
    ctx.fillStyle = '#1a0a2a'; ctx.fillRect(x - 17, y - 26, 12, 6); ctx.fillRect(x + 5, y - 26, 12, 6);
    ctx.fillStyle = stunned ? '#ffe060' : '#c070ff'; ctx.fillRect(x - 14, y - 25, 6, stunned ? 2 : 4); ctx.fillRect(x + 8, y - 25, 6, stunned ? 2 : 4);
    ctx.fillStyle = '#1a0a2a'; ctx.fillRect(x - 10, y - 13, 20, 6);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#d8c8b0'; ctx.fillRect(x - 9 + i * 4, y - 13, 2, 3); }
    // jewel
    const jb = this.jewelBox();
    if (this.open > 0) {
      const blink = this.open < 0.6 && Math.floor(Game.time * 12) % 2;
      ctx.fillStyle = blink ? '#ffffff' : '#40e0d0'; ctx.fillRect(Math.round(jb.x - cx), Math.round(jb.y - cy), jb.w, jb.h);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(jb.x - cx) + 3, Math.round(jb.y - cy) + 2, 3, 2);
      if (Math.floor(Game.time * 6) % 2) { ctx.fillStyle = '#c0fff0'; ctx.fillRect(Math.round(jb.x - cx) - 4, Math.round(jb.y - cy) + 5, 2, 2); ctx.fillRect(Math.round(jb.x - cx) + jb.w + 2, Math.round(jb.y - cy) + 5, 2, 2); }
    } else { ctx.fillStyle = '#5a3a7a'; ctx.fillRect(Math.round(jb.x - cx) + 2, Math.round(jb.y - cy) + 2, jb.w - 4, jb.h - 4); }
  }
}

class Glyph extends Sign {
  interact() {
    const k = 'glyph_' + this.o.id, first = !S.flags[k];
    S.flags[k] = true;
    const steps = [N(this.o.text)];
    if (first && Quests.active('s_glyphs')) steps.push({ fn: () => UI.toast('Glyphs recorded: ' + ['g1', 'g2', 'g3'].filter(g => S.flags['glyph_' + g]).length + '/3', 'obj') });
    Dialogue.start(steps); return true;
  }
  draw(ctx, cx, cy) {
    const x = Math.round(this.x - cx), y = Math.round(this.y - 10 - cy), t = Game.time;
    ctx.fillStyle = 'rgba(64,224,208,' + (0.6 + Math.sin(t * 4) * 0.3) + ')';
    ctx.fillRect(x - 4, y - 1, 9, 1); ctx.fillRect(x, y - 5, 1, 9); ctx.fillRect(x - 3, y - 4, 1, 1); ctx.fillRect(x + 3, y + 3, 1, 1);
  }
}
Object.assign(ENEMY_TYPES, { warden: Warden, colossus: Colossus });
Object.assign(OBJECT_TYPES, { post: Post, glyph: Glyph });
