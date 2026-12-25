# STICKVERSE: THE LAST SIGNAL — GAME BIBLE

**World:** Aetherion  
**Document state:** IN DEVELOPMENT — default Babylon/Havok 3D vertical slice; full game not complete  
**Audit date:** 2026-12-18  
**Game / save schema:** `0.4.0-3d.4` / schema 4  
**Branch:** `arena/635d2597-stick-verse`

> **Current implementation warning:** Default `/` is the only supported game runtime. The former 2D runtime, assets, and tests were explicitly deleted; its six-map chapter, side quests, Thornwarden, chapter ending, and recovery coverage are not available and are not claimed as 3D parity. The current slice contains a live creator, one Havenwood map, Eira/Orren/Kael/Mira scoped interactions, one Briarling, combat/gates, schema-4 local saves, synthesized audio, and deterministic PNG capture. Read `CURRENT_STATUS.md`, `CONTENT_STATUS.md`, `TESTING_REPORT.md`, and `docs/2D_REMOVAL.md` for exact scope.
>
> **3D direction and implementation (2026-12-18):** The approved direction remains web-first full 3D with deterministic cinematic presentation and a native PC phase only after web completion. Babylon.js 9.40.0/Havok 1.3.14 with React/strict TypeScript/Vite is the implemented stack. Earlier Phaser/2D and Godot selections are superseded history, not alternate runtimes. Full chapter parity, production assets, video export, later regions, full-story ending, and endgame remain incomplete.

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

- STICKVERSE: THE LAST SIGNAL is an original action-adventure RPG set in Aetherion. The current presentation direction is full 3D; the earlier 2D brief is superseded presentation history.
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
**Genre:** 3D action-adventure RPG with open-region exploration, platforming, character progression, and story-driven encounters  
**Primary platform:** Desktop and mobile web browsers, subject to actual device testing  
**Current stack:** Babylon.js 9.40.0, Havok 1.3.14, TypeScript, React, Vite, WebGL, Web Audio, and IndexedDB. Earlier Phaser/Tiled workflows are historical proposals, not current dependencies  
**Art identity:** Expressive stickfigure-inspired characters inside richly layered fantasy environments; the current implementation uses procedural 3D graybox rigs, not final production art  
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

React surrounds the Babylon/Havok runtime with menus and accessible overlays; real-time 3D gameplay remains in the Babylon runtime. Required interface groups include main menu, HUD, dialogue, character, inventory, equipment, abilities, Veyra, journal, quests, maps, settings, pause, save/load, achievements, and post-game interfaces when those systems exist. A control is not shown as available until its action works.

Accessibility includes readable text, adjustable dialogue speed, volume controls, pause, remapping where supported, screen-effect controls, clear instructions, non-colour telegraph cues, save-action confirmation, and tested touch/controller support only when actually implemented.

## 12. Technical direction

The retained architecture separates:

- Babylon scenes, procedural real-time entities, and Havok physics.
- Typed content data for characters, dialogue, quests, items, encounters, and events.
- A session/state layer with explicit ownership.
- React menus and overlays subscribed to state snapshots.
- Versioned IndexedDB local saves with validation and recovery.
- Region-scoped asset loading and cleanup.
- Unit, integration, and browser-level scenario tests.

See `TECHNICAL_ARCHITECTURE.md` for the retained boundaries and risks. No cloud-save claim will be made for local persistence.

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

The expansion is accepted as a **design programme**, not as completed functionality. No full expansion feature is marked VERIFIED. Current scoped increments exist for four dialogue NPCs (without schedules), relationships, journal entries, one enemy controller, a linear ability gate, creator cosmetics, accessibility basics, and typed state validation; these do not satisfy the full features. Detailed dependencies and acceptance anchors are in `DEVELOPMENT_ROADMAP.md` and `AI_TESTING_PROTOCOL.md`.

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
2. **Milestone A0 — foundation spike.** Bootstrap the stack and prove one small interactive Babylon/Havok scene with tests.
3. **Milestone 1 — state and persistence.** Establish versioned state, local saves, recovery, and scenario tests.
4. **Milestone 2 — interaction foundation.** Prove movement, collision, camera, interaction, dialogue, and basic combat independently.
5. **Milestone 3 — Havenwood vertical slice.** Integrate creation, arrival, Eira, core NPCs, a quest, and saving.
6. **Milestone 4 — first chapter.** Add forest exploration, puzzles, enemies, Signature discovery, dungeon, Thornwarden, and conclusion. **Current 3D state:** NOT ACHIEVED. The former 2D route and ending were deleted by explicit decision and must be rebuilt natively in 3D; production presentation, balance/replay review, and full milestone acceptance remain open.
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
| CL-007 | React overlay + Phaser runtime + versioned IndexedDB architecture | Superseded 2D technical decision | Historical only; Phaser runtime deleted | TECHNICAL_ARCHITECTURE, docs/2D_REMOVAL |
| CL-008 | Earlier autonomous-continuation authorization | Historical authorization record | This task’s explicit delete-now decision governs current scope | docs/2D_REMOVAL |
| CL-009 | A0 graybox and A1 prototype local persistence | Removed 2D implementation record | Historical only; no current pass or runtime | TESTING_REPORT, CONTENT_STATUS |
| CL-010 | Creator appearance, six graybox maps, NPC/dialogue/quest/journal/relationship routes and waystone travel | Removed 2D implementation record | Historical only; current 3D has one map and scoped interactions | CONTENT_STATUS, docs/2D_REMOVAL |
| CL-011 | Save schema 2 at game 0.3.0 with schema-1 migration/recovery | Removed 2D technical record | Not loaded or converted by current 3D; earlier-3D schema migration is separate | SaveStore3D, docs/2D_REMOVAL |
| CL-012 | Flag-awakened normal skitters with light/heavy/dodge/block, knockout recovery and one-time rewards | Removed 2D implementation record | Historical only; current 3D has one Briarling encounter | CONTENT_STATUS, docs/2D_REMOVAL |
| CL-013 | Verdant Pulse tutorial, ordered root seals, Roots/Arena sanctuaries and three-phase Thornwarden | Removed 2D implementation record | Historical only; current 3D has Pulse and one linear waystone/root gate | CONTENT_STATUS, docs/2D_REMOVAL |
| CL-014 | Real first-chapter ending, ending save/reload, post-chapter dialogue/travel and no cleared-boss respawn | Removed 2D implementation record | Not available in current 3D; gate-slice completion is not this ending | CONTENT_STATUS, docs/2D_REMOVAL |
| CL-015 | Lazy GameRuntime loading, cancellation/error feedback, and Phaser/React vendor splitting | Removed 2D technical record | Historical only; current Vite chunks are recorded separately | TECHNICAL_ARCHITECTURE, TESTING_REPORT |
| CL-016 | Visual Anchor references, Havenwood far-background WebP and small-screen status flow | Removed 2D asset/implementation record | Asset files deleted; no current runtime integration or passing asset suite | ASSET_MANIFEST, docs/2D_REMOVAL |
| CL-017 | Assistant-proposed Eira reference and React dialogue-portrait WebP | Removed 2D asset/implementation record | Asset files deleted; no current portrait route or licence approval | ASSET_MANIFEST, docs/2D_REMOVAL |
| CL-018 | Web-first Babylon.js/Havok runtime with React/strict TypeScript/Vite | Current technical decision | Default `/` and only supported runtime; earlier 2D/Godot selections superseded | TECHNICAL_ARCHITECTURE, CURRENT_STATUS, 3D_WEB_PRODUCTION_PLAN |
| CL-019 | Schema-3 3D increment with shared creator appearance, Eira/Orren, Briarling combat, and deterministic cinematic | Superseded 3D implementation record | Earlier-3D migration retained; current write format is schema 4 | CURRENT_STATUS, CONTENT_STATUS, TESTING_REPORT |
| CL-020 | Schema 4 at `0.4.0-3d.4`, world clock, Kael/Mira scoped interactions, and Mira’s real 30-minute rest | Current implementation record | 30/30 unit and 7/7 default-route browser scenarios pass for narrow scope; pickup quests/rewards remain absent | CURRENT_STATUS, CONTENT_STATUS, TESTING_REPORT |
| CL-021 | Delete the old 2D runtime/assets/tests and make 3D the default | Explicit user scope decision | Implemented; accepted loss of old chapter/boss/ending/recovery coverage is not 3D parity | docs/2D_REMOVAL, CURRENT_STATUS |

## 22. Current section boundary and handoff

- **Removed 2D boundary:** The former schema-2 local persistence, six Verdant Reach graybox maps, side-quest routes, two normal encounters, Signature tutorial, Roots puzzle/checkpoints, three-phase Thornwarden, first-chapter ending/post-chapter travel, lazy Phaser loading, and scoped 2D background/portrait increments were deleted by explicit user decision. They are historical records, not current functionality or verification.
- **Current 3D boundary:** `CURRENT_STATUS.md` is authoritative. Default `/` implements one Havenwood map; live creator/appearance; Eira, Orren, Kael, and Mira scoped interactions; Orren/Mira relationship/journal records; Mira’s real resource rest and 30-minute world-clock advancement; one Briarling; scoped combat/gates; schema-4 local saves with earlier-3D migration; synthesized audio; and deterministic cinematic PNG capture. It does not establish chapter parity.
- **Next major dependency:** build real Old Watchtower and Whispering Forest pickup routes before offering Kael/Mira quests and rewards; then rebuild remaining chapter maps/mechanics/Roots/Thornwarden/conclusion natively in 3D. Save recovery/deletion UI, accessibility, video export, hardware/device, and long-session acceptance follow in dependency order.
- **Unresolved decisions:** Final rendering/scale targets, final font/asset licences, exact regional geography, full Signature catalogue, complete story reveals, Uncrowned biography and powers, New Game Plus carry-over rules, supported device matrix, performance budgets, and whether any deleted-2D save import is ever desired. No such importer exists now.
- **New canon introduced by runtime increments:** Current Pulse costs/timings, Orren/Mira relationship/journal branches, Mira’s rest rule, and the schema-4 world clock are scoped implementation records, not approval of the complete Veyra/story canon. Former root-seal order, sanctuary behavior, Thornwarden patterns, and chapter-ending text belong to removed 2D history unless separately reapproved for 3D.
- **Relevant dependencies:** Current 3D slice → real NPC pickup/reward routes → remaining chapter content → presentation/accessibility/recovery/device stabilization → reusable expansion systems → later regions/full story → mastery/endgame → optional New Game Plus.

**Current verification is 30/30 unit tests in 6 files, 7/7 default-route Chromium/WebGL scenarios in 3.0 minutes, strict typecheck, and a 626-module production build. Fresh SwiftShader performance samples are diagnostic only. No full milestone, full expansion feature, full chapter, full-story ending, final asset set, endgame system, hardware certification, video export, or full game is claimed complete.**
