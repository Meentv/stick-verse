import { describe, expect, it } from 'vitest';
import { thornwardenAttack, thornwardenDamageTaken, thornwardenPhase } from '../../src/game/boss/ThornwardenSystem';

describe('Thornwarden phase and telegraph rules', () => {
  it('uses health thresholds for three distinct phases', () => {
    expect(thornwardenPhase(168, 168)).toBe(1);
    expect(thornwardenPhase(113, 168)).toBe(1);
    expect(thornwardenPhase(112, 168)).toBe(2);
    expect(thornwardenPhase(57, 168)).toBe(2);
    expect(thornwardenPhase(56, 168)).toBe(3);
    expect(thornwardenPhase(0, 168)).toBe(3);
  });

  it('uses deterministic learnable patterns rather than random attack selection', () => {
    expect(thornwardenAttack(1, 0).id).toBe('root-swipe');
    expect(thornwardenAttack(1, 8).id).toBe('root-swipe');
    expect(thornwardenAttack(2, 0).id).toBe('thorn-volley');
    expect(thornwardenAttack(2, 1).id).toBe('root-swipe');
    expect(thornwardenAttack(3, 0).id).toBe('guardian-break');
    expect(thornwardenAttack(3, 1).id).toBe('thorn-volley');
    expect(thornwardenAttack(3, 2).id).toBe('root-swipe');
    expect(thornwardenAttack(3, 3).id).toBe('guardian-break');
  });

  it('rewards recovery openings without changing normal incoming damage', () => {
    expect(thornwardenDamageTaken(14, false)).toBe(14);
    expect(thornwardenDamageTaken(14, true)).toBe(21);
    expect(thornwardenDamageTaken(0, true)).toBe(1);
  });
});
