# VISUAL PRODUCTION PLAN — AETHERION / VERDANT REACH

**Date:** 2026-12-18  
**Status:** IN DEVELOPMENT — procedural 3D graybox only; final production art and device acceptance incomplete  
**Governing direction:** “Ink lives inside a wounded world.” See `ART_BIBLE.md` for creative proposals and `ASSET_MANIFEST.md` for the current inventory.

## 1. Current visual boundary

Default `/` renders one procedural Babylon/Havok Havenwood scene with a shared traveller appearance rig, four greybox NPCs, one Briarling, seeded ground texture, waystone/root gate, HTML/CSS interface, and synthesized effects. The fresh performance scene reports 216 meshes; this is not a final art or performance budget.

All former 2D concept/reference/runtime image files under `public/assets/**` were deleted. Old background/portrait/sprite audits and their 44/19/1 test totals are removed history, not current visual evidence. No generated-image licence approval is inferred either way.

The current low-poly meshes, flat materials, and system-font UI are placeholders. They do not approve final proportions, ink treatment, PBR materials, animation, regional geography, or production presentation.

## 2. Production workstreams

| Workstream | Required deliverable | Acceptance boundary |
|---|---|---|
| Traveller and cast | Approved modular 3D rigs, silhouette/proportion guide, materials, poses and animation set | Creator options map without broken layers; gameplay collision footprint remains stable; NPC/player readability at desktop/mobile scale; save/reload reconstruction |
| Havenwood environment | Final greybox-to-production geometry/material pass with collision alignment and performant batching/LODs | Walkable routes match visible geometry; camera collision/readability; no missing textures; measured frame/memory cost |
| Additional regions | New native 3D greyboxes before final art | Real routes, spawns, transitions, interactions and persistence exist before a location is called playable |
| Veyra and combat | Readable geometry/motion/sound grammar for Pulse and each later approved discipline | Telegraphs do not rely on colour alone; block/dodge windows remain readable; effects clean up and do not hide input/state |
| Interface | Responsive HTML/CSS or approved UI assets with licensed fonts/icons | Keyboard/touch/screen-reader/focus audit; 390px containment; dialogue/journal/combat overlays do not collide |
| Cinematic | Same-scene deterministic shot presentation and actual export pipeline | Repeated-time evidence, inspected first/middle/last frames, motion/foot-contact review, working video/audio validation — currently absent |
| Audio | Original or licensed production music/ambience/SFX and mix | Gesture/unlock/mute/pause behavior plus dedicated audible-output and loudness/peak QC — currently absent |

## 3. Visual QC protocol

1. Capture actual runtime frames, not only source diagrams or successful screenshot commands.
2. Inspect at least 1280×800 desktop and 390×844 touch layouts for creator, gameplay, each NPC dialogue, journal, combat notice, pause/help, and cinematic.
3. Check silhouette, clipping, camera obstruction, ground/contact alignment, text contrast, non-colour cues, overflow, and overlay collision.
4. Exercise real keyboard/pointer/touch input and save/reload; visual appearance must match persistent state.
5. Record renderer, viewport, build, capture path, page errors, and performance diagnostics. Label SwiftShader captures as software-rendered evidence.
6. Compare repeated deterministic shot times by bytes/hash only for the tested renderer/path; do not infer video or cross-hardware determinism.
7. Recheck performance after production assets are introduced; visual approval is not a frame-rate or memory certification.

## 4. Current executed evidence

Final verification: **30/30 unit tests in 6 files**, **7/7 default-route browser scenarios in 3.0 minutes**, strict typecheck, and **626-module build**. Browser scenarios cover creator/appearance, gameplay, Orren/Kael/Mira dialogue, journal, combat, save/reload, cinematic PNG/collision, and touch/layout.

Inspected boundary captures included Kael’s offer, Mira’s spent-resource offer, Mira’s reloaded journal, and fresh development/production desktop/mobile idle/movement frames. No new overflow or modal collision was observed in those captures. Exact cinematic hashes and current performance values/limits are in `../TESTING_REPORT.md`.

## 5. Next visual dependencies

Build real Old Watchtower/Whispering Forest routes and remaining chapter greyboxes before producing final art for them. Complete interaction and camera/collision acceptance first; then approve modular rig/material/animation targets; then produce and profile small asset batches. Do not revive deleted 2D images as current assets or call the current gate-slice completion a chapter-ending cinematic.
