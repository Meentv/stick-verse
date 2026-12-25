# MOTION STUDIO — FIRST STICKVERSE 3D SHOT BRIEF

**Status:** IN DEVELOPMENT — real-time eight-second deterministic draft exists; intended final MP4/audio master is not exported  
**Date:** 2026-12-18  
**Engine:** Babylon.js 9.40.0 / Havok 1.3.14, Chromium WebGL 2  
**Related plan:** `3D_WEB_PRODUCTION_PLAN.md`

## Current draft evidence and boundary

The default `/` 3D runtime implements the same Havenwood/traveller/waystone subject with deterministic seeking, play/pause, gameplay transform/collision restoration, and actual WebGL PNG capture. The final 7/7 default-route browser run (3.0 minutes) verified 2.4 s → 8 s → 2.4 s; both repeated 2.4-second PNGs are **89,988 bytes** with identical SHA-256 **`bd27838de40a245674afb15110ba5c01fa67f9497edd127e7fea9537ad204d17`**. Latest 2.4/8-second frames were inspected.

This does not complete the intended 1920×1080/60 fps master, six-shot presentation, foot-slide metric, MP4 encode, FFprobe validation, original music/SFX mix, LUFS/true-peak measurement, or dedicated audible-output acceptance. Software-rendered PNG repeatability is not hardware certification. Exact evidence is in `TESTING_REPORT.md`.

## Original proposed shot specification — retained target

The numbered choices and “Done when” criteria below are the original creative/acceptance target, not a checklist already satisfied by the current draft. The original Godot engine label was superseded by the implemented Babylon/Havok stack recorded above.

1. **Idea:** An original traveller follows a hidden Veyra signal through Havenwood and awakens an ancient waystone; the quiet forest at the start is visibly connected and alive at the end.
2. **Hero:** The traveller’s ink-defined 3D silhouette and teal scarf, **1.8 metres** tall, with a **3-metre** root-bound waystone providing scale.
3. **Frame:** **1920×1080**, **60 fps**, **8 seconds** for the intended final; half-size **30 fps** for the first draft. Title/UI stays in the lower-left safe area and never covers the traveller or waystone.
4. **Camera:** Approximately **35 mm equivalent**, **1.6 m** high, one continuous forward dolly behind the traveller toward the waystone so its scale and the awakening are revealed without a cut.
5. **Light:** Warm late-afternoon key from upper left; cool teal Veyra light from the waystone; deep forest shadows remain dark rather than uniformly lifted.
6. **Material:** Cracked stone with moss in crevices, dusty/scuffed traveller cloth and leather, wet leaf edges with restrained specular highlights.
7. **Motion:** Footsteps communicate weight, scarf and foliage respond to seeded wind, the waystone pulses at **2.4 s** and **5.6 s**, then the scene rests for the final **1.5 s**.
8. **Sound:** Forest air throughout; three footsteps around **0.8/1.6/2.4 s**; rising Veyra hum into the **2.4 s** stone hit; a soft chime at **5.6 s**; original restrained music underneath.
9. **First and last frame:** Frame 0 already shows the traveller from behind and the distant glowing waystone—never black. The last frame holds **1.5 s** on the activated stone and traveller with **“THE SIGNAL AWAKENS”** readable.
10. **Done when:** (a) repeated `seek(t)` frames are identical and foot contact slide stays below **1% of hero height**, with sudden speed changes only at declared hits; (b) real-input web tests pass movement, jump, collision, interaction, combat, and save/reload; (c) first/middle/last MP4 frames are inspected, FFprobe confirms size/fps/duration/audio, and sound measures near **−14 LUFS** with true peak at or below **−1 dB**.

## Chosen gaps and limits

- The 8-second length, 16:9 frame, third-person camera, original stylized low-poly direction, and Havenwood waystone subject were chosen to make the first slice small enough to finish and inspect.
- No external models, textures, music, brands, characters, or living-artist scenes will be used.
- Software rendering may be slow. Ten frames will be timed before any long render; the user will be asked before that render with the measured estimate.
- This brief covers one cinematic draft, not the entire game or a claim of final production quality.
