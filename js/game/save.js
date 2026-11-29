'use strict';
/* =========================================================================
   SAVE SYSTEM — LocalStorage, 3 slots, backup copies, settings
   Each write keeps the previous good save as "<key>_bak" so a corrupted or
   interrupted write can never lose progress.
   ========================================================================= */
const Save = {
  PREFIX: 'yveskhumm_save_', SETTINGS: 'yveskhumm_settings', VERSION: 1, SLOTS: 3,
  available: (() => { try { const k = '__yk_test'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; } })(),
  key(slot) { return this.PREFIX + slot; },
  parse(raw) {
    if (!raw) return null;
    try { const d = JSON.parse(raw); return d && d.version && d.map ? d : null; } catch (e) { return null; }
  },
  read(slot) {
    if (!this.available) return null;
    return this.parse(localStorage.getItem(this.key(slot))) || this.parse(localStorage.getItem(this.key(slot) + '_bak'));
  },
  write(slot, data) {
    if (!this.available) return false;
    try {
      const json = JSON.stringify(data);
      const prev = localStorage.getItem(this.key(slot));
      if (prev && this.parse(prev)) localStorage.setItem(this.key(slot) + '_bak', prev);
      localStorage.setItem(this.key(slot), json);
      return this.parse(localStorage.getItem(this.key(slot))) !== null;
    } catch (e) { console.warn('Save failed', e); return false; }
  },
  remove(slot) {
    if (!this.available) return;
    localStorage.removeItem(this.key(slot));
    localStorage.removeItem(this.key(slot) + '_bak');
  },
  latest() {
    let best = null;
    for (let i = 1; i <= this.SLOTS; i++) { const d = this.read(i); if (d && (!best || d.savedAt > best.d.savedAt)) best = { slot: i, d }; }
    return best;
  },
  summary(d) {
    if (!d) return null;
    const mapName = { khummtown: 'Khummtown', house_yves: 'Yves\'s House', shop: 'Wendel\'s Shop', workshop: 'Girtha\'s Workshop', lab: 'Quill\'s Lab', cave: 'Murmur Cave', industrial: 'Industrial District', factory: 'Abandoned Factory', warehouse: 'Warehouse 3', pub: 'The Dirty Deckhand', gasstation: 'The Gas Station', gasstore: 'Gas & Go', sunken: 'Sunken Gas Station', plains: 'The Gulep Plains', relay: 'P.B. Relay', temple: 'Gulep Temple', neon: 'The Neon District', karaoke: 'Zue Hua Karaoke', underground: 'The Neon Underground', fortress: 'Polyester Fortress', unknown: 'The Unknown', core: 'The Dimension\'s Core' }[d.map] || d.map;
    return { place: mapName, hearts: d.maxHp / 2, farkles: d.farkles, time: U.fmtTime(d.playtime || 0), date: new Date(d.savedAt).toLocaleDateString() };
  },
  defaultSettings() {
    return { music: 0.6, sfx: 0.8, mute: false, textSpeed: 'normal', touch: 'auto', minimap: true, shake: true, scaling: 'fit' };
  },
  loadSettings() {
    const d = this.defaultSettings();
    if (!this.available) return d;
    try { return Object.assign(d, JSON.parse(localStorage.getItem(this.SETTINGS) || '{}')); } catch (e) { return d; }
  },
  saveSettings(s) { if (this.available) try { localStorage.setItem(this.SETTINGS, JSON.stringify(s)); } catch (e) {} },
  // fresh game state
  newState(slot) {
    return {
      version: this.VERSION, slot, savedAt: Date.now(), playtime: 0,
      map: 'house_yves', x: 0, y: 0, dir: 'down', world: 'ordinary',
      hp: 6, maxHp: 6, heartPieces: 0, farkles: 0,
      items: {}, equipped: null, inv: { tonic: 0, stew: 0, goo: 0, fragment: 0 }, qitems: {}, keys: {},
      quests: {}, flags: {}, explored: {}, discovered: {}, achievements: {}, outfit: 'normal', bushesCut: 0,
    };
  },
};
