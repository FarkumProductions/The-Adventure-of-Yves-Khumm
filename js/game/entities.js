'use strict';
/* =========================================================================
   ENTITIES — player, NPCs, enemies, bosses, projectiles, pickups, objects.
   Position (x, y) = feet centre in world pixels. hb = hitbox relative to it.
   ========================================================================= */
class Ent {
  constructor(x, y) { this.x = x; this.y = y; this.hb = { x: -5, y: -6, w: 10, h: 7 }; this.dead = false; this.solid = false; this.layer = 1; this.z = 0; }
  box() { return { x: this.x + this.hb.x, y: this.y + this.hb.y, w: this.hb.w, h: this.hb.h }; }
  get sortY() { return this.y; }
  update() {}
  draw() {}
}
function shadow(ctx, x, y, w = 10) {
  ctx.fillStyle = 'rgba(10,0,20,0.28)';
  ctx.fillRect(Math.round(x - w / 2) + 1, Math.round(y - 2), w - 2, 3);
  ctx.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 1);
}

// blade sprite (points right; hilt on the left)
const BLADE = (() => {
  const b = new PixBuf(20, 7);
  b.rect(1, 2, 3, 3, '#8a5a2a'); b.rect(4, 0, 2, 7, '#f0c040'); b.set(4, 0, '#fff0a0');
  b.rect(6, 2, 12, 1, '#ffffff'); b.rect(6, 3, 12, 1, '#c0d0e8'); b.rect(6, 4, 11, 1, '#7888a8'); b.set(18, 3, '#ffffff');
  b.outline();
  return b.canvas();
})();
const DIR_ANGLE = { down: Math.PI / 2, up: -Math.PI / 2, left: Math.PI, right: 0 };
const HAND = { down: [4, 13], up: [11, 8], left: [3, 11], right: [13, 11] };

// ---------------------------------------------------------------------------
// PLAYER — Yves Khumm
// ---------------------------------------------------------------------------
class Player extends Ent {
  constructor(x, y, dir) {
    super(x, y);
    this.dir = dir || 'down';
    this.state = 'normal';
    this.anim = 0; this.frame = 0; this.invuln = 0; this.kb = { x: 0, y: 0, t: 0 };
    this.attackT = 0; this.chargeT = 0; this.charged = false; this.spinT = 0;
    this.rollT = 0; this.rollCd = 0; this.rollV = { x: 0, y: 1 };
    this.swingId = 0; this.hit = new Set(); this.pushT = 0;
    this.holdItem = null; this.blinkT = 3; this.moving = false; this.interactT = 0;
    this.boomerang = null; this.deathT = 0;
  }
  get look() { return LOOKS[S.outfit === 'poly' ? 'yves_poly' : 'yves']; }
  bodyBox() { return { x: this.x - 5, y: this.y - 14, w: 10, h: 14 }; }
  update(dt) {
    this.invuln = Math.max(0, this.invuln - dt);
    this.rollCd = Math.max(0, this.rollCd - dt);
    this.interactT = Math.max(0, this.interactT - dt);
    this.blinkT -= dt; if (this.blinkT < -0.15) this.blinkT = 2 + Math.random() * 3;
    if (this.state === 'dead') { this.deathT += dt; return; }
    if (this.state === 'hold' || this.state === 'frozen') return;
    if (this.kb.t > 0) {
      this.kb.t -= dt;
      Game.move(this, this.kb.x * dt, this.kb.y * dt);
      if (this.kb.t <= 0 && this.state === 'hurt') this.state = 'normal';
      return;
    }
    const a = Input.axis();
    switch (this.state) {
      case 'hurt': this.state = 'normal'; break;
      case 'normal':
        if (Input.pressed('interact') && Game.interact(this)) { this.interactT = 0.25; this.frame = 0; return; }
        if (Input.pressed('attack') && S.items.sword) { this.startAttack(); return; }
        if (Input.pressed('dodge') && this.rollCd <= 0) { this.startRoll(a); return; }
        if (Input.pressed('item')) this.useItem(a);
        this.walk(a, dt, Input.down('run') ? 1.55 : 1, false);
        break;
      case 'attack':
        this.attackT += dt;
        this.swordHits(this.swordBox(), S.swordLvl || 1, 'sword');
        if (this.attackT >= 0.22) {
          if (Input.down('attack')) { this.state = 'charge'; this.chargeT = 0; this.charged = false; }
          else this.state = 'normal';
        }
        break;
      case 'charge':
        this.chargeT += dt;
        if (!this.charged && this.chargeT >= 0.7) { this.charged = true; AudioSys.sfx('charge'); }
        this.walk(a, dt, 0.5, true);
        if (!Input.down('attack')) {
          if (this.charged) { this.state = 'spin'; this.spinT = 0; this.swingId++; this.hit.clear(); AudioSys.sfx('spin'); }
          else this.state = 'normal';
        }
        break;
      case 'grapple':
        if (!this.hook || this.hook.dead) { this.hook = null; this.state = 'normal'; }
        break;
      case 'dash': {
        this.dashT += dt;
        const r = Game.move(this, this.rollV.x * 255 * dt, this.rollV.y * 255 * dt, { nudge: true });
        Game.dust(this.x, this.y); this.invuln = Math.max(this.invuln, 0.05);
        const box = { x: this.x - 9, y: this.y - 16, w: 18, h: 18 };
        for (const e of Game.ents) if (e.enemy && !e.dead && !this.hit.has(e) && Game.inActiveRoom(e) && U.overlap(box, e.box())) { this.hit.add(e); e.hurt(2, this.x - this.rollV.x * 10, this.y - 6 - this.rollV.y * 10, 'dash'); }
        if (r.hitX || r.hitY) { Game.shake(0.15, 2); AudioSys.sfx('clank'); this.state = 'normal'; this.rollCd = 0.3; }
        if (this.dashT >= 0.45) { this.state = 'normal'; this.rollCd = 0.25; }
        break;
      }
      case 'hammer':
        this.hammerT += dt;
        if (!this.hammerDone && this.hammerT >= 0.17) { this.hammerDone = true; Game.hammerStrike(this.swordBox(), this); }
        if (this.hammerT >= 0.4) this.state = 'normal';
        break;
      case 'spin':
        this.spinT += dt;
        this.swordHits({ x: this.x - 23, y: this.y - 30, w: 46, h: 42 }, (S.swordLvl || 1) + 1, 'spin');
        if (this.spinT >= 0.42) this.state = 'normal';
        break;
      case 'roll': {
        this.rollT += dt;
        const sp = 178 * (1 - (this.rollT / 0.32) * 0.45);
        Game.move(this, this.rollV.x * sp * dt, this.rollV.y * sp * dt, { nudge: true });
        if (Math.random() < 0.5) Game.dust(this.x, this.y);
        if (this.rollT >= 0.32) { this.state = 'normal'; this.rollCd = 0.22; }
        break;
      }
    }
  }
  walk(a, dt, mult, keepDir) {
    const speed = 74 * mult * (S.items.boots ? 1.3 : 1);
    this.moving = (Math.abs(a.x) > 0.1 || Math.abs(a.y) > 0.1) && mult > 0;
    if (this.moving) {
      if (!keepDir) {
        const dv = U.dirVec[this.dir];
        if (dv.x * a.x + dv.y * a.y < 0.38) this.dir = U.vecDir(a.x, a.y);
      }
      const r = Game.move(this, a.x * speed * dt, a.y * speed * dt, { nudge: true });
      this.anim += dt * (mult > 1.2 ? 13 : 8);
      if (mult > 1.2 && Math.random() < 0.2) Game.dust(this.x, this.y);
      const dv = U.dirVec[this.dir];
      const pushing = (r.hitX && dv.x && Math.sign(a.x) === dv.x) || (r.hitY && dv.y && Math.sign(a.y) === dv.y);
      if (pushing) {
        this.pushT += dt;
        if (this.pushT > 0.3) {
          const blk = Game.entAhead(this, e => e instanceof Block);
          if (blk && blk.push(this.dir)) this.pushT = 0;
          const door = Game.entAhead(this, e => !!e.tryUnlock);
          if (door) door.tryUnlock(true);
        }
      } else this.pushT = 0;
    } else { this.anim = 0; this.pushT = 0; }
    this.frame = this.moving ? [1, 0, 2, 0][Math.floor(this.anim) % 4] : 0;
  }
  startAttack() {
    this.state = 'attack'; this.attackT = 0; this.swingId++; this.hit.clear();
    AudioSys.sfx('swing');
  }
  startRoll(a) {
    const m = Math.hypot(a.x, a.y);
    this.rollV = m > 0.2 ? { x: a.x / m, y: a.y / m } : { ...U.dirVec[this.dir] };
    if (m > 0.2) this.dir = U.vecDir(a.x, a.y);
    this.state = 'roll'; this.rollT = 0;
    AudioSys.sfx('roll');
  }
  useItem(a) {
    const it = S.equipped;
    if (!it) { UI.toast('No item equipped — open the menu to equip one.'); AudioSys.sfx('error'); return; }
    if (it === 'shifter') { Game.tryShift(); return; }
    if (it === 'lantern') {
      const onLantern = ['7', '9'].includes(Game.map.tile(Math.floor(this.x / TILE), Math.floor((this.y - 2) / TILE)));
      if (Game.lanternOn && onLantern) { UI.toast('Turning the lantern off here would be a terrible idea.'); AudioSys.sfx('error'); return; }
      Game.lanternOn = !Game.lanternOn; S.flags.lanternOn = Game.lanternOn;
      AudioSys.sfx(Game.lanternOn ? 'heart' : 'menuBack'); if (Game.lanternOn) Game.sparkle(this.x, this.y - 12, '#80f0e0');
      return;
    }
    if (it === 'boots') {
      if (this.rollCd > 0) return;
      const m = Math.hypot(a.x, a.y);
      this.rollV = m > 0.2 ? { x: a.x / m, y: a.y / m } : { ...U.dirVec[this.dir] };
      this.state = 'dash'; this.dashT = 0; this.hit.clear(); AudioSys.sfx('roll'); AudioSys.sfx('charge');
      return;
    }
    if (it === 'flame') { if (this.flame) return; this.flame = new FlameJet(this); Game.add(this.flame); this.interactT = 0.4; return; }
    if (it === 'grapple') { if (this.hook) return; this.hook = new Hook(this); Game.add(this.hook); this.state = 'grapple'; return; }
    if (it === 'hammer') { this.state = 'hammer'; this.hammerT = 0; this.hammerDone = false; AudioSys.sfx('swing'); return; }
    if (it === 'boomerang') {
      if (this.boomerang) return;
      const m = Math.hypot(a.x, a.y);
      const v = m > 0.2 ? { x: a.x / m, y: a.y / m } : { ...U.dirVec[this.dir] };
      this.boomerang = new Boomerang(this, this.x + v.x * 6, this.y - 8 + v.y * 6, v.x, v.y);
      Game.add(this.boomerang);
      this.interactT = 0.18;
      return;
    }
    const def = ITEMS[it];
    if (def && def.type === 'consumable') {
      if (!(S.inv[it] > 0)) { UI.toast('You\'re out of ' + def.name + '.'); AudioSys.sfx('error'); return; }
      if (S.hp >= S.maxHp) { UI.toast('Your hearts are already full.'); AudioSys.sfx('error'); return; }
      S.inv[it]--;
      Game.heal(def.heal + (it === 'tonic' && S.flags.tonicPlus ? 2 : 0));
      UI.toast('Used ' + def.name + '.');
      AudioSys.sfx('heart');
      Game.sparkle(this.x, this.y - 10, '#ff8090');
    }
  }
  swordBox() {
    const x = this.x, y = this.y;
    switch (this.dir) {
      case 'down': return { x: x - 10, y: y - 5, w: 20, h: 17 };
      case 'up': return { x: x - 10, y: y - 29, w: 20, h: 17 };
      case 'left': return { x: x - 23, y: y - 18, w: 17, h: 18 };
      default: return { x: x + 6, y: y - 18, w: 17, h: 18 };
    }
  }
  swordHits(box, dmg, kind) {
    for (const e of Game.ents) {
      if (e.dead || this.hit.has(e)) continue;
      if (e.enemy && Game.inActiveRoom(e) && U.overlap(box, e.box())) { this.hit.add(e); e.hurt(dmg, this.x, this.y - 6, kind, this.dir); }
      else if (e instanceof GooBall && U.overlap(box, e.box())) { e.pop(); }
      else if (e instanceof Crystal && U.overlap(box, e.box())) { this.hit.add(e); e.hit(); }
      else if (e.hit && e.constructor.name !== 'Crystal' && !e.enemy && U.overlap(box, e.box()) && (e instanceof TileObj)) { this.hit.add(e); e.hit('sword'); }
    }
    Game.cutBushes(box);
  }
  hurt(dmg, sx, sy) {
    if (this.invuln > 0 || this.state === 'roll' || this.state === 'dead' || this.state === 'hold' || Game.cutscene) return false;
    S.hp = Math.max(0, S.hp - dmg);
    this.invuln = 1.1;
    if (this.hook) { this.hook.dead = true; this.hook = null; }
    const ang = Math.atan2(this.y - 6 - sy, this.x - sx);
    this.kb = { x: Math.cos(ang) * 170, y: Math.sin(ang) * 170, t: 0.16 };
    this.state = 'hurt';
    AudioSys.sfx('hurt');
    Game.shake(0.15, 2);
    if (S.hp <= 0) Game.playerDie();
    return true;
  }
  knock(sx, sy, power = 140) {
    const ang = Math.atan2(this.y - 6 - sy, this.x - sx);
    this.kb = { x: Math.cos(ang) * power, y: Math.sin(ang) * power, t: 0.12 };
  }
  draw(ctx, cx, cy) {
    if (this.state === 'dead') {
      const dirs = ['down', 'left', 'up', 'right'];
      const d = this.deathT < 1 ? dirs[Math.floor(this.deathT * 12) % 4] : 'down';
      const spr = Sprites.humanoid(this.look, d, 0, this.deathT < 1 ? 'stand' : 'hurt');
      ctx.globalAlpha = U.clamp(1.8 - this.deathT, 0.2, 1);
      ctx.drawImage(spr, Math.round(this.x - 8 - cx), Math.round(this.y - 19 - cy));
      ctx.globalAlpha = 1;
      return;
    }
    if (this.invuln > 0 && this.state !== 'hurt' && Math.floor(this.invuln * 18) % 2 === 0) return;
    const st = this.state;
    const swinging = st === 'attack' || st === 'charge' || st === 'spin' || st === 'hammer' || st === 'grapple';
    const pose = swinging ? 'attack' : st === 'hold' ? 'hold' : st === 'hurt' ? 'hurt' : this.interactT > 0 ? 'interact' : 'stand';
    let spr = Sprites.humanoid(this.look, this.dir, this.frame, pose, this.blinkT < 0 && pose === 'stand');
    if (st === 'hurt') spr = Sprites.tint(spr, '#ff5060', this.look.id + this.dir + pose + this.frame);
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 19 - cy);
    const hidden = Tiles.get(Game.map.tile(Math.floor(this.x / 16), Math.floor((this.y - 3) / 16))).n === 'hiddentree';
    if (hidden) ctx.globalAlpha = 0.55;
    shadow(ctx, this.x - cx, this.y - cy, 10);
    // sword
    let ang = null;
    if (st === 'attack') { const p = Math.min(1, this.attackT / 0.16); ang = DIR_ANGLE[this.dir] - 1.5 + 1.7 * (1 - (1 - p) * (1 - p)); }
    else if (st === 'charge') ang = DIR_ANGLE[this.dir];
    else if (st === 'spin') ang = DIR_ANGLE[this.dir] + (this.spinT / 0.42) * Math.PI * 2.2;
    const hand = HAND[this.dir];
    const drawSword = () => {
      if (ang === null) return;
      ctx.save();
      ctx.translate(px + hand[0], py + hand[1]);
      ctx.rotate(ang);
      ctx.drawImage(BLADE, -3, -3);
      if (st === 'charge' && this.charged && Math.floor(Game.time * 12) % 2) { ctx.fillStyle = '#fff6a0'; ctx.fillRect(16, -1, 3, 3); ctx.fillRect(17, -3, 1, 7); ctx.fillRect(14, 0, 7, 1); }
      ctx.restore();
      if (st === 'spin') {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px + 8, py + 12, 19, ang - 1.6, ang); ctx.stroke();
      }
    };
    if (st === 'hammer') {
      const p = Math.min(1, this.hammerT / 0.17);
      const ha = DIR_ANGLE[this.dir] - 2.4 * (1 - p * p) + (this.dir === 'left' ? 0 : 0);
      const drawHammer = () => {
        ctx.save(); ctx.translate(px + hand[0], py + hand[1]); ctx.rotate(ha + Math.PI / 2);
        ctx.drawImage(Sprites.icon('hammer'), -8, -15); ctx.restore();
      };
      if (Math.sin(ha) < -0.25) drawHammer();
      ctx.drawImage(spr, px, py);
      if (Math.sin(ha) >= -0.25) drawHammer();
      ctx.globalAlpha = 1;
      return;
    }
    const behind = ang !== null && Math.sin(ang) < -0.25;
    if (behind) drawSword();
    if (st === 'roll') {
      ctx.save();
      ctx.translate(px + 8, py + 12);
      ctx.rotate((this.rollT / 0.32) * Math.PI * 2 * (this.rollV.x < 0 ? -1 : 1));
      ctx.drawImage(spr, -8, -12);
      ctx.restore();
    } else ctx.drawImage(spr, px, py);
    if (!behind) drawSword();
    if (st === 'hold' && this.holdItem) ctx.drawImage(Sprites.icon(this.holdItem), px, py - 10);
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------------------
// BOOMERANG
// ---------------------------------------------------------------------------
class Boomerang extends Ent {
  constructor(owner, x, y, vx, vy) {
    super(x, y);
    this.owner = owner; this.vx = vx; this.vy = vy; this.speed = 215; this.dist = 0; this.maxDist = S.flags.longBoom ? 180 : 118;
    this.ret = false; this.carry = []; this.rot = 0; this.sndT = 0; this.layer = 2; this.hb = { x: -5, y: -5, w: 10, h: 10 }; this.hitSet = new Set(); this.life = 4;
  }
  update(dt) {
    this.rot += dt * 22; this.sndT -= dt; this.life -= dt;
    if (this.sndT <= 0) { AudioSys.sfx('boomerang'); this.sndT = 0.17; }
    if (!this.ret) {
      const nx = this.x + this.vx * this.speed * dt, ny = this.y + this.vy * this.speed * dt;
      if (Game.projBlocked(nx, ny)) { this.ret = true; AudioSys.sfx('clank'); Game.burst(this.x, this.y, '#ffffff', 4); }
      else { this.x = nx; this.y = ny; }
      this.dist += this.speed * dt;
      if (this.dist >= this.maxDist) this.ret = true;
    } else {
      const tx = this.owner.x, ty = this.owner.y - 8;
      const d = U.dist(this.x, this.y, tx, ty);
      if (d < 10 || this.life <= 0) { this.finish(); return; }
      const sp = 240 * dt;
      this.x += (tx - this.x) / d * Math.min(sp, d); this.y += (ty - this.y) / d * Math.min(sp, d);
    }
    const b = this.box();
    for (const e of Game.ents) {
      if (e.dead || this.hitSet.has(e)) continue;
      if (e.enemy && Game.inActiveRoom(e) && U.overlap(b, e.box())) { this.hitSet.add(e); e.boomHit(this); this.ret = true; }
      else if (e instanceof Crystal && U.overlap(b, e.box())) { this.hitSet.add(e); e.hit(); this.ret = true; }
      else if (e instanceof Pickup && !e.carried && U.overlap(b, e.box())) { e.carried = this; this.carry.push(e); }
      else if (e.hit && e instanceof TileObj && !(e instanceof Crystal) && U.overlap(b, e.box())) { this.hitSet.add(e); e.hit('boom'); this.ret = true; }
    }
  }
  finish() {
    this.dead = true; this.owner.boomerang = null;
    this.carry.forEach(p => { p.carried = null; p.collect(); });
  }
  get sortY() { return this.y + 20; }
  draw(ctx, cx, cy) {
    const ic = Sprites.icon('boomerang');
    ctx.save(); ctx.translate(Math.round(this.x - cx), Math.round(this.y - cy)); ctx.rotate(this.rot); ctx.drawImage(ic, -8, -8); ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// ENEMIES
// ---------------------------------------------------------------------------
class Enemy extends Ent {
  constructor(x, y, o) {
    super(x, y);
    this.enemy = true;
    this.hp = o.hp; this.maxHp = o.hp; this.dmg = o.dmg == null ? 1 : o.dmg;
    this.inv = 0; this.kb = { x: 0, y: 0, t: 0 }; this.stunT = 0; this.flash = 0; this.t = Math.random() * 5;
    this.drops = o.drops || 'common'; this.hb = o.hb || { x: -6, y: -10, w: 12, h: 10 }; this.fly = false; this.boss = false;
    this.home = { x, y };
  }
  hurt(dmg, sx, sy) {
    if (this.inv > 0 || this.dead) return false;
    this.hp -= dmg; this.inv = 0.32; this.flash = 0.18;
    const a = Math.atan2(this.y - 6 - sy, this.x - sx);
    if (!this.boss) this.kb = { x: Math.cos(a) * 170, y: Math.sin(a) * 170, t: 0.14 };
    AudioSys.sfx('hit');
    Game.burst(this.x, this.y - 6, '#ffffff', 4);
    if (this.hp <= 0) this.die();
    return true;
  }
  boomHit(b) {
    this.stunT = Math.max(this.stunT, 2.2); AudioSys.sfx('switch');
    if (this.boomKills) this.hurt(1, b.x, b.y);
  }
  die() {
    this.dead = true;
    AudioSys.sfx('enemyDie');
    Game.poof(this.x, this.y - 6);
    Game.drop(this.x, this.y - 4, this.drops);
  }
  base(dt) {
    this.t += dt; this.inv = Math.max(0, this.inv - dt); this.flash = Math.max(0, this.flash - dt); this.stunT = Math.max(0, this.stunT - dt);
    if (this.kb.t > 0) { this.kb.t -= dt; Game.move(this, this.kb.x * dt, this.kb.y * dt, { fly: this.fly }); }
    if (this.dmg > 0 && this.stunT <= 0 && this.z < 6 && this.canHurt()) {
      const p = Game.player;
      if (U.overlap(this.box(), p.bodyBox())) p.hurt(this.dmg, this.x, this.y - 6);
    }
  }
  canHurt() { return true; }
  drawSpr(ctx, spr, cx, cy, w = 16, h = 16, yoff = 0) {
    if (this.flash > 0) spr = Sprites.tint(spr, '#ffffff', this.constructor.name + spr.width + (spr._k || ''));
    const px = Math.round(this.x - w / 2 - cx), py = Math.round(this.y - h - this.z - cy + yoff);
    ctx.drawImage(spr, px, py);
    if (this.stunT > 0) {
      for (let i = 0; i < 3; i++) {
        const a = Game.time * 5 + i * 2.1;
        ctx.fillStyle = i % 2 ? '#ffe060' : '#ffffff';
        ctx.fillRect(Math.round(this.x - cx + Math.cos(a) * 7), Math.round(py - 3 + Math.sin(a) * 2), 2, 2);
      }
    }
  }
}

class Slime extends Enemy {
  constructor(x, y, small) {
    super(x, y, { hp: small ? 1 : 2, dmg: 1, hb: { x: -6, y: -9, w: 12, h: 9 }, drops: 'slime' });
    this.state = 'rest'; this.st = U.rnd(0.3, 1.2); this.hop = { x: 0, y: 0 }; this.small = small;
  }
  update(dt) {
    this.base(dt);
    if (this.kb.t > 0 || this.stunT > 0) { this.z = 0; return; }
    this.st -= dt;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    if (this.state === 'rest') {
      if (this.st <= 0) {
        this.state = 'hop'; this.st = 0.38;
        const a = d < 110 ? Math.atan2(p.y - this.y, p.x - this.x) + U.rnd(-0.4, 0.4) : Math.random() * Math.PI * 2;
        const sp = this.small ? 80 : 62;
        this.hop = { x: Math.cos(a) * sp, y: Math.sin(a) * sp };
      }
    } else {
      Game.move(this, this.hop.x * dt, this.hop.y * dt);
      this.z = Math.sin((1 - this.st / 0.38) * Math.PI) * 5;
      if (this.st <= 0) { this.state = 'rest'; this.z = 0; this.st = U.rnd(0.45, 1.1); }
    }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 12);
    const spr = Sprites.creature(this.state === 'hop' ? 'slimeB' : 'slimeA', Sprites.PAL.slime, 'slime');
    if (this.small) { ctx.save(); ctx.translate(Math.round(this.x - cx), Math.round(this.y - cy - this.z)); ctx.scale(0.7, 0.7); ctx.drawImage(this.flash > 0 ? Sprites.tint(spr, '#fff', 'sslime') : spr, -8, -15); ctx.restore(); return; }
    this.drawSpr(ctx, spr, cx, cy, 16, 15);
  }
}

class Bat extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 1, dmg: 1, hb: { x: -6, y: -12, w: 12, h: 9 } });
    this.fly = true; this.boomKills = true; this.state = 'idle'; this.swoop = U.rnd(1.5, 3); this.v = { x: 0, y: 0 }; this.z = 0;
  }
  update(dt) {
    this.base(dt);
    if (this.kb.t > 0 || this.stunT > 0) return;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    if (this.state === 'idle') { if (d < 100) this.state = 'fly'; return; }
    this.swoop -= dt;
    let tx, ty, sp;
    if (this.swoop < 0 && this.swoop > -0.5) { sp = 125; tx = this.v.x; ty = this.v.y; }
    else {
      if (this.swoop <= -0.5) this.swoop = U.rnd(1.6, 2.6);
      if (this.swoop < 0.05 && this.swoop > 0) { const a = Math.atan2(p.y - this.y, p.x - this.x); this.v = { x: Math.cos(a), y: Math.sin(a) }; }
      const a = Math.atan2(p.y - this.y, p.x - this.x) + Math.sin(this.t * 3) * 1.4;
      tx = Math.cos(a); ty = Math.sin(a); sp = 42;
    }
    Game.move(this, tx * sp * dt, ty * sp * dt, { fly: true });
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 8);
    const f = this.state === 'idle' ? 0 : Math.floor(this.t * 9) % 2;
    this.drawSpr(ctx, Sprites.creature(f ? 'batB' : 'batA', Sprites.PAL.bat, 'bat'), cx, cy, 16, 18, -2);
  }
}

class Thornbug extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 3, dmg: 1, hb: { x: -6, y: -11, w: 12, h: 10 } });
    this.dir = U.pick(['up', 'down', 'left', 'right']); this.state = 'wander'; this.st = U.rnd(0.5, 1.5);
  }
  update(dt) {
    this.base(dt);
    if (this.kb.t > 0 || this.stunT > 0) return;
    this.st -= dt;
    const p = Game.player, dx = p.x - this.x, dy = p.y - this.y;
    const v = U.dirVec[this.dir];
    if (this.state === 'wander') {
      const r = Game.move(this, v.x * 26 * dt, v.y * 26 * dt);
      if (r.hitX || r.hitY || this.st <= 0) { this.dir = U.pick(['up', 'down', 'left', 'right']); this.st = U.rnd(0.8, 1.8); }
      if ((Math.abs(dx) < 10 && Math.abs(dy) < 100) || (Math.abs(dy) < 10 && Math.abs(dx) < 100)) {
        this.dir = U.vecDir(dx, dy); this.state = 'windup'; this.st = 0.45;
      }
    } else if (this.state === 'windup') {
      if (this.st <= 0) { this.state = 'charge'; this.st = 0.7; AudioSys.sfx('roll'); }
    } else if (this.state === 'charge') {
      const r = Game.move(this, v.x * 150 * dt, v.y * 150 * dt);
      if (r.hitX || r.hitY || this.st <= 0) { this.state = 'rest'; this.st = 0.8; }
    } else if (this.state === 'rest' && this.st <= 0) { this.state = 'wander'; this.st = 1; }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 12);
    const f = Math.floor(this.t * (this.state === 'charge' ? 16 : 6)) % 2;
    const base = Sprites.creature(f ? 'bugB' : 'bugA', Sprites.PAL.bug, 'bug');
    let spr = Sprites.rotated(base, this.dir, 'bug' + f);
    const shake = this.state === 'windup' ? (Math.floor(this.t * 30) % 2 ? 1 : -1) : 0;
    this.x += shake; this.drawSpr(ctx, spr, cx, cy, 16, 15); this.x -= shake;
  }
}

class Spitter extends Enemy {
  constructor(x, y) { super(x, y, { hp: 2, dmg: 1, hb: { x: -6, y: -12, w: 12, h: 12 } }); this.st = U.rnd(1, 2.5); this.open = false; }
  update(dt) {
    this.base(dt);
    if (this.stunT > 0) return;
    this.kb.t = 0;
    const p = Game.player, d = U.dist(this.x, this.y, p.x, p.y);
    this.st -= dt;
    if (!this.open && this.st <= 0 && d < 150) { this.open = true; this.st = 0.5; }
    else if (this.open && this.st <= 0) {
      this.open = false; this.st = 2.3;
      const a = Math.atan2(p.y - 8 - (this.y - 8), p.x - this.x);
      Game.add(new GooBall(this.x, this.y - 8, Math.cos(a) * 95, Math.sin(a) * 95));
      AudioSys.sfx('spit');
    } else if (this.st <= 0) this.st = 0.5;
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 12);
    let spr = Sprites.creature(this.open ? 'plantB' : 'plantA', Sprites.PAL.plant, 'plant');
    if (this.open && Math.floor(this.t * 16) % 2) spr = Sprites.tint(spr, '#ffe0ff', 'plantwarn');
    this.drawSpr(ctx, spr, cx, cy, 16, 15);
  }
}

class Chicken extends Enemy {
  constructor(x, y) { super(x, y, { hp: 999, dmg: 0, hb: { x: -5, y: -8, w: 10, h: 8 } }); this.dir = 'right'; this.st = 1; this.flee = 0; this.v = { x: 0, y: 0 }; this.harmless = true; }
  hurt(dmg, sx, sy) {
    if (this.inv > 0) return false;
    this.inv = 0.4; this.flash = 0.15; this.flee = 1.6;
    const a = Math.atan2(this.y - sy, this.x - sx); this.v = { x: Math.cos(a), y: Math.sin(a) };
    AudioSys.sfx('pickup'); Game.burst(this.x, this.y - 6, '#ffffff', 6);
    S.flags.chickenHits = (S.flags.chickenHits || 0) + 1;
    return true;
  }
  boomHit() { this.stunT = 1.5; }
  update(dt) {
    this.base(dt);
    if (this.stunT > 0) return;
    this.st -= dt; this.flee -= dt;
    let sp = 18;
    if (this.flee > 0) sp = 110;
    else if (this.st <= 0) { const a = Math.random() * 6.28; this.v = Math.random() < 0.4 ? { x: 0, y: 0 } : { x: Math.cos(a), y: Math.sin(a) }; this.st = U.rnd(0.6, 2); }
    if (this.v.x) this.dir = this.v.x < 0 ? 'left' : 'right';
    const r = Game.move(this, this.v.x * sp * dt, this.v.y * sp * dt);
    if (r.hitX) this.v.x *= -1; if (r.hitY) this.v.y *= -1;
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 9);
    const moving = this.v.x || this.v.y;
    const f = moving ? Math.floor(this.t * (this.flee > 0 ? 14 : 6)) % 2 : 0;
    this.drawSpr(ctx, Sprites.creature(f ? 'chickB' : 'chickA', Sprites.PAL.chick, 'chick', this.dir === 'right'), cx, cy, 16, 14);
  }
}

// ---------------------------------------------------------------------------
// MINIBOSS — Thornbug Knight: armoured front, charges, flips when it hits a wall
// ---------------------------------------------------------------------------
class ThornKnight extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 6, dmg: 2, hb: { x: -9, y: -15, w: 18, h: 14 } });
    this.boss = true; this.bossName = 'Thornbug Knight'; this.dir = 'down'; this.state = 'walk'; this.st = 1.4; this.charges = 0;
  }
  get phase2() { return this.hp <= 3; }
  hurt(dmg, sx, sy, kind) {
    if (this.dead || this.state === 'dying') return false;
    if (this.state !== 'flip') {
      const v = U.dirVec[this.dir], px = sx - this.x, py = sy - (this.y - 8), m = Math.hypot(px, py) || 1;
      if ((px * v.x + py * v.y) / m > 0.35) {
        if (this.inv > 0) return false;
        this.inv = 0.25; AudioSys.sfx('clank'); Game.burst(this.x + v.x * 10, this.y - 8 + v.y * 10, '#ffffaa', 5);
        Game.player.knock(this.x, this.y - 8, 150);
        return false;
      }
    }
    return super.hurt(dmg, sx, sy);
  }
  boomHit() { AudioSys.sfx('clank'); }
  canHurt() { return this.state !== 'flip' && this.state !== 'dying'; }
  die() {
    this.state = 'dying'; this.st = 1.6; this.inv = 99; AudioSys.sfx('roar');
  }
  update(dt) {
    this.base(dt);
    this.st -= dt;
    const p = Game.player, dx = p.x - this.x, dy = p.y - this.y;
    const v = U.dirVec[this.dir];
    switch (this.state) {
      case 'walk': {
        this.dir = U.vecDir(dx, dy);
        const sp = this.phase2 ? 40 : 28, vv = U.dirVec[this.dir];
        Game.move(this, vv.x * sp * dt, vv.y * sp * dt);
        const aligned = Math.abs(dx) < 14 || Math.abs(dy) < 14;
        if (this.st <= 0 && aligned) { this.state = 'windup'; this.st = this.phase2 ? 0.5 : 0.75; this.dir = U.vecDir(dx, dy); AudioSys.sfx('charge'); }
        break;
      }
      case 'windup':
        if (this.st <= 0) { this.state = 'charge'; this.st = 2.5; AudioSys.sfx('roll'); }
        break;
      case 'charge': {
        const sp = this.phase2 ? 230 : 180;
        const r = Game.move(this, v.x * sp * dt, v.y * sp * dt);
        if (Math.random() < 0.6) Game.dust(this.x, this.y);
        if (r.hitX || r.hitY || this.st <= 0) {
          Game.shake(0.3, 3); AudioSys.sfx('slam');
          if (this.phase2 && this.charges === 0) { this.charges = 1; this.state = 'windup'; this.st = 0.35; this.dir = U.vecDir(dx, dy); }
          else { this.charges = 0; this.state = 'flip'; this.st = this.phase2 ? 1.6 : 2.2; }
        }
        break;
      }
      case 'flip':
        if (this.st <= 0) { this.state = 'walk'; this.st = this.phase2 ? 0.7 : 1.3; }
        break;
      case 'dying':
        if (Math.random() < 0.4) Game.burst(this.x + U.rnd(-10, 10), this.y - 8 + U.rnd(-8, 8), U.pick(['#ffffff', '#ffe060', '#c04a5a']), 3);
        if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 8, 14); Game.bossDefeated('miniboss', this); }
        break;
    }
  }
  draw(ctx, cx, cy) {
    shadow(ctx, this.x - cx, this.y - cy, 18);
    const f = Math.floor(this.t * (this.state === 'charge' ? 14 : 5)) % 2;
    const st = this.state === 'flip' ? 'flip' : this.state === 'windup' && Math.floor(this.t * 14) % 2 ? 'windup' : 'n';
    let spr = Sprites.thornKnight(st, f);
    if (this.state !== 'flip') spr = Sprites.rotated(spr, this.dir, 'tk' + st + f);
    if (this.state === 'dying' && Math.floor(this.t * 20) % 2) spr = Sprites.tint(spr, '#ffffff', 'tkdie' + this.dir + st + f);
    const shake = this.state === 'windup' ? (Math.floor(this.t * 30) % 2 ? 1 : -1) : 0;
    this.x += shake; this.drawSpr(ctx, spr, cx, cy, 24, 22); this.x -= shake;
  }
}

// ---------------------------------------------------------------------------
// BOSS — Glumbo, the Gulep Mound
//   Hard while moving (sword bounces). Stun with the boomerang, or strike
//   while it's tired after a slam. Phase 2: angrier, spits, spawns slimes.
// ---------------------------------------------------------------------------
class Glumbo extends Enemy {
  constructor(x, y) {
    super(x, y, { hp: 12, dmg: 2, hb: { x: -17, y: -16, w: 34, h: 15 } });
    this.boss = true; this.bossName = 'Glumbo'; this.state = 'intro'; this.st = 1.4; this.hops = 0; this.z = 0; this.target = { x, y }; this.hopV = { x: 0, y: 0 }; this.spat = false; this.squash = 0;
  }
  get phase2() { return this.hp <= 6; }
  get soft() { return this.state === 'stun' || this.state === 'tired'; }
  canHurt() { return !this.soft && this.state !== 'dying' && this.state !== 'air'; }
  hurt(dmg, sx, sy, kind) {
    if (this.dead || this.state === 'dying' || this.z > 6) return false;
    if (!this.soft && kind === 'hammer') { this.state = 'stun'; this.st = 2.2; AudioSys.sfx('slam'); return false; }
    if (!this.soft) {
      if (this.inv > 0) return false;
      this.inv = 0.25; AudioSys.sfx('clank'); Game.burst(this.x, this.y - 14, '#ffffff', 5);
      Game.player.knock(this.x, this.y - 8, 120);
      return false;
    }
    return super.hurt(dmg, sx, sy);
  }
  boomHit() {
    if (this.z > 6 || this.state === 'dying') return;
    if (this.state === 'idle' || this.state === 'hop' || this.state === 'spitwind') { this.state = 'stun'; this.st = 2.6; this.z = 0; AudioSys.sfx('switch'); }
  }
  die() { this.state = 'dying'; this.st = 2.4; this.z = 0; this.inv = 99; AudioSys.sfx('roar'); AudioSys.playMusic('secret'); }
  roomBounds() { const r = Game.room; return { x0: r.rx * 320 + 40, x1: r.rx * 320 + 280, y0: r.ry * 176 + 44, y1: r.ry * 176 + 150 }; }
  update(dt) {
    this.base(dt);
    this.stunT = 0;
    this.st -= dt; this.squash = Math.max(0, this.squash - dt * 3);
    const p = Game.player;
    switch (this.state) {
      case 'intro': if (this.st <= 0) { AudioSys.sfx('roar'); Game.shake(0.5, 2); this.state = 'idle'; this.st = 0.6; } break;
      case 'idle':
        if (this.st <= 0) {
          if (this.hops < 3) {
            this.state = 'hop'; this.st = 0.55;
            const a = Math.atan2(p.y - this.y, p.x - this.x), sp = this.phase2 ? 95 : 70;
            this.hopV = { x: Math.cos(a) * sp, y: Math.sin(a) * sp };
          } else if (this.phase2 && !this.spat) { this.state = 'spitwind'; this.st = 0.6; }
          else { this.state = 'rise'; AudioSys.sfx('charge'); }
        }
        break;
      case 'hop':
        Game.move(this, this.hopV.x * dt, this.hopV.y * dt);
        this.z = Math.sin((1 - this.st / 0.55) * Math.PI) * 14;
        if (this.st <= 0) { this.z = 0; this.hops++; this.state = 'idle'; this.st = this.phase2 ? 0.2 : 0.35; this.squash = 1; Game.shake(0.12, 1.5); AudioSys.sfx('push'); }
        break;
      case 'spitwind':
        if (this.st <= 0) {
          this.spat = true; this.state = 'idle'; this.st = 0.5;
          const a = Math.atan2(p.y - this.y, p.x - this.x);
          [-0.35, 0, 0.35].forEach(o => Game.add(new GooBall(this.x, this.y - 12, Math.cos(a + o) * 110, Math.sin(a + o) * 110)));
          AudioSys.sfx('spit');
        }
        break;
      case 'rise':
        this.z += 320 * dt;
        if (this.z > 150) { this.state = 'air'; this.st = 1.0; }
        break;
      case 'air': {
        const b = this.roomBounds();
        if (this.st > 0.4) { this.target.x = U.clamp(p.x, b.x0, b.x1); this.target.y = U.clamp(p.y + 2, b.y0, b.y1); }
        if (this.st <= 0) { this.x = this.target.x; this.y = this.target.y; this.state = 'fall'; }
        break;
      }
      case 'fall':
        this.z -= 520 * dt;
        if (this.z <= 0) {
          this.z = 0; this.squash = 1.4; Game.shake(0.45, 4); AudioSys.sfx('slam');
          const n = this.phase2 ? 10 : 6;
          for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; Game.add(new GooBall(this.x + Math.cos(a) * 14, this.y - 6 + Math.sin(a) * 8, Math.cos(a) * 85, Math.sin(a) * 85)); }
          if (this.phase2) { Game.add(new Slime(this.x - 26, this.y + 4, true)); Game.add(new Slime(this.x + 26, this.y + 4, true)); }
          if (U.overlap(this.box(), Game.player.bodyBox())) Game.player.hurt(2, this.x, this.y - 10);
          this.state = 'tired'; this.st = this.phase2 ? 1.5 : 1.9; this.hops = 0; this.spat = false;
        }
        break;
      case 'tired': case 'stun':
        if (this.st <= 0) { this.state = 'idle'; this.st = 0.4; }
        break;
      case 'dying':
        if (Math.random() < 0.5) Game.burst(this.x + U.rnd(-18, 18), this.y - 12 + U.rnd(-10, 8), U.pick(['#ffffff', '#e4b8ff', '#9a4ad0']), 4);
        if (this.st <= 0) { this.dead = true; Game.poof(this.x, this.y - 10, 24); Game.bossDefeated('boss', this); }
        break;
    }
  }
  get sortY() { return this.y + (this.z > 20 ? 400 : 0); }
  draw(ctx, cx, cy) {
    // shadow / landing warning
    const sx = (this.state === 'air' || this.state === 'fall') ? this.target.x : this.x, sy = (this.state === 'air' || this.state === 'fall') ? this.target.y : this.y;
    const grow = this.state === 'air' ? 1 - this.st / 1.0 : this.state === 'fall' ? 1 : 1 - Math.min(this.z, 60) / 80;
    const w = 14 + 26 * U.clamp(grow, 0, 1);
    ctx.fillStyle = (this.state === 'air' && this.st < 0.4 && Math.floor(Game.time * 16) % 2) ? 'rgba(255,40,80,0.45)' : 'rgba(10,0,20,0.35)';
    ctx.beginPath(); ctx.ellipse(Math.round(sx - cx), Math.round(sy - cy - 1), w / 2, w / 6, 0, 0, Math.PI * 2); ctx.fill();
    if (this.state === 'air') return;
    let st = this.state === 'stun' ? 'stun' : this.soft ? (this.phase2 ? 'angry' : 'normal') : (this.phase2 ? 'angryhard' : 'hard');
    if (this.state === 'dying') st = 'stun';
    const f = Math.floor(this.t * 4) % 2;
    let spr = Sprites.glumbo(st, f);
    if (this.flash > 0 || (this.state === 'spitwind' && Math.floor(this.t * 16) % 2) || (this.state === 'dying' && Math.floor(this.t * 20) % 2)) spr = Sprites.tint(spr, '#ffffff', 'glumbo' + st + f);
    const sq = this.squash > 0 ? Math.sin(this.squash * 3) * 0.15 * this.squash : 0;
    const sw = 48 * (1 + sq), sh = 40 * (1 - sq);
    ctx.drawImage(spr, Math.round(this.x - sw / 2 - cx), Math.round(this.y - sh - this.z - cy + 4), Math.round(sw), Math.round(sh));
    if (this.state === 'stun') for (let i = 0; i < 4; i++) { const a = Game.time * 5 + i * 1.6; ctx.fillStyle = i % 2 ? '#ffe060' : '#fff'; ctx.fillRect(Math.round(this.x - cx + Math.cos(a) * 16), Math.round(this.y - cy - 40 + Math.sin(a) * 3), 2, 2); }
  }
}

// ---------------------------------------------------------------------------
// PROJECTILES & PICKUPS
// ---------------------------------------------------------------------------
const BALL_COLORS = { record: ['#2a2a34', '#1a1a22', '#ff60c0'], receipt: ['#ffffff', '#e0e0d0', '#ff60c0'], goo: ['#c070ff', '#9a4ad0', '#f0d0ff'], bolt: ['#fff080', '#ffd040', '#ffffff'], spark: ['#ffe070', '#ff8020', '#ffffff'], molten: ['#ff8020', '#c04010', '#ffe070'] };
class GooBall extends Ent {
  constructor(x, y, vx, vy, kind) { super(x, y); this.kind = kind || 'goo'; this.vx = vx; this.vy = vy; this.hb = { x: -3, y: -3, w: 6, h: 6 }; this.layer = 2; this.life = 4; this.t = 0; }
  update(dt) {
    this.t += dt; this.life -= dt;
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.life <= 0 || Game.projBlocked(this.x, this.y)) { this.pop(); return; }
    if (U.overlap(this.box(), Game.player.bodyBox())) { if (Game.player.hurt(1, this.x, this.y)) this.pop(); }
  }
  pop() { if (this.dead) return; this.dead = true; Game.burst(this.x, this.y, BALL_COLORS[this.kind][1], 5); }
  get sortY() { return this.y + 12; }
  draw(ctx, cx, cy) {
    const x = Math.round(this.x - cx), y = Math.round(this.y - cy);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(x - 3, y - 2, 6, 4); ctx.fillRect(x - 2, y - 3, 4, 6);
    const c = BALL_COLORS[this.kind];
    ctx.fillStyle = Math.floor(this.t * 12) % 2 ? c[0] : c[1]; ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.fillStyle = c[2]; ctx.fillRect(x - 1, y - 2, 1, 1);
  }
}

const BIG_ITEMS = ['heartpiece', 'heart_container', 'fragment', 'ball', 'key', 'shanty'];
class Pickup extends Ent {
  constructor(x, y, item, o = {}) {
    super(x, y);
    this.item = item; this.n = o.n || 1; this.id = o.id; this.hiddenObj = !!o.hidden; this.life = o.id || BIG_ITEMS.includes(item) ? Infinity : 11;
    this.t = Math.random() * 3; this.vz = o.pop ? 70 : 0; this.z = o.pop ? 1 : 0; this.hb = { x: -5, y: -9, w: 10, h: 10 }; this.carried = null;
  }
  update(dt) {
    this.t += dt;
    if (this.carried) { this.x = this.carried.x; this.y = this.carried.y + 6; return; }
    if (this.z > 0 || this.vz > 0) { this.vz -= 300 * dt; this.z += this.vz * dt; if (this.z <= 0) { this.z = 0; this.vz = 0; } }
    this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    if (this.z < 4 && Game.player.state !== 'dead' && Game.revealed(this) && U.overlap(this.box(), Game.player.bodyBox())) this.collect();
  }
  collect() {
    if (this.dead) return;
    this.dead = true;
    if (this.id) S.flags['got_' + this.id] = true;
    Game.collectPickup(this);
  }
  draw(ctx, cx, cy) {
    if (this.life < 3 && Math.floor(this.t * 10) % 2) return;
    const ic = this.item === 'farkles' ? 'farkle' : this.item;
    const bob = BIG_ITEMS.includes(this.item) ? Math.round(Math.sin(this.t * 3) * 1.5) : 0;
    if (!this.carried) shadow(ctx, this.x - cx, this.y - cy, 8);
    const spr = Sprites.icon(ic);
    if (BIG_ITEMS.includes(this.item) || ic === 'goo') ctx.drawImage(spr, Math.round(this.x - 8 - cx), Math.round(this.y - 15 - this.z - cy + bob));
    else ctx.drawImage(spr, 0, 0, 16, 16, Math.round(this.x - 6 - cx), Math.round(this.y - 12 - this.z - cy), 12, 12);
    if (BIG_ITEMS.includes(this.item) && Math.floor(this.t * 3) % 4 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(this.x - cx + 4), Math.round(this.y - 15 - cy + bob), 1, 1); }
  }
}

// ---------------------------------------------------------------------------
// WORLD OBJECTS & PUZZLE PIECES
// ---------------------------------------------------------------------------
class TileObj extends Ent {
  constructor(o) { super(o.x * TILE + 8, o.y * TILE + 16); this.o = o; this.tx = o.x; this.ty = o.y; this.hb = { x: -8, y: -16, w: 16, h: 16 }; }
}
class Chest extends TileObj {
  constructor(o) {
    super(o);
    this.opened = !!S.flags['chest_' + o.id];
    this.visible = !o.appear || o.appear() || this.opened;
    this.solid = this.visible; this.interactive = true; this.hb = { x: -8, y: -13, w: 16, h: 13 };
  }
  update() {
    if (!this.visible && this.o.appear()) { this.visible = true; this.solid = true; Game.poof(this.x, this.y - 8, 10); AudioSys.jingle('secret'); }
  }
  interact() {
    if (!this.visible) return false;
    if (this.opened) { Dialogue.start([N('The chest is empty.')]); return true; }
    this.opened = true; S.flags['chest_' + this.o.id] = true;
    AudioSys.sfx('chest');
    Dialogue.start(Game.itemGetSteps(this.o.item, this.o.n || 1));
    return true;
  }
  draw(ctx, cx, cy) {
    if (!this.visible) return;
    ctx.drawImage(Sprites.object('chest', (this.o.big ? 2 : 0) + (this.opened ? 1 : 0)), Math.round(this.x - 8 - cx), Math.round(this.y - 16 - cy));
  }
}
class Block extends TileObj {
  constructor(o) { super(o); this.solid = true; this.home = { tx: o.x, ty: o.y }; this.move = null; this.hb = { x: -8, y: -16, w: 16, h: 16 }; }
  push(dir) {
    if (this.move) return false;
    const d = U.dirVec[dir], nx = this.tx + d.x, ny = this.ty + d.y;
    const ch = Game.map.tile(nx, ny);
    if (Tiles.solid(ch)) return false;
    const box = { x: nx * TILE + 1, y: ny * TILE + 1, w: 14, h: 14 };
    for (const e of Game.ents) if (e !== this && !e.dead && (e.solid || e.enemy) && U.overlap(box, e.box())) return false;
    this.move = { fx: this.x, fy: this.y, t: 0 };
    this.tx = nx; this.ty = ny;
    AudioSys.sfx('push');
    return true;
  }
  reset() { this.tx = this.home.tx; this.ty = this.home.ty; this.x = this.tx * TILE + 8; this.y = this.ty * TILE + 16; this.move = null; }
  update(dt) {
    if (!this.move) return;
    this.move.t += dt / 0.3;
    const tx = this.tx * TILE + 8, ty = this.ty * TILE + 16;
    if (this.move.t >= 1) { this.x = tx; this.y = ty; this.move = null; }
    else { this.x = U.lerp(this.move.fx, tx, this.move.t); this.y = U.lerp(this.move.fy, ty, this.move.t); }
  }
  draw(ctx, cx, cy) { ctx.drawImage(Sprites.object('block'), Math.round(this.x - 8 - cx), Math.round(this.y - 16 - cy)); }
}
class Plate extends TileObj {
  constructor(o) { super(o); this.layer = 0; this.pressed = false; }
  update() {
    const r = { x: this.tx * TILE + 3, y: this.ty * TILE + 3, w: 10, h: 10 };
    let p = U.overlap(r, Game.player.box());
    if (!p) for (const e of Game.ents) if (e instanceof Block && !e.move && e.tx === this.tx && e.ty === this.ty) { p = true; break; }
    if (p && this.o.timer) Game.setTimer(this.o.timer, this.o.dur);
    if (p !== this.pressed) {
      this.pressed = p;
      if (p) {
        AudioSys.sfx('switch');
        if (this.o.group && !S.flags[this.o.group]) {
          const all = Game.ents.filter(e => e instanceof Plate && e.o.group === this.o.group);
          if (all.every(e => e.pressed)) { S.flags[this.o.group] = true; Game.delay(0.4, () => AudioSys.jingle('puzzle')); }
        }
      }
    }
  }
  draw(ctx, cx, cy) { ctx.drawImage(Sprites.object('plate', this.pressed || (this.o.group && S.flags[this.o.group]) ? 1 : 0), Math.round(this.x - 8 - cx), Math.round(this.y - 16 - cy)); }
}
class Gate extends TileObj {
  constructor(o) {
    super(o);
    this.hb = { x: -8, y: -16, w: o.w * TILE, h: o.h * TILE };
    this.isOpen = !!o.open(); this.amt = this.isOpen ? 1 : 0; this.solid = !this.isOpen;
  }
  update(dt) {
    let want = !!this.o.open();
    if (!want && this.isOpen && U.overlap(this.box(), Game.player.box())) want = true;
    if (want !== this.isOpen) { this.isOpen = want; AudioSys.sfx('door'); }
    this.amt = U.approach(this.amt, this.isOpen ? 1 : 0, dt * 5);
    this.solid = this.amt < 0.6;
  }
  get sortY() { return this.y - 16 + this.o.h * TILE; }
  draw(ctx, cx, cy) {
    if (this.amt >= 1) return;
    const bars = Sprites.object('bars');
    const vis = Math.round(16 * (1 - this.amt));
    for (let j = 0; j < this.o.h; j++) for (let i = 0; i < this.o.w; i++) {
      const px = Math.round((this.tx + i) * TILE - cx), py = Math.round((this.ty + j) * TILE - cy);
      if (vis > 0) ctx.drawImage(bars, 0, 16 - vis, 16, vis, px, py, 16, vis);
    }
  }
}
class LockDoor extends TileObj {
  constructor(o) { super(o); this.hb = { x: -8, y: -16, w: o.w * TILE, h: o.h * TILE }; this.opened = !!S.flags['door_' + o.id]; this.solid = !this.opened; this.interactive = !this.opened; }
  tryUnlock(bump) {
    if (this.opened) return false;
    const k = S.keys[Game.mapId] || 0;
    if (k <= 0) { if (!bump) Dialogue.start(THINGS.locked()); return !bump; }
    S.keys[Game.mapId] = k - 1;
    this.opened = true; this.solid = false; this.interactive = false; S.flags['door_' + this.o.id] = true;
    AudioSys.sfx('unlock'); Game.poof(this.x, this.y, 8);
    return true;
  }
  interact() { return this.tryUnlock(false); }
  draw(ctx, cx, cy) {
    if (this.opened) return;
    for (let j = 0; j < this.o.h; j++) for (let i = 0; i < this.o.w; i++) ctx.drawImage(Sprites.object('lockdoor'), Math.round((this.tx + i) * TILE - cx), Math.round((this.ty + j) * TILE - cy));
  }
}
class Crystal extends TileObj {
  constructor(o) { super(o); this.solid = true; this.hb = { x: -6, y: -14, w: 12, h: 13 }; }
  hit() {
    if (S.flags[this.o.id]) { AudioSys.sfx('switch'); return; }
    S.flags[this.o.id] = true;
    AudioSys.sfx('switch'); Game.shake(0.15, 1); Game.burst(this.x, this.y - 8, '#80c0ff', 8);
    Game.delay(0.5, () => AudioSys.jingle('puzzle'));
  }
  draw(ctx, cx, cy) { ctx.drawImage(Sprites.object('crystal', S.flags[this.o.id] ? 1 : 0), Math.round(this.x - 8 - cx), Math.round(this.y - 16 - cy)); }
}
class Sign extends TileObj {
  constructor(o) { super(o); this.solid = true; this.interactive = true; this.hb = { x: -6, y: -8, w: 12, h: 8 }; }
  interact() { Dialogue.start(this.o.text.split('\n').map(t => N(t))); return true; }
  draw(ctx, cx, cy) { ctx.drawImage(Sprites.object('sign'), Math.round(this.x - 8 - cx), Math.round(this.y - 16 - cy)); }
}
class Prop extends TileObj {   // fountain, obelisk, puddle, lectern, cocoon, rift
  constructor(o) {
    super(o);
    this.kind = o.type; this.interactive = true; this.t = Math.random() * 5;
    if (this.kind === 'fountain') { this.solid = true; this.hb = { x: -8, y: -16, w: 48, h: 46 }; }
    if (this.kind === 'obelisk' || this.kind === 'lectern' || this.kind === 'cocoon') { this.solid = true; this.hb = { x: -7, y: -12, w: 14, h: 12 }; }
    if (this.kind === 'puddle') { this.layer = 0; this.hb = { x: -7, y: -10, w: 14, h: 8 }; }
    if (this.kind === 'rift') { this.hb = { x: -8, y: -20, w: 16, h: 26 }; this.layer = 2; }
  }
  update(dt) { this.t += dt; }
  interact() {
    const fn = { fountain: THINGS.fountain, obelisk: THINGS.obelisk, puddle: THINGS.puddle, lectern: THINGS.lectern, cocoon: THINGS.cocoon, rift: Game.mapId === 'fortress' ? THINGS.fortressRift : Game.mapId === 'unknown' ? THINGS.unknownRift : CUTSCENES.rift }[this.kind];
    if (this.kind === 'lectern' && !this.near()) return false;
    Dialogue.start(fn());
    return true;
  }
  near() { return U.dist(this.x, this.y, Game.player.x, Game.player.y) < 30; }
  get sortY() { return this.kind === 'fountain' ? this.y + 30 : this.y; }
  draw(ctx, cx, cy) {
    const px = Math.round(this.x - 8 - cx), py = Math.round(this.y - 16 - cy), t = this.t;
    switch (this.kind) {
      case 'fountain': {
        ctx.fillStyle = '#6a6460'; ctx.fillRect(px + 1, py + 3, 46, 44);
        ctx.fillStyle = '#d0ccc4'; ctx.fillRect(px + 2, py + 2, 44, 42);
        ctx.fillStyle = '#a8a29a'; ctx.fillRect(px + 2, py + 40, 44, 4);
        const gw = Game.map.world === 'gulep';
        ctx.fillStyle = gw ? '#5a1a80' : '#3a7bd5'; ctx.fillRect(px + 6, py + 6, 36, 32);
        ctx.fillStyle = gw ? '#c070ff' : '#7ab4f8';
        for (let i = 0; i < 6; i++) ctx.fillRect(px + 8 + ((i * 7 + Math.floor(t * 8)) % 30), py + 9 + i * 5, 4, 1);
        // purple swirl
        ctx.fillStyle = '#9a4ad0';
        for (let i = 0; i < 8; i++) { const a = t * 1.5 + i * 0.8; ctx.fillRect(px + 24 + Math.round(Math.cos(a) * (3 + i)), py + 22 + Math.round(Math.sin(a) * (2 + i * 0.6)), 2, 2); }
        ctx.fillStyle = '#b8b2aa'; ctx.fillRect(px + 20, py + 12, 8, 14); ctx.fillStyle = '#e0dcd4'; ctx.fillRect(px + 21, py + 12, 3, 14);
        ctx.fillStyle = '#cfe8ff'; const jet = Math.floor(t * 10) % 3;
        ctx.fillRect(px + 23, py + 2 - jet, 2, 10); ctx.fillRect(px + 19 - jet, py + 6, 2, 2); ctx.fillRect(px + 27 + jet, py + 6, 2, 2);
        break;
      }
      case 'obelisk':
        ctx.fillStyle = '#140a1c'; ctx.fillRect(px + 3, py - 16, 10, 31);
        ctx.fillStyle = '#2a2234'; ctx.fillRect(px + 4, py - 14, 8, 28); ctx.fillStyle = '#4a4058'; ctx.fillRect(px + 4, py - 14, 2, 28);
        ctx.fillStyle = '#5a5070'; ctx.fillRect(px + 5, py - 17, 6, 3);
        ctx.fillStyle = Math.floor(t * 2) % 2 ? '#c070ff' : '#8a40c0'; ctx.fillRect(px + 7, py - 6, 2, 2); ctx.fillRect(px + 7, py, 2, 2);
        ctx.fillStyle = 'rgba(10,0,20,0.3)'; ctx.fillRect(px + 2, py + 14, 12, 2);
        break;
      case 'puddle': {
        const s = Math.sin(t * 2) * 1;
        ctx.fillStyle = '#5a2090'; ctx.beginPath(); ctx.ellipse(px + 8, py + 10, 7 + s, 4, 0, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#9a4ad0'; ctx.beginPath(); ctx.ellipse(px + 8, py + 10, 5 + s, 3, 0, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#e4b8ff'; ctx.fillRect(px + 5 + Math.floor(t * 2) % 5, py + 9, 2, 1);
        break;
      }
      case 'lectern':
        if (!this.near()) return;
        ctx.drawImage(Sprites.object('lectern'), px, py);
        break;
      case 'cocoon': {
        const s = 1 + Math.sin(t * 4) * 0.05;
        ctx.drawImage(Sprites.object('cocoon'), Math.round(this.x - 8 * s - cx), Math.round(this.y - 16 * s - cy), Math.round(16 * s), Math.round(16 * s));
        break;
      }
      case 'rift': {
        const h = 22;
        for (let i = 0; i < h; i++) {
          const w = Math.sin((i / h) * Math.PI) * (4 + Math.sin(t * 6 + i) * 1.5);
          ctx.fillStyle = i % 3 === 0 ? '#40e0d0' : '#c070ff';
          ctx.fillRect(Math.round(this.x - cx - w), py - 6 + i, Math.max(1, Math.round(w * 2)), 1);
        }
        ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(this.x - cx), py - 4 + Math.floor(t * 20) % 18, 1, 2);
        break;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// NPC & COMPANION
// ---------------------------------------------------------------------------
class NPC extends Ent {
  constructor(def) {
    super(def.x * TILE, def.y * TILE + 14);
    this.def = def; this.dir = def.dir || 'down'; this.solid = true; this.interactive = true;
    this.hb = { x: -6, y: -7, w: 12, h: 8 }; this.home = { x: this.x, y: this.y };
    this.st = U.rnd(1, 3); this.walkV = null; this.anim = 0; this.blinkT = U.rnd(1, 4); this.path = null; this.talkT = 0;
  }
  update(dt) {
    this.blinkT -= dt; if (this.blinkT < -0.15) this.blinkT = U.rnd(2, 5);
    this.talkT = Math.max(0, this.talkT - dt);
    if (this.path) {
      const p = this.path[0];
      const d = U.dist(this.x, this.y, p.x, p.y);
      if (d < 2) { this.path.shift(); if (!this.path.length) { this.path = null; if (this.onPathEnd) this.onPathEnd(); } return; }
      const sp = 52 * dt;
      this.dir = U.vecDir(p.x - this.x, p.y - this.y);
      this.x += (p.x - this.x) / d * Math.min(sp, d); this.y += (p.y - this.y) / d * Math.min(sp, d);
      this.anim += dt * 8;
      return;
    }
    if (Dialogue.active && Dialogue.npc === this) return;
    if (!this.def.wander) return;
    this.st -= dt;
    if (this.walkV) {
      const r = Game.move(this, this.walkV.x * 26 * dt, this.walkV.y * 26 * dt);
      this.anim += dt * 7;
      const far = U.dist(this.x, this.y, this.home.x, this.home.y) > this.def.wander * TILE;
      if (r.hitX || r.hitY || this.st <= 0 || far) {
        if (far) { this.walkV = { x: Math.sign(this.home.x - this.x) * (Math.abs(this.home.x - this.x) > 4 ? 1 : 0), y: Math.sign(this.home.y - this.y) * (Math.abs(this.home.y - this.y) > 4 ? 1 : 0) }; this.st = 0.6; }
        else { this.walkV = null; this.st = U.rnd(1.5, 4); this.anim = 0; }
      }
      if (this.walkV && (this.walkV.x || this.walkV.y)) this.dir = U.vecDir(this.walkV.x, this.walkV.y);
    } else if (this.st <= 0) {
      const d = U.pick(['up', 'down', 'left', 'right']); this.walkV = { ...U.dirVec[d] }; this.dir = d; this.st = U.rnd(0.5, 1.4);
    }
  }
  interact(p) {
    this.dir = U.opposite[p.dir];
    this.walkV = null;
    const steps = this.def.talk();
    if (!steps || !steps.length) return false;
    Dialogue.start(steps, { npc: this, name: this.def.name });
    return true;
  }
  draw(ctx, cx, cy) {
    const moving = this.path || this.walkV;
    const frame = moving ? [1, 0, 2, 0][Math.floor(this.anim) % 4] : 0;
    const spr = Sprites.humanoid(LOOKS[this.def.look], this.dir, frame, 'stand', this.blinkT < 0);
    shadow(ctx, this.x - cx, this.y - cy, 10);
    ctx.drawImage(spr, Math.round(this.x - 8 - cx), Math.round(this.y - 19 - cy));
  }
}
class Companion extends Ent {
  constructor(x, y) { super(x, y); this.dir = 'down'; this.anim = 0; this.moving = false; this.interactive = true; this.hb = { x: -6, y: -7, w: 12, h: 8 }; this.blinkT = 2; }
  update(dt) {
    this.blinkT -= dt; if (this.blinkT < -0.15) this.blinkT = U.rnd(2, 5);
    const tr = Game.trail;
    const target = tr.length > 16 ? tr[tr.length - 16] : null;
    this.moving = false;
    if (target) {
      const d = U.dist(this.x, this.y, target.x, target.y);
      if (d > 1.5) {
        const sp = Math.min(d, Math.max(80, d * 6) * dt);
        this.dir = U.vecDir(target.x - this.x, target.y - this.y);
        this.x += (target.x - this.x) / d * sp; this.y += (target.y - this.y) / d * sp;
        this.moving = true; this.anim += dt * 8;
      }
    }
  }
  interact(p) {
    this.dir = U.opposite[p.dir];
    Dialogue.start(cycle('david_follow', [
      [say('David', 'Is it me, or are the walls breathing?')],
      [say('David', 'Lead the way, Yves. I\'ll provide moral support. From back here.')],
      [say('David', 'If anything jumps out, I\'m going to scream. It\'s not a strategy. It\'s just going to happen.')],
      [say('David', 'Girtha\'s workshop is by the town square, east side. I\'d go myself, but my legs have opinions.')],
    ]));
    return true;
  }
  draw(ctx, cx, cy) {
    const frame = this.moving ? [1, 0, 2, 0][Math.floor(this.anim) % 4] : 0;
    shadow(ctx, this.x - cx, this.y - cy, 10);
    ctx.drawImage(Sprites.humanoid(LOOKS.david, this.dir, frame, 'stand', this.blinkT < 0), Math.round(this.x - 8 - cx), Math.round(this.y - 19 - cy));
  }
}

const ENEMY_TYPES = { slime: Slime, bat: Bat, thornbug: Thornbug, spitter: Spitter, chicken: Chicken, thornknight: ThornKnight, glumbo: Glumbo };
const OBJECT_TYPES = { chest: Chest, block: Block, plate: Plate, gate: Gate, lockdoor: LockDoor, crystal: Crystal, sign: Sign,
  fountain: Prop, obelisk: Prop, puddle: Prop, lectern: Prop, cocoon: Prop, rift: Prop };
