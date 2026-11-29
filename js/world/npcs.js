'use strict';
/* =========================================================================
   CHARACTERS & DIALOGUE
   Dialogue steps:  'text' (spoken by the NPC) | {s:'Name', t:'text'} |
     {n:'narration'} | {fn: () => {}} | {get:'item', n} | {wait: sec} |
     {ask:'question', opts:[['Label', [steps]], ...]} | {jingle:'name'}
   Tokens: {ATK} {USE} {ITEM} {DODGE} {RUN} {MENU} adapt to keyboard/touch.
   Characters are fictional game portrayals for Farkum Productions.
   ========================================================================= */
const LOOKS = {
  yves:     { id: 'yves', skin: '#f2c49a', hair: '#4a2a18', hairStyle: 'spiky', shirt: '#c83a3a', shirt2: '#f4f0e8', pants: '#2a3a6a', shoes: '#2a1a10' },
  yves_poly:{ id: 'yves_poly', skin: '#f2c49a', hair: '#4a2a18', hairStyle: 'spiky', shirt: '#8a3ab0', shirt2: '#40e0d0', pants: '#d8d8e8', shoes: '#f0f0f0' },
  girtha:   { id: 'girtha', skin: '#f0c8a0', hair: '#d0602a', hairStyle: 'bun', goggles: true, shirt: '#f0e0c0', pants: '#3a6ab0', overalls: true, blush: '#f09080' },
  david:    { id: 'david', skin: '#e8b890', hair: '#1a1a20', hairStyle: 'short', glasses: true, shirt: '#b8a070', shirt2: '#f4f0e8', coat: true, pants: '#3a3a40' },
  mayor:    { id: 'mayor', skin: '#f0c8a0', hair: '#c8c8c8', hat: 'tophat', hatColor: '#2a2a34', hatBand: '#c03030', beard: '#e0e0e0', shirt: '#4a2a6a', shirt2: '#f0d040', sash: '#f0d040', coat: true, pants: '#2a2a34' },
  wendel:   { id: 'wendel', skin: '#d8a880', hair: '#6a4a2a', hairStyle: 'bald', mustache: '#4a2a1a', shirt: '#4a8a4a', apron: true, pants: '#4a3a2a' },
  mabel:    { id: 'mabel', skin: '#f0d0b0', hair: '#e8e8f0', hairStyle: 'bun', shirt: '#a05a8a', shirt2: '#c07aa8', dress: true, glasses: true },
  pip:      { id: 'pip', skin: '#f2c49a', hair: '#e0b040', hat: 'cap', hatColor: '#3060c0', shirt: '#f0a020', pants: '#5a4a3a', blush: '#f09080' },
  duggan:   { id: 'duggan', skin: '#e0b088', hair: '#6a4a2a', hat: 'cap', hatColor: '#2a4a8a', shirt: '#3a5a9a', shirt2: '#f0d040', pants: '#2a3a5a', mustache: '#6a4a2a' },
  quill:    { id: 'quill', skin: '#c89070', hair: '#f0f0f0', hairStyle: 'afro', glasses: true, shirt: '#f0f0f0', shirt2: '#60c0a0', coat: true, pants: '#4a4a5a' },
  rosalind: { id: 'rosalind', skin: '#c08860', hair: '#2a1a1a', hairStyle: 'long', hat: 'bandana', hatColor: '#c04040', shirt: '#6a8a4a', pants: '#6a4a2a' },
  brunt:    { id: 'brunt', skin: '#e0b088', hair: '#3a2a1a', hat: 'cap', hatColor: '#8a8a9a', shirt: '#6a6a7a', shirt2: '#c03030', pants: '#3a3a4a', beard: '#3a2a1a' },
  tibbs:    { id: 'tibbs', skin: '#f2c49a', hair: '#8a5a3a', hairStyle: 'long', hat: 'beanie', hatColor: '#3a8a5a', shirt: '#d0a040', pants: '#5a3a2a', glasses: true },
  oskar:    { id: 'oskar', skin: '#e8b890', hair: '#a0a0a0', hat: 'beanie', hatColor: '#c03030', beard: '#b0b0b0', shirt: '#3a6a8a', pants: '#4a4a3a' },
  deckhand: { id: 'deckhand', skin: '#c89870', hair: '#3a2a1a', hat: 'bandana', hatColor: '#5a4a2a', beard: '#3a2a1a', shirt: '#c8c0a0', shirt2: '#3a4a7a', pants: '#3a3a5a' },
  stranger: { id: 'stranger', skin: '#b8a8c8', hat: 'hood', hatColor: '#3a2a5a', shirt: '#3a2a5a', shirt2: '#5a4a7a', coat: true, eye: '#c070ff' },
  glenda:   { id: 'glenda', skin: '#f2c49a', hair: '#f0a0c0', hairStyle: 'ponytail', shirt: '#8a3ab0', shirt2: '#40e0d0', pants: '#e0e0e0' },
  lou:      { id: 'lou', skin: '#e0b088', hair: '#8a6a4a', hat: 'cap', hatColor: '#c8a040', beard: '#8a6a4a', shirt: '#6a8a3a', overalls: true, pants: '#3a5a9a' },
  tess:     { id: 'tess', skin: '#d8a070', hair: '#3a2010', hairStyle: 'ponytail', shirt: '#e06080', pants: '#4a4a7a', blush: '#f09080' },
  clem:     { id: 'clem', skin: '#f2c49a', hair: '#a06030', hairStyle: 'short', shirt: '#5a7aa0', pants: '#3a3a3a', mustache: '#a06030' },
  // Industrial District
  gus:      { id: 'gus', skin: '#d8a880', hair: '#6a6a6a', hat: 'cap', hatColor: '#2a3a5a', shirt: '#3a4a6a', shirt2: '#e0c030', pants: '#2a2a34', mustache: '#8a8a8a' },
  rivet:    { id: 'rivet', skin: '#c89070', hair: '#2a1a1a', hairStyle: 'ponytail', hat: 'bandana', hatColor: '#c04030', shirt: '#4a6a8a', overalls: true, pants: '#3a4a6a', goggles: true },
  annie:    { id: 'annie', skin: '#e8b890', hair: '#a03a1a', hairStyle: 'bun', shirt: '#8a4a2a', apron: true, pants: '#3a2a1a', blush: '#e08070' },
  dot:      { id: 'dot', skin: '#f0c8a0', hair: '#f0d060', hat: 'cap', hatColor: '#f0c020', shirt: '#e07020', shirt2: '#f0f0f0', pants: '#3a4a6a' },
  penny:    { id: 'penny', skin: '#d8a070', hair: '#3a2a1a', hairStyle: 'long', shirt: '#5a8a5a', apron: true, pants: '#4a3a2a', glasses: true },
  spray:    { id: 'spray', skin: '#f2c49a', hair: '#40c0a0', hairStyle: 'spiky', shirt: '#2a2a34', shirt2: '#ff60a0', pants: '#4a4a7a' },
  ivy:      { id: 'ivy', skin: '#c89070', hair: '#1a1a1a', hat: 'beanie', hatColor: '#3a6a3a', shirt: '#e0c030', shirt2: '#3a3a3a', pants: '#3a3a4a' },
  barnacle: { id: 'barnacle', skin: '#c89870', hair: '#e0e0e0', hairStyle: 'bald', beard: '#e0e0e0', shirt: '#2a3a5a', apron: true, pants: '#2a2a34' },
  pete:     { id: 'pete', skin: '#f0c8a0', hair: '#c8a040', hairStyle: 'spiky', shirt: '#8a3ab0', shirt2: '#40e0d0', pants: '#d8d8e8', glasses: '#ff80c0' },
  // The Gas Station
  harold:   { id: 'harold', skin: '#e8c0a0', hair: '#d8d8d8', hairStyle: 'bald', hat: 'cap', hatColor: '#c03a30', shirt: '#e8e0c8', shirt2: '#c03a30', pants: '#3a3a4a', glasses: true, mustache: '#d8d8d8' },
  orvel:    { id: 'orvel', skin: '#c89070', hair: '#5a4a3a', hat: 'cap', hatColor: '#3a6ab0', shirt: '#3a6ab0', overalls: true, pants: '#2a3a5a', beard: '#5a4a3a' },
  carl:     { id: 'carl', skin: '#f0c8a0', hair: '#8a6a3a', hairStyle: 'short', shirt: '#c8a040', shirt2: '#6a4a2a', pants: '#4a4a6a', glasses: true },
  veronica: { id: 'veronica', skin: '#e0f0f0', hair: '#e8e8f0', hairStyle: 'bun', shirt: '#b0d8e0', shirt2: '#e0f8ff', dress: true, eye: '#3a8a8a' },
  dusty:    { id: 'dusty', skin: '#c89070', hair: '#8a6a3a', hat: 'cap', hatColor: '#8a5a2a', shirt: '#b04a3a', shirt2: '#e0c080', pants: '#4a5a7a', mustache: '#8a6a3a' },
  tammy:    { id: 'tammy', skin: '#d8a070', hair: '#e0b040', hairStyle: 'ponytail', hat: 'cap', hatColor: '#2a5a3a', shirt: '#5a7a3a', pants: '#3a3a4a' },
  mime:     { id: 'mime', skin: '#f8f8f8', hair: '#1a1a1a', hat: 'beanie', hatColor: '#1a1a1a', shirt: '#f0f0f0', shirt2: '#1a1a1a', pants: '#1a1a1a', blush: '#ff8090' },
  // The Gulep Plains
  ula:      { id: 'ula', skin: '#c89070', hair: '#e8e0d0', hairStyle: 'long', hat: 'bandana', hatColor: '#6a8a3a', shirt: '#8a6a3a', shirt2: '#e0c080', dress: true },
  moss:     { id: 'moss', skin: '#e8c0a0', hair: '#5a7a3a', hairStyle: 'afro', glasses: true, shirt: '#a89060', shirt2: '#e0d8b0', coat: true, pants: '#5a4a3a', beard: '#5a7a3a' },
  tarp:     { id: 'tarp', skin: '#f0d0b0', hair: '#1a1a1a', hairStyle: 'short', shirt: '#8a3ab0', shirt2: '#40e0d0', pants: '#8a3ab0', glasses: '#40e0d0' },
  sleeper:  { id: 'sleeper', skin: '#c8b0e8', hair: '#40e0d0', hairStyle: 'long', shirt: '#e8e0ff', shirt2: '#c070ff', dress: true, eye: '#40e0d0' },
  // The Neon District
  volt:     { id: 'volt', skin: '#c89070', hair: '#ff60c0', hairStyle: 'spiky', shirt: '#1a1a2a', shirt2: '#40e0d0', pants: '#2a2a3a', glasses: '#40e0d0' },
  glow:     { id: 'glow', skin: '#e0c0a0', hair: '#c070ff', hairStyle: 'long', hat: 'bandana', hatColor: '#ffd040', shirt: '#5a2a7a', shirt2: '#ffd040', dress: true, eye: '#c070ff' },
  lumen:    { id: 'lumen', skin: '#e8c0a0', hair: '#f0f0f0', hat: 'beanie', hatColor: '#f0f0f0', shirt: '#f0f0f0', apron: true, pants: '#3a3a4a', mustache: '#5a3a2a' },
  pixel:    { id: 'pixel', skin: '#d8a070', hair: '#40e060', hairStyle: 'spiky', hat: 'cap', hatColor: '#ff60c0', shirt: '#3a3aa0', shirt2: '#ffd040', pants: '#2a2a3a', blush: '#f09080' },
  steve:    { id: 'steve', skin: '#f0d0b0', hair: '#d0d0e0', hairStyle: 'short', shirt: '#b0b0c8', shirt2: '#8a3ab0', pants: '#b0b0c8', glasses: '#c070ff' },
  bouncer:  { id: 'bouncer', skin: '#8a6040', hair: '#1a1a1a', hairStyle: 'bald', shirt: '#1a1a1a', shirt2: '#40e0ff', pants: '#1a1a1a', glasses: '#1a1a1a' },
  badman:   { id: 'badman', skin: '#e0d0f0', hair: '#c0c0d8', hat: 'tophat', hatColor: '#c8c8e8', hatBand: '#8a3ab0', shirt: '#c8c8e8', shirt2: '#8a3ab0', coat: true, pants: '#c8c8e8', glasses: '#40e0d0' },
  // vanished citizens
  benny:    { id: 'benny', skin: '#e8b890', hair: '#8a8a8a', hairStyle: 'bald', mustache: '#8a8a8a', shirt: '#6a7a3a', overalls: true, pants: '#4a4a6a' },
  marta:    { id: 'marta', skin: '#f0c8a0', hair: '#b03a2a', hairStyle: 'long', shirt: '#3a8a6a', shirt2: '#6ab08a', dress: true },
  ozzie:    { id: 'ozzie', skin: '#c89070', hair: '#2a1a10', hat: 'cap', hatColor: '#d03a3a', shirt: '#3a6ad0', pants: '#5a4a3a', blush: '#f09080' },
};
// Gulep Dimension echoes: same people, wrong colours
['girtha', 'mayor', 'deckhand', 'wendel', 'benny', 'marta', 'ozzie'].forEach(k => {
  LOOKS[k + '_echo'] = Object.assign({}, LOOKS[k], { id: k + '_echo', skin: '#c8b0e8', eye: '#40e0d0', shirt: U.mix(LOOKS[k].shirt, '#9a4ad0', 0.5), pants: U.mix(LOOKS[k].pants || '#34406e', '#3a1a5a', 0.5), hair: U.mix(LOOKS[k].hair || '#5a3a20', '#40e0d0', 0.35) });
});
const SPEAKERS = {
  'Yves': 'yves', 'Girtha': 'girtha', 'David': 'david', 'Mayor Garnet': 'mayor', 'Wendel': 'wendel', 'Old Mabel': 'mabel', 'Pip': 'pip',
  'Postman Duggan': 'duggan', 'Dr. Quill': 'quill', 'Rosalind': 'rosalind', 'Guard Brunt': 'brunt', 'Tibbs': 'tibbs', 'Oskar': 'oskar',
  'Dirty Deckhand': 'deckhand', 'Hooded Stranger': 'stranger', 'Benny Coil': 'benny', 'Marta Fenn': 'marta', 'Ozzie': 'ozzie',
  'Echo Girtha': 'girtha_echo', 'Melted Mayor': 'mayor_echo', 'Violet Deckhand': 'deckhand_echo', 'Hollow Wendel': 'wendel_echo',
  'Watchman Gus': 'gus', 'Rivet': 'rivet', 'Anvil Annie': 'annie', 'Dot': 'dot', 'Penny': 'penny', 'Spray': 'spray', 'Ivy': 'ivy', 'Old Barnacle': 'barnacle', 'Polyester Pete': 'pete',
  'Harold': 'harold', 'Orvel': 'orvel', 'Customer Carl': 'carl', 'Veronica': 'veronica', 'Dusty': 'dusty', 'Trucker Tammy': 'tammy', 'The Mime': 'mime',
  'Shepherd Ula': 'ula', 'Professor Moss': 'moss', 'Mr. Tarp': 'tarp', 'The Sleepwalker': 'sleeper',
  'DJ Volt': 'volt', 'Madame Glow': 'glow', 'Chef Lumen': 'lumen', 'Pixel': 'pixel', 'Shiny Steve': 'steve', 'The Bouncer': 'bouncer', 'Polyester Badman': 'badman',
  'Benny?': 'benny_echo', 'Marta?': 'marta_echo', 'Ozzie?': 'ozzie_echo', 'Glenda': 'glenda', 'Farmer Lou': 'lou', 'Tess': 'tess', 'Clem': 'clem',
};
const Y = t => ({ s: 'Yves', t });
const N = t => ({ n: t });
const say = (s, t) => ({ s, t });

// cycles through lines each time you talk
function cycle(key, lines) {
  const i = (S.flags['cyc_' + key] || 0) % lines.length;
  S.flags['cyc_' + key] = i + 1;
  const l = lines[i];
  return Array.isArray(l) ? l : [l];
}

// ---------------------------------------------------------------------------
// INTRO
// ---------------------------------------------------------------------------
const INTRO = [
  N('Khummtown. A town so ordinary that its most exciting landmark is a slightly crooked fountain.'),
  N('...Until the ^Gulep^ started showing up.'),
  say('Girtha', 'Yves! You\'re finally awake. You were talking in your sleep again.'),
  Y('Was I saying anything cool?'),
  say('Girtha', 'You said "Gulep" forty-one times. I counted. Then you said "not the polyester" and cried a little.'),
  Y('Classic.'),
  say('Girtha', 'Listen. Something\'s wrong. Three people haven\'t been seen since Tuesday, and there\'s purple goo on the fountain. ^Gulep^ goo.'),
  say('Girtha', 'And David Netanyahu ran off to "investigate personally." His words. He took a notebook and a sandwich.'),
  Y('So he\'s doomed.'),
  say('Girtha', 'Probably. Mayor Garnet wants to see you in the Town Square. Here — take this. I built it from a curtain rod and spite.'),
  { get: 'sword' },
  say('Girtha', 'Try not to stab the furniture. Bushes are fair game, though. People hide all sorts of things in bushes. People are weird.'),
  say('Girtha', 'Oh — and if things get hairy, roll out of the way with {DODGE}. {RUN} to run. {MENU} for your map, items and quests.'),
  say('Girtha', 'See you in town. Don\'t die. It\'d be really inconvenient.'),
  { fn: () => { S.flags.introDone = true; Quests.start('m1'); } },
];

// ---------------------------------------------------------------------------
// CUTSCENES
// ---------------------------------------------------------------------------
const CUTSCENES_FINAL = {
  finale: () => [
    N('The Big Switch-On shudders, sparks... and powers DOWN.'),
    say('Polyester Badman', 'No. No no NO. Do you know how much STATIC that took?!'),
    N('His cape snags on the collapsing machine. With a long, undignified rrrrrip, it tears clean away.'),
    N('Without it, Polyester Badman is just a very tall man in a slightly damp undershirt.'),
    say('Polyester Badman', '...I\'m going to need a minute.'),
    N('Around you, the Dimension\'s Core hums. Every seam between the worlds is here — open, waiting.'),
    say('Hooded Stranger', 'You found the middle, Yves Khumm. Just as the song said. Zue hua piao piao...'),
    say('Hooded Stranger', 'Long ago, the first Khumm stood exactly here. She closed the seams halfway, then wrote a song so the next Khumm would find the way.'),
    say('Hooded Stranger', 'I am what is left of her echo. And the choice that was hers... is now yours.'),
    { ask: 'What will you do with the seams?', opts: [
      ['Seal them shut', [Y('Two worlds. Two places. Everyone where they belong.'), { fn: () => Game.ending('seal') }]],
      ['Leave the door open', [Y('Same town, different rules... I kind of like it that way.'), { fn: () => Game.ending('open') }]],
      ...(S.flags.uniqueOne ? [['Walk away', [Y('...You know what? This was never my cause.'), N('The Stranger tilts her hood, as if she recognises something.'), { fn: () => Game.ending('unique') }]]] : []),
    ] },
  ],
};
const CUTSCENES_C6 = {
  badmanDown: () => [
    say('Polyester Badman', 'You... you WRINKLED me. Do you have ANY idea how long it takes to steam this cape?'),
    say('Polyester Badman', 'No matter. The Big Switch-On is already running. Every drop of Gulep you failed to stop is pouring into the Dimension\'s Core.'),
    say('Polyester Badman', 'In a few hours the two worlds fold flat, and I\'ll be waiting at the crease. Do drop by The Unknown, little Khumm. Wear something nice.'),
    N('Badman tears a seam in the air and steps through. It almost closes behind him with a smug little zip — but not quite.'),
    say('Girtha', 'Yves! Can you hear me? The Shifter\'s going haywire. Both worlds are bleeding into each other!'),
    say('Girtha', 'There\'s a place where every seam meets. The old Khumm notes call it The Unknown. If that seam is still open, it leads straight there.'),
    say('Girtha', 'I can\'t follow you. But I can tell you this: whatever is waiting in there, it\'s been waiting for a Khumm a very long time.'),
    { fn: () => { Quests.obj('m15', 'badman'); Quests.complete('m15'); Quests.start('m16'); Game.chapter6End(); } },
  ],
};
const CUTSCENES_C5 = {
  staticDown: () => [
    N('The Static King crackles, sputters... and grounds out with a sad little zap.'),
    N('Across the district, generator after generator goes dark. Somewhere above, a whole street of neon signs says "oh no" in unison.'),
    N('Then every screen in the core room flickers on at once. A face appears. Tall. Shiny. A cape that crackles even through a speaker.'),
    say('Polyester Badman', 'Bravo, little Khumm. BRAVO. You\'ve unplugged my party. How very... ordinary of you.'),
    say('Polyester Badman', 'But the Big Switch-On never needed ONE district. It needs both worlds, folded flat and pressed together like a perfect crease.'),
    say('Polyester Badman', 'No more "ordinary." No more "Gulep." Just one world, pressed, shiny and wrinkle-free. Forever.'),
    say('Polyester Badman', 'Come to my Fortress, if you dare. Dress code: SHINY. You will be hopelessly underdressed.'),
    N('The screens cut to static.'),
    Y('...He seems nice.'),
    { fn: () => { Quests.obj('m14', 'core'); Quests.complete('m14'); Quests.start('m15'); Game.chapter5End(); } },
  ],
};
const CUTSCENES_C4 = {
  colossusDown: () => [
    N('The Colossus\'s hymn falters... and stops. A crack splits its great stone face from crown to chin.'),
    N('Light pours from the crack, and with it a vision: tankers rolling into a city of neon, feeding enormous humming generators.'),
    N('At the heart of the city, a tower wrapped in shimmering fabric. On its top, a silhouette. Tall. Shiny. Waving.'),
    Y('Polyester Badman.'),
    N('The vision fades. Where the Colossus stood lies a carved tablet: "THE BIG SWITCH-ON WILL FOLD THE TWO WORLDS INTO ONE."'),
    Y('...That sounds bad. That sounds REALLY bad.'),
    { fn: () => { Quests.obj('m12', 'colossus'); Quests.complete('m12'); Quests.start('m13'); Game.chapter4End(); } },
  ],
};
const CUTSCENES_C3 = {
  siphonDown: () => [
    N('The Siphon sinks with a long, gurgling moan. The fuel pool drains away into the dark.'),
    N('At the bottom of the empty tank: dozens of hoses, all leading up to where the tankers used to park.'),
    Y('It was pumping Gulep up to the surface. Into tankers.'),
    N('A soggy delivery slip floats past: "P.B. LOGISTICS — DESTINATION: GULEP PLAINS RELAY. URGENT. — P.B."'),
    Y('The Gulep Plains. Whatever Polyester Badman is building, it needs a LOT of goo.'),
    { fn: () => { Quests.obj('m10', 'siphon'); Quests.complete('m10'); Quests.start('m11'); Game.chapter3End(); } },
  ],
};
const CUTSCENES_C2 = {
  furnaceDown: () => [
    N('The furnace groans, sputters, and goes cold. The purple glow drains from its eyes.'),
    N('Wedged between the grates of the firebox is a crate of perfectly preserved machine parts.'),
    { get: 'parts' },
    Y('Industrial parts. Girtha\'s going to cry. Or build a death ray. Possibly both.'),
    N('Scratched into the lid: "PROPERTY OF P.B. — DO NOT BURN." Someone was feeding this furnace goo... and taking what it made.'),
    { fn: () => Game.autosave() },
  ],
};
const CUTSCENES = Object.assign({
  davidFreed: () => [
    N('The Gulep cocoon shudders... and bursts!'),
    { fn: () => Game.freeDavid() },
    say('David', 'GAH! Who— Yves?! Is that really you, or another goo hallucination?'),
    Y('It\'s me. You\'ve been in a cocoon.'),
    say('David', 'For how long?!'),
    Y('Since Tuesday. It\'s Thursday.'),
    say('David', 'I MISSED TACO WEDNESDAY.'),
    say('David', 'Listen — the goo. It isn\'t just goo. It came out of ^that^. A tear. In the air. Like reality has a zipper.'),
    say('David', 'I looked through. Same cave, Yves. But purple. Wrong. And something big was looking back.'),
    say('David', 'I need to tell Girtha. Get me out of here. I\'ll walk behind you. Bravely.'),
    { fn: () => { Quests.obj('m2', 'rescue'); Quests.complete('m2'); Quests.start('m3'); S.flags.davidFollowing = true; Game.spawnCompanion(); } },
  ],
  rift: () => (Quests.active('m5') && S.qitems.jar && !S.flags.seamCaught) ? [
    N('You unscrew the Seam Jar and hold it up to the thin purple seam...'),
    { fn: () => { Game.setVision(true); AudioSys.sfx('shift'); } },
    N('The seam stretches, hisses, and pours into the jar like purple smoke. The lid snaps shut on its own.'),
    { fn: () => { Game.setVision(false); S.flags.seamCaught = true; S.qitems.jar = false; S.qitems.seam = true; Quests.obj('m5', 'capture'); AudioSys.jingle('item'); } },
    Y('Got it. I hope it doesn\'t mind being in a pickle jar.'),
  ] : S.flags.sawRift ? [N('A thin purple seam hangs in the air, humming. It won\'t open again... not without the right tool.')] : [
    N('You reach toward the tear...'),
    { fn: () => Game.setVision(true) },
    N('For a moment the cave isn\'t a cave. It\'s the same place — but wrong. Purple. Breathing.'),
    N('Bridges where there were none. Walls where there were doors. Somewhere far away, something enormous turns to look at you.'),
    { fn: () => Game.setVision(false) },
    N('The tear snaps shut... almost. A thin purple seam remains.'),
    Y('So that\'s the ^Gulep Dimension^.'),
    { fn: () => { S.flags.sawRift = true; Game.autosave(); } },
  ],
  workshopReturn: () => [
    say('Girtha', 'David! You\'re alive! And... sticky.'),
    say('David', 'Girtha. I have seen things. Purple things. A cave behind the cave.'),
    say('Girtha', 'Yves, is he okay?'),
    Y('He missed Taco Wednesday. He\'s processing.'),
    ...(S.flags.sawRift ? [Y('There was a tear in the air down there. I touched it. Everything went purple.')] : [Y('There was a tear in the air down there. David says it goes somewhere.')]),
    say('Girtha', 'Then the old Khumm notes were right. There\'s a ^Gulep Dimension^ — a second Khummtown, folded right behind ours.'),
    say('Girtha', 'Same roads. Same hills. Different... everything. And it\'s leaking into our side.'),
    say('Girtha', 'If I could build a way to cross over on purpose — a ^Dimension Shifter^ — we could find where the leak starts.'),
    say('Girtha', 'But I need parts. Industrial parts. The kind you only find in the Industrial District, east of town.'),
    say('David', 'The East Road is closed. Brunt says there\'s goo on it the size of a barn.'),
    say('Girtha', 'Then go talk to Brunt at the East Gate, Yves. Find out what we\'re dealing with.'),
    say('Girtha', 'And David? Go home. Shower. Twice.'),
    say('David', 'I\'m going to write a book about this.'),
    { fn: () => { Quests.complete('m3'); Quests.start('m4'); S.flags.davidFollowing = false; S.flags.davidHome = true; Game.removeCompanion(); } },
  ],
}, CUTSCENES_C2, CUTSCENES_C3, CUTSCENES_C4, CUTSCENES_C5, CUTSCENES_C6, CUTSCENES_FINAL);

// ---------------------------------------------------------------------------
// INTERACTIVE THINGS (tiles / objects)
// ---------------------------------------------------------------------------
const THINGS = {
  tv: () => {
    S.flags.tv = (S.flags.tv || 0) + 1;
    const n = S.flags.tv;
    if (n >= 5) Game.achieve('tv');
    return [N('The TV is playing the Farkum Productions ^Donald Trump^ video. Again.'),
      N(n === 1 ? 'You\'ve seen it so many times you can mouth along. It somehow gets stranger every time.' : n < 5 ? 'Watch count: ' + n + '. You notice a new detail in the background. You wish you hadn\'t.' : 'Watch count: ' + n + '. At this point the video is watching YOU.')];
  },
  musicbox: () => [
    N('You wind the little music box. A gentle melody drifts out...'),
    { fn: () => { Game.musicOverride('zue_hua_piao_piao'); S.flags.heardMusicBox = true; if (Quests.active('s_melody')) Quests.obj('s_melody', 'hear'); } },
    N('Engraved on the lid: "ZUE HUA PIAO PIAO." You don\'t remember where it came from. You\'ve always had it.'),
  ],
  fountain: () => {
    if (!S.flags.fountainCoins) { S.flags.fountainCoins = true; return [N('The Khummtown fountain. There\'s a purple swirl at the bottom... and a few Farkles somebody tossed in.'), { get: 'farkles', n: 5 }]; }
    return [N('The fountain gurgles. The purple swirl at the bottom turns slowly, like it\'s thinking.')];
  },
  puddle: () => [N('A puddle of purple ^Gulep^ goo. It\'s warm. It hums faintly. When you lean closer, it leans away.')],
  obelisk: () => Game.map.world === 'gulep' ? [N('Here the obelisk stands upside down, its tip buried, its base pointing at the purple sky.'),
    N('The inscription is reversed: "WHERE THE WORLD FOLDS, LOOK TWICE." Somehow it reads the same both ways.')] : [N('A smooth black obelisk. Nobody in Khummtown remembers it being built.'),
    N('An inscription: "WHERE THE WORLD FOLDS, LOOK TWICE."'),
    ...(S.flags.sawRift ? [N('It hums at exactly the same pitch as the tear in Murmur Cave.')] : [N('It hums when you stand close.')])],
  lectern: () => {
    if (S.flags.uniqueOne) return [N('The black book. It is yours. It was always yours. Nobody else will ever read it.')];
    return [
      N('Hidden among the trees: a lectern. On it lies a black book with no title on its spine.'),
      N('Inside, a single line in an old hand:'),
      N('"I have based my affair on nothing."'),
      N('Below it, smaller: "All things are nothing to me."'),
      Y('...'),
      Y('Huh.'),
      N('The book seems to belong to no one. Then, somehow, it seems to belong to you.'),
      { fn: () => { S.flags.uniqueOne = true; S.qitems.book = true; Game.achieve('unique'); } },
    ];
  },
  slick: () => [N('A heaving wall of purple goo blocks the East Road. Dozens of eyes blink at you, unbothered.'),
    N(S.items.shifter ? 'Thin purple threads trail from it into thin air — as if it\'s being fed from somewhere you can\'t see.' : 'Your sword would just get stuck. Possibly forever.')],
  forcefield: () => S.outfit === 'poly'
    ? [N('The force-field ripples at your shiny jacket... and parts like a curtain.')]
    : [N('A shimmering wall of pure static. A sign: "DRESS CODE: SHINY. NO EXCEPTIONS. — P.B."'), N(S.qitems.jacket ? 'Maybe if you were wearing something a bit more... polyester.' : 'Somewhere, someone must sell something shiny enough.')],
  fortressRift: () => MAPS.unknown
    ? [N('The seam Badman left behind hums with both worlds at once. You step through...'), { fn: () => { Quests.obj('m16', 'go'); Game.warp('unknown', 20 * TILE, 30 * TILE, 'up'); } }]
    : [N('The seam hums with both worlds at once. You can feel The Unknown on the other side — but it isn\'t ready for you yet.'), N('(Chapter 7: The Unknown is under construction at Farkum Productions.)')],
  unknownRift: () => [N('The seam back to the Polyester Fortress flutters like a loose thread.'), { ask: 'Go back through?', opts: [['Go back', [{ fn: () => Game.warp('fortress', 34 * TILE, 8 * TILE, 'down') }]], ['Stay', []]] }],
  lyrics: () => [N('A glittery poster of lyrics: "ZUE HUA PIAO PIAO" — the house anthem.'),
    N('"Petals drift on the evening tide, / Lanterns glow on the riverside,"'),
    N('"Zue hua piao piao, the snow comes down, / Softly, softly over the town."')],
  generator: () => S.flags.neon_boss ? [N('The generator is silent and cold. A sticky note: "OUT OF ORDER — BLAME THE KHUMM KID."')]
    : [N('A huge generator, thrumming with stolen purple light. A plate reads: "P.B. INDUSTRIES — GULEP CORE MODEL 9. RESERVED FOR THE BIG SWITCH-ON."')],
  farkumSign: () => {
    const missing = 'FARKUM'.split('').filter(l => !S.flags['farkum_' + l]);
    if (S.flags.farkumLit) return [N('FARKUM PRODUCTIONS blazes over the Neon District. Somewhere, a tiny orchestra plays a fanfare.')];
    if (!missing.length) return [N('You slot the last neon letter into place and step back...'),
      { fn: () => { S.flags.farkumLit = true; AudioSys.jingle('victory'); Game.shake(0.3, 2); Quests.obj('s_farkum', 'light'); } },
      N('F-A-R-K-U-M... PRODUCTIONS! The sign roars to life, bathing the whole district in gold.'),
      N('Behind you, the crowd on Glow Avenue applauds. A small child says "presents..." in an awed whisper.'),
      { get: 'heartpiece' }, { fn: () => { if (!Quests.has('s_farkum')) Quests.start('s_farkum'); Quests.complete('s_farkum'); } }];
    return [N('A giant, dark sign that once read FARKUM PRODUCTIONS. Letters missing: ' + missing.join(' ') + '.'),
      N('They must have been scattered far and wide. Very far. Very wide.'), { fn: () => { if (!Quests.has('s_farkum')) Quests.start('s_farkum'); } }];
  },
  ghostcar: () => [N('A translucent silver sedan, engine idling. Its licence plate reads "1974." The keys are in the ignition.'),
    { fn: () => { if (!S.flags.carlSeen) { S.flags.carlSeen = true; Quests.obj('s_carl', 'see'); } } }],
  truck: () => [N('A tanker truck stamped "P.B. LOGISTICS." The tank is empty but sticky. Purple sticky.'),
    N('A clipboard in the cab: "PICKUP: GAS STATION BASEMENT. CARGO: DO NOT ASK."')],
  jukeboxWH: () => S.flags.noiseOff ? [N('The jukebox is silent now. The silence feels faintly synthetic.')] : [
    N('A battered jukebox, cranked to maximum. The label reads: "POLYESTER BADMAN — EXTENDED SYNTHETIC MIX."'),
    N('Someone has wired it to play forever. Every Gearbot in the room bobs along.'),
    { ask: 'Switch it off?', opts: [
      ['Switch it off', [{ fn: () => { S.flags.noiseOff = true; Game.map.music = 'dungeon'; Game.updateMusic(); if (Quests.active('s_noise')) Quests.obj('s_noise', 'source'); AudioSys.sfx('door'); } },
        N('You yank the plug. The music dies with a sad electronic sigh. Somewhere, very far away, someone shiny feels a disturbance.')]],
      ['Leave it playing', [N('You let it play. It is, admittedly, a banger.')]]] }],
  jukeboxPub: () => [N('The jukebox plays a sea shanty. A filthy one. You recognise it — it\'s the Dirty Deckhand\'s song, complete with the missing verse.'),
    N('A sticker on the side: "SONG REQUESTS: NO."')],
  cocoon: () => [N('David is sealed inside a pulsing Gulep cocoon. He\'s... snoring?')],
  cracked: () => [N('A cracked section of wall. Cold air whistles through. Something heavy might break it.')],
  locked: () => [N('A locked door with a keyhole. You need a Small Key.')],
  water: () => [N('Water. Cold, dark and wet. Yves can\'t swim. It\'s a whole thing.')],
};

// ---------------------------------------------------------------------------
// SHOP
// ---------------------------------------------------------------------------
function shopSteps() {
  const buy = (item, price, label, after) => [label + ' — ' + price + 'F', [{ fn: () => {
    if (S.farkles < price) { Dialogue.push([say('Wendel', 'You\'re short. I don\'t do credit. I barely do cash.')]); AudioSys.sfx('error'); return; }
    S.farkles -= price;
    AudioSys.sfx('coin');
    Dialogue.push([{ get: item, n: 1 }, say('Wendel', after)]);
  } }]];
  const opts = [
    buy('tonic', 20, 'Gulep Tonic', 'Shake well. Don\'t ask what\'s in it. I don\'t know either.'),
    buy('stew', 15, 'Hearty Stew', 'Enjoy. Return the bowl. Or don\'t. I have nine hundred bowls.'),
  ];
  if (!S.qitems.jacket) opts.push(['Polyester Jacket — 80F', [{ fn: () => {
    if (S.farkles < 80) { Dialogue.push([say('Wendel', 'Eighty Farkles. Polyester isn\'t cheap. Well, it is. But this one\'s special.')]); AudioSys.sfx('error'); return; }
    S.farkles -= 80; AudioSys.sfx('coin');
    Dialogue.push([{ get: 'jacket' }, say('Wendel', 'Worn once by a man who claimed to have SEEN Polyester Badman. He was very sweaty. It\'s been washed. Mostly.'),
      { fn: () => { if (Quests.active('s_badman')) Quests.obj('s_badman', 'jacket'); } }]);
  } }]]);
  opts.push(['Nothing', [say('Wendel', 'Window shopping. Bold.')]]);
  return [{ ask: 'What\'ll it be? You have ' + S.farkles + ' Farkles.', opts }];
}

// ---------------------------------------------------------------------------
// NPC TABLE
// ---------------------------------------------------------------------------
const NPCS = [
  // ---------- Yves's house (intro) ----------
  { id: 'girtha_intro', name: 'Girtha', look: 'girtha', map: 'house_yves', x: 5.5, y: 4, dir: 'left', cond: () => !S.flags.introDone,
    talk: () => [] },
  // ---------- Girtha's workshop ----------
  { id: 'girtha', name: 'Girtha', look: 'girtha', map: 'workshop', x: 10.5, y: 4, dir: 'down', cond: () => S.flags.introDone,
    talk: () => {
      if (Quests.active('m1')) return ['The Mayor\'s in the Town Square. Big hat. Can\'t miss him.', 'Shoo. Go. Be a hero. Or at least be outside.'];
      if (Quests.active('m2')) return cycle('girtha_m2', [
        ['Murmur Cave is north-west, through the Whispering Woods. Follow the trail past the sign that says "DO NOT."', 'Nobody remembers what it was supposed to say.'],
        ['Dungeons are full of locked doors and stubborn blocks. Push a block by walking into it for a moment.'],
        ['If something\'s armoured from the front... maybe don\'t hit it from the front? Just a thought from a genius.'],
        ['Shiny things are often hard. Stunned things are often soft. That\'s not science, it\'s just life.'],
      ]);
      if (Quests.objDone('m4', 'guard') && !Quests.has('m5')) return [
        'Brunt says the slick won\'t budge? Of course it won\'t. I took a sample. It isn\'t sitting ON the road, Yves. It\'s coming THROUGH it.',
        'Something on the other side is pumping goo into ours. We can\'t fight it from here.',
        'So we go there. I can build a ^Dimension Shifter^. I\'ve had the plans for years — I just never had a core.',
        'The core needs a living piece of the tear between worlds. That seam you found in Murmur Cave? Perfect.',
        'Take this ^Seam Jar^. Hold it up to the seam and it\'ll do the rest. Probably. Try not to get sucked in.',
        { get: 'jar' }, { fn: () => Quests.start('m5') }];
      if (Quests.active('m5')) {
        if (S.qitems.seam) return [
          'Is that... it IS! Look at it squirm. Give it here. Gently. GENTLY.',
          N('Girtha works furiously. Sparks fly. Something screams in B-flat. The workshop smells of burnt toast and thunder.'),
          'Done. The ^Dimension Shifter^. Don\'t lick it.',
          { fn: () => { S.qitems.seam = false; Quests.obj('m5', 'return'); } },
          { get: 'shifter' },
          'Here\'s how it works. The walls between worlds are thin in certain spots. I\'ve marked them: ^Shift Pads^. Glowing purple circles.',
          'Stand on one and use the Shifter, and you\'ll cross into the Gulep Dimension. There\'s one right outside my door.',
          'Coming back is easier: use it anywhere over there. BUT — if something solid is in the same spot on our side, it won\'t let you through.',
          'So think in two maps. A place you can\'t reach here might be reachable there. And the other way around.',
          'Now go find whatever is feeding that slick. Same town, different rules. Be careful.',
          { fn: () => { Quests.complete('m5'); Quests.start('m6'); } }];
        return cycle('girtha_m5', [['The seam is in Murmur Cave, in the big chamber where you found David. Use the jar on it.'], ['Don\'t drop that jar. It\'s the only one. I made it from a pickle jar and ambition.']]);
      }
      if (Quests.active('m8') && S.qitems.parts) return [
        'You got them! Gears, coils, a flux regulator — no wait, that\'s a toaster part. Still useful.',
        'Hang on. What\'s this?',
        N('Wrapped around one of the coils is a strip of impossibly shiny fabric. Stamped on it: "P.B."'),
        'Polyester. High-grade. Stamped P.B. ...You don\'t think—',
        Y('Polyester Badman.'),
        'He\'s REAL? And he\'s been running a goo-powered furnace to make parts? For WHAT?',
        'Whatever he\'s building, the Gulep follows him. And listen to this — Tibbs\'s fragments hum at the same pitch as that "Gas Station Incantation" everyone keeps talking about.',
        'The gas station past the Industrial District. That\'s our next stop. I\'ll get these parts into the Shifter. You get some rest. Ha. Just kidding. Go.',
        { fn: () => { S.qitems.parts = false; Quests.obj('m8', 'parts'); Quests.complete('m8'); Quests.start('m9'); Game.chapter2End(); } }];
      if (Quests.active('m8')) return cycle('girtha_m8', [['The factory\'s sealed? Then find another way in. Factories always have a back door. Usually a smelly one.'], ['If you find anything heavy in there, BRING IT. Heavy things solve problems.']]);
      if (Quests.active('m6')) return cycle('girtha_m6', [
        ['Shift Pads: stand on one and use the Shifter. Coming back works anywhere that isn\'t blocked on our side.'],
        ['The goo on the East Road is being fed from the other side. Follow the purple.'],
        ['Something blocked over there might be open over here. And the other way around. Think in two maps.'],
        ['There\'s a pad on that little island in the pond. Nobody can reach it. Well. Nobody on THIS side.'],
      ]);
      if (Quests.active('m4') || Quests.done('m4')) return cycle('girtha_m4', [
        ['I\'m designing a hammer heavy enough to crack that slick on the East Road. Working name: "The Big One."'],
        ['The Dimension Shifter needs a core. Something that hums at the same pitch as the Gulep. Keep your ears open.'],
        ['Tibbs has been asking about crystal shards. If you find any, he pays well. Weirdly well.'],
        ['David came by. He\'s showered. Once. Progress.'],
      ]);
      return ['Hi, Yves.'];
    } },
  // ---------- Town Square ----------
  { id: 'mayor', name: 'Mayor Garnet', look: 'mayor', map: 'khummtown', x: 29.5, y: 26, dir: 'down',
    talk: () => {
      if (Quests.active('m1')) return [
        'Yves Khumm! Thank goodness. I\'d shake your hand, but there\'s goo on mine. Everyone has goo on them. It\'s a whole thing.',
        'Khummtown is in crisis. Three citizens missing. Purple puddles everywhere. Property values: plummeting.',
        'Worst of all — David Netanyahu has gone into ^Murmur Cave^ to "get to the bottom of it." That was Tuesday.',
        Y('And it\'s Thursday.'),
        'Exactly. The cave is north-west, past the Whispering Woods. Please bring him back. Ideally alive. Paperwork is much easier that way.',
        'Here — a little something for supplies. Wendel\'s shop is just north of the square.',
        { fn: () => { Quests.obj('m1', 'mayor'); Quests.complete('m1'); Quests.start('m2'); } },
      ];
      if (Quests.active('m2')) return cycle('mayor_m2', [
        ['North-west through the Whispering Woods. The cave mouth is in the cliff.'],
        ['I\'d go with you, but someone has to stand here looking official.'],
      ]);
      if (Quests.active('m3')) return ['Is that David behind you? Looking like a wet napkin? Splendid work! Take him to Girtha before he drips on the fountain.'];
      if (Quests.active('s_vanished') && ['benny', 'marta', 'ozzie'].every(k => S.flags['rescued_' + k])) return [
        'Benny! Marta! Little Ozzie! All home, all slightly purple around the edges, all complaining. It\'s a MIRACLE.',
        'Khummtown owes you, Yves Khumm. I\'ll put it in writing. In small print. But I\'ll put it in writing.',
        { fn: () => { Quests.obj('s_vanished', 'report'); Quests.complete('s_vanished'); } }];
      if (Quests.active('s_vanished')) return ['Benny Coil, Marta Fenn and little Ozzie. If they\'re anywhere, they\'re on the... other side. Bring them home.'];
      if (S.items.shifter && !Quests.has('s_vanished')) return [
        'Yves! Girtha tells me you can visit the... other place. The purple one.',
        'Our three missing citizens — Benny Coil, Marta Fenn and little Ozzie — vanished on Tuesday. If they\'re anywhere, they\'re there.',
        'Please find them. Benny owes the town eleven Farkles in library fines.',
        { fn: () => Quests.start('s_vanished') }];
      return cycle('mayor_after', [
        ['You found David! I\'m having a statue made. Of me. For delegating so well.'],
        ['The East Road is closed until that slick is dealt with. I\'ve formed a committee. The committee is also stuck in goo.'],
      ]);
    } },
  { id: 'tibbs', name: 'Tibbs', look: 'tibbs', map: 'khummtown', x: 36.5, y: 18, dir: 'left',
    talk: () => {
      const n = S.inv.fragment || 0;
      if (!Quests.has('s_frag')) return [
        'Psst. You look like someone who pokes around in bushes. I collect... unusual things.',
        'There are crystal shards turning up around Khummtown. ^Gulep Fragments^. They vibrate when you look away from them.',
        'Bring me three, and I\'ll make it worth your while. Check bushes. Check caves. Check places no sane person would check.',
        { fn: () => Quests.start('s_frag') }];
      if (Quests.active('s_frag')) {
        if (n >= 3) return ['Three! Look at them, all humming in harmony. Like a tiny choir of nonsense.',
          { fn: () => { S.inv.fragment -= 3; S.flags.fragsGiven = 3; } },
          'Here — take this. I found it in a sock drawer that wasn\'t mine.', { get: 'heartpiece' },
          { fn: () => Quests.complete('s_frag') }];
        return ['You have ' + n + ' of 3 fragments. Keep looking. Bushes near houses. Rings of bushes. Treasure chests in dark places.'];
      }
      return cycle('tibbs_after', [['My fragments sing at night now. My neighbours have filed a complaint.'], ['I hear the Neon District has a collector who trades in "Dirty Deckhand" memorabilia. A rival. Ugh.']]);
    } },
  { id: 'tess', name: 'Tess', look: 'tess', map: 'khummtown', x: 26.5, y: 20, dir: 'down', wander: 2,
    talk: () => cycle('tess', [
      ['Did you see the Farkum Productions ^Donald Trump^ video? My dad watched it eleven times and then sat in silence for a whole day.', 'He says it "changed his relationship with furniture."'],
      ['The fountain used to have fish. Now it has a swirl. The swirl winked at me.'],
      ['My cousin says Gulep is a type of cheese. My other cousin says it\'s a feeling. I think they\'re both wrong and also scared.'],
    ]) },
  { id: 'glenda', name: 'Glenda', look: 'glenda', map: 'khummtown', x: 33.5, y: 17, dir: 'down',
    talk: () => {
      if (!Quests.has('s_badman')) return [
        'Have you SEEN him? ^Polyester Badman^. Seven feet of synthetic menace. Static cling for DAYS.',
        'They say he walks the Neon District at night and every light flickers when he passes. My hair stands up just thinking about it.',
        'Wendel sells a Polyester Jacket. If you wore one... I could almost pretend. Please? For science. For FASHION.',
        { fn: () => { Quests.start('s_badman'); if (S.qitems.jacket) Quests.obj('s_badman', 'jacket'); } }];
      if (Quests.active('s_badman')) {
        if (S.outfit === 'poly') return ['OH. OH MY. The shine. The crackle. The faint smell of a hot iron.', 'You look ridiculous and I love it. Here — Badman fan club dues. Refunded. To you.',
          { fn: () => { Quests.obj('s_badman', 'show'); Quests.complete('s_badman'); } }];
        if (S.qitems.jacket) return ['You HAVE the jacket and you\'re not WEARING it?! Put it on! (Open the menu, go to Items, select the jacket.)'];
        return ['Wendel\'s shop, just north. Polyester Jacket. Eighty Farkles. Worth every one.'];
      }
      if (S.qitems.thread) return ['Is that... a THREAD? From THE Polyester Fortress? I\'m going to faint. I\'m going to frame it. I\'m going to faint AGAIN.',
        'Take this. I won it at a Badman convention. It\'s a piece of somebody\'s heart, and I need room on my shelf for the thread.',
        { fn: () => { S.qitems.thread = false; if (!Quests.has('s_thread')) Quests.start('s_thread'); Quests.obj('s_thread', 'give'); } }, { get: 'heartpiece' }, { fn: () => Quests.complete('s_thread') }];
      if (Quests.done('s_badman') && S.flags.for_boss && !Quests.has('s_thread')) return ['You went INTO the Polyester Fortress?! Bring me a thread. Just one thread. That\'s all I\'ve ever wanted.', { fn: () => Quests.start('s_thread') }];
      return cycle('glenda_after', [['Polyester Badman sightings are up 300% this week. Most of them are just you.'], ['If you ever go to the Polyester Fortress... bring me a thread. Just one thread.']]);
    } },
  { id: 'david_home', name: 'David', look: 'david', map: 'khummtown', x: 34.5, y: 26, dir: 'down', cond: () => S.flags.davidHome,
    talk: () => cycle('david_home', [
      ['I\'m writing a book about my ordeal. Working title: "David Netanyahu Versus The Goo." Chapter one is just me screaming.'],
      ['I keep dreaming about the purple cave. In the dream I\'m brave. In the dream I have abs.'],
      ['If you go east, Yves, take me with you. Not now. Later. When I\'m less sticky. Next chapter, probably.'],
      ['Girtha says the tear is a "dimensional seam." I say it\'s a hole that wants to eat me. We\'re both right.'],
    ]) },
  // ---------- residential ----------
  { id: 'mabel', name: 'Old Mabel', look: 'mabel', map: 'khummtown', x: 12.5, y: 33, dir: 'down',
    talk: () => {
      if (S.qitems.ring && Quests.active('s_veronica')) return [
        'That ring... "V & M — always." Where did you— Veronica? My sister? You SAW her?',
        'We argued at that bus stop in 1974. About whose turn it was to buy the tickets. She said she\'d wait for the 4:15 until I apologised.',
        'I never did. Stubborn. Both of us. Ninety-one years and still stubborn.',
        'If you see her again... tell her it was my turn. It was always my turn.',
        'Here, dear. Something I\'ve kept since then. I think it\'s meant for someone braver than me.',
        { fn: () => { S.qitems.ring = false; S.flags.veronicaRest = true; Quests.obj('s_veronica', 'deliver'); } }, { get: 'heartpiece' },
        { fn: () => Quests.complete('s_veronica') }];
      if (S.qitems.letter && Quests.active('s_letter')) return [
        'A letter? For me? Oh, it smells of lavender... it\'s from Harold! Harold from the gas station!',
        'He writes that the attendant has started chanting at midnight. "The Gas Station Incantation," he calls it. Oh, Harold, you old worrier.',
        'Thank you, dear. Tell Duggan I said his back is fine and he\'s just lazy.',
        { fn: () => { S.qitems.letter = false; Quests.obj('s_letter', 'deliver'); Quests.complete('s_letter'); } }];
      return cycle('mabel', [
        ['I\'ve lived in Khummtown for ninety-one years and I have never seen goo like this. Well. Once. But we don\'t talk about 1974.'],
        ['The Wendel boy put a purple mint in my tea. I could hear colours for an hour.'],
        ['Young Pip lost his ball again. That boy could lose a ball in an empty room.'],
        ['They say there\'s a grove in the north-east nobody\'s ever walked into. The trees grow too close. Or so they want you to think.'],
      ]);
    } },
  { id: 'pip', name: 'Pip', look: 'pip', map: 'khummtown', x: 18.5, y: 33, dir: 'down', wander: 2,
    talk: () => {
      if (!Quests.has('s_ball')) return [
        'Hey mister Yves! I kicked my ball REALLY hard and it went into the Whispering Woods.',
        'I can\'t go get it. There are purple jellies in there and they bounce at you and they have FACES.',
        'It\'s in a clearing east of the trail, I think. Please? I\'ll give you my allowance!',
        { fn: () => Quests.start('s_ball') }];
      if (Quests.active('s_ball') && S.qitems.ball) return ['MY BALL! You found it! It\'s a little gooey. That\'s fine. That\'s character.',
        { fn: () => { S.qitems.ball = false; Quests.obj('s_ball', 'return'); Quests.complete('s_ball'); } }, 'Here\'s my allowance! Don\'t spend it on purple mints.'];
      if (Quests.active('s_ball')) return ['It\'s in the woods, east of the trail. Watch out for the jellies!'];
      return cycle('pip_after', [['When I grow up I want to be a dungeon explorer. Or a ball.'], ['My mum says the goo is "just a phase." Whose phase?!']]);
    } },
  { id: 'duggan', name: 'Postman Duggan', look: 'duggan', map: 'khummtown', x: 29.5, y: 33, dir: 'down',
    talk: () => {
      if (!Quests.has('s_letter')) return [
        'Oof. My back. It went Gulep. All wobbly. I\'ve got one letter left on my route and I can\'t bend my knees.',
        'It\'s for Old Mabel — she\'s always out on her porch, west end of the street. Would you take it?',
        { get: 'letter' }, { fn: () => Quests.start('s_letter') }];
      if (Quests.active('s_letter')) return ['Mabel\'s porch is at the west end of the street. Careful, she bites. Conversationally.'];
      return cycle('duggan_after', [['Back\'s still wobbly. I\'ve taken up sitting professionally.'], ['Nobody\'s mailed anything east since the road closed. Not even complaints. Especially complaints.']]);
    } },
  { id: 'clem', name: 'Clem', look: 'clem', map: 'khummtown', x: 21.5, y: 34, dir: 'down', wander: 3,
    talk: () => cycle('clem', [
      ['You heard about the Neon District? East of the Industrial District. Lights all night. Music all night. Nobody sleeps. Nobody WANTS to.'],
      ['My uncle swears he saw ^Polyester Badman^ once. Said he made a sound like two balloons arguing.'],
      ['I tried to cut a bush with a spoon once. The bush won.'],
    ]) },
  { id: 'lou', name: 'Farmer Lou', look: 'lou', map: 'khummtown', x: 13.5, y: 37, dir: 'down',
    talk: () => cycle('lou', [
      ['My chickens have been laying purple eggs. They taste fine. They taste TOO fine.'],
      ['Don\'t go swinging at my chickens. They\'ve got friends. LOTS of friends.'],
      ['Crops are growing in spirals this year. The scarecrow quit.'],
    ]) },
  // ---------- pond ----------
  { id: 'oskar', name: 'Oskar', look: 'oskar', map: 'khummtown', x: 54.5, y: 37, dir: 'left',
    talk: () => cycle('oskar', [
      ['Fishing\'s bad. Caught three boots and a fish wearing a boot.'],
      ['See the fella on the dock? That\'s the ^Dirty Deckhand^. Nobody knows what ship he\'s from. There\'s no sea for a hundred miles.'],
      ['Something big moves under the pond at night. I named it Gary. Gary is purple.'],
    ]) },
  { id: 'deckhand', name: 'Dirty Deckhand', look: 'deckhand', map: 'khummtown', x: 48, y: 40.2, dir: 'up',
    talk: () => {
      if (!Quests.has('s_shanty')) return [
        'Arr. Name\'s none o\' yer business. Folks call me the ^Dirty Deckhand^. On account o\' the deck. And the hand.',
        'I had a shanty. Best shanty ever sung on any sea. But the final verse... I lost it. Blew right outta me pocket.',
        'Last I saw, it fluttered off toward somewhere damp an\' echoey. A cave, maybe. Find it, an\' I\'ll sing it for ye.',
        { fn: () => Quests.start('s_shanty') }];
      if (Quests.active('s_shanty') && S.qitems.shanty) return [
        'ME VERSE! Ye found it! Let me just... ahem.',
        N('The Dirty Deckhand sings the final verse. It is so filthy that a nearby duck leaves the pond forever.'),
        'Beautiful. Ye\'ve earned this, matey.',
        { fn: () => { S.qitems.shanty = false; Quests.obj('s_shanty', 'return'); Quests.complete('s_shanty'); } }];
      if (Quests.active('s_shanty')) return ['Damp an\' echoey, I said. Somewhere deep. Somewhere secret, maybe.'];
      return cycle('deck_after', [['That verse is the best thing I ever wrote. It\'s also why I\'m banned from three harbours.'], ['Some say there\'s a bar in the Neon District named after me. I say I\'ve never been there. I say a lot of things.']]);
    } },
  // ---------- east road ----------
  { id: 'brunt', name: 'Guard Brunt', look: 'brunt', map: 'khummtown', x: 54.5, y: 21, dir: 'down',
    talk: () => {
      if (Quests.active('m6') && S.flags.slickGone) return [
        'Khumm! You won\'t believe it. The slick just... sighed. Like a deflating mattress. Then it slid into the ditch and died.',
        Y('You\'re welcome.'),
        'YOU did that? From where? ...Never mind. I don\'t want to know. The gate\'s open. The road east is yours.',
        { fn: () => { Quests.obj('m6', 'report'); Quests.complete('m6'); Quests.obj('m4', 'east'); Quests.complete('m4'); Quests.start('m7'); Game.stageEnd(); } }];
      if (Quests.active('m6')) return cycle('brunt_m6', [['That slick hasn\'t moved an inch. Girtha says it\'s fed from "the other side." I say it\'s fed from spite.'], ['It ate another wheelbarrow. I\'m starting to think it\'s collecting them.']]);
      if (Quests.has('m7')) return cycle('brunt_m7', [['Road\'s open. Go on, before the goo changes its mind.'], ['The Industrial District is a long walk. Bring snacks. Don\'t bring wheelbarrows.']]);
      if (Quests.active('m4') && !Quests.objDone('m4', 'guard')) return [
        'Road east is shut, Khumm. There\'s a slick of Gulep goo on it the size of a barn. It ate a wheelbarrow. On purpose.',
        Y('Girtha\'s building something to break through.'),
        'Girtha? The hammer lady? If anything can crack that slick, it\'s her. Until then, nobody goes east.',
        { fn: () => { Quests.obj('m4', 'guard'); Game.chapterEnd(); } }];
      return cycle('brunt', [
        ['Nobody gets through. Not you, not me, not the goo. Well. The goo, maybe. The goo goes where it likes.'],
        ['Beyond this gate is the Industrial District. Factories, warehouses, tunnels. My brother worked there. Now he hums.'],
      ]);
    } },
  { id: 'rosalind', name: 'Rosalind', look: 'rosalind', map: 'khummtown', x: 53.5, y: 25.5, dir: 'left', wander: 1,
    talk: () => cycle('rosalind', [
      ['I\'m a traveller. Was heading east. Now I\'m a traveller who sits here.'],
      ['Past the Industrial District, out in the middle of nowhere, there\'s a gas station. The attendant hums something at midnight.', 'The locals call it the ^Gas Station Incantation^. The pumps glow while he does it. Fuel\'s cheap, though.'],
      ['I once met a man who said the Gulep isn\'t a thing, it\'s a place. Then he said "Zue Hua Piao Piao" and walked into a lake.'],
    ]) },
  // ---------- meadow ----------
  { id: 'stranger', name: 'Hooded Stranger', look: 'stranger', map: 'khummtown', x: 45.5, y: 10, dir: 'down',
    talk: () => {
      if (!Quests.has('s_melody')) return [
        '...♪ hm hm hmmm... hm...',
        'Ah. You heard me. I hum a song I cannot finish. I remember only its name: ^Zue Hua Piao Piao^.',
        'It drifts. Like snow, like petals. If you ever hear it whole, come hum it to me.',
        { fn: () => { Quests.start('s_melody'); if (S.flags.heardMusicBox) Quests.obj('s_melody', 'hear'); } }];
      if (Quests.active('s_melody') && S.flags.heardMusicBox) return [
        Y('Hmm hm hmmm, hm hm... hmmmm.'),
        '...Yes. YES. That is the rest of it. How did you—',
        'A music box? In YOUR house? ...Interesting. Some songs travel between worlds, Yves Khumm. Some people do too.',
        'Take this. And remember: where the world folds, look twice.',
        { fn: () => { Quests.obj('s_melody', 'tell'); Quests.complete('s_melody'); } }];
      if (Quests.active('s_melody')) return ['...Zue Hua Piao Piao. Somewhere close, I think. Somewhere you call home.'];
      return cycle('stranger_after', [['♪ Zue Hua Piao Piao... ♪'], ['The obelisk and the tear sing the same note. Have you noticed?'], ['We will meet again. On the other side, perhaps.']]);
    } },
  // ---------- interiors ----------
  { id: 'wendel', name: 'Wendel', look: 'wendel', map: 'shop', x: 10, y: 3, dir: 'down',
    talk: () => {
      const greet = S.flags.metWendel ? cycle('wendel', [['Back again.'], ['Welcome to Wendel\'s. We have things.'], ['Don\'t touch the mints.']])
        : ['Welcome to Wendel\'s General Goods. I sell goods. They are general.'];
      S.flags.metWendel = true;
      return [...greet, ...shopSteps()];
    } },
  { id: 'quill', name: 'Dr. Quill', look: 'quill', map: 'lab', x: 12.5, y: 6.5, dir: 'down', wander: 2,
    talk: () => {
      const goo = S.inv.goo || 0;
      if (!Quests.has('s_goo')) return [
        'AH! A visitor! Don\'t touch anything. Especially that. And that. That one\'s fine. No it isn\'t.',
        'I am Dr. Fennimore Quill, Khummtown\'s only scientist. Self-certified.',
        'I\'m studying the ^Gulep^ phenomenon, but my samples keep... leaving. I need fresh ones.',
        'The purple slimes in the woods sometimes leave goo behind when you defeat them. Bring me three samples and I\'ll reward you handsomely!',
        { fn: () => Quests.start('s_goo') }];
      if (Quests.active('s_goo')) {
        if (goo >= 3) return ['Three samples! Fresh! Still warm! Still... humming.', { fn: () => { S.inv.goo -= 3; Quests.obj('s_goo', 'deliver'); } },
          'As promised. This was in my lab when I moved in. I think it\'s part of somebody\'s heart. Not mine. Probably.', { get: 'heartpiece' },
          { fn: () => Quests.complete('s_goo') }];
        return ['You have ' + goo + ' of 3 samples. The slimes in the Whispering Woods should do nicely. They respawn — the woods are lousy with them.'];
      }
      return cycle('quill_after', [
        ['My analysis is complete! Gulep goo is 40% water, 20% sugar, and 40% "something that should not be."'],
        ['The goo reacts to music. When I play it jazz, it gets smug. When I play it the "Polyester Badman" theme, it hides.'],
        ['If you bring me more goo, I can\'t pay you. But I\'ll be emotionally grateful.'],
        ...(S.flags.sawRift ? [['A tear in the air? Fascinating! Terrifying! Fascinating! I\'ll need a bigger notebook.']] : []),
      ]);
    } },
  // =========================================================================
  // GULEP DIMENSION — echoes of Khummtown
  // =========================================================================
  { id: 'echo_girtha', name: 'Echo Girtha', look: 'girtha_echo', map: 'khummtown', world: 'gulep', x: 26.5, y: 20, dir: 'down',
    talk: () => cycle('echo_girtha', [
      ['Oh. The loud Yves. From the side with all the colours.', 'I\'m Girtha. The echo of her, anyway. When she thinks very hard over there, I exist a little more over here.'],
      ['The heart beyond the moat is pumping goo into your road. Strike its two crystals at almost the same moment. It hates harmony.'],
      ['The pond here dried out on Tuesday. If you stood where the island is and crossed back... you\'d be standing on it, over there.'],
      ['The bridge to the heart is broken on this side. Is it broken on yours? Bridges are funny like that.'],
    ]) },
  { id: 'melted_mayor', name: 'Melted Mayor', look: 'mayor_echo', map: 'khummtown', world: 'gulep', x: 29.5, y: 26, dir: 'down',
    talk: () => cycle('melted_mayor', [
      ['Ordinance Twelve: everything is permitted on Tuesdays. It is always Tuesday.'],
      ['I am the mayor of what is left. It is mostly hats.'],
      ['Three of yours wandered in on Tuesday. They cannot find the way back. They are too interesting to be boring enough.'],
    ]) },
  { id: 'violet_deckhand', name: 'Violet Deckhand', look: 'deckhand_echo', map: 'khummtown', world: 'gulep', x: 48, y: 40.2, dir: 'up',
    talk: () => cycle('violet_deckhand', [
      ['Arr. No water on this side o\' the pond. Still the smoothest sailin\' I ever did.'],
      ['Tell me other self his shanty\'s too clean. He\'ll know what I mean.'],
      ['♪ Zue Hua Piao Piao... ♪ Even the goo knows that one.'],
    ]) },
  { id: 'hollow_wendel', name: 'Hollow Wendel', look: 'wendel_echo', map: 'khummtown', world: 'gulep', x: 31.5, y: 17.2, dir: 'down',
    talk: () => cycle('hollow_wendel', [
      ['Welcome to Wendel\'s. We sell nothing. Business has never been better.'],
      ['Buy one silence, get one free.'],
      ['The other me keeps nine hundred bowls. I keep the holes in the middle of them.'],
    ]) },
  { id: 'benny_g', name: 'Benny?', look: 'benny_echo', map: 'khummtown', world: 'gulep', x: 46.5, y: 40, dir: 'down', cond: () => !S.flags.rescued_benny,
    talk: () => [
      'Huh? You can SEE me? Everyone else walks right through me. Well — nobody else is here. But still.',
      'I\'m Benny Coil. Tuesday I was fixing the pond pump, there was a POP, and now everything\'s purple and I can\'t find my shoes.',
      Y('Your shoes are on your feet.'),
      'Oh. OH. ...Well, that\'s one problem solved.',
      Y('To get home, think of something really boring. Ordinary-world boring.'),
      'Boring... tax forms... beige paint... the Mayor\'s speeches...',
      ...rescueSteps('benny', 'Benny')] },
  { id: 'marta_g', name: 'Marta?', look: 'marta_echo', map: 'khummtown', world: 'gulep', x: 8.5, y: 13, dir: 'down', cond: () => !S.flags.rescued_marta,
    talk: () => [
      'A visitor! Are you real? I came to the woods to pick mushrooms. The mushrooms picked me.',
      'I\'m Marta Fenn. I\'ve been walking in circles since Tuesday. The trees keep turning into crystals when I\'m not looking.',
      Y('Think of home. Something ordinary.'),
      'Home... my cat, Admiral Whiskers. He\'s probably furious. He\'s always furious. How comforting.',
      ...rescueSteps('marta', 'Marta')] },
  { id: 'ozzie_g', name: 'Ozzie?', look: 'ozzie_echo', map: 'khummtown', world: 'gulep', x: 26.5, y: 32, dir: 'down', cond: () => !S.flags.rescued_ozzie,
    talk: () => [
      'Are you a ghost? I\'m not scared. I\'m only a little bit scared.',
      'I was posting a letter and the post office went away. Then the sky went purple. I\'m Ozzie. I\'m seven and a half.',
      Y('Want to go home, Ozzie? Think about something really normal.'),
      'Mum\'s meatloaf. I\'m thinking REALLY hard about mum\'s meatloaf.',
      ...rescueSteps('ozzie', 'Ozzie')] },
  // ---------- rescued citizens back in the ordinary world ----------
  { id: 'benny', name: 'Benny Coil', look: 'benny', map: 'khummtown', x: 45.5, y: 36, dir: 'down', cond: () => !!S.flags.rescued_benny,
    talk: () => cycle('benny', [['I\'m back! Still a bit purple round the edges. The pond pump says hi.'], ['Funny thing — the pond on the other side is dry. Over here it\'s wet. I prefer wet. I\'ve decided.']]) },
  { id: 'marta', name: 'Marta Fenn', look: 'marta', map: 'khummtown', x: 21.5, y: 22, dir: 'down', cond: () => !!S.flags.rescued_marta,
    talk: () => cycle('marta', [['Admiral Whiskers was furious. Worth it. Thank you, Yves.'], ['No more mushroom picking for me. The mushrooms know my name now.']]) },
  { id: 'ozzie', name: 'Ozzie', look: 'ozzie', map: 'khummtown', x: 23.5, y: 33, dir: 'down', wander: 2, cond: () => !!S.flags.rescued_ozzie,
    talk: () => cycle('ozzie', [['I told everyone you\'re a ghost hunter. Is that okay?'], ['Mum made meatloaf. I ate three plates. I\'m never going purple again.']]) },
  // =========================================================================
  // CHAPTER 2 — INDUSTRIAL DISTRICT
  // =========================================================================
  { id: 'gus', name: 'Watchman Gus', look: 'gus', map: 'industrial', x: 38.5, y: 21.2, dir: 'down',
    talk: () => {
      if (Quests.active('m8') && !Quests.objDone('m8', 'gus')) return [
        'Whoa there. Nobody goes in the factory. Not since the Goo Incident. I watch the gate. That\'s my whole job. Watching.',
        Y('I need parts from inside. For Girtha Khumm.'),
        'Girtha? Oh, she\'s alright. Fixed my kettle once. It still screams, but in a GOOD way.',
        'Front doors are chained. But there\'s the old ^loading tunnel^ down in the rail yard, south-east. A cart\'s parked over the hatch.',
        'The cart\'s brakes are locked. Brake lever\'s by the signal box. Ivy works the yard — she\'ll show you.',
        'And kid? Something in there still runs the furnace. Nobody\'s fed it in months. It feeds itself.',
        { fn: () => Quests.obj('m8', 'gus') }];
      return cycle('gus', [['Watching. Still watching. Very good at it.'], ['The furnace light comes on at night. Purple. Factories shouldn\'t glow purple.'], ['Old Foreman Klank used to run the floor. Big fella. Mostly metal. Never took a break. Never took a hint.']]);
    } },
  { id: 'ivy', name: 'Ivy', look: 'ivy', map: 'industrial', x: 47.5, y: 31.6, dir: 'left',
    talk: () => cycle('ivy', [
      ['Rail yard\'s closed. Well, the rails are open. The yard is closed. It\'s complicated.'],
      ['Brake lever for the tunnel cart is right there by the signal box. Give it a whack — swords work fine. Then push the cart along the rails.'],
      ['Carts only roll on rails. Physics. Or union rules. One of those.'],
    ]) },
  { id: 'rivet', name: 'Rivet', look: 'rivet', map: 'industrial', x: 8.5, y: 20.2, dir: 'down',
    talk: () => {
      const n = S.inv.cog || 0;
      if (!Quests.has('s_cogs')) return [
        'You\'ve got a boomerang? Purple one? Let me see. Hm. Hmm! Nice balance, terrible range.',
        'Bring me ^5 cogs^ and I\'ll tune it so it flies twice as far. Gearbots are packed with cogs. Smash \'em open.',
        { fn: () => Quests.start('s_cogs') }];
      if (Quests.active('s_cogs')) {
        if (n >= 5) return ['Five beautiful cogs! Hand me that boomerang... a little filing, a little spin...',
          { fn: () => { S.inv.cog -= 5; S.flags.cogsGiven = 5; S.flags.longBoom = true; Quests.complete('s_cogs'); AudioSys.jingle('item'); } },
          N('Your Gulep Boomerang now flies much farther!'), 'There. Throw it at something far away and feel smug.'];
        return ['You\'ve got ' + n + ' of 5 cogs. Gearbots in the factory yard drop them. Don\'t let them hit you with the flat bit.'];
      }
      return cycle('rivet_after', [['How\'s the boomerang? Flying? Good. If it ever stops coming back, that\'s a YOU problem.'], ['I keep my garage locked so I have to work outside. Builds character.']]);
    } },
  { id: 'annie', name: 'Anvil Annie', look: 'annie', map: 'industrial', x: 17.5, y: 18.6, dir: 'down',
    talk: () => {
      if (S.swordLvl >= 2) return cycle('annie_after', [['How\'s my blade treating you? Hit something for me.'], ['I hammer metal all day. You hammer goo. We\'re basically colleagues.']]);
      const intro = Quests.has('s_blade') ? [] : ['That sword of yours. Is that a CURTAIN ROD? Sharpened out of spite? I respect it. I\'m also offended by it.',
        'I can reforge it into something that hits twice as hard. ^100 Farkles and 3 cogs^. Cogs for the hilt mechanism. Don\'t ask.', { fn: () => Quests.start('s_blade') }];
      return [...intro, { ask: 'Reforge the Farkum Blade? (100F + 3 cogs)', opts: [
        ['Reforge it!', [{ fn: () => {
          if (S.farkles < 100 || (S.inv.cog || 0) < 3) { Dialogue.push([say('Anvil Annie', 'You\'re short. ' + (S.farkles < 100 ? 'Farkles. ' : '') + ((S.inv.cog || 0) < 3 ? 'Cogs.' : ''))]); AudioSys.sfx('error'); return; }
          S.farkles -= 100; S.inv.cog -= 3; S.swordLvl = 2; Quests.obj('s_blade', 'pay'); Quests.complete('s_blade'); Game.achieve('sharp');
          Dialogue.push([N('CLANG. CLANG. CLANG. Annie works the blade until it rings like a bell.'), { fn: () => AudioSys.jingle('item') }, N('The Farkum Blade II! Your sword now deals double damage.'), say('Anvil Annie', 'Still a curtain rod. But now it\'s a DANGEROUS curtain rod.')]);
        } }]],
        ['Not now', [say('Anvil Annie', 'The anvil will wait. Anvils are patient.')]]] }];
    } },
  { id: 'dot', name: 'Dot', look: 'dot', map: 'industrial', x: 22.5, y: 26.6, dir: 'down', wander: 2,
    talk: () => {
      if (!Quests.has('s_noise')) return [
        'Every night there\'s this NOISE from ^Warehouse 3^. Synthetic. Shiny. Rhythmic. Like a disco built out of raincoats.',
        'Nobody\'s been in there for weeks. Would you check it out? I haven\'t slept since Tuesday.',
        { fn: () => Quests.start('s_noise') }];
      if (Quests.active('s_noise') && Quests.objDone('s_noise', 'source')) return [
        'It stopped! I can hear myself think again. It\'s mostly about sandwiches, but still.',
        'A Polyester Badman jukebox? In a warehouse full of P.B. crates? That\'s... weird. And honestly a little bit cool.',
        { fn: () => { Quests.obj('s_noise', 'tell'); Quests.complete('s_noise'); } }];
      if (Quests.active('s_noise')) return ['Warehouse 3. South side, by the road. Follow the terrible music.'];
      return cycle('dot_after', [['Slept twelve hours. Dreamed of nothing. It was AMAZING.'], ['The crates in Warehouse 3 all say P.B. My boss says not to ask. So I\'m asking you.']]);
    } },
  { id: 'penny', name: 'Penny', look: 'penny', map: 'industrial', x: 12.5, y: 21.4, dir: 'down',
    talk: () => {
      const buy = (item, price, label) => [label + ' — ' + price + 'F', [{ fn: () => {
        if (S.farkles < price) { Dialogue.push([say('Penny', 'Not enough Farkles, hon.')]); AudioSys.sfx('error'); return; }
        S.farkles -= price; AudioSys.sfx('coin'); Dialogue.push([{ get: item }, say('Penny', 'Pleasure doing business.')]);
      } }]];
      return [cycle('penny', [['Penny\'s Parts & Provisions! Everything a hard-working hero needs.'], ['Back again? I like a regular.']])[0],
        { ask: 'What\'ll it be? You have ' + S.farkles + ' Farkles.', opts: [buy('tonic', 18, 'Gulep Tonic'), buy('stew', 14, 'Hearty Stew'), ['Nothing', [say('Penny', 'Suit yourself.')]]] }];
    } },
  { id: 'spray', name: 'Spray', look: 'spray', map: 'industrial', x: 21.5, y: 16, dir: 'down',
    talk: () => {
      const n = ['p1', 'p2', 'p3'].filter(k => S.flags['poster_' + k]).length;
      if (!Quests.has('s_posters')) return [
        'Yo. You seen the posters? "The ^Gas Station Incantation^." Somebody\'s been pasting them all over the district at night.',
        'Not me. I do art. Those are... vibes. Weird vibes. Read them all and tell me what they say. There\'s three.',
        { fn: () => Quests.start('s_posters') }];
      if (Quests.active('s_posters') && n >= 3) return [
        Y('Pump 4, midnight, exact change. The attendant knows. And the gas station is lost — last seen humming, east of here.'),
        'Pump 4. Midnight. HUMMING. That\'s the creepiest thing I\'ve ever heard and I paint on factories at 3am.',
        'Here — for the legwork. If you go out there, take a picture. Actually don\'t. Pictures of that place come out purple.',
        { fn: () => { Quests.obj('s_posters', 'tell'); Quests.complete('s_posters'); } }];
      if (Quests.active('s_posters')) return ['You\'ve read ' + n + ' of 3. They\'re on boards around the district. Big, ugly, can\'t miss \'em.'];
      return cycle('spray_after', [['I painted a mural of you. You\'re fighting a giant sandwich. Artistic licence.'], ['Polyester Badman, gas stations, purple goo... this district has the best conspiracy theories.']]);
    } },
  // ---------- The Dirty Deckhand (hidden pub) ----------
  { id: 'barnacle', name: 'Old Barnacle', look: 'barnacle', map: 'pub', x: 5.5, y: 3, dir: 'down',
    talk: () => cycle('barnacle', [
      ['Well, blow me down. A customer who found the door. Most folk walk right past that cracked old wall.', 'Welcome to ^The Dirty Deckhand^. Named after the finest, filthiest sailor never to see the sea.'],
      ['The Deckhand? Aye, he drinks here when he\'s not on his dock. Says the pond is "the sea, but shy."'],
      ['You fixed his shanty? Then your drinks are free. We only serve bilge. But free bilge!'],
      ['Strange folk came through here last month. Shiny folk. Squeaky when they walked. Paid in cogs.'],
    ]) },
  { id: 'pete', name: 'Polyester Pete', look: 'pete', map: 'pub', x: 14.5, y: 7.4, dir: 'left',
    talk: () => cycle('pete', [
      ['You believe in ^Polyester Badman^? I do. I\'ve SEEN him. Seven feet tall. Shiny as a wet seal. Static you can hear.'],
      ['He\'s got a fortress, you know. The Polyester Fortress. Out past the neon lights. Nobody who goes in comes out un-ironed.'],
      ['These clothes? Tribute. One hundred percent synthetic. I\'m a fire hazard and I\'m PROUD.'],
    ]) },
  // =========================================================================
  // CHAPTER 3 — THE GAS STATION
  // =========================================================================
  { id: 'harold', name: 'Harold', look: 'harold', map: 'gasstore', x: 5.5, y: 3, dir: 'down',
    talk: () => {
      const caps = S.inv.cap || 0;
      if (Quests.active('s_cola') && caps >= 4) return [
        'Four caps! You found all four! Nobody\'s EVER found all four. Mostly because nobody looks in the right light.',
        'Your prize: my secret recipe. Shake a Gulep Tonic with a cap in it and it fizzes twice as hard.',
        { fn: () => { S.inv.cap -= 4; S.flags.capsGiven = 4; S.flags.tonicPlus = true; Quests.obj('s_cola', 'claim'); Quests.complete('s_cola'); AudioSys.jingle('item'); } },
        N('Gulep Tonics now restore 3 hearts instead of 2!'), { get: 'tonic', n: 2 }];
      if (Quests.active('m10') && !Quests.objDone('m10', 'ask')) return [
        'Welcome to Gas & Go! Harold\'s the name. From Khummtown, are you? Then you know Mabel! Lovely woman. Writes ferocious letters.',
        'The Incantation? Oh, you\'ve seen the posters. Ha. Old Orvel hums it every midnight, but he can never remember the order.',
        'So I wrote down the rule years ago. Here — I\'ll read it to you:',
        N('"Begin at the pump the posters speak of. Then the first. Then the one that never works. End with the one that sings the loudest."'),
        'Each pump plays a note when you lift its nozzle. Play them in the right order and... well. Nobody\'s done it in fifty years. Something happens, I expect.',
        'Oh — and if you find any ^Gulep Cola caps^, bring me four. They only glow in the right light. Prize and everything.',
        { fn: () => { Quests.obj('m10', 'ask'); if (!Quests.has('s_cola')) Quests.start('s_cola'); } }];
      if (Quests.has('m11')) return cycle('harold_after', [['The pumps are quiet now. Business is terrible. I\'ve never been happier.'], ['Tell Mabel I said hello. And that her last letter made me cry. In a GOOD way. Mostly.'], ['The tanker drivers headed north. Toward the Plains. Nobody goes to the Plains. The ground there is... springy.']]);
      return cycle('harold', [
        [N('"Begin at the pump the posters speak of. Then the first. Then the one that never works. End with the one that sings the loudest."'), 'That\'s the rule. Look at each pump closely — they\'ll tell you which is which.'],
        ['We\'re open 24 hours. Have been since 1974. I\'m not sure I\'ve slept.'],
        ['Gulep Cola caps glow in lantern light. Four for the prize. ' + (Quests.has('s_cola') ? 'You have ' + caps + '.' : '')],
      ]);
    } },
  { id: 'orvel', name: 'Orvel', look: 'orvel', map: 'gasstation', x: 28.5, y: 16.2, dir: 'left',
    talk: () => cycle('orvel', [
      ['♪ hmm hm hmmm... ♪ The Incantation. I know the notes. Can\'t remember the order. Harold wrote it down. Harold writes EVERYTHING down.'],
      ['Pump 3\'s been out of order since I started. Pump 2 never shuts up. Pump 4\'s... special.'],
      ['At midnight the pumps hum along with me. Except they\'ve been humming on their own lately. In the daytime. That\'s new.'],
    ]) },
  { id: 'carl', name: 'Customer Carl', look: 'carl', map: 'gasstation', x: 17.5, y: 15.4, dir: 'up', cond: () => !S.flags.carlDone,
    talk: () => {
      if (!Quests.has('s_carl')) return [
        'Finally, an attendant! Fill \'er up. Silver sedan, right there. Can\'t miss it.',
        Y('There\'s... nothing there.'),
        'Don\'t be ridiculous. I\'ve been waiting HOURS. Days? What year is it? Never mind. Just find my car.',
        { fn: () => Quests.start('s_carl') }];
      if (S.flags.carlSeen) return [
        Y('Your car is right behind you. Silver. Idling. Plates say 1974.'),
        'Of course it is! I TOLD you! ...Huh. It looks a little see-through. Does it look see-through to you?',
        'Never mind. Thanks, kid. Keep the change. I\'ve been holding it for fifty years.',
        { fn: () => { S.flags.carlDone = true; Quests.obj('s_carl', 'tell'); Quests.complete('s_carl'); Game.vanishNPC('carl'); Game.ents.forEach(e => { if (e instanceof GhostCar) { e.dead = true; Game.poof(e.x + 8, e.y - 8, 12); } }); AudioSys.sfx('roll'); } }];
      return ['It\'s RIGHT THERE. Silver. Shiny. Maybe you need a better light.'];
    } },
  { id: 'veronica', name: 'Veronica', look: 'veronica', map: 'gasstation', x: 9.5, y: 19.2, dir: 'down',
    talk: () => {
      if (S.flags.veronicaRest) return cycle('veronica_after', [['Mabel said it was her turn? ...Then I can stop waiting. Thank you, dear.'], ['I think I\'ll catch the next bus after all. Whenever it comes.']]);
      if (!Quests.has('s_veronica')) return [
        'Is the 4:15 coming? It\'s very late. It\'s been late since... what year is it?',
        Y('It\'s... a long time after 1974.'),
        'Oh. Oh dear. Then my sister must be terribly old. Mabel. She lives in Khummtown. We argued, right here, about whose turn it was to buy the tickets.',
        'Would you take her this? She\'ll know what it means.',
        { get: 'ring' }, { fn: () => Quests.start('s_veronica') }];
      return ['Give the ring to Mabel. Khummtown, west end of the street. She\'ll be on her porch. She was always on the porch.'];
    } },
  { id: 'dusty', name: 'Dusty', look: 'dusty', map: 'gasstation', x: 12.5, y: 20.4, dir: 'down',
    talk: () => {
      const n = S.flags.tumbleweeds || 0;
      if (!Quests.has('s_dusty')) return [
        'Howdy. You see them tumbleweeds? They\'re plottin\'. I seen \'em roll AGAINST the wind.',
        'Cut down eight of \'em for me and I\'ll make it worth your while.',
        { fn: () => { S.flags.tumbleweeds = 0; Quests.start('s_dusty'); } }];
      if (Quests.active('s_dusty') && n >= 8) return ['Eight! The rest\'ll think twice now. Here\'s your pay, partner.', { fn: () => { Quests.obj('s_dusty', 'tell'); Quests.complete('s_dusty'); } }];
      if (Quests.active('s_dusty')) return ['That\'s ' + n + ' of 8. Keep swingin\'. They grow back, mind. They ALWAYS grow back.'];
      return cycle('dusty_after', [['Quiet out here now. Too quiet. I don\'t trust it.'], ['Them tankers come through every night till you showed up. Headed north, to the Plains.']]);
    } },
  { id: 'tammy', name: 'Trucker Tammy', look: 'tammy', map: 'gasstation', x: 9.5, y: 15.2, dir: 'up',
    talk: () => cycle('tammy', [
      ['I haul for P.B. Logistics. Well, hauled. Pick up from the station basement, drop off up north. Never asked what was in the tank.'],
      ['They paid in cogs. COGS. Who pays in cogs? Somebody building something, that\'s who.'],
      ['The drop-off\'s called the "Gulep Plains Relay." Big purple field, way north. The ground there bounces when you walk on it.'],
    ]) },
  { id: 'mime', name: 'The Mime', look: 'mime', map: 'gasstation', x: 24.5, y: 24.6, dir: 'down', wander: 2,
    talk: () => cycle('mime', [
      [N('The mime pretends to be trapped in an invisible box.')],
      [N('The mime pretends to pump gas, then pretends to be terrified of Pump 4.')],
      [N('The mime mouths something silently. You\'re fairly sure it\'s "Zue Hua Piao Piao."')],
      [N('The mime holds up an invisible lantern and points at the ground. Then at you. Then winks.')],
    ]) },
  // =========================================================================
  // CHAPTER 4 — THE GULEP PLAINS
  // =========================================================================
  { id: 'david_plains', name: 'David', look: 'david', map: 'plains', x: 25.5, y: 33.2, dir: 'down',
    talk: () => {
      const n = S.inv.page || 0;
      if (!Quests.has('s_david')) return [
        'Yves! YVES! It\'s me, David! I followed the tanker tracks. Investigative journalism waits for no man. Except lunch.',
        'I\'ve been interviewing the locals. The shepherd thinks the grass is "listening." The professor thinks the RUINS are listening. I think everything is listening and I\'m whispering from now on.',
        'Bad news: my notebook got soaked and the wind took three pages. One went into that relay building. One flew over the chasm. And one blew to the OTHER side. The purple side.',
        'Find them? They contain the most important journalism of the century. And a lasagna recipe.',
        { fn: () => { Quests.start('s_david'); if (!Quests.has('m12')) Quests.start('m12'); } }];
      if (Quests.active('s_david') && n >= 3) return [
        'My pages! Let me see... "Polyester Badman is building a machine to fold the two worlds together." I wrote that? I\'m a GENIUS. Also terrified.',
        'Here — I found this in the ruins. It looked important, and I am not qualified to hold important things.',
        { fn: () => { S.inv.page -= 3; S.flags.pagesGiven = 3; Quests.obj('s_david', 'return'); } }, { get: 'heartpiece' }, { fn: () => Quests.complete('s_david') }];
      if (Quests.active('s_david')) return ['You\'ve got ' + n + ' of my 3 pages. One in the relay, one over the chasm, one on the purple side. Probably. Possibly. I was very wet at the time.'];
      if (Quests.has('m13')) return cycle('david_m13', [['The Neon District. Lights, music, generators full of goo. I\'ve always wanted to go. I wanted it to be under different circumstances.'], ['When this is over I\'m writing TWO books. One about the goo. One about you. Yours will have more pictures.']]);
      return cycle('david_plains', [['The temple\'s a ruin on this side. But Girtha\'s gadget lets you see the other side, right? Maybe it\'s not a ruin THERE.'], ['I tried to cross the chasm. I\'m now afraid of chasms. And of the word "chasm."']]);
    } },
  { id: 'ula', name: 'Shepherd Ula', look: 'ula', map: 'plains', x: 22.5, y: 26.2, dir: 'left',
    talk: () => {
      if (!Quests.has('s_lamb')) return [
        'Oh, help! One of my Gulep lambs wandered onto the island in the pond, and now she won\'t come back.',
        'She can\'t swim. Neither can I. Neither, I suspect, can you. If only we had a very long arm.',
        { fn: () => Quests.start('s_lamb') }];
      if (Quests.active('s_lamb') && S.qitems.lamb) return [
        'Bramble! You got her! How did you— a HOOK? You hooked my lamb? ...She looks delighted, actually.',
        { fn: () => { S.qitems.lamb = false; Quests.obj('s_lamb', 'fetch'); Quests.obj('s_lamb', 'return'); Quests.complete('s_lamb'); } }];
      if (Quests.active('s_lamb')) return ['Bramble\'s still on the island. She bleats in two keys at once. That\'s normal here.'];
      return cycle('ula_after', [['Gulep lambs grow wool in two colours, depending on which world they dream about.'], ['The grass hums at night. The lambs hum back. I just knit.']]);
    } },
  { id: 'moss', name: 'Professor Moss', look: 'moss', map: 'plains', x: 31.5, y: 13.2, dir: 'down',
    talk: () => {
      const n = ['g1', 'g2', 'g3'].filter(g => S.flags['glyph_' + g]).length;
      if (!Quests.has('s_glyphs')) return [
        'A visitor! On THIS side of the chasm! How did you— never mind. Professor Moss, archaeology, mostly self-taught, entirely self-funded.',
        'This temple is the oldest structure I\'ve ever seen. And there are glyphs all over the plains — glowing ones — but only in the right kind of light.',
        'Find three for me and tell me what they show. I\'ll pay. In Farkles, not in exposition. Well. Both.',
        { fn: () => Quests.start('s_glyphs') }];
      if (Quests.active('s_glyphs') && n >= 3) return [
        Y('A circle split in two. A figure fading between halves. A hook and a gap.'),
        'Two worlds, one circle — and people who could walk between them, and climb what others couldn\'t. Remarkable!',
        'The temple was built by people who crossed back and forth. Like you. Here, you\'ve earned this.',
        { fn: () => { Quests.obj('s_glyphs', 'tell'); Quests.complete('s_glyphs'); } }];
      if (Quests.active('s_glyphs')) return ['You\'ve found ' + n + ' of 3 glyphs. Try the standing stones, the ruins, and... trees? Glyphs hide in odd places.'];
      return cycle('moss_after', [['The temple door only exists on the purple side. On this side, it\'s rubble. Architecture is so much more interesting with two dimensions.'], ['I\'m writing a paper: "On Temples That Are Only Sometimes There." Peer review is going to be a nightmare.']]);
    } },
  { id: 'tarp', name: 'Mr. Tarp', look: 'tarp', map: 'relay', x: 10.5, y: 6.4, dir: 'down',
    talk: () => {
      if (S.qitems.resignation && Quests.active('s_steve')) return ['A letter? From STEVE? "Dear Mr. Tarp, I quit, I quit, I QUIT..." Three pages. Mostly about static.',
        'Very well. I shall sign it. In glitter, as is tradition. Here — his severance. Give it to... oh, keep it. You earned it more than he did.',
        { fn: () => { S.qitems.resignation = false; Quests.obj('s_steve', 'deliver'); Quests.complete('s_steve'); } }];
      const first = !Quests.objDone('m12', 'relay');
      return [
        ...(first ? ['Welcome to the P.B. Relay. You are not on the list. Nobody is on the list. The list is very shiny and completely empty.'] : []),
        ...cycle('tarp', [
          ['Mr. Badman is unavailable. Mr. Badman is always unavailable. Mr. Badman is busy being FABULOUS.'],
          ['Our cargo goes to the Neon District. The generators there need feeding. The Big Switch-On is very hungry.'],
          ['What is the Big Switch-On? I am a regional manager. I am not paid to know things. I am paid to SHINE.'],
          ['The temple? A quaint ruin. Mr. Badman says on the other side it still sings. Mr. Badman says a lot of things in a very deep voice.'],
        ]),
        { fn: () => Quests.obj('m12', 'relay') }];
    } },
  { id: 'sleepwalker', name: 'The Sleepwalker', look: 'sleeper', map: 'plains', world: 'gulep', x: 30.5, y: 23.2, dir: 'down',
    talk: () => cycle('sleepwalker', [
      ['Shhh. I\'m dreaming. You\'re in my dream. The chasm is full here — walk across it, then wake up on the other side.'],
      ['The temple only stands while someone dreams of it. I\'ve been dreaming of it for a very long time.'],
      ['Twin guardians keep its west wing. One sleeps, one wakes. You will need to visit both.'],
    ]) },
  // =========================================================================
  // CHAPTER 5 — THE NEON DISTRICT
  // =========================================================================
  { id: 'volt', name: 'DJ Volt', look: 'volt', map: 'karaoke', x: 10.5, y: 6.2, dir: 'down',
    talk: () => {
      if (Quests.objDone('m14', 'volt')) return cycle('volt_after', [['Still buzzing from that performance! The Underground\'s through the kiosk on the west side.'], ['My brother says the core room hums in B-flat. Everything Gulep hums in B-flat. Coincidence? I am a DJ. There are no coincidences.']]);
      const boo = [N('The crowd boos. Politely, but firmly.'), say('DJ Volt', 'Rough! Check the lyrics on the wall and try again any time.')];
      const line = (opts, next) => ({ ask: 'Sing the next line:', opts: opts.map(([label, ok]) => [label, ok ? next : boo]) });
      return [
        'Welcome to Zue Hua Karaoke! I\'m DJ Volt. You want into the Underground? My brother runs maintenance down there.',
        'I\'ll lend you his key — IF you can sing the house anthem: "^Zue Hua Piao Piao^." Lyrics are on the wall if you need them.',
        { ask: 'Take the mic?', opts: [['Take the mic', [
          N('The lights dim. The backing track starts — the very melody from your music box at home.'),
          N('You sing: ♪ "Petals drift on the evening tide..." ♪'),
          line([['Polyester shines on the other side', false], ['Lanterns glow on the riverside', true], ['Pumps hum low by the gas station side', false]], [
            line([['Zue hua piao piao, the goo comes round', false], ['Zue hua piao piao, I lost my crown', false], ['Zue hua piao piao, the snow comes down', true]], [
              line([['Softly, softly over the town', true], ['Shiny, shiny, P.B.\'s in town', false], ['Loudly, loudly, the generators drown', false]], [
                N('The last note hangs in the air. Silence... then the whole room ERUPTS.'),
                'INCREDIBLE! You sing like a music box that learned to feel! Here — the maintenance key. The kiosk on the west side of Glow Avenue.',
                { get: 'mkey' }, { fn: () => { Quests.obj('m14', 'volt'); Game.achieve('karaoke'); } }])])])]],
          ['Not yet', ['The mic will be waiting. The mic is always waiting.']]] },
      ];
    } },
  { id: 'glow', name: 'Madame Glow', look: 'glow', map: 'neon', x: 21.5, y: 20.2, dir: 'down',
    talk: () => {
      if (!Quests.has('s_fortune')) return [
        'Come, child, let Madame Glow read your— oh. Oh no. My crystal ball. It\'s GONE.',
        'It rolled down a storm drain into the Underground. I foresaw it, of course. I just didn\'t see it in time.',
        'It hides from ordinary light. Bring it back, and I\'ll read your future. For free. This once.',
        { fn: () => Quests.start('s_fortune') }];
      if (Quests.active('s_fortune') && S.qitems.crystalball) return [
        'My ball! Let me look... I see... I see a fortress, shining. A tower at its heart. And beyond it, a place with no name.',
        'At the very end, I see two worlds becoming one — unless someone stands exactly between them.',
        'That someone is wearing your jacket. Also, you will soon eat noodles. That part is very clear.',
        { fn: () => { S.qitems.crystalball = false; Quests.obj('s_fortune', 'return'); Quests.complete('s_fortune'); } }];
      if (Quests.active('s_fortune')) return ['The ball hides from ordinary light. In the Underground\'s maintenance tunnels, perhaps.'];
      return cycle('glow_after', [['The cards say "beware polyester." The cards ALWAYS say that now.'], ['I see a man named David writing a very long book. Nobody finishes it.']]);
    } },
  { id: 'lumen', name: 'Chef Lumen', look: 'lumen', map: 'neon', x: 33.5, y: 11.2, dir: 'down',
    talk: () => {
      const n = S.inv.pepper || 0;
      if (!Quests.has('s_peppers')) return [
        'My noodle bar is closed! Closed! My signature broth needs ^Gulep Peppers^, and they only grow in the Dreaming Plains.',
        'The DREAMING Plains. I can\'t go there. I don\'t even dream. Bring me three, and I\'ll make it worth your while.',
        { fn: () => Quests.start('s_peppers') }];
      if (Quests.active('s_peppers') && n >= 3) return [
        'Three perfect peppers! Spicy in two dimensions at once! Stand back — this broth is going to be TRANSCENDENT.',
        { fn: () => { S.inv.pepper -= 3; S.flags.peppersGiven = 3; Quests.obj('s_peppers', 'deliver'); } }, { get: 'heartpiece' },
        { fn: () => Quests.complete('s_peppers') }, 'On the house. Also, a bowl of noodles. Madame Glow said you\'d be eating some.'];
      if (Quests.active('s_peppers')) return ['You have ' + n + ' of 3 peppers. They grow on the purple side of the Plains — you know, the dreamy one.'];
      return cycle('lumen_after', [['Business is booming. Literally. One pepper too many.'], ['The generators going dark was the best thing that ever happened to my rice cooker.']]);
    } },
  { id: 'pixel', name: 'Pixel', look: 'pixel', map: 'neon', x: 17.5, y: 11.2, dir: 'down', wander: 1,
    talk: () => cycle('pixel', [
      ['I\'m the arcade champion. Undefeated. Also the only player. Still counts.'],
      ['See that giant dark sign? It used to say FARKUM PRODUCTIONS. Somebody scattered the letters all over the world. Like, ALL over.', 'I heard one\'s in the canal in the Industrial District. One\'s in some junkyard behind rocks. One only shows up in a magic lantern\'s light. Wild, right?'],
      ['Polyester Badman\'s guys came through and took all the generator power. Now my high score is in the DARK. Do you know how sad that is?'],
    ]) },
  { id: 'steve', name: 'Shiny Steve', look: 'steve', map: 'neon', x: 23.5, y: 4.2, dir: 'down',
    talk: () => S.flags.for_mini ? (Quests.done('s_steve') ? cycle('steve_quit', [['Unemployed and loving it. I\'m thinking of opening a laundromat. Ironic.']]) : Quests.active('s_steve') ? ['Did you give Tarp my letter yet? The relay, out on the Plains. He has to sign it. In GLITTER.'] : [
      'You... you blew up my mech. My beautiful mech. You know what? I\'m DONE. Done with static. Done with shiny. Done with Badman.',
      'Take this to Mr. Tarp at the P.B. Relay. My resignation. Three pages. Mostly about static.', { get: 'resignation' }, { fn: () => Quests.start('s_steve') }])
    : S.outfit === 'poly' && S.flags.chapter5 ? ['Whoa. Look at you. SHINY. ...Fine. The force-field will let you through. Don\'t tell him I said you looked good.']
    : cycle('steve', [
      ['Halt. This is the VIP entrance to the Polyester Fortress. You are not VIP. You are not even P.'],
      ['The force-field only opens for the truly shiny. Mr. Badman says that\'s a metaphor. I think it\'s about laundry.'],
      ...(Quests.has('m15') ? [['He INVITED you? Ugh. Fine. But the force-field only opens for the truly SHINY. Wendel\'s shop in Khummtown sells a Polyester Jacket, if you must.']] : []),
    ]) },
  { id: 'bouncer', name: 'The Bouncer', look: 'bouncer', map: 'neon', x: 35.5, y: 28.2, dir: 'down',
    talk: () => cycle('bouncer', [['Members only.'], ['Still members only.'], ['...The DJ in the Underground? Glowbot? He used to play here. Then he started playing FOR the generators. Never trust a DJ who plays for machines.']]) },
  { id: 'david_neon', name: 'David', look: 'david', map: 'neon', x: 28.5, y: 20.2, dir: 'down', cond: () => Quests.has('m14'),
    talk: () => {
      if (Quests.active('m14') && !Quests.objDone('m14', 'volt')) return ['Yves! Over here! I\'ve been undercover. In this hat. You didn\'t recognise me, did you? (You did.)', 'The Underground is sealed. But the karaoke DJ\'s brother has the maintenance key. Sing for it! I would, but my voice causes small animals to faint.'];
      return cycle('david_neon', [['This city is incredible. I\'ve written 40 pages. 39 of them are about the noodles.'], ['If we beat Badman, I\'m calling my book "Pressed: A Polyester Conspiracy." Too much? It\'s too much.'], ['Girtha sent a message: "Tell Yves the Shifter is holding up. Tell David to stop eating my snacks." I don\'t know what she means.']]);
    } },
  // =========================================================================
  // CHAPTER 7 — THE UNKNOWN
  // =========================================================================
  { id: 'stranger_unknown', name: 'Hooded Stranger', look: 'stranger', map: 'unknown', x: 14.5, y: 15.2, dir: 'right',
    talk: () => cycle('stranger_unknown', [
      [Quests.done('s_melody') ? 'You hummed my song back to me once. Now you\'ve followed it all the way here.' : 'Zue hua piao piao... you know the tune, even if you don\'t know you know it.', 'The Core lies north. Every road you walked is folded inside it — every tool you found will matter.'],
      ['Badman thinks the worlds should be pressed flat. I think they should be whatever the one who stands between them decides.'],
      ['Long ago someone else stood where you are going. She left a crest behind, for a Khumm with enough nerve to claim it.'],
    ]) },
  { id: 'david_unknown', name: 'David', look: 'david', map: 'unknown', x: 24.5, y: 15.2, dir: 'left',
    talk: () => cycle('david_unknown', [
      ['Yves! I followed you through the seam! For journalism! I immediately regret it! The floor is made of OTHER FLOORS.'],
      ['Chapter twelve of my book is called "Yves Khumm Versus the Universe." No pressure.'],
      ['If you fall into the void, I\'ll... write a very moving paragraph about it. Please don\'t fall into the void.'],
    ]) },
  { id: 'echo_girtha_unknown', name: 'Echo Girtha', look: 'girtha_echo', map: 'unknown', x: 20.5, y: 19.4, dir: 'up',
    talk: () => cycle('echo_girtha_unknown', [
      ['Here, I can almost hear her. The other me. She\'s yelling at a toaster.'],
      ['The Core\'s machine runs on polyester conduits — burn them. Its master hides in a cockpit — hook him out. And at the very end, look with the lantern. Trust me. I\'m half of a genius.'],
      ['Static on the floor? Those old boots of yours were made for exactly this.'],
    ]) },
];
function rescueSteps(key, name) {
  return [
    N(name + ' flickers... then fades away, back toward the ordinary world.'),
    { fn: () => {
      S.flags['rescued_' + key] = true;
      if (!Quests.has('s_vanished')) Quests.start('s_vanished');
      Game.vanishNPC(key + '_g');
      const n = ['benny', 'marta', 'ozzie'].filter(k => S.flags['rescued_' + k]).length;
      UI.toast('Vanished citizens found: ' + n + '/3', 'obj');
      AudioSys.jingle('secret');
    } },
  ];
}
