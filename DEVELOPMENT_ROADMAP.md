# DEVELOPMENT ROADMAP AND FEATURE DEPENDENCY MAP

**Status:** IN DEVELOPMENT — playable graybox first-chapter route; full game not complete  
**Date:** 2026-12-18  
**Game / save schema:** 0.3.0 / 2  
**Current branch:** `arena/635d2597-stick-verse`

## 1. Historical base-commit audit conclusion

> **Current-status warning:** Section 1 describes commit `ffcf55016627203622162424302f11441ef7bd58` before implementation. It is retained as an audit record, not the current repository state. The live boundary is in `CONTENT_STATUS.md` and section 9 below.

At that base commit, the repository had no existing STICKVERSE implementation and contained only a README. Consequently:

- **Already implemented:** none of the 29 expansion features; none of the original playable-game requirements.
- **Partially implemented:** none. A written design brief is not a partial software implementation.
- **Completely missing:** all 29 executable features, the technical foundation, all assets, all playable maps, and all tests.
- **Existing architecture conflicts:** none inside the codebase because no codebase exists.
- **Primary production risk:** attempting the full creative scope before proving the engine, state, save, and content foundations.

## 2. Feature-by-feature audit and earliest viable phase

Phases are defined in section 4. “Earliest” assumes prerequisites pass; it is not a promise that the feature will be finished then.

| # | Feature | Current executable state | Earliest phase | Principal dependencies |
|---:|---|---|---|---|
| 1 | Living NPC world | Partial: four scheduled/dialogue NPCs; full world missing | B | NPC data, schedules, world clock/state, dialogue, saves |
| 2 | Dynamic weather/environment | Missing | B | Region runtime, visual/audio layers, readable gameplay modifiers |
| 3 | Dynamic world events | Missing | A framework; B content | Event schema, world/quest state, notifications, saves |
| 4 | Hidden world secrets | Partial: optional Pulse-opened Roots cache; full discovery rules missing | B | Playable maps, discovery flags, rewards, journal/map rules |
| 5 | Companion system | Missing | B/C | NPC controller, party state, dialogue, selected quests |
| 6 | Relationship and trust | Partial: persistent scores/memories and dialogue effects | B | Character data, dialogue consequences, persistent state |
| 7 | Character story arcs | Missing | B design; C content | Character bible, quest/dialogue systems, story flags |
| 8 | Companion exploration interactions | Missing | C | 1, 5, 9; contextual triggers and bark rate limits |
| 9 | Character memory and journal | Partial: quest/lore/Signature/boss/conclusion entries and readable UI; full memory rules missing | B | Story/discovery state, journal UI, saves |
| 10 | Advanced combat combinations | Missing | B | Responsive basic combat, timing/recovery and input buffer rules |
| 11 | Enemy intelligence | Partial: two normal skitter encounters and separate boss controller; full archetypes missing | B | Enemy controller, perception, archetypes, fair telegraphs |
| 12 | Unique boss personalities | Partial: one graybox three-phase boss with patterns/weakness/story; audio/rematch/full balance missing | B | Boss framework, arena, phases, story and audio |
| 13 | Signature-specific combat | Partial: Verdant Pulse with resource/cooldown/gates/counter; other Signatures missing | C | Signature discovery, Veyra rules, combat and techniques |
| 14 | Training and mastery | Missing | C | Ability runtime, challenges, progression and rewards |
| 15 | Boss rematches | Missing | C | Verified boss, story-safe encounter state, records/rewards |
| 16 | Optional legendary encounters | Missing | C | Discovery rules, encounter framework, lore and rewards |
| 17 | Ability-gated exploration | Partial: tested Pulse main-route and optional-cache gates; broader rules missing | B | Movement abilities, collision/interaction gates, map journal |
| 18 | Hidden exploration rewards | Partial: optional root tablet/lore and one-time rewards; broader hidden rules missing | B | 4, 17; inventory, cosmetics/lore and one-time rewards |
| 19 | Environmental puzzles | Partial: mechanisms/exits and ordered Leaf/Stone/Star seals with clue/reset; full system missing | B | Interaction rules, Veyra disciplines, hints and accessibility |
| 20 | Collectible lore | Partial: field notes/root tablet/Signature/boss/conclusion journal lore; full system missing | B | Lore data, discovery state, inventory/journal UI |
| 21 | Rare encounters | Missing | C | 3; spawn conditions, persistence and missed-event rules |
| 22 | Personal ability development | Missing | C | 13; Signature specialisations and trade-off data |
| 23 | Multiple character builds | Missing | C | 13, 22, 24; viable combat/encounter tests |
| 24 | Equipment combinations | Missing | B/C | Inventory, equipment stats, comparisons and saves |
| 25 | Cosmetic collection | Partial: saved creator appearance; unlocks/collection missing | B/C | Character creator/render layers, unlocks and saves |
| 26 | Achievement and mastery | Missing | C | Reliable gameplay telemetry, challenges and journal/UI |
| 27 | New Game Plus | Missing; blocked | D | Completed main story, distinct save journey, migrations |
| 28 | Accessibility and quality | Partial: responsive/touch/focus/effect settings/recovery; audit missing | A–continuous | Application shell; applies to every subsequent milestone |
| 29 | Post-launch content architecture | Partial: typed catalogs/validation/schema-2 migration; pipeline missing | A principles; E hardening | Typed data, validators, stable IDs, save migrations |

## 3. Architecture decisions required before feature work

1. **Authoritative state:** one session model must own persistent player/world/quest/NPC/event state. Phaser owns transient physics; React renders interface snapshots.
2. **Content identity:** stable string IDs must be used in maps, dialogue, quests, items, events, and saves.
3. **Scene boundary:** region content loads and unloads by scene; persistent state survives transitions.
4. **Save boundary:** versioned IndexedDB data with validation, recovery, and migrations must precede complex quests and endgame state.
5. **Event boundary:** dynamic events need explicit prerequisites, start/end conditions, persistence, rewards, and missed-event behaviour.
6. **Art boundary:** concept art, cleaned animation sprites, tilemaps, and UI assets are separate deliverables with separate QC.
7. **Scope boundary:** later regions and the Crownless Hunt cannot block the first playable chapter.

See `TECHNICAL_ARCHITECTURE.md` for the full proposal and risks.

## 4. Recommended implementation order

### Phase A — Foundation and repeatable tests

**A0. Approved foundation spike**  
Bootstrap and prove a minimal interactive Phaser scene. This is the first small task in section 7.

**A1. State, persistence, and content validation**  
Versioned session model, IndexedDB repository, corrupt/missing-save handling, stable content IDs, schema validators, and save round-trip fixtures.

**A2. Interaction and interface foundation**  
Input actions, responsive canvas, React/Phaser bridge, pause, settings, dialogue presentation, and accessible menu behaviour.

**Exit criteria:** new game and load flows work; a save round trip preserves known state; corrupt saves fail safely; scene transitions do not duplicate state; browser smoke scenarios are repeatable.

### Phase B — Core experience and first chapter

**B1. Movement, interaction, and basic combat modules**  
Responsive controller, collision, camera, checkpoints, basic attacks, defence, dodge, damage, recovery, and simple readable enemies.  
**Current increment:** movement/interaction, normal encounters, and reusable Roots/Arena checkpoints are scenario-tested; the full B1 milestone is not marked complete.

**B2. Data-driven NPC, dialogue, quest, inventory, and journal foundations**  
Complete small loops rather than decorative screens. Include one-time rewards and persistent decisions.  
**Current increment:** three side loops, the current Awakening chain, and persistent effects pass; the complete foundation and full-story quest stages remain unfinished.

**B3. Havenwood vertical slice**  
Character creation, arrival, Eira introduction, Kael/Mira/Orren interactions, one main quest, one side quest, local saving, and original placeholder-free presentation approved for this slice.  
**Current increment:** creator, graybox arrival, cast interactions, side turn-ins, current main-quest conclusion, and saves pass; cinematic arrival and approved production presentation are absent. B3 is not marked complete.

**B4. Verdant Reach chapter**  
Forest routes, puzzles, ability-gated secrets, Veyra introduction, Signature awakening and tutorial, dungeon, Thornwarden phases, victory, conclusion, and post-boss state.  
**Current state:** current graybox gameplay route VERIFIED only for its documented scope—Verdant Pulse/tutorial, ability gates, Roots/Arena checkpoints, three boss phases, ending, reload, and post-chapter state. Production presentation, balancing, replay variations, and full milestone acceptance remain open; the overall B4 milestone is not marked complete.

**B5. Living-world foundation**  
Important NPC schedules, relationships, contextual journal entries, readable weather, reusable events, lore, and hidden rewards—only where they improve the established chapter.  
**Current state:** schedules/relationships/journal foundations and one optional root-lore reward exist; weather, reusable events, and broader hidden-reward rules remain unfinished.

**Exit criteria:** the complete first chapter can be played from creation to conclusion, saved/reloaded at supported checkpoints, and replayed without broken quest, boss, reward, or dialogue state.

### Phase C — System expansion and mastery

Advanced combinations, enemy archetypes, companions and personal quests, Signature specialisations, equipment combinations, training, achievements, rematches, rare/legendary encounters, and additional ability gates. Each feature gets its own acceptance scenario and save tests.

### Phase D — Regional and endgame production

Develop Frostfall, Solaris, Skyreach, and The Hollow only after the first chapter is stable. Complete main-story flow before Aetherion Mastery, post-game quests, rivals, the Uncrowned, and the Crownless Hunt. New Game Plus follows an approved carry-over/reset specification and migration tests.

### Phase E — Long-term expansion

Additional regional events, character stories, dungeons, encounters, cosmetics, balance updates, content-validation tooling, and save compatibility hardening.

## 5. Feature dependency map

```text
A0 Toolchain + Phaser spike
  └─ A1 Session state + saves + content validation
       ├─ A2 Input + React/Phaser UI + accessibility
       │    ├─ B1 Movement + interaction + basic combat
       │    │    ├─ B2 NPC + dialogue + quests + items + journal
       │    │    │    ├─ B3 Havenwood vertical slice
       │    │    │    │    └─ B4 Signature + dungeon + Thornwarden chapter
       │    │    │    │         ├─ B5 Schedules + weather + events + secrets
       │    │    │    │         │    ├─ C Companions + relationships + personal arcs
       │    │    │    │         │    ├─ C Puzzles + lore + rare encounters
       │    │    │    │         │    └─ C Rematches + legendary encounters
       │    │    │    │         └─ C Signature mastery + builds + achievements
       │    │    │    └─ B5 Living-world systems
       │    │    └─ B4 First chapter stabilization
       │    └─ C Equipment combinations + cosmetics
       └─ E Versioned content pipeline + save migrations

B4 Stable first chapter
  └─ Later regional production
       └─ Main-story completion
            └─ Aetherion Mastery + post-game quests
                 └─ Rival system + Crownless Hunt + Uncrowned
                      └─ Optional New Game Plus

A1/A2 Accessibility, performance, error handling and tests
  └─ Apply continuously to every phase
```

### Critical dependency rules

- Feature 3’s event framework precedes feature 21’s rare encounters and the Crownless Hunt.
- Features 5, 6, 8, and 9 share NPC/relationship/story state; they must not maintain separate relationship scores.
- Features 13, 22, 23, and 26 depend on real Signature techniques and observable challenge completion.
- Feature 15 depends on a verified original boss and must not rewrite story flags.
- Feature 27 is blocked until there is a main-story ending and a safe distinct-save design.
- Feature 29 is a continuing architectural constraint, not a late decorative document.

## 6. Acceptance-test plan overview

`AI_TESTING_PROTOCOL.md` contains the detailed matrix. Every feature needs:

1. A repeatable setup and player action.
2. An observable expected result.
3. Negative and boundary cases where relevant.
4. Save/reload verification for persistent state.
5. Regression checks for connected systems.
6. Actual results and defects recorded before status changes.

Core end-to-end scenarios cover new game, first quest, save/reload, dungeon entry/exit, boss defeat, equipment changes, ability unlock, world event, character quest, Crownless Hunt, and New Game Plus. The last two are currently **blocked**, not passed or failed.

## 7. FIRST SMALL DEVELOPMENT TASK — MILESTONE A0

**Title:** Bootable Phaser 4.3.0 foundation spike  
**State:** VERIFIED for the limited graybox scope (2026-12-18)  
**Purpose:** Prove the requested toolchain and a minimal real-time interaction loop before writing game content.

### Included scope

1. Create a minimal Vite + TypeScript + React project with deliberately pinned, compatibility-checked dependencies.
2. Install and inspect Phaser **4.3.0** typings/source for the exact APIs used.
3. Add a small modular game entry, Boot scene, and one prototype Test Chamber scene.
4. Render a clearly labelled **graybox prototype**, not final Havenwood artwork.
5. Implement keyboard movement, jumping, solid floors/walls, camera follow, and responsive resizing.
6. Add a minimal typed scene/session bridge without building the full save system.
7. Add typecheck/build/test commands and one repeatable browser smoke scenario for movement and collision.
8. Run the game, inspect actual behaviour, fix discovered problems, and record results.

### Explicit non-goals

- No character creator, NPCs, quests, combat, Signature, inventory, or world events.
- No IndexedDB save implementation yet; that is A1.
- No final artwork, generated sprite sheets, regional maps, audio, or later regions.
- No claim that the first chapter or any of the 29 features is complete.

### Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| A0-01 | Clean install, typecheck, production build, and automated tests complete without suppressed errors. |
| A0-02 | The app boots Phaser 4.3.0 and displays the prototype scene with loading/error feedback. |
| A0-03 | Keyboard movement and jumping respond through an input-action layer. |
| A0-04 | The player collides with floor/walls and cannot leave the test room through solid boundaries. |
| A0-05 | Camera follow and browser resizing preserve playability. |
| A0-06 | A repeatable browser scenario verifies boot, movement, jump, and collision. |
| A0-07 | Source is split into sensible app/game/scene/entity/input modules rather than one oversized file. |
| A0-08 | `TESTING_REPORT.md` records actual commands, browser/viewport, results, and remaining issues. |

### Authorization and current boundary

The user authorized continued autonomous development without further consent gates. A0, schema-2 persistence, the creator/adventure routes, Verdant Pulse, dungeon/checkpoint and boss routes, and the first-chapter ending are verified only for their recorded scopes in `TESTING_REPORT.md`. Work has not marked B1/B2/B3/B4 as complete milestones or the full game complete. Later regions, production art/audio, remaining story, and endgame features remain unfinished.

## 8. Milestone reporting rule

At each logical boundary record:

- Last completed section and actual verification evidence.
- Next section and its dependencies.
- Unresolved decisions and blocked features.
- New canon and continuity-ledger entries.
- Changed files and known regressions.

Work resumes from that record; it does not restart or silently relabel unfinished features.

## 9. Current verification and handoff — 2026-12-18

- **Latest evidence:** strict typecheck/build pass; 42 unit tests in 14 files; 16/16 Canvas browser scenarios; 1/1 WebGL smoke scenario. The production JavaScript chunk is 1,914.69 kB with an open warning.
- **Current playable boundary:** creator/saved appearance; six Verdant Reach graybox maps; NPC schedules/dialogue; three side quests and the current Awakening chain; collectibles/journal/relationships; locked exits/mechanisms; activated-waystone travel; keyboard/touch input; schema-2 save/load/migration/recovery; two normal encounters; Verdant Pulse/tutorial and gates; Roots/Arena checkpoints; three-phase Thornwarden; first-chapter ending and post-chapter persistence.
- **Combat boundary:** signal gates, !/named telegraphs, light/heavy attacks, dodge, block, persistent player HP/Veyra, transient enemy/boss HP and phase, real Roots/Arena knockout recovery, Verdant Pulse cost/cooldown/regeneration/interruption, boss recovery openings, and idempotent rewards are tested. Moss-skitter rewards remain exactly 25 XP / 5 marks / one skitter-fang. Additional Signatures and advanced combinations are absent.
- **Next major dependency:** remaining B3 cinematic/presentation acceptance and B5 living-world foundation (weather, reusable events, deeper secrets/reactions), followed by stable expansion and later-region production. Full-story content must exist before full-game/endgame/NG+ acceptance.
- **Still absent:** advanced combinations, consumables, equipment combinations, audio, production art/maps, later regions, companions, rivals, Crownless Hunt, Uncrowned, mastery/endgame, and New Game Plus.
- **Regression rule:** preserve the separate prototype, real-input routes, single-gravity/one-way fixes, target-aware interactions, cleanup guards, schema-2 recovery, and active-frame combat timers when continuing.
