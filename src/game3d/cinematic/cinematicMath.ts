export const CINEMATIC_DURATION = 8;
export const CINEMATIC_FPS = 30;
export const CINEMATIC_SEED = 0x571c1;

export interface CinematicVector {
  x: number;
  y: number;
  z: number;
}

export interface CinematicSample {
  time: number;
  cameraPosition: CinematicVector;
  cameraTarget: CinematicVector;
  playerPosition: CinematicVector;
  playerRotationY: number;
  walkPhase: number;
  moveAmount: number;
  waystoneEnergy: number;
  gateOpenAmount: number;
  scarfPhase: number;
  titleOpacity: number;
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function lerp(a: number, b: number, amount: number): number {
  return a + (b - a) * amount;
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const x = clamp01((value - edge0) / (edge1 - edge0));
  return x * x * (3 - 2 * x);
}

export function mulberry32(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function pulseAt(time: number, center: number, width: number): number {
  const distance = Math.abs(time - center) / width;
  return distance >= 1 ? 0 : (1 - distance) * (1 - distance);
}

/** Pure function of time. No wall clock, physics history, or unseeded random input. */
export function sampleCinematic(time: number): CinematicSample {
  const t = Math.max(0, Math.min(CINEMATIC_DURATION, time));
  const travel = smoothstep(0.25, 6.25, t);
  const playerZ = lerp(5, -5.25, travel);
  const moving = t > 0.25 && t < 6.25 ? 1 : 0;
  const energy = Math.max(pulseAt(t, 2.4, 0.55), pulseAt(t, 5.6, 0.7), smoothstep(5.6, 6.4, t) * 0.72);
  return {
    time: t,
    cameraPosition: {
      x: Math.sin(t * 0.42) * 0.42,
      y: lerp(2.7, 2.25, smoothstep(4.8, 7.2, t)),
      z: playerZ + lerp(7.8, 6.2, smoothstep(3.8, 7.4, t)),
    },
    cameraTarget: { x: 0, y: lerp(1.25, 1.55, energy), z: playerZ - 4.2 },
    playerPosition: { x: 0, y: 0, z: playerZ },
    playerRotationY: 0,
    walkPhase: travel * Math.PI * 10,
    moveAmount: moving,
    waystoneEnergy: Math.min(1, energy),
    gateOpenAmount: smoothstep(5.65, 7.1, t),
    scarfPhase: t * 2.1,
    titleOpacity: smoothstep(6.45, 6.9, t),
  };
}
