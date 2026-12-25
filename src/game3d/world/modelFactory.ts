import { Color3, Quaternion, Vector3 } from '@babylonjs/core/Maths/math';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import type { Scene } from '@babylonjs/core/scene';
import type { Appearance } from '../state/Appearance';
import '@babylonjs/core/Meshes/Builders/boxBuilder';
import '@babylonjs/core/Meshes/Builders/sphereBuilder';
import '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import '@babylonjs/core/Meshes/Builders/torusBuilder';
import '@babylonjs/core/Meshes/Builders/planeBuilder';

export interface Palette3D {
  skin: StandardMaterial;
  hair: StandardMaterial;
  cloth: StandardMaterial;
  clothDark: StandardMaterial;
  leather: StandardMaterial;
  metal: StandardMaterial;
  scarf: StandardMaterial;
  eiraCloth: StandardMaterial;
  eiraHair: StandardMaterial;
  orrenCloth: StandardMaterial;
  orrenHair: StandardMaterial;
  kaelCloth: StandardMaterial;
  kaelHair: StandardMaterial;
  miraCloth: StandardMaterial;
  miraHair: StandardMaterial;
  forest: StandardMaterial;
  leaf: StandardMaterial;
  leafLight: StandardMaterial;
  bark: StandardMaterial;
  stone: StandardMaterial;
  stoneDark: StandardMaterial;
  path: StandardMaterial;
  water: StandardMaterial;
  rune: StandardMaterial;
  enemy: StandardMaterial;
  enemyDark: StandardMaterial;
  enemyEye: StandardMaterial;
  warning: StandardMaterial;
}

export function makeMaterial3D(scene: Scene, name: string, color: string, options: { emissive?: string; alpha?: number; specular?: string; specularPower?: number } = {}): StandardMaterial {
  const material = new StandardMaterial(name, scene);
  material.diffuseColor = Color3.FromHexString(color);
  // Broad, dim highlights keep the modular graybox from reading as glossy plastic.
  material.specularColor = Color3.FromHexString(options.specular ?? '#151d1a');
  material.specularPower = options.specularPower ?? 24;
  material.emissiveColor = Color3.FromHexString(options.emissive ?? '#000000');
  material.alpha = options.alpha ?? 1;
  material.backFaceCulling = true;
  return material;
}

export function createPalette3D(scene: Scene): Palette3D {
  return {
    skin: makeMaterial3D(scene, 'skin-warm', '#c98e6b', { specular: '#2a1d18', specularPower: 18 }),
    hair: makeMaterial3D(scene, 'hair-ink', '#20242b'),
    cloth: makeMaterial3D(scene, 'traveler-teal', '#287f7d', { specular: '#263b37', specularPower: 20 }),
    clothDark: makeMaterial3D(scene, 'traveler-navy', '#263d52'),
    leather: makeMaterial3D(scene, 'leather-umber', '#59402f'),
    metal: makeMaterial3D(scene, 'blade-pale', '#b8d4cb', { emissive: '#0d2423', specular: '#71948b', specularPower: 42 }),
    scarf: makeMaterial3D(scene, 'scarf-lagoon', '#55d4c5', { emissive: '#0c2927' }),
    eiraCloth: makeMaterial3D(scene, 'eira-moss', '#657d46'),
    eiraHair: makeMaterial3D(scene, 'eira-copper', '#8b4f35'),
    orrenCloth: makeMaterial3D(scene, 'orren-weathered-coat', '#66716b', { specularPower: 14 }),
    orrenHair: makeMaterial3D(scene, 'orren-silver', '#a7aaa0'),
    kaelCloth: makeMaterial3D(scene, 'kael-workshop-russet', '#9a5f38', { specularPower: 16 }),
    kaelHair: makeMaterial3D(scene, 'kael-dark-crop', '#3b2d27'),
    miraCloth: makeMaterial3D(scene, 'mira-healer-sage', '#718b68', { specularPower: 14 }),
    miraHair: makeMaterial3D(scene, 'mira-chestnut', '#5b3b31'),
    forest: makeMaterial3D(scene, 'forest-floor', '#234b37', { specularPower: 12 }),
    leaf: makeMaterial3D(scene, 'leaf-deep', '#173c31', { specularPower: 16 }),
    leafLight: makeMaterial3D(scene, 'leaf-light', '#2f6145', { specularPower: 16 }),
    bark: makeMaterial3D(scene, 'bark', '#4a382b', { specularPower: 16 }),
    stone: makeMaterial3D(scene, 'stone-moss', '#56675e', { specular: '#1b2421', specularPower: 18 }),
    stoneDark: makeMaterial3D(scene, 'stone-dark', '#2b3d3a', { specularPower: 16 }),
    path: makeMaterial3D(scene, 'path-ochre', '#4c5140', { specularPower: 12 }),
    water: makeMaterial3D(scene, 'water-teal', '#1e5c64', { alpha: 0.82, specular: '#396f6b', specularPower: 48 }),
    rune: makeMaterial3D(scene, 'rune-veyra', '#4de1cf', { emissive: '#147c75', specular: '#4b8f85', specularPower: 32 }),
    enemy: makeMaterial3D(scene, 'briar-body', '#4b3b32'),
    enemyDark: makeMaterial3D(scene, 'briar-dark', '#292c27'),
    enemyEye: makeMaterial3D(scene, 'briar-eye', '#ffc56b', { emissive: '#e76f32' }),
    warning: makeMaterial3D(scene, 'warning-amber', '#e6a94f', { emissive: '#9e4c24', alpha: 0.72 }),
  };
}

function finishMesh(mesh: Mesh, material: StandardMaterial, parent?: TransformNode, pickable = false): Mesh {
  mesh.material = material;
  if (parent) mesh.parent = parent;
  mesh.isPickable = pickable;
  mesh.receiveShadows = true;
  return mesh;
}

export function box3D(scene: Scene, name: string, size: Vector3, position: Vector3, material: StandardMaterial, parent?: TransformNode): Mesh {
  const mesh = MeshBuilder.CreateBox(name, { width: size.x, height: size.y, depth: size.z }, scene);
  mesh.position = position;
  return finishMesh(mesh, material, parent);
}

export function sphere3D(scene: Scene, name: string, diameter: number, position: Vector3, material: StandardMaterial, parent?: TransformNode, segments = 8): Mesh {
  const mesh = MeshBuilder.CreateSphere(name, { diameter, segments }, scene);
  mesh.position = position;
  return finishMesh(mesh, material, parent);
}

export function cylinder3D(scene: Scene, name: string, height: number, diameter: number, position: Vector3, material: StandardMaterial, parent?: TransformNode, topDiameter = diameter, tessellation = 8): Mesh {
  const mesh = MeshBuilder.CreateCylinder(name, { height, diameter, diameterTop: topDiameter, diameterBottom: diameter, tessellation }, scene);
  mesh.position = position;
  return finishMesh(mesh, material, parent);
}

export function torus3D(scene: Scene, name: string, diameter: number, thickness: number, position: Vector3, material: StandardMaterial, parent?: TransformNode): Mesh {
  const mesh = MeshBuilder.CreateTorus(name, { diameter, thickness, tessellation: 24 }, scene);
  mesh.position = position;
  return finishMesh(mesh, material, parent);
}

export interface HumanoidRig3D {
  root: TransformNode;
  torso: Mesh;
  head: Mesh;
  leftArm: TransformNode;
  rightArm: TransformNode;
  leftLeg: TransformNode;
  rightLeg: TransformNode;
  scarfTail: Mesh;
  weapon: Mesh | null;
  variant: 'player' | 'eira' | 'orren' | 'kael' | 'mira';
  ownedMaterials: StandardMaterial[];
  cosmetic: {
    kind: Appearance['cosmeticEffect'];
    meshes: Mesh[];
    bases: Vector3[];
    phases: number[];
  };
}

function limbPivot(scene: Scene, name: string, position: Vector3, parent: TransformNode): TransformNode {
  const pivot = new TransformNode(name, scene);
  pivot.parent = parent;
  pivot.position = position;
  return pivot;
}

export function createHumanoid3D(scene: Scene, palette: Palette3D, variant: HumanoidRig3D['variant'] = 'player'): HumanoidRig3D {
  const root = new TransformNode(`${variant}-rig`, scene);
  const cloth = variant === 'player' ? palette.cloth
    : variant === 'eira' ? palette.eiraCloth
      : variant === 'orren' ? palette.orrenCloth
        : variant === 'kael' ? palette.kaelCloth : palette.miraCloth;
  const hair = variant === 'player' ? palette.hair
    : variant === 'eira' ? palette.eiraHair
      : variant === 'orren' ? palette.orrenHair
        : variant === 'kael' ? palette.kaelHair : palette.miraHair;
  const torso = box3D(scene, `${variant}-torso`, new Vector3(0.54, 0.64, 0.32), new Vector3(0, 1.1, 0), cloth, root);
  torso.rotation.z = variant === 'player' ? -0.04 : 0.03;
  box3D(scene, `${variant}-belt`, new Vector3(0.57, 0.1, 0.35), new Vector3(0, 0.8, 0), palette.leather, root);
  box3D(scene, `${variant}-hips`, new Vector3(0.46, 0.22, 0.3), new Vector3(0, 0.73, 0), palette.clothDark, root);
  const head = sphere3D(scene, `${variant}-head`, 0.37, new Vector3(0, 1.61, -0.015), palette.skin, root, 10);
  head.scaling = new Vector3(0.9, 1.08, 0.92);
  const hairCap = sphere3D(scene, `${variant}-hair`, 0.4, new Vector3(0, 1.73, 0.025), hair, root, 8);
  hairCap.scaling = new Vector3(0.98, 0.52, 0.96);
  if (variant === 'eira') {
    const braid = cylinder3D(scene, 'eira-braid', 0.52, 0.1, new Vector3(0.19, 1.37, 0.13), hair, root, 0.07, 6);
    braid.rotation.z = -0.18;
  } else if (variant === 'orren') {
    const beard = box3D(scene, 'orren-beard', new Vector3(0.24, 0.2, 0.055), new Vector3(0, 1.43, -0.19), hair, root);
    beard.rotation.z = 0.04;
  } else if (variant === 'kael') {
    const apron = box3D(scene, 'kael-work-apron', new Vector3(0.42, 0.48, 0.045), new Vector3(0, 1.02, -0.18), palette.leather, root);
    apron.rotation.z = -0.025;
  } else if (variant === 'mira') {
    box3D(scene, 'mira-remedy-satchel', new Vector3(0.28, 0.3, 0.18), new Vector3(0.34, 0.88, 0.12), palette.leather, root);
    const strap = box3D(scene, 'mira-satchel-strap', new Vector3(0.055, 0.72, 0.045), new Vector3(0.17, 1.19, -0.17), palette.leather, root);
    strap.rotation.z = -0.42;
  }
  for (const side of [-1, 1]) {
    sphere3D(scene, `${variant}-eye-${side}`, 0.047, new Vector3(side * 0.075, 1.64, -0.185), palette.hair, root, 6);
  }
  const nose = cylinder3D(scene, `${variant}-nose`, 0.09, 0.055, new Vector3(0, 1.57, -0.2), palette.skin, root, 0.025, 6);
  nose.rotation.x = Math.PI / 2;
  const scarf = torus3D(scene, `${variant}-scarf`, 0.37, 0.075, new Vector3(0, 1.39, 0), variant === 'player' ? palette.scarf : cloth, root);
  scarf.rotation.x = 0.08;
  const scarfTail = box3D(scene, `${variant}-scarf-tail`, new Vector3(0.16, 0.48, 0.055), new Vector3(0.17, 1.16, 0.2), variant === 'player' ? palette.scarf : cloth, root);
  scarfTail.rotation.z = -0.18;

  const leftArm = limbPivot(scene, `${variant}-left-arm`, new Vector3(-0.35, 1.34, 0), root);
  const rightArm = limbPivot(scene, `${variant}-right-arm`, new Vector3(0.35, 1.34, 0), root);
  for (const [name, pivot] of [['left', leftArm], ['right', rightArm]] as const) {
    cylinder3D(scene, `${variant}-${name}-upper-arm`, 0.36, 0.14, new Vector3(0, -0.18, 0), cloth, pivot, 0.12, 7);
    cylinder3D(scene, `${variant}-${name}-forearm`, 0.34, 0.12, new Vector3(0, -0.49, 0), palette.skin, pivot, 0.1, 7);
    sphere3D(scene, `${variant}-${name}-hand`, 0.15, new Vector3(0, -0.7, 0), palette.skin, pivot, 7);
  }
  const leftLeg = limbPivot(scene, `${variant}-left-leg`, new Vector3(-0.15, 0.78, 0), root);
  const rightLeg = limbPivot(scene, `${variant}-right-leg`, new Vector3(0.15, 0.78, 0), root);
  for (const [name, pivot] of [['left', leftLeg], ['right', rightLeg]] as const) {
    cylinder3D(scene, `${variant}-${name}-thigh`, 0.4, 0.18, new Vector3(0, -0.2, 0), palette.clothDark, pivot, 0.15, 7);
    cylinder3D(scene, `${variant}-${name}-shin`, 0.42, 0.14, new Vector3(0, -0.53, 0), palette.leather, pivot, 0.12, 7);
    box3D(scene, `${variant}-${name}-boot`, new Vector3(0.21, 0.18, 0.34), new Vector3(0, -0.69, -0.08), palette.leather, pivot);
  }
  let weapon: Mesh | null = null;
  if (variant === 'player') {
    weapon = box3D(scene, 'traveller-training-blade', new Vector3(0.075, 0.72, 0.035), new Vector3(0, -0.93, -0.16), palette.metal, rightArm);
    weapon.rotation.x = -0.18;
    box3D(scene, 'blade-guard', new Vector3(0.28, 0.055, 0.08), new Vector3(0, -0.59, -0.16), palette.leather, rightArm);
  } else if (variant === 'kael') {
    const handle = cylinder3D(scene, 'kael-hammer-handle', 0.82, 0.055, new Vector3(0, -0.72, -0.14), palette.bark, rightArm, 0.045, 7);
    handle.rotation.z = 0.08;
    box3D(scene, 'kael-hammer-head', new Vector3(0.34, 0.16, 0.16), new Vector3(0, -1.12, -0.14), palette.metal, rightArm);
  } else {
    const staff = cylinder3D(scene, `${variant}-staff`, 1.45, 0.045, new Vector3(0, -0.48, -0.12), palette.bark, rightArm, 0.035, 7);
    staff.rotation.z = 0.08;
    sphere3D(scene, `${variant}-staff-light`, 0.13, new Vector3(0, 0.27, -0.12), palette.rune, rightArm, 7);
  }
  return {
    root,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    scarfTail,
    weapon,
    variant,
    ownedMaterials: [],
    cosmetic: { kind: 'none', meshes: [], bases: [], phases: [] },
  };
}

export interface HumanoidPose3D {
  time: number;
  walkPhase: number;
  moveAmount: number;
  attackAmount?: number;
  heavyAmount?: number;
  dodgeAmount?: number;
  scarfPhase?: number;
}

export function setHumanoidPose3D(rig: HumanoidRig3D, pose: HumanoidPose3D): void {
  const walk = Math.sin(pose.walkPhase) * 0.62 * pose.moveAmount;
  const attack = pose.attackAmount ?? 0;
  const heavy = pose.heavyAmount ?? 0;
  const dodge = pose.dodgeAmount ?? 0;
  rig.leftLeg.rotation.x = walk;
  rig.rightLeg.rotation.x = -walk;
  rig.leftArm.rotation.x = -walk * 0.72 - heavy * 0.8;
  rig.rightArm.rotation.x = walk * 0.72 - attack * 1.55 - heavy * 1.1;
  rig.rightArm.rotation.z = -attack * 0.48 - heavy * 0.25;
  rig.leftArm.rotation.z = heavy * 0.35;
  rig.torso.rotation.x = -attack * 0.12 + heavy * 0.16 + dodge * 0.28;
  rig.torso.position.y = 1.1 + Math.sin(pose.time * 2.2) * 0.012 * (1 - pose.moveAmount);
  rig.head.rotation.y = Math.sin(pose.time * 0.7) * 0.045 * (1 - pose.moveAmount);
  rig.scarfTail.rotation.x = 0.12 + Math.sin(pose.scarfPhase ?? pose.time * 2.1) * 0.16 + pose.moveAmount * 0.28;
  rig.scarfTail.rotation.z = -0.18 + Math.sin((pose.scarfPhase ?? pose.time) * 0.7) * 0.08;
  rig.root.rotation.z = dodge * -0.16;
  const cosmeticTime = pose.scarfPhase ?? pose.time;
  rig.cosmetic.meshes.forEach((mesh, index) => {
    const base = rig.cosmetic.bases[index];
    const phase = rig.cosmetic.phases[index] ?? index;
    if (!base) return;
    if (rig.cosmetic.kind === 'ripples') {
      const progress = (cosmeticTime * 0.32 + phase) % 1;
      const scale = 0.55 + progress * 1.65;
      mesh.scaling.set(scale, scale, scale);
      mesh.visibility = (1 - progress) * 0.42;
      return;
    }
    mesh.position.set(
      base.x + Math.sin(cosmeticTime * 0.7 + phase) * 0.12,
      base.y + Math.sin(cosmeticTime * 1.1 + phase) * 0.16,
      base.z + Math.cos(cosmeticTime * 0.6 + phase) * 0.12,
    );
    mesh.visibility = 0.42 + (Math.sin(cosmeticTime * 1.4 + phase) + 1) * 0.2;
  });
}

export interface BriarlingRig3D {
  root: TransformNode;
  body: Mesh;
  head: Mesh;
  legs: TransformNode[];
  ring: Mesh;
  eyeMaterial: StandardMaterial;
}

export function createBriarling3D(scene: Scene, palette: Palette3D): BriarlingRig3D {
  const root = new TransformNode('briarling-rig', scene);
  const body = sphere3D(scene, 'briarling-body', 0.95, new Vector3(0, 0.67, 0), palette.enemy, root, 7);
  body.scaling = new Vector3(0.86, 0.78, 1.08);
  const head = sphere3D(scene, 'briarling-head', 0.62, new Vector3(0, 1.02, -0.42), palette.enemyDark, root, 7);
  head.scaling = new Vector3(0.9, 0.72, 1.05);
  for (const side of [-1, 1]) {
    const eye = sphere3D(scene, `briarling-eye-${side}`, 0.1, new Vector3(side * 0.14, 1.08, -0.72), palette.enemyEye, root, 6);
    eye.scaling = new Vector3(1, 0.65, 0.45);
    const horn = cylinder3D(scene, `briarling-horn-${side}`, 0.58, 0.13, new Vector3(side * 0.24, 1.42, -0.34), palette.enemyDark, root, 0.015, 6);
    horn.rotation.z = side * -0.48;
    horn.rotation.x = -0.25;
  }
  const legs: TransformNode[] = [];
  for (const x of [-0.34, 0.34]) {
    for (const z of [-0.28, 0.3]) {
      const leg = limbPivot(scene, `briarling-leg-${x}-${z}`, new Vector3(x, 0.52, z), root);
      const shin = cylinder3D(scene, `briarling-shin-${x}-${z}`, 0.52, 0.12, new Vector3(0, -0.25, 0), palette.enemyDark, leg, 0.07, 6);
      shin.rotation.z = x > 0 ? -0.18 : 0.18;
      legs.push(leg);
    }
  }
  const ring = torus3D(scene, 'briarling-warning-ring', 1.75, 0.035, new Vector3(0, 0.035, 0), palette.warning, root);
  ring.visibility = 0;
  return { root, body, head, legs, ring, eyeMaterial: palette.enemyEye };
}

export function setBriarlingPose3D(rig: BriarlingRig3D, time: number, moveAmount: number, windup: number, hit: number): void {
  rig.legs.forEach((leg, index) => { leg.rotation.x = Math.sin(time * 8 + index * Math.PI) * 0.42 * moveAmount; });
  rig.body.position.y = 0.67 + Math.sin(time * 3.2) * 0.025;
  rig.head.rotation.x = windup * -0.28 + hit * 0.22;
  rig.ring.visibility = windup > 0 ? 0.35 + windup * 0.6 : 0;
  const ringScale = 1 + windup * 0.32;
  rig.ring.scaling = new Vector3(ringScale, ringScale, ringScale);
  rig.eyeMaterial.emissiveColor = Color3.FromHexString(hit > 0 ? '#fff1c7' : windup > 0 ? '#ff5e35' : '#e76f32');
}

/** Orients a unit cylinder between two points; useful for deterministic foot/limb checks. */
export function setCylinderBetween3D(mesh: Mesh, start: Vector3, end: Vector3, baseHeight = 1): void {
  const direction = end.subtract(start);
  const length = direction.length();
  if (length <= 0.0001) return;
  mesh.position = start.add(end).scale(0.5);
  mesh.scaling = new Vector3(1, length / baseHeight, 1);
  mesh.rotationQuaternion = Quaternion.FromUnitVectorsToRef(Vector3.Up(), direction.normalize(), new Quaternion());
}
