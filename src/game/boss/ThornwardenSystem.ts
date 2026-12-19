export type ThornwardenPhase = 1 | 2 | 3;
export type ThornwardenAttackId = 'root-swipe' | 'thorn-volley' | 'guardian-break';

export interface ThornwardenAttack {
  id: ThornwardenAttackId;
  name: string;
  telegraphMs: number;
  cooldownMs: number;
  range: number;
  damage: number;
}

export const THORNWARDEN_ATTACKS: Record<ThornwardenAttackId, ThornwardenAttack> = {
  'root-swipe': { id: 'root-swipe', name: 'Root swipe', telegraphMs: 720, cooldownMs: 980, range: 112, damage: 16 },
  'thorn-volley': { id: 'thorn-volley', name: 'Thorn volley', telegraphMs: 920, cooldownMs: 1180, range: 310, damage: 14 },
  'guardian-break': { id: 'guardian-break', name: 'Guardian break', telegraphMs: 680, cooldownMs: 1050, range: 148, damage: 20 },
};

export function thornwardenPhase(health: number, maxHealth: number): ThornwardenPhase {
  const ratio = maxHealth > 0 ? health / maxHealth : 0;
  return ratio > 2 / 3 ? 1 : ratio > 1 / 3 ? 2 : 3;
}

/** Deterministic patterns make each phase learnable rather than randomly unfair. */
export function thornwardenAttack(phase: ThornwardenPhase, attackIndex: number): ThornwardenAttack {
  if (phase === 1) return THORNWARDEN_ATTACKS['root-swipe'];
  if (phase === 2) return attackIndex % 2 === 0 ? THORNWARDEN_ATTACKS['thorn-volley'] : THORNWARDEN_ATTACKS['root-swipe'];
  const pattern = ['guardian-break', 'thorn-volley', 'root-swipe'] as const;
  const id = pattern[attackIndex % pattern.length] ?? 'root-swipe';
  return THORNWARDEN_ATTACKS[id];
}

export function thornwardenDamageTaken(incoming: number, recovering: boolean): number {
  return Math.max(1, Math.round(incoming * (recovering ? 1.5 : 1)));
}
