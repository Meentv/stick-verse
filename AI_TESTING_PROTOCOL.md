# AI TESTING PROTOCOL AND ACCEPTANCE PLAN

**Status:** IN DEVELOPMENT — current scoped suite passing; full-game acceptance incomplete  
**Date:** 2026-12-18  
**Game / save schema:** 0.3.0 / 2

> **Current result:** 42 unit tests in 14 files, 16/16 Canvas browser scenarios, and 1/1 WebGL smoke scenario pass. These verify the documented foundation, schema-2 saves, current graybox chapter route, Verdant Pulse, Roots/Arena checkpoints, Thornwarden phases, first-chapter ending, and post-chapter persistence. A planned or foundational test is not a passing test for a full feature, milestone, full story, or the full game.

## 1. Verification principles

1. Test player behaviour, not merely whether the app opens.
2. Use the real running game for integration and browser scenarios.
3. Record build/commit, date, browser, viewport, input method, setup, expected result, actual result, and evidence.
4. Do not suppress errors or alter game rules to make a test pass.
5. Test rewards exactly once, dialogue consequences, scene cleanup, and save/reload where relevant.
6. Run connected regression scenarios after fixes.
7. Mark a feature VERIFIED only when all its acceptance criteria pass and no blocking defect remains.

## 2. Test levels

| Level | Purpose | Examples |
|---|---|---|
| Unit | Pure rules and boundaries | Damage recovery, quest objectives, relationship thresholds, event prerequisites, equipment calculations, save validation |
| Integration | Cooperating systems | Dialogue choice → quest flag → NPC response → save; enemy defeat → reward → progression |
| Browser | Real rendering and input | Movement, collision, menus, touch targets, dialogue choices, boss telegraphs, resizing |
| Persistence | Versioned local data | Round trip, missing data, corrupt data, migration, backup recovery, New Game Plus isolation |
| Performance | Long-session behaviour | Region transitions, effect cleanup, audio cleanup, memory and frame pacing |
| Accessibility | Usable interaction | Keyboard focus, readable text, remapping, non-colour cues, effect/volume controls |

## 3. Core repeatable scenarios

| Scenario | High-level steps | Expected result | State |
|---|---|---|---|
| T-CORE-01 New game | Start new game; create character; confirm; arrive | Appearance and name persist; initial state is valid; arrival occurs once | PARTIAL — creator/direct graybox arrival passes; cinematic arrival absent |
| T-CORE-02 First quest | Meet quest giver; progress objectives; complete; reload | Objectives and rewards are correct; reward cannot be claimed twice | VERIFIED for current chapter quest route — all three side loops and the Awakening chain complete; full main story remains absent |
| T-CORE-03 Save/reload | Change meaningful state; save; reload; compare | Player, world, quests, items, discoveries and settings match supported checkpoint rules | VERIFIED for current schema-2/checkpoint scope — ending save/reload and post-chapter travel pass; future content remains untested |
| T-CORE-04 Corrupt/missing save | Load absent and malformed data | Clear recoverable error; no crash or silent data destruction | VERIFIED for current local-save scope |
| T-CORE-05 Dungeon | Enter, cross checkpoint, exit, re-enter | Correct spawn, persistent dungeon state, no duplicated entities/listeners | PARTIAL — Roots/Arena puzzle, rest, real knockout recovery, retry HP, re-entry and cleanup pass; broader dungeon variations absent |
| T-CORE-06 Boss | Trigger intro; test each phase; win; reload | Arena/music/UI behave correctly; phases transition; victory and rewards occur once | PARTIAL — graybox intro/UI, all three phases, real knockout/retry, one-time victory/reward, ending and reload/no-respawn pass; music/audio and rematches absent |
| T-CORE-07 Equipment | Equip/unequip items; compare stats; save/reload | Only real effects apply; comparisons match calculations; cosmetics have no hidden stats | NOT RUN — starting-weapon damage only; equip/compare UI absent |
| T-CORE-08 Ability | Earn ability; complete tutorial; use gate; reload | Unlock, cost/cooldown, animation and gate work; state persists | PARTIAL — Verdant Pulse story unlock, real Shrine tutorial, keyboard/touch use, cost/cooldown/regeneration, combat interruption, main/optional gates and reload pass; production animation and other Signatures absent |
| T-CORE-09 World event | Meet prerequisites; start/advance/end event; revisit | Notifications, participants, objectives, rewards and world changes remain consistent | NOT RUN — dynamic events absent |
| T-CORE-10 Character quest | Progress relationship and personal chain through turning point | Dialogue and outcomes reflect decisions; completion persists | PARTIAL — cast branches/effects pass; personal turning points absent |
| T-CORE-11 Crownless Hunt | Complete all seven phases and test major outcome choices | Investigation, rivals, final encounter and consequences persist without stuck states | NOT RUN — blocked by main story/endgame |
| T-CORE-12 New Game Plus | Finish story; start optional new journey; compare saves | Selected carry-over/reset rules work; original save remains intact | NOT RUN — blocked by main story/NG+ spec |

## 4. Twenty-nine-feature acceptance matrix

**Matrix rule:** States below refer to each **full feature's** acceptance anchor and negative/regression check. Foundational increments listed in section 5 do not flip a full feature to PASS. No full expansion feature is currently marked VERIFIED.

| # | Feature | Minimum acceptance anchor | Required negative/regression check | State |
|---:|---|---|---|---|
| 1 | Living NPC world | Important NPC follows approved schedule, travels validly, reacts to story, remembers selected interaction, returns to routine | Unavailable/event states do not strand NPCs; reload restores routine correctly | NOT RUN |
| 2 | Dynamic weather | Approved condition changes atmosphere and a documented gameplay/NPC/audio rule with advance readable cues | No unfair hidden platforming modifier; effects clean up on region exit | NOT RUN |
| 3 | Dynamic world events | Data-defined event starts/ends under prerequisites and applies participants, objectives, rewards and world changes once | Replay, missed-event and reload cases cannot duplicate rewards or stick permanently | NOT RUN |
| 4 | Hidden world secrets | Observation/interaction discovers a real passage, NPC, message, shrine or encounter and records it | Undiscovered secrets stay hidden; discovery/reward occurs once | NOT RUN |
| 5 | Companion system | Companion joins an approved quest, uses a defined ability, comments contextually and develops through a personal objective | Cannot block required play; dismissal/quest end cleans up companion state | NOT RUN |
| 6 | Relationship and trust | Meaningful choices change internal relationship state and later dialogue/consequences | Repeated same choice cannot farm unintended changes; save/reload preserves state | NOT RUN |
| 7 | Character story arcs | A personal chain reaches conflict, turning point and approved resolution with consequences | Alternative states do not contradict main-story flags | NOT RUN |
| 8 | Companion interactions | Context triggers relevant clue/boss/location dialogue with rate limiting and skip behaviour | Barks do not repeat excessively or interrupt critical input/cinematics | NOT RUN |
| 9 | Memory and journal | Conversations, decisions, lore, mysteries, quests and events appear in correct journal categories | Completed entries do not duplicate; unresolved entries remain accurate | NOT RUN |
| 10 | Advanced combinations | Timing, positioning, air and Veyra combinations produce defined outcomes with recovery windows | Mashing cannot bypass timing rules; inputs remain responsive | NOT RUN |
| 11 | Enemy intelligence | Distinct archetypes perceive visible actions, reposition/defend/retreat and telegraph attacks fairly | No hidden-input reading or impossible reactions; navigation cannot permanently stick | NOT RUN |
| 12 | Unique boss personalities | Boss intro, arena, patterns, phases, weakness, victory and story consequence match its specification | Phase/retry/reload cannot skip rewards or corrupt story state | NOT RUN |
| 13 | Signature combat | Each tested Signature changes tactics through real techniques, limits and counters | No Signature wins every matchup automatically; costs/cooldowns apply | NOT RUN |
| 14 | Training and mastery | Player completes skill-based exercises to unlock defined techniques or mastery recognition | Experience alone cannot satisfy demonstration requirements | NOT RUN |
| 15 | Boss rematches | Cleared boss can be rematched with selectable approved rules and records/rewards | Original story completion and original rewards remain unchanged | NOT RUN |
| 16 | Legendary encounters | Specific discovery leads to a distinct encounter with lore and meaningful reward | Unknown discovery cannot spawn it; one-time story rewards remain protected | NOT RUN |
| 17 | Ability-gated exploration | Locked route communicates requirement; earned ability opens it and reveals a real reward/route | Wrong ability fails clearly; sequence breaking does not corrupt progression | NOT RUN |
| 18 | Hidden rewards | Optional exploration grants real lore, cosmetic, material, upgrade, memory, quest or equipment | Reward is granted once and persists; inaccessible reward remains recoverable | NOT RUN |
| 19 | Environmental puzzles | Clues support a multi-step logical solution using established interactions | Hint/accessibility path works; invalid solutions give readable feedback without softlock | NOT RUN |
| 20 | Collectible lore | Discoverable records open readable entries and expand regional/historical context | Duplicates are handled; main story does not require unread optional lore | NOT RUN |
| 21 | Rare encounters | Defined world conditions spawn a real encounter with availability and consequence rules | Critical story content is not silently missed; reload does not duplicate it | NOT RUN |
| 22 | Ability development | Specialisation changes strengths and trade-offs in actual play | Respec/development rules cannot create invalid or unremovable states | NOT RUN |
| 23 | Multiple builds | At least two genuinely different approved builds complete comparable encounters viably | No hidden mandatory perfect combination; balance changes retain saves | NOT RUN |
| 24 | Equipment combinations | Properties, upgrades and any set bonus calculate correctly and are explained in comparison UI | Cosmetic items add no stats; equip/unequip never duplicates/loses items | NOT RUN |
| 25 | Cosmetic collection | Earned outfit/colour/accessory/title/effect visibly applies and persists | Cosmetics do not alter combat; incompatible layers are handled visibly | NOT RUN |
| 26 | Achievements/mastery | Meaningful exploration/combat/story/secret/character challenges unlock accurate recognition | Level alone cannot grant Aetherion Mastery; no duplicate rewards | NOT RUN |
| 27 | New Game Plus | Optional new journey applies approved carry-over/reset/difficulty/continuity rules | Original save remains unchanged; repeated cycles and migrations remain valid | NOT RUN — blocked |
| 28 | Accessibility/quality | Volume, text, input, pause, loading, recovery, effects and responsive layouts work as advertised | Unsupported platforms are not claimed; focus and errors remain usable | NOT RUN |
| 29 | Content architecture | Add a small valid quest/NPC/encounter/cosmetic through data without rewriting controllers | Invalid content fails validation; old saves migrate without ID corruption | NOT RUN |

## 5. Currently executed suite

```bash
npm run typecheck
npm test                 # 14 files / 42 tests
npm run build            # passes; large-Phaser-chunk warning remains
npm run test:e2e         # 16 / 16 Canvas scenarios
npm run test:e2e:webgl   # 1 / 1 WebGL smoke scenario
```

| File | Passing scenarios | Real-input acceptance scope |
|---|---:|---|
| `tests/e2e/foundation.spec.ts` | 1 | Separate prototype boot, movement, jump, collision, camera, resize |
| `tests/e2e/persistence.spec.ts` | 2 | Prototype save/reload, previous-known-good recovery, confirmed deletion |
| `tests/e2e/adventure.spec.ts` | 6 | Creator/Eira, exploration/waystone, watchtower, forest jumping, touch, three-note turn-in/reload |
| `tests/e2e/cast.spec.ts` | 1 | Kael/Mira/Orren branches, journal/relationship effects and persistence |
| `tests/e2e/combat.spec.ts` | 4 | Gate/telegraph/guard/light/heavy/reward idempotence; dodge/pause; touch combat; health persistence/transient enemy HP/knockout |
| `tests/e2e/chapter.spec.ts` | 1 | Continuous dedicated chapter: wrong seal order, Pulse retry cost, three boss phases, ending, saved completion, reload and no boss respawn |
| `tests/e2e/playthrough.spec.ts` | 1 | Unified creator-to-ending route with all current side/main content, Orren trust-2 → trust-3 dialogue, real touch Pulse, both checkpoint knockouts, boss retry, ending save/reload, post-chapter travel and no respawns |
| `tests/e2e-webgl/webgl.spec.ts` | 1 | Phaser AUTO boots through WebGL when available |

Desktop scenarios use 1280 × 800; mobile scenarios use 390 × 844 and real touch events. Routes walk, jump, talk, collect, fight, save, and reload through player input. Snapshot data attributes synchronize assertions; they do not teleport the player or mutate quest/combat state.

The original A0 acceptance anchors remain in `DEVELOPMENT_ROADMAP.md` section 7: pinned stack, Phaser boot, keyboard movement/jump, solid collision, camera/resize, repeatable browser smoke, modular source, and recorded results. A0 evidence does not verify adventure content beyond its limited prototype scope. Exact current results and defects are in `TESTING_REPORT.md`.

## 6. Defect and regression workflow

1. Reproduce and capture the smallest reliable setup.
2. Record severity, affected feature IDs, expected/actual behaviour, and console output.
3. Fix the root cause without hiding errors.
4. Rerun the failing scenario and connected regressions.
5. Test save/reload and scene re-entry where state or entities are involved.
6. Update feature status only from evidence.
7. Add unresolved issues to `TESTING_REPORT.md` and `CONTENT_STATUS.md`.

## 7. Current result and remaining evidence

**Executed and passing:** strict typecheck/build; 42 unit tests; 16 Canvas browser scenarios covering the separate foundation/persistence prototype, creator/adventure/cast/combat routes, dedicated chapter route, and unified creator-to-ending route with checkpoint knockouts, boss retry, mobile Pulse, ending save/reload, and post-chapter travel; 1 WebGL smoke scenario. The dodge/pause scenario passed three consecutive focused runs after delta-timer correction.

**Partially executed:** new game/arrival, current main and side quests, save/checkpoint coverage, normal enemies, Verdant Pulse, Roots/Arena dungeon route, graybox Thornwarden phases, first-chapter conclusion, equipment effects, character relationships, accessibility, and content architecture. Their current scopes are documented in `CONTENT_STATUS.md`; full acceptance remains open.

**Not executed because content is absent:** boss music/audio and rematches, equip/unequip comparison, additional Signatures/Vows/Domains, dynamic world events, weather, companions, production asset import, later regions, full-story ending, Crownless Hunt, Uncrowned, mastery/endgame, and New Game Plus.

**Still required:** other browsers and physical devices, full accessibility/remapping audit, long-session performance/memory testing, hardware frame pacing, production art/audio QC, broader replay/balance permutations, future save migrations, and connected regression runs for every new chapter system. The **current graybox first-chapter gameplay route and its real chapter ending are verified for their documented scope**; no full B1/B2/B3/B4 milestone, full expansion feature, full-story ending, endgame, or full-game completion is inferred from these passes.
