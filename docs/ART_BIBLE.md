# STICKVERSE ART BIBLE — PROPOSED VISUAL BASELINE

**Status:** IN DEVELOPMENT — proposed production direction; current runtime is procedural 3D graybox  
**Date:** 2026-12-18  
**Implementation/assets:** Default `/` uses procedural Babylon/Havok meshes/materials, React/CSS UI, seeded ground texture, and synthesized Web Audio. Former 2D concept/reference/runtime image files were deleted; no production asset set is approved

> **Scope and deleted-implementation notice:** The creative direction below remains a proposal. Implementation notes, Phaser/sprite/tile targets, `public/assets` paths, old test totals, and “current” statements in the retained audit below describe the **deleted 2D implementation or earlier proposals**, not available routes/assets/tests. Current 3D rules and inventory are in `ASSET_MANIFEST.md`, `VISUAL_PRODUCTION_PLAN.md`, `CURRENT_STATUS.md`, and `TESTING_REPORT.md`.

## 1. Audit and purpose

At base commit `ffcf55016627203622162424302f11441ef7bd58`, the repository contained no images, sprites, tilemaps, fonts, audio, UI, or running game. That historical audit is not the current state: default `/` now runs one procedural Babylon/Havok Havenwood slice with React interface flows. The former six-map Phaser/2D runtime and its assets were explicitly deleted.

No imported production model, texture, font, music, or sound-effect set exists. Former user-selected Visual Anchor references, an additional Eira reference, and the Havenwood background/Eira portrait derivatives were deleted with the 2D assets; their old browser verification is not current and deletion does not resolve provenance/licence questions. The written brief establishes the desired experience; this document converts it into proposed, testable art rules. Current procedural graybox shapes are implementation placeholders, not approval of every proposal in this baseline.

This baseline governs future concept art and production assets. Concept selection is not technical acceptance or a verified release licence. See `ASSET_MANIFEST.md` and `VISUAL_PRODUCTION_PLAN.md` for the exact asset boundary and evidence.

## 2. Visual thesis

**“Ink lives inside a wounded world.”**

Aetherion is presented as a layered storybook fantasy illustrated with ink, flat colour, textured shapes, and restrained luminous Veyra. Characters are stickfigure-inspired but not generic stickmen: expressive heads, deliberate silhouettes, clothing shapes, hands/feet, facial marks, and pose language give each person identity. Environments carry most of the textural richness while leaving a clear gameplay corridor.

The intended feeling is intimate character animation inside vast, ancient places—not a collection of unrelated AI images and not an empty stickman fighting game.

## 3. Art pillars

1. **Readable silhouette before detail.** Players must identify the protagonist, NPCs, threats, interactables, and attack telegraphs at gameplay scale.
2. **Rich world, quiet gameplay lane.** Backgrounds may be dense, but contrast, saturation, and detail are reduced behind platforms and combat spaces.
3. **Consistent ink and proportion.** Outfit and hairstyle change silhouette without randomly changing skeletal proportions or outline weight.
4. **Regional identity through more than palette.** Geography, architecture, foliage, weather, props, movement, and sound support each region’s colour script.
5. **Veyra has grammar.** Each discipline and Signature uses distinct geometry, motion, sound, and gameplay meaning; glow is supporting detail, not the whole effect.
6. **Every image has a production purpose.** Concept art, portraits, sprites, tilesets, maps, and UI are separate asset classes with separate acceptance checks.

## 4. Proposed technical art targets

The earlier 2D values below are retained only as historical proposals, not verified Babylon settings or current production requirements. The current 3D graybox uses procedural metre-scale meshes and does not prove these export targets.

| Asset class | Proposed target | Reason |
|---|---|---|
| Logical gameplay viewport | 960 × 540, responsive scaling | Consistent composition across desktop/mobile |
| Modular environment tile | 32 × 32 px; margin/spacing 0 unless a tileset specifies otherwise | Readable side-scrolling construction and reusable maps |
| Standard character sprite cell | 96 × 96 px transparent PNG/WebP | Room for hair, weapons, cloaks and motion without clipping |
| Standard character visible height | Approximately 54–62 px, with approved NPC variation | Readable against 32 px terrain |
| Character origin | Bottom-centre of the collision footprint; exact pivot recorded per sheet | Stable feet placement and flipping |
| Small NPC/portrait source | High-resolution concept separate from runtime sprite | Concept art is not downscaled and treated as animation |
| Environment concept | 1920 × 1080 or larger, 16:9 | Detailed composition reference |
| Parallax background layers | Separate transparent/full-frame layers at documented scale | Controlled depth and memory |
| UI icons | 24, 32 and 48 px exports from approved vector/source artwork | Legibility at real interface sizes |
| World map | Clean illustration plus separate label overlay | Localised labels and a clean version without repainting |

Final export scale, texture atlases, compression, maximum texture dimensions, and mobile memory budgets must be measured in the running game. No asset is accepted solely because its file dimensions look correct.

## 5. Shape, line, and colour rules

### Line and shape

- Use a consistent dark-ink outline family; distant background linework is thinner and lower contrast.
- Favour deliberate geometric construction: rounded organic forms in Verdant Reach, fractured angular ice in Frostfall, monumental geometry in Solaris, open suspended forms in Skyreach, and controlled discontinuities in The Hollow.
- Keep hands, feet, face, weapon, and cloak readable in silhouette.
- Avoid noisy outlines, accidental doubled limbs, inconsistent head sizes, and effects that erase the character contour.
- Damage and attack poses must preserve a understandable centre of mass and collision footprint.

### Colour and contrast

- Player outline and interactive silhouettes maintain separation from the immediate background.
- Background saturation and contrast sit below gameplay actors and active telegraphs.
- Important states combine shape, icon, motion, text, and sound; colour is never the only signal.
- Veyra brightness is reserved for meaningful energy states. Ambient sparkles do not compete with attack telegraphs.
- Accessibility review includes common colour-vision deficiencies and reduced-effects mode.

## 6. Proposed regional colour and form scripts

| Region | Core palette proposal | Supporting colours | Form and atmosphere |
|---|---|---|---|
| Verdant Reach | Deep leaf `#244A3A`, moss `#58734D`, parchment `#E7D8B5` | Moonwell cyan `#78C6C2`, old-stone grey `#7B8178`, warning amber `#D89B4A` | Layered broadleaf canopy, soft mist, rooted ruins, waterfalls; inviting paths with unsettling silent pockets |
| Frostfall | Blue-black `#17283D`, glacier blue `#6E9FB8`, snow `#E8F0F2` | Memory violet `#9B8AB8`, forge rust `#A65F46` | Fractured planes, high wind, monumental frozen arches; visible breath and blowing snow without hiding edges |
| Solaris | Sand `#D5B36A`, sun-ochre `#B97B3F`, deep umber `#4B342B` | Turquoise shade `#4F8F8B`, ancient gold `#E2C977` | Monumental carved geometry, heat haze, deep cool underground spaces, long readable shadows |
| Skyreach | Sky blue `#83B8D8`, cloud ivory `#EDF2F2`, slate `#40566B` | Storm indigo `#4B4E78`, engine brass `#B99B5F` | Open negative space, suspended arches, wind-stream shapes, distant island layers |
| The Hollow | Charcoal `#24232B`, ash `#5B5862`, bone `#C9C1B2` | Memory cyan `#73B7B2`, distorted magenta `#9B5F8D` used sparingly | Familiar forms with deliberate spatial/historical dissonance; environmental storytelling rather than “dark final level” styling |

These are art-direction proposals, not new lore. Exact material and lighting tests must prove player/telegraph readability in every region.

## 7. Character construction and customisation

### Shared proportion proposal

- Stylised approximately 4.5–5-head proportions, with a compact expressive head and long readable limbs.
- A shared skeletal rig and animation timing baseline keep all player options aligned.
- Body proportion options use bounded presets; they must not break collision, animation pivots, or equipment fit.
- Outline, head shape, facial structure, eyes, brows, mouth, markings, scars, hair, clothing, accessories, and effects are separate visible layers where applicable.
- Palette variation changes the intended material regions, not the whole image indiscriminately.
- Every creator option maps to a saved appearance value and a visible runtime layer. Unsupported combinations are prevented or visibly adapted rather than offered as dead controls.

### Modular production rules

1. Build a neutral modular base for rigging and proportion reference; it is not a predetermined hero.
2. Separate body, face, hair front/back, outfit layers, accessories, and cosmetic effects.
3. Reuse approved animation skeletons while allowing hairstyle/cloak secondary motion where budget permits.
4. Validate extreme combinations at every required animation frame.
5. Keep cosmetic effects distinct from combat Veyra so players can read actual ability activation.
6. The creator preview and gameplay renderer should consume the same appearance data wherever feasible.
7. A 2D inspector may offer approved views and poses; do not imply full 3D rotation.

### Initial cast visual seeds — proposed, not established canon

| Character | Silhouette and material direction | Palette seed | Expression/pose language |
|---|---|---|---|
| Eira | Practical layered coat, satchel of record tubes, asymmetrical hair; observant forward lean | Deep teal, parchment, muted copper | Stillness followed by precise gestures; faint questioning smile |
| Kael | Rolled sleeves, broad tool belt, goggles or mechanical wrist piece; compact sturdy stance | Rust, charcoal, brass | Energetic angular gestures; impaired machinery reflected in props, not random design changes |
| Mira | Soft wrapped layers, healer’s satchel, long calm outline | Ivory, sage, warm brown | Grounded posture, open hands, firm stillness when setting boundaries |
| Orren | Weathered travel cloak, uneven pack, older facial lines; economical silhouette | Moss, charcoal, faded ochre | Minimal movement, watchful head turns, cautious weight shifts |
| Nyx | Narrow high-contrast coat/scarf shapes and partially obscured face without hiding identity consistently | Violet-black, silver, restrained cyan | Unpredictable angles and pause; never copy another franchise’s character design |
| Sol | Clean field coat, measuring instruments, disciplined upright posture | Off-white, azure, dark ink | Precise demonstrative gestures and controlled combat stance |
| Zero | Severe symmetrical structure interrupted by one distinctive Core-related motif | Monochrome with a controlled accent | Calm economical movement; visual restraint rather than generic villain spikes |
| The Uncrowned | **Not designed yet.** Requires approved biography, Signature, Vow and story function first | Unresolved | Unresolved; must express mastery rather than arbitrary power |

Player appearance remains player-defined. These seeds do not determine anyone’s powers.

## 8. Environment composition

Every playable location specifies separate layers:

1. **Far background:** sky, distant landforms, large atmospheric shapes.
2. **Middle background:** region landmarks and architecture with reduced contrast.
3. **Gameplay background:** immediate wall/foliage detail kept quiet behind actors.
4. **Collision/gameplay layer:** platforms, ground, ladders, mechanisms and hazards with unambiguous edges.
5. **Interactive props:** chests, switches, breakables, collectibles and NPC markers using consistent shape language.
6. **Foreground:** limited foliage, grass, particles or architecture that adds depth without hiding the player or telegraphs.
7. **Atmosphere:** weather, lighting, water, foliage motion and audio-supported ambience with performance budgets.

Environmental storytelling uses visible repair work, old inscriptions, abandoned objects, growth patterns, and regional architecture. Text that players must read is rendered by the game where practical rather than baked into concept art.

### First-location composition rule: Havenwood

Havenwood should feel inhabited and safe at first glance: varied rooflines, gardens, workshop activity, healer’s garden, paths, notices, and distant forest/watchtower landmarks. Evidence of disturbance appears through specific details—an unexpectedly silent grove, an old mechanism with fresh resonance marks, or records that do not match—not through constant ominous effects.

## 9. Animation direction

Animation communicates gameplay state. Anticipation, active movement, recovery, and interaction timing must agree with combat/collision rules.

| State | Direction | Proposed runtime sampling |
|---|---|---|
| Idle | Breathing, clothing/hair settle, small personality-specific motion | 6–8 frames at 8–12 fps, loop |
| Walk | Grounded alternating contacts, readable arm counter-swing | 6–8 frames at 10–12 fps, loop |
| Run | Longer stride, forward lean, clear airborne/contact poses | 6–8 frames at 12–16 fps, loop |
| Jump/fall/land | Distinct extension, descent and compression; landing recovery matches control | Authored transitions, not forced loops |
| Dodge | Readable direction, brief committed motion, recovery | Timing driven by gameplay specification |
| Attacks | Clear wind-up, active silhouette, follow-through and recovery | Frame events aligned to hit boxes |
| Block/damage | Defensive containment versus involuntary reaction | Distinct silhouettes and non-colour cues |
| Climb/interact | Contact with surface/object and task-specific pose | Loop or one-shot as appropriate |
| Veyra/Signature | Discipline-specific body grammar plus unique effect | Activation must not hide player vulnerability |
| Defeat/victory | Character-appropriate reaction and story-aware presentation | One-shot with skippable/repeat rules |

Every production sheet records animation name, cell dimensions, frame count/order, timing, pivot, collision-footprint guidance, loop rule, transparent background, and source file. Automated checks detect cell drift and unexpected opaque backgrounds; human review checks motion quality.

## 10. Veyra visual-effects grammar

| Discipline | Shape language | Motion language | Gameplay reading |
|---|---|---|---|
| Drive | Taut chevrons, stretched contours, impact lines | Direct acceleration and sharp deceleration | Physical enhancement and momentum |
| Forge | Flat geometric planes, interlocking edges, visible anchor points | Construction from fixed points | Temporary structures and barriers |
| Shift | Refracted ribbons, alternating contours, controlled distortion | Property changes along a readable path | Altered behaviour rather than generic damage glow |
| Command | Orbital markers, connecting lines, responsive glyphs | Object responds after a clear link | Eligible mechanisms/objects only |
| Echo | Offset afterimages and repeated pattern fragments | Limited replay of an observed sequence | Restricted reproduction, never unrestricted copying |

Signature effects add a unique motif derived from approved mechanics. Domains change the arena’s visual rules while preserving hazards, exits, player silhouette, and enemy telegraphs. Resonance, Synchrony, and Sovereignty increase structural complexity and control—not indiscriminate brightness or particle count.

## 11. Interface art direction

- Interface frames use ink, parchment, dark translucent panels, and fine regional motifs rather than unrelated neon widgets.
- Gameplay HUD occupies edges and leaves the central action lane clear.
- Typography has three levels: display/title, readable body/dialogue, and compact data/labels. Final font families and licences remain an explicit unresolved production decision.
- Body text prioritises size, line spacing, contrast, and adjustable dialogue speed over decorative lettering.
- Components define default, hover, focus, selected, pressed, disabled, loading, and error states.
- Icons use consistent stroke/fill rules and remain recognisable at actual size.
- Mobile layouts move controls away from essential action and support safe areas; they are not simply shrunken desktop screens.
- Boss introductions and health displays use the boss’s motif while keeping health and phase information readable.

## 12. Audio-visual coordination

Visual effects have matching original/licensed sound identities where implemented. Rain, snow, wind, sand, dungeon ambience, and Veyra activate distinct audio layers. Boss music and arena colour support the encounter’s mechanics. Volume controls and reduced-effects options must not remove essential telegraph information.

No commercial or anime soundtrack may be assumed licensed. Every audio/font/image asset requires source and licence records before release integration.

## 13. Asset quality-control gates

### Visual review

- Matches this bible and approved character/region reference.
- Readable silhouette, proportions, palette, and gameplay scale.
- No unwanted artefacts, embedded UI text, accidental backgrounds, or unrelated franchise imagery.
- Clear filename, stable asset ID, source, licence, and intended use.

### Technical review

- Correct dimensions, format, transparency, pivot, frame order and timing.
- Sprite cells align; tiles align with documented margin/spacing and collision.
- Texture memory and draw calls are measured in the target scene.
- Asset loads in Phaser and appears in the intended React/Phaser interface.

### Map review

- An illustration is never marked playable.
- Tiled JSON loads with correct tilesets, layers, collisions, spawns, objects, exits and triggers.
- Camera, transitions, NPC/enemy placement, boss triggers, secrets and boundaries are tested in the running game.

## 14. Open decisions before final art production

1. Approve or revise the logical viewport, tile/cell sizes, and rendering scale after the technical spike.
2. Approve or revise the regional palettes and character visual seeds.
3. Select final display/body fonts and verify bundled licences.
4. Set mobile texture/memory/performance budgets using real devices or representative browser profiles.
5. Approve the modular customisation compatibility matrix before producing the full option catalogue.
6. Define The Uncrowned only after story and Veyra canon is approved.

## 15. Current boundary

- **Current boundary:** Default `/` contains procedural 3D graybox meshes/materials, React/CSS UI, seeded ground texture, and synthesized audio. Former 2D references, V1/V2 background/portrait pilots, sprites, and their old test totals were deleted and are not current evidence or approved assets.
- **Next:** Approve current 3D modular rig/material/animation targets; create any new clean map/Havenwood references through a newly approved asset batch; profile current and future 3D combat/boss scenes, hardware WebGL, physical mobile devices, and long-session memory.
- **New canon:** No story/cast canon is introduced by deleted visual pilots. Current appearance options and procedural character shapes are scoped implementation records, not final cast seeds or production-art approval. Specific dimensions, palettes, proportions, and visual seeds above remain proposals.
- **Release boundary:** No former V1/V2 asset is available for release integration. Deleted generated-image licence/permission questions are not resolved by deletion; any new asset requires explicit provenance, licence, technical, and visual approval.
- **Dependencies:** Approved 3D art direction → native greybox → modular rig/material/animation prototypes → real runtime tests → cleaned production assets → manifest/licence/QC records.
