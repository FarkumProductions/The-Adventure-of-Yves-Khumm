'use strict';
/* =========================================================================
   UI — HUD, toasts, banners, title screen, pause menu (items / quests /
   map / trophies / options / system), settings, save slots, credits,
   game over. All menus work with keyboard, gamepad-style d-pad and touch.
   ========================================================================= */
const Menu = {
  focus: {}, widgets: [], screen: '',
  begin(screen) { this.screen = screen; this.widgets = []; },
  add(w) { this.widgets.push(w); return w; },
  btn(id, x, y, w, h, label, onClick, o = {}) { return this.add(Object.assign({ id, x, y, w, h, label, onClick }, o)); },
  nav(f, d, ws) {
    const cx = f.x + f.w / 2, cy = f.y + f.h / 2;
    let best = null, bs = 1e9;
    for (const w of ws) {
      if (w === f) continue;
      const dx = w.x + w.w / 2 - cx, dy = w.y + w.h / 2 - cy;
      const prim = d === 'down' ? dy : d === 'up' ? -dy : d === 'right' ? dx : -dx;
      const sec = d === 'down' || d === 'up' ? Math.abs(dx) : Math.abs(dy);
      if (prim <= 2) continue;
      const s = prim + sec * 2.2;
      if (s < bs) { bs = s; best = w; }
    }
    if (!best && (d === 'up' || d === 'down')) {   // wrap vertically
      const sorted = ws.filter(w => w !== f).sort((a, b) => (a.y - b.y) || Math.abs(a.x - f.x) - Math.abs(b.x - f.x));
      best = d === 'down' ? sorted.find(w => Math.abs(w.x - f.x) < 40) || sorted[0] : sorted.reverse().find(w => Math.abs(w.x - f.x) < 40) || sorted[0];
    }
    return best;
  },
  focused() { const ws = this.widgets.filter(w => !w.skip); return ws.find(w => w.id === this.focus[this.screen]) || ws[0]; },
  end(ctx) {
    const ws = this.widgets.filter(w => !w.skip);
    let f = this.focused();
    let acted = false;
    for (const w of ws) {
      const c = Input.consumeClick(w);
      if (c) { this.focus[this.screen] = w.id; f = w; if (!w.disabled && w.onClick) { AudioSys.sfx('menuSelect'); w.onClick(c); } acted = true; break; }
    }
    if (!acted && f) {
      for (const d of ['up', 'down', 'left', 'right']) {
        if (!Input.pressed(d)) continue;
        if (d === 'left' && f.onLeft) { f.onLeft(); AudioSys.sfx('menuMove'); continue; }
        if (d === 'right' && f.onRight) { f.onRight(); AudioSys.sfx('menuMove'); continue; }
        const n = this.nav(f, d, ws);
        if (n) { f = n; AudioSys.sfx('menuMove'); }
      }
      this.focus[this.screen] = f.id;
      if (Input.pressed('confirm') || Input.pressed('attack') || Input.pressed('interact')) {
        if (!f.disabled && f.onClick) { AudioSys.sfx('menuSelect'); f.onClick(null); }
        else if (f.disabled) AudioSys.sfx('error');
      }
    }
    // draw
    const fid = this.focus[this.screen];
    for (const w of this.widgets) {
      const foc = w.id === fid;
      if (w.draw) { w.draw(ctx, foc, w); continue; }
      UI.panel(ctx, w.x, w.y, w.w, w.h, !foc);
      if (foc) { ctx.fillStyle = '#4a3a8a'; ctx.fillRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4); }
      const col = w.disabled ? '#6a6080' : foc ? '#ffffff' : '#d8d0f0';
      Font.draw(ctx, w.label, w.align === 'left' ? w.x + 14 : w.x + w.w / 2, w.y + Math.floor((w.h - 7) / 2), col, { align: w.align === 'left' ? 'left' : 'center', shadow: true });
      if (foc && !w.disabled) Font.draw(ctx, '►', w.x + 4, w.y + Math.floor((w.h - 7) / 2), '#ffd84a');
    }
  },
};

const UI = {
  toasts: [], bannerObj: null, cardObj: null, screen: 'title', pauseTab: 0, confirmObj: null, questScroll: 0, creditsT: 0, slotMode: 'load',
  TABS: ['ITEMS', 'QUESTS', 'MAP', 'TROPHIES', 'OPTIONS', 'SYSTEM'],
  panel(ctx, x, y, w, h, dim) {
    ctx.fillStyle = '#0c0818'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = dim ? '#3a3060' : '#e8d8a8'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = dim ? '#1a1430' : '#1c1438'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    if (!dim) { ctx.fillStyle = '#2c2258'; ctx.fillRect(x + 2, y + 2, w - 4, 1); }
  },
  toast(text, type) {
    if (this.toasts.some(t => t.text === text)) return;
    this.toasts.push({ text, type, t: 0 });
    if (this.toasts.length > 4) this.toasts.shift();
  },
  banner(title, sub) { this.bannerObj = { title, sub, t: 0 }; },
  card(title, lines, onClose) { this.cardObj = { title, lines, onClose, t: 0 }; },
  confirm(text, yes, no) { this.confirmObj = { text, yes, no }; Menu.focus.confirm = 'no'; },
  update(dt) {
    this.toasts.forEach(t => t.t += dt);
    this.toasts = this.toasts.filter(t => t.t < 3);
    if (this.bannerObj) { this.bannerObj.t += dt; if (this.bannerObj.t > 3) this.bannerObj = null; }
    if (this.cardObj) this.cardObj.t += dt;
  },

  // ------------------------------------------------------------------ HUD
  drawHUD(ctx) {
    ctx.fillStyle = '#140c28'; ctx.fillRect(0, 0, VW, HUD_H);
    ctx.fillStyle = '#3a2a6a'; ctx.fillRect(0, HUD_H - 1, VW, 1);
    const hearts = S.maxHp / 2;
    const low = S.hp <= 2 && Math.floor(Game.time * 3) % 2;
    for (let i = 0; i < hearts; i++) {
      const kind = S.hp >= (i + 1) * 2 ? 'full' : S.hp === i * 2 + 1 ? 'half' : 'empty';
      ctx.drawImage(Sprites.hudHeart(kind), 3 + i * 10, low && kind !== 'empty' ? 2 : 3);
    }
    let x = 8 + hearts * 10 + 6;
    ctx.drawImage(Sprites.icon('farkle'), 0, 0, 16, 16, x, 2, 12, 12);
    Font.draw(ctx, String(S.farkles), x + 14, 5, '#ffe080', { shadow: true });
    x += 44;
    if (Game.map && Game.map.type === 'dungeon') {
      ctx.drawImage(Sprites.icon('key'), 0, 0, 16, 16, x, 2, 12, 12);
      Font.draw(ctx, '×' + (S.keys[Game.mapId] || 0), x + 13, 5, '#ffffff', { shadow: true });
      x += 34;
    }
    // map / region name
    if (Game.saveFlash > 0) Font.draw(ctx, 'SAVED', 246, 5, Math.floor(Game.time * 6) % 2 ? '#80ffa0' : '#40c060', { align: 'right' });
    else if (Game.map) {
      let name = Game.map.name;
      while (name.length > 3 && Font.width(name) > 246 - x - 4) name = name.slice(0, -1);
      if (name !== Game.map.name) name = name.slice(0, -1) + '.';
      Font.draw(ctx, name, 246, 5, '#8a80b0', { align: 'right' });
    }
    // equipped item
    const ix = VW - 46;
    UI.panel(ctx, ix, 1, 44, 14, true);
    Font.draw(ctx, Input.isTouch() ? 'ITEM' : 'Q', ix + 4, 5, '#ffd84a');
    if (S.items.lantern && Game.lanternOn) { ctx.fillStyle = Math.floor(Game.time * 2) % 2 ? '#80f0e0' : '#40c0b0'; ctx.fillRect(ix - 6, 5, 4, 6); ctx.fillStyle = '#ffffff'; ctx.fillRect(ix - 5, 6, 2, 2); }
    if (S.equipped) {
      ctx.drawImage(Sprites.icon(ITEMS[S.equipped].icon), 0, 0, 16, 16, ix + (Input.isTouch() ? 24 : 12), 2, 12, 12);
      if (ITEMS[S.equipped].type === 'consumable') Font.draw(ctx, String(S.inv[S.equipped] || 0), ix + 40, 5, '#ffffff', { align: 'right' });
    } else Font.draw(ctx, '-', ix + 34, 5, '#6a6080');
  },
  drawMinimap(ctx) {
    if (!Game.settings.minimap || !Game.map || Game.map.type === 'interior') return;
    const mm = Game.minimap();
    if (!mm) return;
    const w = Math.min(mm.width, 64), h = Math.min(mm.height, 46);
    const px = Game.player.x / TILE, py = Game.player.y / TILE;
    const sx = U.clamp(Math.round(px - w / 2), 0, mm.width - w), sy = U.clamp(Math.round(py - h / 2), 0, mm.height - h);
    const x = VW - w - 4, y = HUD_H + 3;
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#0c0818'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#3a3060'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#0c0818'; ctx.fillRect(x, y, w, h);
    ctx.drawImage(mm, sx, sy, w, h, x, y, w, h);
    ctx.globalAlpha = 1;
    if (Math.floor(Game.time * 4) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + Math.round(px - sx) - 1, y + Math.round(py - sy) - 1, 3, 3); }
    ctx.fillStyle = '#ff4060'; ctx.fillRect(x + Math.round(px - sx), y + Math.round(py - sy), 1, 1);
  },
  drawBossBar(ctx) {
    const b = Game.ents.find(e => e.boss && !e.dead && Game.inActiveRoom(e));
    if (!b || !(Game.roomLock || (!Game.map.rooms && U.dist(b.x, b.y, Game.player.x, Game.player.y) < 150))) return;
    const w = 160, x = (VW - w) / 2, y = VH - 14;
    ctx.fillStyle = '#0c0818'; ctx.fillRect(x - 2, y - 2, w + 4, 9);
    ctx.fillStyle = '#3a2030'; ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = b.phase2 ? '#ff4060' : '#c070ff'; ctx.fillRect(x, y, Math.round(w * Math.max(0, b.hp) / b.maxHp), 5);
    Font.draw(ctx, b.bossName, VW / 2, y - 10, '#ffffff', { align: 'center', shadow: true });
  },
  drawToasts(ctx) {
    this.toasts.forEach((t, i) => {
      const a = t.t < 0.2 ? t.t / 0.2 : t.t > 2.6 ? (3 - t.t) / 0.4 : 1;
      ctx.globalAlpha = U.clamp(a, 0, 1);
      const w = Font.width(t.text) + 14, x = Math.round((VW - w) / 2), y = HUD_H + 4 + i * 15;
      UI.panel(ctx, x, y, w, 13, t.type !== 'quest' && t.type !== 'done' && t.type !== 'ach');
      const col = { quest: '#ffd84a', done: '#80ffa0', ach: '#ff9ad0', obj: '#9ad8ff' }[t.type] || '#ffffff';
      Font.draw(ctx, t.text, x + 7, y + 3, col);
      ctx.globalAlpha = 1;
    });
  },
  drawBanner(ctx) {
    const b = this.bannerObj;
    if (!b || Dialogue.active) return;
    const a = b.t < 0.4 ? b.t / 0.4 : b.t > 2.4 ? (3 - b.t) / 0.6 : 1;
    ctx.globalAlpha = U.clamp(a, 0, 1);
    ctx.fillStyle = 'rgba(12,8,24,0.7)'; ctx.fillRect(0, 62, VW, 36);
    ctx.fillStyle = '#ffd84a'; ctx.fillRect(0, 62, VW, 1); ctx.fillRect(0, 97, VW, 1);
    Font.draw(ctx, b.title, VW / 2, 67, '#ffffff', { align: 'center', scale: 2, shadow: '#5a2090' });
    if (b.sub) Font.draw(ctx, b.sub, VW / 2, 86, '#c8b8f0', { align: 'center' });
    ctx.globalAlpha = 1;
  },
  drawCard(ctx) {
    const c = this.cardObj;
    if (!c) return false;
    ctx.fillStyle = 'rgba(8,4,16,0.85)'; ctx.fillRect(0, 0, VW, VH);
    const w = 270, h = 30 + c.lines.length * 12 + 20, x = (VW - w) / 2, y = (VH - h) / 2;
    UI.panel(ctx, x, y, w, h);
    Font.draw(ctx, c.title, VW / 2, y + 9, '#ffd84a', { align: 'center', shadow: true });
    c.lines.forEach((l, i) => Font.draw(ctx, l, VW / 2, y + 26 + i * 12, '#e8e0f8', { align: 'center' }));
    if (c.t > 1 && Math.floor(Game.time * 2) % 2) Font.draw(ctx, '▼', VW / 2, y + h - 12, '#ffd84a', { align: 'center' });
    if (c.t > 1 && (Input.confirm() || Input.clicks().length)) { Input.clearAll(); const cb = c.onClose; this.cardObj = null; AudioSys.sfx('menuSelect'); cb && cb(); }
    return true;
  },
  drawConfirm(ctx) {
    const c = this.confirmObj;
    if (!c) return false;
    ctx.fillStyle = 'rgba(8,4,16,0.6)'; ctx.fillRect(0, 0, VW, VH);
    const lines = Font.wrap(c.text, 220), h = 34 + lines.length * 11;
    const x = 40, y = Math.round((VH - h) / 2);
    UI.panel(ctx, x, y, 240, h);
    lines.forEach((l, i) => Font.draw(ctx, l, VW / 2, y + 8 + i * 11, '#ffffff', { align: 'center' }));
    Menu.begin('confirm');
    const done = fn => () => { this.confirmObj = null; Input.clearAll(); fn && fn(); };
    Menu.btn('yes', x + 30, y + h - 22, 80, 16, 'Yes', done(c.yes));
    Menu.btn('no', x + 130, y + h - 22, 80, 16, 'No', done(c.no));
    if (Input.back()) { this.confirmObj = null; AudioSys.sfx('menuBack'); Input.clearAll(); c.no && c.no(); return true; }
    Menu.end(ctx);
    return true;
  },

  // ------------------------------------------------------------------ TITLE
  titleBg: null,
  buildTitleBg() {
    const [c, x] = U.makeCanvas(VW, VH);
    const g = x.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#0a0620'); g.addColorStop(0.55, '#2a1450'); g.addColorStop(1, '#5a2a6a');
    x.fillStyle = g; x.fillRect(0, 0, VW, VH);
    const R = U.rng(99);
    // far mountains
    x.fillStyle = '#2a1a48';
    for (let i = 0; i < VW; i++) { const h = 40 + Math.sin(i * 0.03) * 12 + Math.sin(i * 0.11) * 5; x.fillRect(i, VH - 60 - h, 1, h + 60); }
    x.fillStyle = '#1c1036';
    for (let i = 0; i < VW; i++) { const h = 26 + Math.sin(i * 0.05 + 2) * 10 + Math.sin(i * 0.17) * 4; x.fillRect(i, VH - 50 - h, 1, h + 50); }
    // town silhouettes with windows
    x.fillStyle = '#120a26';
    for (let i = 0; i < 16; i++) {
      const bx = 18 + i * 19 + Math.floor(R() * 6), bw = 12 + Math.floor(R() * 6), bh = 10 + Math.floor(R() * 14);
      x.fillRect(bx, VH - 56 - bh, bw, bh + 10);
      x.fillRect(bx - 1, VH - 58 - bh, bw + 2, 3);
      x.fillStyle = '#ffd870';
      for (let w = 0; w < 3; w++) if (R() < 0.5) x.fillRect(bx + 2 + Math.floor(R() * (bw - 4)), VH - 54 - bh + Math.floor(R() * (bh - 4)), 2, 2);
      x.fillStyle = '#120a26';
    }
    // fountain glow
    x.fillStyle = '#9a4ad0'; x.fillRect(158, VH - 66, 4, 2);
    // foreground cliff
    x.fillStyle = '#0a0614';
    for (let i = 0; i < VW; i++) { const h = i < 140 ? 52 + Math.sin(i * 0.08) * 3 : 52 - (i - 140) * 0.9; if (h > 0) x.fillRect(i, VH - h, 1, h); }
    x.fillStyle = '#1f3a26'; for (let i = 0; i < 150; i++) { const h = i < 140 ? 52 + Math.sin(i * 0.08) * 3 : 52 - (i - 140) * 0.9; x.fillRect(i, Math.round(VH - h), 1, 2); }
    return c;
  },
  drawTitleBackground(ctx) {
    if (!this.titleBg) this.titleBg = this.buildTitleBg();
    ctx.drawImage(this.titleBg, 0, 0);
    const t = Game.time;
    // stars
    for (let i = 0; i < 60; i++) {
      const sx = (U.hash(i, 1) * VW) | 0, sy = (U.hash(i, 2) * 90) | 0;
      if ((Math.sin(t * 2 + i) + 1) * 0.5 > U.hash(i, 3) * 0.8) { ctx.fillStyle = i % 7 ? '#ffffff' : '#c070ff'; ctx.fillRect(sx, sy, 1, 1); }
    }
    // gulep aurora
    for (let i = 0; i < VW; i += 2) {
      const y = 50 + Math.sin(i * 0.02 + t * 0.6) * 14 + Math.sin(i * 0.05 - t) * 5;
      ctx.fillStyle = `rgba(${150 + Math.sin(i * 0.03 + t) * 60 | 0},80,230,0.18)`;
      ctx.fillRect(i, y, 2, 18 + Math.sin(i * 0.07 + t * 2) * 6);
    }
    // the moon-ish gulep orb
    ctx.fillStyle = '#e4b8ff'; ctx.beginPath(); ctx.arc(262, 34, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#c070ff'; ctx.beginPath(); ctx.arc(266, 31, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1450'; ctx.beginPath(); ctx.arc(269, 29, 7, 0, 7); ctx.fill();
    // Yves overlooking the world (2x, from behind)
    const spr = Sprites.humanoid(LOOKS.yves, 'up', 0, 'stand');
    ctx.drawImage(spr, 34, VH - 54 - 38, 32, 40);
    // wind leaves
    for (let i = 0; i < 6; i++) {
      const lx = ((t * 30 + i * 61) % (VW + 20)) - 10, ly = VH - 70 + Math.sin(t * 2 + i) * 10 - i * 6;
      ctx.fillStyle = i % 2 ? '#9a4ad0' : '#5ab04a'; ctx.fillRect(lx | 0, ly | 0, 2, 1);
    }
  },
  drawLogo(ctx, y) {
    Font.draw(ctx, 'FARKUM PRODUCTIONS PRESENTS', VW / 2, y, '#b8a8e0', { align: 'center' });
    Font.draw(ctx, 'THE ADVENTURES OF', VW / 2, y + 14, '#ffe8b0', { align: 'center', shadow: '#3a1050' });
    const txt = 'YVES KHUMM', s = 3, ty = y + 26;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [2, 2], [3, 3]]) Font.draw(ctx, txt, VW / 2 + dx, ty + dy, dx > 1 ? '#1a0a2a' : '#5a2090', { align: 'center', scale: s, hl: '#5a2090' });
    Font.draw(ctx, txt, VW / 2, ty, '#ffd84a', { align: 'center', scale: s });
    ctx.fillStyle = '#fff6c0'; ctx.fillRect(Math.round(VW / 2 - Font.width(txt, s) / 2), ty, Font.width(txt, s), 2);
  },
  drawTitle(ctx) {
    this.drawTitleBackground(ctx);
    if (this.drawConfirm(ctx)) return;
    switch (this.screen) {
      case 'title': this.titleMain(ctx); break;
      case 'slots': this.slotScreen(ctx, false); break;
      case 'settings': ctx.fillStyle = 'rgba(8,4,16,0.6)'; ctx.fillRect(0, 0, VW, VH); this.settingsScreen(ctx, 20, () => { this.screen = 'title'; }); break;
      case 'controls': ctx.fillStyle = 'rgba(8,4,16,0.7)'; ctx.fillRect(0, 0, VW, VH); this.controlsScreen(ctx, () => { this.screen = 'settings'; }); break;
      case 'credits': this.creditsScreen(ctx); break;
    }
  },
  titleMain(ctx) {
    this.drawLogo(ctx, 14);
    const latest = Save.latest();
    Menu.begin('title');
    const x = 110, w = 100, h = 15;
    let y = 84;
    Menu.btn('new', x, y, w, h, 'New Game', () => { this.slotMode = 'new'; this.screen = 'slots'; }); y += 18;
    Menu.btn('cont', x, y, w, h, 'Continue', () => latest && Game.loadGame(latest.slot), { disabled: !latest }); y += 18;
    Menu.btn('load', x, y, w, h, 'Load Game', () => { this.slotMode = 'load'; this.screen = 'slots'; }); y += 18;
    Menu.btn('set', x, y, w, h, 'Settings', () => { this.screen = 'settings'; this.settingsBack = 'title'; }); y += 18;
    Menu.btn('cred', x, y, w, h, 'Credits', () => { this.screen = 'credits'; this.creditsT = 0; });
    if (!Menu.focus.title) Menu.focus.title = latest ? 'cont' : 'new';
    Menu.end(ctx);
    Font.draw(ctx, '(c) Farkum Productions', 4, VH - 9, '#6a5a90');
    Font.draw(ctx, 'v1.0 — Chapter 1', VW - 4, VH - 9, '#6a5a90', { align: 'right' });
    if (!Save.available) Font.draw(ctx, 'Saving unavailable in this browser mode', VW / 2, 74, '#ff8080', { align: 'center' });
  },
  slotScreen(ctx, inGame) {
    ctx.fillStyle = 'rgba(8,4,16,0.7)'; ctx.fillRect(0, 0, VW, VH);
    const mode = this.slotMode;
    Font.draw(ctx, mode === 'new' ? 'NEW GAME — CHOOSE A SLOT' : mode === 'save' ? 'SAVE TO WHICH SLOT?' : 'LOAD GAME', VW / 2, 16, '#ffd84a', { align: 'center', scale: 1, shadow: true });
    Menu.begin('slots');
    for (let i = 1; i <= Save.SLOTS; i++) {
      const d = Save.read(i), s = Save.summary(d);
      const y = 32 + (i - 1) * 42;
      Menu.btn('slot' + i, 30, y, 200, 38, '', () => {
        if (mode === 'new') {
          if (d) this.confirm('Slot ' + i + ' has a save. Overwrite it with a new game?', () => Game.newGame(i));
          else Game.newGame(i);
        } else if (mode === 'save') {
          if (d && d.slot !== S.slot && i !== S.slot) this.confirm('Overwrite the save in Slot ' + i + '?', () => { Game.saveTo(i); this.screen = 'pause'; });
          else { Game.saveTo(i); this.screen = 'pause'; }
        } else if (d) Game.loadGame(i);
        else AudioSys.sfx('error');
      }, {
        draw: (c, foc, w) => {
          UI.panel(c, w.x, w.y, w.w, w.h, !foc);
          if (foc) { c.fillStyle = '#3a2a6a'; c.fillRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4); }
          Font.draw(c, 'SLOT ' + i, w.x + 8, w.y + 6, foc ? '#ffd84a' : '#c8b8f0');
          if (s) {
            Font.draw(c, s.place, w.x + 50, w.y + 6, '#ffffff');
            for (let h = 0; h < Math.min(10, s.hearts); h++) c.drawImage(Sprites.hudHeart('full'), w.x + 8 + h * 10, w.y + 18);
            Font.draw(c, s.farkles + 'F', w.x + 120, w.y + 20, '#ffe080');
            Font.draw(c, s.time, w.x + 192, w.y + 6, '#9ad8ff', { align: 'right' });
            Font.draw(c, s.date, w.x + 192, w.y + 20, '#8a80b0', { align: 'right' });
          } else Font.draw(c, '— Empty —', w.x + 100, w.y + 16, '#6a6080', { align: 'center' });
        },
      });
      if (d && mode !== 'save') Menu.btn('del' + i, 236, y + 11, 54, 16, 'Delete', () => this.confirm('Permanently delete the save in Slot ' + i + '? This cannot be undone.', () => { Save.remove(i); AudioSys.sfx('menuBack'); }));
    }
    const back = () => { this.screen = inGame ? 'pause' : 'title'; };
    Menu.btn('back', 120, 164, 80, 15, 'Back', back);
    if (Input.back()) { AudioSys.sfx('menuBack'); Input.clearAll(); back(); return; }
    Menu.end(ctx);
  },
  settingsScreen(ctx, y0, back) {
    const st = Game.settings;
    Font.draw(ctx, 'SETTINGS', VW / 2, y0, '#ffd84a', { align: 'center', shadow: true });
    Menu.begin('settings');
    const set = (k, v) => { st[k] = v; Game.applySettings(); };
    const rows = [
      ['music', 'Music Volume', () => this.bar(st.music), d => set('music', U.clamp(Math.round((st.music + d * 0.1) * 10) / 10, 0, 1))],
      ['sfx', 'Sound Effects', () => this.bar(st.sfx), d => { set('sfx', U.clamp(Math.round((st.sfx + d * 0.1) * 10) / 10, 0, 1)); AudioSys.sfx('coin'); }],
      ['mute', 'Mute All', () => st.mute ? 'ON' : 'OFF', () => set('mute', !st.mute)],
      ['text', 'Text Speed', () => st.textSpeed.toUpperCase(), d => { const o = ['slow', 'normal', 'fast']; set('textSpeed', o[(o.indexOf(st.textSpeed) + (d || 1) + 3) % 3]); }],
      ['touch', 'Touch Controls', () => st.touch.toUpperCase(), d => { const o = ['auto', 'on', 'off']; set('touch', o[(o.indexOf(st.touch) + (d || 1) + 3) % 3]); }],
      ['mini', 'Minimap', () => st.minimap ? 'ON' : 'OFF', () => set('minimap', !st.minimap)],
      ['shake', 'Screen Shake', () => st.shake ? 'ON' : 'OFF', () => set('shake', !st.shake)],
      ['scale', 'Pixel Scaling', () => st.scaling === 'fit' ? 'FIT SCREEN' : 'SHARP (INTEGER)', () => set('scaling', st.scaling === 'fit' ? 'integer' : 'fit')],
    ];
    rows.forEach(([id, label, val, change], i) => {
      const y = y0 + 12 + i * 15;
      Menu.btn(id, 40, y, 240, 14, label, c => {
        if (c && (id === 'music' || id === 'sfx' || id === 'text' || id === 'touch')) change(c.x < 210 ? -1 : 1); else change(1);
      }, {
        onLeft: () => change(-1), onRight: () => change(1),
        draw: (cx, foc, w) => {
          if (foc) { cx.fillStyle = '#3a2a6a'; cx.fillRect(w.x, w.y, w.w, w.h); Font.draw(cx, '►', w.x + 3, w.y + 4, '#ffd84a'); }
          Font.draw(cx, label, w.x + 12, w.y + 4, foc ? '#ffffff' : '#c8c0e0');
          const v = val();
          if (typeof v === 'object') {
            Font.draw(cx, '◄', w.x + 150, w.y + 4, '#ffd84a');
            cx.fillStyle = '#0c0818'; cx.fillRect(w.x + 160, w.y + 4, 62, 7);
            cx.fillStyle = '#c070ff'; cx.fillRect(w.x + 161, w.y + 5, Math.round(60 * v.v), 5);
            Font.draw(cx, '►', w.x + 226, w.y + 4, '#ffd84a');
          } else Font.draw(cx, v, w.x + w.w - 8, w.y + 4, '#ffe080', { align: 'right' });
        },
      });
    });
    const by = y0 + 12 + rows.length * 15 + 6;
    Menu.btn('controls', 60, by, 95, 15, 'Controls', () => { if (Game.state === 'menu') this.pauseControls = true; else this.screen = 'controls'; });
    Menu.btn('sback', 165, by, 95, 15, 'Back', back);
    if (Input.back()) { AudioSys.sfx('menuBack'); Input.clearAll(); back(); return; }
    Menu.end(ctx);
  },
  bar(v) { return { v }; },
  controlsScreen(ctx, back) {
    Font.draw(ctx, 'CONTROLS', VW / 2, 14, '#ffd84a', { align: 'center', shadow: true });
    const rows = [
      ['Move', 'WASD / Arrows', 'Joystick (left)'], ['Attack / Confirm', 'SPACE', 'ATK button'], ['Spin Attack', 'Hold & release SPACE', 'Hold & release ATK'],
      ['Interact / Talk', 'E', 'TALK button'], ['Run', 'Hold SHIFT', 'Push stick fully'], ['Dodge Roll', 'C', 'ROLL button'],
      ['Use Item', 'Q', 'ITEM button'], ['Pause Menu', 'ESC', 'MENU button'], ['Items / Map', 'TAB / M', 'MENU button'], ['Menu Tabs', 'TAB', 'Tap the tabs'],
    ];
    Font.draw(ctx, 'ACTION', 20, 30, '#9ad8ff'); Font.draw(ctx, 'KEYBOARD', 120, 30, '#9ad8ff'); Font.draw(ctx, 'TOUCH', 220, 30, '#9ad8ff');
    rows.forEach((r, i) => { const y = 43 + i * 11; Font.draw(ctx, r[0], 20, y, '#ffffff'); Font.draw(ctx, r[1], 120, y, '#ffe080'); Font.draw(ctx, r[2], 220, y, '#ffe080'); });
    Menu.begin('controls');
    Menu.btn('cback', 120, 166, 80, 15, 'Back', back);
    if (Input.back()) { AudioSys.sfx('menuBack'); Input.clearAll(); back(); return; }
    Menu.end(ctx);
  },
  creditsScreen(ctx) {
    ctx.fillStyle = 'rgba(8,4,16,0.75)'; ctx.fillRect(0, 0, VW, VH);
    this.creditsT += 1 / 60;
    const lines = [
      ['THE ADVENTURES OF YVES KHUMM', '#ffd84a'], ['', ''], ['A FARKUM PRODUCTIONS GAME', '#c070ff'], ['', ''],
      ['STARRING', '#9ad8ff'], ['Yves Khumm', '#ffffff'], ['', ''], ['WITH', '#9ad8ff'], ['Girtha Khumm', '#ffffff'], ['David Netanyahu', '#ffffff'], ['', ''],
      ['AND THE PEOPLE OF KHUMMTOWN', '#9ad8ff'], ['Mayor Garnet · Wendel · Old Mabel · Pip', '#e0d8f0'], ['Dr. Quill · Tibbs · Glenda · Postman Duggan', '#e0d8f0'],
      ['Oskar · Rosalind · Guard Brunt · Farmer Lou', '#e0d8f0'], ['Tess · Clem · The Hooded Stranger', '#e0d8f0'], ['and The Dirty Deckhand', '#e0d8f0'], ['', ''],
      ['ALL ART, MUSIC & CODE', '#9ad8ff'], ['Generated in HTML5 Canvas + Web Audio', '#ffffff'], ['Original compositions · Pixel art by code', '#e0d8f0'], ['', ''],
      ['AND INTRODUCING', '#9ad8ff'], ['Polyester Badman', '#c070ff'], ['(as himself)', '#8a80b0'], ['', ''],
      ['SPECIAL THANKS', '#9ad8ff'], ['The Gulep', '#c070ff'], ['(whatever it is)', '#8a80b0'], ['', ''],
      ...(UI.creditsEnding ? [['ENDING REACHED', '#9ad8ff'], [UI.creditsEnding, '#ffd84a'], ['', '']] : []), ['Thank you for playing!', '#ffd84a'],
    ];
    const scroll = Math.max(0, this.creditsT * 14 - 20);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 10, VW, VH - 34); ctx.clip();
    lines.forEach((l, i) => { const y = 170 + i * 12 - scroll; if (y > 0 && y < VH) Font.draw(ctx, l[0], VW / 2, y, l[1], { align: 'center', shadow: true }); });
    ctx.restore();
    if (scroll > lines.length * 12 + 180) this.creditsT = 0;
    Menu.begin('credits');
    Menu.btn('crback', 120, 170, 80, 15, 'Back', () => { this.screen = 'title'; });
    if (Input.back()) { AudioSys.sfx('menuBack'); Input.clearAll(); this.screen = 'title'; return; }
    Menu.end(ctx);
  },

  // ------------------------------------------------------------------ PAUSE MENU
  openPause(tab) { this.screen = 'pause'; this.pauseTab = tab || 0; this.pauseControls = false; Game.state = 'menu'; AudioSys.sfx('menuSelect'); Input.clearAll(); },
  closePause() { Game.state = 'play'; AudioSys.sfx('menuBack'); Input.clearAll(); },
  drawPause(ctx) {
    ctx.fillStyle = 'rgba(8,4,20,0.93)'; ctx.fillRect(0, 0, VW, VH);
    if (this.drawConfirm(ctx)) return;
    if (this.screen === 'slots') { this.slotScreen(ctx, true); return; }
    if (this.pauseControls) { this.controlsScreen(ctx, () => { this.pauseControls = false; }); return; }
    // tabs
    const tw = 52;
    if (Input.pressed('inventory')) { this.pauseTab = (this.pauseTab + 1) % this.TABS.length; AudioSys.sfx('menuMove'); Input.clearAll(); }
    if (Input.pressed('menu') || Input.pressed('cancel')) { this.closePause(); return; }
    this.TABS.forEach((t, i) => {
      const r = { x: 4 + i * tw, y: 3, w: tw - 2, h: 14 };
      if (Input.consumeClick(r)) { this.pauseTab = i; AudioSys.sfx('menuMove'); }
      const on = i === this.pauseTab;
      UI.panel(ctx, r.x, r.y, r.w, r.h, !on);
      if (on) { ctx.fillStyle = '#4a3a8a'; ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4); }
      Font.draw(ctx, t, r.x + r.w / 2, r.y + 4, on ? '#ffd84a' : '#a098c0', { align: 'center' });
    });
    Font.draw(ctx, Input.isTouch() ? 'Tap a tab · X to close' : 'TAB: next tab · ESC: close', VW / 2, VH - 9, '#6a6090', { align: 'center' });
    const closeR = { x: VW - 14, y: VH - 13, w: 12, h: 12 };
    Font.draw(ctx, 'X', VW - 9, VH - 10, '#ff8080');
    if (Input.consumeClick(closeR)) { this.closePause(); return; }
    [this.tabItems, this.tabQuests, this.tabMap, this.tabTrophies, this.tabOptions, this.tabSystem][this.pauseTab].call(this, ctx);
  },
  tabItems(ctx) {
    Menu.begin('items');
    const slot = (id, x, y, item, owned, count, onClick) => Menu.btn(id, x, y, 22, 22, '', onClick, {
      item, owned, draw: (c, foc, w) => {
        UI.panel(c, w.x, w.y, w.w, w.h, !foc);
        if (S.equipped === item && owned) { c.fillStyle = '#5a3a20'; c.fillRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4); }
        if (foc) { c.fillStyle = '#4a3a8a'; c.fillRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4); }
        const ic = Sprites.icon(ITEMS[item].icon);
        if (owned) c.drawImage(ic, w.x + 3, w.y + 3);
        else { c.globalAlpha = 0.25; c.drawImage(Sprites.tint(ic, '#000000'), w.x + 3, w.y + 3); c.globalAlpha = 1; Font.draw(c, '?', w.x + 11, w.y + 8, '#6a6080', { align: 'center' }); }
        if (count != null && owned) Font.draw(c, String(count), w.x + w.w - 3, w.y + w.h - 9, '#ffffff', { align: 'right', shadow: true });
        if (S.equipped === item && owned) Font.draw(c, 'Q', w.x + 3, w.y + 2, '#ffd84a');
      },
    });
    Font.draw(ctx, 'EQUIPMENT', 10, 24, '#9ad8ff');
    EQUIP_ORDER.forEach((it, i) => slot('e_' + it, 10 + i * 26, 33, it, !!S.items[it], null, () => {
      if (!S.items[it]) { AudioSys.sfx('error'); return; }
      if (ITEMS[it].usable) { S.equipped = it; UI.toast(ITEMS[it].name + ' equipped to ' + (Input.isTouch() ? 'ITEM' : 'Q')); }
    }));
    Font.draw(ctx, 'SUPPLIES', 10, 62, '#9ad8ff');
    ['tonic', 'stew'].forEach((it, i) => slot('c_' + it, 10 + i * 24, 71, it, (S.inv[it] || 0) > 0 || S.equipped === it, S.inv[it] || 0, () => {
      if (!(S.inv[it] > 0) && S.equipped !== it) { AudioSys.sfx('error'); return; }
      S.equipped = it; UI.toast(ITEMS[it].name + ' equipped to ' + (Input.isTouch() ? 'ITEM' : 'Q'));
    }));
    Font.draw(ctx, 'COLLECTIBLES', 62, 62, '#9ad8ff');
    slot('k_frag', 62, 71, 'fragment', (S.inv.fragment || 0) > 0 || S.flags.fragsGiven, S.inv.fragment || 0, null);
    slot('k_goo', 86, 71, 'goo', (S.inv.goo || 0) > 0 || S.achievements.first_goo, S.inv.goo || 0, null);
    slot('k_hp', 110, 71, 'heartpiece', true, S.heartPieces + '/4', null);
    slot('k_cog', 134, 71, 'cog', (S.inv.cog || 0) > 0 || S.flags.cogsGiven, S.inv.cog || 0, null);
    slot('k_cap', 158, 71, 'cap', (S.inv.cap || 0) > 0 || S.flags.capsGiven, S.inv.cap || 0, null);
    Font.draw(ctx, 'SPECIAL', 186, 62, '#9ad8ff');
    const special = ['ball', 'letter', 'shanty', 'jar', 'seam', 'parts', 'ring', 'jacket', 'book'].filter(k => S.qitems[k]);
    special.forEach((it, i) => slot('q_' + it, 186 + (i % 6) * 22, 71 - (i >= 6 ? 24 : 0) + (i >= 6 ? 0 : 0), it, true, null, () => {
      if (it === 'jacket') { S.outfit = S.outfit === 'poly' ? 'normal' : 'poly'; UI.toast(S.outfit === 'poly' ? 'Polyester Jacket: ON. You crackle with static.' : 'Back to the classic red jacket.'); }
    }));
    if (!special.length) Font.draw(ctx, '(none yet)', 186, 78, '#6a6080');
    // stats
    UI.panel(ctx, 222, 22, 94, 46, true);
    Font.draw(ctx, 'Hearts: ' + (S.hp / 2) + '/' + (S.maxHp / 2), 228, 27, '#ff9aa8');
    Font.draw(ctx, 'Farkles: ' + S.farkles, 228, 38, '#ffe080');
    Font.draw(ctx, 'Time: ' + U.fmtTime(S.playtime), 228, 49, '#9ad8ff');
    Menu.end(ctx);
    // description
    const f = Menu.focused();
    UI.panel(ctx, 6, 100, VW - 12, 76);
    if (f && f.item) {
      const def = ITEMS[f.item];
      const owned = f.owned;
      Font.draw(ctx, owned ? def.name : '???', 14, 107, '#ffd84a', { shadow: true });
      const desc = owned ? Dialogue.fmt(def.desc) : (def.future ? 'An item you have not found yet. Somewhere out there...' : 'Not found yet.');
      Font.wrap(desc, VW - 30).slice(0, 4).forEach((l, i) => Font.draw(ctx, l, 14, 120 + i * 11, '#e8e0f8'));
      const hint = !owned ? '' : def.usable ? (S.equipped === f.item ? 'Equipped to ' + (Input.isTouch() ? 'ITEM' : 'Q') : 'Select to equip') : f.item === 'jacket' ? 'Select to wear / remove' : '';
      if (hint) Font.draw(ctx, hint, VW - 14, 166, '#9ad8ff', { align: 'right' });
    }
  },
  tabQuests(ctx) {
    const ids = [...Quests.list('main'), ...Quests.list('side')];
    ids.sort((a, b) => (QUESTS[a].type === QUESTS[b].type ? 0 : QUESTS[a].type === 'main' ? -1 : 1) || (Quests.done(a) - Quests.done(b)));
    Menu.begin('quests');
    UI.panel(ctx, 4, 21, 120, 160, true);
    if (!ids.length) Font.draw(ctx, 'No quests yet.', 14, 30, '#8a80b0');
    const focusIdx = Math.max(0, ids.indexOf((Menu.focus.quests || '').slice(2)));
    if (focusIdx < this.questScroll) this.questScroll = focusIdx;
    if (focusIdx > this.questScroll + 11) this.questScroll = focusIdx - 11;
    ids.forEach((id, i) => {
      const vi = i - this.questScroll;
      if (vi < 0 || vi > 11) return;
      const q = QUESTS[id];
      Menu.btn('q_' + id, 6, 24 + vi * 13, 116, 13, '', null, {
        qid: id, draw: (c, foc, w) => {
          if (foc) { c.fillStyle = '#4a3a8a'; c.fillRect(w.x, w.y, w.w, w.h); }
          c.fillStyle = q.type === 'main' ? '#ffd84a' : '#9ad8ff'; c.fillRect(w.x + 3, w.y + 5, 3, 3);
          let name = q.name; while (Font.width(name) > 98) name = name.slice(0, -1);
          Font.draw(c, name, w.x + 10, w.y + 3, Quests.done(id) ? '#6a8a6a' : foc ? '#ffffff' : '#d8d0f0');
          if (Quests.done(id)) Font.draw(c, '★', w.x + w.w - 9, w.y + 3, '#80ffa0');
        },
      });
    });
    Menu.end(ctx);
    const f = Menu.focused();
    UI.panel(ctx, 128, 21, 188, 160);
    if (f && f.qid) {
      const id = f.qid, q = QUESTS[id], st = Quests.get(id);
      Font.draw(ctx, (q.type === 'main' ? 'MAIN · ' : 'SIDE · ') + (st.status === 'done' ? 'COMPLETE' : 'ACTIVE'), 136, 27, st.status === 'done' ? '#80ffa0' : q.type === 'main' ? '#ffd84a' : '#9ad8ff');
      Font.draw(ctx, q.name, 136, 38, '#ffffff', { shadow: true });
      Font.draw(ctx, 'From: ' + q.giver, 136, 49, '#8a80b0');
      let y = 61;
      Font.wrap(q.desc, 172).forEach(l => { Font.draw(ctx, l, 136, y, '#d8d0f0'); y += 10; });
      y += 4;
      Font.draw(ctx, 'OBJECTIVES', 136, y, '#9ad8ff'); y += 11;
      Quests.current(id);
      for (const o of q.objectives) {
        const done = !!st.obj[o.id];
        let text = o.text + (o.need && !done ? ' (' + Math.min(o.count(), o.need) + '/' + o.need + ')' : '');
        const lines = Font.wrap(text, 160);
        Font.draw(ctx, done ? '★' : '·', 137, y, done ? '#80ffa0' : '#ffd84a');
        lines.forEach(l => { Font.draw(ctx, l, 146, y, done ? '#6a8a6a' : '#ffffff'); y += 10; });
        if (!done) break;
      }
      Font.draw(ctx, 'Reward: ' + q.rewardText, 136, 170, '#ffe080');
    }
  },
  tabMap(ctx) {
    const m = Game.map;
    UI.panel(ctx, 4, 21, 312, 160, true);
    // world selector
    Menu.begin('map');
    const gulepKnown = !!S.flags.sawRift;
    Menu.btn('w_ord', 8, 25, 94, 13, 'Ordinary World', () => { this.mapWorld = 'ordinary'; });
    Menu.btn('w_gul', 8, 40, 94, 13, gulepKnown || S.items.shifter ? 'Gulep Dimension' : '??? ', () => { this.mapWorld = 'gulep'; });
    Menu.end(ctx);
    const world = this.mapWorld || 'ordinary';
    // region grid
    Font.draw(ctx, 'REGIONS', 10, 60, '#9ad8ff');
    for (const r of REGIONS) {
      const x = 10 + r.x * 31, y = 70 + r.y * 22;
      const known = r.id === 'khummtown' || S.discovered['region_' + r.id];
      ctx.fillStyle = world === 'gulep' ? (known ? '#5a2090' : '#1a0a2a') : known ? '#3a7a4a' : '#1a1830';
      ctx.fillRect(x, y, 29, 20);
      if (m.region === r.id && world === 'ordinary' && Math.floor(Game.time * 3) % 2) { ctx.fillStyle = '#ffd84a'; ctx.fillRect(x, y, 29, 1); ctx.fillRect(x, y + 19, 29, 1); ctx.fillRect(x, y, 1, 20); ctx.fillRect(x + 28, y, 1, 20); }
      Font.draw(ctx, known ? r.name.split(' ')[0].slice(0, 5) : '???', x + 15, y + 7, known ? '#ffffff' : '#4a4060', { align: 'center' });
    }
    const focusR = REGIONS.find(r => r.id === m.region);
    Font.draw(ctx, focusR ? focusR.name : '', 10, 140, '#ffd84a');
    // detail map
    const mx = 108, my = 25, mw = 204, mh = 150;
    ctx.fillStyle = '#0c0818'; ctx.fillRect(mx, my, mw, mh);
    const base = m.type === 'interior' ? (Game.lastOutdoor || { id: m.id }).id : m.id;
    const key = base + (world === 'gulep' ? '@g' : '');
    const isCur = key === Game.mapKey;
    if (world === 'gulep') { ctx.fillStyle = 'rgba(154,74,208,' + (0.12 + Math.sin(Game.time * 2) * 0.04) + ')'; ctx.fillRect(mx, my, mw, mh); }
    const visited = isCur || (S.discovered['map_' + key] && Game.mapDefs[key]);
    if (!visited) {
      const t = world === 'gulep'
        ? (!gulepKnown ? ['Unknown.', '', 'Something is out there.'] : !GULEP_MAPS[base] ? ['No seam leads here.'] : S.items.shifter ? ['Unexplored.', '', 'Stand on a Shift Pad and use', 'the Dimension Shifter to cross.'] : ['The Gulep Dimension.', 'A second Khummtown, folded', 'behind this one.', '', 'Crossing over requires', 'the right tool...'])
        : ['No map for this place.'];
      t.forEach((l, i) => Font.draw(ctx, l, mx + mw / 2, my + 40 + i * 11, world === 'gulep' ? '#e4b8ff' : '#8a80b0', { align: 'center' }));
      return;
    }
    const mm = Game.minimap(isCur ? null : key);
    const def = isCur ? m : Game.mapDefs[key];
    if (mm) {
      const sc = Math.max(1, Math.min(Math.floor(mw / mm.width), Math.floor(mh / mm.height)));
      const ox = mx + Math.floor((mw - mm.width * sc) / 2), oy = my + Math.floor((mh - mm.height * sc) / 2);
      ctx.drawImage(mm, ox, oy, mm.width * sc, mm.height * sc);
      const lms = (def && def.landmarks) || [];
      const known = lms.filter(l => S.discovered[key + ':' + l.id]);
      known.forEach(l => {
        const lx = ox + Math.round(l.x * sc), ly = oy + Math.round(l.y * sc);
        ctx.fillStyle = l.icon === 'dungeon' ? '#ff4060' : '#ffd84a';
        ctx.fillRect(lx - 1, ly - 1, 3, 3);
        ctx.fillStyle = '#140a1c'; ctx.fillRect(lx, ly, 1, 1);
      });
      // Shift Pads
      if (S.items.shifter && GULEP_MAPS[base]) ((def && def.objects) || []).filter(o => o.type === 'shiftpad').forEach(o => { ctx.fillStyle = Math.floor(Game.time * 3) % 2 ? '#e4b8ff' : '#9a4ad0'; ctx.fillRect(ox + Math.round((o.x + 0.5) * sc) - 1, oy + Math.round((o.y + 0.5) * sc) - 1, 2, 2); });
      const pp = isCur ? { x: Game.player.x / TILE, y: Game.player.y / TILE } : (Game.lastOutdoor && Game.lastOutdoor.key === key ? Game.lastOutdoorPos : null);
      if (pp && Math.floor(Game.time * 4) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(ox + Math.round(pp.x * sc) - 2, oy + Math.round(pp.y * sc) - 2, 4, 4); ctx.fillStyle = '#ff2040'; ctx.fillRect(ox + Math.round(pp.x * sc) - 1, oy + Math.round(pp.y * sc) - 1, 2, 2); }
      Font.draw(ctx, 'Discovered: ' + known.length + '/' + lms.length + (S.items.shifter && GULEP_MAPS[base] ? '  ·  pads' : ''), mx + 4, my + mh - 10, '#8a80b0');
      Font.draw(ctx, def ? def.name : '', mx + 4, my + 3, '#ffffff', { shadow: true });
    }
  },
  tabTrophies(ctx) {
    UI.panel(ctx, 4, 21, 312, 160, true);
    const ids = Object.keys(ACHIEVEMENTS).filter(id => !ACHIEVEMENTS[id].secret || S.achievements[id]);
    const got = ids.filter(id => S.achievements[id]).length;
    Font.draw(ctx, 'ACHIEVEMENTS  ' + got + '/' + ids.length, 12, 26, '#ffd84a');
    Menu.begin('trophies');
    const per = Math.ceil(ids.length / 2);
    ids.forEach((id, i) => {
      const a = ACHIEVEMENTS[id], has = S.achievements[id], col = Math.floor(i / per), row = i % per;
      Menu.btn('a_' + id, 8 + col * 154, 36 + row * 11, 150, 11, '', null, { aid: id, draw: (c, foc, w) => {
        if (foc) { c.fillStyle = '#3a2a6a'; c.fillRect(w.x, w.y, w.w, w.h); }
        c.drawImage(Sprites.icon(has ? 'heart_container' : 'key'), 0, 0, 16, 16, w.x + 2, w.y + 1, 9, 9);
        if (!has) { c.fillStyle = 'rgba(12,8,24,0.8)'; c.fillRect(w.x + 2, w.y + 1, 9, 9); }
        Font.draw(c, has || !a.hidden ? a.name : '???', w.x + 15, w.y + 2, has ? '#ffffff' : '#8a80b0');
      } });
    });
    Menu.end(ctx);
    const f = Menu.focused();
    if (f && f.aid) {
      const a = ACHIEVEMENTS[f.aid], has = S.achievements[f.aid];
      ctx.fillStyle = '#0c0818'; ctx.fillRect(8, 166, 304, 12);
      Font.draw(ctx, has || !a.hidden ? a.desc : 'A hidden achievement.', 12, 168, has ? '#c8f0c8' : '#8a80b0');
    }
  },
  tabOptions(ctx) { this.settingsScreen(ctx, 24, () => this.closePause()); },
  tabSystem(ctx) {
    UI.panel(ctx, 60, 24, 200, 150, true);
    Font.draw(ctx, 'Slot ' + S.slot + ' · ' + U.fmtTime(S.playtime), VW / 2, 30, '#9ad8ff', { align: 'center' });
    Menu.begin('system');
    let y = 44;
    Menu.btn('save', 90, y, 140, 16, 'Save Game', () => { if (Game.saveTo(S.slot)) UI.toast('Game saved to Slot ' + S.slot + '.', 'done'); else UI.toast('Save failed! Storage unavailable.'); }); y += 20;
    Menu.btn('saveas', 90, y, 140, 16, 'Save to Slot...', () => { this.slotMode = 'save'; this.screen = 'slots'; }); y += 20;
    Menu.btn('ctrl', 90, y, 140, 16, 'Controls', () => { this.pauseControls = true; }); y += 20;
    Menu.btn('resume', 90, y, 140, 16, 'Resume', () => this.closePause()); y += 20;
    Menu.btn('quit', 90, y, 140, 16, 'Save & Quit to Title', () => this.confirm('Save and return to the title screen?', () => { Game.saveTo(S.slot); Game.toTitle(); }));
    Menu.end(ctx);
    Font.draw(ctx, 'The game also autosaves when you', VW / 2, 150, '#6a6090', { align: 'center' });
    Font.draw(ctx, 'change areas and finish quests.', VW / 2, 160, '#6a6090', { align: 'center' });
  },

  // ------------------------------------------------------------------ GAME OVER
  drawGameOver(ctx) {
    ctx.fillStyle = 'rgba(20,0,10,0.75)'; ctx.fillRect(0, 0, VW, VH);
    Font.draw(ctx, 'YVES HAS FALLEN', VW / 2, 46, '#ff6070', { align: 'center', scale: 2, shadow: '#300010' });
    Font.draw(ctx, cycleTip(), VW / 2, 74, '#d8c0d0', { align: 'center' });
    Menu.begin('gameover');
    Menu.btn('go_cont', 110, 96, 100, 16, 'Continue', () => Game.respawn());
    Menu.btn('go_title', 110, 118, 100, 16, 'Quit to Title', () => this.confirm('Return to title? Progress since your last save will be lost.', () => Game.toTitle()));
    Menu.end(ctx);
  },
};
const TIPS = ['Tip: Roll with {DODGE} to dodge through attacks.', 'Tip: Hold {ATK}, then release, for a spin attack.', 'Tip: Shiny enemies may need stunning first.', 'Tip: Wendel sells Gulep Tonics. Equip them to heal.', 'Tip: Armoured foes are weak from behind.'];
function cycleTip() { return Dialogue.fmt(TIPS[(S && S.flags.deaths || 0) % TIPS.length]); }
