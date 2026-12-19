# PERFORMANCE IMPROVEMENT PLAN

**Date:** 2026-12-18  
**Baseline:** game 0.3.0 / save schema 2 / local HEAD `c8c552f`  
**Status:** IN DEVELOPMENT — P1/P2 and the scoped V1/V2/mobile increments pass the final required suite; device, full-WebGL, long-session, and production-wide profiling remain open

## 1. Baseline evidence

- Production build: **60 modules**, JavaScript **1,914.69 kB** (**523.60 kB gzip**), CSS **20.33 kB** (**5.15 kB gzip**). Vite reports a chunk over the configured 1600 kB warning limit; the limit must not be raised to conceal it.
- Fresh tests: strict typecheck PASS; **42/42 unit tests**; **16/16 Canvas E2E**; **1/1 WebGL smoke**; build PASS with warning.
- Development Chromium/Canvas Havenwood profile: navigation to network idle **1,065 ms**, one **62 ms** long task; idle/movement samples averaged **16.64 ms/frame**, p95 **16.70 ms**, max **16.80 ms**, with no sampled frame over 50 ms. A five-second movement CPU profile averaged **16.59 ms/frame**.
- The profile included Canvas graphics and React development runtime work. Short heap samples were approximately **11.53 MB → 12.11 MB**; this is not a leak or device-memory certification.
- Mobile capture at 390×844 had no horizontal overflow, but the canvas was only about **374×211 CSS px** and the HUD/controls occupied substantial vertical space.

These are baseline observations, not proof that Phaser or scene construction is the largest runtime bottleneck in every map.

### Implemented increment evidence (final required suite passed)

- **P1:** `GameCanvas` now dynamically imports `GameRuntime`, guards late completion with cancellation, destroys constructed runtimes on cleanup, and exposes import failures through the existing error overlay. The first split build reduced the initial app chunk to **293.32 kB / 90.16 kB gzip** and separated a **1,622.99 kB / 434.79 kB gzip** runtime chunk.
- **P2:** installed Vite 8/Rolldown `output.codeSplitting.groups` now separates Phaser and React vendors. The latest build has **no large-chunk warning**: initial app **76.12 kB / 22.92 kB gzip**, React vendor **217.86 kB / 67.88 kB gzip**, Phaser vendor **1,548.26 kB / 412.65 kB gzip**, and GameRuntime **75.02 kB / 22.45 kB gzip**. Total downloaded JavaScript is not claimed to be smaller; the improvement is deferred loading and cacheable boundaries.
- **Production preview:** real creator → Havenwood → movement → Eira dialogue/portrait → journal → save flow passed with the split chunks; the Havenwood WebP and portrait returned HTTP 200, and no page errors or failed requests were recorded. Mobile layout had `scrollWidth = 390`, canvas top **214**, HUD bottom **207**.
- **V1/V2/mobile:** the exact 960×540 / 28,984-byte background WebP renders behind the existing scene; the 232×284 / 12,230-byte Eira portrait loads only on dialogue and restores initial E on error. Forced asset failures retain vector/initial fallbacks. Small-screen HUD/roster/trial/notification panels flow above the canvas, with real combat/trial/boss assertions.

The final complete suite passes **44/44 units, 19/19 Canvas scenarios, 1/1 WebGL smoke, strict typecheck, and build**. A final production Canvas profile recorded navigation wall time **550 ms**, one **67 ms** long task, idle/movement averages **16.666 ms**, p95 **16.80/16.70 ms**, max **16.80 ms**, and no sampled frames over 50 ms. The menu requested only app/React chunks before Phaser/runtime/background loaded on game entry; the portrait was absent before dialogue and requested afterward. These results do not replace hardware WebGL/mobile profiling or long-session memory testing. See `TESTING_REPORT.md` for exact evidence.

## 2. Workstreams and order

### P1 — Lazy runtime boundary (first small task; implemented, focused checks pass)

- Remove the static runtime value import from `GameCanvas`; dynamically import `GameRuntime` only when a game screen mounts.
- Guard asynchronous completion with cancellation and destroy any constructed runtime during cleanup.
- Keep the existing bridge/status UI truthful during chunk loading and report import/construction failures visibly.
- Preserve the same `GameRuntime`, Phaser scenes, `ActionInput`, session, and props. No save or gameplay changes.
- Compare production chunk files and run creator/prototype/adventure smoke tests, including exit/re-entry.

### P2 — Beneficial code splitting and loading (vendor split implemented; further measurement remains)

- Separate the Phaser vendor/engine chunk from adventure/scene/content chunks using dynamic import boundaries and Vite 8/Rolldown-supported configuration verified against the installed types.
- Lazy-load creator/adventure-only UI where measurement shows a benefit; avoid numerous tiny chunks and waterfalls.
- Preload only the next critical chunk/assets; provide a real loading indicator, error/retry path, and cancellation when leaving a screen.
- Set a bundle budget from measured target devices. Do not hide warnings by increasing `chunkSizeWarningLimit`.

### P3 — Scene and asset lifecycle

- Inventory texture keys, Graphics objects, tweens, timers, listeners, physics colliders, and scene restarts.
- Load map-specific images/audio at scene boundaries; share stable common textures; release map-specific resources only when no active scene references them.
- Make shutdown idempotent and cover late commands/async loads after exit or restart.
- Cache static scenery where it reduces redraw cost without changing collision or camera behaviour.
- Test repeated map transitions, save/exit/re-entry, knockout/restart, and long sessions for listener/texture growth.

### P4 — Rendering and mobile

- Profile Canvas and hardware WebGL separately in Havenwood, forest combat, shrine effects, roots, and Thornwarden.
- Reduce per-frame Graphics clearing/redrawing and unnecessary React snapshots only after profiling; batch static geometry and cap particles/effects.
- Evaluate antialiasing, device-pixel-ratio cap, texture compression/atlas size, draw calls, and FIT scaling on representative mobile hardware.
- Recompose the mobile HUD/canvas/control layout for readable actors and telegraphs, safe areas, and touch targets; retain normal-layout prompt/notification fixes and reduced-motion/effects options.
- Never trade away telegraph readability, collision fairness, or input responsiveness for frame rate.

### P5 — Saves and state update cost

- Measure `structuredClone`, full `validateGameState`, subscriber notification, and IndexedDB writes under realistic state sizes before optimising.
- Separate high-frequency transient runtime snapshots from authoritative persistent mutations where beneficial; batch position/play-time/Veyra updates without losing knockout, quest, reward, or checkpoint semantics.
- Retain validation at save/load and structural trust boundaries, previous-known-good recovery, and schema-2 compatibility. Add real historical fixtures and explicit migrations for any new persisted settings/content.
- Do not autosave more frequently merely to simplify rendering; IndexedDB writes remain asynchronous and error-visible.

### P6 — Input, audio, and errors

- Preserve central action mapping, press consumption, modal pausing, pointer capture, and detach on shutdown. Add visibility/blur reset coverage and test rapid touch cancellation/re-entry.
- Implement audio only with real assets and a Web Audio graph: user-gesture unlock, music/SFX buses, volume/mute persistence, cleanup, and unsupported-browser errors. Until then, keep the existing honest “audio not implemented” disclosure.
- Add error boundaries/fallbacks for lazy chunks and asset loads; log actionable diagnostics without exposing save contents or credentials. Test missing/corrupt saves, failed chunk/asset loads, and runtime construction failure.

## 3. Measurement gates

For each increment record: chunk sizes/gzip, navigation and long tasks, frame average/p95/max and long frames, CPU profile top functions, JS heap over a repeated route, texture/asset counts where available, and desktop/mobile captures. Use the same route and browser mode for before/after comparisons.

A performance change is accepted only if it improves the measured target without regressions in the existing real-input chapter tests, save recovery/migration, camera/collision, mobile controls, or error behavior. Physical-device and non-Chromium results remain explicitly separate from sandbox results.
