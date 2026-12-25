# DEVELOPMENT ROADMAP AND FEATURE DEPENDENCY MAP

**Status:** IN DEVELOPMENT — default Babylon/Havok 3D vertical slice only  
**Date:** 2026-12-18  
**Package / game / save:** 0.4.0 / `0.4.0-3d.4` / schema 4  
**Branch:** `arena/635d2597-stick-verse`

The authoritative implemented boundary is `CURRENT_STATUS.md`; creative canon is `GAME_BIBLE.md`. Earlier Phaser/Godot milestones in old audits are superseded history, not current tasks or available runtimes.

## Current stage

| Stage | Current state | Evidence / remaining boundary |
|---|---|---|
| Web toolchain and default route | VERIFIED for scoped foundation | `/` lazy-loads one Babylon/Havok runtime; strict typecheck/build and real Chromium WebGL 2 input pass |
| Original 3D foundation | IN DEVELOPMENT | One modular Havenwood scene, shared appearance rig, movement/jump/camera/collision/touch and disposal pass; visual/device acceptance open |
| Playable RPG vertical slice | VERIFIED only for documented narrow scope | Eira, Orren, Kael/Mira scoped dialogue/rest, one Briarling, combat/gate, schema-4 saves and reload pass; not chapter completion |
| Deterministic cinematic draft | IN DEVELOPMENT | Eight-second seek/play/restore and repeated-PNG determinism pass; full presentation, audio acceptance, and video export unfinished |
| 2D removal | IMPLEMENTED | Phaser/2D runtime, assets, tests, route switch, and unused dependencies removed by explicit user decision |
| 3D chapter parity | NOT ACHIEVED | Other maps, real Kael/Mira pickup quests/rewards, Roots/Thornwarden, chapter ending, and equivalent recovery coverage remain |
| Web completion / native PC phase | NOT STARTED | Requires content, accessibility, save recovery, hardware/device, long-session, production asset, and release acceptance |

## Dependency-ordered next increments

### 1. Complete real NPC mechanics before offering their quests

- **Old Watchtower route:** implement traversable 3D geometry/collision, two real ancient-gear pickups, persistence, and interaction targets. Only then offer Kael’s repair choice and implement the one-time max-health/health reinforcement reward.
- **Whispering Forest route:** implement the real three-silverleaf pickup route, inventory/progress persistence, and turn-in. Only then offer Mira’s gathering choice and implement its actual experience/currency/travel-ration rewards.
- Keep hidden/stale choice rejection, idempotent rewards, schema validation/migration, and real-input reload tests at each step. Dialogue alone must not mark these quests complete.

### 2. Rebuild chapter functionality natively in 3D

Implement the remaining maps and transitions, watchtower mechanisms, forest exploration, Roots puzzle/checkpoints, normal encounters, Thornwarden phases/retry/rewards, Eira’s real chapter conclusion, and post-chapter travel in small vertical increments. The deleted 2D implementation is not a current fallback or evidence of 3D parity.

Each increment needs pure rule tests where practical, default-route browser coverage, save/reload fixtures, inspected desktop/mobile captures, and an explicit statement of what remains absent.

### 3. Harden persistence

Add previous-known-good and corrupt-save recovery UI, confirmed deletion, backup policy, and broader real historical fixtures. Preserve earlier-3D schema-1/2/3 migration and schema-4 validation. Define separately whether any deleted-2D save import is desired; none exists now.

### 4. Complete cross-cutting acceptance

- Modal focus placement/trapping, keyboard/screen-reader audit, remapping, gamepad, and readable non-color cues.
- Other browsers, hardware WebGL, representative physical devices, safe areas, long-session memory, and repeated scene transitions.
- Investigate current SwiftShader frame pacing and large chunks/WASM; establish measured release budgets rather than claiming the short samples certify performance.
- Production art/animation/audio and licences, full cinematic presentation, working video export, and dedicated audible-output acceptance.

### 5. Later game scope

Later regions, additional Signatures/Vows/Domains, companions, dynamic weather/events, character arcs, full-story ending, Crownless Hunt/Uncrowned, mastery/endgame, and New Game Plus remain dependent on approved canon and the preceding foundations. None is marked complete by the current slice.

## Standing definition of done

1. The control changes real runtime/state behavior; no fictional quest/reward button.
2. Persistent effects validate, migrate, save, and reload without duplication.
3. Real keyboard/pointer/touch paths and negative/sequence-breaking cases pass as applicable.
4. Strict typecheck, all current unit tests, all seven default-route browser scenarios, and production build pass after the latest source change.
5. Captures are inspected; performance/audio/cinematic claims stay within their actual evidence.
6. `CURRENT_STATUS.md`, `CONTENT_STATUS.md`, `TESTING_REPORT.md`, and the continuity ledger are reconciled without reviving deleted 2D routes or totals.
