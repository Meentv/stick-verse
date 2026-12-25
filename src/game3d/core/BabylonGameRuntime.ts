import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import { SceneInstrumentation } from '@babylonjs/core/Instrumentation/sceneInstrumentation';
import type { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3, Quaternion, Vector3 } from '@babylonjs/core/Maths/math';
import { Ray } from '@babylonjs/core/Culling/ray';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { PhysicsAggregate } from '@babylonjs/core/Physics/v2/physicsAggregate';
import { PhysicsShapeType } from '@babylonjs/core/Physics/v2/IPhysicsEnginePlugin';
import { HavokPlugin } from '@babylonjs/core/Physics/v2/Plugins/havokPlugin';
import HavokPhysics from '@babylonjs/havok';
import havokWasmUrl from '@babylonjs/havok/lib/esm/HavokPhysics.wasm?url';
import '@babylonjs/core/Physics/v2/physicsEngineComponent';
import '@babylonjs/core/Physics/joinedPhysicsEngineComponent';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent';
import '@babylonjs/core/Collisions/collisionCoordinator';
import '@babylonjs/core/Meshes/Builders/boxBuilder';
import '@babylonjs/core/Meshes/Builders/torusBuilder';
import { AudioSystem3D } from './AudioSystem3D';
import { InputController3D, type GameAction3D } from '../input/InputController3D';
import type { RuntimeCallbacks3D, RuntimeMode3D, RuntimeOptions3D, RuntimeSnapshot3D, InteractionId3D, DialogueNpc3D } from './RuntimeTypes3D';
import {
  createInitialState3D,
  MAX_FOCUS,
  MAX_HEALTH,
  MAX_STAMINA,
  MAX_WORLD_MINUTES_3D,
  WORLD_MINUTES_PER_SECOND_3D,
  objectiveForStage,
  reduceGameEvent3D,
  WEAPON_DAMAGE_3D,
  type GameState3D,
  type Vector3State,
} from '../state/GameState3D';
import { CINEMATIC_DURATION, sampleCinematic, type CinematicSample } from '../cinematic/cinematicMath';
import { createPalette3D, makeMaterial3D, setBriarlingPose3D, setHumanoidPose3D, torus3D, type HumanoidRig3D } from '../world/modelFactory';
import { HavenwoodEnvironment } from '../world/HavenwoodEnvironment';
import { createPlayerHumanoid3D } from '../world/playerAppearance3D';
import {
  ORREN_DIALOGUE_3D,
  applyOrrenChoice3D,
  orrenStartNode3D,
  visibleOrrenChoices3D,
  type OrrenNodeId3D,
} from '../dialogue/orrenDialogue3D';
import {
  applyHavenwoodChoice3D,
  havenwoodNode3D,
  havenwoodStartNode3D,
  visibleHavenwoodChoices3D,
  type HavenwoodNpc3D,
  type HavenwoodNodeId3D,
} from '../dialogue/havenwoodDialogue3D';

const FIXED_STEP = 1 / 60;
const PLAYER_SPEED = 4.1;
const PLAYER_JUMP_SPEED = 7.4;
const GRAVITY = -20;
const ENEMY_MAX_HEALTH = 72;

function distanceXZ(a: Vector3, b: Vector3): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function angleLerp(current: number, target: number, amount: number): number {
  const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + difference * amount;
}

function vectorFromState(value: { x: number; y: number; z: number }): Vector3 {
  return new Vector3(value.x, value.y, value.z);
}

function vectorToState(value: Vector3): Vector3State {
  return { x: value.x, y: value.y, z: value.z };
}

export class BabylonGameRuntime {
  static async create(canvas: HTMLCanvasElement, options: RuntimeOptions3D): Promise<BabylonGameRuntime> {
    const engine = new Engine(canvas, false, {
      preserveDrawingBuffer: false,
      stencil: false,
      alpha: false,
      powerPreference: 'high-performance',
      deterministicLockstep: true,
      lockstepMaxSteps: 8,
      timeStep: FIXED_STEP,
    }, true);
    try {
      const scene = new Scene(engine);
      const havok = await HavokPhysics({ locateFile: () => havokWasmUrl });
      const enabled = scene.enablePhysics(new Vector3(0, GRAVITY, 0), new HavokPlugin(false, havok));
      if (!enabled) throw new Error('Havok physics could not be enabled.');
      scene.getPhysicsEngine()?.setTimeStep(FIXED_STEP);
      return new BabylonGameRuntime(engine, scene, canvas, options);
    } catch (error) {
      engine.dispose();
      throw error;
    }
  }

  private readonly callbacks: RuntimeCallbacks3D;
  private readonly input: InputController3D;
  private readonly audio = new AudioSystem3D();
  private audioUnlock: Promise<void> | null = null;
  private readonly instrumentation: SceneInstrumentation;
  private readonly environment: HavenwoodEnvironment;
  private readonly playerCollider: Mesh;
  private readonly playerAggregate: PhysicsAggregate;
  private readonly playerRig: HumanoidRig3D;
  private readonly playCamera: ArcRotateCamera;
  private readonly cinematicCamera: FreeCamera;
  private readonly sun: DirectionalLight;
  private shadows: ShadowGenerator | null = null;
  private highQuality: boolean;
  private readonly resizeObserver: ResizeObserver;
  private readonly pulseRing: Mesh;
  private state: GameState3D;
  private mode: RuntimeMode3D = 'play';
  private dialogueLines: string[] = [];
  private dialogueIndex = 0;
  private dialogueSpeaker = 'Eira';
  private dialogueNpc: DialogueNpc3D = 'eira';
  private dialogueNodeId: OrrenNodeId3D | HavenwoodNodeId3D | null = null;
  private enemyHealth = ENEMY_MAX_HEALTH;
  private readonly enemyMaxHealth = ENEMY_MAX_HEALTH;
  private enemyWindup = 0;
  private enemyCooldown = 0;
  private enemyHit = 0;
  private enemyDeathTimer = 0;
  private attackTimer = 0;
  private attackDuration = 0;
  private attackKind: 'light' | 'heavy' = 'light';
  private attackHit = false;
  private dodgeTimer = 0;
  private invulnerableTimer = 0;
  private pulseTimer = 0;
  private pulseCooldown = 0;
  private grounded = false;
  private walkPhase = 0;
  private moveBlend = 0;
  private elapsed = 0;
  private emitTimer = 0;
  private cinematicTime = 0;
  private cinematicTitleOpacity = 0;
  private cinematicReturnPosition: Vector3 | null = null;
  private cinematicReturnRotation = 0;
  private cinematicReturnEnemy: { position: Vector3; rotationY: number; scaling: Vector3; enabled: boolean } | null = null;
  private cinematicReturnEira: { position: Vector3; rotationY: number } | null = null;
  private cinematicReturnOrren: { position: Vector3; rotationY: number } | null = null;
  private cinematicReturnKael: { position: Vector3; rotationY: number } | null = null;
  private cinematicReturnMira: { position: Vector3; rotationY: number } | null = null;
  private interactionId: InteractionId3D = null;
  private prompt: string | null = null;
  private disposed = false;

  private constructor(private readonly engine: Engine, private readonly scene: Scene, private readonly canvas: HTMLCanvasElement, options: RuntimeOptions3D) {
    this.callbacks = options.callbacks;
    this.instrumentation = new SceneInstrumentation(scene);
    this.state = structuredClone(options.initialState);
    if (this.state.player.health <= 0) {
      this.state.player.health = MAX_HEALTH;
      this.state.player.position = createInitialState3D().player.position;
    }

    const initialCameraTarget = vectorFromState(this.state.player.position).add(new Vector3(0, 0.72, 0));
    this.playCamera = new ArcRotateCamera('havenwood-follow-camera', Math.PI / 2, 1.22, 7.4, initialCameraTarget, scene);
    // ArcRotateCamera otherwise starts at the world origin; collision would resolve from inside the ground.
    this.playCamera.position = initialCameraTarget.add(new Vector3(0, 7.4 * Math.cos(1.22), 7.4 * Math.sin(1.22)));
    this.playCamera.lowerRadiusLimit = 3.8;
    this.playCamera.upperRadiusLimit = 12;
    this.playCamera.lowerBetaLimit = 0.35;
    this.playCamera.upperBetaLimit = 1.42;
    this.playCamera.wheelDeltaPercentage = 0.025;
    this.playCamera.panningSensibility = 0;
    this.playCamera.inertia = 0.72;
    this.playCamera.minZ = 0.08;
    // Keep the orbit transform stable; coupling collision-adjusted camera position to movement caused drift.
    this.playCamera.checkCollisions = false;
    this.playCamera.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');
    this.playCamera.attachControl();
    this.cinematicCamera = new FreeCamera('havenwood-cinematic-camera', new Vector3(0, 2.7, 12), scene);
    this.cinematicCamera.minZ = 0.08;
    scene.activeCamera = this.playCamera;

    const hemisphere = new HemisphericLight('havenwood-sky-light', new Vector3(0.15, 1, 0.2), scene);
    hemisphere.intensity = 0.55;
    hemisphere.diffuse = Color3.FromHexString('#b7d7c5');
    hemisphere.groundColor = Color3.FromHexString('#263b38');
    this.sun = new DirectionalLight('havenwood-sun', new Vector3(-0.45, -1, 0.28), scene);
    this.sun.position = new Vector3(9, 14, 8);
    this.sun.intensity = 1.2;
    this.sun.diffuse = Color3.FromHexString('#f3d6a0');
    this.sun.specular = Color3.FromHexString('#8c7a5c');

    const palette = createPalette3D(scene);
    this.environment = new HavenwoodEnvironment(scene, palette);
    for (const mesh of this.environment.solidMeshes) mesh.checkCollisions = true;

    const initialPosition = vectorFromState(this.state.player.position);
    this.playerCollider = MeshBuilder.CreateBox('traveller-physics-collider', { width: 0.66, height: 1.8, depth: 0.66 }, scene);
    this.playerCollider.position = initialPosition;
    this.playerCollider.visibility = 0;
    this.playerCollider.isPickable = false;
    this.playerCollider.checkCollisions = false;
    this.playerAggregate = new PhysicsAggregate(this.playerCollider, PhysicsShapeType.BOX, { mass: 1, friction: 0.05, restitution: 0 }, scene);
    this.playerAggregate.body.setMassProperties({ mass: 1, inertia: Vector3.Zero() });
    this.playerAggregate.body.setLinearDamping(0);
    this.playerAggregate.body.setAngularDamping(1);
    this.playerRig = createPlayerHumanoid3D(scene, palette, this.state.player.appearance);
    this.playerRig.root.parent = this.playerCollider;
    this.playerRig.root.position = new Vector3(0, -0.9, 0);
    this.playerRig.root.rotation.y = this.state.player.rotationY;

    const pulseMaterial = makeMaterial3D(scene, 'verdant-pulse-ring', '#63f4dc', { emissive: '#2bc7b5', alpha: 0.78, specular: '#4b8f85', specularPower: 32 });
    this.pulseRing = torus3D(scene, 'verdant-pulse-ring', 1.2, 0.045, new Vector3(0, 0.08, 0), pulseMaterial);
    this.pulseRing.visibility = 0;
    this.pulseRing.isPickable = false;

    this.highQuality = !/swiftshader|llvmpipe|software/i.test(this.engine.getGlInfo().renderer);
    this.applyQualityScaling();
    this.resizeObserver = new ResizeObserver(() => this.applyQualityScaling());
    this.resizeObserver.observe(canvas);
    if (this.highQuality) this.createShadows();
    this.environment.ground.receiveShadows = true;

    if (this.state.world.enemyDefeated) {
      this.enemyHealth = 0;
      this.environment.enemy.root.setEnabled(false);
    }
    this.environment.setWaystoneEnergy(this.state.world.waystoneAwakened ? 0.72 : 0);
    this.environment.setGateOpen(this.state.world.waystoneAwakened ? 1 : 0);
    this.audio.setMuted(this.state.settings.muted);
    this.input = new InputController3D(canvas, () => this.togglePause(), () => this.unlockAudio());
    this.updateGrounded();
    this.updateInteraction();
    this.scene.onBeforeStepObservable.add(() => {
      this.scene.physicsEnabled = this.mode === 'play';
      if (this.mode === 'play') this.step(FIXED_STEP);
      // A step can open dialogue or pause; do not let physics run for that same step.
      this.scene.physicsEnabled = this.mode === 'play';
    });
    this.scene.onAfterStepObservable.add(() => {
      if (this.mode === 'play') this.updateCameraTarget();
    });
    this.emit();
    this.engine.runRenderLoop(this.renderFrame);
  }

  private applyQualityScaling(): void {
    if (this.disposed) return;
    const cssPixels = Math.max(1, this.canvas.clientWidth * this.canvas.clientHeight);
    const performanceScale = Math.max(1.5, Math.sqrt(cssPixels / 130_000));
    this.engine.setHardwareScalingLevel(this.highQuality ? 1 : performanceScale);
  }

  private createShadows(): void {
    if (this.shadows) return;
    const shadows = new ShadowGenerator(512, this.sun);
    shadows.useBlurExponentialShadowMap = true;
    shadows.blurKernel = 16;
    shadows.bias = 0.025;
    for (const root of [this.playerRig.root, this.environment.eira.root, this.environment.orren.root, this.environment.kael.root, this.environment.mira.root, this.environment.enemy.root, this.environment.waystone]) {
      for (const mesh of root.getChildMeshes()) shadows.addShadowCaster(mesh);
    }
    this.shadows = shadows;
  }

  private renderFrame = (): void => {
    if (this.disposed) return;
    const delta = Math.min(0.25, Math.max(0.001, this.engine.getDeltaTime() / 1000));
    if (this.mode === 'cinematic-playing') {
      this.cinematicTime = Math.min(CINEMATIC_DURATION, this.cinematicTime + delta);
      this.applyCinematic(sampleCinematic(this.cinematicTime));
      if (this.cinematicTime >= CINEMATIC_DURATION) {
        this.mode = 'cinematic-paused';
        this.emit();
      }
    }
    this.updateVisuals();
    this.scene.render();
    this.emitTimer += delta;
    if (this.emitTimer >= 0.1) {
      this.emitTimer = 0;
      this.emit();
    }
  };

  private step(delta: number): void {
    if (this.mode !== 'play') return;
    this.elapsed += delta;
    this.state.player.playTimeSeconds += delta;
    this.state.world.timeMinutes = Math.min(MAX_WORLD_MINUTES_3D, this.state.world.timeMinutes + delta * WORLD_MINUTES_PER_SECOND_3D);
    this.attackTimer = Math.max(0, this.attackTimer - delta);
    this.dodgeTimer = Math.max(0, this.dodgeTimer - delta);
    this.invulnerableTimer = Math.max(0, this.invulnerableTimer - delta);
    this.pulseTimer = Math.max(0, this.pulseTimer - delta);
    this.pulseCooldown = Math.max(0, this.pulseCooldown - delta);
    this.enemyCooldown = Math.max(0, this.enemyCooldown - delta);
    this.enemyHit = Math.max(0, this.enemyHit - delta);
    this.enemyDeathTimer = Math.max(0, this.enemyDeathTimer - delta);

    if (this.input.consume('interact')) this.interact();
    if (this.mode !== 'play') {
      this.input.endStep();
      return;
    }
    if (this.input.consume('jump')) this.tryJump();
    if (this.input.consume('attack')) this.tryAttack('light');
    if (this.input.consume('heavy')) this.tryAttack('heavy');
    if (this.input.consume('dodge')) this.tryDodge();
    if (this.input.consume('pulse')) this.tryPulse();

    const blocking = this.input.isDown('block') && this.state.player.stamina > 0 && this.dodgeTimer <= 0;
    const forward = this.playCamera.getTarget().subtract(this.playCamera.position);
    forward.y = 0;
    if (forward.lengthSquared() < 0.001) forward.set(0, 0, -1);
    forward.normalize();
    const right = Vector3.Up().cross(forward).normalize();
    const direction = new Vector3(0, 0, 0);
    if (this.input.isDown('forward')) direction.addInPlace(forward);
    if (this.input.isDown('back')) direction.subtractInPlace(forward);
    if (this.input.isDown('right')) direction.addInPlace(right);
    if (this.input.isDown('left')) direction.subtractInPlace(right);
    if (direction.lengthSquared() > 1) direction.normalize();

    let speed = blocking ? 1.65 : PLAYER_SPEED;
    if (this.attackTimer > 0) speed *= this.attackKind === 'heavy' ? 0.28 : 0.52;
    if (this.dodgeTimer > 0) {
      speed = 8.2;
      if (direction.lengthSquared() < 0.01) direction.copyFrom(this.playerForward());
      direction.normalize();
    }
    const velocity = this.playerAggregate.body.getLinearVelocity();
    const horizontal = direction.scale(speed);
    this.playerAggregate.body.setLinearVelocity(new Vector3(horizontal.x, velocity.y, horizontal.z));
    if (direction.lengthSquared() > 0.01) {
      const targetRotation = Math.atan2(-direction.x, -direction.z);
      this.state.player.rotationY = angleLerp(this.state.player.rotationY, targetRotation, 0.28);
    }
    this.moveBlend += ((direction.lengthSquared() > 0.01 ? 1 : 0) - this.moveBlend) * 0.18;
    this.walkPhase += delta * (5.5 + speed * 1.25) * this.moveBlend;

    if (blocking) this.state.player.stamina = Math.max(0, this.state.player.stamina - delta * 13);
    else if (this.dodgeTimer <= 0) this.state.player.stamina = Math.min(MAX_STAMINA, this.state.player.stamina + delta * 19);
    this.state.player.focus = Math.min(MAX_FOCUS, this.state.player.focus + delta * 2.8);
    this.playerRig.root.rotation.y = this.state.player.rotationY;

    this.updateAttackHit();
    this.updateEnemy(delta);
    this.updateGrounded();
    this.updatePulseRing();
    this.updateInteraction();
    this.checkGateCrossing();
    if (this.playerCollider.position.y < -4) this.respawn('The forest returned you to the path.');
    this.syncStateFromRig();
    this.input.endStep();
  }

  private playerForward(): Vector3 {
    const rotation = this.state.player.rotationY;
    return new Vector3(-Math.sin(rotation), 0, -Math.cos(rotation));
  }

  private tryJump(): void {
    if (!this.grounded || this.state.player.stamina < 10 || this.dodgeTimer > 0) return;
    const velocity = this.playerAggregate.body.getLinearVelocity();
    this.playerAggregate.body.setLinearVelocity(new Vector3(velocity.x, PLAYER_JUMP_SPEED, velocity.z));
    this.state.player.stamina -= 10;
    this.grounded = false;
    this.audio.play('step');
  }

  private tryAttack(kind: 'light' | 'heavy'): void {
    if (this.attackTimer > 0 || this.dodgeTimer > 0) return;
    const cost = kind === 'heavy' ? 22 : 8;
    if (this.state.player.stamina < cost) {
      this.callbacks.onNotice('Not enough stamina. Release block or wait a moment.', 'warning');
      return;
    }
    this.state.player.stamina -= cost;
    this.attackKind = kind;
    this.attackDuration = kind === 'heavy' ? 0.78 : 0.43;
    this.attackTimer = this.attackDuration;
    this.attackHit = false;
    this.audio.play(kind === 'heavy' ? 'heavy' : 'swing');
  }

  private updateAttackHit(): void {
    if (this.attackTimer <= 0 || this.attackHit) return;
    const progress = 1 - this.attackTimer / this.attackDuration;
    const hitAt = this.attackKind === 'heavy' ? 0.48 : 0.42;
    if (progress < hitAt) return;
    this.attackHit = true;
    const heavy = this.attackKind === 'heavy';
    const range = heavy ? 2.65 : 2.2;
    const arc = heavy ? 0.35 : 0.05;
    const enemyPosition = this.environment.enemy.root.position;
    const offset = enemyPosition.subtract(this.playerCollider.position);
    offset.y = 0;
    const distance = offset.length();
    if (distance > range || !this.state.world.eiraMet || this.state.world.enemyDefeated) return;
    const direction = offset.normalize();
    if (this.playerForward().dot(direction) < arc) return;
    const damage = WEAPON_DAMAGE_3D[this.state.player.appearance.startingWeapon][heavy ? 'heavy' : 'light'];
    this.enemyHealth = Math.max(0, this.enemyHealth - damage);
    this.enemyHit = 0.2;
    this.audio.play('hit');
    if (this.enemyHealth <= 0) this.defeatEnemy();
    else this.callbacks.onNotice(`${heavy ? 'Heavy' : 'Light'} hit · Briarling ${this.enemyHealth}/${this.enemyMaxHealth}`, 'info');
  }

  private tryDodge(): void {
    if (this.dodgeTimer > 0 || this.state.player.stamina < 25) return;
    this.state.player.stamina -= 25;
    this.dodgeTimer = 0.3;
    this.invulnerableTimer = 0.38;
    this.audio.play('swing');
  }

  private tryPulse(): void {
    if (this.pulseCooldown > 0 || this.state.player.focus < 35 || this.dodgeTimer > 0) {
      if (this.pulseCooldown > 0) this.callbacks.onNotice(`Verdant Pulse recharging · ${this.pulseCooldown.toFixed(1)}s`, 'warning');
      else if (this.state.player.focus < 35) this.callbacks.onNotice('Verdant Pulse needs 35 focus.', 'warning');
      return;
    }
    this.state.player.focus -= 35;
    this.pulseCooldown = 6;
    this.pulseTimer = 0.8;
    this.audio.play('pulse');
    const distance = distanceXZ(this.playerCollider.position, this.environment.enemy.root.position);
    if (this.state.world.eiraMet && !this.state.world.enemyDefeated && distance <= 4.6) {
      this.enemyHealth = Math.max(0, this.enemyHealth - 26);
      this.enemyHit = 0.25;
      if (this.enemyHealth <= 0) this.defeatEnemy();
    }
    const stoneDistance = distanceXZ(this.playerCollider.position, this.environment.waystone.position);
    if (stoneDistance <= 4.2 && !this.state.world.waystoneAwakened) {
      const before = this.state.world.waystoneAwakened;
      this.state = reduceGameEvent3D(this.state, { type: 'waystone-awakened' });
      if (!before && this.state.world.waystoneAwakened) {
        this.environment.setWaystoneEnergy(0.72);
        this.environment.setGateOpen(1);
        this.audio.play('gate');
        this.callbacks.onNotice('The waystone answers. The root gate is opening.', 'success');
      } else {
        this.callbacks.onNotice('The stone is silent. Speak with Eira and defeat the Briarling first.', 'warning');
      }
    }
  }

  private defeatEnemy(): void {
    if (!this.state.world.eiraMet || this.state.world.enemyDefeated) return;
    this.enemyHealth = 0;
    this.enemyDeathTimer = 0.85;
    this.state = reduceGameEvent3D(this.state, { type: 'enemy-defeated' });
    this.callbacks.onNotice('Briarling defeated · focus restored. The waystone can now answer.', 'success');
    this.emit();
  }

  private updateEnemy(delta: number): void {
    const enemy = this.environment.enemy;
    if (this.state.world.enemyDefeated) {
      if (this.enemyDeathTimer > 0) {
        const scale = Math.max(0.01, this.enemyDeathTimer / 0.85);
        enemy.root.scaling = new Vector3(scale, scale, scale);
        enemy.root.rotation.y += delta * 4;
      } else enemy.root.setEnabled(false);
      return;
    }
    const playerPosition = this.playerCollider.position;
    const enemyPosition = enemy.root.position;
    const offset = playerPosition.subtract(enemyPosition);
    offset.y = 0;
    const distance = offset.length();
    const active = this.state.world.eiraMet;
    if (!active) {
      setBriarlingPose3D(enemy, this.elapsed, 0, 0, this.enemyHit);
      return;
    }
    if (this.enemyWindup > 0) {
      this.enemyWindup = Math.max(0, this.enemyWindup - delta);
      setBriarlingPose3D(enemy, this.elapsed, 0, this.enemyWindup / 0.65, this.enemyHit);
      if (this.enemyWindup <= 0) this.enemyStrike(distance);
      return;
    }
    if (distance <= 2.15 && this.enemyCooldown <= 0) {
      this.enemyWindup = 0.65;
      this.enemyCooldown = 1.45;
      setBriarlingPose3D(enemy, this.elapsed, 0, 1, this.enemyHit);
      return;
    }
    let movement = 0;
    if (distance > 1.85 && distance < 10) {
      const direction = offset.normalize();
      const speed = distance > 5 ? 1.75 : 1.35;
      enemyPosition.addInPlace(direction.scale(speed * delta));
      enemy.root.rotation.y = Math.atan2(-direction.x, -direction.z);
      movement = 1;
    }
    // Keep the encounter in its readable arena rather than chasing across the whole map.
    enemyPosition.x = Math.max(-5.5, Math.min(5.5, enemyPosition.x));
    enemyPosition.z = Math.max(-7.5, Math.min(4.5, enemyPosition.z));
    setBriarlingPose3D(enemy, this.elapsed, movement, 0, this.enemyHit);
  }

  private enemyStrike(distance: number): void {
    if (distance > 2.65 || this.state.world.enemyDefeated) return;
    if (this.invulnerableTimer > 0) {
      this.callbacks.onNotice('Dodge evaded the Briarling strike.', 'success');
      return;
    }
    const blocking = this.input.isDown('block') && this.state.player.stamina > 0;
    const damage = blocking ? 4 : 13;
    if (blocking) this.state.player.stamina = Math.max(0, this.state.player.stamina - 16);
    this.state.player.health = Math.max(0, this.state.player.health - damage);
    this.audio.play('hit');
    this.callbacks.onNotice(blocking ? `Blocked · ${damage} damage` : `Briarling hit · ${damage} damage`, blocking ? 'info' : 'warning');
    if (this.state.player.health <= 0) this.respawn('You fell. Eira pulled you back to the path; quest progress was kept.');
  }

  private respawn(message: string): void {
    const spawn = createInitialState3D().player.position;
    const position = vectorFromState(spawn);
    this.playerAggregate.body.setLinearVelocity(Vector3.Zero());
    this.playerAggregate.body.setTargetTransform(position, Quaternion.Identity());
    this.playerCollider.position = position;
    this.state.player.position = { ...spawn };
    this.state.player.health = MAX_HEALTH;
    this.state.player.stamina = MAX_STAMINA;
    this.state.player.focus = Math.max(35, this.state.player.focus);
    this.callbacks.onNotice(message, 'warning');
  }

  private updateGrounded(): void {
    const origin = this.playerCollider.position.add(new Vector3(0, 0.1, 0));
    const ray = new Ray(origin, Vector3.Down(), 1.35);
    const hit = this.scene.pickWithRay(ray, (mesh) => mesh.isPickable && mesh.isEnabled() && mesh.metadata?.solid === true);
    const velocity = this.playerAggregate.body.getLinearVelocity();
    this.grounded = Boolean(hit?.hit && hit.distance <= 1.25 && velocity.y <= 0.6);
  }

  private updatePulseRing(): void {
    if (this.pulseTimer <= 0) {
      this.pulseRing.visibility = 0;
      return;
    }
    const progress = 1 - this.pulseTimer / 0.8;
    const scale = 0.35 + progress * 4.2;
    this.pulseRing.position = new Vector3(this.playerCollider.position.x, 0.09, this.playerCollider.position.z);
    this.pulseRing.scaling = new Vector3(scale, scale, scale);
    this.pulseRing.visibility = (1 - progress) * 0.85;
  }

  private updateInteraction(): void {
    if (this.mode !== 'play') {
      this.interactionId = null;
      this.prompt = null;
      return;
    }
    const position = this.playerCollider.position;
    if (distanceXZ(position, this.environment.eira.root.position) < 2.65) {
      this.interactionId = 'eira';
      this.prompt = this.state.world.eiraMet ? 'E · Talk with Eira' : 'E · Speak with Eira';
    } else if (distanceXZ(position, this.environment.orren.root.position) < 2.65) {
      this.interactionId = 'orren';
      this.prompt = this.state.world.orrenMet ? 'E · Talk with Orren' : 'E · Speak with Orren';
    } else if (distanceXZ(position, this.environment.kael.root.position) < 2.65) {
      this.interactionId = 'kael';
      this.prompt = this.state.npcs.kael ? 'E · Talk with Kael' : 'E · Speak with Kael';
    } else if (distanceXZ(position, this.environment.mira.root.position) < 2.65) {
      this.interactionId = 'mira';
      this.prompt = this.state.npcs.mira ? 'E · Talk with Mira' : 'E · Speak with Mira';
    } else if (distanceXZ(position, this.environment.waystone.position) < 3.5) {
      this.interactionId = 'waystone';
      this.prompt = this.state.world.waystoneAwakened ? 'E · Listen to the waystone' : 'E · Inspect the silent waystone';
    } else if (!this.state.world.gateEntered && Math.abs(position.z + 15) < 2.8 && Math.abs(position.x) < 3.6) {
      this.interactionId = 'gate';
        this.prompt = this.state.world.waystoneAwakened ? 'E · Inspect the open root gate' : 'E · Inspect the root gate';
    } else {
      this.interactionId = null;
      this.prompt = null;
    }
  }

  private checkGateCrossing(): void {
    if (this.state.world.waystoneAwakened && !this.state.world.gateEntered && this.playerCollider.position.z < -16 && Math.abs(this.playerCollider.position.x) < 3.2) {
      this.state = reduceGameEvent3D(this.state, { type: 'gate-entered' });
      this.callbacks.onNotice('Vertical slice complete · The Signal Awakens. You can keep exploring Havenwood.', 'success');
      this.audio.play('gate');
      this.emit();
    }
  }

  interact(): void {
    if (this.mode === 'dialogue') {
      this.advanceDialogue();
      return;
    }
    if (this.mode !== 'play') return;
    this.updateInteraction();
    switch (this.interactionId) {
      case 'eira': this.openDialogue('eira'); break;
      case 'orren': this.openDialogue('orren'); break;
      case 'kael': this.openDialogue('kael'); break;
      case 'mira': this.openDialogue('mira'); break;
      case 'waystone':
        this.callbacks.onNotice(this.state.world.waystoneAwakened ? 'The stone hums: “The root remembers your name.”' : 'The runes are cold. Verdant Pulse (Q) may wake them—after Eira’s warning and the Briarling.', 'info');
        break;
      case 'gate':
        if (this.state.world.waystoneAwakened) {
          this.callbacks.onNotice('The root gate is open. Walk forward across the threshold to enter.', 'info');
          this.checkGateCrossing();
        } else this.callbacks.onNotice('Roots seal the gate. The waystone must be awakened first.', 'warning');
        break;
      case null: break;
    }
  }

  private openDialogue(npc: DialogueNpc3D): void {
    this.dialogueNpc = npc;
    this.dialogueNodeId = null;
    this.dialogueIndex = 0;
    this.dialogueLines = [];
    if (npc === 'eira') {
      this.dialogueSpeaker = 'Eira';
      this.dialogueLines = this.state.world.eiraMet ? [
        'The road is quieter now. Stay curious, Traveller—the forest notices what we protect.',
      ] : [
        'You came following the light beneath the roots. I felt it too.',
        'A Briarling nests on the old road. Watch its amber ring: dodge through the strike, or hold block to blunt it.',
        'When the road is clear, stand by the waystone and release Verdant Pulse with Q. The gate will remember how to open.',
      ];
    } else if (npc === 'orren') {
      this.dialogueSpeaker = 'Orren';
      this.dialogueNodeId = orrenStartNode3D(this.state);
    } else {
      this.dialogueSpeaker = npc === 'kael' ? 'Kael' : 'Mira';
      this.dialogueNodeId = havenwoodStartNode3D(npc, this.state);
    }
    this.mode = 'dialogue';
    this.input.setEnabled(false);
    this.playerAggregate.body.setLinearVelocity(Vector3.Zero());
    this.audio.play('dialogue');
    this.emit();
  }

  private closeDialogue(notice?: string): void {
    this.dialogueLines = [];
    this.dialogueIndex = 0;
    this.dialogueNodeId = null;
    this.mode = 'play';
    this.input.setEnabled(true);
    if (notice) this.callbacks.onNotice(notice, 'success');
    this.emit();
  }

  advanceDialogue(): void {
    if (this.mode !== 'dialogue') return;
    if (this.dialogueNpc === 'orren') {
      const nodeId = this.dialogueNodeId as OrrenNodeId3D | null;
      if (!nodeId || visibleOrrenChoices3D(this.state, nodeId).length > 0) return;
      this.closeDialogue();
      return;
    }
    if (this.dialogueNpc === 'kael' || this.dialogueNpc === 'mira') {
      const npc: HavenwoodNpc3D = this.dialogueNpc;
      const nodeId = this.dialogueNodeId as HavenwoodNodeId3D | null;
      if (!nodeId) return;
      const node = havenwoodNode3D(npc, nodeId);
      if (!node || visibleHavenwoodChoices3D(npc, this.state, nodeId).length > 0) return;
      if (node.next) {
        this.dialogueNodeId = node.next;
        this.audio.play('dialogue');
        this.emit();
        return;
      }
      this.closeDialogue();
      return;
    }
    if (this.dialogueIndex < this.dialogueLines.length - 1) {
      this.dialogueIndex += 1;
      this.audio.play('dialogue');
      this.emit();
      return;
    }
    const firstMeeting = !this.state.world.eiraMet;
    if (firstMeeting) this.state = reduceGameEvent3D(this.state, { type: 'met-eira' });
    this.closeDialogue(firstMeeting ? 'Quest started · The Hidden Signal' : 'Eira will be here when you return.');
  }

  chooseDialogue(choiceId: string): void {
    const nodeId = this.dialogueNodeId;
    if (this.mode !== 'dialogue' || !nodeId) return;
    if (this.dialogueNpc === 'orren') {
      const orrenNodeId = nodeId as OrrenNodeId3D;
      const result = applyOrrenChoice3D(this.state, orrenNodeId, choiceId);
      if (!result.applied) return;
      this.state = result.state;
      this.audio.play('dialogue');
      if (result.journalAdded) this.callbacks.onNotice('Journal updated · Orren’s unfinished road', 'success');
      if (result.nextNode) {
        this.dialogueNodeId = result.nextNode;
        this.emit();
        return;
      }
      this.closeDialogue();
      return;
    }
    if (this.dialogueNpc === 'kael' || this.dialogueNpc === 'mira') {
      const npc: HavenwoodNpc3D = this.dialogueNpc;
      const result = applyHavenwoodChoice3D(npc, this.state, nodeId as HavenwoodNodeId3D, choiceId);
      if (!result.applied) return;
      this.state = result.state;
      this.audio.play('dialogue');
      if (result.journalAdded) this.callbacks.onNotice('Journal updated · The cost of power', 'success');
      if (result.rested) this.callbacks.onNotice('Rested · health, focus, and stamina restored · 30 minutes passed.', 'success');
      if (result.nextNode) {
        this.dialogueNodeId = result.nextNode;
        this.emit();
        return;
      }
      this.closeDialogue();
    }
  }

  private updateVisuals(): void {
    if (this.mode === 'cinematic-playing' || this.mode === 'cinematic-paused') {
      this.environment.updateAmbient(this.cinematicTime, this.state.settings.reducedMotion);
      return;
    }
    this.environment.updateAmbient(this.elapsed, this.state.settings.reducedMotion);
    const attackAmount = this.attackTimer > 0 && this.attackKind === 'light' ? Math.sin((1 - this.attackTimer / this.attackDuration) * Math.PI) : 0;
    const heavyAmount = this.attackTimer > 0 && this.attackKind === 'heavy' ? Math.sin((1 - this.attackTimer / this.attackDuration) * Math.PI) : 0;
    setHumanoidPose3D(this.playerRig, {
      time: this.elapsed,
      walkPhase: this.walkPhase,
      moveAmount: this.moveBlend,
      attackAmount,
      heavyAmount,
      dodgeAmount: this.dodgeTimer > 0 ? this.dodgeTimer / 0.3 : 0,
      scarfPhase: this.elapsed * 2.1,
    });
    setHumanoidPose3D(this.environment.eira, { time: this.elapsed * 0.7, walkPhase: 0, moveAmount: 0, scarfPhase: this.elapsed });
    setHumanoidPose3D(this.environment.orren, { time: this.elapsed * 0.45, walkPhase: 0, moveAmount: 0, scarfPhase: this.elapsed * 0.6 });
    setHumanoidPose3D(this.environment.kael, { time: this.elapsed * 0.55, walkPhase: 0, moveAmount: 0, scarfPhase: this.elapsed * 0.4 });
    setHumanoidPose3D(this.environment.mira, { time: this.elapsed * 0.65, walkPhase: 0, moveAmount: 0, scarfPhase: this.elapsed * 0.5 });
    if (!this.state.world.enemyDefeated) setBriarlingPose3D(this.environment.enemy, this.elapsed, 0, this.enemyWindup / 0.65, this.enemyHit);
    this.updateCameraTarget();
  }

  private updateCameraTarget(): void {
    const target = this.playerCollider.position.add(new Vector3(0, 0.72, 0));
    this.playCamera.setTarget(target, false, false, true);
  }

  private syncStateFromRig(): void {
    if (this.mode === 'cinematic-playing' || this.mode === 'cinematic-paused') return;
    const position = this.playerCollider.position;
    this.state.player.position = { x: position.x, y: position.y, z: position.z };
    this.state.player.rotationY = this.playerRig.root.rotation.y;
  }

  private createDialogueSnapshot(): RuntimeSnapshot3D['dialogue'] {
    if (this.mode !== 'dialogue') return null;
    if (this.dialogueNpc === 'orren' && this.dialogueNodeId) {
      const nodeId = this.dialogueNodeId as OrrenNodeId3D;
      const node = ORREN_DIALOGUE_3D[nodeId];
      return {
        speaker: node.speaker,
        text: node.text,
        index: 0,
        total: 1,
        npcId: 'orren',
        nodeId,
        hasNext: false,
        choices: visibleOrrenChoices3D(this.state, nodeId).map((choice) => ({ id: choice.id, text: choice.text })),
      };
    }
    if ((this.dialogueNpc === 'kael' || this.dialogueNpc === 'mira') && this.dialogueNodeId) {
      const npc: HavenwoodNpc3D = this.dialogueNpc;
      const nodeId = this.dialogueNodeId as HavenwoodNodeId3D;
      const node = havenwoodNode3D(npc, nodeId);
      if (!node) return null;
      return {
        speaker: node.speaker,
        text: node.text,
        index: 0,
        total: 1,
        npcId: npc,
        nodeId,
        hasNext: Boolean(node.next),
        choices: visibleHavenwoodChoices3D(npc, this.state, nodeId).map((choice) => ({ id: choice.id, text: choice.text })),
      };
    }
    return {
      speaker: this.dialogueSpeaker,
      text: this.dialogueLines[this.dialogueIndex] ?? '',
      index: this.dialogueIndex,
      total: this.dialogueLines.length,
      npcId: 'eira',
      nodeId: `eira-${this.dialogueIndex}`,
      hasNext: this.dialogueIndex < this.dialogueLines.length - 1,
      choices: [],
    };
  }

  private createSnapshot(): RuntimeSnapshot3D {
    this.updateInteraction();
    const position = this.playerCollider.position;
    const audioDiagnostics = this.audio.getDiagnostics();
    return {
      state: structuredClone(this.state),
      mode: this.mode,
      prompt: this.prompt,
      interactionId: this.interactionId,
      dialogue: this.createDialogueSnapshot(),
      enemyHealth: this.enemyHealth,
      enemyMaxHealth: this.enemyMaxHealth,
      enemyActive: !this.state.world.enemyDefeated && this.environment.enemy.root.isEnabled(),
      enemyWindup: this.enemyWindup,
      enemyPosition: vectorToState(this.environment.enemy.root.position),
      gateCollisionEnabled: this.environment.gateCollisionEnabled,
      grounded: this.grounded,
      pulseCooldown: this.pulseCooldown,
      attackCooldown: this.attackTimer,
      cinematicTime: this.cinematicTime,
      cinematicTitleOpacity: this.cinematicTitleOpacity,
      fps: this.engine.getFps(),
      meshCount: this.scene.meshes.length,
      activeMeshCount: this.scene.getActiveMeshes().length,
      drawCalls: this.instrumentation.drawCallsCounter.current,
      quality: this.highQuality ? 'high' : 'performance',
      renderer: this.engine.getGlInfo().renderer,
      audioState: audioDiagnostics.state,
      audioAmbient: audioDiagnostics.ambient,
      renderScale: this.engine.getHardwareScalingLevel(),
      renderWidth: this.engine.getRenderWidth(),
      renderHeight: this.engine.getRenderHeight(),
      position: { x: position.x, y: position.y, z: position.z },
      cameraPosition: vectorToState(this.playCamera.position),
      cameraTarget: vectorToState(this.playCamera.getTarget()),
      playerRotationY: this.playerRig.root.rotation.y,
      colliderRotationY: this.playerCollider.rotation.y,
      runtimeAppearance: {
        weaponMesh: this.playerRig.weapon?.name ?? null,
        heightScale: this.playerRig.root.scaling.y,
        skinColor: (this.playerRig.head.material as StandardMaterial | null)?.diffuseColor.toHexString().toLowerCase() ?? '',
        outfitColor: (this.playerRig.torso.material as StandardMaterial | null)?.diffuseColor.toHexString().toLowerCase() ?? '',
        cosmeticMeshCount: this.playerRig.cosmetic.meshes.length,
      },
      objective: objectiveForStage(this.state.questStage),
      questStage: this.state.questStage,
    };
  }

  private emit(): void {
    if (!this.disposed) this.callbacks.onSnapshot(this.createSnapshot());
  }

  getSnapshot(): RuntimeSnapshot3D {
    return this.createSnapshot();
  }

  getSaveState(): GameState3D {
    if (this.cinematicReturnPosition) {
      const save = structuredClone(this.state);
      save.player.position = { x: this.cinematicReturnPosition.x, y: this.cinematicReturnPosition.y, z: this.cinematicReturnPosition.z };
      save.player.rotationY = this.cinematicReturnRotation;
      return save;
    }
    this.syncStateFromRig();
    return structuredClone(this.state);
  }

  async startAudio(): Promise<void> {
    if (!this.audioUnlock) {
      this.audioUnlock = this.audio.start().finally(() => {
        this.audioUnlock = null;
      });
    }
    await this.audioUnlock;
    this.emit();
  }

  unlockAudio(): void {
    if (this.disposed || this.audio.getDiagnostics().state === 'running') return;
    void this.startAudio().catch(() => {
      // Browsers may still refuse audio; gameplay and a later gesture remain available.
    });
  }

  setMuted(muted: boolean): void {
    this.state.settings.muted = muted;
    this.audio.setMuted(muted);
    this.emit();
  }

  setReducedMotion(reduced: boolean): void {
    this.state.settings.reducedMotion = reduced;
    this.emit();
  }

  setQuality(high: boolean): void {
    this.highQuality = high;
    this.applyQualityScaling();
    if (high) this.createShadows();
    else {
      this.shadows?.dispose();
      this.shadows = null;
    }
    this.emit();
  }

  togglePause(): void {
    if (this.mode === 'cinematic-playing' || this.mode === 'cinematic-paused') {
      this.exitCinematic();
      return;
    }
    if (this.mode === 'dialogue') {
      this.closeDialogue();
      return;
    }
    if (this.mode === 'play') {
      this.mode = 'paused';
      this.input.setEnabled(false);
      this.playerAggregate.body.setLinearVelocity(Vector3.Zero());
    } else if (this.mode === 'paused') {
      this.mode = 'play';
      this.input.setEnabled(true);
    }
    this.emit();
  }

  startCinematic(): void {
    if (this.mode === 'cinematic-playing' || this.mode === 'cinematic-paused') return;
    this.cinematicReturnPosition = this.playerCollider.position.clone();
    this.cinematicReturnRotation = this.state.player.rotationY;
    this.cinematicReturnEira = {
      position: this.environment.eira.root.position.clone(),
      rotationY: this.environment.eira.root.rotation.y,
    };
    this.cinematicReturnOrren = {
      position: this.environment.orren.root.position.clone(),
      rotationY: this.environment.orren.root.rotation.y,
    };
    this.cinematicReturnKael = {
      position: this.environment.kael.root.position.clone(),
      rotationY: this.environment.kael.root.rotation.y,
    };
    this.cinematicReturnMira = {
      position: this.environment.mira.root.position.clone(),
      rotationY: this.environment.mira.root.rotation.y,
    };
    this.cinematicReturnEnemy = {
      position: this.environment.enemy.root.position.clone(),
      rotationY: this.environment.enemy.root.rotation.y,
      scaling: this.environment.enemy.root.scaling.clone(),
      enabled: this.environment.enemy.root.isEnabled(),
    };
    this.cinematicTime = 0;
    this.mode = 'cinematic-paused';
    this.input.setEnabled(false);
    this.playerAggregate.body.setLinearVelocity(Vector3.Zero());
    this.playerAggregate.body.disableSync = true;
    this.playCamera.detachControl();
    this.scene.activeCamera = this.cinematicCamera;
    this.applyCinematic(sampleCinematic(0));
    this.emit();
  }

  seekCinematic(time: number): void {
    if (this.mode !== 'cinematic-playing' && this.mode !== 'cinematic-paused') this.startCinematic();
    this.mode = 'cinematic-paused';
    this.cinematicTime = Math.max(0, Math.min(CINEMATIC_DURATION, time));
    this.applyCinematic(sampleCinematic(this.cinematicTime));
    this.emit();
  }

  playCinematic(): void {
    if (this.mode !== 'cinematic-playing' && this.mode !== 'cinematic-paused') this.startCinematic();
    if (this.cinematicTime >= CINEMATIC_DURATION) this.cinematicTime = 0;
    this.mode = 'cinematic-playing';
    this.input.setEnabled(false);
    this.emit();
  }

  private applyCinematic(sample: CinematicSample): void {
    this.cinematicTitleOpacity = sample.titleOpacity;
    this.playerCollider.position = new Vector3(sample.playerPosition.x, 0.95, sample.playerPosition.z);
    this.playerRig.root.rotation.y = sample.playerRotationY;
    setHumanoidPose3D(this.playerRig, {
      time: sample.time,
      walkPhase: sample.walkPhase,
      moveAmount: sample.moveAmount,
      attackAmount: Math.max(0, sample.waystoneEnergy - 0.55) * 0.5,
      scarfPhase: sample.scarfPhase,
    });
    this.environment.eira.root.position.set(-3.2, 0.02, -6.5);
    this.environment.eira.root.rotation.y = Math.PI * 0.9;
    setHumanoidPose3D(this.environment.eira, {
      time: sample.time * 0.7,
      walkPhase: 0,
      moveAmount: 0,
      scarfPhase: sample.time,
    });
    this.environment.orren.root.position.set(4.4, 0.02, 8.5);
    this.environment.orren.root.rotation.y = -Math.PI / 2;
    setHumanoidPose3D(this.environment.orren, {
      time: sample.time * 0.45,
      walkPhase: 0,
      moveAmount: 0,
      scarfPhase: sample.time * 0.6,
    });
    this.environment.kael.root.position.set(-6.5, 0.02, 14);
    this.environment.kael.root.rotation.y = Math.PI / 2;
    setHumanoidPose3D(this.environment.kael, {
      time: sample.time * 0.55,
      walkPhase: 0,
      moveAmount: 0,
      scarfPhase: sample.time * 0.4,
    });
    this.environment.mira.root.position.set(8.5, 0.02, 4);
    this.environment.mira.root.rotation.y = -Math.PI / 2;
    setHumanoidPose3D(this.environment.mira, {
      time: sample.time * 0.65,
      walkPhase: 0,
      moveAmount: 0,
      scarfPhase: sample.time * 0.5,
    });
    const enemy = this.environment.enemy;
    enemy.root.setEnabled(true);
    enemy.root.position.set(3, 0.02, -4);
    enemy.root.rotation.y = Math.PI * 0.15;
    enemy.root.scaling.set(1, 1, 1);
    setBriarlingPose3D(enemy, sample.time, 0, sample.time > 2 && sample.time < 3 ? 0.55 : 0, 0);
    this.environment.setWaystoneEnergy(sample.waystoneEnergy);
    this.environment.setGateOpen(sample.gateOpenAmount);
    this.environment.updateAmbient(sample.time, this.state.settings.reducedMotion);
    this.cinematicCamera.position = vectorFromState(sample.cameraPosition);
    this.cinematicCamera.setTarget(vectorFromState(sample.cameraTarget));
  }

  exitCinematic(): void {
    if (this.mode !== 'cinematic-playing' && this.mode !== 'cinematic-paused') return;
    const returnPosition = this.cinematicReturnPosition ?? vectorFromState(this.state.player.position);
    this.playerCollider.position = returnPosition;
    this.playerRig.root.rotation.y = this.cinematicReturnRotation;
    this.playerAggregate.body.disableSync = false;
    this.playerAggregate.body.setTargetTransform(returnPosition, Quaternion.Identity());
    this.scene.activeCamera = this.playCamera;
    this.playCamera.attachControl();
    this.environment.setWaystoneEnergy(this.state.world.waystoneAwakened ? 0.72 : 0);
    this.environment.setGateOpen(this.state.world.waystoneAwakened ? 1 : 0);
    if (this.cinematicReturnEira) {
      this.environment.eira.root.position.copyFrom(this.cinematicReturnEira.position);
      this.environment.eira.root.rotation.y = this.cinematicReturnEira.rotationY;
    }
    this.cinematicReturnEira = null;
    if (this.cinematicReturnOrren) {
      this.environment.orren.root.position.copyFrom(this.cinematicReturnOrren.position);
      this.environment.orren.root.rotation.y = this.cinematicReturnOrren.rotationY;
    }
    this.cinematicReturnOrren = null;
    if (this.cinematicReturnKael) {
      this.environment.kael.root.position.copyFrom(this.cinematicReturnKael.position);
      this.environment.kael.root.rotation.y = this.cinematicReturnKael.rotationY;
    }
    this.cinematicReturnKael = null;
    if (this.cinematicReturnMira) {
      this.environment.mira.root.position.copyFrom(this.cinematicReturnMira.position);
      this.environment.mira.root.rotation.y = this.cinematicReturnMira.rotationY;
    }
    this.cinematicReturnMira = null;
    if (this.cinematicReturnEnemy) {
      const enemy = this.environment.enemy.root;
      enemy.position.copyFrom(this.cinematicReturnEnemy.position);
      enemy.rotation.y = this.cinematicReturnEnemy.rotationY;
      enemy.scaling.copyFrom(this.cinematicReturnEnemy.scaling);
      enemy.setEnabled(this.cinematicReturnEnemy.enabled);
    }
    this.cinematicReturnEnemy = null;
    this.mode = 'play';
    this.input.setEnabled(true);
    this.cinematicReturnPosition = null;
    this.emit();
  }

  captureFrame(): string {
    this.updateVisuals();
    this.scene.render();
    return this.canvas.toDataURL('image/png');
  }

  setVirtual(action: GameAction3D, down: boolean): void {
    this.input.setVirtual(action, down);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.engine.stopRenderLoop(this.renderFrame);
    this.input.dispose();
    this.resizeObserver.disconnect();
    this.audio.dispose();
    this.instrumentation.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }
}
