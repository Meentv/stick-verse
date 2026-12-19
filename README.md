# STICKVERSE: THE LAST SIGNAL

Original 2D action-adventure RPG project set in Aetherion.

## Current status

**IN DEVELOPMENT — game version 0.3.0, save schema 2.** The graybox **Verdant Reach: The Awakening** route is playable from character creation through a real chapter ending and post-chapter save/reload. The full original game, later regions, production presentation, expansion features, and endgame are not complete.

Implemented and scenario-tested in the current chapter route:

- Vite + React + strict TypeScript with Phaser **4.3.0**, WebGL smoke coverage, and deterministic Canvas browser tests.
- Character creation with saved appearance and starting-weapon choice; appearance does not select a Signature.
- Runtime-drawn graybox Havenwood, Whispering Forest, Old Watchtower, First Resonance Shrine, Forgotten Roots, and Thornwarden Arena maps, plus a scoped 960×540 Havenwood far-background WebP pilot with vector fallback.
- A scoped 232×284 Eira dialogue-portrait WebP with initial fallback; it loads only when her dialogue opens and is not a world sprite or animation.
- Movement, jumping, one-way platforms, collision, camera, target-aware interactions, locked exits, mechanisms, collectibles, and activated-waystone travel.
- Eira, Kael, Mira, and Orren schedules, branching dialogue, persistent relationships, three side-quest loops, inventory, and readable journal records. Orren’s trust-2 repeat branch can now legitimately reach his trust-3 dialogue.
- A real main-quest chain: watchtower investigation → three-action Resonance Shrine trial → **Verdant Pulse** awakening at Resonance → ability-sealed root road → ordered Leaf/Stone/Star dungeon puzzle → Thornwarden → return to Eira → chapter-ending panel.
- Verdant Pulse on **Q** and touch: 10 Veyra cost, 1100 ms cooldown, delayed regeneration, real enemy damage, timed boss-telegraph interruption, and main/optional resonance-seal use. It grants no invincibility.
- Forgotten Roots and arena sanctuaries with reusable healing, persistent knockout spawns, and transient enemy/boss health on retry.
- A dedicated three-phase Thornwarden controller with named telegraphs, deterministic patterns, recovery damage openings, pulse resistance, one-time rewards, post-boss world state, and no respawn after the ending save is reloaded.
- Basic moss-skitter and root-skitter combat with light/heavy attacks, dodge, block, persistent player health, knockout recovery, and exactly-once rewards.
- Keyboard and touch actions, responsive HUD/map/settings, real-input browser routes, and inspected 390 × 844 combat/Pulse layouts. Small-screen HUD, enemy/boss rosters, trial instructions, and notifications now flow above the canvas; no position or state bypasses are used.
- Lazy `GameRuntime` loading with cancellation/error feedback and Vite/Rolldown Phaser/React vendor splitting; the production build has no large-chunk warning.
- Authoritative session state and versioned IndexedDB saves with schema-1 migration, schema-2 saves from game 0.2.0 remaining valid, full-reload restoration, previous-known-good recovery, and confirmed deletion.
- A separate physics/save-recovery prototype remains available; it is not represented as the adventure.

Current verification: **44 unit tests in 15 files, 19/19 Canvas browser scenarios, and 1/1 WebGL smoke scenario pass**. Strict typecheck and production build pass with split app/React/Phaser/runtime chunks and no large-chunk warning. See [TESTING_REPORT.md](TESTING_REPORT.md) for exact scope, final profile, and limitations.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | A/D or arrow keys | Left/Right buttons |
| Jump | Space | Jump |
| Interact / advance dialogue | E | Interact / dialogue buttons |
| Light attack | J | Attack |
| Heavy attack | K | Heavy |
| Dodge | L | Dodge |
| Block (hold) | Shift | Block (hold) |
| Verdant Pulse after awakening | Q | Pulse (appears only when unlocked) |
| Pause/menu | Escape | Menu |

Enemy and boss attacks display a **!** telegraph; Thornwarden also names the incoming attack and phase. Blocking reduces damage, dodging avoids it when timed correctly, and recovery openings increase boss damage taken. Menu and dialogue pauses freeze combat timers.

## Run locally

```bash
npm install
npm run dev -- --host 0.0.0.0
```

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run test:e2e:webgl
```

The browser tests use Chromium bundled through npm, so no external browser download is required.

## Explicitly not implemented

The introductory cinematic, additional Signatures and awakening stages, Vows/Domains, advanced combat combinations, consumable actions, equipment combinations, mastery/rematches, audio, the full production art/tilemap set, Frostfall/Solaris/Skyreach/The Hollow, companions, dynamic weather/events, rivals, Crownless Hunt, Uncrowned, the full main-story ending, endgame/mastery, and New Game Plus.

The current ending is explicitly a **first-chapter ending**, not the ending of Aetherion’s full story. Future-content save fields do not imply playable systems.

## Start here

1. [GAME_BIBLE.md](GAME_BIBLE.md) — creative baseline, twelve-volume plan, and continuity ledger.
2. [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) — feature dependencies and production order.
3. [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) — current runtime, state, combat, Veyra, boss, and persistence architecture.
4. [AI_TESTING_PROTOCOL.md](AI_TESTING_PROTOCOL.md) — executed coverage and remaining acceptance plan.
5. [CONTENT_STATUS.md](CONTENT_STATUS.md) — scoped implementation status.

## Visual production planning

- [Art Bible](docs/ART_BIBLE.md)
- [Aetherion World-Map Specification](docs/WORLD_MAP.md)
- [Five Regional Map Specifications](docs/REGION_MAPS.md)
- [Asset Production Checklist](docs/ASSET_PRODUCTION_CHECKLIST.md)
- [Repository Audit](docs/REPOSITORY_AUDIT.md)
- [Visual Production Plan](docs/VISUAL_PRODUCTION_PLAN.md)
- [Performance Plan](docs/PERFORMANCE_PLAN.md)
- [Asset Manifest](docs/ASSET_MANIFEST.md)

The current runtime-drawn graybox is deliberately not final art; the scoped Havenwood background and Eira dialogue-portrait pilots do not complete the production set. Concept art is not a production sprite, and an illustrated map is not a production tilemap. Generated-image licences remain unverified; the assistant-proposed Eira portrait also awaits final art approval. No cloud-save, full-milestone, full-game, endgame, or 99.9%-completion claim is made.
