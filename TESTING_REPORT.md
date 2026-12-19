# TESTING REPORT

**Project state:** IN DEVELOPMENT — verified graybox first-chapter gameplay plus scoped loading, background, portrait, and mobile increments; full game and production asset set incomplete  
**Latest update:** 2026-12-18  
**Game / save schema:** 0.3.0 / 2  
**Branch:** `arena/635d2597-stick-verse`  
**Local HEAD:** `c8c552f534b70ea49e8fa60a6ba0483b3d4e1924`; the production-upgrade edits in this report are working-tree changes, not a new commit  
**Remote note:** earlier fresh GitHub inspection recorded PR #1 merged by `Meentv` at `90d274b` and the repository public. No assistant merge or visibility change was performed in this phase.

## 1. Final verification — current working tree

All five required commands were rerun after the lazy-runtime, vendor-splitting, Havenwood background, Eira portrait, mobile-layout, and regression-test edits.

| Check | Actual final result | Status |
|---|---|---|
| Strict typecheck | `npm run typecheck` / `tsc --noEmit` completed without errors | PASS |
| Unit tests | `npm test`: **15 files, 44 tests passed in 2.15 seconds** | PASS |
| Canvas browser suite | `npm run test:e2e`: **19/19 passed in 7.2 minutes**, one worker | PASS |
| Continuous unified chapter | Included in the 19/19 suite; real creator-to-ending route passed in **2.5 minutes** | PASS |
| Dedicated chapter route | Included in the suite; passed in **1.2 minutes** | PASS |
| WebGL smoke | `npm run test:e2e:webgl`: **1/1 passed**; test **7.6 seconds**, command **9.8 seconds**; renderer reported WebGL | PASS — smoke only |
| Production build | `npm run build`: strict typecheck and Vite **8.4.4** build passed; **62 modules in 733 ms** | PASS — no large-chunk warning |
| CSS | `index-Cy8HzsxN.css`: **20.51 kB**, gzip **5.16 kB** | PASS |

### Final JavaScript chunks

| Chunk | Minified | Gzip | Loading role |
|---|---:|---:|---|
| `index-CIo1GDh_.js` | **76.12 kB** | **22.92 kB** | Initial application |
| `react-vendor-B-6-s73U.js` | **217.86 kB** | **67.88 kB** | Initial React vendor |
| `GameRuntime-4ObRNe97.js` | **75.02 kB** | **22.45 kB** | Lazy game runtime |
| `phaser-vendor-eL7LpAS9.js` | **1,548.26 kB** | **412.65 kB** | Lazy Phaser vendor |

The historical pre-upgrade baseline was **60 modules / 1,914.69 kB JavaScript / 523.60 kB gzip**, with a large-chunk warning. The current build defers Phaser/runtime and separates cacheable vendors; it does **not** claim that total JavaScript or Phaser's own size disappeared. The Phaser vendor remains a performance-budget item even though it is below the configured 1600 kB warning threshold.

Browser coverage uses Playwright 1.66.1 with npm-bundled Chromium 158. Desktop scenarios use 1280×800; touch scenarios use 390×844 with real CDP touch input. Gameplay routes use keyboard, pointer, or touch and assert actual HUD/dialogue/quest/save outcomes. Deterministic physics tests use Canvas; the separate WebGL command is a boot/renderer smoke test, not a full WebGL chapter playthrough.

## 2. Integration and regression evidence

### Lazy runtime and production loading

- `GameCanvas` dynamically imports `GameRuntime`, cancellation-guards late completion, destroys constructed runtimes during cleanup, and exposes import failures through the existing error overlay.
- A forced lazy-import failure displays **“Could not load the game runtime.”** and sets runtime status to `error` rather than leaving a silent canvas.
- In the final production profile, the menu requested only `index-CIo1GDh_.js`, `react-vendor-B-6-s73U.js`, and CSS. Entering Havenwood subsequently requested `GameRuntime-4ObRNe97.js`, `phaser-vendor-eL7LpAS9.js`, and the Havenwood WebP.
- Eira's portrait was **not requested before dialogue** and was requested after the real Eira interaction. It is a React dialogue asset, not part of the Phaser preload list.

### V1 — Havenwood far-background pilot

`public/assets/environments/verdant-reach/havenwood-far-runtime_v01.webp` is **960×540**, sRGB WebP without alpha, **28,984 bytes**. `AdventureScene.preload()` loads it and `EnvironmentFactory` draws it as a camera-fixed far layer behind the existing vector scenery. The separate source is **1376×768 RGB PNG**; the selected square Havenwood concept remains reference-only.

The normal browser scenario verifies HTTP 200, real movement, and visible rendering. Aborting the request retains the original vector far layer and a playable `ready` scene. No collision body, spawn, NPC schedule, quest, combat, camera-bound, or save-schema rule changed.

### V2 — Eira dialogue-portrait pilot

`public/assets/characters/npc/eira-portrait-runtime_v01.webp` is **232×284 RGB WebP**, **12,230 bytes**. `DialoguePortrait` loads it only for Eira's dialogue and restores her initial if the image errors. The normal scenario verifies HTTP 200, decoded `naturalWidth = 232`, `naturalHeight = 284`, and the real dialogue. The forced-failure scenario aborts both the Havenwood and portrait requests, then verifies the vector background, portrait initial **E**, and successful Eira dialogue without page errors.

Eira was assistant-proposed under general continuation authorization, not user-selected or final art/licence approved; this is a local experimental pilot, not release integration. The composited source is **928×1136 RGB PNG / 875,456 bytes**; the alpha processing source is **1024×1536 RGBA PNG / 2,714,306 bytes**. High-zoom inspection still shows minor segmentation/edge artefacts, so this is a scoped portrait pilot, not an approved final portrait or a sprite/animation asset. Generated-image licence and release permission remain **UNVERIFIED**.

A derived 96×96 world-sprite experiment was **rejected and removed from the runtime**: actual desktop/mobile captures showed Eira too dark and thin beside the player. Its preload/entity wiring and public runtime sprite files were removed. The current world NPC remains the original readable vector graybox. This rejected experiment is not counted as an integrated asset.

### Mobile layout

The shared `tests/e2e/layout.ts` assertion requires every visible HUD, enemy/boss roster, trial panel, and notification to use normal flow (`relative` or `static`) and end at or above the canvas top. It runs in the visual scenario, real mobile combat, and the unified route's real Shrine trial, Thornwarden, and Pulse states. Desktop overlays are unchanged.

The final production mobile sample measured viewport/scroll width **390/390**, canvas **374.4375×210.625 CSS px**, canvas top **214**, HUD bottom **207**, touch controls `display: flex`, and document height **844**. Status-rich combat/trial captures can produce a taller scrolling page; this is not claimed as a physical-device or safe-area certification.

### Existing acceptance retained

The final 19/19 suite includes creator/Eira quests, exploration and waystones, watchtower gears/mechanism, raised-platform note collection, mobile adventure, three-note turn-in, Kael/Mira/Orren branches, Orren trust progression, combat rewards, dodge/pause, mobile combat, health/knockout recovery, dedicated and unified chapter routes, foundation, persistence/recovery/deletion, and the three visual/loading scenarios.

The unified route starts from creator state and uses no teleport/state-mutation bypass. It covers all six maps, side quests, the real Shrine actions, ordered Roots puzzle, optional cache, checkpoint knockouts, all Thornwarden phases, Eira's conclusion, ending save/reload, and post-chapter travel. The verified ending remains the **first-chapter ending only**.

The 44 unit tests cover state validation/migration, saves, session updates, dialogue, quests, combat, Veyra, boss patterns, content references, input, bridge, interactions, and the new asset-catalog/file-header checks. The game-0.2.0 compatibility test still uses a **synthetic schema-2 envelope**, not a captured historical fixture.

## 3. Final production performance profile

A fresh Chromium **production-preview / Canvas** profile ran after the complete suite and included real creator, movement, Eira dialogue/portrait, journal, local save, and mobile layout. It is separate from the development baseline and is not a hardware WebGL, physical-mobile, long-session, or leak benchmark.

| Measurement | Final result |
|---|---|
| Navigation wall time to `networkidle` | **550 ms** |
| Navigation DOMContentLoaded / load | **49.8 ms / 49.9 ms** |
| Long tasks reported | One **67 ms** task |
| Four-second idle sample | **240 frame intervals**, average **16.666 ms**, p95 **16.80 ms**, max **16.80 ms**, none over 50 ms |
| Five-second movement sample with CPU profile | **300 frame intervals**, average **16.666 ms**, p95 **16.70 ms**, max **16.80 ms**, none over 50 ms |
| JS heap before / after short profile | **10,684,320 / 11,728,452 bytes**; delta **1,044,132 bytes** |
| Page errors / failed requests | **0 / 0** |

CPU sampling was predominantly `(idle)` and `(program)`; minification limits function-level attribution. The short heap delta is not a leak test or mobile memory budget. Different runs and development/production modes do not establish a causal rendering-speedup claim.

For reference, the historical development Canvas baseline had navigation wall time **1,065 ms**, one **62 ms** long task, and approximately **16.64 ms** average idle/movement frames. Both sampled environments held approximately 60 fps in this sandbox; the measured upgrade is deferred/chunked loading, not universally better rendering.

Exact machine-readable evidence and inspected captures were written to `test-results/final-production-profile.json`, `final-production-desktop.png`, `final-production-mobile.png`, and `final-production-eira-dialogue.png`. Playwright may clean `test-results` on later invocations.

## 4. Regressions fixed and retained

- Arcade world gravity remains the single owner; duplicate player gravity is not restored.
- Descending-only one-way collision and the corrected third-herb platform/takeoff route remain intact.
- Target-aware interaction IDs, active-frame delta timers, modal pausing, and late-command/lifecycle guards remain intact.
- HUD snapshots remain separate from slower position persistence; no state/teleport bypass was introduced.
- Notification containers do not intercept controls; only dismiss buttons accept pointer input.
- Small-screen HUD, rosters, trial instructions, prompts, and notifications no longer cover the canvas; explicit Left/Right touch labels remain.
- Dialogue advancement filters conditionally visible choices; completed Shrine status clears after awakening; chapter-completed Eira dialogue retains priority.
- Orren's repeat choice checks its once-only flag as well as trust.
- Enemy HP remains transient; player HP, checkpoints, defeat flags, boss story state, and rewards use schema-2 `GameSession` saves.
- Lazy-runtime errors, Havenwood vector fallback, and Eira portrait-initial fallback have explicit executed coverage.

## 5. Visual asset QC and current boundary

Three user-selected Visual Anchor references remain reference-only:

- **Aetherion map:** 1408×768 RGB PNG; baked-in labels prevent clean/localisable use and it is not playable data.
- **Havenwood concept:** 2048×2048 RGB PNG; square rather than 16:9 and not a verified side-scrolling/collision composition.
- **Neutral player:** 1408×768 RGB PNG; no alpha, modular layers, rig, origins, cells, or animation timing.

An additional Eira concept and the scoped V1/V2 derivatives are recorded with exact paths, bytes, processing, limitations, and **UNVERIFIED** licence/permission status in `docs/ASSET_MANIFEST.md`. Concept selection or generation is not technical acceptance or a release licence.

No production player/NPC/enemy/Thornwarden sprite sheets, animation sets, tilesets, Tiled exports, production UI icon/font package, Veyra effect files, or audio files exist. One Eira dialogue portrait and one Havenwood background do not constitute a complete production UI/environment/character set. Runtime-drawn graybox actors/effects and React/system-font UI remain in use.

## 6. Known issues and unverified scope

- Phaser vendor JavaScript remains **1,548.26 kB / 412.65 kB gzip**; total download/parse cost and target-device budgets remain open.
- Hardware-accelerated browsers, physical mobile devices, other browsers, long-session memory, and full WebGL gameplay remain unverified.
- The final profile covers Havenwood Canvas only; forest combat, Shrine effects, Roots, Thornwarden, repeated transitions, and production texture memory need comparable profiles.
- Whole-state `structuredClone`/validation, Graphics redraws, and React snapshot costs remain optimisation candidates until measured in larger scenes.
- Eira portrait edge/segmentation artefacts and all generated-image licences require review. The clean world map, 16:9 Havenwood composition, modular player rig, animation timing/origins/footprints, tileset references, and production UI/audio remain incomplete.
- Additional Signatures/awakening stages, Vows/Domains, advanced combinations, consumables, equipment combinations, mastery/rematches, dynamic weather/events, later regions, companions, rivals, Crownless Hunt, Uncrowned, full-story ending, endgame, and New Game Plus are not implemented.
- B1/B2/B3/B4 and the 29 full expansion features are not marked complete by these increments. Full balance, alternate solutions, replay permutations, and exhaustive dialogue combinations remain unverified.
- Saves are local IndexedDB saves, not cloud saves. Future content/settings need explicit migrations and real historical fixtures.

## 7. Next evidence required

1. Review/revise the Eira portrait artefacts and licence record; produce remaining NPC portraits one at a time, and correct the clean map/16:9 Havenwood references.
2. Approve the modular rig/compatibility matrix before world-sprite or animation production; require exact cells, alpha, origins, timing, and collision-footprint checks.
3. Profile combat/boss scenes, repeated transitions, state updates, texture memory, hardware WebGL, and representative physical mobile devices.
4. Implement real audio and production UI only with working assets, licences, controls, and error paths.
5. Preserve the current chapter route and rerun all five commands after every subsequent integration; never relabel first-chapter/graybox scope as full-game acceptance.
