# REPOSITORY AUDIT

**Date:** 2026-12-18  
**Branch:** `arena/635d2597-stick-verse`  
**Merge base:** `2bf686d4e57f4d1a5c2e6582d73e7b72e0d92321`  
**Current state:** committed branch implementation; default `/` Babylon/Havok 3D only

This audit supersedes the earlier Phaser/React repository audit. Old file paths, chunk sizes, test totals, and “current” statements in historical documents are not current facts. See `../CURRENT_STATUS.md`, `../TECHNICAL_ARCHITECTURE.md`, and `2D_REMOVAL.md`.

## 1. Current inventory

- **21 source files** under `src/`: one app entry, three React components, three stylesheets, and the retained `game3d` state/core/input/dialogue/world/cinematic modules.
- **Six unit test files**, one seven-scenario browser spec, and one performance script under `tests/`.
- One Vite config, one Playwright WebGL config, strict TypeScript config, npm manifest/lockfile, and HTML entry.
- No `src/game/**`, legacy app/screens/SVG preview, `public/assets/**`, `tests/e2e/**`, or legacy Playwright config remains.
- Runtime visuals/audio are procedural; no external game-image/audio asset directory is required.

## 2. Runtime and routing

`src/app/main.tsx` lazy-loads only `Stickverse3D`. Default `/` is the sole supported route; there is no `LegacyApp`, Phaser entry, old query switch, or 2D fallback. React owns screens/overlays and store commands; `BabylonGameRuntime` owns real-time scene/transient state and applies persistent events to `GameState3D`.

The shared appearance model is `src/game3d/state/Appearance.ts`. Creator, live preview, gameplay rig, and save validation import it directly. The creator no longer has a `threeDimensional` branch or SVG preview dependency.

## 3. Dependency audit

Current direct runtime dependencies are Babylon core, Babylon Havok, React, and React DOM. Development tooling includes TypeScript, Vite, Vitest, Playwright, bundled Chromium, React/Vite typings/plugins, and fake IndexedDB.

Removed after import/reference audits:

- `phaser` and its Vite vendor group.
- Unused `@babylonjs/loaders`.
- Unused `webm-muxer`.

The clean lockfile/install contains none of those packages. The production build emits no Phaser/vendor or deleted 2D asset reference. Babylon core and Havok remain required; browser/performance packages remain required by their actual scripts.

## 4. State and persistence

`GameState3D.ts` is the authoritative schema-4 model at game version `0.4.0-3d.4`. It validates appearance, resources, position, play time, world flags/time, quest-stage consistency, NPC relationships/memories, journal IDs, and settings. `reduceGameEvent3D` prevents invalid quest sequence bypasses.

`SaveStore3D.ts` uses IndexedDB database `stickverse-3d`, store `saves`, and manual UI slot `autosave`. Earlier **3D** schema-1/2/3 records migrate on load/list without automatic write-back; explicit save writes schema 4. No deleted-2D save importer exists. Recovery UI, confirmed deletion UI, backups, and cloud saves remain open.

The schema-4 world clock starts at 480 minutes, is capped at 10,080, advances during play, and supports Mira’s real +30-minute rest with resource restoration.

## 5. Current verification

Final sequential command after the latest source/dependency changes:

```bash
npm run typecheck && npm test && npm run build && npm run test:e2e
```

Result: exit 0; **30/30 unit tests in 6 files (1.52 s)**, **7/7 default-route browser scenarios (3.0 min)**, and **626-module production build (612 ms)**. Strict typecheck passed directly and inside the build.

Fresh development/production performance samples completed with `pageErrors: []`; exact current values and limitations are in `PERFORMANCE_PLAN.md` and the two current JSON reports. Current software-renderer FPS is variable and lower than some older samples; no speedup or hardware certification is claimed.

## 6. Principal risks and next audit points

1. **Content gap:** only one Havenwood slice exists. Deleted six-map/side-quest/Thornwarden/ending/recovery coverage is not current 3D parity.
2. **NPC mechanics:** Kael/Mira dialogue/rest must not be mistaken for their absent pickup quests/rewards. Build real routes before exposing those controls.
3. **Performance:** current SwiftShader frame pacing, approximately 1.04 MB appearance chunk, 288 kB runtime chunk, and 2.09 MB Havok WASM need measured budgets/profile evidence.
4. **Persistence:** validated migration is not previous-known-good/corrupt-save recovery; UI deletion/backups/cloud policy remain incomplete.
5. **Accessibility/input:** modal focus trapping, screen readers, remapping, gamepad, other browsers, and physical devices remain unaudited.
6. **Presentation:** procedural graybox art/synthesized audio and deterministic PNGs are not final production assets, audible-output acceptance, or video export.
7. **Evidence hygiene:** ignored `test-results`/`.cache` captures may be cleaned; tracked JSON reports and exact final hashes are recorded in `../TESTING_REPORT.md`.

Re-audit imports, routes, dependencies, save schema, content status, and full verification after every logical increment. Do not revive deleted 2D totals or paths as current evidence.
