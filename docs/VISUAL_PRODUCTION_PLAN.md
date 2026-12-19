# VISUAL PRODUCTION PLAN — AETHERION / VERDANT REACH

**Date:** 2026-12-18  
**Status:** IN DEVELOPMENT — selected references plus Havenwood background (V1) and Eira dialogue-portrait (V2) pilots VERIFIED only for their scoped Chromium browser increments; full production conversion/integration incomplete  
**Governing direction:** “Ink lives inside a wounded world.”

## 1. Visual Anchor batch — separate deliverables

The following are three distinct user-selected images, not a collage and not runtime assets:

1. **Aetherion world-map concept**  
   `public/assets/concepts/world/concept_aetherion_world-map_v01.png`  
   Selected option 2. Useful continental ink composition; **revision required** because region names are baked into the RGB image and the clean/localisable requirement is not met.
2. **Havenwood Village environment concept**  
   `public/assets/concepts/environments/concept_verdant-reach_havenwood_v01.png`  
   Selected option 1. Useful village material/detail reference; **revision required** because the file is 2048×2048 rather than 16:9 and has no verified gameplay-layer/collision composition.
3. **Neutral modular player reference**  
   `public/assets/concepts/characters/concept_shared_neutral-modular-player_v01.png`  
   Selected option 2. Useful neutral front-view style/proportion reference; **not** a transparent sprite, modular rig, animation sheet, or complete customisation system.

The actual files were visually inspected and their PNG headers checked. See `ASSET_MANIFEST.md` for dimensions, byte sizes, source/status, and licence uncertainty. No concept is represented as a playable map, production sprite, or verified in-game asset.

## 2. Art direction to carry forward

- Dark-ink contours, textured flat colour, expressive but readable silhouettes, and restrained luminous Veyra.
- Verdant Reach: deep leaf `#244A3A`, moss `#58734D`, parchment `#E7D8B5`, moonwell cyan `#78C6C2`, old-stone `#7B8178`, warning amber `#D89B4A`.
- Rich environments with a quiet gameplay lane; background contrast/saturation remains below actors and telegraphs.
- Havenwood should feel inhabited and safe first: varied rooflines, workshop, healer garden, well, paths, notices, distant forest/watchtower. Disturbance appears in specific details, not constant ominous effects.
- Player appearance remains player-defined. The neutral reference does not establish a hero, Signature, weapon, or final costume.
- Concept art, portraits, sprites, animation frames, tilesets, functional maps, and playable Tiled data are separate asset classes.

## 3. Technical art baseline and open decisions

### Verified current runtime

Phaser uses a 960×540 logical viewport and FIT scaling. Current graybox maps are 540 px high and 1400–2400 px wide. Player/NPC/normal-enemy textures are 64×64; Thornwarden is 96×96; items are 32×32. Collision bodies and map coordinates are in `src/game/data/maps.ts` and entity classes.

### Proposed production targets requiring approval/spike

- 32×32 modular environment tiles with explicit margin/spacing and collision properties.
- 96×96 transparent character cells with approximately 54–62 px visible height, subject to NPC/boss variation.
- Bottom-centre footprint origin recorded per sheet; exact pivot and body offsets tested in Phaser.
- 1920×1080 or larger environment concepts, then separately optimised runtime layers.
- Clean world illustration plus separate label/legend overlay; functional discovery map and Tiled data remain separate.
- UI icons exported at actual 24/32/48 px sizes; final font families and licences remain unresolved.

Do not silently change the current 960×540 camera, player body, map heights, or save data to match a concept. Any scale change needs a measured compatibility plan.

## 4. Production sequence and asset priorities

### Priority 0 — Reference correction and technical specification

- Produce a genuinely clean world-map illustration with no baked-in labels; add labels/legend as a separate overlay after geography approval.
- Recompose Havenwood to a documented 16:9 side-scrolling layout and identify far/middle/gameplay/collision/foreground layers.
- Convert the neutral player reference into an approved rig/proportion specification and modular compatibility matrix before producing option combinations.
- Record source, licence/permission, dimensions, intended use, and known artefacts for every output.

### Priority 1 — Playable Verdant Reach environment pilot

- One small Havenwood background/parallax pilot with exact dimensions, transparent layers where appropriate, stable asset IDs, and a graybox fallback.
- Verify camera bounds, scroll factors, platform edges, spawn/exit/NPC/collectible alignment, mobile readability, and frame/texture cost.
- Produce a small 32 px tileset prototype and actual Tiled-compatible JSON only after the Phaser 4.3.0 loader/reference spike; test tileset image path, margin, spacing, layers, collisions, objects, spawns, exits, and triggers.

### Priority 2 — Characters, NPCs, enemies, and Thornwarden

- Player modular base and bounded appearance compatibility matrix; separate body/face/hair/outfit/accessory/effect layers where feasible.
- Eira, Kael, Mira, and Orren reference/portrait/sprite sets based on their established roles and the proposed visual seeds; no unrelated franchise designs.
- Moss-backed Skitter and Rootbound Skitter with distinct silhouettes, readable telegraphs, and actual collision footprints.
- Thornwarden as a tall root-bound disturbed guardian with a broken crown, phase-readable state language, and a dedicated arena composition; do not reuse a recolored skitter.
- Portraits and runtime sprites are separate exports; a concept illustration is never downscaled and called an animation.

### Priority 3 — Animation sheets and timing

Start with a limited player/NPC pilot: idle, walk, jump/fall/land, dodge, light/heavy attack, block/damage, interact, and Verdant Pulse activation as required by the existing mechanics. Record for every sheet:

- cell dimensions, frame count/order, transparent background, source file;
- animation name, fps/duration, loop/one-shot rule, pivot/origin;
- collision-footprint guidance and hit-box event timing;
- anticipation/active/recovery alignment with the existing 320/650 ms attack cooldowns, 220 ms dodge, telegraphs, and camera behavior.

Validate extreme creator combinations at every required frame. Do not invent animation APIs or claim smooth animation from a static reference.

### Priority 4 — Verdant Reach tilesets, backgrounds, and effects

- Whispering Forest, Old Watchtower, First Resonance Shrine, Forgotten Roots, and Thornwarden Arena environment references and runtime layers.
- Modular ground/platform/ruin/foliage/water tiles with documented collision and transparent regions.
- Veyra effects with mechanic-specific geometry: Verdant Pulse rings/lines must not hide the player, seals, or boss telegraph; reduced-effects mode retains textual/shape cues.
- Ambient motes/weather only within measured particle and mobile budgets.

### Priority 5 — Production UI and audio

- Ink/parchment/dark translucent HUD, dialogue portraits/frames, journal/inventory/creator/map components, icons, focus/hover/selected/disabled/loading/error states.
- Desktop and mobile safe-area layouts; essential action lane remains clear and touch targets remain usable.
- Original or properly licensed music, ambience, UI sounds, combat telegraphs, Pulse, and boss audio. Add a real Web Audio graph, user-gesture unlock, music/SFX buses, persistent volume/mute settings with migration if needed, and error handling. Current volume fields alone are not audio functionality.

### Later / blocked

Frostfall, Solaris, Skyreach, The Hollow, additional Signatures, companions, rivals, Crownless Hunt, Uncrowned, endgame, and NG+ assets wait for approved story/mechanics and a stable first chapter. Do not produce unrelated placeholder content to fill the catalogue.

## 5. Integration and acceptance gates

Every production asset must pass the applicable gates before final/production acceptance. A scoped browser increment may be labelled VERIFIED only for its exact named technical scenario; open visual, licence, art-approval, or device gates keep the overall asset IN DEVELOPMENT:

1. **Visual:** style consistency, silhouette, palette, artefacts, unwanted text/backgrounds, gameplay-scale readability, colour-independent cues.
2. **File:** exact dimensions/format/transparency, stable filename/ID, source and licence record, optimised size.
3. **Animation:** uniform cells, no drift/clipping, correct frame order/fps/loop, origin and footprint, extreme appearance combinations.
4. **Map:** actual Tiled JSON and tileset references load in Phaser 4.3.0; collision, objects, spawns, exits, triggers, camera, and return transitions tested. An illustration never counts as playable data.
5. **Runtime:** real Phaser import, intended scene/UI placement, fallback/error behavior, scene restart and save/reload, no leaked listeners/tweens/textures.
6. **Responsive/performance:** desktop and 390×844 touch captures, keyboard/pointer/touch play, reduced motion/effects, frame timing, draw calls/texture memory where measurable, and physical-device testing when available.
7. **Regression:** existing chapter route and all five required commands remain passing; results are written accurately to `TESTING_REPORT.md`.

## 6. First visual increment after P1 — V1 implementation record

**V1 is implemented and VERIFIED only for the scoped Chromium browser increment.** A separately exported `havenwood-far-runtime_v01.webp` (**960×540**, **28,984 bytes**, no alpha) is loaded through `AdventureScene.preload()` and drawn as a camera-fixed far layer behind the existing Havenwood vector scenery. The selected square concept and the 1376×768 source image remain reference/source material, not sprites or playable maps. The original vector far layer is retained when the texture is unavailable.

Final evidence: exact file inspection; HTTP 200 and visible rendering in development and the production preview; real movement, journal/save flow, mobile layout, forced asset-fallback, and lazy-runtime error tests pass. The complete required suite passes **44/44 units, 19/19 Canvas scenarios, 1/1 WebGL smoke, strict typecheck, and build**. Mobile HUD/roster/trial/notification panels flow above the canvas at small widths, with explicit normal-flow/non-overlap assertions in real combat, trial, and boss states. The final production profile recorded ~16.67 ms average sampled frames and no frames over 50 ms in Havenwood Canvas. Hardware mobile, full WebGL gameplay, long-session memory, and full production acceptance remain unverified. No quest, combat, collision, spawn, camera-bound, or save-schema rules were changed.

## 7. Second visual increment — V2 Eira dialogue portrait and rejected world sprite

**V2 is implemented and VERIFIED only for scoped Chromium dialogue use.** `public/assets/characters/npc/eira-portrait-runtime_v01.webp` is **232×284 RGB WebP / 12,230 bytes**. React `DialoguePortrait` loads it only when Eira's dialogue opens and restores her initial **E** on image error. It is not in the Phaser preload list and is not a world sprite, modular layer, or animation.

The manifest separates the original **1024×1536 RGB concept with baked checkerboard**, **1024×1536 RGBA processing source**, **928×1136 RGB composited source**, and runtime WebP. High-zoom segmentation/edge artefacts and generated-image licence/release permission remain open. Actual dialogue-size desktop and production captures were inspected.

A derived **96×96 world-sprite experiment was rejected**: actual desktop/mobile captures showed Eira too dark and thin beside the player. Its entity/preload wiring and public runtime sprite files were removed; the original vector world NPC remains. This is a recorded QC decision, not a hidden or completed sprite integration.

Final V2 evidence: exact PNG/WebP headers, HTTP 200, decoded 232×284 dimensions, real Eira dialogue, forced portrait/background fallback, and production confirmation that the portrait is absent before dialogue and requested afterward. The complete required suite passes **44/44 units, 19/19 Canvas scenarios, 1/1 WebGL smoke, strict typecheck, and build**. No collision, schedule, quest, combat, camera, or save-schema rule changed.
