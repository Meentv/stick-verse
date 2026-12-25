# ASSET PRODUCTION CHECKLIST

**Date:** 2026-12-18  
**Runtime:** default `/` — Babylon.js/Havok 3D only  
**Status:** IN DEVELOPMENT — procedural graybox and synthesized audio; production batches not complete

## 1. Current inventory checklist

| Category | Current state | Source / boundary |
|---|---|---|
| External image/model/audio files | **0 required runtime files** | Former `public/assets/**` deleted; current scene is procedural |
| Traveller/NPC/enemy models | IN DEVELOPMENT | `playerAppearance3D.ts`, `modelFactory.ts`, `HavenwoodEnvironment.ts`; graybox meshes, not final rigs/animation |
| Havenwood environment | IN DEVELOPMENT | One procedural scene with collision, seeded layout, waystone/root gate; other maps absent |
| Ground/materials/VFX | IN DEVELOPMENT | Seeded RGBA ground texture and Babylon materials/mesh effects; no production texture/VFX set |
| UI/fonts/icons | IN DEVELOPMENT | React/CSS/system fonts; no licensed production UI package or full accessibility audit |
| Music/ambience/SFX | IN DEVELOPMENT | `AudioSystem3D.ts` synthesizes scoped Web Audio; no audio files or audible-output acceptance |
| Cinematic/video | IN DEVELOPMENT | Eight-second deterministic scene shot and actual PNG capture; no working video export |
| Third-party runtime | IN DEVELOPMENT | Babylon/Havok npm packages and emitted WASM; licence/notices/release review required |

See `ASSET_MANIFEST.md` for details. Deleted 2D concepts, portraits, backgrounds, sprites, processing sources, and their old verification rows are not current inventory.

## 2. Character batch checklist

- [ ] Approve modular rig, proportions, silhouette, collision footprint, and customization compatibility.
- [ ] Produce traveller/NPC/enemy models with clean pivots, materials, UVs where needed, and named layers.
- [ ] Add idle/move/jump/attack/block/dodge/hit/dialogue poses and animation timing through real runtime integration.
- [ ] Verify creator preview and gameplay use equivalent appearance without broken cosmetics/weapons.
- [ ] Inspect desktop/mobile silhouette, clipping, ground contact, camera occlusion, and telegraph readability.
- [ ] Verify save/reload reconstruction, disposal, LOD/performance cost, and asset licences/provenance.

## 3. Environment and region batch checklist

- [ ] Complete native 3D greybox routes, spawns, collision, camera, interactions, and transitions before final art.
- [ ] Align visible geometry with Havok/collision shapes; test edges, slopes, gates, jumps, and recovery from invalid positions.
- [ ] Produce reusable modular kits/materials with documented scale, pivots, LODs, and batching strategy.
- [ ] Keep gameplay corridors and interaction/attack cues readable against environment detail.
- [ ] Verify seeded layout repeatability where required and no missing texture/model requests.
- [ ] Measure draw calls, frame pacing, memory, repeated entry/exit, and physical-device behavior.

Current dependency: real Old Watchtower and Whispering Forest routes must exist before Kael/Mira pickup quests and their final art are marked playable.

## 4. Veyra, UI, audio, and cinematic checklist

### Veyra/combat

- [ ] Give each approved discipline distinct geometry, motion, sound, and gameplay meaning.
- [ ] Preserve readable windup/active/recovery cues without colour-only communication.
- [ ] Verify resource costs/cooldowns, block/dodge interaction, effect cleanup, and save-safe state.

### Interface/accessibility

- [ ] Use licensed fonts/icons and responsive layouts with visible keyboard focus.
- [ ] Complete modal focus trapping, screen-reader labels/order, remapping/gamepad where supported, and 390px/safe-area checks.
- [ ] Inspect creator, HUD, dialogue, journal, pause/help, combat, save errors, and cinematic overlays together.

### Audio

- [ ] Use original or properly licensed production assets with provenance records.
- [ ] Verify gesture unlock, mute/pause/resume, region/combat states, cleanup, and no unwanted autoplay.
- [ ] Perform dedicated speaker/headphone audible-output, loudness, true-peak, and mix QC; graph diagnostics alone are insufficient.

### Cinematic/video

- [ ] Complete shot composition, camera/motion/foot-contact review, and deterministic repeatability checks.
- [ ] Implement actual video/audio export, then inspect first/middle/last frames and validate duration/frame rate/size/audio streams.
- [ ] Do not infer MP4/WAV export or production acceptance from byte-identical PNGs.

## 5. Definition of done for every batch

1. Provenance/licence and intended runtime use are recorded.
2. Real files or procedural generators load in the intended Babylon/React runtime with no missing dependency.
3. Gameplay/collision/input/save behavior remains correct; no placeholder control advertises absent mechanics.
4. Actual desktop/mobile captures are inspected and defects recorded.
5. Strict typecheck, all current unit/browser tests, and production build pass after integration.
6. Performance/memory cost is measured on stated renderer/device scope; no hardware or release claim is made from SwiftShader alone.
7. `ASSET_MANIFEST.md`, `CONTENT_STATUS.md`, `CURRENT_STATUS.md`, and `TESTING_REPORT.md` are reconciled.

No checked-out production batch is implied by this checklist. Current evidence applies only to the procedural vertical slice documented in `../TESTING_REPORT.md`.
