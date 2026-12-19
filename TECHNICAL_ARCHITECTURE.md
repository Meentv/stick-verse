# TECHNICAL ARCHITECTURE — CURRENT BASELINE

**Status:** IN DEVELOPMENT — playable graybox first-chapter route; full game not complete  
**Audit date:** 2026-12-18  
**Game / save schema:** 0.3.0 / 2

## 1. Installed and verified environment

- Runtime: Phaser **4.3.0**, React **19.3.1**, React DOM **19.3.1**, strict TypeScript **5.9.3**, Vite **8.4.4**.
- Tests: Vitest **5.1.2**, Playwright **1.66.1**, npm-bundled Chromium 158, `fake-indexeddb` 6.2.5.
- Package manifest and lockfile are present; game and package versions are **0.3.0**.
- Node in the recorded environment: `v22.22.3`; npm: `10.9.8`.
- Phaser APIs used by the project are compiled against the installed 4.3.0 typings and exercised in Chromium. Phaser 3 examples are not treated as authoritative.

## 2. Architectural goals

1. Keep real-time gameplay in Phaser and surrounding menus in React.
2. Separate typed content data from controllers and pure rules.
3. Maintain one authoritative session state with explicit ownership.
4. Load only the active graybox region and runtime-drawn shared assets.
5. Make quests, NPCs, dialogue, items, enemies, seals, checkpoints, and maps data-driven where practical.
6. Support versioned local saves with explicit migration and safe recovery.
7. Make player scenarios reproducible through real keyboard/pointer/touch input.
8. Keep scenes, controllers, state, save code, and interface modules separate.

## 3. Current source structure

```text
src/
  app/                 React entry and screen/session coordination
  components/          Creator, menus, canvas, HUD, dialogue and panel views
  game/
    core/              Game configuration, RuntimeTypes, GameBridge, GameRuntime, textures
    scenes/            BootScene, AdventureScene, TestChamberScene
    entities/          Player, NpcEntity, EnemyEntity, ThornwardenEntity
    input/             ActionInput keyboard/virtual-action mapping
    combat/            Pure damage, player-health, defeat and reward rules
    veyra/             Verdant Pulse cost/cooldown/regeneration and awakening rules
    boss/              Pure Thornwarden phase/pattern/damage rules
    world/             Map types, environment construction, interaction selection
    data/              Maps, NPCs, enemies, boss, items, quests and dialogue records
    dialogue/          Dialogue rules and Phaser/React controller
    quests/            Quest types and progression/reward rules
    state/             GameState schema and authoritative GameSession
    save/              IndexedDB SaveRepository, validation, migration and recovery
  styles/
tests/
  unit/
  e2e/
  e2e-webgl/
docs/                  Creative and production specifications
public/
```

Production Tiled maps, additional ability controllers, audio controllers, companion systems, later-region scenes, and endgame modules do not yet exist. Their absence is status information, not a claim that the proposed full architecture is implemented.

## 4. Runtime responsibilities

### Phaser

Owns the canvas, active scenes, Arcade Physics, camera, entity movement, collision, real-time action consumption, region-scoped runtime textures, and gameplay effects. `AdventureScene` interprets map data and emits typed snapshots rather than manipulating React components directly.

### React

Owns the main menu, character creation, inventory, journal, schematic map, settings, dialogue presentation, save/load screens, chapter-ending panel, and accessibility overlays. Views subscribe to `GameBridge` and `GameSession` with `useSyncExternalStore` and send intentional typed commands back to the runtime.

The interaction prompt and notifications participate in the adventure layout rather than fixed layers that intercept controls. Touch buttons use the same typed action bridge as keyboard input; Pulse appears only after its real unlock.

### Session and bridge

`GameSession` owns persistent mutable state and validated updates. `GameBridge` owns runtime snapshots and commands. React does not independently mutate authoritative player/world state, and Phaser does not duplicate persistent progression into entity fields.

### Content data

Stable string IDs connect maps, spawns, exits, NPCs, dialogue nodes, quests, objectives, items, mechanisms, seals, checkpoints, enemies, and the boss. `ContentValidation.test.ts` checks references, combat stats, item metadata, and reward counts. Runtime controllers interpret the records; invalid content is not silently accepted.

## 5. State ownership

| State | Authoritative owner | Other systems may do |
|---|---|---|
| Player position/velocity/grounded state | Active Phaser scene | Report snapshots and periodic location checkpoints |
| Persistent player health, Veyra, XP and currency | `GameSession` player state | Apply validated damage, recovery and rewards |
| Signature, awakening, abilities and affinities | Session player state | Validate unlocks and Pulse availability/cost |
| Appearance and starting equipment | Session player state | Preview and calculate currently supported effects |
| World flags, discoveries, checkpoints and claimed rewards | Session world state | Query prerequisites, recovery spawns and idempotence keys |
| Quest progress | Quest rules under session state | Progress objectives and complete eligible quests |
| Dialogue runtime node | Dialogue controller | Filter visible choices, render current node and send choices/advance/close |
| NPC schedule and relationship state | NPC data plus session state | Evaluate routines and validated dialogue effects |
| Normal enemy current HP and AI state | `EnemyEntity` | Render transient health/telegraph snapshots |
| Boss current HP, phase and attack state | `ThornwardenEntity` | Render transient telegraphs and evaluate pure boss rules |
| Enemy/boss defeat and reward claim | Session flags and `claimedRewards` | Suppress respawn and duplicate rewards |
| Current scene and transition | Scene coordinator | Request validated exits/waystone travel |
| Save bytes and schema version | `SaveRepository` | Session requests save/load/recovery/deletion |
| Settings | Session settings state | Apply currently supported visual options |

Transient normal-enemy HP and boss HP/phase deliberately reset on knockout retry or scene reconstruction. Player HP, Veyra, checkpoint spawn, defeat/story flags, and rewards persist according to session rules. Knockout recovery restores resources at the active Roots/Arena sanctuary without granting a defeat reward. A cleared Thornwarden does not respawn after ending save/reload.

## 6. Scene and asset lifecycle

Current scenes are Boot, Adventure, and the separate Test Chamber prototype. Region entry validates session/map state, builds runtime textures and environment collision, restores the saved position or transition spawn, spawns gated entities, and subscribes to input/commands.

`AdventureScene` retains shutdown/destroy cleanup, unsubscribe handling, destroyed-sprite guards, and late-command/update guards. One-way platform collision accepts only descending crossings; player gravity is owned once by the Arcade world. Menus and dialogue pause physics and stop active combat updates.

Production asset loading, region chunking, audio cleanup, weather, and long-session memory budgets remain future work. Current textures are original runtime-drawn graybox shapes, not final sprite/tilemap production.

## 7. Save strategy

- Use local IndexedDB with a versioned envelope; never describe it as cloud saving.
- Current game schema is **2** and game version is **0.3.0**. Schema-1 migration is explicit and unit-tested; existing schema-2 saves from game 0.2.0 remain valid.
- Validate incoming data before applying it; invalid health/stat/inventory/Signature/awakening/data shapes are rejected without replacing the last valid session.
- Retain previous-known-good recovery and test corrupted current data in both unit and browser scenarios.
- Use stable content IDs and idempotence keys such as `defeated:whispering-forest:moss-skitter`, `enemy-reward:whispering-forest:moss-skitter`, and boss story/reward flags.
- Confirm destructive deletion in the browser.
- Future content requires new explicit migrations and old-save fixtures before persistent shapes change.
- New Game Plus must eventually create a distinct journey/save; it is not implemented.

## 8. Input, combat, Veyra, and boss approach

`ActionInput` maps physical keyboard and virtual buttons to shared actions. Current playable controls are movement, jump, interact, menu, light attack, heavy attack, dodge, hold-to-block, and **Q/touch Verdant Pulse after unlocking it**. Future ability/domain key mappings do not imply that those abilities exist.

`CombatSystem` contains pure equipment-damage, damage mitigation, health-floor, defeat-flag, and reward rules. Starting weapons change basic damage without selecting a Signature. Dodge avoids damage; block reduces it. Rewards use session idempotence checks.

`VeyraSystem` owns the current Pulse rules: 10 Veyra cost, 1100 ms cooldown, 170 radius, 12 damage, and 5/second regeneration after 900 ms. Awakening sets Verdant Pulse, Resonance, the real ability ID, affinities, and maximum/current Veyra. Pulse grants no invincibility. The runtime applies target damage and boss-telegraph interruption; resonance seals consume the same real ability rather than a separate test-only unlock.

`EnemyEntity` owns readable idle/chase/telegraph/recover/dead normal-enemy controllers. `ThornwardenSystem` supplies deterministic phase thresholds and attack patterns; `ThornwardenEntity` owns the graybox arena runtime, named telegraphs, recovery damage windows, Pulse resistance/interruption rules, and transient phase/HP state.

Telegraph, cooldown, hit flash, player attack cooldown, dodge, Pulse, and regeneration timers advance by **active frame delta**, not absolute deadlines. Scene updates stop during modals, so pause/dialogue time cannot fast-forward an attack.

Controller support, remapping, input buffering, advanced combinations, consumables, additional Signatures/Vows/Domains, and equipment-set calculations are not implemented.

## 9. Testing architecture

- **Unit:** pure combat, Veyra, boss, quest, dialogue/controller, relationship, state, migration, save-validation, content-reference, input, and interaction rules.
- **Browser:** real running Phaser/React game with keyboard, pointer, and CDP touch routes; explicit interaction IDs and observable HUD/dialogue/quest/save outcomes.
- **Persistence:** full reload, schema migration and old-game schema-2 compatibility, previous-known-good recovery, deletion, player-health persistence, transient enemy/boss HP, checkpoint recovery, and one-time rewards.
- **Rendering:** deterministic Canvas physics suite plus a separate WebGL boot smoke test and inspected desktop/mobile captures.
- **No route bypass:** tests do not teleport the player, directly set quest/combat state, or weaken assertions to avoid real mechanics. Reading snapshots/data attributes for synchronization is not a gameplay bypass.

Latest result: **42 unit tests in 14 files, 16/16 Canvas scenarios, and 1/1 WebGL smoke scenario pass**. Strict typecheck and production build pass with a large-chunk warning. See `TESTING_REPORT.md` for exact evidence and untested scope.

## 10. Major technical risks

| Risk | Current mitigation / remaining work |
|---|---|
| Very large creative scope | Small scoped increments; no milestone/full-game claim without acceptance evidence |
| Phaser API differences | Installed 4.3.0 typings/source inspection and browser execution |
| React/Phaser state divergence | Single session authority, typed bridge commands, integration tests |
| Physics/platforming regressions | Single gravity owner, one-way collision filter, real jump routes |
| Scene/listener duplication | Cleanup and late-command guards, restart/reload scenarios |
| Save migration/corruption | Schema-2 validation, migration/old-game fixtures, backups and recovery UI |
| Content inconsistency | Stable IDs, metadata/reference validation, continuity ledger |
| Combat/Veyra/boss timing defects | Active-frame delta timers and real-input pause/dodge/Pulse/phase scenarios |
| Conditional dialogue softlocks | Visible-choice filtering plus all-filtered and visible-choice controller regressions |
| Mobile overlay interception | Normal-flow prompts/notifications, explicit pointer rules, real touch tests and capture inspection |
| Graybox mistaken for production art | Explicit status labels and separate asset-production documents |
| Large bundle/device performance | Open chunk warning; code splitting and real-device profiling still required |
| Endgame scope delaying stable content | Current chapter route is playable; living-world/later-region dependencies remain explicit and endgame stays blocked |

## 11. Dependency order and current boundary

```text
Installed foundation and A0 prototype
  → authoritative session and versioned local saves
  → input/React bridge and creator/adventure routes
  → NPC/dialogue/quest/journal/relationship routes
  → normal combat and checkpoint recovery
  → Verdant Pulse tutorial and ability gates
  → Roots dungeon/checkpoints, Thornwarden and first-chapter conclusion
  → remaining presentation and living-world/content stabilization
  → reusable expansion systems and later regions
  → main-story completion, mastery, rivals and Crownless Hunt
  → optional New Game Plus and long-term content pipeline
```

The current increment verifies the **documented graybox first-chapter gameplay route and its real chapter ending**. It does not mark B1, B2, B3, B4, the full main quest/story, or any full expansion feature complete. Audio, production assets, additional Signature abilities, later regions, full-story ending, endgame, and New Game Plus remain unimplemented.
