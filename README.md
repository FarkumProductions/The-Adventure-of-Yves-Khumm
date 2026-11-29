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
| Use equipped item | Q | ITEM |
| Pause menu | Esc | MENU |
| Items / Map | Tab / M | MENU |

## What's in this build (Chapter 1)
- Title screen (New Game, Continue, Load Game, Settings, Credits), 3 save slots with backups, autosave + manual save.
- Yves's house, Khummtown (town square, shop, workshop, lab, residential streets, farm, pond, Whispering Woods), Murmur Cave dungeon.
- Real-time combat: sword, charged spin attack, dodge roll, Gulep Boomerang, hearts, knockback, i-frames.
- Enemies: Gulep slimes, Murmur bats, thornbugs (chargers), goo spitters (ranged), chickens.
- Miniboss **Thornbug Knight** (armoured front, flips when it charges into a wall) and boss **Glumbo, the Gulep Mound** (two phases; stun it with the boomerang or hit it after its slam).
- Dungeon puzzles: push blocks onto plates, small key + locked door, timed pressure plate, boomerang crystal switches, room shutters, Zelda-style screen rooms.
- 4 main quests, 7 side quests, quest journal, 19 NPCs including Girtha Khumm and David Netanyahu (with an escort/companion sequence).
- Heart pieces, Farkles currency, shop, cosmetic Polyester Jacket, achievements, world map + minimap with fog of war.
- A first glimpse of the Gulep Dimension.

## Project layout
```
index.html              entry point
css/style.css           layout + touch controls
js/core/                util, bitmap font, input, audio engine
js/config/              audio-config.js (MUSIC SLOTS), tracks.js (chiptunes)
js/gfx/                 procedural pixel-art sprites and tiles
js/world/               maps.js, npcs.js (dialogue), quests.js (items/quests/achievements)
js/game/                entities, dialogue, save, ui (menus/HUD), game (engine glue)
js/main.js              boot + loop + responsive layout
music/ sfx/             put your own audio files here
```

## Adding real Farkum Productions music
Edit `js/config/audio-config.js`. Every slot defaults to an original chiptune; set `file` to use a recording, e.g.
`dirty_deckhand: { file: 'music/dirty_deckhand.mp3', synth: 'deckhand', volume: 1 }`.
Slots already wired in: `dirty_deckhand` (pond docks), `zue_hua_piao_piao` (music box), and reserved `polyester_badman`, `gas_station_incantation`. Sound effects can be overridden in `SFX_CONFIG`.

## Expanding
- New region: write a builder in `js/world/maps.js`, register it in `MAPS`, add a warp to it, set `built: true` in `REGIONS`.
- New NPC: add an entry to `NPCS` in `js/world/npcs.js` (look + `talk()` returning dialogue steps).
- New quest: add to `QUESTS` in `js/world/quests.js`, then call `Quests.start/obj/complete` from dialogue.
- New enemy/object: add a class in `js/game/entities.js` and register it in `ENEMY_TYPES` / `OBJECT_TYPES`.

## Roadmap
Stage 6 (the Dimension Shifter and real world-switching), then the Industrial District, Gas Station, Gulep Plains, Neon District, The Unknown and dungeons 2–8, following the development booklet.
