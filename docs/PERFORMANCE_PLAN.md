# PERFORMANCE PLAN AND CURRENT DIAGNOSTICS

**Date:** 2026-12-18  
**Runtime:** default `/` — Babylon.js 9.40.0 / Havok 1.3.14  
**Status:** IN DEVELOPMENT — short SwiftShader samples only; no hardware/device or release-budget certification

## Latest executed samples

Final verification passed strict typecheck, **30/30 unit tests in 6 files**, **7/7 default-route browser scenarios in 3.0 minutes**, and a **626-module** production build. Performance was sampled separately to avoid contention with the browser suite.

Both current reports use npm-bundled Chromium 158.0.8127.0, WebGL 2, SwiftShader software rendering, a five-second warm-up, and five-second idle/moving samples at 1280×800 desktop and 390×844 touch mobile.

| Mode | Desktop idle / moving | Mobile idle / moving | Mesh count | Page errors |
|---|---:|---:|---:|---:|
| Vite development | 12.347 / 16.287 fps | 18.691 / 17.649 fps | 216 | 0 / 0 |
| Vite production preview | 14.225 / 16.362 fps | 19.431 / 20.961 fps | 216 | 0 / 0 |

Evidence:

- `3D_PERFORMANCE_DYNAMIC_SCALING.json`
- `3D_PERFORMANCE_PRODUCTION_PREVIEW.json`
- Ignored captures under `.cache/stickverse/frames/3d-only-development/` and `3d-only-production/`

Desktop active meshes/draw calls were 60/60; mobile were 53/53. Desktop render scale was approximately 2.633 (486×267), and mobile was 1.5 (260×405). Exact warm-up, frame intervals, p95/max, over-50 ms counts, and capture paths are in the JSON files.

These newer samples are lower than some older pre-NPC samples. The scene changed and software-renderer runs vary significantly; these short samples do not prove a causal regression or a production speedup. `3D_PERFORMANCE_2026-12-18.json` is an older dated snapshot, not the current 216-mesh result.

## Reproduce

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
npm test
npm run build
npm run test:e2e

GAME3D_PERFORMANCE_OUTPUT=docs/3D_PERFORMANCE_DYNAMIC_SCALING.json \
GAME3D_PERFORMANCE_FRAMES=.cache/stickverse/frames/3d-only-development \
node tests/performance/game3d-performance.mjs

GAME3D_PERFORMANCE_MODE=production-preview \
GAME3D_PERFORMANCE_OUTPUT=docs/3D_PERFORMANCE_PRODUCTION_PREVIEW.json \
GAME3D_PERFORMANCE_FRAMES=.cache/stickverse/frames/3d-only-production \
node tests/performance/game3d-performance.mjs
```

Run samples separately, record the renderer, and inspect the actual captures. Do not run development and production samples concurrently and compare them as controlled benchmarks.

## Current observations

1. **Software frame pacing needs investigation.** Current idle/moving samples contain many intervals over 50 ms. They are not acceptable evidence for a release frame-rate target.
2. **Appearance code is a large lazy chunk.** Final `playerAppearance3D` output is about 1,039.82 kB / 253.54 kB gzip. Measure import/parse cost and dependency graph before changing architecture.
3. **Runtime and WASM remain significant.** `BabylonGameRuntime` is about 288.47 kB / 70.76 kB gzip; Havok WASM is about 2,094.56 kB / 668.98 kB gzip.
4. **Active draw calls are lower than total mesh count.** Static batching/scaling are implemented, but total 216 meshes, shadows, materials, physics, and CPU/GPU costs still require profiling.
5. **No long-session evidence exists.** Short heap/frame samples would not establish leak freedom, repeated-transition cleanup, combat/boss memory, or thermal behavior.

## Dependency-ordered optimization work

1. Repeat short samples to quantify variance, then profile representative hardware-accelerated browsers and physical devices.
2. Capture CPU/GPU frame timelines, long tasks, render/physics/update costs, memory, and network parse/load cost for creator, gameplay, dialogue, combat, and cinematic separately.
3. Inspect the appearance chunk’s imports and lazy boundaries; reduce unused Babylon feature imports only with before/after measurements and full regression tests.
4. Profile active draw calls, shadow casters, material switches, transparent effects, static batches, and render scaling at desktop/mobile sizes.
5. Measure Havok step cost and WASM compile/instantiate time; do not remove physics or collision to improve a benchmark.
6. Add repeated scene entry/exit, dialogue/cinematic transitions, combat effects, and long-session memory scenarios with disposal assertions.
7. Set release budgets only from approved target devices and measured requirements. Preserve real gameplay, visual readability, save correctness, and input responsiveness.

## Claim boundary

No hardware acceleration, physical-mobile performance, other-browser compatibility, production speedup, long-session stability, memory certification, or release performance budget is claimed. Current browser correctness passes and software-renderer diagnostics answer different questions.
