# TESTING REPORT

**Project state:** IN DEVELOPMENT — verified graybox first-chapter gameplay route; full game acceptance incomplete  
**Latest update:** 2026-12-18  
**Game / save schema:** 0.3.0 / 2  
**Branch:** `arena/635d2597-stick-verse`

## 1. Latest verification

| Check | Actual result | Status |
|---|---|---|
| Strict typecheck | `npm run typecheck` / `tsc --noEmit` completed without errors | PASS |
| Unit tests | `npm test`: **14 files, 42 tests passed in 2.12 seconds** | PASS |
| Canvas browser suite | `npm run test:e2e`: **16/16 passed in 7.0 minutes** using one worker | PASS |
| Continuous chapter playthrough | Unified creator-to-ending route passed within the suite in **2.4 minutes**; an earlier strengthened run passed in **2.5 minutes** | PASS |
| Dedicated chapter route | Included in the 16/16 suite; passed in **1.2 minutes** | PASS |
| WebGL smoke | `npm run test:e2e:webgl`: **1/1 passed in 7.5 seconds**; renderer reported WebGL | PASS |
| Production build | `npm run build`: strict typecheck plus Vite build passed; **60 modules transformed** | PASS — chunk warning remains |
| Final JavaScript bundle | **1,914.69 kB**, gzip **523.60 kB** | OPEN performance warning |
| Final CSS bundle | **20.33 kB**, gzip **5.15 kB** | PASS |

Browser coverage uses Playwright 1.66.1 with npm-bundled Chromium 158. Desktop scenarios use 1280 × 800; touch scenarios use 390 × 844 with real CDP touch events. Gameplay routes use keyboard, pointer, or touch input and assert actual HUD/dialogue/quest/save outcomes. The deterministic physics suite uses Canvas because software WebGL timing in this sandbox is not a reliable physics benchmark.

## 2. Executed browser acceptance evidence

| Scenario | Actual coverage | Result |
|---|---|---|
| Creator and Eira | Create a traveller, walk to Eira, accept dialogue/quests, save, exit, and reload | PASS |
| Exploration and waystone | Real movement/interactions, objective catch-up, activated-waystone travel, session preservation | PASS |
| Watchtower route | Collect two gears through input, operate the mechanism, verify quest/journal state and full reload | PASS |
| Raised forest route | Jump onto raised platforms and collect the field note without a position bypass | PASS |
| Mobile adventure | Touch movement, jumping, and interaction at 390 × 844 | PASS |
| Three-note quest | Collect all three notes through platforming/input, turn in with Eira, verify one-time reward and reload | PASS |
| Cast branches | Kael, Mira, and Orren branching dialogue, journal/relationship effects, pre-collected-item behavior, and persistence | PASS |
| Orren trust progression | Unified real-input route reaches the trust-2 repeat branch, listens once, and enters the trust-3 dialogue; controller tests also cover the alternate introduction’s one-time-choice boundary | PASS |
| Combat rewards | Signal gating, ! telegraph, held block, heavy/light damage, defeat, exact reward, reload, and reused-signal idempotence | PASS |
| Dodge and pause | Real L-input dodge avoids a telegraphed hit; a 900 ms menu pause causes no damage and does not fast-forward the next hit | PASS |
| Mobile combat | Real touch guard, heavy attack, and light attack defeat the creature; explicit movement/action controls remain usable | PASS |
| Health and knockout | Player health survives save/reload, enemy HP resets transiently, knockout restores health at the entrance, and no defeat reward is granted | PASS |
| Dedicated chapter route | Wrong seal order recovery, no extra Pulse charge on immediate retry, three Thornwarden phases, ending, saved completion, reload, and no boss respawn | PASS |
| Unified current-chapter route | Character creator through all six maps, all three side quests, Orren trust branch, watchtower and Shrine trial, real Verdant Pulse tutorial, ordered Roots puzzle, optional cache, both normal/boss checkpoint knockouts, boss retry and all phases, Eira conclusion, ending panel, save/reload, post-chapter dialogue/travel, and no enemy respawns | PASS |
| Mobile Pulse | Real 390 × 844 touch input spends Veyra, respects cooldown, damages a target, and shows unlocked Pulse without blocking controls | PASS |
| Foundation prototype | Boot, real movement/jumping, collision, camera, and resizing in the separate prototype | PASS |
| Prototype persistence | Save/reload and previous-known-good recovery | PASS |
| Save deletion | Confirmed destructive deletion of the selected local slot | PASS |

The unified route starts from creator state and uses no teleport/state-mutation bypass. At the pre-Signature checkpoint it asserts **150 XP, 40 marks, all three established side quests complete, and Signature/Boss/Return each 0/1**. The chapter conclusion records **Level 5, 130/130 health, 68/68 Veyra, 435 XP, and 134 marks** in the inspected run. These values verify that run; they are not a universal balance target.

### Real checkpoint and retry assertions

- Roots sanctuary knockout: real root-skitter damage produces a grounded recovery around **x = 400–460**, Health **115/115**, Veyra **62/62**, and transient root-skitter HP reset to **42**. The return fight still grants exactly one skitter-fang and its normal one-time reward.
- Arena sanctuary knockout: real Thornwarden damage produces recovery around **x = 320–380**, Health **115/115**, Veyra **62/62**, and boss HP **168 / phase 1** reset. The arena presence reports it is already awake; no story reward is duplicated. Re-entry then completes all three phases normally.
- Knockout grants no combat reward. Enemy HP and boss phase are transient retry state; persistent player health, checkpoint spawn, story flags, and claimed rewards follow session/save rules.

### Visual evidence

Playwright captures are ignored generated artifacts. During the passing unified run, the 390 × 844 Pulse capture and desktop Signature, ending, and post-reload captures were inspected. The ending explicitly says **“Chapter ending”**, **“first chapter, not the ending of Aetherion’s full story”**, and shows Verdant Pulse, Thornwarden disturbance ended, and Level 5 / 134 marks. The post-reload capture shows the restored forest, player resources, and waystone interaction.

The inspected mobile combat capture shows Health **100/100**, Veyra **50/50**, enemy HP **48/48**, a named attack telegraph, readable Left/Right/Attack/Heavy/Dodge/Block/Jump controls, and a notification below the runtime. A later Pulse capture exposed a fixed prompt/notification overlap; the prompt was moved into normal layout and the connected suite rerun. The final inspected Pulse capture shows the prompt above the controls and the notification below them without overlap. Subsequent Playwright invocations clean `test-results`, so these are inspection records rather than retained deliverables.

## 3. Unit and content-validation evidence

- Combat/Veyra/boss: equipment-based light/heavy damage, dodge/block boundaries, health floors, exactly-once rewards, Pulse resource/cooldown/damage/regeneration rules, and deterministic Thornwarden phase transitions.
- Content: map/exit/spawn/NPC/dialogue/quest references, enemy/map/mechanism/boss links, positive combat stats, item metadata, and positive reward counts.
- Quests/dialogue: objective progress, early-item catch-up, completion rewards, relationship effects, duplicate-reward prevention, and conditional-choice visibility. Four controller regressions cover Eira’s all-filtered/visible-choice behavior and Orren’s trust-2 → trust-3 plus alternate-introduction one-time-choice boundaries.
- State/session: schema-2 defaults and validation, schema-1 migration, invalid-mutation rejection, authoritative updates, Signature/awakening validation, and acceptance of an existing schema-2 save produced by game 0.2.0.
- Saves/input/interactions: corrupt/missing data handling, recovery, action mapping, virtual input, and target selection.

## 4. Regressions fixed and retained

- Removed duplicate player gravity; Arcade world gravity is the single owner.
- Retained descending-only one-way platform collision and the corrected third-herb platform/takeoff route.
- Retained target-aware interaction commands and explicit interaction-ID assertions.
- Kept 80 ms HUD snapshots separate from 400 ms position persistence.
- Retained scene cleanup and late-command guards across restart/reload.
- Restored quest item metadata and the established watchtower notification after integration regressions.
- Combat telegraph/cooldown/attack/dodge timers use active-frame delta, so opening a menu or dialogue cannot fast-forward them.
- Notification containers do not intercept controls; only their dismiss buttons accept pointer input. Mobile notification and interaction prompts are in normal layout rather than overlapping fixed layers.
- Arrow glyphs were replaced with explicit Left/Right touch labels after captured rendering showed the glyphs were unreliable; computed DOM styles alone were not accepted as visual proof.
- Dialogue `advance()` filters conditionally visible choices before deciding whether Continue may advance/close. This fixes the post-reload all-choices-filtered defect without hiding a visible required choice.
- Completed Shrine trial status clears after awakening, and chapter-completed Eira dialogue takes priority over unfinished-notes dialogue.
- Orren’s repeat choice now checks its once-only effect flag as well as trust, preventing a visible choice whose effect is already claimed. Controller tests cover both introduction paths; the unified browser route exercises the real trust-3 conversation.
- Enemy HP is transient; player HP, checkpoint spawns, defeat flags, boss story state, and claimed rewards use `GameSession` and schema-2 saves.

## 5. Known issues and unverified scope

- The large Phaser chunk needs code splitting/loading optimization and real-device profiling; the warning threshold was not raised to hide it.
- Software WebGL is slow in this sandbox. Hardware-accelerated browsers, physical mobile devices, frame rate, and long-session memory behavior remain unverified.
- Browsers other than the bundled Chromium and a full accessibility/remapping/device matrix remain untested.
- Current art, animation, and maps are runtime-drawn graybox content. Production sprites, tilemaps, animation sets, music, and audio are absent.
- Additional Signatures/awakening stages, Vows/Domains, advanced combinations, consumables, equipment combinations, mastery/rematches, dynamic weather/events, later regions, companions, rivals, Crownless Hunt, Uncrowned, full-story ending, endgame, and New Game Plus are not implemented.
- The verified ending is the **current first-chapter ending only**. B1/B2/B3/B4 remain unmarked as complete milestones, and none of the 29 full expansion features is accepted complete.
- The current route has one tested successful playthrough pattern and deliberate checkpoint retries. Full balance, alternate puzzle solutions, extensive replay permutations, and exhaustive dialogue combinations remain unverified.
- Saves are local IndexedDB saves, not cloud saves. Future content still needs explicit migrations and fixtures.

## 6. Next evidence required

Next complete the remaining B3 presentation/cinematic acceptance and B5 living-world foundations—weather, reusable events, deeper secrets/reactions, and production-readiness review—while hardening the verified chapter route. Then stabilize reusable expansion systems before producing later regions and the remaining main story.

A full-game playtest remains **not possible** while later regions and the full-story ending are absent. Current passes must not be relabelled as B1/B2/B3/B4 milestone completion, full expansion acceptance, full-story completion, endgame verification, or full-game completion.
