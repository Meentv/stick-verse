# 2D REMOVAL AND 3D-ONLY SCOPE RECORD

**Decision date:** 2026-12-18  
**Branch:** `arena/635d2597-stick-verse`  
**Current runtime:** default `/` — Babylon.js/Havok 3D only  
**Current save:** `0.4.0-3d.4` / schema 4

## Approved decision

The user explicitly selected **“Delete 2D now”** after being warned that this would remove the complete legacy six-map chapter, Thornwarden battle, chapter ending, and recovery coverage until equivalent 3D functionality exists. The chosen scope was to make the existing 3D slice the default and delete the legacy runtime, assets, and tests while retaining shared code actually needed by 3D.

This was not approval to claim full 3D parity. No further scope confirmation is required for the approved deletion.

## Removed implementation

- `src/game/**` Phaser runtime, maps, entities, quests, combat, dialogue, input, and legacy state.
- Legacy `App.tsx`, `AdventureUI.tsx`, `GameCanvas.tsx`, `MainMenu.tsx`, SVG `CharacterPreview.tsx`, and legacy-only styles.
- `public/assets/**`, including the former 2D concepts, sprites, portraits, backgrounds, and related asset files.
- `tests/e2e/**`, legacy unit suites, the Phaser WebGL smoke test, and `playwright.config.ts`.
- Phaser dependency/vendor configuration and the default/opt-in route switch in `src/app/main.tsx`.
- The 3D UI’s link back to a legacy route and the creator’s SVG-preview branch.
- Unused `@babylonjs/loaders` and `webm-muxer` dependencies found during the final import audit.

Dead legacy CSS hooks were removed. `src/styles/global.css` now contains only shared/reset/title-loading primitives used by the retained app.

## Retained and moved shared code

- `src/game3d/**`: Babylon/Havok runtime, procedural world, input, audio, cinematic, dialogue, state, and saves.
- Appearance model moved from the deleted legacy state tree to `src/game3d/state/Appearance.ts`; creator, preview, runtime, and save validation use it.
- `src/components/CharacterCreator.tsx`, `CharacterPreview3D.tsx`, and `Stickverse3D.tsx`, now without the SVG/legacy branches.
- Six 3D unit files, seven default-route browser scenarios in `tests/e2e-webgl/game3d.spec.ts`, and `tests/performance/game3d-performance.mjs`.
- Babylon core, Havok, React, Vite, TypeScript, Vitest, Playwright, and the actual performance-browser tooling.

## Functionality intentionally no longer available

The former 2D build’s playable Havenwood, Whispering Forest, Old Watchtower, First Resonance Shrine, Forgotten Roots, and Thornwarden Arena route is removed. Also absent are its side-quest pickups/turn-ins, waystone travel, Signature tutorial route, Roots puzzle/checkpoints, normal-enemy coverage, three-phase Thornwarden battle, first-chapter ending/post-chapter state, and legacy save recovery/deletion browser coverage.

The current 3D gate-slice `complete` objective is not a substitute for that chapter ending.

### Kael and Mira boundary

Earlier canon/reference values are preserved here only to prevent accidental fabrication:

- Kael’s former repair route targeted **2 `ancient-scrap`** and granted **maxHealth +10** plus 10 health.
- Mira’s former supplies route targeted **3 `silverleaf`** and granted experience/currency/travel rations.
- Former pickup IDs included `watchtower-scrap-1/2` and `forest-herb-1/2/3`.

Those routes, pickups, and rewards are **not implemented in current 3D**. Kael currently provides introduction/repeat dialogue without a repair quest. Mira currently provides a one-time observation/memory/journal branch and a real rest that restores health/focus/stamina and advances 30 minutes. No gathering or turn-in control is shown.

## Save compatibility consequence

Schema-1/2/3 migration applies only to earlier **3D** envelopes in the existing **`stickverse-3d` IndexedDB database**. Explicit saves now write schema 4 with `world.timeMinutes`.

There is no deleted-2D save importer/converter. Deleting source files does not erase browser IndexedDB data, but old 2D records are not loaded by this runtime. No playable 2D backup route is retained, and this document is not a claim that deleted files can be recovered from Git history.

## Verification at removal boundary

See `TESTING_REPORT.md` for the final executed command and exact evidence. The removal boundary requires:

- Strict typecheck and production build.
- All **30 current unit tests in 6 files**.
- All **7 current browser scenarios at default `/`**, including real Kael/Mira resource spending/rest and schema-4 reload.
- No Phaser, old route flags, or deleted 2D asset references in source or emitted build.
- Fresh development/production performance reports with their software-renderer limitations preserved.

Historical totals such as 68 unit tests or 20 Canvas scenarios referred to deleted coverage and must not be presented as current passes. Current passing tests do not establish chapter parity, full-game completion, hardware certification, audible-output acceptance, or video export.
