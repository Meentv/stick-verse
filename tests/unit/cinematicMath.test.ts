import { describe, expect, it } from 'vitest';
import {
  CINEMATIC_DURATION,
  CINEMATIC_FPS,
  CINEMATIC_SEED,
  lerp,
  mulberry32,
  sampleCinematic,
  smoothstep,
} from '../../src/game3d/cinematic/cinematicMath';

describe('deterministic cinematic math', () => {
  it('is a pure function of clamped time', () => {
    const first = sampleCinematic(2.4);
    const second = sampleCinematic(2.4);
    expect(first).toEqual(second);
    expect(first).not.toBe(second);
    expect(sampleCinematic(-10).time).toBe(0);
    expect(sampleCinematic(100).time).toBe(CINEMATIC_DURATION);
    expect(sampleCinematic(2.4)).not.toEqual(sampleCinematic(2.5));
  });

  it('repeats seeded random sequences and keeps values in range', () => {
    const a = mulberry32(CINEMATIC_SEED);
    const b = mulberry32(CINEMATIC_SEED);
    const c = mulberry32(CINEMATIC_SEED + 1);
    const valuesA = Array.from({ length: 100 }, () => a());
    const valuesB = Array.from({ length: 100 }, () => b());
    expect(valuesA).toEqual(valuesB);
    expect(valuesA.every((value) => value >= 0 && value < 1)).toBe(true);
    expect(valuesA).not.toEqual(Array.from({ length: 100 }, () => c()));
  });

  it('has finite, monotonic travel and gate motion at every 30 fps frame', () => {
    let previousZ = Number.POSITIVE_INFINITY;
    let previousGate = -1;
    let previousWalk = -1;
    for (let frame = 0; frame <= CINEMATIC_DURATION * CINEMATIC_FPS; frame += 1) {
      const sample = sampleCinematic(frame / CINEMATIC_FPS);
      const numbers = [
        sample.cameraPosition.x, sample.cameraPosition.y, sample.cameraPosition.z,
        sample.cameraTarget.x, sample.cameraTarget.y, sample.cameraTarget.z,
        sample.playerPosition.x, sample.playerPosition.y, sample.playerPosition.z,
        sample.playerRotationY, sample.walkPhase, sample.moveAmount,
        sample.waystoneEnergy, sample.gateOpenAmount, sample.scarfPhase, sample.titleOpacity,
      ];
      expect(numbers.every(Number.isFinite), `frame ${frame}`).toBe(true);
      expect(sample.playerPosition.z).toBeLessThanOrEqual(previousZ);
      expect(sample.gateOpenAmount).toBeGreaterThanOrEqual(previousGate);
      expect(sample.walkPhase).toBeGreaterThanOrEqual(previousWalk);
      expect(sample.playerPosition.y).toBe(0);
      previousZ = sample.playerPosition.z;
      previousGate = sample.gateOpenAmount;
      previousWalk = sample.walkPhase;
    }
  });

  it('plants the endpoints and opens the gate/title only in the intended shot ranges', () => {
    const start = sampleCinematic(0);
    const end = sampleCinematic(8);
    expect(start.playerPosition.z).toBe(5);
    expect(end.playerPosition.z).toBe(-5.25);
    expect(start.moveAmount).toBe(0);
    expect(end.moveAmount).toBe(0);
    expect(sampleCinematic(3).moveAmount).toBe(1);
    expect(start.gateOpenAmount).toBe(0);
    expect(end.gateOpenAmount).toBe(1);
    expect(start.titleOpacity).toBe(0);
    expect(end.titleOpacity).toBe(1);
    expect(sampleCinematic(2.4).waystoneEnergy).toBe(1);
  });

  it('clamps interpolation helpers', () => {
    expect(lerp(2, 4, 0.25)).toBe(2.5);
    expect(smoothstep(0, 1, -1)).toBe(0);
    expect(smoothstep(0, 1, 2)).toBe(1);
    expect(smoothstep(0, 1, 0.5)).toBe(0.5);
  });
});
