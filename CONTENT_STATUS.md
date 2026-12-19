# CONTENT STATUS

**Last updated:** 2026-12-18  
**Game / save schema:** 0.3.0 / 2  
**Overall project state:** IN DEVELOPMENT — playable graybox first-chapter route with a real chapter ending; full game not complete

## Status meanings

- **NOT STARTED:** No implementation or production work exists.
- **PLANNED:** Scope/dependencies are recorded; work has not begun.
- **IN DEVELOPMENT:** A foundational or partial implementation exists; full acceptance is incomplete.
- **TESTING:** Acceptance scenarios are being executed.
- **VERIFIED:** Documented acceptance criteria pass for the explicitly named scope only.
- **BLOCKED:** A named dependency prevents progress.

A scoped VERIFIED row is not a claim that its milestone, full feature, full story, or the full game is complete.

## 1. Current implementation snapshot

| Item | Status | Evidence / boundary |
|---|---|---|
| Vite/React/strict TypeScript application | VERIFIED | Typecheck and production build pass |
| Phaser 4.3.0 boot and scaling | VERIFIED | WebGL smoke and Canvas browser scenarios pass |
| A0 graybox movement/jump/collision/camera | VERIFIED | `tests/e2e/foundation.spec.ts` passes; separate prototype retained |
| Character creator and saved appearance | VERIFIED for current creator | Real-input creation and reload coverage; no cinematic arrival |
| Keyboard/touch action layer | VERIFIED for documented controls | Movement, jump, interact, menu, attack, heavy, dodge, block, and unlocked Pulse; remapping/controller absent |
| Six Verdant Reach graybox maps | VERIFIED for current graybox routes | Havenwood, Forest, Watchtower, Shrine, Roots, and Arena are playable; production tilemaps/art absent |
| NPC schedules and branching dialogue | IN DEVELOPMENT | Eira, Kael, Mira, Orren routes and post-chapter Eira state tested; full living world/arcs absent |
| Quests, inventory, relationships, journal | VERIFIED for current chapter route | Three side loops and the Awakening chain reach completion; readable entries and rewards persist; full inventory/arc systems absent |
| Basic enemy combat | VERIFIED for two current normal encounters | Moss-skitter and root-skitter gates/telegraphs/attacks/dodge/block/recovery/rewards pass; distinct full archetype system absent |
| Verdant Pulse and Resonance tutorial | VERIFIED for one Signature | Real jump/attack/dodge trial, cost/cooldown/regeneration, combat interruption, seals, touch input, and reload pass; other Signatures/stages/Vows/Domains absent |
| Dungeon puzzles and checkpoints | VERIFIED for current Roots/Arena scope | Clue, wrong-order reset, ordered solution, optional cache, reusable rest, real knockout recovery, and transient retry HP pass |
| Thornwarden | VERIFIED for current graybox boss | Introduction, three phases, named telegraphs, deterministic patterns, recovery openings, pulse interruption/resistance, retry, one-time reward, and no post-ending respawn pass; audio/rematch/full balance absent |
| Chapter conclusion and post-chapter state | VERIFIED for first chapter only | Return to Eira, completed quest/journal, ending panel, ending save/reload, post-chapter dialogue, and fast travel pass; no full-story ending |
| Versioned IndexedDB local saves | VERIFIED for schema-2 current state | Schema-1 migration, game-0.2.0 schema-2 compatibility, reload, corruption recovery, and deletion coverage |
| Production bundle optimization | IN DEVELOPMENT | 1,914.69 kB JavaScript chunk and large-chunk warning remain open |
| Images, sprite sheets, tilesets, Tiled maps, audio | NOT STARTED | Runtime graybox vector art and system fonts only |
| Later regions, full main story, endgame, NG+ | NOT STARTED / BLOCKED as documented | Frostfall, Solaris, Skyreach, The Hollow, full-story ending, mastery/endgame, and NG+ are absent |

## 2. Twenty-nine expansion features

Every feature retains its full design brief and acceptance anchor. Foundational code does not make a feature complete. **Zero of the 29 full expansion features is marked VERIFIED.**

| # | Feature | Implementation status | Current note |
|---:|---|---|---|
| 1 | Living NPC world | IN DEVELOPMENT | Four scheduled/dialogue NPCs and post-chapter Eira dialogue; full routines, reactions, and world simulation absent |
| 2 | Dynamic weather and environment | NOT STARTED | Save field exists; no weather runtime |
| 3 | Dynamic world events | NOT STARTED | Save field exists; no reusable event runtime |
| 4 | Hidden world secrets | IN DEVELOPMENT | One optional Pulse-opened root cache exists; full observation/discovery secret system absent |
| 5 | Companion system | NOT STARTED | No companion controller/party state |
| 6 | Relationship and trust system | IN DEVELOPMENT | Persistent scores/memories/effects and Orren’s reachable trust-3 branch; full consequences/arcs absent |
| 7 | Character story arcs | NOT STARTED | Full arcs not written or implemented |
| 8 | Companion exploration interactions | NOT STARTED | Depends on 1, 5, 9 |
| 9 | Character memory and journal | IN DEVELOPMENT | Journal entries/categories, quest completion, Signature/lore/boss/conclusion records exist; full memory rules absent |
| 10 | Advanced combat combinations | NOT STARTED | Basic light/heavy/dodge/block and one Pulse do not satisfy the full combination system |
| 11 | Enemy intelligence | IN DEVELOPMENT | Two normal skitter encounters and a separate boss controller; distinct perception/defense/retreat archetypes absent |
| 12 | Unique boss personalities | IN DEVELOPMENT | Thornwarden has an introduction, three phases, patterns, weakness, and story consequence; full personality/audio/rematch acceptance absent |
| 13 | Signature-specific combat | IN DEVELOPMENT | Verdant Pulse changes combat and gates through real cost/cooldown/counter rules; additional Signatures and matchups absent |
| 14 | Training and mastery | NOT STARTED | Shrine tutorial exists, but skill-based mastery challenges and recognition do not |
| 15 | Boss rematches | NOT STARTED | Knockout retry is not a cleared-boss rematch; no rematch rules or records |
| 16 | Optional legendary encounters | NOT STARTED | Normal optional creatures and Thornwarden are not a legendary encounter framework |
| 17 | Ability-gated exploration | IN DEVELOPMENT | Real Pulse main-route and optional-cache gates; wrong/early use and persistence tested; broader gate rules absent |
| 18 | Hidden exploration rewards | IN DEVELOPMENT | Optional root-memory tablet and journal reward persist; full hidden-reward rules absent |
| 19 | Environmental puzzles | IN DEVELOPMENT | Clue-supported ordered Leaf/Stone/Star seals with wrong-order recovery; broader puzzle system absent |
| 20 | Collectible lore | IN DEVELOPMENT | Field notes, root tablet, Signature/boss/conclusion journal lore exist; full collectible-lore system absent |
| 21 | Rare encounters | NOT STARTED | No dynamic-event framework |
| 22 | Personal ability development | NOT STARTED | One awakening exists; no specialisations or trade-off development |
| 23 | Multiple character builds | NOT STARTED | Starting weapons alter basic damage; no viable build system |
| 24 | Equipment combinations | NOT STARTED | Equipment fields and one weapon damage rule only |
| 25 | Cosmetic collection | IN DEVELOPMENT | Creator appearance is saved; unlocks/collection layers absent |
| 26 | Achievement and mastery system | NOT STARTED | No achievements or Aetherion Mastery |
| 27 | New Game Plus | BLOCKED | First-chapter completion is not full main-story completion; NG+ rules and distinct journey are absent |
| 28 | Accessibility and quality systems | IN DEVELOPMENT | Focus, responsive layouts, touch, non-colour telegraphs, effect settings, save recovery, and inspected mobile layouts; full audit absent |
| 29 | Post-launch content architecture | IN DEVELOPMENT | Typed catalogs, map/dialogue/boss/seal validation, stable IDs, schema-2 compatibility; production pipeline absent |

## 3. Original first-chapter requirements

| Requirement | Status | Current boundary |
|---|---|---|
| Character creator and saved appearance | VERIFIED for current creator | Name/appearance/starting weapon persist |
| Introductory cinematic and arrival | NOT STARTED | Creator confirmation enters the graybox directly |
| Movement, camera, collision and interaction | VERIFIED for current maps | Real-input routes, one-way platforms, target-aware interactions |
| Havenwood Village and playable map | IN DEVELOPMENT | Playable graybox, not production presentation |
| Eira, Kael, Mira, Orren and functional dialogue | IN DEVELOPMENT | Current branches/effects and post-chapter Eira tested; full arcs absent |
| Main story and side quests | VERIFIED for current chapter route | Awakening and all three current side quests complete in one continuous run; full main story absent |
| Forest exploration and environmental puzzles | VERIFIED for current graybox scope | Routes, notes, herbs, signal, ordered root puzzle, ability gates, and waystones pass |
| Enemies and basic combat | VERIFIED for current normal encounters | Two skitters plus separate Thornwarden boss; advanced combinations/archetypes absent |
| Veyra introduction and Signature discovery | VERIFIED for Verdant Pulse only | Story event, real tutorial, Resonance record, Q/touch runtime, limits, gates, and reload pass |
| Dungeon and Thornwarden boss | VERIFIED for current graybox scope | Roots/Arena maps, checkpoints, puzzle, three boss phases, retry, rewards, and post-boss state pass |
| Victory, chapter conclusion and rewards | VERIFIED for first-chapter ending only | Eira conclusion, ending panel, one-time rewards, save/reload, and post-chapter exploration pass |
| Functional save/load | VERIFIED for schema-2 current state | Local migration/compatibility/reload/recovery/deletion; future migrations remain required |

## 4. Documentation status

| Document | Status | Note |
|---|---|---|
| `GAME_BIBLE.md` | IN DEVELOPMENT | Creative baseline plus current continuity ledger |
| `TECHNICAL_ARCHITECTURE.md` | IN DEVELOPMENT | Documents current runtime and remaining proposed boundaries |
| `DEVELOPMENT_ROADMAP.md` | IN DEVELOPMENT | Historical base audit distinguished from current increments |
| `AI_TESTING_PROTOCOL.md` | IN DEVELOPMENT | Executed coverage plus full-feature acceptance plan |
| `TESTING_REPORT.md` | VERIFIED for recorded scope | 42 unit + 16 Canvas E2E + 1 WebGL smoke tests pass |
| `docs/ART_BIBLE.md` | IN DEVELOPMENT | Proposed direction; graybox is not final art |
| `docs/WORLD_MAP.md` | IN DEVELOPMENT | Design specification plus current graybox boundary |
| `docs/REGION_MAPS.md` | IN DEVELOPMENT | Verdant graybox route exists; later regional specifications remain unimplemented |
| `docs/ASSET_PRODUCTION_CHECKLIST.md` | PLANNED | No production asset batch produced |
| Later canon/database volumes | NOT STARTED | Must precede corresponding large content production |

## 5. Current section boundary

- **Implemented and scenario-tested:** A0 foundation; schema-2 local persistence; creator/appearance; six graybox maps; current NPC/dialogue/quest/journal/relationship routes; two normal encounters; Verdant Pulse and tutorial; ability gates; Roots puzzle/checkpoints; three-phase Thornwarden; first-chapter ending and post-chapter persistence.
- **Not marked complete:** B1, B2, B3, the overall B4 milestone, every full expansion feature, the full main story, and the full game. The current B4 gameplay route is verified only for its documented graybox scope.
- **Next major dependency:** remaining B3 cinematic/presentation work and B5 living-world foundation (weather, reusable events, deeper secrets/reactions), followed by stable later-region production. Full-story content must exist before a full-game playtest or endgame/NG+ acceptance can occur.
- **Unresolved:** Final art/audio production, additional Signature/Vow/Domain canon, full content schemas/migrations, device matrix, performance budget, later regions, full-story ending, endgame rules, and New Game Plus.
- **Verification:** 42 unit tests in 14 files, 16 Canvas browser scenarios, and 1 WebGL smoke scenario pass. See `TESTING_REPORT.md` for limits and the open bundle warning.
- **Full-game playtest:** NOT POSSIBLE yet. The complete current chapter was played continuously through its real ending; the absent later regions/full story cannot be played or counted as accepted.
