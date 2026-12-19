# STICKVERSE: THE LAST SIGNAL — GAME BIBLE

**World:** Aetherion  
**Document state:** IN DEVELOPMENT — playable graybox first-chapter route; full game not complete  
**Audit date:** 2026-12-18  
**Game / save schema:** 0.3.0 / 2  
**Branch:** `arena/635d2597-stick-verse`

> **Status warning:** The repository contains a scenario-tested playable graybox first chapter, `Verdant Reach: The Awakening`, with creator, six maps, side quests, Signature tutorial, Verdant Pulse, dungeon/checkpoints, Thornwarden, a first-chapter ending, and schema-2 local saves. It does not contain a complete production art/audio set, later regions, the full-story ending, or endgame. Three selected Visual Anchor references, an additional Eira reference, and scoped Havenwood background/Eira dialogue-portrait pilots exist but are not a verified production asset collection. This document preserves the creative brief and records current continuity; read `CONTENT_STATUS.md` and `TESTING_REPORT.md` for exact verification scope.

---

# PART I — REPOSITORY INSPECTION AND CANON CONTROL

## 1. Initial inspection result (before foundation work)

At the initial audit, the base commit `ffcf55016627203622162424302f11441ef7bd58` and the working branch contained only `README.md` with the text `# stick-verse`. The table below records that starting point, not the current implementation; see `CONTENT_STATUS.md` for the live status.

| Area | Finding |
|---|---|
| Application framework | None installed or present |
| Game engine | None installed or present; npm confirms `phaser@4.3.0` is published |
| Source code | None |
| Scenes and systems | None |
| Saves and persistence | None |
| Game Bible and continuity documents | None before this planning baseline |
| Images, sprites, tilesets and tilemaps | None |
| Audio and fonts | None |
| Tests and test configuration | None |
| Existing visual style | No executed visual style; only the written art brief |

There is therefore no working functionality to preserve and no existing architecture conflict inside the repository. The principal conflict is **scope**: the brief describes a very large game, while the repository has no technical foundation. The production order must protect a small, polished vertical slice rather than attempt all regions and endgame systems at once.

## 2. Canon precedence

When documents disagree, resolve them in this order:

1. Explicit user-approved changes to canon.
2. The original master brief supplied for STICKVERSE.
3. Approved additions in this Game Bible.
4. Approved volume-specific bibles and databases.
5. Implementation data, which must be reconciled with the documents rather than silently changing canon.

Every proposed change receives a continuity-ledger entry with its rationale, affected documents, dependencies, and approval state. Implementations must not introduce lore, names, powers, or endings merely to fill missing data.

## 3. Established creative canon

The following facts come directly from the supplied brief:

- STICKVERSE: THE LAST SIGNAL is an original 2D action-adventure RPG set in Aetherion.
- The player creates a protagonist rather than selecting a predetermined hero.
- Appearance does not determine combat discipline or Signature.
- The Core Signal once connected civilizations through relationships among life, energy, memory, and nature.
- The Sundering disrupted that connection; its complete cause and meaning remain controlled mysteries.
- Veyra is a natural energy phenomenon with consistent rules, not a universal explanation for arbitrary events.
- Its five disciplines are Drive, Forge, Shift, Command, and Echo.
- Vitality, Signature, and Vow are distinct characteristics. A Vow must alter play.
- Signatures emerge through play and story; they are not selected at character creation.
- Awakening stages are Resonance, Synchrony, and Sovereignty.
- The five regions are Verdant Reach, Frostfall, Solaris, Skyreach, and The Hollow.
- Eira, Kael, Mira, Orren, Nyx, Sol, and Zero have the roles and personalities established in the brief.
- Thornwarden is the first major boss and a disturbed guardian, not a simplistic evil monster.
- The first production chapter is **Verdant Reach: The Awakening**.
- The Crownless Hunt and the Uncrowned are post-game additions. Their unrevealed biography, Signature, Vow, and ending logic are not yet canon.

---

# PART II — VOLUME 1: GAME FOUNDATION

## 4. Game identity

**Title:** STICKVERSE: THE LAST SIGNAL  
**World:** Aetherion  
**Genre:** 2D action-adventure RPG with open-region exploration, platforming, character progression, and story-driven encounters  
**Primary platform:** Desktop and mobile web browsers, subject to actual device testing  
**Requested stack:** Phaser 4.3.0, TypeScript, React, Vite, WebGL with appropriate fallback, Web Audio, IndexedDB, and Tiled-compatible map workflows  
**Art identity:** Expressive, ink-defined stickfigure-inspired characters inside richly layered fantasy environments  
**Design target:** A personal fantasy adventure whose combat, relationships, discoveries, and mysteries remain memorable beyond a single boss victory

The phrase “open-world” does not require one uninterrupted scene or every region at launch. Aetherion will use interconnected, manageable scenes with persistent world state and meaningful returns to earlier locations.

## 5. Core experience

The player arrives as an ordinary traveller with an incomplete past. They learn to survive, form relationships, investigate disturbances, and discover a Signature through what they repeatedly do and choose. Exploration reveals both physical routes and historical truths. Combat tests observation and timing rather than statistical attrition alone. The central emotional question is not simply whether the player can become powerful, but what that power costs and what restoring or transforming the Core Signal would mean.

### Design pillars

1. **Curiosity is rewarded.** Optional routes contain usable abilities, character moments, lore, cosmetics, or meaningful challenges—not empty treasure noise.
2. **Power is earned and personal.** Techniques change available actions. Signature discovery reflects experience and decisions without reducing identity to a morality score.
3. **The world has inhabitants.** Important NPCs have goals, routines, memories, and responses to events. A smaller believable cast is preferable to anonymous crowds.
4. **Combat is readable.** Attacks have anticipation, active frames, recovery, counterplay, and audiovisual feedback. Difficulty comes from learning patterns.
5. **Mystery has structure.** Revelations are planned across chapters. New answers may create better questions without invalidating earlier evidence.
6. **Style serves play.** Characters and threats remain readable against detailed scenery; effects communicate mechanics rather than obscure them.

## 6. Core gameplay loop

### Moment-to-moment

Observe the environment → move or platform → interact, avoid, or engage → read an enemy or puzzle response → use a suitable technique → recover resources and reposition → receive clear feedback.

### Exploration loop

Enter a location → identify routes and points of interest → overcome a traversal or social obstacle → discover a reward, clue, character, or encounter → record the discovery → return with new knowledge or abilities when appropriate.

### Adventure loop

Receive or discover a lead → speak with relevant characters → investigate a region → complete a dungeon, trial, or confrontation → make a consequential choice → experience world and relationship reactions → unlock the next lead.

### Long-term loop

Develop techniques and equipment → master optional challenges → deepen character arcs → revisit ability-gated routes → complete regional stories. Only after main-story completion does the player pursue mastery and post-game mysteries.

The first release must make the moment-to-moment and first regional loops satisfying before adding long-term systems.

## 7. Player fantasy and creation

The protagonist is an original traveller, not a chosen one defined by appearance. Creation includes identity, body, face, hair, clothing, accessories, cosmetic effects, and starting equipment. Every offered option must have a visible result and a saved value.

Creation rules:

- A live preview uses the same appearance model as gameplay wherever technically feasible.
- Desktop and mobile layouts must remain usable.
- Appearance never selects or restricts a Signature.
- Starting equipment establishes basic play, not a permanent class.
- Unlockable cosmetics have identifiable acquisition sources.
- A two-dimensional inspector may provide front, side, and three-quarter views and poses; it must not pretend to offer unrestricted 3D rotation.
- Confirmation requires an explicit preview and save step.

## 8. World and narrative foundation

Aetherion contains five major regions with distinct geography, social identities, hazards, creatures, music, and historical evidence. Verdant Reach is the initial production focus. Later regions remain planned until the first chapter is stable.

The narrative will gradually examine the Core Signal, the Sundering, the player’s missing past, contradictory records, ancient civilizations, Veyra, Zero’s objectives, regional relationships, and the Hollow. Early content must plant evidence without explaining every mystery.

Choices range from changes in trust and dialogue to quest outcomes, access, later appearances, and major ending consequences. Important decisions persist in save data and are visible in the journal where appropriate.

## 9. Veyra foundation

### Disciplines

- **Drive:** enhances physical performance and movement.
- **Forge:** constructs temporary formations and structures.
- **Shift:** alters properties and behaviour of Veyra.
- **Command:** influences eligible objects and environmental systems.
- **Echo:** interprets and reproduces strictly limited patterns; it is not unrestricted ability theft.

### Identity and progression

Vitality governs capacity and control. A Signature is an individual manifestation. A Vow is a restriction or condition with a real mechanical consequence. Resonance, Synchrony, and Sovereignty introduce staged changes rather than immediate access to full power.

A Signature awakening requires a story event, environmental response, unique presentation, explanation, tutorial challenge, gradual technique unlocks, and persistent progression recording. Domains require activation conditions, cost, duration, cooldown, limitations, counterplay, and a defined effect; none may grant automatic invincibility.

## 10. Gameplay foundation

### Exploration

Responsive walking, running, jumping, interaction, checkpoints, and scene transitions come first. Ladders, climbing, moving and falling platforms, water, hidden passages, breakable objects, fast travel, and advanced aerial movement follow through tested modules. Abilities such as Veyra Dash, Aerial Shift, Forge Barrier, Echo Step, and Veyra Pulse gate appropriate routes without making earlier content obsolete.

### Combat

The foundation is basic attack, heavy attack, air attack, defence, dodge, directional movement, knockback, recovery, resource use, and readable enemy hit detection. Combinations reward timing and positioning. Enemies differ through behaviour and tactics, not only health. Bosses use dedicated arenas, introductions, phases, telegraphs, weaknesses, music, victory sequences, and story consequences.

### Progression and items

Experience, Vitality, disciplines, techniques, Vows, awakening stages, equipment, exploration abilities, achievements, and cosmetics form one progression model. Rewards should expand options rather than merely inflate numbers. Inventory distinguishes functional equipment from cosmetics. No item may advertise an unimplemented effect.

## 11. Art, audio, interface, and accessibility foundation

The detailed proposed visual baseline is in `docs/ART_BIBLE.md`. Environments use layered depth and regional colour scripts; characters use consistent proportions and strong silhouettes. Veyra disciplines have different shapes and motion languages. Gameplay telegraphs never rely on colour alone.

Audio is original or properly licensed, with separate controls for music, ambience, effects, and interface where supported. Exploration, settlements, dungeons, combat, and bosses require distinct adaptive states.

React surrounds Phaser with menus and accessible overlays; gameplay remains in Phaser. Required interface groups include main menu, HUD, dialogue, character, inventory, equipment, abilities, Veyra, journal, quests, maps, settings, pause, save/load, achievements, and post-game interfaces when those systems exist. A control is not shown as available until its action works.

Accessibility includes readable text, adjustable dialogue speed, volume controls, pause, remapping where supported, screen-effect controls, clear instructions, non-colour telegraph cues, save-action confirmation, and tested touch/controller support only when actually implemented.

## 12. Technical direction

The proposed architecture separates:

- Phaser scenes and real-time entities.
- Typed content data for characters, dialogue, quests, items, encounters, and events.
- A session/state layer with explicit ownership.
- React menus and overlays subscribed to state snapshots.
- Versioned IndexedDB local saves with validation and recovery.
- Region-scoped asset loading and cleanup.
- Unit, integration, and browser-level scenario tests.

See `TECHNICAL_ARCHITECTURE.md` for the proposed boundaries and risks. No cloud-save claim will be made for local persistence.

## 13. Scope and definition of done

Production proceeds through small vertical slices. A feature moves to **VERIFIED** only when its acceptance criteria pass in the running game, save/reload behaviour is checked where relevant, regressions are reviewed, and results are recorded.

A concept image is not a sprite. A map illustration is not a playable tilemap. A data record is not a working quest. A button is not complete until its action works. “Planned” content must remain visibly labelled as planned.

### Volume 1 review criteria

- The creative pillars and scope agree with the supplied brief.
- The first milestone produces a testable foundation rather than a content promise.
- All new art-direction and geography decisions are marked proposed until approved.
- No later volume is represented as complete.
- Dependencies and unresolved decisions have owners in the production plan.

---

# PART III — TWELVE-VOLUME PRODUCTION PLAN

| Volume | Scope | Dependencies | Exit condition | Current state |
|---|---|---|---|---|
| 1. Game Foundation | Identity, pillars, loop, scope, art/technical direction | Repository audit | Approved foundation and first milestone | **IN DEVELOPMENT — baseline drafted** |
| 2. World Encyclopedia | History, Core Signal, Sundering, civilizations, five regions | Volume 1; continuity review | Regional histories and geography agree; unknowns remain intentional | NOT STARTED |
| 3. Character Encyclopedia | Main cast, NPCs, rivals, arcs, relationships | Volumes 1–2 | Important characters have motivations, histories, relationships, and dialogue rules | NOT STARTED |
| 4. Story and Cinematic Bible | Complete chapter outline, reveals, choices, endings | Volumes 1–3 | Controlled reveal matrix and consequence flags are consistent | NOT STARTED |
| 5. Veyra Encyclopedia | Disciplines, Signatures, Vows, techniques, Domains, mastery | Volumes 1, 3–4 | Discovery conditions and mechanics are distinct and balanced | NOT STARTED |
| 6. Quest and Dialogue Encyclopedia | Quest chains, conversations, conditions, consequences | Volumes 2–5 | Data schemas and representative complete chapter content agree | NOT STARTED |
| 7. Gameplay Systems | Movement, combat, AI, items, progression, maps, saves | Volumes 1, 5–6 | System specifications match testable acceptance criteria | NOT STARTED |
| 8. World Content | Maps, dungeons, puzzles, secrets, activities, events | Volumes 2, 4, 6–7 | Every referenced location and reward has an implementation plan | NOT STARTED |
| 9. Audio and Visual Production | Art, animation, UI, VFX, music, sound, cinematics | Approved art bible; Volumes 2–4 | Manifest, licences, technical specs, and QC are established | **IN DEVELOPMENT — art baseline only** |
| 10. Technical Production | Architecture, data, scenes, assets, input, saves, performance | Volumes 1, 7–9 | Implemented architecture and tests match the specification | **IN DEVELOPMENT — current baseline documented; full production incomplete** |
| 11. Balancing and Quality | Difficulty, economy, accessibility, performance, bug tracking | Playable vertical slices | Repeatable scenarios pass across relevant game states | NOT STARTED |
| 12. Complete Content Database | Canonical records and unlock conditions for all content | Volumes 2–11 | Generated/validated records match approved bibles and saves | NOT STARTED |

Volumes may be drafted iteratively when a dependency needs an early decision, but no volume is marked complete until its full scope and consistency review pass.

---

# PART IV — EXPANSION INTEGRATION: 29 PROFESSIONAL FEATURES

The expansion is accepted as a **design programme**, not as completed functionality. No full expansion feature is marked VERIFIED. Foundational increments now exist for scheduled NPCs, relationships, journal entries, one enemy controller, collectible rewards, simple mechanisms, creator cosmetics, accessibility basics, and typed content validation; these do not satisfy the full features. Detailed dependencies and acceptance anchors are in `DEVELOPMENT_ROADMAP.md` and `AI_TESTING_PROTOCOL.md`.

## 14. Living-world additions

Living NPC routines, readable weather, reusable world events, and hidden secrets must modify real state or play. Schedules use shared data and a small number of behaviour components. Weather communicates hazards and never creates unreadable platforming. Important events persist or provide explicit missed-event handling. Secrets reward observation without revealing every location on the map.

## 15. Character and relationship additions

Companions, trust, personal arcs, contextual observations, and the journal share character and story state. Relationship values remain internal where a visible score would flatten characterization. Companion barks are contextual, rate-limited, and skippable. Personal quests have turning points and consequences beyond a single reward.

## 16. Combat and mastery additions

Advanced combinations, enemy intelligence, boss identities, Signature-specific tactics, training, rematches, legendary encounters, and ability gates build on the core combat controller. Rivals obey visible information and fair recovery rules. Rematches never overwrite original story completion. Mastery requires demonstrated challenges, not level alone.

## 17. Exploration and progression additions

Hidden rewards, environmental puzzles, lore, rare encounters, Signature specialisations, builds, equipment combinations, cosmetics, and achievements use common data schemas. Cosmetics cannot secretly alter combat. Equipment comparisons show actual calculated effects. Rare content has explicit availability rules so critical story material is not silently lost.

## 18. Endgame additions

Main-story completion must lead to a persistent post-story world. **Aetherion Mastery** combines story completion, Signature development, selected ability mastery, major bosses, and optional challenges; maximum level alone is insufficient.

**THE CROWNLESS HUNT: AETHERION’S LAST CHALLENGE** is planned as a seven-phase post-game event: Rumours, Investigation, Declaration, Rival Challengers, World’s Challenge, Final Encounter, and Consequences. The Uncrowned’s real name, private history, Signature, Vow, visual design, and final-choice logic remain unresolved until the relevant story and Veyra volumes are approved. The event must not copy another work’s characters, terminology, or distinctive systems.

Single-player rivals may include travelling challengers, regional champions, hidden challengers, specialists, legendary rivals, and post-game champions. Online matchmaking, PvP networking, trading, and guild infrastructure are explicitly outside the first implementation.

New Game Plus is optional and must preserve the original save. Carry-over, resets, difficulty, continuity, and rewards require an approved specification and migration tests before implementation.

## 19. Quality and post-launch architecture

Accessibility, save recovery, loading and error states, performance monitoring, responsive layouts, and repeatable tests are cross-cutting requirements. Future quests, NPCs, dungeons, bosses, regions, challenges, cosmetics, and balance changes should use versioned data where practical. Content additions must not require rewriting central controllers or invalidating old saves without a migration path.

---

# PART V — PRODUCTION STRUCTURE AND CONTINUITY

## 20. Production structure

1. **Approve foundation and art direction.** Resolve the explicit proposals in this baseline.
2. **Milestone A0 — foundation spike.** Bootstrap the stack and prove one small interactive Phaser scene with tests.
3. **Milestone 1 — state and persistence.** Establish versioned state, local saves, recovery, and scenario tests.
4. **Milestone 2 — interaction foundation.** Prove movement, collision, camera, interaction, dialogue, and basic combat independently.
5. **Milestone 3 — Havenwood vertical slice.** Integrate creation, arrival, Eira, core NPCs, a quest, and saving.
6. **Milestone 4 — first chapter.** Add forest exploration, puzzles, enemies, Signature discovery, dungeon, Thornwarden, and conclusion. **Current increment:** the documented graybox gameplay route and chapter ending pass; production presentation, balance/replay review, and full milestone acceptance remain open.
7. **Stabilise before expansion.** Complete regression, performance, desktop/mobile, and save/load review.
8. **Expand reusable systems and regions.** Add living-world features and later regions through controlled milestones.
9. **Endgame and post-launch.** Implement only after main-story completion flow and mastery prerequisites exist.

## 21. Continuity ledger

| ID | Record | Type | State | Affected documents |
|---|---|---|---|---|
| CL-001 | At base commit `ffcf550`, the repository was a greenfield README-only project | Historical audit fact | Confirmed for that base commit only | All planning documents |
| CL-002 | Original setting, cast, regions, Veyra rules, and chapter names | Supplied canon | Established by brief | All bibles |
| CL-003 | Twelve-volume iterative production order | Production decision | Proposed | GAME_BIBLE, ROADMAP |
| CL-004 | At base commit `ffcf550`, 29 expansion features had design briefs but no implementation | Historical audit fact | Confirmed for that base commit only; current scoped increments are recorded separately | ROADMAP, CONTENT_STATUS |
| CL-005 | Crownless Hunt phases and Aetherion Mastery threshold | Supplied expansion canon | Established at concept level; details unresolved | POST_GAME_DESIGN (planned), CROWNLESS_HUNT (planned) |
| CL-006 | Logical resolution, tile/frame sizes, palettes, and map layout in art documents | Art/geography proposal | **Pending approval** | ART_BIBLE, WORLD_MAP, REGION_MAPS |
| CL-007 | React overlay + Phaser runtime + versioned IndexedDB architecture | Technical decision | Implemented for foundation; adventure integration ongoing | TECHNICAL_ARCHITECTURE |
| CL-008 | User authorized autonomous continuation without further consent gates | Production authorization | Confirmed in latest user message | DEVELOPMENT_ROADMAP |
| CL-009 | A0 graybox and A1 prototype local persistence | Implementation record | VERIFIED only for documented limited scopes | TESTING_REPORT, CONTENT_STATUS |
| CL-010 | Creator appearance, six graybox maps, NPC/dialogue/quest/journal/relationship routes and waystone travel | Implementation record | Scenario-tested current scope; B2/B3 and full main story not marked complete | CONTENT_STATUS, TESTING_REPORT |
| CL-011 | Save schema 2 at game 0.3.0 with schema-1 migration and current-state recovery | Technical decision | Implemented and tested for current state; game-0.2.0 schema-2 saves remain valid; future migrations still required | GAME_STATE, SAVE_REPOSITORY, TESTING_REPORT |
| CL-012 | Flag-awakened normal skitters with light/heavy/dodge/block, knockout recovery and one-time rewards | Implementation record | VERIFIED for moss-skitter and root-skitter scopes; advanced combat absent | COMBAT_SYSTEM, ENEMY_ENTITY, TESTING_REPORT |
| CL-013 | Verdant Pulse, Resonance tutorial, ordered root seals, Roots/Arena sanctuaries and three-phase Thornwarden | Implementation record | VERIFIED only for current graybox chapter route; other Signatures, production presentation and full B4 acceptance remain open | VEYRA_SYSTEM, THORNWARDEN_SYSTEM, CONTENT_STATUS, TESTING_REPORT |
| CL-014 | Real first-chapter ending, ending save/reload, post-chapter dialogue/travel and no cleared-boss respawn | Implementation record | VERIFIED for first chapter only; not the full-story ending or NG+ | ADVENTURE_SCENE, GAME_SESSION, TESTING_REPORT |
| CL-015 | Lazy GameRuntime loading, cancellation/error feedback, and Phaser/React vendor splitting | Technical implementation record | VERIFIED for current build/browser scope; Phaser vendor and device budgets remain open; save schema unchanged | GAME_CANVAS, VITE_CONFIG, PERFORMANCE_PLAN, TESTING_REPORT |
| CL-016 | Three selected Visual Anchor references, separate 960×540 Havenwood far-background WebP with vector fallback, and small-screen status flow | Visual/technical implementation record | Scoped Chromium browser V1/mobile verified; concept defects, licences, full art/audio, hardware mobile and full WebGL remain unresolved; no new story canon | ASSET_MANIFEST, VISUAL_PRODUCTION_PLAN, TESTING_REPORT |
| CL-017 | Assistant-proposed Eira reference and 232×284 React dialogue-portrait WebP with initial fallback; not user-selected/final art approved | Visual/technical implementation record | Scoped Chromium browser V2 verified only for dialogue use; high-zoom artefacts/licence and remaining cast art unresolved. A derived world sprite failed readability QC and was removed; no new story canon or save change | ASSET_MANIFEST, VISUAL_PRODUCTION_PLAN, TESTING_REPORT |

## 22. Section boundary and handoff

- **Current implemented boundary:** A0 foundation; schema-2 local persistence; creator/saved appearance; six Verdant Reach graybox maps; current NPC/dialogue/quest/journal/relationship routes; two normal encounters; Verdant Pulse and its real tutorial; ability gates; Roots puzzle/checkpoints; three-phase Thornwarden; a real first-chapter ending with post-chapter save/reload/travel; lazy/vendor-split loading; and scoped Havenwood background/Eira dialogue-portrait/mobile-layout increments. The rejected Eira world sprite is not part of this boundary.
- **Next major dependency:** review/revise Eira portrait artefacts and licences, produce remaining NPC portraits one at a time, correct/approve the clean map/16:9 Havenwood references and modular rig, profile combat/boss/device scenarios, and continue remaining B3 cinematic/presentation acceptance and B5 living-world foundations—weather, reusable events, deeper secrets/reactions, and production-readiness review. Later canon volumes continue alongside dependent content.
- **Unresolved decisions:** Final rendering/scale targets, final font licences, exact regional geography, full Signature catalogue, complete story reveals, Uncrowned biography and powers, New Game Plus carry-over rules, and supported device matrix.
- **New canon introduced by runtime increments:** Verdant Pulse’s current graybox costs/timings, root-seal order, sanctuary behavior, Thornwarden’s current three-phase pattern set, and the first-chapter ending text are implementation records, not approval of the complete Veyra/story canon. The optional moss-skitter/root-skitter content does not establish the later bestiary.
- **Relevant dependencies:** Current chapter route → presentation/living-world stabilization → reusable expansion systems → later regions/full story → mastery/endgame → optional New Game Plus.

**Verification is scoped: 44 unit tests in 15 files, 19 Canvas browser scenarios, and 1 WebGL smoke scenario pass; strict typecheck and production build pass with no large-chunk warning. The current graybox first-chapter gameplay route and its real chapter ending are verified for their documented scope. Lazy/vendor loading, the scoped Havenwood background/Eira portrait fallbacks, and mobile status non-overlap have Chromium browser evidence only. No full B1/B2/B3/B4 milestone, full expansion feature, full-story ending, final asset set, endgame system, or full game is claimed complete.**
