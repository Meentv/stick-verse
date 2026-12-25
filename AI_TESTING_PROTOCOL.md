# AI TESTING PROTOCOL AND ACCEPTANCE PLAN

**Status:** IN DEVELOPMENT — default 3D slice only; full-game acceptance incomplete  
**Date:** 2026-12-18  
**Package / game / save:** 0.4.0 / `0.4.0-3d.4` / schema 4

**Result authority:** `TESTING_REPORT.md` and `CURRENT_STATUS.md`. Deleted Canvas/Phaser suites and their historical totals are not current evidence.

## 1. Required verification command

Run after the latest source/dependency change, without filtering out failures:

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
npm test
npm run build
npm run test:e2e
```

`npm run test:e2e` and `npm run test:e2e:webgl` both use `playwright.webgl.config.ts`; there is no legacy Playwright config or Canvas suite. Run performance separately so it does not contend with browser tests:

```bash
npm run test:performance:3d
npm run build
GAME3D_PERFORMANCE_MODE=production-preview npm run test:performance:3d
```

Use explicit `GAME3D_PERFORMANCE_OUTPUT` and `GAME3D_PERFORMANCE_FRAMES` paths when updating tracked reports. Keep `.cache`, `dist`, `test-results`, and browser binaries out of Git.

## 2. Verification principles

1. Test player behavior, not merely whether the app opens.
2. Use default `/` and the real running Babylon/Havok game for browser acceptance.
3. Use real keyboard, pointer, and CDP touch input. Diagnostics may synchronize assertions but must not teleport, award quests, or mutate combat state.
4. Raw IndexedDB fixtures are acceptable for migration tests; label them as fixtures and verify the subsequent real reload/runtime reconstruction.
5. Record command, result, browser/renderer, viewport, input method, setup, expected/actual behavior, and evidence.
6. Do not suppress page errors, delete resource-spent assertions, or alter game rules to make a test pass.
7. Fix input sequencing with observable state such as interaction ID, dialogue node, attack cooldown, or Pulse cooldown rather than arbitrary sleeps where practical.
8. Rerun the failing scenario and connected regressions after a fix, then the complete suite before updating final totals.
9. Mark a feature VERIFIED only for its explicit acceptance scope. Dialogue is not a pickup quest; a gate-slice objective is not a chapter ending.

## 3. Test levels

| Level | Current purpose | Examples |
|---|---|---|
| Unit | Pure rules and boundaries | Quest gates, damage table, schema validation/migration, store round trip, seeded texture, cinematic math, dialogue idempotence/rest cap |
| Browser | Real rendering and input | Movement, creator, NPC choices, combat, touch, save/reload, journal, cinematic PNG/collision |
| Persistence | Versioned local data | Earlier-3D schema fixtures, detached envelopes, explicit schema-4 write, reload reconstruction, missing/corrupt data |
| Performance | Short diagnostic samples | Warm-up, idle/moving frames, render scale, active meshes/draw calls, captures, page errors |
| Accessibility/device | Required future acceptance | Focus trapping, screen readers, remapping, gamepad, other browsers, physical devices, long sessions — not certified |

## 4. Current seven browser scenarios

| Scenario | Required observable acceptance |
|---|---|
| Keyboard vertical slice | Creator → Eira → real Briarling damage → Pulse waystone → gate crossing → manual save/exit/reload; audio/mute and pause/resume |
| Creator/appearance | Live preview options, staff damage, cosmetics, runtime rig reconstruction, persistent identity after reload |
| Orren/migration | Raw earlier-3D schema-2 fixture, default world clock, valid choices, stale-choice rejection, journal, explicit schema-4 save, full reloads |
| Kael/Mira | Real movement and Q/J/E resource spending; no fake repair/gathering controls; Mira lore/respect/journal; rest restores resources and adds 30 minutes; schema-4 reload |
| Quest/combat gates | Pre-Eira Pulse/blade cannot defeat the enemy; real dialogue unlock; telegraphed block mitigation and timed dodge use actual health/stamina |
| Cinematic | Deterministic seeks, actual PNG signature/bytes, repeated-frame equality, gameplay transform/collision restoration |
| Touch/layout | Real touch movement/actions/dialogue/journal at 390×844; visible UI remains inside the viewport |

The Kael/Mira scenario must first prove focus and stamina are below 100 after real actions, then prove rest returns them to 100. It must also compare world time before/after rest and inspect the stored/reloaded schema-4 clock. Do not weaken those assertions to hide input-timing defects.

## 5. Save and dialogue rules

- Test earlier **3D** schema-1/2/3 fixtures separately from current schema 4. Do not call them deleted-2D saves.
- Verify migration supplies only new defaults, preserves supported journey data, does not mutate the raw fixture, and does not auto-write back.
- Verify explicit save writes schema 4 and reload reconstructs appearance, position, resources, settings, quest, NPC metadata, journal, play time, and world time as applicable.
- Hidden/stale dialogue choices must not mutate state. Repeated memories/journal/rewards must not duplicate.
- Kael’s two-gear repair and Mira’s three-silverleaf gathering routes are absent. Tests must assert that no accept/turn-in control appears until real mechanics exist.
- Recovery UI, confirmed deletion UI, backups, cloud saves, and deleted-2D save conversion remain unimplemented; do not infer them from store methods or migration tests.

## 6. Visual, cinematic, audio, and performance evidence

- Inspect actual desktop/mobile PNGs for rendering, overflow, and overlay collisions. A successful screenshot command alone is not visual acceptance.
- For deterministic claims, capture the same shot time twice and compare bytes/hash. Record exact file sizes/hashes and renderer. Do not infer every-frame, cross-hardware, MP4/WAV, or production-cinematic acceptance.
- AudioContext/ambient/mute diagnostics prove graph state only, not audible speaker output.
- Record renderer, warm-up, viewport, frames, FPS/frame intervals, scaling, mesh/draw-call counts, capture paths, and page errors.
- Label SwiftShader results as software diagnostics. Do not claim hardware acceleration, physical-device performance, a production speedup, long-session stability, or a release budget.
- Compare new samples honestly with older ones; added NPCs and run variance can change results.

## 7. Defect and regression workflow

1. Reproduce and capture the smallest reliable setup.
2. Record expected/actual state, page errors, and relevant diagnostics/capture.
3. Fix the root cause without hiding errors or relaxing meaningful assertions.
4. Rerun the focused scenario and connected pure/browser tests.
5. Test save/reload, pause/dialogue transitions, and runtime disposal where relevant.
6. Run the complete required command and inspect new captures.
7. Update `TESTING_REPORT.md`, `CURRENT_STATUS.md`, and `CONTENT_STATUS.md` only from executed evidence.

## 8. Acceptance still not executed

Full 3D chapter parity; old six-map/side-quest/Thornwarden/ending routes; real Kael/Mira pickup rewards; previous-known-good/corrupt-save recovery UI; confirmed deletion UI; cloud saves; full modal/screen-reader/remapping/gamepad audit; other browsers and physical devices; hardware WebGL; long-session memory; production art/audio/licences; working video export; dedicated audible-output acceptance; later regions/full story/endgame/New Game Plus.

No full expansion feature, full chapter, full game, production readiness, or hardware certification is inferred from the current 30 unit tests and seven browser scenarios.
