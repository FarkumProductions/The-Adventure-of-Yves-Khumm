'use strict';
/* =========================================================================
   ITEMS, QUESTS & ACHIEVEMENTS (data + quest-state API)
   `S` is the live save state (set by Game).
   ========================================================================= */
let S = null;

const ITEMS = {
  // ---- equipment (Q-slot usable where noted) ----
  sword:     { name: 'Farkum Blade', icon: 'sword', type: 'equip', desc: 'A curtain rod Girtha sharpened "out of spite." {ATK} to swing, hold and release to spin.' },
  boomerang: { name: 'Gulep Boomerang', icon: 'boomerang', type: 'equip', usable: true, desc: 'A purple boomerang that always comes back. Stuns foes, hits distant switches, fetches items. {ITEM} to throw.' },
  hammer:    { name: 'Industrial Hammer', icon: 'hammer', type: 'equip', usable: true, desc: 'A foreman\'s hammer, heavier than it has any right to be. {ITEM} to slam. Smashes cracked walls and rocks, pounds pegs, flips armoured foes and moves rusted levers.' },
  lantern:   { name: 'Gulep Lantern', icon: 'lantern', type: 'equip', usable: true, desc: 'Burns with cold teal fire. {ITEM} to switch it on or off. Lights the dark, kindles braziers, reveals hidden things, spectral bridges and false walls, and shows phantoms for what they are.' },
  grapple:   { name: 'Grappling Device', icon: 'grapple', type: 'equip', usable: true, desc: 'A spring-loaded hook on a very long chain. {ITEM} to fire it straight ahead. Latch onto grapple posts to fly across gaps, and snag far-off items or small creatures.' },
  flame:     { name: 'Flame Projector', icon: 'flame', type: 'equip', usable: true, desc: 'A pocket flamethrower made from a leaf blower and bad decisions. {ITEM} to breathe fire. Burns polyester curtains and bushes, lights fire torches, and roasts enemies.' },
  boots:     { name: 'Ancient Boots', icon: 'boots', type: 'equip', usable: true, desc: 'Boots older than Khummtown, soled with something that refuses to conduct. You move faster wherever you go, static carpets can\'t hurt you, and {ITEM} dashes forward, bowling over foes.' },
  shifter:   { name: 'Dimension Shifter', icon: 'shifter', type: 'equip', usable: true, desc: 'Girtha\'s masterpiece. Stand on a Shift Pad and press {ITEM} to cross into the Gulep Dimension. Press {ITEM} anywhere over there to come back — unless something solid is in the way on our side.' },
  // ---- consumables ----
  tonic:     { name: 'Gulep Tonic', icon: 'tonic', type: 'consumable', usable: true, heal: 4, desc: 'Fizzy, purple, faintly humming. Restores 2 hearts. Equip it and press {ITEM} to drink.' },
  stew:      { name: 'Hearty Stew', icon: 'stew', type: 'consumable', usable: true, heal: 99, desc: 'Wendel\'s stew. Restores all hearts. Contains "meat."' },
  // ---- collectibles ----
  goo:       { name: 'Gulep Goo', icon: 'goo', type: 'collectible', desc: 'A sample of warm purple goo. Dr. Quill wants these.' },
  fragment:  { name: 'Gulep Fragment', icon: 'fragment', type: 'collectible', desc: 'A crystal shard that vibrates when you look away from it.' },
  heartpiece:{ name: 'Piece of Heart', icon: 'heartpiece', type: 'collectible', desc: 'Collect 4 to gain a heart container.' },
  heart_container: { name: 'Heart Container', icon: 'heart_container', type: 'collectible', desc: 'Your maximum health increases by one heart.' },
  key:       { name: 'Small Key', icon: 'key', type: 'key', desc: 'Opens one locked door in this place.' },
  // ---- quest items ----
  ball:      { name: 'Pip\'s Ball', icon: 'ball', type: 'quest', desc: 'Red, bouncy, slightly chewed.' },
  letter:    { name: 'Sealed Letter', icon: 'letter', type: 'quest', desc: 'For Old Mabel. It smells of lavender and secrets.' },
  shanty:    { name: 'Shanty Page', icon: 'shanty', type: 'quest', desc: 'The lost final verse of the Dirty Deckhand\'s shanty. It is extremely rude.' },
  jacket:    { name: 'Polyester Jacket', icon: 'jacket', type: 'cosmetic', desc: 'Synthetic. Shiny. Inspired by the legend of Polyester Badman. Toggle it in the Items menu.' },
  cog:       { name: 'Cog', icon: 'cog', type: 'collectible', desc: 'A brass cog from a Gearbot. Mechanics love these.' },
  bosskey:   { name: 'Factory Pass', icon: 'pass', type: 'key', desc: 'A foreman\'s pass. Opens the sealed door to the Furnace Room.' },
  parts:     { name: 'Industrial Parts', icon: 'parts', type: 'quest', desc: 'A crate of pristine machine parts. The lid says "PROPERTY OF P.B. — DO NOT BURN."' },
  cap:       { name: 'Gulep Cola Cap', icon: 'cap', type: 'collectible', desc: 'A bottle cap that glows faintly in lantern light. "COLLECT 4 FOR A PRIZE!"' },
  ring:      { name: 'Veronica\'s Ring', icon: 'ring', type: 'quest', desc: 'A small silver ring engraved "V & M — always." Veronica asked you to take it to her sister.' },
  nightpass: { name: 'Night Pass', icon: 'nightpass', type: 'key', desc: 'The Night Clerk\'s laminated pass. Opens the tank room under the station.' },
  page:      { name: 'Notebook Page', icon: 'page', type: 'collectible', desc: 'A soggy page from David\'s investigation notebook. Mostly exclamation marks.' },
  lamb:      { name: 'Gulep Lamb', icon: 'lamb', type: 'quest', desc: 'A fluffy, faintly purple lamb. It bleats in two different keys at once.' },
  mkey:      { name: 'Maintenance Key', icon: 'key', type: 'quest', desc: 'DJ Volt\'s brother\'s key to the Neon Underground. Smells of ozone and noodles.' },
  pepper:    { name: 'Gulep Pepper', icon: 'pepper', type: 'collectible', desc: 'A violet pepper that only grows in the Dreaming Plains. It is spicy in two dimensions.' },
  crystalball: { name: 'Crystal Ball', icon: 'crystalball', type: 'quest', desc: 'Madame Glow\'s crystal ball. Something is swirling inside. It might be the future. It might be soup.' },
  thread:    { name: 'Polyester Thread', icon: 'thread', type: 'quest', desc: 'A single shimmering thread from the Polyester Fortress. Glenda would lose her mind.' },
  resignation: { name: 'Resignation Letter', icon: 'letter', type: 'quest', desc: 'Shiny Steve\'s resignation, addressed to Mr. Tarp. It is three pages long and mostly complaints about static.' },
  crest:     { name: 'Khumm Crest', icon: 'crest', type: 'key', desc: 'A crest bearing a spiral split in two halves. It belonged to the first Khumm. It opens the Crease.' },
  jar:       { name: 'Seam Jar', icon: 'jar', type: 'quest', desc: 'An empty jar with a very complicated lid. Girtha says it can hold "a bit of a hole."' },
  seam:      { name: 'Bottled Seam', icon: 'seam', type: 'quest', desc: 'A jar humming with a captured piece of the tear between worlds. Do not shake.' },
  book:      { name: 'Black Book', icon: 'book', type: 'quest', desc: 'It belongs to whoever owns it.' },
};
'FARKUM'.split('').forEach(l => { ITEMS['neon' + l] = { name: 'Neon Letter "' + l + '"', icon: 'neon', type: 'collectible', desc: 'A glowing neon letter from the FARKUM PRODUCTIONS sign. It hums happily when held.' }; });
const EQUIP_ORDER = ['sword', 'boomerang', 'hammer', 'lantern', 'grapple', 'flame', 'boots', 'shifter'];

const QUESTS = {
  // ---------------- MAIN ----------------
  m1: { type: 'main', name: 'A Strange Morning', giver: 'Girtha Khumm',
    desc: 'Girtha woke you with bad news: people are vanishing and Gulep goo is turning up all over Khummtown.',
    objectives: [{ id: 'mayor', text: 'Speak to Mayor Garnet in the Town Square' }],
    rewardText: '20 Farkles', reward: () => Game.give('farkles', 20) },
  m2: { type: 'main', name: 'The Murmuring Cave', giver: 'Mayor Garnet',
    desc: 'David Netanyahu marched into Murmur Cave to "investigate personally" and never came back.',
    objectives: [
      { id: 'cave', text: 'Find Murmur Cave beyond the Whispering Woods (north-west)' },
      { id: 'deeper', text: 'Solve the cave\'s puzzles and find a way deeper' },
      { id: 'treasure', text: 'Claim the treasure guarded in the west chamber' },
      { id: 'rescue', text: 'Rescue David from whatever is down there' }],
    rewardText: 'Heart Container', reward: () => {} },
  m3: { type: 'main', name: 'Safe and Sound?', giver: 'David Netanyahu',
    desc: 'David is free, damp and deeply shaken. Get him back to Girtha\'s workshop in town.',
    objectives: [{ id: 'escort', text: 'Escort David to Girtha\'s Workshop' }],
    rewardText: '50 Farkles', reward: () => Game.give('farkles', 50) },
  m4: { type: 'main', name: 'The Road East', giver: 'Girtha Khumm',
    desc: 'The tear in the cave proves another world is bleeding into ours. The trail leads east, toward the Industrial District.',
    objectives: [
      { id: 'guard', text: 'Ask Guard Brunt about the East Road' },
      { id: 'east', text: 'Find a way past the Gulep slick' }],
    rewardText: 'The road east', reward: () => {} },
  m5: { type: 'main', name: 'A Hole in a Jar', giver: 'Girtha Khumm',
    desc: 'Girtha can build a Dimension Shifter, but its core needs a living piece of the tear between worlds. The seam left in Murmur Cave should do.',
    objectives: [{ id: 'capture', text: 'Capture the seam in Murmur Cave\'s deepest chamber' }, { id: 'return', text: 'Bring the Bottled Seam to Girtha' }],
    rewardText: 'Dimension Shifter', reward: () => {} },
  m6: { type: 'main', name: 'Two Khummtowns', giver: 'Girtha Khumm',
    desc: 'The slick on the East Road is fed from the other side. Cross into the Gulep Dimension and stop whatever is feeding it.',
    objectives: [
      { id: 'cross', text: 'Stand on a Shift Pad and use the Shifter' },
      { id: 'heart', text: 'Find what feeds the East Road slick' },
      { id: 'destroy', text: 'Destroy the Slick Heart' },
      { id: 'report', text: 'Tell Guard Brunt the road is clear' }],
    rewardText: '60 Farkles', reward: () => Game.give('farkles', 60) },
  m7: { type: 'main', name: 'The Industrial District', giver: 'Guard Brunt',
    desc: 'The East Road is open at last. Beyond the gate lie factories, warehouses and whatever is humming underneath them.',
    objectives: [{ id: 'go', text: 'Travel east through the gate' }],
    rewardText: '—', reward: () => {} },
  m8: { type: 'main', name: 'Parts and Labour', giver: 'Girtha Khumm',
    desc: 'Girtha needs industrial parts to keep the Shifter alive. The only good ones left are sealed inside the Abandoned Factory, shut since the goo came.',
    objectives: [
      { id: 'gus', text: 'Ask the watchman at the factory gate about a way in' },
      { id: 'tunnel', text: 'Get into the Abandoned Factory' },
      { id: 'hammer', text: 'Find the factory\'s hidden treasure' },
      { id: 'core', text: 'Shut down whatever is in the Furnace Room' },
      { id: 'parts', text: 'Bring the Industrial Parts to Girtha in Khummtown' }],
    rewardText: '100 Farkles', reward: () => Game.give('farkles', 100) },
  m9: { type: 'main', name: 'Next Stop: The Gas Station', giver: 'Girtha Khumm',
    desc: 'Polyester. Stamped "P.B." And a humming that matches the Gas Station Incantation. The trail leads to a lonely gas station past the district.',
    objectives: [{ id: 'go', text: 'Head east past the Industrial District to the Gas Station' }],
    rewardText: '—', reward: () => {} },
  m10: { type: 'main', name: 'The Gas Station Incantation', giver: 'Girtha Khumm',
    desc: 'A lonely gas station hums at midnight. Its pumps hide a song, and its basement hides something that drinks.',
    objectives: [
      { id: 'ask', text: 'Learn how the Incantation goes' },
      { id: 'perform', text: 'Perform the Incantation at the pumps' },
      { id: 'lantern', text: 'Find a light in the dark below' },
      { id: 'siphon', text: 'Stop whatever lurks beneath the station' }],
    rewardText: '120 Farkles', reward: () => Game.give('farkles', 120) },
  m11: { type: 'main', name: 'Into the Gulep Plains', giver: 'Harold',
    desc: 'The tankers marked P.B. LOGISTICS were hauling Gulep out of the station — north, toward the Gulep Plains.',
    objectives: [{ id: 'go', text: 'Follow the tanker tracks north from the Gas Station' }],
    rewardText: '—', reward: () => {} },
  m12: { type: 'main', name: 'Both Sides of the Temple', giver: 'David Netanyahu',
    desc: 'The tankers led to a relay on the Gulep Plains. Beyond a chasm lies the ruin of a temple that, on the other side, still stands.',
    objectives: [
      { id: 'relay', text: 'Investigate the P.B. Relay' },
      { id: 'temple', text: 'Find a way into the Gulep Temple' },
      { id: 'grapple', text: 'Claim the temple\'s treasure' },
      { id: 'colossus', text: 'Silence the temple\'s guardian' }],
    rewardText: '150 Farkles', reward: () => Game.give('farkles', 150) },
  m13: { type: 'main', name: 'Lights of the Neon District', giver: 'David Netanyahu',
    desc: 'Every drop of stolen Gulep is feeding the generators of the Neon District, for something Polyester Badman calls "The Big Switch-On."',
    objectives: [{ id: 'go', text: 'Head north from the Plains to the Neon District' }],
    rewardText: '—', reward: () => {} },
  m14: { type: 'main', name: 'The Big Switch-On', giver: 'David Netanyahu',
    desc: 'Every generator in the Neon District is drinking stolen Gulep. Somewhere under the streets, the power all flows to one core.',
    objectives: [
      { id: 'volt', text: 'Find a way into the Neon Underground' },
      { id: 'underground', text: 'Enter the Neon Underground' },
      { id: 'flame', text: 'Claim the Underground\'s treasure' },
      { id: 'core', text: 'Shut down the Generator Core' }],
    rewardText: '175 Farkles', reward: () => Game.give('farkles', 175) },
  m15: { type: 'main', name: 'Dress Code: Shiny', giver: 'Polyester Badman',
    desc: 'Polyester Badman has invited you to his Fortress. He plans to fold both worlds together in "The Big Switch-On."',
    objectives: [
      { id: 'dress', text: 'Get past the Fortress force-field (dress code: shiny)' },
      { id: 'boots', text: 'Claim the Fortress\'s treasure' },
      { id: 'badman', text: 'Confront Polyester Badman in his penthouse' }],
    rewardText: '200 Farkles', reward: () => Game.give('farkles', 200) },
  m16: { type: 'main', name: 'Into the Unknown', giver: 'Girtha Khumm',
    desc: 'Badman fled through a seam into The Unknown, where both worlds meet. The Big Switch-On is already running inside the Dimension\'s Core.',
    objectives: [{ id: 'go', text: 'Step through the seam Badman left in his penthouse' }],
    rewardText: '—', reward: () => {} },
  m17: { type: 'main', name: 'The Big Switch-Off', giver: 'The Hooded Stranger',
    desc: 'Every seam between the worlds meets in the Dimension\'s Core. So does the Big Switch-On, and so does Polyester Badman.',
    objectives: [
      { id: 'core', text: 'Enter the Dimension\'s Core' },
      { id: 'crest', text: 'Claim the Khumm Crest' },
      { id: 'fold', text: 'Stop the Big Switch-On' }],
    rewardText: 'The end of the story', reward: () => {} },
  // ---------------- SIDE ----------------
  s_ball: { type: 'side', name: 'Pip\'s Lost Ball', giver: 'Pip',
    desc: 'Pip kicked his ball into the Whispering Woods and is too scared of "the purple jellies" to fetch it.',
    objectives: [{ id: 'find', text: 'Find Pip\'s ball in the Whispering Woods' }, { id: 'return', text: 'Return the ball to Pip' }],
    rewardText: '20 Farkles', reward: () => Game.give('farkles', 20) },
  s_goo: { type: 'side', name: 'Goo for Science', giver: 'Dr. Fennimore Quill',
    desc: 'Dr. Quill needs samples of Gulep Goo. Gulep slimes sometimes leave goo behind when defeated.',
    objectives: [{ id: 'collect', text: 'Collect Gulep Goo', need: 3, count: () => S.inv.goo || 0 }, { id: 'deliver', text: 'Bring the samples to Dr. Quill\'s Lab' }],
    rewardText: 'Piece of Heart', reward: () => {} },
  s_letter: { type: 'side', name: 'Special Delivery', giver: 'Postman Duggan',
    desc: 'Duggan\'s back "went Gulep" and he can\'t finish his route. One letter remains: for Old Mabel.',
    objectives: [{ id: 'deliver', text: 'Deliver the sealed letter to Old Mabel' }],
    rewardText: '15 Farkles', reward: () => Game.give('farkles', 15) },
  s_frag: { type: 'side', name: 'Fragments of Something', giver: 'Collector Tibbs',
    desc: 'Tibbs has heard of strange crystal shards around town and will pay for three of them. They might be hidden in bushes... or worse.',
    objectives: [{ id: 'collect', text: 'Find Gulep Fragments', need: 3, count: () => (S.inv.fragment || 0) + (S.flags.fragsGiven || 0) }, { id: 'deliver', text: 'Bring the fragments to Tibbs' }],
    rewardText: 'Piece of Heart + 30 Farkles', reward: () => Game.give('farkles', 30) },
  s_shanty: { type: 'side', name: 'The Missing Verse', giver: 'The Dirty Deckhand',
    desc: 'The Dirty Deckhand lost the final verse of his shanty "somewhere damp and echoey." Probably Murmur Cave.',
    objectives: [{ id: 'find', text: 'Find the Shanty Page' }, { id: 'return', text: 'Return it to the Dirty Deckhand' }],
    rewardText: '40 Farkles + Achievement', reward: () => { Game.give('farkles', 40); Game.achieve('deckhand'); } },
  s_melody: { type: 'side', name: 'A Song Half-Remembered', giver: 'Hooded Stranger',
    desc: 'The hooded stranger hums a melody they cannot finish. They say it is called "Zue Hua Piao Piao."',
    objectives: [{ id: 'hear', text: 'Find somewhere that plays the full melody' }, { id: 'tell', text: 'Hum it back to the Hooded Stranger' }],
    rewardText: '50 Farkles', reward: () => Game.give('farkles', 50) },
  s_vanished: { type: 'side', name: 'The Vanished', giver: 'Mayor Garnet',
    desc: 'Three Khummtown citizens disappeared on Tuesday. Their echoes are wandering the Gulep Dimension, unable to find their way back.',
    objectives: [{ id: 'find', text: 'Find the missing citizens in Gulep Khummtown', need: 3, count: () => ['benny', 'marta', 'ozzie'].filter(k => S.flags['rescued_' + k]).length }, { id: 'report', text: 'Tell Mayor Garnet' }],
    rewardText: '80 Farkles + Achievement', reward: () => { Game.give('farkles', 80); Game.achieve('vanished'); } },
  s_cogs: { type: 'side', name: 'Spare Cogs', giver: 'Rivet',
    desc: 'Rivet can tune your boomerang for extra range, but she needs cogs. Gearbots are full of them.',
    objectives: [{ id: 'collect', text: 'Collect cogs from Gearbots', need: 5, count: () => (S.inv.cog || 0) + (S.flags.cogsGiven || 0) }, { id: 'deliver', text: 'Bring the cogs to Rivet' }],
    rewardText: 'Long-Range Boomerang', reward: () => {} },
  s_blade: { type: 'side', name: 'A Sharper Edge', giver: 'Anvil Annie',
    desc: 'Anvil Annie can reforge the Farkum Blade into something that hits twice as hard — for 100 Farkles and 3 cogs.',
    objectives: [{ id: 'pay', text: 'Bring Annie 100 Farkles and 3 cogs' }],
    rewardText: 'Farkum Blade II', reward: () => {} },
  s_noise: { type: 'side', name: 'Something in Warehouse 3', giver: 'Dot',
    desc: 'Dot hears a horrible noise from Warehouse 3 every night. Synthetic. Shiny. Rhythmic.',
    objectives: [{ id: 'source', text: 'Find the source of the noise in Warehouse 3' }, { id: 'tell', text: 'Tell Dot what you found' }],
    rewardText: '35 Farkles', reward: () => Game.give('farkles', 35) },
  s_posters: { type: 'side', name: 'The Incantation Posters', giver: 'Spray',
    desc: 'Spray has seen strange posters around the district advertising the "Gas Station Incantation." Find and read all three.',
    objectives: [{ id: 'read', text: 'Read the Incantation posters', need: 3, count: () => ['p1', 'p2', 'p3'].filter(k => S.flags['poster_' + k]).length }, { id: 'tell', text: 'Tell Spray what they said' }],
    rewardText: '40 Farkles', reward: () => Game.give('farkles', 40) },
  s_carl: { type: 'side', name: 'Fill \'Er Up', giver: 'Customer Carl',
    desc: 'Carl has been waiting at the pumps for hours. He insists his car is right there. Nobody else can see it.',
    objectives: [{ id: 'see', text: 'Find a way to see Carl\'s car' }, { id: 'tell', text: 'Tell Carl where his car is' }],
    rewardText: '50 Farkles', reward: () => Game.give('farkles', 50) },
  s_veronica: { type: 'side', name: 'The 4:15', giver: 'Veronica',
    desc: 'Veronica has waited at the bus stop since 1974. She asks you to carry her ring to her sister in Khummtown: Old Mabel.',
    objectives: [{ id: 'deliver', text: 'Bring Veronica\'s ring to Old Mabel in Khummtown' }],
    rewardText: 'Piece of Heart + Achievement', reward: () => Game.achieve('veronica') },
  s_dusty: { type: 'side', name: 'Tumbleweed Roundup', giver: 'Dusty',
    desc: 'Dusty swears the tumbleweeds are "plottin\'." He wants them cut down. All of them. Well — eight.',
    objectives: [{ id: 'cut', text: 'Cut tumbleweeds at the Gas Station', need: 8, count: () => S.flags.tumbleweeds || 0 }, { id: 'tell', text: 'Tell Dusty' }],
    rewardText: '45 Farkles', reward: () => Game.give('farkles', 45) },
  s_cola: { type: 'side', name: 'Collect 4 For a Prize!', giver: 'Harold',
    desc: 'Gulep Cola caps are hidden around the station. They only glow in lantern light. Four of them wins "a prize."',
    objectives: [{ id: 'collect', text: 'Find Gulep Cola caps', need: 4, count: () => (S.inv.cap || 0) + (S.flags.capsGiven || 0) }, { id: 'claim', text: 'Claim the prize from Harold' }],
    rewardText: 'Mystery Prize', reward: () => Game.achieve('cola') },
  s_david: { type: 'side', name: 'The Big Scoop', giver: 'David Netanyahu',
    desc: 'David\'s notebook got soaked and blown across both worlds. Three pages are missing, and they contain "the most important journalism of the century."',
    objectives: [{ id: 'find', text: 'Find David\'s notebook pages', need: 3, count: () => (S.inv.page || 0) + (S.flags.pagesGiven || 0) }, { id: 'return', text: 'Return the pages to David' }],
    rewardText: 'Piece of Heart + Achievement', reward: () => Game.achieve('scoop') },
  s_lamb: { type: 'side', name: 'The Lamb on the Island', giver: 'Shepherd Ula',
    desc: 'One of Ula\'s Gulep lambs is stranded on the island in the pond. Lambs don\'t swim. Neither does Yves.',
    objectives: [{ id: 'fetch', text: 'Get the lamb off the island' }, { id: 'return', text: 'Bring the lamb to Ula' }],
    rewardText: '60 Farkles + Achievement', reward: () => { Game.give('farkles', 60); Game.achieve('shepherd'); } },
  s_glyphs: { type: 'side', name: 'Glyph Rubbings', giver: 'Professor Moss',
    desc: 'Professor Moss believes the plains hide glowing glyphs that "only reveal themselves to the right kind of light."',
    objectives: [{ id: 'read', text: 'Find and read the hidden glyphs', need: 3, count: () => ['g1', 'g2', 'g3'].filter(g => S.flags['glyph_' + g]).length }, { id: 'tell', text: 'Report to Professor Moss' }],
    rewardText: '90 Farkles', reward: () => Game.give('farkles', 90) },
  s_farkum: { type: 'side', name: 'Farkum Productions Presents', giver: 'Pixel',
    desc: 'The giant FARKUM PRODUCTIONS sign in the Neon District is dark. Its six neon letters were scattered across every region you have visited.',
    objectives: [{ id: 'find', text: 'Find the six FARKUM neon letters', need: 6, count: () => 'FARKUM'.split('').filter(l => S.flags['farkum_' + l]).length }, { id: 'light', text: 'Relight the FARKUM sign' }],
    rewardText: 'Piece of Heart + Achievement', reward: () => Game.achieve('farkum') },
  s_peppers: { type: 'side', name: 'Two-Dimensional Spice', giver: 'Chef Lumen',
    desc: 'Chef Lumen\'s legendary noodles need Gulep Peppers, which only grow in the Dreaming Plains.',
    objectives: [{ id: 'collect', text: 'Pick Gulep Peppers in the Dreaming Plains', need: 3, count: () => (S.inv.pepper || 0) + (S.flags.peppersGiven || 0) }, { id: 'deliver', text: 'Bring the peppers to Chef Lumen' }],
    rewardText: 'Piece of Heart', reward: () => {} },
  s_fortune: { type: 'side', name: 'Clouded Future', giver: 'Madame Glow',
    desc: 'Madame Glow\'s crystal ball vanished into the Underground. She can\'t see the future without it, which she finds deeply ironic.',
    objectives: [{ id: 'find', text: 'Find the crystal ball in the Underground' }, { id: 'return', text: 'Return it to Madame Glow' }],
    rewardText: '70 Farkles + a fortune', reward: () => Game.give('farkles', 70) },
  s_thread: { type: 'side', name: 'One Thread', giver: 'Glenda',
    desc: 'Glenda once asked for a single thread from the Polyester Fortress. Now you\'ve actually been there.',
    objectives: [{ id: 'find', text: 'Find a polyester thread in the Fortress' }, { id: 'give', text: 'Give it to Glenda in Khummtown' }],
    rewardText: 'Piece of Heart', reward: () => {} },
  s_steve: { type: 'side', name: 'Steve Quits', giver: 'Shiny Steve',
    desc: 'After his mech exploded, Shiny Steve has decided to quit. He needs his resignation delivered to Mr. Tarp at the P.B. Relay.',
    objectives: [{ id: 'deliver', text: 'Deliver Steve\'s resignation to Mr. Tarp (P.B. Relay)' }],
    rewardText: '80 Farkles', reward: () => Game.give('farkles', 80) },
  s_badman: { type: 'side', name: 'Polyester Sightings', giver: 'Glenda',
    desc: 'Glenda is Khummtown\'s biggest Polyester Badman fan. She wants to see someone dress the part.',
    objectives: [{ id: 'jacket', text: 'Get a Polyester Jacket (Wendel\'s shop)' }, { id: 'show', text: 'Wear it and show Glenda' }],
    rewardText: '25 Farkles + Achievement', reward: () => { Game.give('farkles', 25); Game.achieve('polyester'); } },
};

const ACHIEVEMENTS = {
  first_goo:  { name: 'Gulep Curious', desc: 'Collect your first Gulep Goo.' },
  miniboss1:  { name: 'Shell Shocked', desc: 'Defeat the Thornbug Knight.' },
  boss1:      { name: 'Mound Breaker', desc: 'Defeat Glumbo, the Gulep Mound.' },
  deckhand:   { name: 'Dirty Deckhand', desc: 'Restore the Dirty Deckhand\'s missing verse.' },
  polyester:  { name: 'Synthetic Style', desc: 'Show off a Polyester Jacket.' },
  tv:         { name: 'Rewatchable', desc: 'Watch the Farkum Productions video five times.', hidden: true },
  bushes:     { name: 'Hedge Fund', desc: 'Cut 50 bushes.', hidden: true },
  hearts:     { name: 'Wholehearted', desc: 'Complete a heart from four pieces.' },
  shifter:    { name: 'Two Places at Once', desc: 'Cross into the Gulep Dimension.' },
  slick:      { name: 'Heartbreaker', desc: 'Destroy the Slick Heart.' },
  vanished:   { name: 'Nobody Left Behind', desc: 'Bring home all three vanished citizens.' },
  hammer:     { name: 'Heavy Hitter', desc: 'Obtain the Industrial Hammer.' },
  miniboss2:  { name: 'Overtime', desc: 'Defeat Foreman Klank.' },
  factory:    { name: 'Shut Down', desc: 'Defeat Grindgut, the Gulep Furnace.' },
  sharp:      { name: 'Sharpened', desc: 'Have the Farkum Blade reforged.' },
  last_orders:{ name: 'Last Orders', desc: 'Find the hidden pub.', hidden: true },
  lantern:    { name: 'Lights On', desc: 'Obtain the Gulep Lantern.' },
  miniboss3:  { name: 'Clocked Out', desc: 'Defeat the Night Clerk.' },
  siphon:     { name: 'Drained', desc: 'Defeat The Siphon.' },
  cola:       { name: 'Cap Collector', desc: 'Claim the Gulep Cola prize.' },
  veronica:   { name: 'The Long Wait', desc: 'Reunite two sisters, after a fashion.' },
  grapple:    { name: 'Hooked', desc: 'Obtain the Grappling Device.' },
  wardens:    { name: 'Two Sides', desc: 'Defeat both Twin Wardens.' },
  colossus:   { name: 'Hymn Breaker', desc: 'Defeat the Hymn Colossus.' },
  scoop:      { name: 'The Big Scoop', desc: 'Return all of David\'s notebook pages.' },
  shepherd:   { name: 'Good Shepherd', desc: 'Rescue the lamb on the island.' },
  flame:      { name: 'Fired Up', desc: 'Obtain the Flame Projector.' },
  karaoke:    { name: 'Zue Hua Superstar', desc: 'Sing the house anthem at Zue Hua Karaoke.' },
  dj:         { name: 'Drop the Bass', desc: 'Defeat DJ Glowbot.' },
  staticking: { name: 'Grounded', desc: 'Defeat the Static King.' },
  farkum:     { name: 'Farkum Productions Presents', desc: 'Relight the FARKUM PRODUCTIONS sign.' },
  boots:      { name: 'Fleet Feet', desc: 'Obtain the Ancient Boots.' },
  mecha:      { name: 'Steve Down', desc: 'Defeat Mecha-Steve.' },
  badman:     { name: 'Unwrinkled', desc: 'Defeat Polyester Badman in his penthouse.' },
  finale:     { name: 'The Big Switch-Off', desc: 'Defeat Polyester Badman and the Big Switch-On.' },
  end_seal:   { name: 'The Ordinary World', desc: 'Seal the seams between the worlds.', hidden: true },
  end_open:   { name: 'Two Worlds, One Town', desc: 'Leave the door between the worlds open.', hidden: true },
  end_unique: { name: 'Ownness', desc: 'Walk away from it all.', secret: true },
  unique:     { name: 'The Unique One', desc: 'All things are nothing to me.', secret: true }, // never listed until earned
};

const Quests = {
  get: id => S.quests[id],
  has: id => !!S.quests[id],
  active: id => !!S.quests[id] && S.quests[id].status === 'active',
  done: id => !!S.quests[id] && S.quests[id].status === 'done',
  start(id) {
    if (S.quests[id]) return;
    S.quests[id] = { status: 'active', obj: {}, t: Date.now() };
    UI.toast((QUESTS[id].type === 'main' ? 'Main Quest: ' : 'Side Quest: ') + QUESTS[id].name, 'quest');
    AudioSys.sfx('menuSelect');
    Game.autosave();
  },
  obj(id, o) {
    const q = S.quests[id];
    if (!q || q.status !== 'active' || q.obj[o]) return;
    q.obj[o] = true;
    UI.toast('Objective complete!', 'obj');
    Game.autosave();
  },
  objDone: (id, o) => !!(S.quests[id] && S.quests[id].obj[o]),
  complete(id) {
    const q = S.quests[id];
    if (!q || q.status === 'done') return;
    QUESTS[id].objectives.forEach(o => { q.obj[o.id] = true; });
    q.status = 'done';
    QUESTS[id].reward();
    UI.toast('Quest Complete: ' + QUESTS[id].name, 'done');
    AudioSys.jingle('puzzle');
    Game.autosave();
  },
  // first unfinished objective (for HUD / journal)
  current(id) {
    const q = S.quests[id], d = QUESTS[id];
    if (!q) return null;
    for (const o of d.objectives) {
      if (q.obj[o.id]) continue;
      if (o.need) {
        const c = Math.min(o.count(), o.need);
        if (c >= o.need && q.status === 'active') { q.obj[o.id] = true; continue; }
        return o.text + ' (' + c + '/' + o.need + ')';
      }
      return o.text;
    }
    return q.status === 'done' ? 'Completed' : '';
  },
  list(type) { return Object.keys(QUESTS).filter(id => S.quests[id] && QUESTS[id].type === type); },
  trackedMain() {
    const ids = Object.keys(QUESTS).filter(id => QUESTS[id].type === 'main' && this.active(id));
    return ids[ids.length - 1] || null;
  },
};
