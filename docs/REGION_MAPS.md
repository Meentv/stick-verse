# FIVE REGIONAL MAP SPECIFICATIONS

**Status:** IN DEVELOPMENT — proposed regional layouts; one current 3D Havenwood slice, later regions not implemented  
**Date:** 2026-12-18

> **Runtime scope and deleted-implementation notice:** Default `/` is Babylon/Havok 3D only. It implements one procedural Havenwood slice with Eira/Orren/Kael/Mira scoped interactions, one Briarling, a waystone/root gate, and schema-4 saves. The six-location Phaser route, old map data/assets/tests, Roots/Thornwarden, and chapter conclusion described below are **deleted 2D history**, not current functionality. Later regions remain unimplemented. See `CURRENT_STATUS.md` and `2D_REMOVAL.md`.

## 1. Common rules

- All geography, routes, gates, secrets and fast-travel points below are **proposals** unless directly named in the supplied brief.
- Every region needs a distinct social identity, traversal rule, hazard language, architecture, wildlife, history and optional content—not a palette swap.
- Regional illustrations and functional player maps are separate from native 3D playable scene/collision data; earlier Tiled-specific wording below is historical.
- Unknown secrets are not marked. Discovered ability gates may remain as points of interest with clear requirements.
- For proposed locations, playable dimensions, object coordinates and spawn IDs remain unset until native 3D greyboxes and runtime loading are tested. Current Havenwood construction is under `src/game3d/world/`; former `src/game/data/maps.ts` coordinates were deleted with the 2D runtime.
- Boss markers appear only when story disclosure and an actual encounter permit them.

### Common map deliverable checklist

For each region produce: illustrated overview; functional discovery map; main and optional route diagram; settlement/location index; dungeon and boss references; hazard/gate legend; fast-travel proposal; hidden-location rules; quest-location data; and tested playable scene data.

---

## 2. VERDANT REACH

**Purpose:** Inviting starting region whose beauty contains evidence of disruption.  
**Proposed identity:** Watershed forests, old stone mechanisms, root-bound ruins, village gardens and moonlit water.  
**Proposed traversal identity:** Basic platforming → Veyra Dash and resonance interactions → optional aerial/secret routes after later unlocks.

### Location and route plan

| Location | Proposed role | Route/connections | Content requirements |
|---|---|---|---|
| Havenwood Village | Social/tutorial hub | Central west; paths to Whispering Forest and Moonwell Lake | Eira, Kael, Mira, Orren and functional named villagers; shops/services only when implemented |
| Whispering Forest | Main exploration woodland | Havenwood → Old Watchtower / Forgotten Roots / First Resonance Shrine | Readable platform routes, woodland enemies, silent-zone storytelling, hidden paths |
| Old Watchtower | Optional investigation and vista | Forest ridge; overlooks regional connection proposal | Kael mechanism quest, lost notes lead, climbable structure, lore and vista reward |
| Moonwell Lake | Water/traversal and optional exploration | Havenwood/forest loop; cave approach proposal | Animated water, shoreline platforming, hidden shrine clue, optional creature/encounter |
| Forgotten Roots | First major dungeon and boss approach | Deep forest below ruins | Root/stone architecture, environmental puzzles, enemies, checkpoints, Thornwarden arena |
| The Buried Archive | History/lore dungeon | Watchtower/roots optional connection proposal | Contradictory records, Command/Echo-appropriate mechanisms, optional relic/lore reward |
| Thornwake Cavern | Hazard cave and alternate route | Moonwell/forest connection proposal | Darkness with readable lighting, thorn hazards, breakable routes, optional elite encounter |
| The First Resonance Shrine | Veyra story location | Forest route unlocked by investigation | Signature/Resonance story sequence, tutorial challenge and persistent awakening state |

### Proposed main route

Havenwood → Whispering Forest outskirts → Old Watchtower investigation → Forgotten Roots entrance → Buried Archive evidence → First Resonance Shrine → deeper Forgotten Roots → Thornwarden → chapter conclusion and route beyond the green horizon.

Exact quest ordering for unimplemented locations requires the Story and Quest Bibles; this is a spatial proposal, not a completed script.

### Removed 2D graybox route — historical only

**Deleted and not playable:** Havenwood → Whispering Forest → Old Watchtower investigation → First Resonance Shrine trial and Verdant Pulse awakening → Pulse-sealed forest route → Forgotten Roots ordered Leaf/Stone/Star seals and optional cache → Thornwarden Arena → return to Eira → first-chapter ending. Roots and Arena formerly had reusable sanctuaries; activated waystones formerly supported post-chapter travel. Moonwell Lake, Buried Archive, Thornwake Cavern, and the route beyond the chapter remain unimplemented in current 3D.

### Optional routes and secrets

- Watchtower maintenance shaft leading to a hidden archive clue.
- Moonwell underwater/lower-shore route revealed through observation rather than a marker.
- Cavern breakable wall requiring a later appropriate ability.
- High canopy route requiring later aerial movement.
- Optional root chamber rewarding lore, a cosmetic, or a real traversal upgrade.

These are proposals; each needs a real map object, reward and persistence flag before release.

### Hazards, gates and travel

- Water, thorn growth, falling platforms, fragile roots and ancient mechanisms.
- Resonance seals for Veyra Pulse; broken gaps for Dash/Aerial Shift where approved.
- Proposed travel points: Havenwood, First Resonance Shrine after activation, Forgotten Roots checkpoint after dungeon activation.
- Regional exit proposal: Old Watchtower ridge toward Whitewind Pass, locked until story access.

### Map validation focus

Village NPC positions and schedules; forest route readability; water/collision behaviour; puzzle hints; dungeon checkpoints; boss trigger/arena transition; post-boss exit; secret reward once-only behaviour; save/reload at every supported checkpoint.

**Current 3D playable data/status:** IN DEVELOPMENT / VERIFIED only for the narrow procedural Havenwood slice and its real-input tests. Whispering Forest, Old Watchtower, First Resonance Shrine, Forgotten Roots, and Thornwarden Arena have no current 3D runtime route; their former `src/game/data/maps.ts` data was deleted. Production data/final art, Moonwell Lake, Buried Archive, Thornwake Cavern, chapter conclusion, and broader regional acceptance remain absent.

---

## 3. FROSTFALL

**Purpose:** Frozen civilization exploring memory, survival, loyalty and ancient decisions.  
**Proposed identity:** Blue-black mountain silhouettes, snow-covered settlements, glacier fractures, violet memory phenomena and rusted ancient machinery.  
**Proposed traversal identity:** Momentum on ice, wind timing, insulated routes and vertical mountain traversal; hazards always telegraphed.

### Location and route plan

| Location | Proposed role | Route/connections | Content requirements |
|---|---|---|---|
| Northwatch | Settlement/social hub | Southern pass entrance; routes to glacier and citadel | Named residents, guards, researchers/crafters, regional quests and schedule reactions |
| Shattered Glacier | Major traversal region | Northwatch → Frozen Cathedral / Crystal Caverns | Ice momentum, cracking routes with warnings, frozen wildlife and Glacior story connection |
| The Frozen Cathedral | Historical/religious dungeon | Glacier interior route | Memory records, loyalist/conflicting accounts, puzzles and elite guardians |
| Whitewind Pass | Regional connection | Verdant proposal ↔ Northwatch | Wind gusts with clear timing, snowstorms, shelter points and readable visibility |
| Crystal Caverns | Optional dungeon/material route | Glacier side entrance | Crystal resonance puzzles, optional elite/rare creature and region equipment material |
| The Silent Observatory | Story and Skyreach connection proposal | High mountain route | Ancient observation mechanisms, Core Signal evidence and aerial ascent gate |
| The Frostbound Citadel | Major fortress dungeon | Northwatch/northern spine | Multi-stage infiltration, moving defences, historical choice and major encounter |

### Proposed route structure

Northwatch → Whitewind Pass/glacier approach → Shattered Glacier → Frozen Cathedral → Silent Observatory → Frostbound Citadel. Crystal Caverns form an optional loop with useful rewards and history.

### Optional routes and secrets

- Sheltered cave behind a timed waterfall of ice.
- Observatory maintenance route accessible through an environmental mechanism.
- Crystal chamber rewarding a memory record rather than only crafting material.
- Citadel route influenced by an earlier loyalty/trust decision.

### Hazards, gates and travel

- Ice momentum, wind, snow visibility, falling icicles and frozen mechanisms.
- Cold/weather effects must have readable counters and accessibility consideration; no random unfair platform impulses.
- Proposed travel points: Northwatch, Frozen Cathedral sanctuary, Silent Observatory after activation.
- Skyreach connection requires later story and aerial traversal.

### Map validation focus

Ice acceleration/deceleration; wind telegraphs; storm visibility; shelter behaviour; NPC schedule changes; optional cavern reward; observatory transition; citadel state persistence.

**Playable data/status:** NOT STARTED and blocked by stable first chapter/regional bible.

---

## 4. SOLARIS

**Purpose:** Desert history, ancient machinery, hidden societies and unusual Veyra discoveries.  
**Proposed identity:** Ochre monuments, cool turquoise shade, buried cities, glassed desert and deep underground darkness contrasted with immense dawn light.  
**Proposed traversal identity:** Heat/mirage navigation, moving ancient machinery, sand routes and light/shadow mechanisms.

### Location and route plan

| Location | Proposed role | Route/connections | Content requirements |
|---|---|---|---|
| Suncross / Suncross Market | Settlement and trade hub | Canyon roads and desert expeditions | Merchants, travellers, hidden-society clues, regional quests and distinct dialogue |
| The Glass Desert | Open exploration/hazard region | Suncross → Temple / Mirage Canyon | Reflective terrain, heat shimmer, readable shelter/route clues and rare encounters |
| Temple of the First Dawn | Historical dungeon | Desert monumental approach | Dawn alignment puzzle, ancient murals, guardians and historical revelation |
| Buried Kingdom | Major underground dungeon | Temple/Crown access proposal | Underground streets, machinery, Sandbound King encounter and meaningful exit consequence |
| The Sunken Library | Optional lore dungeon | Buried Kingdom side route | Water/sand protection, archived accounts, hidden society evidence and unique relic proposal |
| Mirage Canyon | Navigation and connection region | Suncross ↔ ancient trade corridor proposal | Mirage clues distinguished from real geometry; optional routes and ambush readability |
| The Crown of Sand | Ancient mechanism/landmark | Desert high point; Skyreach connection proposal | Multi-stage alignment/activation puzzle and traversal reward |

### Proposed route structure

Suncross → Glass Desert → Temple of the First Dawn → Buried Kingdom → Sunken Library optional depth → Crown of Sand → wider conflict/Skyreach lead. Mirage Canyon provides an alternate trade-route loop.

### Optional routes and secrets

- A mirage that becomes a real entrance only when viewed from an discovered landmark.
- Library archive accessible through a historical clue rather than a key fetch alone.
- Buried marketplace with a hidden informant or travelling merchant event.
- Crown maintenance shaft rewarding an equipment upgrade or lore.

### Hazards, gates and travel

- Heat exposure, sandstorms, mirages, crushing ancient machinery and light-alignment puzzles.
- Weather warnings and shelter must be clear; visual mirages cannot imitate unavoidable collision unfairly.
- Proposed travel points: Suncross, Temple sanctuary, Buried Kingdom lift after activation.
- Skyreach route requires Crown mechanism plus story/aerial prerequisites.

### Map validation focus

Mirage versus collision readability; storm warning/shelter; machinery timing; puzzle hints; underground camera; NPC faction reactions; boss arena and post-boss route.

**Playable data/status:** NOT STARTED and blocked by stable first chapter/regional bible.

---

## 5. SKYREACH

**Purpose:** Advanced aerial platforming and major Core Signal/Sundering revelations.  
**Proposed identity:** Open sky negative space, ivory clouds, slate floating rock, brass machinery and indigo storms.  
**Proposed traversal identity:** Wind currents, moving bridges, aerial shifts, suspended ruins and carefully signed storm routes.

### Location and route plan

| Location | Proposed role | Route/connections | Content requirements |
|---|---|---|---|
| Aerialis | Settlement/social hub | Central inhabited island cluster | Distinct vertical architecture, residents, travellers, services and regional quests |
| The Broken Skybridge | Main traversal connection | Aerialis ↔ outer islands / regional routes | Repair/traversal stages, wind timing, checkpoints and falling recovery rules |
| Cloudfall Gardens | Optional natural/social location | Lower island loop | Unusual sky wildlife, cultivation history, optional character moment and cosmetic/lore reward |
| Windspire Tower | Vertical dungeon/traversal landmark | Main island spine | Wind currents, moving platforms, Command mechanisms and optional upper route |
| The Floating Archives | History dungeon | Separated archive islands | Moving stacks/platforms, memory systems, contradictory Core Signal records |
| Stormheart Ruins | Boss region | Outer storm route | Tempest Sovereign arena, storm phases, readable shelter/conductive hazards |
| The Celestial Engine | Major story mechanism/dungeon | Inner ancient structure | Multi-stage machinery, major revelation and story consequence |

### Proposed route structure

Aerialis → Broken Skybridge → Windspire Tower → Floating Archives → Stormheart Ruins → Celestial Engine. Cloudfall Gardens provides a lower-risk optional loop and character content.

### Optional routes and secrets

- Garden seed/wind route revealing a hidden island.
- Archive maintenance path requiring Echo-appropriate pattern observation.
- Storm shelter chain rewarding mastery rather than random survival.
- Engine observation blister containing a major optional memory.

### Hazards, gates and travel

- Wind currents, moving/falling platforms, long drops, lightning/storm telegraphs and ancient machinery.
- Fall recovery/checkpoints must be fair and explicit; wind cannot randomly override input without warning.
- Proposed travel points: Aerialis, Windspire sanctuary, Floating Archives lift after activation.
- Connections to Frostfall/Solaris require approved story and traversal gates.

### Map validation focus

Aerial control; moving-platform carrying; wind readability; fall recovery; archive object persistence; storm/boss telegraphs; engine story state; scene memory cleanup.

**Playable data/status:** NOT STARTED and blocked by stable first chapter/regional bible.

---

## 6. THE HOLLOW

**Purpose:** The deepest mysteries, with its own history, characters, secrets and discoveries—not simply a dark final level.  
**Proposed identity:** Familiar ancient forms displaced through memory and space; ash/bone neutrals with restrained memory-cyan and distortion accents.  
**Proposed traversal identity:** Carefully taught spatial/echo rules, environmental storytelling and reinterpretation of earlier mechanics.

### Location and route plan

| Location | Proposed role | Route/connections | Content requirements |
|---|---|---|---|
| The Blackened Gate | Regional threshold | Final-story entry from converged regional evidence | Cinematic threshold, preparation/checkpoint and clear point-of-no-return communication if applicable |
| The Echoing Expanse | Exploration and tutorial space | Gate → Forgotten City / Last Archive routes | Limited Echo phenomena, repeated environmental patterns and fair spatial puzzles |
| The Forgotten City | Historical/social exploration | Central city routes | Evidence of inhabitants and daily life; any living/social characters require Character Bible approval |
| The Silent Throne | Story landmark | City interior route | Political/historical revelation, character confrontation and choice consequences |
| The Last Archive | Deep lore dungeon | Expanse/city connection | Complete but controlled historical accounts, optional memories and Hollow Witness connection |
| The Core Chamber | Final story location | Deepest approved route | Final encounter/choice space, ending logic and post-story world-state transition |

### Proposed route structure

Blackened Gate → Echoing Expanse → Forgotten City → Silent Throne / Last Archive → Core Chamber. Optional routes reveal the Hollow’s own history and affect understanding or available choices rather than acting as simple treasure rooms.

### Optional routes and secrets

- A preserved domestic space revealing ordinary life before the Sundering.
- An archive room accessible by reproducing a limited observed pattern.
- A memory route that recontextualises an earlier region without retconning established events.
- Optional Hollow Witness discovery with its own lore and encounter rules.

### Hazards, gates and travel

- Spatial discontinuities, memory echoes, distorted mechanisms and reality-aware hazards.
- Every distortion needs consistent rules, advance cues and a way to recover from failure.
- Fast travel inside/out of The Hollow is unresolved and may be intentionally restricted for narrative reasons; any restriction must be communicated.
- Post-story access must preserve major choices and support approved post-game exploration.

### Map validation focus

Rule teaching; puzzle recovery; narrative flag consistency; optional lore; boss/final encounter transitions; ending choices; post-story save state; no accidental permanent loss of critical content.

**Playable data/status:** NOT STARTED and blocked by main-story, character and ending bibles.

---

## 7. Cross-region consistency checks

Before any regional illustration or tilemap becomes canon:

1. Location names and IDs match `WORLD_MAP.md` and the continuity ledger.
2. Routes agree with chapter unlocks and ability prerequisites.
3. Regional mechanics use established movement/Veyra rules rather than arbitrary exceptions.
4. NPCs, quests, enemies, bosses and rewards referenced on a map have real data and implementation plans.
5. Optional content does not contradict main-story evidence.
6. Discovery state, fast travel and post-boss/post-story changes persist correctly.
7. Every playable map passes actual native 3D runtime loading, collision, spawn, camera and transition tests; former Phaser-specific checks above are historical.

## 8. Current boundary

- **Design draft / removed implementation:** Five regional design specifications and validation focus are drafted. The former six-location 2D Verdant graybox route was scenario-tested through its first-chapter ending before explicit deletion; current 3D contains only the narrow Havenwood slice and no chapter ending.
- **Next:** Approve/revise Verdant Reach production layout and build the remaining routes as native 3D greyboxes with real interactions and persistence; later regions remain dependent on stable content and their bibles.
- **Unresolved:** Production routes, coordinates, dimensions, secrets, NPC placement, full quest order, gates, fast travel and boss disclosure; all later-region playable data.
- **New canon:** Unimplemented spatial proposals require approval. Current Havenwood procedural layout and scoped interactions are implementation records, not final regional canon; former graybox routes/coordinates and chapter interactions are deleted history.
- **Dependencies:** World/story/character/Veyra bibles → native 3D greybox level design → runtime interaction/collision verification → approved production assets → full regional tests.
