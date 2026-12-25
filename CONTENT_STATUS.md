# CONTENT STATUS

**Last updated:** 2026-12-18  
**Package / game / save:** 0.4.0 / `0.4.0-3d.4` / schema 4  
**Runtime:** default `/`, Babylon.js/Havok 3D only  
**Overall state:** IN DEVELOPMENT — one Havenwood vertical slice; full chapter, full game, and production asset set are incomplete.

**Authority:** `CURRENT_STATUS.md` and `TESTING_REPORT.md`. The deleted 2D implementation receives no current implementation credit below. Earlier design documents remain canon/history only where explicitly labelled.

## Status meanings

- **NOT STARTED:** No current 3D implementation exists.
- **PLANNED:** Scope/dependencies are recorded; work has not begun.
- **IN DEVELOPMENT:** A foundational or partial implementation exists; full acceptance is incomplete.
- **VERIFIED:** Documented acceptance passes for the explicitly named narrow scope only.
- **BLOCKED:** A named dependency prevents progress.

A scoped VERIFIED row is not a claim that its milestone, full feature, chapter, or game is complete.

## Current 3D feature status

| Item | Status | Evidence / boundary |
|---|---|---|
| Default Babylon/Havok web foundation | VERIFIED for vertical slice | `/`; strict typecheck, 626-module build, and 7/7 default-route browser scenarios pass; hardware/device acceptance open |
| Live 3D creator and gameplay appearance | VERIFIED for implemented options | Real-input preview/runtime appearance, staff damage, cosmetics, and reload reconstruction pass; SVG/2D preview removed |
| Havenwood movement/camera/collision/input | VERIFIED for one graybox scene | Keyboard/mouse/touch movement, jump, collision, camera, and 390px layouts pass; other 3D maps absent |
| Eira main-slice introduction | VERIFIED for linear slice only | Real dialogue, quest gates, waystone, gate crossing, and save restoration pass; full chapter quest chain absent |
| Orren choices/relationship/journal | VERIFIED for implemented canon branches | Intro/repeat/trusted nodes, once-only memories, journal UI, raw schema-2 migration, and reloads pass |
| Kael introduction/repeat dialogue | VERIFIED for dialogue only | Real interaction and persistence pass; two-gear pickup route, repair quest, and max-health reinforcement reward are NOT STARTED |
| Mira observation/rest interaction | VERIFIED for implemented branches | Respect/memory/journal, real resource spending/restoration, +30-minute rest, schema-4 save, and reload pass |
| Mira silverleaf gathering quest | NOT STARTED | Three-sprig pickup route, turn-in, and experience/currency/ration rewards are absent; no fake quest control is shown |
| World clock | VERIFIED for schema-4 slice rules | Starts at 08:00, advances during play, validates finite 0–10,080 minutes, migrates earlier 3D saves, and caps rest at seven days; no calendar/NPC schedule system |
| Briarling combat | VERIFIED for one encounter | Weapon damage, early-quest rejection, telegraph, block mitigation, timed dodge, Pulse, and recovery rules pass; full archetypes/boss absent |
| Waystone/root-gate main slice | VERIFIED for one linear gate | Real prerequisites and threshold crossing pass; Roots puzzle, optional cache, checkpoints, and other gates absent |
| 3D local saves | IN DEVELOPMENT | Schema 4 validates appearance/position/resources/settings/quest/relationships/journal/world time; earlier 3D schema-1/2/3 migrate without automatic write-back; recovery/deletion UI/backups unfinished |
| Synthesized 3D audio | VERIFIED for scoped graph/unlock/mute | Running AudioContext and ambient graph verified after real gestures; production music/SFX and audible-output acceptance absent |
| Deterministic cinematic/PNG | VERIFIED for eight-second shot | Seek/restore/collision and byte-identical repeated 2.4s PNGs pass; video export and production cinematic absent |
| Deleted 2D chapter | REMOVED | Runtime/assets/tests are deleted; six maps, side quests, Thornwarden, ending, and old recovery coverage are not current features |
| Full 3D chapter parity and full game | NOT STARTED / IN DEVELOPMENT | No full chapter, later region, full-story ending, endgame, or full-game claim |

## Twenty-nine expansion features — current 3D credit only

Foundational code does not make a full feature complete. **Zero of the 29 full expansion features is marked VERIFIED.**

| # | Feature | Current 3D state | Boundary |
|---:|---|---|---|
| 1 | Living NPC world | IN DEVELOPMENT | Four dialogue NPCs; no schedules, routines, or world simulation |
| 2 | Dynamic weather/environment | NOT STARTED | No weather runtime |
| 3 | Dynamic world events | NOT STARTED | No reusable event runtime |
| 4 | Hidden world secrets | NOT STARTED | Main-route root gate is not a hidden-secret system |
| 5 | Companion system | NOT STARTED | No companion controller/party state |
| 6 | Relationship and trust | IN DEVELOPMENT | Persistent Orren/Mira metadata; full consequences/arcs absent |
| 7 | Character story arcs | NOT STARTED | Full arcs absent |
| 8 | Companion exploration interactions | NOT STARTED | Depends on companions and contextual triggers |
| 9 | Character memory and journal | IN DEVELOPMENT | Scoped Orren/Mira records and readable UI; full memory rules absent |
| 10 | Advanced combat combinations | NOT STARTED | Basic light/heavy/dodge/block/Pulse only |
| 11 | Enemy intelligence | IN DEVELOPMENT | One telegraphed Briarling; distinct archetypes absent |
| 12 | Unique boss personalities | NOT STARTED | Thornwarden is absent from current 3D |
| 13 | Signature-specific combat | IN DEVELOPMENT | Verdant Pulse only; other Signatures/matchups absent |
| 14 | Training and mastery | NOT STARTED | No skill-based mastery challenges |
| 15 | Boss rematches | NOT STARTED | No cleared-boss rematch rules |
| 16 | Optional legendary encounters | NOT STARTED | No legendary encounter framework |
| 17 | Ability-gated exploration | IN DEVELOPMENT | One Pulse/waystone/root-gate main route; broader rules absent |
| 18 | Hidden exploration rewards | NOT STARTED | No current optional hidden-reward route |
| 19 | Environmental puzzles | NOT STARTED | Linear quest gates are not the Roots puzzle system |
| 20 | Collectible lore | IN DEVELOPMENT | One Mira lore journal record; no collectible-lore system |
| 21 | Rare encounters | NOT STARTED | No dynamic-event framework |
| 22 | Personal ability development | NOT STARTED | No specialisations or trade-off development |
| 23 | Multiple character builds | NOT STARTED | Starting weapons alter basic damage only |
| 24 | Equipment combinations | NOT STARTED | No inventory/equipment combination system |
| 25 | Cosmetic collection | IN DEVELOPMENT | Creator appearance persists; unlocks/collection layers absent |
| 26 | Achievement and mastery | NOT STARTED | No achievements or Aetherion Mastery |
| 27 | New Game Plus | BLOCKED | Full main story and NG+ rules are absent |
| 28 | Accessibility and quality | IN DEVELOPMENT | Touch, responsive layouts, reduced motion, and diagnostics; full audit absent |
| 29 | Post-launch content architecture | IN DEVELOPMENT | Typed state/dialogue validation and migrations; production content pipeline absent |

## Original first-chapter requirements — current boundary

| Requirement | Current 3D status | Boundary |
|---|---|---|
| Character creator and saved appearance | VERIFIED for implemented creator | Name/appearance/starting weapon persist |
| Introductory cinematic and arrival | IN DEVELOPMENT | Separate deterministic eight-second shot exists; creator enters directly and full arrival sequence is absent |
| Movement, camera, collision, interaction | VERIFIED for one Havenwood slice | Real-input movement/jump/camera/collision/interactions pass |
| Havenwood playable map | IN DEVELOPMENT | One procedural graybox, not production presentation |
| Eira, Kael, Mira, Orren dialogue | IN DEVELOPMENT | Scoped current branches pass; full arcs and old chapter states absent |
| Main story and side quests | IN DEVELOPMENT | One linear main slice; Kael/Mira pickup quests and old side loops absent |
| Forest exploration and puzzles | NOT STARTED | No current Whispering Forest/Roots routes |
| Enemies and basic combat | IN DEVELOPMENT | One Briarling; old normal encounters and Thornwarden absent |
| Veyra introduction and Signature discovery | IN DEVELOPMENT | Pulse exists in the slice; full story unlock/tutorial/Resonance route absent |
| Dungeon and Thornwarden | NOT STARTED | No current Roots/Arena maps, checkpoints, puzzle, or boss |
| Victory and chapter conclusion | NOT STARTED | Gate-slice `complete` objective is not the first-chapter ending |
| Functional save/load | IN DEVELOPMENT | Schema-4 local save/reload and earlier-3D migration pass; recovery/deletion UI and 2D-save conversion absent |

## Documentation status

- Current implementation authority: `CURRENT_STATUS.md`, `CONTENT_STATUS.md`, `TECHNICAL_ARCHITECTURE.md`, `TESTING_REPORT.md`.
- Creative canon: `GAME_BIBLE.md`; implementation records there must agree with this file.
- Current dependency order: `DEVELOPMENT_ROADMAP.md`; executed test rules: `AI_TESTING_PROTOCOL.md`.
- `docs/2D_REMOVAL.md` records the approved deletion and lost coverage.
- Older `docs/` audits/plans are historical where bannered. Deleted file paths, old test totals, and former routes in those files are not current evidence.

**Full-game playtest: NOT POSSIBLE.** The current linear Havenwood slice can be completed, but the deleted chapter and absent later regions/full story cannot be counted as accepted.
