# STICKVERSE — CURRENT IMPLEMENTATION STATUS

**Continuity date:** 2026-12-18  
**Package:** 0.4.0  
**Game / save:** `0.4.0-3d.4` / schema 4  
**State:** IN DEVELOPMENT — one default Babylon/Havok 3D vertical slice; not the complete game.

This is the current runtime boundary. Machine-generated JSON timestamps are preserved verbatim and are not a substitute for the continuity date. Older design/audit documents do not override this file.

## 1. Single runtime and approved deletion

| Route | Implementation | Save boundary | Status |
|---|---|---|---|
| Default `/` | React + strict TypeScript + Babylon.js 9.40.0 + Havok 1.3.14 | **3D schema 4**; earlier 3D schema-1/2/3 records migrate on load/list | Default and only supported game runtime |

There is no alternate 2D route. The Phaser runtime, legacy React screens/SVG preview, `public/assets/**`, legacy unit/browser suites, old Playwright config, and unused loader/video-muxer dependencies were removed. The old query flags are not supported route switches.

The deletion explicitly accepts the loss of the former six-map 2D chapter, its side quests, Thornwarden, chapter ending, and recovery coverage until equivalent 3D functionality exists. It does **not** establish 3D parity. See `docs/2D_REMOVAL.md`.

Earlier schema-1/2/3 migration concerns records in the existing **`stickverse-3d` IndexedDB database**. No converter for the deleted 2D game’s saves is provided, and deleting source files does not erase browser storage.

## 2. Verified 3D vertical-slice scope

- A lazy live 3D creator uses the gameplay rig factory for body proportions, skin/hair/eyes, clothing, accessories, markings, cosmetics, and starting weapons. The old SVG preview branch is gone.
- One procedural Havenwood scene includes seeded ground texture, static batching, collision boundaries, third-person camera, jumping, keyboard/mouse input, and equivalent touch actions.
- Eira provides the linear introduction and main-slice quest. Orren has introduction/repeat/trusted choices, persistent relationship memories, and **Orren’s unfinished road** journal record.
- Kael’s canon introduction and repeat dialogue persist without inventing his unimplemented repair quest. Mira’s observation choice persists respect/memory/journal state; her rest choice really restores health/focus/stamina and advances 30 minutes. Neither pickup/turn-in route is faked.
- One Briarling encounter supports weapon-dependent light/heavy damage, readable windup, hold-to-block, timed dodge, Verdant Pulse cost/cooldown/damage, knockout recovery, and quest-gated rewards. Early pre-Eira damage and duplicate defeat rewards are rejected.
- The waystone and root gate enforce real quest prerequisites. Gate completion requires walking across the threshold; the open-gate interaction gives an accurate instruction.
- A paused field journal shows the current objective and saved records. Unknown future record IDs are disclosed as unavailable.
- Manual local IndexedDB save/continue preserves appearance, position, resources, settings, quest flags, NPC metadata, journal IDs, play time, and world time. Migration does not automatically write back; explicit save writes schema 4.
- Original synthesized Web Audio ambience/effects unlock through real gestures. Mute is available in the desktop/pause UI. This is scoped synthesized audio, not a production music/SFX set.
- An eight-second deterministic cinematic supports seeking, play/pause, restoration of gameplay transforms/collision, and actual WebGL PNG capture. Repeated 2.4-second captures are byte-identical in the browser test. **No working video export is demonstrated.**
- Reduced motion, quality selection, resize/pixel-budget scaling, runtime diagnostics, and resource disposal are implemented. These do not constitute a full accessibility or device-certification programme.

## 3. Current verification boundary

- Strict TypeScript passes.
- **30/30 unit tests in 6 files** pass: state/quest/migration validation, IndexedDB store, ground texture, cinematic math, Orren, and Kael/Mira rules.
- **7/7 browser tests pass in 3.0 minutes**, all at default `/`: keyboard slice/save restoration; creator/staff/cosmetics; raw schema-2 migration + Orren/journal; Kael/Mira resource spend/rest/schema-4 reload; quest-gated block/dodge; deterministic cinematic/PNG/collision; and 390×844 touch/layout.
- Production build passes with **626 modules**. The emitted tree contains no Phaser, legacy-route, or deleted 2D asset references.
- Desktop and 390×844 captures were inspected for creator, gameplay, NPC dialogue, journal, combat, cinematic, and performance samples. These are Chromium/CDP results, not physical-device certification.

See `TESTING_REPORT.md` for exact evidence and current cinematic hashes.

## 4. Latest 3D performance evidence

All samples use npm-bundled Chromium 158.0.8127.0, WebGL 2, **SwiftShader software rendering**, a five-second warm-up, and five-second idle/moving samples. The current scene reports **216 meshes**. Run-to-run variance is significant.

| Mode | Desktop idle / moving | Mobile idle / moving | Page errors |
|---|---:|---:|---:|
| Vite development | 12.347 / 16.287 fps | 18.691 / 17.649 fps | 0 / 0 |
| Vite production preview | 14.225 / 16.362 fps | 19.431 / 20.961 fps | 0 / 0 |

Exact warm-up, render scale, active meshes, draw calls, and capture paths are in `docs/3D_PERFORMANCE_DYNAMIC_SCALING.json` and `docs/3D_PERFORMANCE_PRODUCTION_PREVIEW.json`.

These newer samples are lower than some older pre-NPC samples; no speedup is claimed. They do **not** establish hardware-accelerated performance, physical-mobile performance, other-browser compatibility, long-session memory behavior, or a release frame-rate budget.

## 5. Important unfinished work

1. **3D chapter content:** the other maps, Old Watchtower pickup/mechanism route, Whispering Forest gathering route, Kael/Mira rewards, Roots puzzle/checkpoints, Thornwarden, real first-chapter conclusion, and post-chapter travel are not implemented.
2. **Save hardening:** previous-known-good recovery, corrupt-save recovery UI, confirmed deletion UI, and automated backup policy remain unfinished. Validated migration is not a recovery system.
3. **Accessibility and input:** modal focus placement/trapping, full screen-reader audit, remapping, gamepad support, and non-Chromium/physical-device matrices remain open.
4. **Presentation:** procedural graybox art is not final production art. Full music/SFX, video export, production animation, licences, and release presentation are incomplete.
5. **Performance:** large lazy chunks and Havok WASM remain budget items. Current software-renderer results require investigation on representative hardware; combat/boss/long-session memory scenes are absent or unmeasured.
6. **Full game:** later regions, additional Signatures/Vows/Domains, companions, dynamic events, full-story ending, endgame, and New Game Plus remain unimplemented.

## 6. Next dependency-ordered increments

1. Build the real Old Watchtower gear route before offering Kael’s repair quest and reinforcement reward.
2. Build the real Whispering Forest silverleaf route before offering Mira’s gathering/turn-in quest and rewards.
3. Migrate remaining chapter maps, Roots/Thornwarden rules, and conclusion in small tested 3D increments; do not claim parity from dialogue alone.
4. Add 3D save recovery/deletion UI and browser corruption fixtures without weakening validation or earlier-3D-save compatibility.
5. Complete modal focus management and accessibility audit alongside each new overlay.
6. Re-run unit, default-route browser, build, capture inspection, and warmed performance sampling at every logical boundary; investigate the current software-renderer frame pacing before making performance claims.

No cloud save, full-milestone, full-game, production-readiness, hardware-certification, chapter-parity, or video-export claim is made.
