# STICKVERSE: THE LAST SIGNAL

Original web-first action-adventure RPG project set in Aetherion. **In development; the full game is not complete.**

## Current runtime

**Package 0.4.0 · game `0.4.0-3d.4` · 3D save schema 4**

The default **`/`** route is now the only game runtime: React + strict TypeScript + Babylon.js 9.40.0 + Havok 1.3.14. There is no Phaser/2D fallback and no supported `?game3d=1` or `?legacy=1` route switch.

The former 2D runtime, image assets, and tests were deliberately removed. Its six-map chapter, side-quest routes, Thornwarden battle, chapter ending, and recovery coverage are **not** available in this build and have not been represented as ported to 3D. See [docs/2D_REMOVAL.md](docs/2D_REMOVAL.md) for the scope record.

The current 3D vertical slice includes:

- A lazy live character creator and shared gameplay appearance rig.
- One procedural Havenwood scene with movement, jumping, third-person camera, collision, keyboard/mouse input, and touch controls.
- Eira’s introduction and main-slice quest; Orren’s persistent choices/journal; Kael’s introduction; and Mira’s observation and real rest interaction.
- One telegraphed Briarling encounter with weapon-dependent light/heavy attacks, block, dodge, and Verdant Pulse.
- A waystone/root-gate quest, field journal, and manual local save/continue.
- Schema-4 saves with a world clock; earlier **3D** schema-1/2/3 records migrate on load. This is not a deleted-2D save converter.
- Gesture-unlocked synthesized ambience/effects and an eight-second deterministic cinematic with actual PNG capture.

**This is a narrow vertical slice, not chapter-equivalent or the full game.** Kael’s repair quest and Mira’s gathering quest are intentionally not offered until their real pickup routes and rewards exist.

## Verified at this boundary

- Strict TypeScript passes.
- **30/30 unit tests in 6 files** pass.
- **7/7 Chromium/WebGL scenarios** pass in **3.0 minutes**, all using default `/`.
- Production build passes with **626 modules**; no Phaser or deleted 2D asset references are emitted.
- Fresh development and production-preview performance reports contain `pageErrors: []`. They are short SwiftShader software-renderer samples, not hardware or physical-device certification.

Exact commands, captures, hashes, performance values, and limitations are in [TESTING_REPORT.md](TESTING_REPORT.md). The authoritative feature boundary is [CURRENT_STATUS.md](CURRENT_STATUS.md).

## Controls

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Move | WASD / arrows | Directional pad |
| Camera | Drag / wheel | Drag |
| Jump | Space | Jump |
| Interact / advance | E | E / dialogue buttons |
| Light / heavy attack | J / K | Attack / Heavy |
| Dodge | Shift | Dodge |
| Block (hold) | B or right mouse | Block (hold) |
| Verdant Pulse | Q | Pulse |
| Pause | Escape | Pause |

The Briarling’s visible/text windup can be blocked or dodged. Pulse costs 35 focus and has a six-second cooldown. Mira’s rest restores health, focus, and stamina and advances the world clock by 30 minutes, capped at seven days.

## Run and verify

```bash
npm ci
npm run dev -- --host 0.0.0.0
```

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run test:performance:3d
```

For a built-assets performance sample after `npm run build`:

```bash
GAME3D_PERFORMANCE_MODE=production-preview npm run test:performance:3d
```

Browser tests use Chromium bundled through npm. Performance output defaults to `.cache/stickverse/`; `GAME3D_PERFORMANCE_OUTPUT` and `GAME3D_PERFORMANCE_FRAMES` select explicit report/capture paths.

## Explicitly not implemented or certified

- The deleted 2D chapter or full 3D chapter parity: other maps, watchtower/Roots mechanisms, real Kael/Mira pickup quests and rewards, Thornwarden, and the first-chapter conclusion.
- Later regions, additional Signatures/Vows/Domains, companions, dynamic events, full-story ending, endgame, and New Game Plus.
- Previous-known-good recovery UI, confirmed save deletion UI, cloud saves, automated backups, and a complete corrupt-save recovery policy. The store has a delete method, but the UI does not expose a confirmed deletion flow.
- Production art/animation/music/SFX, working video export, and release asset licences.
- Hardware-accelerated/physical-device/other-browser acceptance, long-session memory certification, and a release performance budget.
- Complete modal focus/screen-reader accessibility, remapping, and gamepad support.

## Documentation

1. [CURRENT_STATUS.md](CURRENT_STATUS.md) — authoritative runtime and verification boundary.
2. [CONTENT_STATUS.md](CONTENT_STATUS.md) — scoped feature status.
3. [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) — retained 3D source and save architecture.
4. [AI_TESTING_PROTOCOL.md](AI_TESTING_PROTOCOL.md) and [TESTING_REPORT.md](TESTING_REPORT.md) — test rules and executed evidence.
5. [GAME_BIBLE.md](GAME_BIBLE.md) — creative canon and continuity ledger.
6. [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) — dependency-ordered 3D work.
7. [docs/2D_REMOVAL.md](docs/2D_REMOVAL.md) — deleted scope and compatibility consequences.

Older files under `docs/` may preserve design or audit history. Their banners identify deleted 2D implementation references; those references are not current routes, assets, or test commands. Procedural meshes, materials, ground texture, and synthesized audio are runtime-generated graybox scope, not an approved production asset collection.
