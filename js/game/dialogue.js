'use strict';
/* =========================================================================
   DIALOGUE — typewriter text boxes, portraits, choices, scripted steps
   ========================================================================= */
const Dialogue = {
  active: false, queue: [], npc: null, name: null, onEnd: null, page: null, ask: null, waitT: 0, blip: 0, rects: [],
  start(steps, o = {}) {
    this.queue = steps.slice(); this.npc = o.npc || null; this.name = o.name || null; this.onEnd = o.onEnd || null;
    this.active = true; this.page = null; this.ask = null; this.waitT = 0;
    if (Game.player) { Game.player.moving = false; Game.player.frame = 0; }
    this.next();
  },
  push(steps) { this.queue.unshift(...steps); },
  fmt(t) {
    const touch = Input.isTouch();
    const map = touch
      ? { ATK: 'the ATK button', USE: 'the TALK button', ITEM: 'the ITEM button', DODGE: 'the ROLL button', RUN: 'Push the stick all the way', MENU: 'Tap MENU' }
      : { ATK: 'SPACE', USE: 'E', ITEM: 'Q', DODGE: 'C', RUN: 'Hold SHIFT', MENU: 'Press ESC (or TAB)' };
    return String(t).replace(/\{(\w+)\}/g, (m, k) => map[k] || m);
  },
  next() {
    this.page = null; this.ask = null;
    while (this.queue.length) {
      let st = this.queue.shift();
      if (typeof st === 'string') st = { s: this.name, t: st };
      if (st.fn) { st.fn(); if (!this.active) return; continue; }
      if (st.get) { this.queue.unshift(...Game.itemGetSteps(st.get, st.n || 1)); continue; }
      if (st.wait) { this.waitT = st.wait; return; }
      if (st.jingle) { AudioSys.jingle(st.jingle); continue; }
      if (st.ask) { this.showText(this.name, st.ask); this.ask = { opts: st.opts, sel: 0 }; return; }
      if (st.n != null) { this.showText(null, st.n); return; }
      if (st.t != null) { this.showText(st.s, st.t); return; }
    }
    this.end();
  },
  showText(speaker, text) {
    text = this.fmt(text);
    const look = speaker && SPEAKERS[speaker] ? LOOKS[SPEAKERS[speaker]] : null;
    const lines = Font.wrap(text, look ? 250 : 296);
    this.page = { speaker, look, lines, pi: 0, shown: 0 };
  },
  curLines() { return this.page ? this.page.lines.slice(this.page.pi * 3, this.page.pi * 3 + 3) : []; },
  total() { return this.curLines().reduce((n, l) => n + l.replace(/\^/g, '').length, 0); },
  end() {
    this.active = false; this.page = null; this.ask = null;
    const cb = this.onEnd; this.onEnd = null; this.npc = null; this.name = null;
    Input.clearAll();
    if (cb) cb();
    Game.onDialogueEnd();
  },
  update(dt) {
    if (!this.active) return;
    if (this.waitT > 0) { this.waitT -= dt; if (this.waitT <= 0) this.next(); return; }
    const p = this.page;
    if (!p) return;
    const total = this.total();
    const speed = { slow: 28, normal: 55, fast: 130 }[Game.settings.textSpeed] || 55;
    if (p.shown < total) {
      const before = Math.floor(p.shown);
      p.shown = Math.min(total, p.shown + dt * speed);
      if (Math.floor(p.shown / 2) !== Math.floor(before / 2)) AudioSys.sfx('text');
    }
    const lastPage = (p.pi + 1) * 3 >= p.lines.length;
    if (this.ask && p.shown >= total && lastPage) {
      if (Input.pressed('up')) { this.ask.sel = (this.ask.sel + this.ask.opts.length - 1) % this.ask.opts.length; AudioSys.sfx('menuMove'); }
      if (Input.pressed('down')) { this.ask.sel = (this.ask.sel + 1) % this.ask.opts.length; AudioSys.sfx('menuMove'); }
      for (let i = 0; i < this.rects.length; i++) if (Input.consumeClick(this.rects[i])) { this.ask.sel = i; this.choose(); return; }
      if (Input.confirm()) this.choose();
      return;
    }
    const adv = Input.confirm() || Input.clicks().length > 0;
    if (adv) {
      Input.clearAll();
      if (p.shown < total) p.shown = total;
      else if (!lastPage) { p.pi++; p.shown = 0; }
      else this.next();
    }
  },
  choose() {
    const opt = this.ask.opts[this.ask.sel];
    AudioSys.sfx('menuSelect');
    Input.clearAll();
    this.queue.unshift(...opt[1]);
    this.next();
  },
  draw(ctx) {
    if (!this.active || !this.page) return;
    const p = this.page;
    const top = Game.player && (Game.player.y - Game.cam.y) > PLAY_H * 0.62;
    const bx = 4, bw = VW - 8, bh = 50, by = top ? HUD_H + 4 : VH - bh - 4;
    UI.panel(ctx, bx, by, bw, bh);
    let tx = bx + 8;
    if (p.look) {
      ctx.fillStyle = '#2a1e48'; ctx.fillRect(bx + 5, by + 5, 40, 40);
      ctx.fillStyle = '#5a4a8a'; ctx.fillRect(bx + 5, by + 5, 40, 1); ctx.fillRect(bx + 5, by + 44, 40, 1); ctx.fillRect(bx + 5, by + 5, 1, 40); ctx.fillRect(bx + 44, by + 5, 1, 40);
      ctx.save(); ctx.beginPath(); ctx.rect(bx + 6, by + 6, 38, 38); ctx.clip();
      ctx.drawImage(Sprites.humanoid(p.look, 'down', 0, 'stand', Math.floor(Game.time * 1.3) % 6 === 0), bx + 9, by + 6, 32, 40);
      ctx.restore();
      tx = bx + 52;
    }
    if (p.speaker) {
      const nw = Font.width(p.speaker) + 10, ny = top ? by + bh - 1 : by - 10;
      UI.panel(ctx, bx + 6, ny, nw, 11, true);
      Font.draw(ctx, p.speaker, bx + 11, ny + 2, '#ffd84a');
    }
    let left = Math.floor(p.shown);
    this.curLines().forEach((line, i) => {
      // reveal respecting ^ markup
      let out = '', cnt = 0;
      for (const ch of line) { if (ch === '^') { out += ch; continue; } if (cnt >= left) break; out += ch; cnt++; }
      left -= cnt;
      Font.draw(ctx, out, tx, by + 9 + i * 12, '#f4f0e8', { shadow: true });
    });
    const total = this.total(), lastPage = (p.pi + 1) * 3 >= p.lines.length;
    if (p.shown >= total && !(this.ask && lastPage) && Math.floor(Game.time * 3) % 2) Font.draw(ctx, '▼', bx + bw - 12, by + bh - 11, '#ffd84a');
    this.rects = [];
    if (this.ask && p.shown >= total && lastPage) {
      const ow = Math.max(...this.ask.opts.map(o => Font.width(o[0]))) + 24, oh = this.ask.opts.length * 13 + 8;
      const ox = bx + bw - ow - 2, oy = top ? by + bh + 4 : by - oh - 4;
      UI.panel(ctx, ox, oy, ow, oh);
      this.ask.opts.forEach((o, i) => {
        const r = { x: ox + 2, y: oy + 4 + i * 13, w: ow - 4, h: 13 };
        this.rects.push(r);
        if (i === this.ask.sel) { ctx.fillStyle = '#3a2a6a'; ctx.fillRect(r.x, r.y, r.w, r.h - 1); Font.draw(ctx, '►', ox + 6, r.y + 3, '#ffd84a'); }
        Font.draw(ctx, o[0], ox + 16, r.y + 3, i === this.ask.sel ? '#ffffff' : '#c8c0e0');
      });
    }
  },
};
