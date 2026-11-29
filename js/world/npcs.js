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
};
const SPEAKERS = {
  'Yves': 'yves', 'Girtha': 'girtha', 'David': 'david', 'Mayor Garnet': 'mayor', 'Wendel': 'wendel', 'Old Mabel': 'mabel', 'Pip': 'pip',
  'Postman Duggan': 'duggan', 'Dr. Quill': 'quill', 'Rosalind': 'rosalind', 'Guard Brunt': 'brunt', 'Tibbs': 'tibbs', 'Oskar': 'oskar',
  'Dirty Deckhand': 'deckhand', 'Hooded Stranger': 'stranger', 'Glenda': 'glenda', 'Farmer Lou': 'lou', 'Tess': 'tess', 'Clem': 'clem',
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
const CUTSCENES = {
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
  rift: () => S.flags.sawRift ? [N('A thin purple seam hangs in the air, humming. It won\'t open again... not without the right tool.')] : [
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
};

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
  obelisk: () => [N('A smooth black obelisk. Nobody in Khummtown remembers it being built.'),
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
  { id: 'brunt', name: 'Guard Brunt', look: 'brunt', map: 'khummtown', x: 56.5, y: 22, dir: 'down',
    talk: () => {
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
];
