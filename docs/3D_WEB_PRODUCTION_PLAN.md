# STICKVERSE — 3D WEB PRODUCTION PLAN

**Status:** IN DEVELOPMENT — default Babylon/Havok vertical slice; 2D removed, chapter parity and production acceptance incomplete  
**Date:** 2026-12-18  
**Direction:** Web-first full 3D action RPG with deterministic cinematic presentation; native PC phase follows web completion  
**Current runtime boundary:** default `/` is the only supported runtime. The Phaser/2D runtime, assets, tests, and route switch were explicitly deleted; no alternate 2D route remains.

## Current implementation addendum — package 0.4.0 / schema 4

The approved product direction and acceptance rules still apply. The engine decision recorded below is **superseded implementation history**, not the current stack. The implemented runtime uses Babylon.js **9.40.0**, Havok **1.3.14**, React, strict TypeScript, and Vite; these npm dependencies are pinned in `package.json`/`package-lock.json` rather than downloaded through the old Godot binary route.

| Milestone | Current evidence-based state | Remaining boundary |
|---|---|---|
| M0 — Toolchain proof | VERIFIED for npm/web/Chromium toolchain | Strict typecheck and production build pass; real Chromium WebGL 2 input works. This is not Godot/native/export-toolchain verification. |
| M1 — Original 3D foundation | VERIFIED for one modular graybox scene | Creator appearance, Havenwood movement/jump/camera/collision/touch, and cleanup have focused evidence; full visual and physical-device acceptance remain open. |
| M2 — Playable RPG vertical slice | VERIFIED only for the documented slice | Eira, Orren, Kael/Mira scoped interactions/rest, one Briarling, combat/gate, schema-4 saves, and reload pass. Real Kael/Mira pickup quests and the rest of the chapter are absent. |
| M3 — Deterministic cinematic draft | IN DEVELOPMENT | Eight-second shot, seeking, restoration, and repeated-PNG determinism have evidence; six-shot look rounds, WAV/MP4 export, and audible-output acceptance remain unfinished. |
| M4 — 2D removal / chapter parity | 2D REMOVED; parity NOT ACHIEVED | The user explicitly chose delete-now. Six-map chapter, real NPC pickup quests/rewards, Roots/Thornwarden, ending, and equivalent recovery coverage must be rebuilt in 3D. |
| M5 — Web game completion | NOT ACHIEVED | Later content, accessibility, recovery/deletion, hardware/device, long-session, production art/audio, and release acceptance remain. |
| M6 — Native PC phase | NOT STARTED | No native build or certification is claimed. |

Current evidence and exact limitations live in `CURRENT_STATUS.md`, `CONTENT_STATUS.md`, `TECHNICAL_ARCHITECTURE.md`, and `TESTING_REPORT.md`. Software-renderer performance samples are diagnostic only.

---

## Historical engine-selection and production plan — retained audit

> Sections 1–6 preserve the original Godot decision and milestone wording. Read the addendum above for current implementation state; do not cite “Selected,” “No 3D gameplay,” or “No current dependencies” below as current facts. The later explicit delete-now decision also supersedes the historical M4 parity-first retirement gate below.

## 1. Approved product direction

- Replace the 2D gameplay presentation with original, modular 3D characters, environments, animation, combat, and camera systems.
- Deliver a real browser game, not an MP4 presented as gameplay.
- Use the same 3D scenes and systems for short deterministic cinematic sequences.
- Preserve the established Aetherion story, cast, Veyra rules, quests, and progression canon unless a later explicit change says otherwise.
- Retire the 2D runtime when the replacement is verified; do not maintain it as a permanent alternate game mode. Git history remains the migration reference.
- Complete the web game before the later native PC production phase. Godot permits the same GDScript project to target desktop platforms then.

This is a multi-stage production plan. A vertical slice will not be described as the complete game, commercial readiness, or evidence of million-player scale.

## 2. Engine decision

| Candidate | Benefit | Limitation / decision |
|---|---|---|
| **Godot 4.8** | Full 3D engine, GDScript, physics, animation, UI, audio, web and native exports, headless CI export, fixed-FPS Movie Maker, MIT licence | Web uses WebGL 2 Compatibility rather than Forward+/Mobile or WebGPU. **Selected** because it is complete, testable here, and reusable for the later PC phase. |
| Babylon.js | Strong browser engine, Havok physics, animation retargeting, WebGL/WebGPU, native hosts, Apache-2.0 | Viable fallback, but cinematic and native production workflows require more custom integration than Godot. |
| PlayCanvas | MIT, smaller npm engine, official editor, WebGL 2/WebGPU, good React/Vite fit | Viable fallback, but less direct same-project native PC production and deterministic movie workflow. |
| Unity 6.6 | Strong C# ecosystem and same-project web/native target | Proprietary and too heavy to install and verify in this sandbox. |
| Unreal Engine 5.9 | Strongest native/high-end toolset | Rejected for this environment: recommended 32 GB RAM/8 GB VRAM versus approximately 4 GB/no GPU here, and typical installed builds exceed available storage. |

Primary sources: [Godot licence](https://godotengine.org/license/), [Godot web export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html), [Godot command line](https://docs.godotengine.org/en/latest/tutorials/editor/command_line_tutorial.html), [Godot Movie Maker](https://docs.godotengine.org/en/stable/tutorials/animation/creating_movies.html), [Godot system requirements](https://docs.godotengine.org/en/stable/about/system_requirements.html), [Babylon specifications](https://www.babylonjs.com/specifications/), [PlayCanvas engine](https://github.com/playcanvas/engine), [Unreal Linux requirements](https://dev.epicgames.com/documentation/unreal-engine/linux-development-requirements-for-unreal-engine?lang=en-US).

## 3. Selected technical stack

- **Engine:** Godot **4.8 stable**, standard Linux x86_64 build.
- **Game language:** **GDScript** for web and later native exports. C# is not used because Godot 4 C# projects cannot export to web.
- **Web renderer:** Compatibility / WebGL 2, initially single-threaded for simpler hosting. Threaded export may be evaluated later with the required cross-origin isolation headers.
- **Native renderer:** Compatibility first for shared visual parity; Forward+ may be evaluated during the later PC phase.
- **Cinematic:** deterministic scene time, fixed physics steps, seeded randomness, fixed-FPS capture, PNG sequence and WAV, then H.264/AAC MP4.
- **Browser verification:** Playwright with npm-bundled Chromium and real keyboard/pointer/touch input.
- **No current dependencies:** Unreal, Blender MCP, PlayCanvas, Babylon.js, Unity, external models, or external art/audio packs.

## 4. Pinned download route

All binaries and dependency caches stay under **`.cache/stickverse/`**, which is ignored by Git and excluded from workspace snapshots. Source, scenes, scripts, tests, licences, and final deliverables remain in the project.

| Tool | Exact source | Download size | Licence / handling |
|---|---|---:|---|
| Godot 4.8 Linux editor | `https://github.com/godotengine/godot/releases/download/4.8-stable/Godot_v4.8-stable_linux.x86_64.zip` | 66,987,858 bytes | MIT; retain licence and third-party notices |
| Godot 4.8 export templates | `https://github.com/godotengine/godot/releases/download/4.8-stable/Godot_v4.8-stable_export_templates.tpz` | 1,351,038,273 bytes | MIT and component licences; extract only web templates needed for this phase |
| Godot checksums | `https://github.com/godotengine/godot/releases/download/4.8-stable/SHA512-SUMS.txt` | 5,559 bytes | Verify before extraction |
| FFmpeg/FFprobe | `https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/autobuild-2026-12-16-13-58/ffmpeg-n9.1-53-gc00b149001-linux64-gpl-9.1.tar.xz` | 64,495,816 bytes | GPL build with H.264 encoder; local production tool only, not bundled with the game or committed |
| FFmpeg checksums | `https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/autobuild-2026-12-16-13-58/checksums.sha256` | 5,696 bytes | Verify the exact pinned archive |
| Browser test dependencies | `@playwright/test@1.66.1` and `@sparticuz/chromium@158.0.1` | Roughly 200–350 MB unpacked including browser/runtime files | Apache-2.0 / MIT plus Chromium third-party notices; install only under `.cache/stickverse/browser/` |

The GPL FFmpeg build is used as a separate local encoder, not linked into game code. Its binary will not be distributed with the game. FFmpeg’s own licence and legal notices must be reviewed before any future redistribution: https://www.ffmpeg.org/legal.html.

## 5. Production milestones

### M0 — Toolchain proof

Verify checksums, Godot version, headless import, web-template installation, web export, Chromium WebGL 2 startup, real input, FFmpeg H.264/AAC encoders, and FFprobe. Record actual sizes and failures. No gameplay claim yet.

### M1 — Original 3D foundation

Build a modular original Havenwood graybox with real metre scale, a third-person camera, player movement, jumping, collision, camera collision, keyboard/mouse and touch input, deterministic fixed-step updates, and scene cleanup. Inspect six blockout frames before adding materials.

### M2 — Playable RPG vertical slice

Add an original modular player mesh/rig, Eira, real interaction and dialogue, one readable enemy encounter, light/heavy attack, dodge, Verdant Pulse with cost/cooldown/counterplay, one ability gate, journal/quest state, and versioned local save/reload. Every control must change real game state.

### M3 — Deterministic cinematic draft

Use the same 3D scene for the brief in `MOTION_STUDIO_BRIEF.md`. Render six blockout stills, inspect them, perform at least three documented look-fix rounds, check repeatability and motion numerically, synthesize original sound, and export a draft MP4. Ask before any long final render and provide a measured estimate.

### M4 — Chapter parity and 2D retirement

This superseded plan proposed migrating the chapter before removing 2D. The user later explicitly approved deleting 2D now despite the parity gap. Current work must rebuild the Old Watchtower/Whispering Forest routes, remaining maps, Roots/Thornwarden, ending, and recovery natively in 3D; no legacy fallback remains.

### M5 — Web game completion

Complete reusable living-world systems, remaining approved first-region content, accessibility, performance, device coverage, full-story dependencies, and release acceptance before declaring the web phase complete.

### M6 — Later native PC phase

Only after web completion: evaluate native Forward+ presentation, desktop input, performance, packaging, and platform-specific acceptance using the same project where practical.

## 6. Cross-cutting acceptance rules

- Same `t` produces the same cinematic frame; no wall-clock or unseeded randomness.
- Physics and particles use fixed steps; any history-dependent simulation is baked and read by time.
- Inspect actual PNG frames, not only source code or successful commands.
- Test real input and observable state; no teleport/state-mutation bypasses in acceptance tests.
- Record frame rate, draw calls where available, memory, load size, errors, and physical-device limitations honestly.
- Keep generated caches, downloaded binaries, and intermediate frames out of Git.
- Update `GAME_BIBLE.md`, `CONTENT_STATUS.md`, `DEVELOPMENT_ROADMAP.md`, and `TESTING_REPORT.md` at every logical boundary.
