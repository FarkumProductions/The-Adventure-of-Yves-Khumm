'use strict';
/* =========================================================================
   >>> MUSIC & SOUND CONFIGURATION — EDIT THIS FILE TO ADD REAL TRACKS <<<

   Every music "slot" below is played by the game at a specific moment.
   By default each slot uses an original chiptune generated in code
   (see js/config/tracks.js). To use a real audio file instead, put the
   file in the /music folder and set `file`, e.g.:

       town: { file: 'music/khummtown_theme.mp3', synth: 'town' },

   Supported: anything your browser can play (mp3, ogg, wav, m4a).
   `volume` (0..1) scales that one track. Files loop automatically
   unless `loop: false`.

   FARKUM PRODUCTIONS SIGNATURE SLOTS
   ----------------------------------
   dirty_deckhand          -> plays at the Khumm Pond docks (near the Deckhand)
   polyester_badman        -> reserved for the Polyester Fortress / Badman fights
   gas_station_incantation -> reserved for the Gas Station region
   zue_hua_piao_piao       -> the music box in Yves's house
   ========================================================================= */
const MUSIC_CONFIG = {
  title:        { file: null, synth: 'title',   volume: 1 },
  house:        { file: null, synth: 'house',   volume: 1 },
  town:         { file: null, synth: 'town',    volume: 1 },
  overworld:    { file: null, synth: 'forest',  volume: 1 },
  dungeon:      { file: null, synth: 'cave',    volume: 1 },
  boss:         { file: null, synth: 'boss',    volume: 1 },
  miniboss:     { file: null, synth: 'boss',    volume: 1 },
  gulep:        { file: null, synth: 'gulep',   volume: 1 },
  gulep_overworld: { file: null, synth: 'gulepworld', volume: 1 }, // Gulep Khummtown
  shop:         { file: null, synth: 'house',   volume: 1 },
  industrial:   { file: null, synth: 'industrial', volume: 1 }, // Industrial District
  factory:      { file: null, synth: 'factory', volume: 1 },    // Abandoned Factory dungeon
  sunken:       { file: null, synth: 'sunken',  volume: 1 },    // Sunken Gas Station dungeon
  plains:       { file: null, synth: 'plains',  volume: 1 },    // Gulep Plains (waking world)
  temple:       { file: null, synth: 'temple',  volume: 1 },    // Gulep Temple dungeon
  neon:         { file: null, synth: 'neon',    volume: 1 },    // Neon District
  underground:  { file: null, synth: 'underground', volume: 1 }, // Neon Underground dungeon
  core:         { file: null, synth: 'core',    volume: 1 },    // The Dimension's Core (final dungeon)
  final:        { file: null, synth: 'final',   volume: 1 },    // Final boss
  fortress:     { file: null, synth: 'fortress', volume: 1 },   // Polyester Fortress (boss fight uses the polyester_badman slot)
  // (The Gas Station region itself plays the "gas_station_incantation" Farkum slot below.)
  secret:       { file: null, synth: null,      volume: 1 }, // silence

  // ---- Farkum Productions slots ----
  dirty_deckhand:          { file: null, synth: 'deckhand',  volume: 1 },
  polyester_badman:        { file: null, synth: 'badman',    volume: 1 },
  gas_station_incantation: { file: null, synth: 'gasstation', volume: 1 },
  zue_hua_piao_piao:       { file: null, synth: 'zuehua',    volume: 1 },
};

/* Short non-looping jingles (synth names from tracks.js, or a file). */
const JINGLE_CONFIG = {
  item:     { file: null, synth: 'j_item' },
  victory:  { file: null, synth: 'j_victory' },
  secret:   { file: null, synth: 'j_secret' },
  puzzle:   { file: null, synth: 'j_puzzle' },
  gameover: { file: null, synth: 'j_gameover' },
  heart:    { file: null, synth: 'j_heart' },
};

/* Sound effects: set a file path to override the synthesized sound.
   e.g.  swing: 'sfx/swing.wav'                                          */
const SFX_CONFIG = {
  swing: null, hit: null, enemyDie: null, hurt: null, coin: null, heart: null,
  chest: null, door: null, push: null, switch: null, key: null, text: null,
  menuMove: null, menuSelect: null, menuBack: null, boomerang: null, clank: null,
  roll: null, shift: null, charge: null, spin: null, splash: null, bush: null, roar: null,
  slam: null, error: null, save: null, unlock: null, spit: null, tick: null, pickup: null,
};
