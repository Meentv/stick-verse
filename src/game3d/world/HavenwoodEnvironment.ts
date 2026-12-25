import { Color3, Color4, Vector3 } from '@babylonjs/core/Maths/math';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Scene } from '@babylonjs/core/scene';
import { PhysicsAggregate } from '@babylonjs/core/Physics/v2/physicsAggregate';
import { PhysicsShapeType } from '@babylonjs/core/Physics/v2/IPhysicsEnginePlugin';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import '@babylonjs/core/Physics/v2/physicsEngineComponent';
import { mulberry32 } from '../cinematic/cinematicMath';
import { createGroundTextureData, GROUND_TEXTURE_SIZE } from './groundTexture';
import {
  box3D,
  createBriarling3D,
  createHumanoid3D,
  cylinder3D,
  sphere3D,
  torus3D,
  type BriarlingRig3D,
  type HumanoidRig3D,
  type Palette3D,
} from './modelFactory';

interface Firefly3D {
  mesh: Mesh;
  base: Vector3;
  phase: number;
}

export class HavenwoodEnvironment {
  readonly ground: Mesh;
  readonly eira: HumanoidRig3D;
  readonly orren: HumanoidRig3D;
  readonly kael: HumanoidRig3D;
  readonly mira: HumanoidRig3D;
  readonly enemy: BriarlingRig3D;
  readonly waystone: TransformNode;
  readonly waystoneRune: Mesh;
  readonly waystoneLight: PointLight;
  readonly gateRoots: Mesh[] = [];
  readonly solidMeshes: Mesh[] = [];
  private readonly fireflies: Firefly3D[] = [];
  private readonly gateCollider: Mesh;
  private gateAggregate: PhysicsAggregate | null;
  private gatePhysicsRemoved = false;

  constructor(readonly scene: Scene, readonly palette: Palette3D) {
    scene.clearColor = new Color4(0.035, 0.075, 0.085, 1);
    scene.fogMode = Scene.FOGMODE_LINEAR;
    scene.fogStart = 28;
    scene.fogEnd = 68;
    scene.fogColor = new Color3(0.035, 0.075, 0.085);

    this.ground = this.staticBox('havenwood-ground', new Vector3(36, 0.4, 46), new Vector3(0, -0.2, -3), palette.forest);
    this.applyGroundTexture();
    this.ground.receiveShadows = true;
    this.buildPath();
    this.buildDistantRidges();
    this.buildTreesAndRocks();
    this.buildBoundaries();
    this.buildWater();

    this.eira = createHumanoid3D(scene, palette, 'eira');
    this.eira.root.position = new Vector3(-2.4, 0.02, 5.5);
    this.eira.root.rotation.y = Math.PI;

    this.orren = createHumanoid3D(scene, palette, 'orren');
    this.orren.root.position = new Vector3(4.4, 0.02, 8.5);
    this.orren.root.rotation.y = -Math.PI / 2;

    this.kael = createHumanoid3D(scene, palette, 'kael');
    this.kael.root.position = new Vector3(-6.5, 0.02, 14);
    this.kael.root.rotation.y = Math.PI / 2;

    this.mira = createHumanoid3D(scene, palette, 'mira');
    this.mira.root.position = new Vector3(8.5, 0.02, 4);
    this.mira.root.rotation.y = -Math.PI / 2;

    this.enemy = createBriarling3D(scene, palette);
    this.enemy.root.position = new Vector3(0, 0.02, -1.5);
    this.enemy.root.rotation.y = Math.PI;

    this.waystone = new TransformNode('ancient-waystone', scene);
    this.waystone.position = new Vector3(0, 0, -10);
    this.staticBox('waystone-base', new Vector3(2.4, 0.35, 1.8), new Vector3(0, 0.175, -10), palette.stoneDark);
    const stone = this.staticBox('waystone-standing-stone', new Vector3(1.25, 3, 0.85), new Vector3(0, 1.65, -10), palette.stone);
    stone.parent = this.waystone;
    stone.position = new Vector3(0, 1.65, 0);
    // The aggregate remains in world space; the visible stone is parented after its collider is made.
    this.waystoneRune = box3D(scene, 'waystone-rune', new Vector3(0.62, 1.65, 0.035), new Vector3(0, 1.72, 0.46), palette.rune, this.waystone);
    this.waystoneRune.rotation.z = 0.08;
    for (let index = 0; index < 3; index += 1) {
      const runeBar = box3D(scene, `waystone-rune-cut-${index}`, new Vector3(0.42 - index * 0.07, 0.055, 0.045), new Vector3(0, 1.25 + index * 0.43, 0.485), palette.stoneDark, this.waystone);
      runeBar.rotation.z = index % 2 === 0 ? 0.35 : -0.35;
    }
    const crown = torus3D(scene, 'waystone-crown', 1.45, 0.07, new Vector3(0, 3.18, 0), palette.rune, this.waystone);
    crown.rotation.x = Math.PI / 2;
    this.waystoneLight = new PointLight('waystone-light', new Vector3(0, 2.1, -9.2), scene);
    this.waystoneLight.diffuse = Color3.FromHexString('#55e4d1');
    this.waystoneLight.specular = Color3.FromHexString('#6ba99d');
    this.waystoneLight.intensity = 0.4;
    this.waystoneLight.range = 9;

    this.buildGate();
    this.gateCollider = this.staticBox('root-gate-collider', new Vector3(4.4, 2.8, 0.45), new Vector3(0, 1.4, -15), palette.stoneDark);
    this.gateCollider.visibility = 0;
    this.gateCollider.isPickable = false;
    this.gateAggregate = this.gateCollider.metadata?.aggregate ?? null;
    this.buildFireflies();
    this.batchStaticVisuals();
  }

  private applyGroundTexture(): void {
    const texture = RawTexture.CreateRGBATexture(
      createGroundTextureData(),
      GROUND_TEXTURE_SIZE,
      GROUND_TEXTURE_SIZE,
      this.scene,
      true,
      false,
      Texture.TRILINEAR_SAMPLINGMODE,
    );
    texture.name = 'havenwood-ground-mottling';
    texture.gammaSpace = true;
    texture.wrapU = Texture.WRAP_ADDRESSMODE;
    texture.wrapV = Texture.WRAP_ADDRESSMODE;
    texture.uScale = 4;
    texture.vScale = 5;
    texture.anisotropicFilteringLevel = Math.min(4, this.scene.getEngine().getCaps().maxAnisotropy);
    this.palette.forest.diffuseTexture = texture;
  }

  private staticBox(name: string, size: Vector3, position: Vector3, material: Palette3D[keyof Palette3D]): Mesh {
    const mesh = box3D(this.scene, name, size, position, material);
    mesh.isPickable = true;
    const aggregate = new PhysicsAggregate(mesh, PhysicsShapeType.BOX, { mass: 0, friction: 0.85, restitution: 0 }, this.scene);
    mesh.metadata = { solid: true, aggregate };
    this.solidMeshes.push(mesh);
    return mesh;
  }

  private buildPath(): void {
    const roadbed = box3D(this.scene, 'path-roadbed', new Vector3(3.05, 0.025, 35), new Vector3(0, 0.012, -2.5), this.palette.stoneDark);
    roadbed.isPickable = false;
    for (let index = 0; index < 15; index += 1) {
      const z = 13 - index * 2.25;
      const slab = box3D(this.scene, `path-slab-${index}`, new Vector3(2.7 + (index % 3) * 0.15, 0.035, 1.85), new Vector3(Math.sin(index * 1.7) * 0.18, 0.025, z), this.palette.path);
      slab.rotation.y = Math.sin(index * 2.1) * 0.035;
      slab.isPickable = false;
    }
    for (const side of [-1, 1]) {
      for (let index = 0; index < 8; index += 1) {
        const stone = sphere3D(this.scene, `path-edge-${side}-${index}`, 0.28 + (index % 2) * 0.1, new Vector3(side * (1.65 + (index % 3) * 0.12), 0.12, 11 - index * 3.4), this.palette.stone, undefined, 5);
        stone.scaling = new Vector3(1.2, 0.55, 0.9);
      }
    }
  }

  private buildDistantRidges(): void {
    for (let index = 0; index < 7; index += 1) {
      const x = (index - 3) * 7.5;
      const ridge = cylinder3D(this.scene, `distant-ridge-${index}`, 7 + (index % 3) * 2.5, 5.5, new Vector3(x, 2.8, -33 - (index % 2) * 4), index % 2 === 0 ? this.palette.stoneDark : this.palette.leaf, undefined, 0, 5);
      ridge.scaling = new Vector3(1.8, 1, 1.1);
      ridge.rotation.y = index * 0.37;
      ridge.isPickable = false;
    }
  }

  private buildTreesAndRocks(): void {
    const random = mulberry32(0x48a9e);
    let placed = 0;
    for (let attempt = 0; attempt < 100 && placed < 26; attempt += 1) {
      const x = (random() - 0.5) * 31;
      const z = (random() - 0.5) * 39 - 3;
      if (Math.abs(x) < 3.5 || (Math.abs(x) < 5 && z > 3 && z < 8) || (Math.abs(x) < 4 && z < -7 && z > -13) || (Math.abs(x - 4.4) < 2.2 && Math.abs(z - 8.5) < 2.2)) continue;
      const height = 2.8 + random() * 2.2;
      const trunk = cylinder3D(this.scene, `tree-trunk-${placed}`, height, 0.42 + random() * 0.18, new Vector3(x, height / 2, z), this.palette.bark, undefined, 0.3, 7);
      trunk.isPickable = true;
      const aggregate = new PhysicsAggregate(trunk, PhysicsShapeType.CYLINDER, { mass: 0, friction: 0.9, restitution: 0 }, this.scene);
      trunk.metadata = { solid: true, aggregate };
      this.solidMeshes.push(trunk);
      const crown = sphere3D(this.scene, `tree-crown-${placed}`, 2.2 + random() * 0.9, new Vector3(x, height + 0.45, z), placed % 3 === 0 ? this.palette.leafLight : this.palette.leaf, undefined, 7);
      crown.scaling = new Vector3(0.85 + random() * 0.25, 0.8 + random() * 0.35, 0.85 + random() * 0.25);
      const crownSide = sphere3D(this.scene, `tree-crown-${placed}-side`, 1.45, new Vector3(x + (random() - 0.5) * 1.3, height - 0.1, z + (random() - 0.5) * 1.1), this.palette.leaf, undefined, 6);
      crownSide.scaling = new Vector3(1, 0.72, 1);
      placed += 1;
    }
    for (let index = 0; index < 9; index += 1) {
      const side = index % 2 === 0 ? -1 : 1;
      const x = side * (4.2 + random() * 8);
      const z = 9 - index * 3.1;
      const rock = sphere3D(this.scene, `havenwood-rock-${index}`, 0.8 + random() * 0.8, new Vector3(x, 0.35, z), this.palette.stoneDark, undefined, 5);
      rock.scaling = new Vector3(1.3, 0.65, 0.9);
      rock.rotation.y = random() * Math.PI;
    }
  }

  private buildBoundaries(): void {
    for (const x of [-18, 18]) {
      const wall = this.staticBox(`boundary-x-${x}`, new Vector3(0.5, 5, 46), new Vector3(x, 2.5, -3), this.palette.stoneDark);
      wall.visibility = 0;
      wall.isPickable = false;
    }
    for (const z of [-26, 20]) {
      const wall = this.staticBox(`boundary-z-${z}`, new Vector3(36, 5, 0.5), new Vector3(0, 2.5, z), this.palette.stoneDark);
      wall.visibility = 0;
      wall.isPickable = false;
    }
  }

  private buildWater(): void {
    const water = box3D(this.scene, 'havenwood-stream', new Vector3(4.2, 0.025, 30), new Vector3(-10.5, 0.018, -2), this.palette.water);
    water.isPickable = false;
    for (let index = 0; index < 7; index += 1) {
      const stone = sphere3D(this.scene, `stream-stone-${index}`, 0.65, new Vector3(-10.5 + Math.sin(index * 2) * 1.3, 0.18, 10 - index * 4), this.palette.stone, undefined, 5);
      stone.scaling = new Vector3(1.2, 0.45, 0.8);
    }
  }

  private buildGate(): void {
    for (const side of [-1, 1]) {
      this.staticBox(`gate-pillar-${side}`, new Vector3(0.85, 3.8, 0.9), new Vector3(side * 2.55, 1.9, -15), this.palette.stone);
      const cap = sphere3D(this.scene, `gate-pillar-cap-${side}`, 1.05, new Vector3(side * 2.55, 3.85, -15), this.palette.stoneDark, undefined, 6);
      cap.scaling = new Vector3(1, 0.35, 1);
    }
    for (let index = 0; index < 7; index += 1) {
      const root = cylinder3D(this.scene, `gate-root-${index}`, 4.7 - Math.abs(index - 3) * 0.35, 0.16, new Vector3(0, 0.65 + index * 0.31, -15), this.palette.bark, undefined, 0.11, 7);
      root.rotation.z = Math.PI / 2 + (index - 3) * 0.08;
      root.metadata = { baseY: root.position.y, index };
      this.gateRoots.push(root);
    }
  }

  private buildFireflies(): void {
    const random = mulberry32(0xf17e);
    for (let index = 0; index < 20; index += 1) {
      const base = new Vector3((random() - 0.5) * 20, 0.65 + random() * 2.8, (random() - 0.5) * 30 - 2);
      const mesh = sphere3D(this.scene, `veyra-firefly-${index}`, 0.045 + random() * 0.035, base, this.palette.rune, undefined, 5);
      mesh.isPickable = false;
      this.fireflies.push({ mesh, base: base.clone(), phase: random() * Math.PI * 2 });
    }
  }

  private batchStaticVisuals(): void {
    const prefixes = ['path-slab-', 'path-edge-', 'distant-ridge-', 'tree-crown-', 'havenwood-rock-', 'stream-stone-', 'gate-pillar-cap-'];
    const groups = new Map<object, Mesh[]>();
    for (const mesh of this.scene.meshes.filter((candidate): candidate is Mesh => candidate instanceof Mesh)) {
      if (mesh.parent || !prefixes.some((prefix) => mesh.name.startsWith(prefix))) continue;
      const material = mesh.material as object | null;
      if (!material) continue;
      const group = groups.get(material) ?? [];
      group.push(mesh);
      groups.set(material, group);
    }
    let batchIndex = 0;
    for (const meshes of groups.values()) {
      if (meshes.length < 2) continue;
      const merged = Mesh.MergeMeshes(meshes, true, true, undefined, false, false);
      if (!merged) continue;
      merged.name = `havenwood-static-batch-${batchIndex++}`;
      merged.isPickable = false;
      merged.checkCollisions = false;
      merged.receiveShadows = true;
      merged.metadata = { staticBatch: true };
    }
  }

  get gateCollisionEnabled(): boolean {
    return !this.gatePhysicsRemoved;
  }

  setWaystoneEnergy(energy: number): void {
    const clamped = Math.max(0, Math.min(1, energy));
    this.palette.rune.emissiveColor = Color3.FromHexString('#147c75').scale(0.35 + clamped * 1.1);
    this.waystoneLight.intensity = 0.25 + clamped * 1.8;
    this.waystoneRune.scaling = new Vector3(1 + clamped * 0.08, 1 + clamped * 0.04, 1);
  }

  setGateOpen(amount: number): void {
    const clamped = Math.max(0, Math.min(1, amount));
    for (const root of this.gateRoots) {
      const metadata = root.metadata as { baseY: number; index: number } | null;
      root.position.y = (metadata?.baseY ?? 1) - clamped * (2.8 + (metadata?.index ?? 0) * 0.08);
      root.rotation.z = Math.PI / 2 + (metadata?.index ?? 0) * 0.08 + clamped * 0.35;
    }
    const shouldRemovePhysics = clamped > 0.82;
    if (shouldRemovePhysics && !this.gatePhysicsRemoved) {
      this.gatePhysicsRemoved = true;
      this.gateAggregate?.dispose();
      this.gateAggregate = null;
      this.gateCollider.metadata = { solid: false };
      const index = this.solidMeshes.indexOf(this.gateCollider);
      if (index >= 0) this.solidMeshes.splice(index, 1);
    } else if (!shouldRemovePhysics && this.gatePhysicsRemoved) {
      // Cinematic scrubbing must be reversible; never destroy the gameplay mesh itself.
      this.gatePhysicsRemoved = false;
      const aggregate = new PhysicsAggregate(this.gateCollider, PhysicsShapeType.BOX, { mass: 0, friction: 0.85, restitution: 0 }, this.scene);
      this.gateAggregate = aggregate;
      this.gateCollider.metadata = { solid: true, aggregate };
      if (!this.solidMeshes.includes(this.gateCollider)) this.solidMeshes.push(this.gateCollider);
    }
  }

  updateAmbient(time: number, reducedMotion = false): void {
    const amount = reducedMotion ? 0.15 : 1;
    for (const firefly of this.fireflies) {
      firefly.mesh.position.x = firefly.base.x + Math.sin(time * 0.7 + firefly.phase) * 0.32 * amount;
      firefly.mesh.position.y = firefly.base.y + Math.sin(time * 1.3 + firefly.phase) * 0.18 * amount;
      firefly.mesh.position.z = firefly.base.z + Math.cos(time * 0.55 + firefly.phase) * 0.25 * amount;
    }
  }
}
