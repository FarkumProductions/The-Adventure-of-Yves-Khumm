'use strict';
/* =========================================================================
   MAIN — boot, responsive layout, fixed-step-friendly game loop
   ========================================================================= */
const Main = {
  last: 0, touchShown: null, lastTouchMode: false,
  init() {
    this.canvas = document.getElementById('game');
    this.touchEl = document.getElementById('touch');
    Input.setupCanvas(this.canvas);
    Input.setupTouch();
    Game.init(this.canvas);
    window.addEventListener('resize', () => this.layout());
    window.addEventListener('orientationchange', () => setTimeout(() => this.layout(), 200));
    document.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && S && (Game.state === 'play' || Game.state === 'menu')) {
        Game.saveTo(S.slot, true);
        if (Game.state === 'play' && !Dialogue.active) UI.openPause(0);
      }
    });
    window.addEventListener('beforeunload', () => { if (S && Game.state !== 'title' && Game.state !== 'gameover') Game.saveTo(S.slot, true); });
    this.layout();
    requestAnimationFrame(t => this.loop(t));
  },
  touchWanted() {
    const s = Game.settings.touch;
    if (s === 'on') return true;
    if (s === 'off') return false;
    return Input.isTouch() || (window.matchMedia && matchMedia('(pointer: coarse)').matches);
  },
  layout() {
    if (!this.canvas) return;
    const W = window.innerWidth, H = window.innerHeight;
    const touch = this.touchWanted();
    const portrait = H > W;
    let aw = W, ah = H;
    if (touch && portrait) ah = H - Math.min(250, Math.max(190, H * 0.36));
    if (touch && !portrait) aw = W - 2 * Math.min(175, W * 0.2);
    let sc = Math.min(aw / VW, ah / VH);
    if (Game.settings.scaling === 'integer' && sc >= 1) sc = Math.floor(sc);
    const cw = Math.floor(VW * sc), ch = Math.floor(VH * sc);
    Object.assign(this.canvas.style, { width: cw + 'px', height: ch + 'px', left: Math.floor((W - cw) / 2) + 'px', top: Math.floor(touch && portrait ? Math.max(4, (ah - ch) / 2) : (H - ch) / 2) + 'px' });
    this.touchEl.style.display = touch ? 'block' : 'none';
    this.touchEl.className = portrait ? 'portrait' : 'landscape';
    if (touch && portrait) this.touchEl.style.top = Math.floor(ah) + 'px'; else this.touchEl.style.top = '0px';
    this.touchShown = touch;
  },
  loop(t) {
    const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016);
    this.last = t;
    if (Input.isTouch() !== this.lastTouchMode) { this.lastTouchMode = Input.isTouch(); this.layout(); }
    try {
      Game.update(dt);
      Game.render();
    } catch (err) {
      console.error(err);
      if (!this.errShown) { this.errShown = true; UI.toast('Something went wrong: ' + String(err.message).slice(0, 40)); }
    }
    Input.endFrame();
    requestAnimationFrame(t2 => this.loop(t2));
  },
};
window.addEventListener('load', () => Main.init());
