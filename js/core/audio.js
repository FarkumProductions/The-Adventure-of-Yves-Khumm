'use strict';
/* =========================================================================
   AUDIO — Web Audio chiptune sequencer, file-backed music slots, SFX synth
   ========================================================================= */
const AudioSys = (() => {
  let ctx = null, master, musicGain, sfxGain, noiseBuf, waves = {};
  const vol = { music: 0.6, sfx: 0.8, mute: false };
  let musicSlot = null;       // current slot name
  let musicSeq = null;        // running sequencer for music
  let jingleSeq = null;
  let fileEl = null;          // HTMLAudioElement for file-based music
  let jingleEl = null;
  let duck = 1;
  const sfxCache = {};

  function noteFreq(tok) {
    const m = /^([A-G])(#|b)?(-?\d)$/.exec(tok);
    if (!m) return 0;
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
    const midi = (parseInt(m[3], 10) + 1) * 12 + base + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  function pulseWave(duty) {
    const n = 64, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) { re[k] = (2 / (k * Math.PI)) * Math.sin(2 * k * Math.PI * duty) ; im[k] = (2 / (k * Math.PI)) * (1 - Math.cos(2 * k * Math.PI * duty)); }
    return ctx.createPeriodicWave(re, im);
  }

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    waves.pulse25 = pulseWave(0.25);
    waves.pulse12 = pulseWave(0.125);
    applyVolumes();
    setInterval(tick, 25);
    if (musicSlot) { const s = musicSlot; musicSlot = null; playMusic(s); }
    return true;
  }
  function unlock() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
  }
  function applyVolumes() {
    const m = vol.mute ? 0 : 1;
    if (ctx) {
      musicGain.gain.setTargetAtTime(vol.music * m * duck, ctx.currentTime, 0.05);
      sfxGain.gain.setTargetAtTime(vol.sfx * m, ctx.currentTime, 0.02);
    }
    if (fileEl) fileEl.volume = U.clamp(vol.music * m * duck * (fileEl._slotVol || 1), 0, 1);
  }
  function setVolumes(o) { Object.assign(vol, o); applyVolumes(); }

  // ---------------- sequencer ----------------
  function makeSeq(track, dest, onEnd) {
    const stepDur = 60 / track.bpm / (track.div || 2);
    const chans = track.channels.map(c => ({ ...c, tokens: c.notes.split(/\s+/).filter(t => t && t !== '|') }));
    const longest = Math.max(...chans.map(c => c.tokens.length));
    return { track, dest, stepDur, chans, step: 0, next: ctx.currentTime + 0.06, longest, loop: track.loop !== false, onEnd, done: false, nodes: [] };
  }
  function scheduleSeq(seq) {
    while (!seq.done && seq.next < ctx.currentTime + 0.15) {
      if (!seq.loop && seq.step >= seq.longest) { seq.done = true; setTimeout(() => seq.onEnd && seq.onEnd(), Math.max(0, (seq.next - ctx.currentTime) * 1000)); break; }
      for (const ch of seq.chans) {
        const idx = seq.loop ? seq.step % ch.tokens.length : seq.step;
        if (idx >= ch.tokens.length) continue;
        const tok = ch.tokens[idx];
        if (tok === '.' || tok === '-') continue;
        if (ch.wave === 'drums') { drum(tok, seq.next, ch.vol, seq.dest); continue; }
        let len = 1;
        while (len < 32) {
          const ni = seq.loop ? (idx + len) % ch.tokens.length : idx + len;
          if (ch.tokens[ni] === '-') len++; else break;
        }
        tone(noteFreq(tok), seq.next, len * seq.stepDur * 0.95, ch.wave, ch.vol, seq.dest);
      }
      seq.step++;
      seq.next += seq.stepDur;
    }
  }
  function tone(freq, t, dur, wave, v, dest) {
    if (!freq) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    if (waves[wave]) o.setPeriodicWave(waves[wave]); else o.type = wave;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.008);
    g.gain.setTargetAtTime(v * 0.7, t + 0.02, 0.08);
    g.gain.setTargetAtTime(0, t + Math.max(0.02, dur - 0.03), 0.02);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.15);
  }
  function drum(tok, t, v, dest) {
    if (tok === 'k') {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(v * 0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.2);
    } else {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(), g = ctx.createGain();
      const len = tok === 's' ? 0.12 : tok === 'o' ? 0.2 : 0.04;
      f.type = tok === 's' ? 'bandpass' : 'highpass';
      f.frequency.value = tok === 's' ? 1800 : 7000;
      g.gain.setValueAtTime(v * (tok === 's' ? 0.5 : 0.25), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      s.connect(f); f.connect(g); g.connect(dest);
      s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
    }
  }
  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    if (musicSeq) scheduleSeq(musicSeq);
    if (jingleSeq) scheduleSeq(jingleSeq);
  }

  // ---------------- music API ----------------
  function stopCurrent() {
    musicSeq = null;
    if (fileEl) { fileEl.pause(); fileEl = null; }
  }
  function playMusic(slot, force = false) {
    if (slot === musicSlot && !force) return;
    musicSlot = slot;
    if (!ctx) return; // will start on unlock
    stopCurrent();
    const cfg = MUSIC_CONFIG[slot];
    if (!cfg) return;
    if (cfg.file) {
      fileEl = new Audio(cfg.file);
      fileEl.loop = cfg.loop !== false;
      fileEl._slotVol = cfg.volume || 1;
      applyVolumes();
      fileEl.play().catch(() => {
        // file missing or blocked → fall back to the synth version
        fileEl = null;
        if (cfg.synth && TRACKS[cfg.synth]) musicSeq = makeSeq(TRACKS[cfg.synth], musicGain);
      });
      return;
    }
    if (cfg.synth && TRACKS[cfg.synth]) musicSeq = makeSeq(TRACKS[cfg.synth], musicGain);
  }
  function jingle(name, cb) {
    if (!ctx) { cb && cb(); return; }
    const cfg = JINGLE_CONFIG[name];
    if (!cfg) { cb && cb(); return; }
    duck = 0.15; applyVolumes();
    const end = () => { duck = 1; applyVolumes(); jingleSeq = null; cb && cb(); };
    if (cfg.file) {
      jingleEl = new Audio(cfg.file);
      jingleEl.volume = U.clamp(vol.sfx * (vol.mute ? 0 : 1), 0, 1);
      jingleEl.onended = end;
      jingleEl.play().catch(end);
      return;
    }
    const t = TRACKS[cfg.synth];
    if (!t) { end(); return; }
    jingleSeq = makeSeq(t, sfxGain, end);
  }

  // ---------------- SFX ----------------
  function env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function osc(type, f0, f1, dur, peak = 0.3, delay = 0) {
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    if (waves[type]) o.setPeriodicWave(waves[type]); else o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, 0.005, peak, dur);
    o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, freq, type = 'bandpass', peak = 0.3, delay = 0, f1) {
    const t = ctx.currentTime + delay;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = type; f.frequency.setValueAtTime(freq, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, 0.005, peak, dur);
    s.connect(f); f.connect(g); g.connect(sfxGain);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const SFX = {
    swing: () => noise(0.12, 1200, 'bandpass', 0.25, 0, 3500),
    hit: () => { osc('square', 300, 80, 0.12, 0.2); noise(0.08, 2000, 'highpass', 0.15); },
    enemyDie: () => { osc('pulse25', 600, 60, 0.3, 0.2); noise(0.3, 800, 'lowpass', 0.25, 0, 200); },
    hurt: () => { osc('square', 220, 90, 0.25, 0.25); osc('square', 180, 70, 0.25, 0.15, 0.05); },
    coin: () => { osc('pulse25', 988, 988, 0.06, 0.15); osc('pulse25', 1319, 1319, 0.18, 0.15, 0.06); },
    heart: () => { osc('pulse25', 660, 660, 0.06, 0.15); osc('pulse25', 880, 880, 0.12, 0.15, 0.07); },
    pickup: () => { osc('pulse25', 520, 1040, 0.12, 0.15); },
    chest: () => { [392, 494, 587, 784].forEach((f, i) => osc('pulse25', f, f, 0.1, 0.13, i * 0.07)); },
    door: () => { noise(0.25, 300, 'lowpass', 0.3); osc('triangle', 120, 60, 0.25, 0.3); },
    push: () => noise(0.25, 200, 'lowpass', 0.25),
    switch: () => { osc('square', 880, 880, 0.05, 0.15); osc('square', 1320, 1320, 0.1, 0.15, 0.05); },
    key: () => { osc('pulse12', 1568, 1568, 0.05, 0.15); osc('pulse12', 2093, 2093, 0.15, 0.15, 0.06); },
    unlock: () => { osc('square', 400, 400, 0.05, 0.15); noise(0.15, 1500, 'bandpass', 0.2, 0.05); osc('square', 600, 600, 0.1, 0.12, 0.12); },
    text: () => osc('pulse12', 740, 740, 0.025, 0.05),
    menuMove: () => osc('pulse25', 660, 660, 0.04, 0.1),
    menuSelect: () => { osc('pulse25', 660, 660, 0.05, 0.12); osc('pulse25', 990, 990, 0.08, 0.12, 0.05); },
    menuBack: () => { osc('pulse25', 660, 440, 0.1, 0.12); },
    boomerang: () => osc('triangle', 500, 900, 0.12, 0.12),
    clank: () => { osc('square', 1800, 1700, 0.08, 0.15); osc('square', 2400, 2300, 0.12, 0.08); noise(0.06, 5000, 'highpass', 0.15); },
    roll: () => noise(0.2, 400, 'bandpass', 0.2, 0, 1200),
    charge: () => osc('pulse12', 300, 900, 0.3, 0.1),
    spin: () => { noise(0.3, 800, 'bandpass', 0.3, 0, 4000); osc('pulse25', 300, 1200, 0.3, 0.1); },
    splash: () => noise(0.3, 1200, 'lowpass', 0.25, 0, 300),
    bush: () => noise(0.15, 2500, 'highpass', 0.2),
    roar: () => { osc('sawtooth', 160, 50, 0.7, 0.25); noise(0.7, 500, 'lowpass', 0.2, 0, 100); },
    slam: () => { osc('triangle', 100, 30, 0.4, 0.5); noise(0.4, 300, 'lowpass', 0.4); },
    error: () => { osc('square', 150, 150, 0.08, 0.15); osc('square', 120, 120, 0.12, 0.15, 0.09); },
    save: () => { osc('pulse12', 880, 880, 0.06, 0.1); osc('pulse12', 1175, 1175, 0.1, 0.1, 0.07); },
    spit: () => { noise(0.12, 900, 'lowpass', 0.25); osc('sine', 400, 150, 0.12, 0.2); },
    tick: () => osc('square', 1200, 1200, 0.02, 0.08),
    shift: () => { osc('sine', 180, 1400, 0.55, 0.25); osc('pulse12', 90, 700, 0.55, 0.08); noise(0.6, 300, 'bandpass', 0.2, 0, 5000); },
  };
  function sfx(name) {
    if (!ctx || ctx.state !== 'running' || vol.mute) return;
    const file = SFX_CONFIG[name];
    if (file) {
      const a = sfxCache[name] || (sfxCache[name] = new Audio(file));
      const c = a.cloneNode(); c.volume = vol.sfx; c.play().catch(() => {});
      return;
    }
    if (SFX[name]) SFX[name]();
  }
  return { unlock, playMusic, jingle, sfx, setVolumes, get slot() { return musicSlot; }, stop() { stopCurrent(); musicSlot = null; } };
})();
