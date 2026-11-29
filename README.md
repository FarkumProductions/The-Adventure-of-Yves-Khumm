# The Adventures of Yves Khumm
*An official Farkum Productions 2D top-down action-adventure RPG — HTML5 Canvas, vanilla JavaScript, Web Audio.*

## Play
Open `index.html` in any modern browser (desktop or mobile). No build step, no server, no accounts.
(Optional: `python3 -m http.server` and visit `http://localhost:8000` if you plan to load custom audio files.)

### Controls
| Action | Keyboard | Touch |
|---|---|---|
| Move | WASD / Arrows | Left joystick |
| Attack / confirm | Space | ATK |
| Spin attack | Hold & release Space | Hold & release ATK |
| Interact / talk | E | TALK |
| Run | Hold Shift | Push stick fully |
| Dodge roll | C | ROLL |
| Use equipped item / Dimension Shifter | Q | ITEM |
| Pause menu | Esc | MENU |
| Items / Map | Tab / M | MENU |

## What's in this build: the complete adventure (7 chapters, 8 dungeons, multiple endings)
- Title screen (New Game, Continue, Load Game, Settings, Credits), 3 save slots with backups, autosave + manual save.
- Yves's house, Khummtown (town square, shop, workshop, lab, residential streets, farm, pond, Whispering Woods), Murmur Cave dungeon.
- Real-time combat: sword, charged spin attack, dodge roll, Gulep Boomerang, hearts, knockback, i-frames.
- Enemies: Gulep slimes, Murmur bats, thornbugs (chargers), goo spitters (ranged), chickens.
- Miniboss **Thornbug Knight** (armoured front, flips when it charges into a wall) and boss **Glumbo, the Gulep Mound** (two phases; stun it with the boomerang or hit it after its slam).
- Dungeon puzzles: push blocks onto plates, small key + locked door, timed pressure plate, boomerang crystal switches, room shutters, Zelda-style screen rooms.
- 4 main quests, 7 side quests, quest journal, 19 NPCs including Girtha Khumm and David Netanyahu (with an escort/companion sequence).
- Heart pieces, Farkles currency, shop, cosmetic Polyester Jacket, achievements, world map + minimap with fog of war.
- **The Dimension Shifter & Gulep Khummtown** (Stage 6):
  - Main quests *A Hole in a Jar* (capture the cave's seam so Girtha can build the Shifter) and *Two Khummtowns*.
  - Cross **into** the Gulep Dimension only on glowing **Shift Pads**; return **from anywhere**, unless something solid occupies that spot in the ordinary world.
  - Same geography, different contents: dry pond bed, crystal woods, ruined houses, goo moats, sealed doors, a Gulep-only forest path, its own palette, ambience and music.
  - Two-world puzzles: reach the pond island by walking the dry bed and crossing back; reach the moated plateau by using the intact bridge and hidden pad on the ordinary side.
  - Boss **The Slick Heart**: armoured shell, two resonance crystals that must be struck within a few seconds of each other, goo volleys and slime spawns. Destroying it dissolves the slick on the East Road.
  - New enemies (Wisps that phase out and dash, Echo Slimes that split), four Gulep "echo" NPCs, and the side quest *The Vanished*: rescue three missing townsfolk.

### Chapter 2: The Industrial District
- New overworld region with its own tileset and music: factory yard, warehouse row, rail yard, canal, steam vents, conveyor belts, and a hidden courtyard pub (*The Dirty Deckhand*) behind a cracked wall.
- **The Abandoned Factory**: a 9-room dungeon with conveyors (and levers that reverse them), timed steam-vent halls, pegs, cracked walls, two small keys and a boss key (Factory Pass).
- Miniboss **Foreman Klank**: telegraphed hammer slams, then gets stuck, which is your opening. Dungeon item: the **Industrial Hammer**. It smashes cracked walls and rocks, pounds pegs, flips armoured Gearbots, moves rusted levers, and stuns Glumbo.
- Boss **Grindgut, the Gulep Furnace**: hammer its three pressure valves before they overload to open the furnace, then strike the core while dodging molten spit and telegraphed pour columns.
- New enemies: armoured Gearbots (drop cogs), Rust Rats, Turrets.
- Main quests *Parts and Labour* and a Chapter 3 hook. Side quests: *Spare Cogs* (long-range boomerang upgrade), *A Sharper Edge* (sword reforged to double damage), *Something in Warehouse 3* (a Polyester Badman jukebox), *The Incantation Posters*. Nine new NPCs.
- New Hammer secrets back home: Murmur Cave's cracked wall now leads to a secret room, and a rock-ringed cache sits in Khummtown's meadow.

### Chapter 3: The Gas Station
- Desert region with its own tileset. Its music plays the **Gas Station Incantation** Farkum slot.
- **The Incantation puzzle**: each pump plays a note. Harold's rule ("start at the pump the posters speak of, then the first, then the one that never works, then the one that sings loudest") plus clues on each pump give the order with no guessing. Playing it opens the forecourt.
- **The Sunken Gas Station**: a very dark 9-room dungeon. Its item is the **Gulep Lantern**, which lights the dark, kindles braziers, reveals hidden objects, spectral bridges and veil walls, and makes phantoms visible and vulnerable.
- Miniboss **The Night Clerk**: decoys everywhere, and only the lantern shows which clerk is real. Boss **The Siphon**: light all four braziers to drive it out of its fuel pool, dodge telegraphed tentacles, and watch it blow out flames in phase 2.
- Side quests: *Fill 'Er Up* (a car only the lantern can see), *The 4:15* (Veronica, Old Mabel's sister, carried back to Khummtown), *Tumbleweed Roundup*, *Collect 4 For a Prize!* (lantern-revealed cola caps; upgrades tonics). Seven new NPCs.

### Chapter 4: The Gulep Plains
- Two-world overworld. In the waking world a chasm splits the plains and the temple is rubble. In the dreaming (Gulep) world the chasm is hardened goo you can walk across and the temple stands whole. The P.B. Relay is fenced on one side and open on the other: walk in on the Gulep side, then shift back inside the fence.
- **The Gulep Temple**: the first dungeon you play in both worlds. Each world seals different doors of the central hall, and Shift Pads inside the dungeon let you swap mid-dungeon.
- Miniboss **The Twin Wardens**: one guardian exists in each world, and you must defeat both. Dungeon item: the **Grappling Device**. It flies you to grapple posts across pits, and snags items and small creatures.
- Boss **The Hymn Colossus**: dodge its telegraphed hand slams, then grapple the jewel on its forehead while it glows to drag it down, and strike.
- Side quests: *The Big Scoop* (David Netanyahu's notebook pages, scattered across both worlds), *The Lamb on the Island* (grapple a lamb), *Glyph Rubbings* (lantern-revealed glyphs). New NPCs include Mr. Tarp of P.B. Logistics.

### Chapter 5: The Neon District
- A night-time city lit by real light sources (street lamps, neon signs, humming Gulep generators), with its own synthwave music.
- **Zue Hua Karaoke**: sing the house anthem by picking each next lyric. The lyrics are on the wall, so it is solvable without guessing. This is the path to the Underground.
- **The Neon Underground**: subway trains are timed hazards with warning lights, and the dungeon has dark tunnels (Lantern), grapple pits, polyester curtains and fire torches. Item: the **Flame Projector**. It burns curtains and bushes, lights fire torches and roasts enemies.
- Miniboss **DJ Glowbot**: smash its speakers with the Hammer, and roll through its sound waves. Boss **The Static King**: burn away his insulating polyester cape, then strike, while dodging telegraphed lightning.
- **Polyester Badman** makes his first appearance and reveals the Big Switch-On.
- Side quests: *Farkum Productions Presents* (six neon letters hidden across every region, using every earlier tool, to relight the giant FARKUM sign), *Two-Dimensional Spice* (peppers from the Dreaming Plains), *Clouded Future* (a crystal ball only lantern light reveals).

### Chapter 6: The Polyester Fortress
- The dress code really is "SHINY": wear the Polyester Jacket from Chapter 1 and the force field parts.
- **The Polyester Fortress**: static carpets that zap you (with a visible safe path), laundry conveyors with steam vents, a speed vault on a timed plate, curtains, grapple pits. Item: the **Ancient Boots**. You run faster, static carpets can't hurt you, and the Boots dash bowls enemies over.
- Miniboss **Mecha-Steve**. Boss **Polyester Badman**: his static shield repels every blow, but hit one of his vanity mirrors and he stops to admire himself. In phase 2 the mirrors crack, lint minions appear and his Static Cling drags you in.
- Side quests: *One Thread* (Glenda's lifelong dream) and *Steve Quits* (deliver a resignation to Mr. Tarp).

### Chapter 7: The Unknown (finale)
- **The Unknown**: islands of every region you've visited, stitched together over the void. Cross them with the grapple and the Ancient Boots.
- **The Dimension's Core**: the final dungeon. Each room is a "memory" that tests a tool: Hammer and Boots, Lantern, Grapple, Boomerang, Flame and Boots.
- Miniboss **Shadow Yves**. Final boss **Polyester Badman & the Big Switch-On**, in three phases: burn the polyester conduits, grapple Badman out of his cockpit, then find the Fold itself by lantern light while static spreads across the floor.
- **Endings**: you choose what happens to the seams between the worlds. Different choices lead to different endings, and there may be more than the obvious ones. After the credits your save continues, so you can mop up secrets.

### Totals
- 7 chapters, 8 dungeons (Murmur Cave, Abandoned Factory, Sunken Gas Station, Gulep Temple, Neon Underground, Polyester Fortress, Dimension's Core, plus the Khummtown/Gulep overworld puzzles).
- Items: Farkum Blade (upgradable), Gulep Boomerang (upgradable), Dimension Shifter, Industrial Hammer, Gulep Lantern, Grappling Device, Flame Projector, Ancient Boots.
- 17 main quests, 24 side quests, 60 NPCs, nearly 40 achievements (some hidden), and over 20 heart pieces and heart containers.

## Project layout
```
index.html              entry point
css/style.css           layout + touch controls
js/core/                util, bitmap font, input, audio engine
js/config/              audio-config.js (MUSIC SLOTS), tracks.js (chiptunes)
js/gfx/                 procedural pixel-art sprites and tiles
js/world/               maps.js, npcs.js (dialogue), quests.js (items/quests/achievements)
js/game/                entities (+ -gulep, -industrial, -gasstation, -plains, -neon, -fortress, -final), dialogue, save, ui, game
js/main.js              boot + loop + responsive layout
music/ sfx/             put your own audio files here
```

## Adding real Farkum Productions music
Edit `js/config/audio-config.js`. Every slot defaults to an original chiptune; set `file` to use a recording, e.g.
`dirty_deckhand: { file: 'music/dirty_deckhand.mp3', synth: 'deckhand', volume: 1 }`.
Slots already wired in: `dirty_deckhand` (pond docks and the hidden pub), `zue_hua_piao_piao` (music box, karaoke), `polyester_badman` (the Warehouse 3 jukebox, the P.B. Relay and the Badman boss fight), and reserved `gas_station_incantation`. Region slots: `town`, `industrial`, `factory`, `sunken`, `plains`, `temple`, `neon`, `underground`, `fortress`, `core`, `final`, `gulep_overworld`, and others. Zue Hua Karaoke plays the `zue_hua_piao_piao` slot. The Gas Station region plays `gas_station_incantation`. Sound effects can be overridden in `SFX_CONFIG`.

## Expanding
- New region: write a builder in `js/world/maps.js`, register it in `MAPS`, add a warp to it, set `built: true` in `REGIONS`.
- Gulep counterpart: have the builder accept `world`, return a Gulep variant for `'gulep'`, add the id to `GULEP_MAPS`, and place `shiftpad` objects. NPCs with `world: 'gulep'` only appear on that side.
- New NPC: add an entry to `NPCS` in `js/world/npcs.js` (look + `talk()` returning dialogue steps).
- New quest: add to `QUESTS` in `js/world/quests.js`, then call `Quests.start/obj/complete` from dialogue.
- New enemy/object: add a class in `js/game/entities.js` and register it in `ENEMY_TYPES` / `OBJECT_TYPES`.

## Ideas for future updates
The booklet's optional "Forgotten Archives" dungeon, more Gulep-side counterparts for later regions, optional superbosses, and more cosmetics.
