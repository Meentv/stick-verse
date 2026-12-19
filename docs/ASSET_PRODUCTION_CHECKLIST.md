# ASSET PRODUCTION CHECKLIST AND FIRST BATCH PROPOSAL

**Status:** IN DEVELOPMENT — selected references plus Havenwood background (V1) and Eira dialogue-portrait (V2) pilots with scoped Chromium browser verification exist; the production set and audio remain incomplete  
**Date:** 2026-12-18

## 1. Existing asset inventory

| Category | Count at this audit | Notes |
|---|---:|---|
| Concept/reference illustrations | 5 | World map, Havenwood village, neutral player, additional Eira concept, and Havenwood far-layer source; see `ASSET_MANIFEST.md` for limitations |
| Character portraits/sprites | 1 runtime portrait + 2 processing sources; **0 runtime sprites** | Eira dialogue-portrait V2 has alpha/composited sources and a 232×284 WebP; her original concept is counted above. The derived world-sprite experiment failed readability QC and is not shipped |
| Animation sheets | 0 | None |
| Environment backgrounds | 1 runtime + 1 source | `havenwood-far-runtime_v01.webp` is 960×540 / 28,984 bytes and has scoped Chromium browser verification; source PNG is 1376×768 |
| Tilesets | 0 | None |
| Tiled map exports | 0 | Runtime-graybox map data exists separately; no Tiled production exports |
| UI assets/icons/fonts | 0 kits; 1 portrait counted above | Functional React/system-font UI exists; one scoped Eira portrait does not complete a production UI kit |
| Veyra effects | 0 | Runtime Graphics effects only |
| Music/ambience/SFX | 0 | None; audio is explicitly not implemented |
| Licence/manifest records | 1 manifest | `ASSET_MANIFEST.md` exists; generated-image licence/release permission is UNVERIFIED |

Runtime-drawn graybox shapes and functional React UI remain the baseline, not final art. The selected concepts have documented clean-map, aspect-ratio, and modular-rig limitations. `ART_BIBLE.md` remains a proposal; concept selection is not blanket approval or technical acceptance.

## 2. Delivery order and status

| Stage | Deliverable | Status | Dependency |
|---|---|---|---|
| 1 | Art direction, palette, typography rules, proportions, environment/VFX rules | IN DEVELOPMENT | Approval of `ART_BIBLE.md` |
| 2 | Main world map and five regional map specifications | IN DEVELOPMENT | Approve `WORLD_MAP.md` and `REGION_MAPS.md` |
| 3 | Verdant Reach/Havenwood/player/core cast/enemies/Thornwarden/tiles/dungeon/arena production assets | IN DEVELOPMENT — V1 background and V2 Eira portrait pilots only; remaining assets NOT STARTED | Stages 1–2 review; playable graybox reference and scoped imports exist; Eira world sprite rejected |
| 4 | Production HUD/menu/creator/inventory/journal/dialogue/map UI assets | IN DEVELOPMENT — one Eira dialogue portrait only; remaining UI assets NOT STARTED | Functional graybox interface flows and responsive targets exist; no complete production UI kit |
| 5 | Frostfall, Solaris, Skyreach and The Hollow | NOT STARTED | Stable first chapter and approved regional bibles |
| 6 | Legendary NPCs, rivals, Uncrowned, Crownless Hunt and NG+ visuals | NOT STARTED | Approved post-game story/Veyra canon |
| 7 | Production import, animation, maps, collision, scenes, UI, optimisation and licences | IN DEVELOPMENT — lazy/vendor splitting, background/portrait imports, fallbacks, and mobile pilots; full pipeline incomplete | Two scoped assets exist; rejected world sprite removed; remaining assets, licences, animation, maps, and device budgets unresolved |

## 3. FIRST PRODUCTION BATCH — SELECTIONS AND QC RECORDED

**Batch name:** Aetherion Visual Anchor  
**Purpose:** Test whether the proposed art direction can produce a coherent world, place, and modular character reference before commissioning a large collection.

**Selection result (2026-12-18):** the user selected world-map option 2, Havenwood option 1, and neutral-player option 2. The actual files are linked in `ASSET_MANIFEST.md`. Inspection found baked-in map labels, a square Havenwood image, and no transparent/modular player runtime layers; therefore the batch is **not accepted as complete**. These selections are visual direction feedback only. A separate 960×540 Havenwood far-background WebP (V1) and 232×284 Eira dialogue-portrait WebP (V2) were subsequently produced and integrated with scoped Chromium browser verification; they do not cure the original concept defects. An additional Eira concept has baked checkerboard/no alpha; its derived world sprite failed actual readability QC and was removed, while the narrower dialogue-portrait pilot passed its scoped checks with minor high-zoom artefacts and unverified licence.

### Proposed standalone outputs

1. **Clean Aetherion world-map concept illustration**
   - One original fantasy map showing the five approved regions and major travel geography.
   - No baked-in labels, legend, UI, or logo; labels remain separate so labelled/clean/localised versions can be produced.
   - Must follow the approved `WORLD_MAP.md` layout rather than inventing new regions or story facts.
   - Concept/reference deliverable, not a playable map.

2. **Havenwood Village environment concept**
   - One standalone 16:9 illustration with village gameplay space, distant forest/watchtower, inhabited details, and subtle evidence of disturbance.
   - Clear central traversal lane and readable character-scale platform edges.
   - No characters copied from other works, no embedded interface/text, and no boss/enemy montage.
   - Concept/reference deliverable, not a background already optimised for Phaser.

3. **Neutral modular player base character reference**
   - One standalone front-view full-body reference for rig/proportion testing, with no final name, Signature, or predetermined hero identity.
   - Plain neutral background, consistent ink style, visible hands/feet/face and modular clothing attachment points.
   - Not represented as a finished sprite, animation sheet, or complete customisation system.

These are three distinct images, not a grid or collage. If generated with an image tool, each is inspected separately and recorded as **concept art pending production conversion**. Separate later tasks will produce clean labelled map overlays, character views, portraits, sprites, tilesets, and runtime layers.

### Batch acceptance criteria

| ID | Criterion |
|---|---|
| ART-B1-01 | All three outputs follow the same approved ink/shape/colour rules. |
| ART-B1-02 | The map contains only approved regions/locations and preserves clean/labelling separation. |
| ART-B1-03 | Havenwood has a readable gameplay lane and rich but subordinate background detail. |
| ART-B1-04 | The player base has consistent proportions and usable modular reference features. |
| ART-B1-05 | Every output is visually inspected for artefacts, style drift, unwanted text and readability. |
| ART-B1-06 | Dimensions, format, filename, source, licence/status and intended use are entered in the manifest. |
| ART-B1-07 | No output is labelled a playable map, production sprite, animation, or verified in-game asset without additional tests. |

### Batch non-goals

- No hundreds of disconnected images.
- No complete cast collection, boss collection, sprite sheets, or five regional asset packs.
- No final UI kit before interaction flows exist.
- No Uncrowned design before biography/Signature/Vow approval.
- No claim of commercial licence merely because an image was generated.

## 4. Subsequent production batches

### Batch 2 — Map and location references

- Separate labelled world-map overlay and legend.
- Regional breakdown/location reference sheet and navigation diagram.
- Five regional map illustrations after layout approval.
- Whispering Forest, Moonwell Lake, Forgotten Roots and Thornwake Cavern environment references.
- Each regional map receives routes, optional routes, dungeon/boss markers, hazards, gates and discovery rules in data—not only painted symbols.

### Batch 3 — Character reference and animation planning

- Eira scoped dialogue-portrait V2 exists with documented artefacts/licence limits; revise it and produce Kael, Mira and Orren references/portraits one at a time. No world sprite is approved by the portrait pilot.
- Player modular compatibility matrix and visible-option checklist.
- Separate front/side/back/three-quarter references as required; no unrelated characters combined into one generated sheet.
- Expression and pose references followed by manually/technically cleaned runtime sprites.
- Animation specification per state before frame production.

### Batch 4 — Playable Verdant Reach kit

- Modular 32 px tileset prototype with documented collision and transparent regions.
- Actual Tiled-compatible JSON for a small Havenwood test area.
- Parallax layers separated and optimised after concept approval.
- First ordinary enemy references and Thornwarden concept/arena reference.
- Import, alignment, collision, spawn, camera, transition and trigger tests before “playable” status.

### Batch 5 — Core interface and effects

- UI component states based on working React flows.
- Icon set at actual display sizes.
- Discipline-specific Veyra effects tied to mechanics.
- Dialogue, HUD, journal, inventory, creator and map screens tested on desktop/mobile viewports.

Later regional, boss, post-game, audio, and integration batches remain blocked by their design and gameplay dependencies.

## 5. Naming and folder convention

Proposed convention; adapt to the actual project after A0 without breaking stable asset IDs.

```text
public/assets/
  concepts/
    world/
    environments/
    characters/
  characters/
    player/
    npc/
    enemies/
    bosses/
  animations/
  environments/
    verdant-reach/
    frostfall/
    solaris/
    skyreach/
    the-hollow/
  tilesets/
  effects/
  icons/
  ui/
  audio/
  fonts/
public/maps/
```

Filename pattern: `<category>_<region-or-shared>_<asset-id>_<variant>.<ext>`  
Example pattern only: `concept_verdant-reach_havenwood_v01.png`

Concept and production files must not share an ambiguous filename. Source/editable files and licence records are retained according to the project’s storage policy; large generated datasets do not belong in Git unless required.

## 6. Asset manifest record

Create `docs/ASSET_MANIFEST.md` when the first real asset is produced. Every row requires:

| Field | Required content |
|---|---|
| Asset ID | Stable unique ID used by content/code |
| Display name | Human-readable name |
| Category | Concept, portrait, sprite, animation, tileset, tilemap, background, effect, icon, UI, audio, font, etc. |
| File path | Actual workspace/public path |
| Region | Region ID or `shared` |
| Dimensions | Width × height; frame/cell details where relevant |
| Format | PNG/WebP/SVG/JSON/OGG/etc. |
| Source | Original creation/tool/source reference |
| Licence | Verified licence/permission and attribution requirements; never assumed |
| Usage | Exact scene/system purpose |
| Implementation status | NOT STARTED / PLANNED / IN DEVELOPMENT / IMPLEMENTED / TESTING / VERIFIED / BLOCKED |
| Validation status | Not checked, visual pass, technical pass, in-game pass, failed; include date/evidence |
| Dependencies | Reference art, map, animation, code or licence dependencies |
| Notes | Known artefacts, limitations, revisions and unresolved issues |

## 7. Reusable production templates

### Character record

```json
{
  "id": "character_id",
  "name": "Character Name",
  "role": "npc",
  "region": "verdant-reach",
  "description": "Approved character description",
  "visualProfile": {
    "silhouette": "Approved description",
    "palette": ["#000000"],
    "outfit": "Approved description",
    "distinctiveFeatures": []
  },
  "sprite": {
    "file": "",
    "frameWidth": 0,
    "frameHeight": 0,
    "animations": {}
  },
  "dialogueId": "",
  "questIds": []
}
```

Empty values mean the record is incomplete; they are not valid production values.

### Map record

```json
{
  "id": "map_id",
  "name": "Map Name",
  "region": "verdant-reach",
  "tileWidth": 32,
  "tileHeight": 32,
  "width": 0,
  "height": 0,
  "tilesets": [],
  "layers": [],
  "objects": [],
  "exits": [],
  "spawnPoints": []
}
```

This planning shape must be adapted to the actual Tiled export and Phaser loader. Zero dimensions and empty required layers fail production validation.

### Boss record

```json
{
  "id": "boss_id",
  "name": "Boss Name",
  "region": "region_id",
  "arenaId": "arena_id",
  "storyRole": "",
  "phases": [],
  "abilities": [],
  "telegraphs": [],
  "counterplay": [],
  "rewards": [],
  "introSequence": "",
  "victorySequence": ""
}
```

### World-event record

```json
{
  "id": "event_id",
  "name": "Event Name",
  "region": "region_id",
  "location": "location_id",
  "prerequisites": [],
  "participants": [],
  "objectives": [],
  "rewards": [],
  "worldChanges": [],
  "persistenceRules": {}
}
```

## 8. Image-generation and inspection rules

- Generate only after art-bible approval and one category/batch at a time. **Recorded exception:** the assistant-proposed Eira experiment proceeded under general continuation authorization, not user selection or final art-bible/licence approval; it remains a local scoped pilot and must not be released or treated as approved final art.
- Use approved recurring references for later character consistency.
- Do not combine unrelated characters into one sprite sheet or request a montage/grid.
- Keep sprite cells uniform and backgrounds transparent where appropriate; inspect the actual exported file.
- Avoid embedded text when the game or a separate overlay can render it.
- Never substitute a concept illustration for a cleaned sprite, tileset, or playable map.
- Verify dimensions, transparency, frame alignment, filename, licence and actual game import.
- Record failures and regenerate/revise through a reviewed task rather than hiding defective assets.

## 9. Current boundary

- **Completed for scoped increments:** Asset audit, production order, manifest rules; three Visual Anchor selections and an additional Eira reference inspected; V1 Havenwood background and V2 Eira dialogue portrait integrated with fallbacks. Final required suite: **44/44 units, 19/19 Canvas, 1/1 WebGL smoke, strict typecheck, and build**. The derived Eira world sprite failed readability QC and was removed.
- **Next:** Review/revise Eira portrait artefacts/licence and produce remaining NPC portraits one at a time; revise the clean map and 16:9 Havenwood composition; approve the modular rig and remaining art direction before sprite/animation batches; profile combat/boss scenes, hardware WebGL, physical mobile devices, and long-session memory.
- **Unresolved:** Final dimensions/scale, fonts/licences, geographical layout, character seeds, segmentation cleanup, and mobile budgets.
- **Dependencies:** Art approval → concept batch → inspection/manifest → technical production specs → cleaned assets → in-game verification.
