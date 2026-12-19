import type { EnemyReward } from '../combat/CombatSystem';

export interface BossDefinition {
  id: 'thornwarden';
  name: string;
  mapId: string;
  x: number;
  y: number;
  health: number;
  speed: number;
  aggroRange: number;
  reward: EnemyReward;
}

export const BOSS_CATALOG: Record<string, BossDefinition> = {
  thornwarden: {
    id: 'thornwarden', name: 'Thornwarden', mapId: 'thornwarden-arena', x: 980, y: 408,
    health: 168, speed: 62, aggroRange: 620,
    reward: { experience: 120, currency: 40, items: { 'heartroot-seed': 1 } },
  },
};
