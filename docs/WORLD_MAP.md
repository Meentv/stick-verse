# AETHERION WORLD-MAP DESIGN SPECIFICATION

**Status:** IN DEVELOPMENT — proposed geography pending approval; no current illustrated/discovery-map asset set  
**Date:** 2026-12-18  
**Artwork/playable map:** The former labelled concept PNG and all other `public/assets/**` files were deleted. Current default `/` has one procedural 3D Havenwood slice and no functional discovery-map interface or additional playable regions

> **Runtime scope and deleted-implementation notice:** Geography below remains creative proposal. References to six graybox locations, Phaser/Tiled loaders, `src/game/data/maps.ts`, `public/assets`, and old implementation/test status are **deleted 2D history**, not current routes or data. See `CURRENT_STATUS.md`, `CONTENT_STATUS.md`, and `2D_REMOVAL.md`.

## 1. Purpose and separation of deliverables

The project requires three different things that must not be confused:

1. **Illustrated world map:** an original piece of cartographic concept art communicating geography and wonder.
2. **Player world/region map interface:** a functional React/game interface showing only discovered information, player position where appropriate, quests, travel points and known gates.
3. **Playable location maps:** actual native 3D scene data with collision, spawns, objects and exits. Earlier Tiled/Phaser wording below is historical only.

A painted route is not a playable connection. A map marker is not created until its destination and interaction exist. No part of this document claims otherwise.

## 2. Cartographic art direction

- Present Aetherion as an ancient illustrated survey assembled from incomplete records, with clean modern interface labels layered separately.
- Use ink coastlines, layered landforms, regional colour scripts, subtle paper/material texture, and restrained Core Signal motifs.
- Show geographical relationships before political borders. The Five Regions are production/story regions, not necessarily five modern nations.
- Keep the Hollow visually intriguing and historically layered rather than painting it as a generic empty black zone.
- Use accessible label contrast and symbols in addition to colour.
- Produce a clean illustration without embedded text and a separate labelled overlay/legend so localisation and updates do not require repainting.

## 3. Proposed continental layout — NOT YET CANON

The supplied brief names regions and locations but does not fix their relative geography. The following layout is a **design proposal** for approval and later Volume 2/4 consistency review.

| Region | Proposed map position | Geographic identity | Visual anchor |
|---|---|---|---|
| Verdant Reach | Western/southwestern continent | Forest watershed, old stone ruins, lake and cavern systems | Havenwood nestled between Whispering Forest and Moonwell Lake; Old Watchtower on a ridge |
| Frostfall | Northern continent/high latitudes | Frozen mountain wall, glacier valleys and high observatories | Northwatch below Shattered Glacier; Frozen Cathedral and Frostbound Citadel along the northern spine |
| Solaris | Southeastern arid basin | Desert plateaus, canyons and enormous buried structures | Suncross at a trade crossroads; Temple of the First Dawn and Crown of Sand marking ancient alignments |
| Skyreach | Above/near the northeastern highlands | Floating islands, suspended ruins and bridge/wind routes | Aerialis as the social hub; Broken Skybridge and Celestial Engine as large silhouettes |
| The Hollow | Central/subsurface mystery reached through the Blackened Gate | Distorted ancient geography overlapping memories of older Aetherion | Blackened Gate at the threshold; Forgotten City, Silent Throne and Core Chamber deepening inward |

### Proposed travel connections

| Connection | Proposed physical route | Narrative/traversal state |
|---|---|---|
| Verdant Reach ↔ Frostfall | Old Watchtower ridge → Whitewind Pass → Northwatch | Opens through main-story progression; exact chapter/gate pending Story Bible |
| Verdant Reach ↔ Solaris | Forgotten Roots/Buried Archive → ancient trade corridor → Mirage Canyon/Suncross | Requires story and traversal prerequisites; not an initially open desert road |
| Frostfall ↔ Skyreach | Silent Observatory → wind ascent → Windspire Tower/Aerialis | Requires later aerial traversal and story access |
| Solaris ↔ Skyreach | Crown of Sand → ancient ascent mechanism → Broken Skybridge | Requires ancient machinery and aerial traversal; exact mechanism unresolved |
| All regions ↔ The Hollow | Regional evidence converges on the Blackened Gate | Final-region story gate; no early fast-travel shortcut |
| Within each region | Settlement paths, regional roads, dungeon entrances and discovered shortcuts | Fast travel only between activated, approved travel points |

These routes must be reconciled with the complete story outline before becoming canon. They must not imply that all regions are available at the start.

## 4. Location reference index

IDs below are **proposed stable content IDs** unless a current runtime record uses the same ID. Current Havenwood construction lives under `src/game3d/world/`; the former `src/game/data/maps.ts` was deleted. Inclusion here does not make every listed location playable.

| Region ID | Location | Proposed location ID | Map category |
|---|---|---|---|
| `verdant-reach` | Havenwood Village | `havenwood-village` | Settlement / travel point proposal |
|  | Whispering Forest | `whispering-forest` | Exploration |
|  | Old Watchtower | `old-watchtower` | Landmark / optional investigation |
|  | Moonwell Lake | `moonwell-lake` | Exploration / environmental feature |
|  | Forgotten Roots | `forgotten-roots` | Dungeon / Thornwarden arena approach |
|  | The Buried Archive | `buried-archive` | Dungeon / lore |
|  | Thornwake Cavern | `thornwake-cavern` | Cave / hazard / optional route proposal |
|  | The First Resonance Shrine | `first-resonance-shrine` | Story / Veyra location |
| `frostfall` | Northwatch | `northwatch` | Settlement / travel point proposal |
|  | Shattered Glacier | `shattered-glacier` | Exploration / Glacior connection |
|  | The Frozen Cathedral | `frozen-cathedral` | Dungeon / history |
|  | Whitewind Pass | `whitewind-pass` | Regional connection / weather hazard |
|  | Crystal Caverns | `crystal-caverns` | Optional dungeon / materials proposal |
|  | The Silent Observatory | `silent-observatory` | Story / sky connection proposal |
|  | The Frostbound Citadel | `frostbound-citadel` | Major dungeon / fortress |
| `solaris` | Suncross / Suncross Market | `suncross` | Settlement / market / travel point proposal |
|  | The Glass Desert | `glass-desert` | Exploration / environmental hazard |
|  | Temple of the First Dawn | `temple-first-dawn` | Dungeon / history |
|  | Buried Kingdom | `buried-kingdom` | Major dungeon / Sandbound King connection |
|  | The Sunken Library | `sunken-library` | Optional dungeon / lore |
|  | Mirage Canyon | `mirage-canyon` | Exploration / navigation challenge |
|  | The Crown of Sand | `crown-of-sand` | Landmark / ancient mechanism proposal |
| `skyreach` | Aerialis | `aerialis` | Settlement / travel point proposal |
|  | The Broken Skybridge | `broken-skybridge` | Traversal / regional connection |
|  | Cloudfall Gardens | `cloudfall-gardens` | Exploration / optional social/natural location |
|  | Windspire Tower | `windspire-tower` | Dungeon / traversal landmark |
|  | The Floating Archives | `floating-archives` | Dungeon / lore |
|  | Stormheart Ruins | `stormheart-ruins` | Boss region / Tempest Sovereign connection |
|  | The Celestial Engine | `celestial-engine` | Major story mechanism / dungeon |
| `the-hollow` | The Blackened Gate | `blackened-gate` | Regional threshold |
|  | The Echoing Expanse | `echoing-expanse` | Exploration / distorted traversal |
|  | The Forgotten City | `forgotten-city` | Social/historical exploration; inhabitants unresolved |
|  | The Silent Throne | `silent-throne` | Story landmark |
|  | The Last Archive | `last-archive` | Dungeon / lore / possible social equivalent unresolved |
|  | The Core Chamber | `core-chamber` | Final story location |

Boss associations beyond Thornwarden are conceptual from the brief and require approved encounter specifications before markers appear.

## 5. Illustration composition and legend

### Required visual layers

1. Continental coastlines and major elevation forms.
2. Forests, watersheds, mountains, glaciers, deserts and canyon systems.
3. Floating island clusters and visible wind/bridge routes.
4. Settlements, major landmarks, dungeon entrances and travel connections.
5. Ancient/Core-related structures with a consistent symbolic language.
6. Mysterious unexplored areas represented cartographically without spoiling exact secrets.
7. Separate label, legend, compass and title overlay.

### Legend categories

- Settlement/social hub.
- Major explorable location.
- Dungeon entrance.
- Boss location (only when story disclosure permits).
- Activated travel point.
- Known ability gate.
- Regional connection.
- Optional/secret discovery (only after discovery; secrets are not pre-marked).
- Unexplored/rumoured area.
- Player position where the interface supports it.

### Label rules

- Use approved region and location names exactly.
- Keep labels legible at the actual map-interface size and support zoom/pan.
- Do not bake quest markers, player position, or discovery state into the illustration.
- The clean version omits all labels and interface symbols; the labelled version adds them as a separate layer.

## 6. Functional map-interface behaviour

- Initially incomplete; exploration reveals locations and paths.
- Region selection shows major regions only when known; detailed region maps show player position, explored paths, points of interest, quest markers, dungeon entrances, checkpoints and activated fast-travel points.
- Support zooming and panning with keyboard, pointer and touch equivalents where implemented.
- Ability-gated locations can remain as remembered points of interest with a clear requirement after the player discovers them; unknown secrets stay hidden.
- Quest markers refer to real quest/location IDs and disappear/update correctly on completion.
- Fast travel lists only activated valid destinations and preserves world/event state.
- Important story destinations cannot vanish permanently because the player explored elsewhere first.

## 7. Navigation and connection diagram deliverable

Produce a separate schematic containing:

- Region nodes and settlement nodes.
- Main-story connections versus optional shortcuts using different line styles.
- Ability/story gates as labelled edges, not implied open roads.
- Dungeon and boss child nodes where disclosed.
- Fast-travel edges only after activation rules are implemented.
- Discovery state legend: unknown, rumoured, discovered, explored, completed.

The schematic is a design/validation tool and may later inform the player map; it is not itself gameplay.

## 8. Playable map data specification

Each future playable location requires actual native 3D scene/collision data and real runtime verification. Earlier Phaser/Tiled loader instructions below are deleted history, not a current pipeline.

```text
Map identity: stable map ID, display name, region ID, version
Dimensions: width/height in tiles and pixels; tile width/height
Tilesets: stable references, image path, margin, spacing, collision properties
Layers: far background, background, ground, decoration, collision,
        foreground, objects, triggers (as appropriate to the map)
Objects: NPC spawns, enemy spawns, boss triggers, quest triggers,
         collectibles, checkpoints, interactions, area boundaries
Connections: exits with destination map ID and destination spawn ID
Spawn points: new game, checkpoint, each entrance, debug/test only if secured
Runtime rules: camera bounds, weather, audio, discovery and persistence IDs
```

Validation must cover tile alignment, collision, player spawn, camera bounds, object placement, NPC/enemy positions, boss/quest triggers, exits, and return transitions in the running game.

## 9. Production checklist

- [ ] Approve relative geography and travel connections through Volumes 2/4.
- [ ] Approve cartographic style and clean/labelled separation.
- [ ] Produce clean world-map concept.
- [ ] Inspect composition, regional accuracy, artefacts and readability.
- [ ] Produce separate labels, legend, regional breakdown, location reference and navigation schematic.
- [ ] Record every output in the asset manifest with source/licence/status.
- [ ] Build functional discovery/map state only after native 3D locations and discovery/travel mechanics exist; the former React map was deleted.
- [ ] Produce and test actual native 3D scene/collision data independently of the illustration; the former Tiled/Phaser pipeline was deleted.

## 10. Current boundary

- **Design draft / removed implementation:** Proposed world layout, location index, legend, interface rules and playable-data requirements are drafted. The former functional React map/discovery/waystone UI and six runtime-graybox Verdant Reach locations were deleted; current 3D has one Havenwood slice and no discovery-map interface.
- **Next:** Approval/revision, then a newly approved clean world-map concept and native 3D discovery interface only after real discovery/travel mechanics exist; stabilize Havenwood before additional native 3D greyboxes.
- **Unresolved:** Exact continental geography, connection unlocks, broader fast-travel network, secret locations, boss disclosure, native 3D production dimensions, Moonwell Lake, Buried Archive, Thornwake Cavern, and every later region.
- **New canon:** Continental layouts and unimplemented connections remain proposals. Current Havenwood IDs/layout are scoped implementation records; former runtime map IDs, graybox coordinates, discovered locations, and activated travel points are deleted history.
- **Dependencies:** Art bible → world/story consistency → approved concept map → native 3D locations and discovery/travel mechanics → functional map state → production scene data and tests.
