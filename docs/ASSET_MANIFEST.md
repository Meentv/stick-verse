# ASSET MANIFEST

**Date:** 2026-12-18  
**Runtime:** default `/` — Babylon.js/Havok 3D only  
**Status:** IN DEVELOPMENT — procedural graybox assets and synthesized audio; no approved production asset set

## Current runtime asset inventory

| Asset | Source / delivery | Current status | Boundary |
|---|---|---|---|
| Traveller modular graybox rig | `src/game3d/world/playerAppearance3D.ts`, `modelFactory.ts` | IN DEVELOPMENT | Procedural meshes/materials shared by creator preview and gameplay; appearance options persist; final art/rig/animation approval absent |
| Eira, Orren, Kael, Mira and Briarling meshes | `src/game3d/world/HavenwoodEnvironment.ts`, `modelFactory.ts` | IN DEVELOPMENT | Runtime-generated graybox characters/enemy; no external models, portraits, sprite sheets, or final animation set |
| Havenwood environment | `src/game3d/world/HavenwoodEnvironment.ts` | IN DEVELOPMENT | One procedural graybox scene with seeded layout, collision, waystone and root gate; other maps absent |
| Ground texture | `src/game3d/world/groundTexture.ts` | VERIFIED for generated texture rules | Seeded complete opaque RGBA texture; unit-tested repeatability/variation; not a production material set |
| Materials, lights and Veyra effects | Babylon materials/lights and runtime mesh effects | IN DEVELOPMENT | Procedural graybox presentation; production PBR textures, VFX sheets, and final lighting are absent |
| Ambience and effects | `src/game3d/core/AudioSystem3D.ts` | IN DEVELOPMENT | Original synthesized Web Audio graph after gesture; no music/SFX files and no dedicated audible-output acceptance |
| Interface | React components and `src/styles/*.css` | IN DEVELOPMENT | Responsive HTML/CSS UI with system fonts; no external font/icon package or complete accessibility audit |
| Havok physics runtime | npm `@babylonjs/havok@1.3.14`, emitted WASM | VERIFIED for scoped runtime initialization | Third-party dependency, not game art; package licence/notices and release redistribution review remain required |
| Cinematic PNG captures | Actual WebGL canvas through runtime/test capture | VERIFIED for tested deterministic PNG path | Test evidence under ignored `test-results/`; not prerecorded gameplay, video export, or a runtime asset pack |

The current scene reported **216 meshes** in the fresh performance samples. That is a diagnostic count for the sampled spawn view/scene, not a production asset budget or proof of optimal batching.

## Deleted 2D assets

All former `public/assets/**` files were deleted with the approved 2D removal. This includes the former world-map/Havenwood/player/Eira concepts, processing sources, runtime portrait/background WebPs, sprites, and related 2D asset files. They are not current runtime assets, are not loaded by the 3D build, and have no current browser verification.

Old rows in historical audits that mention those paths, dimensions, licences, or test totals are frozen history only. Deleting the files does not resolve any former generated-image licence/permission question; equally, those deleted assets must not be cited as an approved or available production set. See `2D_REMOVAL.md`.

## Production asset gaps

- Final modular character art, rigs, animation sets, facial/pose language, and NPC/enemy production models.
- Production environment models/materials, regional kits, collision/visual alignment, LODs, and additional maps.
- Production Veyra/VFX assets and readable combat/cinematic effects.
- Licensed font/icon/UI package and complete accessibility presentation.
- Original or properly licensed music/ambience/SFX files, mixes, and audible-output QC.
- Clean/localisable world map and functional discovery-map interface.
- Asset licence/provenance register and release redistribution review for third-party runtime dependencies.

No concept image, procedural placeholder, successful build, or deleted 2D asset audit is counted as final production-art acceptance.
