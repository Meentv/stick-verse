# TECHNICAL ARCHITECTURE

**Status:** IN DEVELOPMENT — default Babylon/Havok 3D vertical slice only  
**Package / game / save:** 0.4.0 / `0.4.0-3d.4` / schema 4  
**Continuity date:** 2026-12-18

The authoritative scope is `CURRENT_STATUS.md`. This document describes the retained source tree, not the deleted Phaser/2D implementation.

## 1. Application entry and routing

`src/app/main.tsx` mounts one lazy-loaded `Stickverse3D` component at default `/`. It imports only global, creator, and 3D styles. There is no `LegacyApp`, route query switch, Phaser entry, or 2D fallback. Old `?game3d=1` and `?legacy=1` flags are not supported features.

Vite pins React and Babylon/Havok through npm. Development and preview bind `0.0.0.0` and allow the sandbox preview host. The production build currently separates React vendor, UI, creator/preview, runtime, and appearance chunks; Havok WASM is emitted as an asset.

## 2. Source map

```text
src/
  app/main.tsx                         sole application entry
  components/
    Stickverse3D.tsx                   screens, HUD, overlays, save commands, diagnostics
    CharacterCreator.tsx               lazy creator form
    CharacterPreview3D.tsx             live Babylon preview
  game3d/
    state/Appearance.ts                shared appearance options/defaults/types
    state/GameState3D.ts               authoritative persistent model, validation, migration
    state/SaveStore3D.ts               IndexedDB persistence
    core/BabylonGameRuntime.ts         scene runtime, combat, quest events, camera, cinematic
    core/RuntimeTypes3D.ts             runtime options/snapshots
    core/AudioSystem3D.ts              synthesized Web Audio graph
    input/InputController3D.ts         keyboard/pointer and virtual touch actions
    dialogue/orrenDialogue3D.ts        pure Orren choices/effects
    dialogue/havenwoodDialogue3D.ts    pure Kael/Mira choices/effects/rest
    world/HavenwoodEnvironment.ts      procedural scene, NPCs, enemy, waystone/gate
    world/modelFactory.ts              shared procedural mesh factory
    world/playerAppearance3D.ts        appearance-to-gameplay/preview rig
    world/groundTexture.ts             seeded RGBA ground texture
    cinematic/cinematicMath.ts         pure deterministic shot sampling
  styles/                              global, creator, and 3D-only styles
```

`public/assets/**`, `src/game/**`, the legacy React screens, SVG `CharacterPreview`, and legacy styles are deleted. Shared appearance code moved to `src/game3d/state/Appearance.ts`; creator and preview import that module directly.

## 3. Authority and data flow

- `GameState3D` is the persistent player/world/quest/NPC/journal/settings model.
- `BabylonGameRuntime` owns transient mode, physics bodies, enemy health, cooldowns, camera, interaction target, and cinematic time. It applies real gameplay events to persistent state.
- React renders runtime snapshots and sends user commands back to the runtime/store. It does not independently award quests, damage, relationship effects, or rewards.
- `InputController3D` maps real keyboard/pointer input and touch buttons to the same runtime actions. Browser acceptance uses observable diagnostics rather than test-only teleports or quest mutation.
- Pure dialogue modules clone state, reject hidden/stale choices, and make relationship/memory/journal/rest effects idempotent where required. The runtime applies only currently valid choices.

Runtime diagnostics are exposed on `data-testid="game3d-state"` for position, resources, quest stage, enemy state, cooldowns, NPC metadata, world time, renderer, scaling, and audio state. They are test/observability output, not a second authoritative state store.

## 4. Persistent model and quest rules

Schema 4 contains:

- Player appearance, health/focus/stamina, position/rotation, and play time.
- World flags for Eira, enemy defeat, waystone, gate entry, Orren, plus `timeMinutes`.
- Quest stage: `meet-eira` → `defeat-briar` → `awaken-stone` → `enter-gate` → `complete`.
- NPC relationship values/memories, unique journal IDs, mute, and reduced motion.

`reduceGameEvent3D` accepts only real gameplay events and derives quest stage from world flags. Validation rejects impossible flag sequences, mismatched stages, invalid positions/resources/relationships, duplicate memories/journal entries, and invalid world time.

The world clock starts at **480 minutes (08:00)**, is capped at **10,080 minutes (seven days)**, and advances during active play. Mira’s valid rest choice restores all three resources and adds 30 minutes with the same cap. This is a slice clock, not a calendar, weather, or NPC-schedule simulation.

The gate-slice `complete` objective means the Havenwood signal/route slice is complete. It is **not** the deleted first-chapter ending.

## 5. Save format and compatibility

`SaveStore3D` uses IndexedDB database **`stickverse-3d`**, version 1, object store **`saves`**, keyed by `slot`. The UI manually writes/reads the **`autosave`** slot; saving is not cloud persistence.

`createSaveEnvelope3D` detaches and validates state before writing schema 4 with game version `0.4.0-3d.4` and an ISO timestamp. Load/list migrate supported earlier **3D** records:

| Earlier 3D schema | Migration behavior |
|---|---|
| 1 | Supplies the appearance model while preserving an existing name and journey data |
| 2 | Preserves appearance/progress and supplies later NPC/journal/world defaults |
| 3 | Preserves relationship/journal data and supplies `world.timeMinutes` when absent |
| 4 | Validates and returns a detached current envelope |

Migration validates the result and does not automatically write it back. An explicit save writes schema 4. Unsupported/corrupt data throws a typed `SaveDataError3D`.

These migrations do **not** read or convert the deleted 2D game’s save database/format. Removing source does not erase existing browser IndexedDB data. The store has a `delete(slot)` method, but there is no confirmed deletion UI, previous-known-good recovery UI, automated backup policy, or complete corrupt-save recovery flow.

## 6. Rendering, physics, and input loop

`HavenwoodEnvironment` and the model/appearance factories construct procedural meshes and materials; no deleted image assets are required. Ground color variation is generated from a seeded texture. Static environment batching and render scaling are used, with software-renderer detection reducing quality/scaling.

Havok physics is initialized from the npm-packaged WASM URL. Gameplay steps run from the scene physics-step observables at a fixed 1/60-second step. Physics is disabled outside play mode, including dialogue/pause/cinematic transitions. The render loop updates visuals, cinematic playback, and roughly 10 Hz React snapshots.

The runtime disposes input, observers, audio, scene/engine resources, and resize handling on exit. Browser tests cover exit/re-entry and cinematic collision restoration; long-session leak certification remains open.

## 7. Audio and cinematic boundaries

`AudioSystem3D` synthesizes ambience/effects with Web Audio after a user gesture. Browser evidence checks AudioContext/ambient/mute diagnostics, not speaker output or production audio quality.

`cinematicMath.ts` samples an eight-second shot as a pure function of time. The runtime applies that sample to the same 3D scene, supports seek/play/pause/exit, restores gameplay transforms/collision, and captures the actual WebGL canvas as PNG. Repeated identical shot times are byte-identical in the tested Chromium/SwiftShader path. There is no working video export or claim of cross-hardware determinism.

## 8. Verification layout

- `tests/unit/*.test.ts`: six files covering state/quests/migration, store, ground texture, cinematic math, Orren, and Kael/Mira.
- `tests/e2e-webgl/game3d.spec.ts`: seven real-input Chromium/WebGL scenarios at default `/`.
- `tests/performance/game3d-performance.mjs`: development or production-preview desktop/mobile sampling with warm-up, diagnostics, captures, and page errors.
- `playwright.webgl.config.ts`: sole Playwright configuration; `npm run test:e2e` points to it.

Legacy unit tests, Canvas/2D browser tests, the old Playwright config, and Phaser smoke coverage are deleted, not skipped or renamed as passing 3D coverage.

## 9. Open technical risks

1. Current SwiftShader frame pacing is variable and lower than some older samples; representative hardware and longer sessions are unmeasured.
2. Large appearance/runtime chunks and Havok WASM still require download/parse/memory budgets.
3. Modal focus trapping, screen-reader behavior, remapping, gamepad, and non-Chromium matrices are incomplete.
4. Save recovery/deletion UI and real historical fixture breadth remain open.
5. Additional maps, pickups, quests, boss/checkpoint systems, and chapter conclusion require new 3D implementation; deleted 2D coverage is not evidence for them.
