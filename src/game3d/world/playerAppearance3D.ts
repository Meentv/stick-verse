import { Vector3 } from '@babylonjs/core/Maths/math';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import type { Scene } from '@babylonjs/core/scene';
import type { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import type { Appearance } from '../state/Appearance';
import {
  box3D,
  createHumanoid3D,
  cylinder3D,
  makeMaterial3D,
  sphere3D,
  torus3D,
  type HumanoidRig3D,
  type Palette3D,
} from './modelFactory';

function ownMaterial(rig: HumanoidRig3D, material: StandardMaterial): StandardMaterial {
  rig.ownedMaterials.push(material);
  return material;
}

function requiredMesh(rig: HumanoidRig3D, name: string): Mesh {
  const mesh = rig.root.getChildMeshes().find((candidate): candidate is Mesh => candidate instanceof Mesh && candidate.name === name);
  if (!mesh) throw new Error(`Player rig is missing ${name}.`);
  return mesh;
}

function appearancePalette(scene: Scene, base: Palette3D, appearance: Appearance): Palette3D {
  return {
    ...base,
    skin: makeMaterial3D(scene, 'player-appearance-skin', appearance.skinColor, { specular: '#2a1d18', specularPower: 18 }),
    hair: makeMaterial3D(scene, 'player-appearance-hair', appearance.hairColor),
    cloth: makeMaterial3D(scene, 'player-appearance-outfit', appearance.outfitColor, { specular: '#263b37', specularPower: 20 }),
    clothDark: makeMaterial3D(scene, 'player-appearance-trousers', appearance.trouserColor),
  };
}

export function createPlayerHumanoid3D(scene: Scene, basePalette: Palette3D, appearance: Appearance): HumanoidRig3D {
  const palette = appearancePalette(scene, basePalette, appearance);
  const rig = createHumanoid3D(scene, palette, 'player');
  for (const key of Object.keys(palette) as (keyof Palette3D)[]) {
    if (palette[key] !== basePalette[key]) rig.ownedMaterials.push(palette[key]);
  }

  const bodyScale = appearance.bodyPreset === 'tall' ? { x: 1, y: 1.08 } : appearance.bodyPreset === 'compact' ? { x: 1.04, y: 0.92 } : { x: 1, y: 1 };
  rig.root.scaling.set(bodyScale.x, bodyScale.y, bodyScale.x);

  const head = rig.head;
  if (appearance.headShape === 'angular') head.scaling.set(0.96, 1.12, 0.84);
  else if (appearance.headShape === 'soft') head.scaling.set(1.02, 1, 0.98);
  else head.scaling.set(0.9, 1.08, 0.92);
  if (appearance.facialStructure === 'sharp') head.scaling.z *= 0.94;
  if (appearance.facialStructure === 'soft') head.scaling.x *= 1.04;
  const nose = requiredMesh(rig, 'player-nose');
  nose.scaling.set(appearance.facialStructure === 'sharp' ? 0.85 : 1, appearance.facialStructure === 'soft' ? 0.8 : 1, 1);

  const hair = palette.hair;
  const eyeMaterial = ownMaterial(rig, makeMaterial3D(scene, 'player-appearance-eyes', appearance.eyeColor, { specularPower: 16 }));
  const gloveMaterial = ownMaterial(rig, makeMaterial3D(scene, 'player-appearance-gloves', appearance.gloveColor, { specularPower: 18 }));
  const bootMaterial = ownMaterial(rig, makeMaterial3D(scene, 'player-appearance-boots', appearance.bootColor, { specularPower: 16 }));
  for (const mesh of rig.root.getChildMeshes()) {
    if (mesh.name.startsWith('player-eye-')) {
      mesh.material = eyeMaterial;
      if (appearance.eyeShape === 'sharp') mesh.scaling.set(1.35, 0.55, 0.55);
      else if (appearance.eyeShape === 'calm') mesh.scaling.set(1.1, 0.7, 0.6);
      else mesh.scaling.set(1, 1, 1);
    }
    if (mesh.name.startsWith('player-') && mesh.name.includes('-hand')) mesh.material = gloveMaterial;
    if (mesh.name.includes('-boot') || mesh.name.includes('-shin')) mesh.material = bootMaterial;
  }

  const hairCap = requiredMesh(rig, 'player-hair');
  if (appearance.hairStyle === 'cloud') {
    hairCap.scaling.set(1.25, 0.75, 1.18);
    for (let index = 0; index < 5; index += 1) {
      const angle = index * Math.PI * 0.4;
      const tuft = sphere3D(scene, `player-hair-cloud-${index}`, 0.28, new Vector3(Math.cos(angle) * 0.16, 1.77 + (index % 2) * 0.05, Math.sin(angle) * 0.12), hair, rig.root, 7);
      tuft.scaling.set(1, 0.75, 1);
    }
  } else if (appearance.hairStyle === 'wave') {
    hairCap.scaling.set(1.05, 0.65, 1.05);
    for (const side of [-1, 1]) {
      const wave = sphere3D(scene, `player-hair-wave-${side}`, 0.26, new Vector3(side * 0.17, 1.5, 0.035), hair, rig.root, 7);
      wave.scaling.set(0.65, 1.45, 0.8);
    }
  } else if (appearance.hairStyle === 'tie') {
    const tie = cylinder3D(scene, 'player-hair-tie', 0.5, 0.13, new Vector3(0, 1.46, 0.22), hair, rig.root, 0.07, 7);
    tie.rotation.x = -0.35;
  } else {
    hairCap.scaling.set(0.98, 0.52, 0.96);
  }

  const detailMaterial = ownMaterial(rig, makeMaterial3D(scene, 'player-appearance-details', appearance.hairColor, { specularPower: 12 }));
  for (const side of [-1, 1]) {
    const eyebrow = box3D(scene, `player-eyebrow-${side}`, new Vector3(0.09, 0.025, 0.025), new Vector3(side * 0.075, appearance.eyebrows === 'raised' ? 1.735 : 1.71, -0.19), detailMaterial, rig.root);
    eyebrow.rotation.z = appearance.eyebrows === 'stern' ? side * 0.22 : appearance.eyebrows === 'raised' ? side * -0.12 : 0;
  }
  if (appearance.mouth === 'smile') {
    for (let index = -1; index <= 1; index += 1) {
      const segment = box3D(scene, `player-mouth-${index}`, new Vector3(0.045, 0.016, 0.018), new Vector3(index * 0.035, 1.5 - (1 - Math.abs(index)) * 0.018, -0.2), detailMaterial, rig.root);
      segment.rotation.z = index * -0.35;
    }
  } else {
    const mouth = box3D(scene, 'player-mouth', new Vector3(appearance.mouth === 'firm' ? 0.075 : 0.09, 0.016, 0.018), new Vector3(0, 1.5, -0.2), detailMaterial, rig.root);
    mouth.rotation.z = appearance.mouth === 'firm' ? 0.08 : 0;
  }

  if (appearance.marking !== 'none') {
    const markingMaterial = ownMaterial(rig, makeMaterial3D(scene, 'player-appearance-marking', '#6f4437', { alpha: 0.72, specularPower: 10 }));
    if (appearance.marking === 'stripe') {
      box3D(scene, 'player-marking-stripe', new Vector3(0.27, 0.035, 0.018), new Vector3(0, 1.55, -0.205), markingMaterial, rig.root);
    } else if (appearance.marking === 'scar') {
      const scar = box3D(scene, 'player-marking-scar', new Vector3(0.025, 0.18, 0.018), new Vector3(0.11, 1.57, -0.205), markingMaterial, rig.root);
      scar.rotation.z = -0.35;
    } else {
      for (let index = 0; index < 6; index += 1) {
        const side = index % 2 === 0 ? -1 : 1;
        sphere3D(scene, `player-marking-freckle-${index}`, 0.018, new Vector3(side * (0.07 + (index % 3) * 0.025), 1.55 + Math.floor(index / 2) * 0.025, -0.205), markingMaterial, rig.root, 5);
      }
    }
  }

  const scarf = requiredMesh(rig, 'player-scarf');
  const hasScarf = appearance.accessory === 'scarf';
  scarf.visibility = hasScarf ? 1 : 0;
  rig.scarfTail.visibility = hasScarf ? 1 : 0;
  if (hasScarf) scarf.rotation.x = 0.08;
  if (appearance.accessory === 'headband') {
    const headband = torus3D(scene, 'player-headband', 0.42, 0.035, new Vector3(0, 1.73, 0), palette.clothDark, rig.root);
    headband.rotation.x = 0;
  } else if (appearance.accessory === 'earring') {
    sphere3D(scene, 'player-earring', 0.055, new Vector3(0.19, 1.56, -0.02), palette.metal, rig.root, 6);
  } else if (appearance.accessory === 'necklace') {
    const necklace = torus3D(scene, 'player-necklace', 0.32, 0.025, new Vector3(0, 1.28, 0), palette.metal, rig.root);
    necklace.rotation.x = 0;
  }

  if (appearance.hairAccessory === 'clip') {
    const clip = box3D(scene, 'player-hair-clip', new Vector3(0.12, 0.035, 0.04), new Vector3(-0.13, 1.75, -0.16), palette.metal, rig.root);
    clip.rotation.z = -0.2;
  } else if (appearance.hairAccessory === 'beads') {
    for (let index = 0; index < 3; index += 1) {
      sphere3D(scene, `player-hair-bead-${index}`, 0.045, new Vector3(0, 1.58 - index * 0.11, 0.25), palette.metal, rig.root, 6);
    }
  }

  if (appearance.outfitStyle === 'jacket') {
    for (const side of [-1, 1]) {
      const lapel = box3D(scene, `player-jacket-lapel-${side}`, new Vector3(0.12, 0.5, 0.035), new Vector3(side * 0.12, 1.18, -0.18), palette.clothDark, rig.root);
      lapel.rotation.z = side * 0.28;
    }
  } else if (appearance.outfitStyle === 'cloak') {
    box3D(scene, 'player-cloak', new Vector3(0.64, 0.88, 0.07), new Vector3(0, 0.95, 0.22), palette.clothDark, rig.root);
    sphere3D(scene, 'player-cloak-clasp', 0.07, new Vector3(0, 1.35, -0.19), palette.metal, rig.root, 6);
  } else if (appearance.outfitStyle === 'armor') {
    const armor = ownMaterial(rig, makeMaterial3D(scene, 'player-appearance-armor', appearance.outfitColor, { specular: '#3d4a45', specularPower: 36 }));
    box3D(scene, 'player-armor-chest', new Vector3(0.5, 0.46, 0.08), new Vector3(0, 1.16, -0.2), armor, rig.root);
    for (const side of [-1, 1]) {
      const shoulder = sphere3D(scene, `player-armor-shoulder-${side}`, 0.26, new Vector3(side * 0.36, 1.34, 0), armor, rig.root, 7);
      shoulder.scaling.set(1.2, 0.65, 1);
    }
  }

  rig.weapon?.dispose();
  requiredMesh(rig, 'blade-guard').dispose();
  rig.weapon = null;
  if (appearance.startingWeapon === 'training-blade') {
    const blade = box3D(scene, 'player-training-blade', new Vector3(0.075, 0.72, 0.035), new Vector3(0, -0.93, -0.16), palette.metal, rig.rightArm);
    blade.rotation.x = -0.18;
    box3D(scene, 'blade-guard', new Vector3(0.28, 0.055, 0.08), new Vector3(0, -0.59, -0.16), palette.leather, rig.rightArm);
    rig.weapon = blade;
  } else if (appearance.startingWeapon === 'acolyte-staff') {
    const staff = cylinder3D(scene, 'player-acolyte-staff', 1.45, 0.045, new Vector3(0, -0.48, -0.12), palette.bark, rig.rightArm, 0.035, 7);
    staff.rotation.z = 0.08;
    sphere3D(scene, 'player-staff-tip', 0.11, new Vector3(0, 0.27, -0.12), palette.metal, rig.rightArm, 7);
    rig.weapon = staff;
  }

  if (appearance.cosmeticEffect !== 'none') {
    rig.cosmetic.kind = appearance.cosmeticEffect;
    if (appearance.cosmeticEffect === 'ripples') {
      const material = ownMaterial(rig, makeMaterial3D(scene, 'player-cosmetic-ripples', '#63c9bd', { emissive: '#1c5c55', alpha: 0.42, specularPower: 16 }));
      for (let index = 0; index < 2; index += 1) {
        const base = new Vector3(0, 0.06, 0);
        const ring = torus3D(scene, `player-cosmetic-ripple-${index}`, 1.1, 0.018, base.clone(), material, rig.root);
        ring.rotation.x = 0;
        ring.visibility = 0;
        rig.cosmetic.meshes.push(ring);
        rig.cosmetic.bases.push(base.clone());
        rig.cosmetic.phases.push(index * 0.5);
      }
    } else {
      const embers = appearance.cosmeticEffect === 'embers';
      const material = ownMaterial(rig, makeMaterial3D(scene, `player-cosmetic-${appearance.cosmeticEffect}`, embers ? '#e7a54b' : '#63d8c7', { emissive: embers ? '#7d3518' : '#1c5c55', specularPower: 16 }));
      for (let index = 0; index < 6; index += 1) {
        const phase = index * 2.399;
        const base = new Vector3(Math.cos(phase) * 0.45, 0.45 + (index % 3) * 0.28, Math.sin(phase) * 0.45);
        const mote = sphere3D(scene, `player-cosmetic-mote-${index}`, 0.035, base.clone(), material, rig.root, 5);
        mote.isPickable = false;
        rig.cosmetic.meshes.push(mote);
        rig.cosmetic.bases.push(base.clone());
        rig.cosmetic.phases.push(phase);
      }
    }
  }

  return rig;
}

/** Rebuilds a preview rig without disposing shared environment/NPC materials. */
export function disposePlayerHumanoid3D(rig: HumanoidRig3D): void {
  const materials = [...new Set(rig.ownedMaterials)];
  rig.root.dispose(false, false);
  for (const material of materials) material.dispose();
  rig.ownedMaterials = [];
}
