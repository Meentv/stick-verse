import { useEffect, useRef, useState } from 'react';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { Engine } from '@babylonjs/core/Engines/engine';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { Color3, Color4, Vector3 } from '@babylonjs/core/Maths/math';
import { Scene } from '@babylonjs/core/scene';
import type { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import type { Appearance } from '../game3d/state/Appearance';
import { box3D, createPalette3D, setHumanoidPose3D, type HumanoidRig3D, type Palette3D } from '../game3d/world/modelFactory';
import { createPlayerHumanoid3D, disposePlayerHumanoid3D } from '../game3d/world/playerAppearance3D';
export type CharacterPose = 'idle' | 'ready';
export type CharacterView = 'front' | 'side' | 'back';

interface CharacterPreview3DProps {
  appearance: Appearance;
  view: CharacterView;
  pose: CharacterPose;
  zoom: number;
}

interface PreviewWorld {
  engine: Engine;
  scene: Scene;
  camera: ArcRotateCamera;
  palette: Palette3D;
  rig: HumanoidRig3D | null;
}

export function CharacterPreview3D({ appearance, view, pose, zoom }: CharacterPreview3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<PreviewWorld | null>(null);
  const viewRef = useRef(view);
  const poseRef = useRef(pose);
  const zoomRef = useRef(zoom);
  const [error, setError] = useState('');
  viewRef.current = view;
  poseRef.current = pose;
  zoomRef.current = zoom;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let engine: Engine | null = null;
    try {
      engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: false, alpha: false, powerPreference: 'high-performance' }, true);
      const scene = new Scene(engine);
      scene.clearColor = new Color4(0.035, 0.075, 0.065, 1);
      const camera = new ArcRotateCamera('creator-preview-camera', -Math.PI / 2, 1.35, 3.4, new Vector3(0, 0.9, 0), scene);
      camera.lowerRadiusLimit = 2.1;
      camera.upperRadiusLimit = 5.5;
      camera.wheelDeltaPercentage = 0.02;
      camera.panningSensibility = 0;
      camera.minZ = 0.05;
      camera.attachControl(canvas, true);
      const hemisphere = new HemisphericLight('creator-preview-sky', new Vector3(0.1, 1, 0.2), scene);
      hemisphere.intensity = 0.7;
      hemisphere.diffuse = Color3.FromHexString('#c5ddca');
      hemisphere.groundColor = Color3.FromHexString('#263b38');
      const key = new DirectionalLight('creator-preview-key', new Vector3(-0.45, -1, 0.35), scene);
      key.intensity = 1.1;
      key.diffuse = Color3.FromHexString('#f3d6a0');
      key.specular = Color3.FromHexString('#8c7a5c');
      const palette = createPalette3D(scene);
      box3D(scene, 'creator-preview-ground', new Vector3(4, 0.1, 4), new Vector3(0, -0.055, 0), palette.forest);
      worldRef.current = { engine, scene, camera, palette, rig: null };
      engine.setHardwareScalingLevel(/swiftshader|llvmpipe|software/i.test(engine.getGlInfo().renderer) ? 1.5 : 1);
      setError('');
    } catch (initializationError) {
      engine?.dispose();
      setError(initializationError instanceof Error ? initializationError.message : 'The 3D preview could not start.');
      return;
    }

    const world = worldRef.current;
    if (!world) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let elapsed = 0;
    let previous = performance.now();
    world.engine.runRenderLoop(() => {
      const now = performance.now();
      const delta = Math.min(0.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      if (!reducedMotion) elapsed += delta;
      const currentView = viewRef.current;
      const targetAlpha = currentView === 'front' ? -Math.PI / 2 : currentView === 'side' ? 0 : Math.PI / 2;
      const difference = Math.atan2(Math.sin(targetAlpha - world.camera.alpha), Math.cos(targetAlpha - world.camera.alpha));
      world.camera.alpha += difference * 0.18;
      const targetRadius = 3.4 / zoomRef.current;
      world.camera.radius += (targetRadius - world.camera.radius) * 0.18;
      if (world.rig) {
        world.rig.root.rotation.y = poseRef.current === 'ready' ? -0.18 : 0;
        setHumanoidPose3D(world.rig, {
          time: elapsed,
          walkPhase: 0,
          moveAmount: 0,
          attackAmount: poseRef.current === 'ready' ? 0.32 : 0,
          scarfPhase: elapsed * 2.1,
        });
      }
      world.scene.render();
    });
    const observer = new ResizeObserver(() => world.engine.resize());
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      world.engine.stopRenderLoop();
      world.scene.dispose();
      world.engine.dispose();
      worldRef.current = null;
    };
  }, []);

  useEffect(() => {
    const world = worldRef.current;
    const canvas = canvasRef.current;
    if (!world || !canvas) return;
    if (world.rig) disposePlayerHumanoid3D(world.rig);
    const rig = createPlayerHumanoid3D(world.scene, world.palette, appearance);
    world.rig = rig;
    canvas.dataset.previewWeapon = rig.weapon?.name ?? '';
    canvas.dataset.previewHeight = String(rig.root.scaling.y);
    canvas.dataset.previewMeshes = String(rig.root.getChildMeshes().length);
    canvas.dataset.previewCosmetics = String(rig.cosmetic.meshes.length);
    canvas.dataset.previewSkin = (rig.head.material as StandardMaterial | null)?.diffuseColor.toHexString().toLowerCase() ?? '';
    canvas.dataset.previewOutfit = (rig.torso.material as StandardMaterial | null)?.diffuseColor.toHexString().toLowerCase() ?? '';
    canvas.dataset.previewHeadbandRotationX = String(rig.root.getChildMeshes().find((mesh) => mesh.name === 'player-headband')?.rotation.x ?? '');
    canvas.dataset.previewRippleRotationX = String(rig.root.getChildMeshes().find((mesh) => mesh.name === 'player-cosmetic-ripple-0')?.rotation.x ?? '');
  }, [appearance]);

  return (
    <div className="character-preview-3d">
      <canvas ref={canvasRef} data-testid="character-preview-3d" aria-label="Live procedural 3D character preview" />
      {error && <p role="alert">3D preview unavailable: {error} You can still enter the game and retry there.</p>}
    </div>
  );
}
