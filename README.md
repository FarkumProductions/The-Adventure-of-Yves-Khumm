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

## What's in this build (Chapters 1–2 + the Gulep Dimension)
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

## Project layout
```
index.html              entry point
css/style.css           layout + touch controls
js/core/                util, bitmap font, input, audio engine
js/config/              audio-config.js (MUSIC SLOTS), tracks.js (chiptunes)
js/gfx/                 procedural pixel-art sprites and tiles
js/world/               maps.js, npcs.js (dialogue), quests.js (items/quests/achievements)
js/game/                entities (+ entities-gulep, entities-industrial), dialogue, save, ui, game
js/main.js              boot + loop + responsive layout
music/ sfx/             put your own audio files here
```

## Adding real Farkum Productions music
Edit `js/config/audio-config.js`. Every slot defaults to an original chiptune; set `file` to use a recording, e.g.
`dirty_deckhand: { file: 'music/dirty_deckhand.mp3', synth: 'deckhand', volume: 1 }`.
Slots already wired in: `dirty_deckhand` (pond docks and the hidden pub), `zue_hua_piao_piao` (music box), `polyester_badman` (the Warehouse 3 jukebox), and reserved `gas_station_incantation`. Region slots: `town`, `industrial`, `factory`, `gulep_overworld`, and others. Sound effects can be overridden in `SFX_CONFIG`.

## Expanding
- New region: write a builder in `js/world/maps.js`, register it in `MAPS`, add a warp to it, set `built: true` in `REGIONS`.
- Gulep counterpart: have the builder accept `world`, return a Gulep variant for `'gulep'`, add the id to `GULEP_MAPS`, and place `shiftpad` objects. NPCs with `world: 'gulep'` only appear on that side.
- New NPC: add an entry to `NPCS` in `js/world/npcs.js` (look + `talk()` returning dialogue steps).
- New quest: add to `QUESTS` in `js/world/quests.js`, then call `Quests.start/obj/complete` from dialogue.
- New enemy/object: add a class in `js/game/entities.js` and register it in `ENEMY_TYPES` / `OBJECT_TYPES`.

## Roadmap
The Gas Station, Gulep Plains, Neon District, The Unknown and dungeons 2–8, following the development booklet.
