# STICKVERSE: THE LAST SIGNAL — Unreal PC Edition Foundation Plan

**Status:** Phase 1 authorized; hardware and local Unreal installation not yet verified  
**Target:** Windows PC, standalone release  
**Direction:** Full 3D remake; stylized anime-inspired characters and cinematic environments  
**Production model:** Solo development first, team-ready architecture  
**World target:** One continuous Aetherion world containing five connected regions  
**Original project:** Phaser 4.3.0 / React / TypeScript, preserved as the playable 2D reference

## 1. Project decision and repository safety

The user has explicitly approved a full 3D remake and a standalone PC game. The existing browser game must remain intact. Unreal work is isolated on the `unreal-pc-foundation` branch and must not replace the existing Phaser application or its saves.

The Unreal edition is a new game implementation, not an automatic code conversion. Existing lore, approved character identities, region concepts, quest intent, Veyra rules, and first-chapter continuity are design references. Existing Phaser code is not directly reusable as Unreal gameplay code.

Do not claim the Unreal project has been installed, compiled, packaged, or tested until those actions have actually happened on a suitable machine.

## 2. Technical direction

- Engine: Unreal Engine 5, using the current stable release available at project setup. Record the exact engine version in the project README and do not casually upgrade mid-milestone.
- Target: Windows 64-bit PC first.
- Gameplay code: C++ for stable foundational systems and data contracts; Blueprint for composition, tuning, encounter scripting, and iteration. Blueprint-only is acceptable for the first greybox if the hardware or learning curve requires it, but avoid putting all game logic in one Level Blueprint.
- Input: Enhanced Input.
- Character: third-person Character/Pawn architecture with a dedicated player controller and camera.
- World: World Partition in one persistent Aetherion world; streaming cells, HLOD, Data Layers, and level instances where appropriate.
- Content: Data Assets / Data Tables and stable gameplay IDs for items, quests, NPCs, enemies, regions, and discoveries.
- Persistence: versioned SaveGame data with explicit migration and validation. Keep transient combat state separate from durable world/player progression.
- Art: Blender source files plus optimized Unreal assets. Establish import scale, naming, skeleton, material, texture, and LOD conventions before mass production.
- Cinematics: Sequencer and Control Rig, introduced after the player controller and first playable environment work.
- VFX: Niagara, introduced when the first ability is implemented.
- Audio: Unreal audio system with separate music, ambience, dialogue, and SFX buses.
- Version control: Git for source/config/docs and Git LFS for selected large binary assets during solo development. Reassess Perforce if the project grows into a larger team or frequent binary-content collaboration.

## 3. World architecture

Aetherion is designed as one persistent world, not five separately selected region maps. The five regions should be physically connected through authored terrain, roads, passes, caves, vertical traversal, and world landmarks.

- Verdant Reach: starting area; Havenwood, Whispering Forest, Old Watchtower, First Resonance Shrine, Forgotten Roots, and Thornwarden encounter.
- Frostfall: northern / cold region, connected through a traversable mountain transition.
- Solaris: arid region, connected through a natural geographic transition.
- Skyreach: floating islands and elevated routes within the same world coordinate space where practical.
- The Hollow: underground spaces reached through continuous entrances and vertical routes where practical.

The exact world bounds, cell size, streaming source radius, HLOD layers, and region coordinates are intentionally not fixed until a representative world prototype is profiled. Sky islands, deep caves, and complex interiors may use level instances or streamed sub-content without presenting a region-selection screen.

Use Data Layers for controlled world states such as quest changes, opened routes, and encounter aftermaths. Use stable IDs for all persistent discoveries and quest state. Avoid one giant monolithic level blueprint.

## 4. Runtime architecture

Proposed high-level modules:

- Core: game instance, game mode, player controller, shared interfaces, tags, configuration.
- Character: player character, movement, camera, animation, interaction.
- Combat: attack definitions, hit detection, damage rules, enemy state, boss framework.
- Veyra: disciplines, resource rules, Signature discovery, awakening, ability execution.
- Quest: quest definitions, objective state, dialogue consequences, rewards.
- World: region identity, interaction points, discovery, travel, world events, weather/time.
- NPC: character definitions, dialogue, relationship state, schedule framework.
- Inventory: item definitions, equipment, consumables and progression.
- Save: versioned save model, migration, validation, recovery.
- UI: menus, HUD, journal, map, inventory, dialogue, settings and accessibility.
- Cinematics: Sequencer assets and gameplay/cinematic handoff.
- Audio: music, ambience, dialogue and SFX routing.

Foundational systems must not depend on a particular region. Region content should depend on shared systems through data and interfaces, not duplicate the systems.

## 5. Visual identity

The game retains a recognizable stickman silhouette. It must not drift into ordinary human-proportioned anime characters.

Art direction:
- Distinct readable stickfigure silhouettes and proportions.
- Anime-inspired expressive faces, eyes, hair, costumes, and poses where compatible with the established character canon.
- Stylized materials, controlled outlines/ink accents where performance and readability permit.
- Cinematic lighting, atmospheric depth, rich environmental composition, and deliberate color scripts.
- Combat VFX must communicate hit, danger, timing, and ability identity without obscuring the player or enemy telegraphs.

Create a small approved style test before producing a full character or environment set. Generated or marketplace assets require licence review and visual consistency review before inclusion.

## 6. PC performance and storage policy

The desired installed size is a planning target of 40–80 GB, not a quota. Content quality and performance take priority over reaching a particular file size.

- Use texture resolution tiers and platform-appropriate texture compression.
- Use LODs / Nanite only where appropriate and supported by target hardware.
- Use HLOD and World Partition streaming to control distant world cost.
- Avoid loading every region's unique assets simultaneously.
- Profile CPU, GPU, memory, shader compilation, disk streaming, and frame pacing in a representative area.
- Keep source assets and Derived Data Cache out of the shipped build.
- Treat shader caches, intermediate files, and source art as development storage beyond the installed game footprint.
- Initial development storage recommendation: a dedicated SSD with at least 1 TB available for the project and caches, with more preferred as source art grows. Confirm actual laptop capacity before installation.

Do not set final minimum/recommended PC specs until the vertical slice has been profiled on representative hardware.

## 7. Phase 1 — Foundation and feasibility

### Gate 0: Hardware and toolchain check

Before installing or creating a large Unreal project, record:
- Exact HP laptop model.
- CPU model and core count.
- Installed RAM.
- GPU model and dedicated/shared VRAM.
- SSD/HDD type and free space.
- Windows version and graphics driver.
- Whether virtualization / disk space / permissions create installation constraints.

Then compare the actual machine with the current official Unreal Engine requirements. If the laptop is below practical requirements, keep the original game safe and choose a feasible path: a smaller prototype, lower scalability settings, or access to a more capable development machine. Do not promise that high-end UE5 features will run on unverified hardware.

### Gate 1: Local Unreal project

After hardware approval:
1. Install the selected stable Unreal Engine 5 version and required components.
2. Create a clean third-person Windows project named `StickVerse`.
3. Record engine version, plugins, build configuration, and setup steps.
4. Configure source control before adding significant content.
5. Create the initial content/module folder structure.
6. Configure Enhanced Input and a third-person camera.
7. Create a greybox test map, not the full Aetherion world.
8. Implement a controllable placeholder stickman using safe, temporary geometry.
9. Verify movement, camera, jump, collision, input mapping, and restart behavior.
10. Package a Windows Development build and verify it launches outside the editor.

### Phase 1 acceptance criteria

Phase 1 is complete only when:
- The existing Phaser main branch remains unchanged.
- A reproducible Unreal project exists on the isolated migration branch or in the agreed Unreal project location.
- The engine version and setup instructions are documented.
- The project opens and compiles on the target development machine.
- A placeholder character can move, turn, jump, and collide in a greybox map.
- The packaged Windows build launches on the development machine.
- No full-world, final-art, or final-performance claims are made.
- The next milestone and any hardware limitations are documented.

## 8. Later milestones (not Phase 1 scope)

- Phase 2: character controller, animation foundation, interaction and camera polish.
- Phase 3: Havenwood / Verdant Reach vertical slice with one NPC, one quest, and first-chapter gameplay.
- Phase 4: combat, Veyra, dungeon and Thornwarden prototype.
- Phase 5: save/load, quest persistence, data-driven NPCs and world state.
- Phase 6: World Partition Aetherion blockout and seamless region connections.
- Phase 7: cinematic pipeline, art production, audio, weather and effects.
- Phase 8: region content production and full RPG progression.
- Phase 9: optimization, accessibility, QA, packaging and release preparation.

## 9. Non-goals for Phase 1

- Do not build all five regions.
- Do not produce final character models or final environment art.
- Do not implement multiplayer or online services.
- Do not promise 40–80 GB of content.
- Do not rewrite the Phaser game or migrate its IndexedDB saves into Unreal.
- Do not add expensive plugins or paid assets without explicit budget approval.
- Do not claim a packaged build exists until it has been created and tested.

## 10. Immediate next action

Collect and verify the development laptop specifications. Once the machine passes the feasibility gate, create the Unreal project locally and complete the greybox character/build acceptance test.