# TESTING REPORT

**Project state:** IN DEVELOPMENT — default Babylon/Havok 3D vertical slice only; full chapter/game and production assets incomplete  
**Latest update:** 2026-12-18  
**Package / game / save:** 0.4.0 / `0.4.0-3d.4` / schema 4  
**Branch:** `arena/635d2597-stick-verse`  
**Merge base:** `2bf686d4e57f4d1a5c2e6582d73e7b72e0d92321` (latest `main` before this PR); the 3D-only implementation is committed on this branch.

## 1. Final clean verification

The following sequential command completed with exit code 0 on the final tree after the browser-timing stabilization:

```bash
npm run typecheck && npm test && npm run build && npx playwright test --config playwright.webgl.config.ts --repeat-each=2
```

A clean `npm ci --ignore-scripts --no-audit --no-fund` was also completed after updating the manifest/lockfile.

| Check | Actual final result | Status / boundary |
|---|---|---|
| Strict typecheck | `tsc --noEmit` completed without errors, including again inside `npm run build` | PASS |
| Unit tests | **6 files / 30 tests passed** | PASS — current 3D tests only |
| Default-route browser suite | **14/14 passed in 6.3 min**: two complete 7-scenario repetitions, one worker, all at `/` | PASS — Chromium/WebGL, not device certification |
| Production build | Vite **8.4.4**, **626 modules**, built in **631 ms** | PASS — no large-chunk warning emitted |
| Current CSS | `index-De5WdTYU.css`: **18.99 kB**, gzip **4.94 kB** | Recorded final build output |
| Removed-code audit | No Phaser, old route flags, deleted 2D asset URLs, `webm-muxer`, or `@babylonjs/loaders` references in source/tests/manifest/lockfile/`dist` | PASS |
| Removed packages | Phaser, `webm-muxer`, and `@babylonjs/loaders` directories absent after clean install | PASS |

Historical 68-unit/20-Canvas/Phaser-smoke totals referred to deleted coverage. They are not current results and are not included in the passes above.

## 2. Unit coverage

| File | Tests | Scope |
|---|---:|---|
| `tests/unit/GameState3D.test.ts` | 9 | Initial state, real quest-event ordering, invalid flags/positions/resources/relationships/journal/world time, schema-1/2/3 migration, detached schema-4 envelopes |
| `tests/unit/SaveStore3D.test.ts` | 4 | IndexedDB round trip/list/delete, missing/corrupt/unsupported data, migration without automatic write-back |
| `tests/unit/havenwoodDialogue3D.test.ts` | 5 | Kael introduction/no fake quest, Mira lore idempotence, real rest/resource restoration/+30 minutes/seven-day cap, stale/hidden choices |
| `tests/unit/orrenDialogue3D.test.ts` | 4 | Introduction/repeat/trusted choices, relationship/journal persistence, stale-choice and duplicate-effect rejection |
| `tests/unit/cinematicMath.test.ts` | 5 | Pure shot sampling, clamping, deterministic transforms, reduced-motion behavior |
| `tests/unit/groundTexture3D.test.ts` | 3 | Seeded repeatability, complete opaque RGBA data, restrained variation |

Schema-1/2/3 fixtures are earlier **3D** records. They are not deleted-2D save fixtures. Migration supplies new defaults, validates the result, preserves supported journey data, and does not mutate/write back the raw record automatically.

## 3. Final browser coverage and timings

| Scenario | Time range across final two repetitions | Real-input acceptance |
|---|---:|---|
| Keyboard vertical slice/save restoration | 35.0–36.3 s | Creator, Eira, enemy 72→46→28→10→0, Pulse waystone, gate crossing, save/exit/reload, audio/mute, pause/resume |
| Creator/appearance | 17.1–18.0 s | Live preview, proportions/colors/accessories/cosmetics, staff damage, runtime rig and persistent identity |
| Orren/schema-2 migration | 32.4–44.3 s | Raw earlier-3D fixture, world-clock default, valid/stale choices, trust/journal, explicit schema-4 save and full reloads |
| Kael/Mira resource/rest persistence | 32.2–34.5 s | Real movement/dialogue and Q/J/E spending, no fake quests, Mira lore/respect/journal, rest/+30 minutes, schema-4 save/reload |
| Quest gates/block/dodge | 19.4 s in both runs | Pre-Eira Pulse/blade cannot defeat enemy; real quest unlock; exact block mitigation and timed dodge |
| Deterministic cinematic | 18.8–21.5 s | Seek/play/pause, real PNGs, repeated-byte equality, gameplay transform/collision restoration |
| Touch/layout | 21.9–22.3 s | Real CDP touch movement/actions/dialogue/journal and 390×844 viewport containment |

All scenarios collected `pageerror` messages and ended with `errors: []`.

### Browser timing regression resolution

A pre-merge run intermittently pressed E after continuous movement had carried the player outside Eira's interaction radius. String-target movement now uses bounded 110 ms presses, releases the key, and waits for a fresh world-clock diagnostics snapshot before checking the target. The creator scenario then passed **3/3 focused repetitions**. No interaction radius or dialogue assertion was changed.

A later run read `data-health` before React had rendered the already-visible 96/100 health snapshot, while the notice correctly reported `Blocked · 4 damage`. The test now uses Playwright's retrying attribute assertion for the **same exact four-damage expectation**. The combat scenario passed **3/3 focused repetitions**, followed by **14/14** in the final two complete suite repetitions. Runtime combat mechanics were not changed. These results reduce the observed timing sensitivity but do not certify every browser, device, or long session.

### Kael/Mira regression resolution

An earlier focused run failed because Mira’s offer still showed focus 100 when the test expected resource spending. The resource-spent assertions were retained. The browser script now waits for observable Pulse and attack cooldowns before pressing E, then verifies focus/stamina below 100 before rest. The focused scenario passed in 29.9 s; the final two complete repetitions passed in 32.2 s and 34.5 s. This is evidence for the corrected input sequencing, not a claim that the earlier failure never occurred.

The scenario compares world time immediately before/after rest, permits normal active-play advancement with a tight tolerance, checks the stored schema-4 clock, and verifies it remains advanced after reload.

## 4. Deterministic cinematic evidence

Each final repetition captured 2.4 s → 8 s → 2.4 s and asserted byte equality. Both repetitions produced the same sizes and hashes. Exact artifacts are under `test-results/game3d-3D-cinematic-seeks--02ed6-restores-gameplay-collision/` and its `-repeat1` sibling:

| Capture | Bytes | SHA-256 |
|---|---:|---|
| `cinematic-2.4-first.png` | 89,988 | `bd27838de40a245674afb15110ba5c01fa67f9497edd127e7fea9537ad204d17` |
| `cinematic-2.4-second.png` | 89,988 | `bd27838de40a245674afb15110ba5c01fa67f9497edd127e7fea9537ad204d17` |
| `cinematic-5.8.png` | 102,547 | `cf0bc291c50d37f1b24b629c60058de424602e755a530ec486f330fc3afa7cef` |
| `cinematic-8.png` | 98,025 | `73af29116b3455d74eda406230c69cf137fde755e3b623ec99215529ac4246ae` |

Gate collision is disabled for the shot and restored after exit; player/enemy positions and Eira interaction are checked. This proves repeatability for the tested Chromium/SwiftShader shot and PNG path only. It does not prove every frame, cross-hardware determinism, six-shot presentation acceptance, video encoding/export, audible output, or production cinematic completion.

## 5. Current build outputs

Notable final outputs:

| Output | Minified/asset size | Gzip |
|---|---:|---:|
| `index-Bc_QF7bp.js` | 3.14 kB | 1.54 kB |
| `Stickverse3D-DGBoK5WV.js` | 36.36 kB | 11.57 kB |
| `CharacterCreator-J2DC0ZWz.js` | 8.76 kB | 3.11 kB |
| `CharacterPreview3D-BiHtUW1q.js` | 3.33 kB | 1.63 kB |
| `BabylonGameRuntime-CKui5Ljg.js` | 288.47 kB | 70.76 kB |
| `playerAppearance3D-B4dgVdrG.js` | 1,039.82 kB | 253.54 kB |
| `react-vendor-DsYxURy-.js` | 217.83 kB | 67.88 kB |
| `HavokPhysics-BqNY-4N9.wasm` | 2,094.56 kB | 668.98 kB |

No Phaser vendor or deleted 2D image asset is emitted. Lazy separation does not establish total download/parse cost or hardware/device budgets; the large appearance chunk and WASM remain open performance items.

## 6. Fresh warmed performance samples

Both reports use npm-bundled Chromium **158.0.8127.0**, WebGL 2, **SwiftShader**, five-second warm-up, five-second idle/moving samples, **216 meshes**, and `pageErrors: []`.

| Mode | Desktop idle / moving | Mobile idle / moving | Active meshes desktop/mobile | Evidence |
|---|---:|---:|---:|---|
| Vite development | **12.347 / 16.287 fps** | **18.691 / 17.649 fps** | 60 / 53 | `docs/3D_PERFORMANCE_DYNAMIC_SCALING.json` |
| Vite production preview | **14.225 / 16.362 fps** | **19.431 / 20.961 fps** | 60 / 53 | `docs/3D_PERFORMANCE_PRODUCTION_PREVIEW.json` |

Desktop render scale was approximately 2.633 (486×267); mobile was 1.5 (260×405). Exact warm-up, frame intervals, p95/max, scaling, draw calls, and capture paths remain in the JSON reports.

These newer values are lower than some older pre-NPC samples; no performance improvement is claimed. Short variable software-renderer samples do not establish hardware acceleration, physical-device performance, other-browser compatibility, long-session stability, or a release budget.

Inspected captures during this boundary included Kael’s offer, Mira’s spent-resource offer, Mira’s reloaded journal, and development/production desktop/mobile idle/movement frames. The retained 3D scene and UI rendered without a new desktop/mobile overflow or modal collision in those captures. This is scoped visual inspection, not full accessibility or device certification.

## 7. Evidence locations and retention

- Browser captures/attachments: `test-results/**` (ignored and may be cleaned by later Playwright runs).
- Performance captures: `.cache/stickverse/frames/3d-only-development/` and `.cache/stickverse/frames/3d-only-production/` (ignored).
- Tracked machine-readable performance reports: `docs/3D_PERFORMANCE_DYNAMIC_SCALING.json` and `docs/3D_PERFORMANCE_PRODUCTION_PREVIEW.json`.
- Removal/scope record: `docs/2D_REMOVAL.md`.

Machine-generated JSON timestamps are preserved verbatim; the project continuity date above governs documentation status.

## 8. Open acceptance and unverified scope

- Full 3D chapter parity, other maps/mechanisms, real Kael/Mira pickup quests/rewards, Roots/Thornwarden, first-chapter conclusion, and post-chapter travel.
- Previous-known-good/corrupt-save recovery UI, confirmed deletion UI, backups, cloud saves, and deleted-2D save conversion.
- Modal focus/screen-reader/remapping/gamepad audit, other browsers, physical devices, hardware WebGL, long-session memory, and release performance budgets.
- Production art/animation/music/SFX/licences, working video export, full cinematic acceptance, and dedicated audible-output testing.
- Later regions, additional Signatures/Vows/Domains, companions, dynamic events, full-story ending, endgame, and New Game Plus.

No deleted 2D coverage, full expansion feature, full chapter, full game, production readiness, hardware certification, chapter parity, or video export is claimed by this report.
