'use strict';
/* =========================================================================
   ORIGINAL CHIPTUNE COMPOSITIONS (Farkum Productions)
   Format: each channel is a string of step tokens (eighth notes by default)
     C5 / F#4 / Bb3 = note,  - = hold previous note,  . = rest,  | = ignored
     Drum channel tokens: k = kick, s = snare, h = hat, o = open hat
   Waves: 'pulse25', 'pulse12', 'square', 'triangle', 'sawtooth', 'sine', 'drums'
   Channels loop independently based on their own length.
   ========================================================================= */
const TRACKS = {
  title: {
    bpm: 92, channels: [
      { wave: 'pulse25', vol: 0.10, notes: 'A4 - - - C5 - E5 - | D5 - - C5 B4 - G4 - | A4 - - - E5 - A5 - | G5 - F5 - E5 - - - | F5 - - - E5 - D5 - | C5 - D5 - E5 - - - | D5 - C5 - B4 - G#4 - | A4 - - - - - - - ' },
      { wave: 'triangle', vol: 0.22, notes: 'A2 - A3 - A2 - A3 - | G2 - G3 - G2 - G3 - | F2 - F3 - F2 - F3 - | E2 - E3 - E2 - E3 - | D2 - D3 - D2 - D3 - | A2 - A3 - A2 - A3 - | E2 - E3 - E2 - E3 - | A2 - E3 - A3 - . . ' },
      { wave: 'pulse12', vol: 0.045, notes: 'A4 C5 E5 C5 A4 C5 E5 C5 | G4 B4 D5 B4 G4 B4 D5 B4 | F4 A4 C5 A4 F4 A4 C5 A4 | E4 G#4 B4 G#4 E4 G#4 B4 G#4 | D4 F4 A4 F4 D4 F4 A4 F4 | A4 C5 E5 C5 A4 C5 E5 C5 | E4 G#4 B4 G#4 E4 G#4 B4 G#4 | A4 C5 E5 C5 A4 . . . ' },
      { wave: 'drums', vol: 0.5, notes: 'k . . . s . . . | k . k . s . . h' },
    ]
  },
  house: {
    bpm: 84, channels: [
      { wave: 'pulse12', vol: 0.09, notes: 'F5 - E5 - D5 - C5 - | A4 - - - C5 - - - | Bb4 - A4 - G4 - F4 - | G4 - - - - - . . | F5 - E5 - D5 - C5 - | A4 - - - D5 - - - | C5 - Bb4 - G4 - E4 - | F4 - - - - - . . ' },
      { wave: 'triangle', vol: 0.2, notes: 'F2 . C3 . F2 . C3 . | D2 . A2 . D2 . A2 . | Bb2 . F3 . Bb2 . F3 . | C3 . G3 . C3 . G3 . | F2 . C3 . F2 . C3 . | D2 . A2 . D2 . A2 . | C3 . G3 . C3 . E3 . | F2 . C3 . F2 . . . ' },
      { wave: 'drums', vol: 0.25, notes: '. . h . . . h . ' },
    ]
  },
  town: {
    bpm: 120, channels: [
      { wave: 'pulse25', vol: 0.10, notes: 'E5 - G5 - C6 - B5 A5 | G5 - E5 - C5 - D5 E5 | F5 - A5 - G5 - E5 C5 | D5 - - - . . . . | E5 - G5 - C6 - B5 A5 | G5 - E5 - C5 - D5 E5 | F5 - D5 - B4 - G4 B4 | C5 - - - . . . . ' },
      { wave: 'triangle', vol: 0.22, notes: 'C3 . G3 . C3 . G3 . | C3 . G3 . A2 . E3 . | F2 . C3 . F2 . C3 . | G2 . D3 . G2 . B2 . | C3 . G3 . C3 . G3 . | A2 . E3 . A2 . E3 . | F2 . G2 . G2 . B2 . | C3 . G3 . C3 . . . ' },
      { wave: 'pulse12', vol: 0.04, notes: '. C5 . E5 . C5 . E5 | . C5 . E5 . C5 . E5 | . A4 . C5 . A4 . C5 | . B4 . D5 . B4 . D5 ' },
      { wave: 'drums', vol: 0.45, notes: 'k . h . s . h . | k . h k s . h h' },
    ]
  },
  forest: {
    bpm: 132, channels: [
      { wave: 'pulse25', vol: 0.10, notes: 'D5 - - A4 D5 - E5 F5 | G5 - F5 - E5 - C5 - | D5 - - A4 D5 - E5 F5 | G5 - A5 - C6 - - - | Bb5 - A5 - G5 - F5 - | E5 - F5 - G5 - - - | F5 - E5 - D5 - C5 - | D5 - - - - - . . ' },
      { wave: 'triangle', vol: 0.22, notes: 'D3 D3 . D3 A2 . D3 . | C3 C3 . C3 G2 . C3 . | D3 D3 . D3 A2 . D3 . | F3 F3 . F3 C3 . F3 . | Bb2 Bb2 . Bb2 F2 . Bb2 . | C3 C3 . C3 G2 . C3 . | A2 A2 . A2 E2 . A2 . | D3 D3 . D3 A2 . D3 . ' },
      { wave: 'drums', vol: 0.45, notes: 'k . h k s . h . | k h h k s . h h' },
    ]
  },
  cave: {
    bpm: 100, channels: [
      { wave: 'pulse12', vol: 0.08, notes: 'E5 - - - . . G5 - | F#5 - - - . . D5 - | E5 - - - . . B4 - | C5 - - - B4 - - - | E5 - - - . . G5 - | A5 - - - G5 - F#5 - | E5 - - - D5 - B4 - | E5 - - - - - - - ' },
      { wave: 'triangle', vol: 0.24, notes: 'E2 . . E2 . . E2 . | D2 . . D2 . . D2 . | C2 . . C2 . . C2 . | B1 . . B1 . . B1 . ' },
      { wave: 'pulse25', vol: 0.03, notes: 'B3 . E4 . G4 . E4 . | A3 . D4 . F#4 . D4 . | G3 . C4 . E4 . C4 . | F#3 . B3 . D#4 . B3 . ' },
      { wave: 'drums', vol: 0.35, notes: 'k . . . . . h . | . . k . s . . . ' },
    ]
  },
  boss: {
    bpm: 162, channels: [
      { wave: 'pulse25', vol: 0.10, notes: 'C5 C5 Eb5 C5 G5 - F5 Eb5 | D5 D5 F5 D5 Ab5 - G5 F5 | Eb5 Eb5 G5 Eb5 C6 - Bb5 Ab5 | G5 - B4 - D5 - G5 - | C6 - G5 - Eb5 - C5 - | Db6 - Ab5 - F5 - Db5 - | B5 - G5 - D5 - B4 - | C5 - D5 - Eb5 - G5 - ' },
      { wave: 'triangle', vol: 0.24, notes: 'C3 C3 C4 C3 C3 C3 C4 C3 | Bb2 Bb2 Bb3 Bb2 Bb2 Bb2 Bb3 Bb2 | Ab2 Ab2 Ab3 Ab2 Ab2 Ab2 Ab3 Ab2 | G2 G2 G3 G2 G2 G2 G3 G2 ' },
      { wave: 'drums', vol: 0.5, notes: 'k h s h k k s h | k h s h k s s s' },
    ]
  },
  gulep: {
    bpm: 72, channels: [
      { wave: 'sine', vol: 0.12, notes: 'C5 - D5 - E5 - F#5 - | G#5 - - - A#5 - - - | G#5 - F#5 - E5 - D5 - | C5 - - - - - - - ' },
      { wave: 'triangle', vol: 0.2, notes: 'C2 - - - - - - - | D2 - - - - - - - | E2 - - - - - - - | F#2 - - - - - - - ' },
      { wave: 'pulse12', vol: 0.03, notes: 'C6 . G#5 . E5 . C5 . | D6 . A#5 . F#5 . D5 . ' },
    ]
  },
  industrial: { // Industrial District — clanking minor groove
    bpm: 104, channels: [
      { wave: 'pulse25', vol: 0.09, notes: 'A4 . A4 C5 . A4 G4 . | A4 . A4 C5 . E5 D5 . | C5 . C5 E5 . C5 B4 . | A4 - - - . . . . | F5 . F5 E5 . D5 C5 . | D5 . D5 C5 . B4 G4 . | A4 . C5 . E5 . G5 . | A5 - - - . . . . ' },
      { wave: 'triangle', vol: 0.24, notes: 'A2 A2 . A2 A2 . G2 . | A2 A2 . A2 A2 . E2 . | F2 F2 . F2 F2 . E2 . | A2 A2 . A2 E2 . A2 . ' },
      { wave: 'drums', vol: 0.5, notes: 'k . h k s . h h | k k h . s . h o' },
    ]
  },
  factory: { // Abandoned Factory — tense machine pulse
    bpm: 120, channels: [
      { wave: 'pulse12', vol: 0.08, notes: 'E5 . . E5 F5 . E5 . | D5 . . D5 E5 . C5 . | B4 . . B4 C5 . D5 . | E5 - - - . . . . ' },
      { wave: 'triangle', vol: 0.24, notes: 'E2 E3 E2 E3 E2 E3 E2 E3 | D2 D3 D2 D3 C2 C3 C2 C3 | B1 B2 B1 B2 C2 C3 D2 D3 | E2 E3 E2 E3 E2 E3 E2 E3 ' },
      { wave: 'drums', vol: 0.4, notes: 'k h s h k h s h | k h s h k k s h' },
    ]
  },
  core: { // The Dimension's Core — every theme, folded
    bpm: 90, channels: [
      { wave: 'pulse12', vol: 0.09, notes: 'E5 - G5 - A5 - - - | G5 - E5 - D5 - - - | E5 - G#5 - C6 - B5 A5 | G#5 - E5 - C5 - - - ' },
      { wave: 'triangle', vol: 0.22, notes: 'A2 - - - E3 - - - | F2 - - - C3 - - - | C3 - - - G2 - - - | E2 - - - B2 - - - ' },
      { wave: 'sine', vol: 0.06, notes: 'A5 . E5 . C5 . E5 . | F5 . C5 . A4 . C5 . ' },
      { wave: 'drums', vol: 0.3, notes: 'k . . h . . s . | k . h . . k s h' },
    ]
  },
  final: { // Final boss — everything at once
    bpm: 168, channels: [
      { wave: 'pulse25', vol: 0.10, notes: 'A4 C5 E5 A5 G5 E5 C5 E5 | F4 A4 C5 F5 E5 C5 A4 C5 | D5 F5 A5 D6 C6 A5 F5 A5 | E5 G#5 B5 E6 D6 B5 G#5 B5 | A5 - E5 - C6 - B5 - | A5 - G5 - F5 - E5 - | D5 - F5 - A5 - G#5 - | A5 - - - E5 - A4 - ' },
      { wave: 'triangle', vol: 0.25, notes: 'A2 A2 A3 A2 A2 A2 A3 A2 | F2 F2 F3 F2 F2 F2 F3 F2 | D2 D2 D3 D2 D2 D2 D3 D2 | E2 E2 E3 E2 E2 E2 E3 E2 ' },
      { wave: 'drums', vol: 0.55, notes: 'k h s h k k s h | k h s h k s s s' },
    ]
  },
  fortress: { // Polyester Fortress — swanky, sinister lounge
    bpm: 100, channels: [
      { wave: 'pulse25', vol: 0.08, notes: 'C5 . Eb5 . G5 - F5 . | Eb5 . D5 . C5 - - . | Bb4 . D5 . F5 - Eb5 . | D5 - - - . . . . | C5 . Eb5 . G5 - Bb5 . | Ab5 . G5 . F5 - Eb5 . | D5 . F5 . Ab5 - G5 . | C5 - - - . . . . ' },
      { wave: 'triangle', vol: 0.24, notes: 'C3 . G2 . C3 . G2 . | Ab2 . Eb3 . Ab2 . Eb3 . | Bb2 . F3 . Bb2 . F3 . | G2 . D3 . G2 . B2 . ' },
      { wave: 'drums', vol: 0.4, notes: 'k . h . s . h h | k . h k s . o .' },
    ]
  },
  neon: { // Neon District — late-night synthwave
    bpm: 108, channels: [
      { wave: 'sawtooth', vol: 0.045, notes: 'A4 - - C5 - - E5 - | D5 - - - C5 - B4 - | A4 - - C5 - - G5 - | F5 - - - E5 - - - | A4 - - C5 - - E5 - | D5 - - - C5 - D5 - | E5 - - - G5 - A5 - | A5 - - - - - . . ' },
      { wave: 'triangle', vol: 0.24, notes: 'A2 A2 A3 A2 A2 A2 A3 A2 | F2 F2 F3 F2 F2 F2 F3 F2 | C3 C3 C4 C3 C3 C3 C4 C3 | G2 G2 G3 G2 E2 E2 E3 E2 ' },
      { wave: 'pulse12', vol: 0.035, notes: 'E6 . A5 . C6 . A5 . | C6 . F5 . A5 . F5 . | E6 . G5 . C6 . G5 . | D6 . G5 . B5 . G5 . ' },
      { wave: 'drums', vol: 0.45, notes: 'k . h . s . h . | k . h k s . h o' },
    ]
  },
  underground: { // Neon Underground — rumbling tunnel groove
    bpm: 126, channels: [
      { wave: 'pulse25', vol: 0.08, notes: 'D5 . . D5 . . F5 . | E5 . . C5 . . A4 . | D5 . . D5 . . G5 . | F5 - E5 - D5 - - - ' },
      { wave: 'triangle', vol: 0.25, notes: 'D2 . D2 D3 . D2 . D2 | C2 . C2 C3 . C2 . C2 | Bb1 . Bb1 Bb2 . Bb1 . Bb1 | A1 . A1 A2 . A1 C2 . ' },
      { wave: 'drums', vol: 0.5, notes: 'k h h s k h s h | k h k s k h s s' },
    ]
  },
  plains: { // Gulep Plains — wide, airy, slightly wrong
    bpm: 96, channels: [
      { wave: 'pulse25', vol: 0.09, notes: 'D5 - - E5 F#5 - A5 - | G5 - F#5 - E5 - - - | D5 - - E5 F#5 - B5 - | A5 - - - - - . . | G5 - - F#5 E5 - D5 - | E5 - F#5 - G#5 - - - | A5 - G#5 - F#5 - E5 - | D5 - - - - - . . ' },
      { wave: 'triangle', vol: 0.22, notes: 'D3 - A3 - D3 - A3 - | E3 - B3 - E3 - B3 - | G2 - D3 - G2 - D3 - | A2 - E3 - A2 - E3 - ' },
      { wave: 'pulse12', vol: 0.035, notes: 'F#5 A5 D6 A5 F#5 A5 D6 A5 | G5 B5 E6 B5 G5 B5 E6 B5 ' },
      { wave: 'drums', vol: 0.35, notes: 'k . . h s . . h | k . h . s . h . ' },
    ]
  },
  temple: { // Gulep Temple — a hymn played on stone
    bpm: 72, channels: [
      { wave: 'sine', vol: 0.12, notes: 'E5 - - - B4 - - - | C5 - - - G4 - - - | A4 - - - E5 - D5 - | B4 - - - - - - - | E5 - - - F#5 - G5 - | A5 - - - G5 - F#5 - | E5 - D5 - B4 - G4 - | E4 - - - - - - - ' },
      { wave: 'triangle', vol: 0.22, notes: 'E2 - - - - - - - | C2 - - - - - - - | A1 - - - - - - - | B1 - - - - - - - ' },
      { wave: 'pulse12', vol: 0.03, notes: 'B5 . . . . . E6 . | . . G5 . . . . . ' },
    ]
  },
  sunken: { // Sunken Gas Station — drips, hum and a lonely melody
    bpm: 84, channels: [
      { wave: 'sine', vol: 0.11, notes: 'A4 - - - . . C5 - | B4 - - - . . E4 - | A4 - - - . . C5 - | D5 - - - C5 - B4 - | A4 - - - . . E5 - | D5 - C5 - B4 - G#4 - | A4 - - - - - . . | . . . . . . . . ' },
      { wave: 'triangle', vol: 0.22, notes: 'A1 - - - - - - - | E2 - - - - - - - | F1 - - - - - - - | E1 - - - - - - - ' },
      { wave: 'pulse12', vol: 0.025, notes: '. . . E6 . . . . | . . . . . C6 . . | . E6 . . . . . . | . . . . B5 . . . ' },
      { wave: 'drums', vol: 0.25, notes: 'k . . . . . . . | . . . h . . . . ' },
    ]
  },
  gulepworld: { // Gulep Khummtown — the town theme, folded wrong
    bpm: 88, channels: [
      { wave: 'pulse12', vol: 0.09, notes: 'E5 - G#5 - C6 - B5 A5 | G#5 - E5 - C5 - D5 E5 | F#5 - A5 - G#5 - E5 C5 | D5 - - - . . . . | E5 - G#5 - C6 - B5 A5 | G#5 - E5 - C5 - D5 E5 | F#5 - D5 - B4 - G#4 B4 | C5 - - - . . . . ' },
      { wave: 'sine', vol: 0.2, notes: 'C3 - - - G2 - - - | A2 - - - E2 - - - | D3 - - - A2 - - - | E2 - - - B2 - - - ' },
      { wave: 'triangle', vol: 0.06, notes: 'C5 . E5 . G#5 . E5 . | A4 . C5 . E5 . C5 . ' },
      { wave: 'drums', vol: 0.3, notes: 'k . . . . . h . | . . . . s . . . ' },
    ]
  },
  // Farkum Productions slot placeholders (original compositions)
  deckhand: { // "Dirty Deckhand" slot — a crusty sea shanty in 6/8
    bpm: 112, channels: [
      { wave: 'pulse25', vol: 0.10, notes: 'G4 - B4 D5 - B4 | C5 - E5 D5 - B4 | A4 - C5 B4 - G4 | A4 - - D4 - - | G4 - B4 D5 - B4 | C5 - E5 G5 - E5 | D5 - B4 A4 - F#4 | G4 - - - - - ' },
      { wave: 'triangle', vol: 0.22, notes: 'G2 - - D3 - - | C3 - - G2 - - | D3 - - A2 - - | D3 - - F#2 - - | G2 - - D3 - - | C3 - - E3 - - | D3 - - D2 - - | G2 - - G2 - - ' },
      { wave: 'drums', vol: 0.4, notes: 'k . h s . h' },
    ]
  },
  badman: { // "Polyester Badman" slot — synthetic menace funk
    bpm: 116, channels: [
      { wave: 'sawtooth', vol: 0.05, notes: 'E4 . E4 G4 . A4 . Bb4 | A4 . G4 . E4 - - . | E4 . E4 G4 . A4 . C5 | B4 . A4 . G4 - - . ' },
      { wave: 'triangle', vol: 0.25, notes: 'E2 E2 . E3 . E2 D3 . | E2 E2 . E3 . G2 A2 . ' },
      { wave: 'drums', vol: 0.5, notes: 'k . h k s . h h | k . h . s k h . ' },
    ]
  },
  gasstation: { // "Gas Station Incantation" slot — fluorescent drone chant
    bpm: 80, channels: [
      { wave: 'pulse12', vol: 0.07, notes: 'D5 - - - F5 - E5 - | D5 - - - A4 - - - | D5 - - - F5 - G5 - | A5 - G5 - F5 - E5 - ' },
      { wave: 'sine', vol: 0.18, notes: 'D3 - - - - - - - | D3 - - - - - - - | Bb2 - - - - - - - | A2 - - - - - - - ' },
      { wave: 'drums', vol: 0.3, notes: 'k . . h . . s . ' },
    ]
  },
  zuehua: { // "Zue Hua Piao Piao" — the music box melody
    bpm: 70, channels: [
      { wave: 'pulse12', vol: 0.10, notes: 'E5 - G5 - A5 - - - | G5 - E5 - D5 - - - | C5 - D5 - E5 - G5 - | E5 - - - - - - - | A5 - G5 - E5 - D5 - | C5 - D5 - E5 - - - | D5 - C5 - A4 - C5 - | C5 - - - - - - - ' },
      { wave: 'sine', vol: 0.08, notes: 'C4 . G4 . C5 . G4 . | A3 . E4 . A4 . E4 . | F3 . C4 . F4 . C4 . | G3 . D4 . G4 . D4 . ' },
    ]
  },
  // ---- jingles (no loop) ----
  j_item:     { bpm: 150, loop: false, channels: [ { wave: 'pulse25', vol: 0.12, notes: 'G4 B4 D5 G5 - B5 - - - - - ' }, { wave: 'triangle', vol: 0.22, notes: 'G2 - - - D3 - G3 - - - - ' } ] },
  j_victory:  { bpm: 140, loop: false, channels: [ { wave: 'pulse25', vol: 0.12, notes: 'C5 . C5 C5 E5 - G5 - C6 - - - G5 - C6 - - - - - ' }, { wave: 'triangle', vol: 0.22, notes: 'C3 . C3 C3 C3 - E3 - G3 - - - E3 - C3 - - - - - ' } ] },
  j_secret:   { bpm: 160, loop: false, channels: [ { wave: 'pulse12', vol: 0.12, notes: 'C6 G5 E6 - C6 D6 G6 - - - ' } ] },
  j_puzzle:   { bpm: 180, loop: false, channels: [ { wave: 'pulse25', vol: 0.11, notes: 'E5 G5 B5 E6 - - - ' }, { wave: 'triangle', vol: 0.2, notes: 'E3 - - E4 - - - ' } ] },
  j_gameover: { bpm: 90, loop: false, channels: [ { wave: 'pulse25', vol: 0.11, notes: 'E4 - D4 - C4 - B3 - - - - - ' }, { wave: 'triangle', vol: 0.2, notes: 'A2 - G2 - F2 - E2 - - - - - ' } ] },
  j_heart:    { bpm: 200, loop: false, channels: [ { wave: 'pulse25', vol: 0.12, notes: 'C5 E5 G5 C6 E6 G6 - - ' } ] },
};
