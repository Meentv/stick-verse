# STICKVERSE REPOSITORY AUDIT — VERDANT REACH PRODUCTION UPGRADE

**Audit date:** 2026-12-18  
**Game / save schema:** 0.3.0 / 2  
**Local branch:** `arena/635d2597-stick-verse`  
**Local HEAD:** `c8c552f534b70ea49e8fa60a6ba0483b3d4e1924` (`Build playable Verdant Reach chapter`)  
**Branch base:** `ffcf55016627203622162424302f11441ef7bd58`  
**Status:** IN DEVELOPMENT — playable graybox chapter; production upgrade not complete

## 1. Scope and method

This audit covers all **50 files / 4,818 lines** under `src/`, the application and game configuration, all unit/browser test files, the current documentation, the running Havenwood interface, and the asset inventory. It is an audit of the existing Phaser 4.3.0/React/TypeScript project, not a proposal to replace it.

The existing chapter and its working systems are the baseline to preserve. No engine migration, save-schema change, gameplay rewrite, or claim of full-game completion is authorized by this audit.

### Remote reconciliation

A fresh `git fetch origin --prune` and GitHub API inspection found:

- `origin/arena/635d2597-stick-verse` still points to local HEAD `c8c552f`.
- `origin/main` points to merge commit `90d274b8021941750fbdfc048719f0b1b968b39f`.
- PR #1 is recorded as **MERGED**, merged by GitHub user `Meentv`, with merge timestamp `2026-12-19T03:44:34Z` as reported by GitHub.
- The repository reports **public** visibility. No visibility change or assistant merge was performed during this audit.

The earlier Arena `pr_open` label and the live GitHub state differed; the fresh fetch/API result is the evidence used here. Continue working on the named local branch and do not infer permission to push, merge, or make the repository private.

## 2. Current architecture

| Area | Current implementation | Production implication |
|---|---|---|
| Application | React 19.3.1, TypeScript, Vite 8.4.4; `App.tsx` coordinates menu, creator, prototype, and adventure screens | Keep screen/session coordination; add loading boundaries without duplicating state |
| Engine | Phaser **4.3.0**, `Phaser.AUTO`, Arcade Physics, 960×540 logical scale with FIT | Preserve Phaser scenes, physics, camera, and renderer fallback |
| Runtime | `GameRuntime.ts` statically imports Phaser, Boot, TestChamber, and Adventure; constructs scenes eagerly | Primary startup/code-splitting boundary |
| Scene | `AdventureScene.ts` is 855 lines and owns map construction, actors, combat, interactions, transitions, persistence timing, and effects | Separate presentation/helpers incrementally; do not rewrite working rules |
| Content | Data catalogs for six maps, four NPCs, dialogue, quests, items, two normal enemies, and Thornwarden | Stable IDs and coordinates are compatibility boundaries |
| State | `GameSession` is authoritative; every update clones and validates the complete state | Measure and batch transient updates without weakening validation at trust boundaries |
| Saves | Versioned IndexedDB repository, schema 2, previous-known-good envelope, schema-1 appearance migration | Any new persisted field requires an explicit migration and fixture |
| Input | Central `ActionInput` maps keyboard/virtual actions; scene guards modal input and detaches on shutdown | Preserve real-input behavior, blur cleanup, and touch pointer capture |
| UI | React HUD, dialogue, journal, schematic map, settings, travel, ending, creator, and touch controls | Production UI must retain accessible names, focus, mobile layout, and real commands |
| Art | Runtime Graphics textures and geometric scenery; React SVG creator preview and schematic UI | Graybox is functional placeholder art, not an imported production asset set |
| Audio | Volume fields exist in state, but Settings explicitly says audio is not implemented; no audio files/graph were found | Do not describe volume fields as working audio; add a real Web Audio path before exposing audio controls |

## 3. Playable chapter and interface inventory

The current verified route is:

`Havenwood → Whispering Forest → Old Watchtower → First Resonance Shrine → Forgotten Roots → Thornwarden Arena → return to Eira → first-chapter ending`.

Implemented and covered by the existing suite include:

- Character creation with saved appearance choices and a modular SVG preview.
- Real Arcade movement, jumping, one-way platforms, camera follow, map exits, and waystone travel.
- Eira, Kael, Mira, and Orren schedules, branching dialogue, relationships, journal entries, and three side quests.
- Collectibles, watchtower investigation, shrine movement/attack/dodge trial, Verdant Pulse cost/cooldown/regeneration, resonance seals, ordered Leaf/Stone/Star puzzle, and optional root cache.
- Light/heavy attacks, block, dodge, telegraphed normal enemies, persistent one-time rewards, knockout recovery, and reusable checkpoints.
- Three-phase Thornwarden with named telegraphs, recovery openings, Pulse interruption/resistance, persistent boss rewards, post-boss dialogue, chapter ending, save/reload, and post-chapter travel.
- Desktop keyboard/pointer and 390×844 touch scenarios; local save, recovery, and deletion flows.

The ending is explicitly a **first-chapter ending**, not Aetherion’s full-story ending. Later regions, full-story resolution, additional Signatures/mastery, companions, rivals, Crownless Hunt, Uncrowned, endgame, and New Game Plus remain outside the verified chapter.

### Interface findings from fresh captures

- Desktop Havenwood is readable as a functional graybox, but its flat triangles, rectangles, simple actors, and large empty sky do not meet the proposed ink/textured production direction.
- At 390×844 the document had `scrollWidth = 390` (no horizontal overflow), touch controls displayed, and the canvas CSS size was approximately **374.4×210.6**. The game world and actors become very small beneath a dense HUD; this needs responsive composition/readability work, not merely a larger canvas.
- Interaction prompts and notifications were previously moved into normal mobile layout; retain that fix and recheck it after visual changes.
- Baseline dialogue portraits were initials/schematic panels; the current scoped Eira dialogue-portrait V2 pilot is recorded below and does not complete the cast/UI set. The world map remains an SVG schematic, and settings accurately disclose unimplemented audio/advanced systems.

## 4. Fresh baseline verification

All commands below were rerun during this audit before any production source edits.

| Check | Fresh result | Status |
|---|---|---|
| `npm run typecheck` | `tsc --noEmit` completed with no errors | PASS |
| `npm test` | **14 files / 42 tests passed**, Vitest duration **5.71 s** | PASS |
| `npm run test:e2e` | **16/16 Canvas scenarios passed in 6.9 min**, one worker | PASS |
| `npm run test:e2e:webgl` | **1/1 WebGL smoke passed in 6.2 s** | PASS — smoke only |
| `npm run build` | Strict typecheck and Vite build passed; **60 modules** transformed | PASS — chunk warning remains |
| JavaScript | **1,914.69 kB**, gzip **523.60 kB** | OPEN performance issue |
| CSS | **20.33 kB**, gzip **5.15 kB** | PASS |

The Canvas suite includes the continuous creator-to-ending route and dedicated chapter/combat/persistence/mobile scenarios. The WebGL command boots and checks renderer selection; it is not a full WebGL chapter playthrough. Software WebGL timing in this sandbox is not a hardware/mobile benchmark.

### Test inventory and limits

- Fourteen unit files cover state validation/migration, saves, session updates, dialogue, quests, combat, Veyra, boss patterns, content references, input, bridge, and interactions.
- Seven Canvas E2E files cover foundation, adventure, cast, chapter, combat, persistence, and the unified playthrough; one separate WebGL smoke file exists.
- Existing tests use real keyboard, pointer, or CDP touch input for gameplay routes; no teleport/state-mutation bypass is accepted for the unified route.
- The game-0.2.0 compatibility test uses a synthetic schema-2 envelope around current state, not a captured historical fixture. Add real fixtures before claiming broad backward compatibility.
- Browser coverage is bundled Chromium only. Other browsers, physical devices, accessibility/remapping, long-session memory, and full balance/replay permutations remain unverified.

## 5. Performance evidence and bottleneck register

### Measured browser profile

A one-off Chromium profile against the running Vite server captured Havenwood after real creator input:

- Navigation wall time to `networkidle`: **1,065 ms**; navigation `DOMContentLoaded` **623.8 ms**, load **636.7 ms** in the development server.
- One reported long task: **62 ms**.
- Four-second idle sample: **241 frames**, average **16.64 ms**, p95 **16.70 ms**, maximum **16.80 ms**, no frames over 50 ms.
- Four-second movement sample: **241 frames**, average **16.64 ms**, p95 **16.70 ms**, maximum **16.80 ms**, no frames over 50 ms.
- Five-second CPU-profile movement sample: **302 frames**, average **16.59 ms**, p95 **16.70 ms**, maximum **16.80 ms**.
- CPU samples included `GraphicsCanvasRenderer` (36 hits), React development JSX/runtime functions, and `GameSession.update`; this was a Canvas/development profile, not a production WebGL profile.
- JS heap sampled before/after the profile was **11,532,160 / 12,111,296 bytes**. This short sample is not a leak test or a mobile memory budget.
- No page errors occurred; desktop canvas was 960×540 internal resolution and the mobile layout had no horizontal overflow.

These results show that the sampled graybox Havenwood scene can hold approximately 60 fps in this environment. They do **not** prove that startup download/parse, combat scenes, production textures, WebGL, or physical mobile devices are performant.

### Prioritized bottlenecks and risks

1. **Eager monolithic JavaScript — measured build issue.** `App → GameCanvas → GameRuntime → Phaser/all scenes` puts the engine and all scene code in the initial graph. The 1.91 MB minified / 523.60 kB gzip bundle is the clearest measured production concern.
2. **Whole-state cloning/validation on frequent updates — code-derived risk, not proven dominant.** Position persistence runs about every 400 ms, Veyra synchronization about every 200 ms, and HUD bridge snapshots about every 80 ms; each `GameSession.update` uses `structuredClone` plus full validation and notifies subscribers. Profile before changing semantics.
3. **Graphics and per-frame presentation work — measured contributor, scene-dependent.** EnvironmentFactory creates many Graphics shapes and infinite tweens; enemy/boss health bars clear and redraw Graphics during updates; runtime textures are regenerated through Graphics. The CPU profile showed Canvas graphics work, but no evidence yet that it is the largest bottleneck in every scene.
4. **Eager scene/asset lifecycle — code-derived risk.** Boot and Adventure call runtime texture creation, scene construction is eager, and map restarts rebuild scenery/actors. Shared texture keys help some reuse, but asset loading, tween/listener cleanup, and map-specific memory need explicit budgets and tests.
5. **Mobile composition and rendering — observed interface issue.** The small scaled canvas, dense HUD, many touch buttons, antialiasing, and unscaled effects can hurt readability and fill rate even when desktop frame timing is stable.
6. **Save/input/audio/error paths — correctness and UX risks.** Saves must retain validation/recovery and migrations; input must not stick across blur/modal transitions; audio settings currently have no audio implementation; dynamic loading needs cancellation and visible failures rather than silent broken canvases.

## 6. Art specification and asset audit

### Verified current engine dimensions

- Logical Phaser viewport: **960×540**, FIT scaling.
- Map widths/heights: Havenwood 1920×540; Whispering Forest 2240×540; Old Watchtower 1600×540; Shrine 2000×540; Roots 2400×540; Arena 1400×540.
- Runtime player/NPC/normal-enemy textures: **64×64**; player collision body **28×56**; normal-enemy body **38×34**.
- Thornwarden texture: **96×96**; body **54×70**.
- Item textures: **32×32**; particle texture: **8×8**.
- Current maps use data-driven rectangle collision, not Tiled exports.

### Proposed targets — not yet engine facts

`docs/ART_BIBLE.md` proposes 32×32 environment tiles, 96×96 character cells, approximately 54–62 px visible character height, bottom-centre footprint origins, 1920×1080+ environment concepts, separate parallax layers, and clean/labelled map separation. These require a technical spike and approval before becoming production requirements.

### Asset status after the Visual Anchor batch

Before this phase there were zero imported concept illustrations, sprites/portraits, animation sheets, backgrounds, tilesets, Tiled exports, UI icon/font packages, Veyra effect assets, audio, and licence/manifest records. Three user-selected Visual Anchor PNGs and an additional Eira concept now exist under `public/assets/concepts/`; they are **reference images only**. Scoped V1 background and V2 Eira dialogue-portrait derivatives are recorded separately below and in `ASSET_MANIFEST.md`.

| Concept | Actual file facts | Inspection result / limitation |
|---|---|---|
| Aetherion world map | 1408×768, 8-bit RGB PNG, no alpha; 2,726,089 bytes | Ink/region composition is useful, but baked-in `VERDANT REACH`, `FROSTFALL`, `SOLARIS`, and `SKYREACH` labels violate the clean-map criterion. The Hollow is not clearly labelled. Not localisable, not a functional map, not playable data. |
| Havenwood environment | 2048×2048, 8-bit RGB PNG, no alpha; 5,545,353 bytes | Detailed inhabited village/reference value, but square rather than requested 16:9 and not a verified side-scrolling layer/collision composition. Needs recomposition, layer separation, and optimisation. |
| Neutral modular player | 1408×768, 8-bit RGB PNG, no alpha; 693,686 bytes | Single neutral front-view figure with a plain background; useful proportion/style reference only. No transparent runtime cells, modular layer files, rig, origins, or animation timing. |

A subsequent separate V1 export, `public/assets/environments/verdant-reach/havenwood-far-runtime_v01.webp`, is **960×540 / 28,984 bytes**, loaded behind the existing Havenwood vector scenery with fallback. It has scoped Chromium browser verification only; it is not a sprite, tileset, Tiled map, or complete production environment.

V2 adds `public/assets/characters/npc/eira-portrait-runtime_v01.webp`, **232×284 / 12,230 bytes**, as a React dialogue-only portrait with initial-E error fallback. Exact decode, real dialogue, forced fallback, lazy request timing, and final **44/44 units / 19/19 Canvas / 1/1 WebGL smoke** pass. High-zoom artefacts and licence remain open. A derived Eira world sprite failed actual readability QC and was removed; it is not an integrated asset.

User selection of an option is visual direction feedback, not technical acceptance or a verified release licence. See `ASSET_MANIFEST.md` for per-file status and `VISUAL_PRODUCTION_PLAN.md` for correction/production gates.

## 7. Implementation plan and first small task

The audit baseline above was captured before these edits. The first increments have since been implemented; final full-suite results are recorded separately in `TESTING_REPORT.md`.

1. **P1 — Lazy runtime boundary (first small task; implemented).** `GameCanvas` dynamically imports `GameRuntime`, cancels late completion, destroys constructed runtimes on cleanup, and exposes loading/import errors. Phaser architecture, gameplay coordinates, input mappings, and save schema are unchanged. Creator/prototype/adventure and forced-error checks pass in the final suite.
2. **V1 — One environment increment (implemented; VERIFIED only for scoped Chromium browser V1).** A separate **960×540 / 28,984-byte** Havenwood far-background WebP loads through Phaser behind the existing vector scenery, with fallback and no collision/spawn/NPC/quest/save changes. Desktop/mobile/production captures, final **44/44 units / 19/19 Canvas**, and movement/fallback checks pass; hardware mobile, full WebGL gameplay, and full production acceptance remain unverified.
3. **V2 — One dialogue-portrait increment (implemented; VERIFIED only for scoped Chromium dialogue use).** A **232×284 / 12,230-byte** Eira React WebP loads on dialogue and restores initial E on error. Exact decode, real dialogue, production lazy-request timing, and forced fallback pass. High-zoom artefacts/licence remain open. A derived world sprite failed readability QC and was removed.
4. **P2 — Measure then optimise (vendor split implemented; further profiling open).** Vite/Rolldown groups separate Phaser and React vendors; the latest build has no large-chunk warning. Profile state updates, Graphics redraws, scene restarts, texture memory, and mobile/WebGL scenes before further changes.
5. **Mobile readability increment (implemented; scoped browser verification).** Small-screen HUD/roster/trial/notification panels flow above the canvas; real combat, trial, boss, and Pulse assertions check normal flow/non-overlap. Status-rich layouts may scroll and physical-device/safe-area acceptance remains open.
6. **A2/A3 — Remaining character and animation pilots.** Review/revise Eira's portrait, produce other NPC portraits one at a time, and produce a modular player/NPC rig with limited animation only after proportion/origin/compatibility approval; verify every frame and collision footprint in game.
7. **A4+ — Remaining Verdant Reach kit.** Add tileset/Tiled prototype, other environment layers, enemies, Thornwarden, Veyra effects, production UI, and real audio in dependency order, with manifest and licence records.
8. **Final verification (completed for the current working tree).** All five required commands pass: strict typecheck, **44/44 units in 15 files**, **19/19 Canvas**, **1/1 WebGL smoke**, and build with no large-chunk warning. Actual visual integration/gameplay and the final production profile are recorded with remaining limitations in `TESTING_REPORT.md`.

No later region or full-game feature is implicitly approved by completing these increments.
