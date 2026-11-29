'use strict';
/* =========================================================================
   INPUT — keyboard, touch (virtual joystick + buttons) and pointer clicks
   Actions: up down left right attack interact run item dodge menu inventory
            confirm cancel map
   ========================================================================= */
const Input = (() => {
  const held = {}, pressed = {}, released = {};
  const keyHeld = {}, touchHeld = {};
  let clicks = [];
  let anyPressed = false;
  let lastDevice = 'keyboard';
  const keymap = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Space: 'attack', KeyE: 'interact', Enter: 'confirm', NumpadEnter: 'confirm',
    ShiftLeft: 'run', ShiftRight: 'run', KeyQ: 'item', KeyC: 'dodge',
    Escape: 'menu', Tab: 'inventory', Backspace: 'cancel', KeyX: 'cancel', KeyM: 'map',
  };
  function setHeld(src, a, v) {
    src[a] = v;
    const now = !!(keyHeld[a] || touchHeld[a]);
    if (now && !held[a]) { pressed[a] = true; anyPressed = true; }
    if (!now && held[a]) released[a] = true;
    held[a] = now;
  }
  window.addEventListener('keydown', e => {
    if (typeof AudioSys !== 'undefined') AudioSys.unlock();
    lastDevice = 'keyboard';
    const a = keymap[e.code];
    if (a) {
      e.preventDefault();
      if (!e.repeat) setHeld(keyHeld, a, true);
    } else if (!e.repeat) anyPressed = true;
  });
  window.addEventListener('keyup', e => {
    const a = keymap[e.code];
    if (a) { e.preventDefault(); setHeld(keyHeld, a, false); }
  });
  window.addEventListener('blur', () => { for (const a in keyHeld) setHeld(keyHeld, a, false); for (const a in touchHeld) setHeld(touchHeld, a, false); });

  // ---------- touch / virtual controls ----------
  const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  let joyEl, knobEl, baseEl;
  function setupTouch() {
    joyEl = document.getElementById('joyzone');
    baseEl = document.getElementById('joybase');
    knobEl = document.getElementById('joyknob');
    if (!joyEl) return;
    joyEl.addEventListener('pointerdown', e => {
      AudioSys.unlock();
      lastDevice = 'touch';
      e.preventDefault();
      joy.active = true; joy.id = e.pointerId;
      const r = joyEl.getBoundingClientRect();
      joy.ox = e.clientX; joy.oy = e.clientY; joy.dx = 0; joy.dy = 0;
      baseEl.style.left = (e.clientX - r.left) + 'px';
      baseEl.style.top = (e.clientY - r.top) + 'px';
      baseEl.classList.add('on');
      try { joyEl.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoy(e);
    });
    joyEl.addEventListener('pointermove', e => { if (joy.active && e.pointerId === joy.id) updateJoy(e); });
    const end = e => {
      if (e.pointerId !== joy.id) return;
      joy.active = false; joy.dx = joy.dy = 0;
      baseEl.classList.remove('on');
      knobEl.style.transform = 'translate(-50%,-50%)';
      ['up', 'down', 'left', 'right', 'run'].forEach(a => setHeld(touchHeld, a, false));
    };
    joyEl.addEventListener('pointerup', end);
    joyEl.addEventListener('pointercancel', end);
    document.querySelectorAll('[data-action]').forEach(btn => {
      const a = btn.dataset.action;
      btn.addEventListener('pointerdown', e => {
        AudioSys.unlock(); lastDevice = 'touch';
        e.preventDefault(); e.stopPropagation();
        btn.classList.add('down');
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        setHeld(touchHeld, a, true);
      });
      const up = e => { e.preventDefault(); btn.classList.remove('down'); setHeld(touchHeld, a, false); };
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  function updateJoy(e) {
    const R = 40;
    let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy;
    const len = Math.hypot(dx, dy);
    if (len > R) { dx = dx / len * R; dy = dy / len * R; }
    joy.dx = dx / R; joy.dy = dy / R;
    knobEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    const t = 0.35;
    setHeld(touchHeld, 'left', joy.dx < -t);
    setHeld(touchHeld, 'right', joy.dx > t);
    setHeld(touchHeld, 'up', joy.dy < -t);
    setHeld(touchHeld, 'down', joy.dy > t);
    setHeld(touchHeld, 'run', Math.hypot(joy.dx, joy.dy) > 0.92);
  }

  // ---------- pointer clicks on the game canvas (menus) ----------
  function setupCanvas(canvas) {
    canvas.addEventListener('pointerdown', e => {
      AudioSys.unlock();
      if (e.pointerType === 'touch') lastDevice = 'touch';
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * VW;
      const y = (e.clientY - r.top) / r.height * VH;
      clicks.push({ x, y });
      anyPressed = true;
    });
  }

  return {
    setupTouch, setupCanvas,
    down: a => !!held[a],
    pressed: a => !!pressed[a],
    released: a => !!released[a],
    confirm: () => !!(pressed.confirm || pressed.attack || pressed.interact),
    back: () => !!(pressed.cancel || pressed.menu),
    any: () => anyPressed,
    clicks: () => clicks,
    consumeClick(rect) {
      for (let i = 0; i < clicks.length; i++) if (U.pointIn(clicks[i].x, clicks[i].y, rect)) return clicks.splice(i, 1)[0];
      return null;
    },
    axis() {
      if (joy.active && (Math.abs(joy.dx) > 0.2 || Math.abs(joy.dy) > 0.2)) {
        const l = Math.hypot(joy.dx, joy.dy);
        return { x: joy.dx / l, y: joy.dy / l };
      }
      let x = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      let y = (held.down ? 1 : 0) - (held.up ? 1 : 0);
      if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
      return { x, y };
    },
    isTouch: () => lastDevice === 'touch',
    setTouchMode(t) { if (t) lastDevice = 'touch'; },
    clearAll() { for (const a in pressed) delete pressed[a]; clicks = []; },
    endFrame() {
      for (const a in pressed) delete pressed[a];
      for (const a in released) delete released[a];
      clicks = [];
      anyPressed = false;
    },
  };
})();
