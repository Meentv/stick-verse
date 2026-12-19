import type { EnemyDefinition } from '../combat/CombatSystem';

/** Original optional encounter content; spawning is gated by the forest signal mechanism. */
export const ENEMY_CATALOG: Record<string, EnemyDefinition> = {
  'moss-skitter': {
    id: 'moss-skitter', name: 'Moss-backed Skitter', mapId: 'whispering-forest', x: 1500, y: 400,
    health: 48, damage: 12, speed: 78, aggroRange: 280, attackRange: 62,
    attackCooldownMs: 1150, telegraphMs: 650, requiresFlag: 'forest-encounter-awake',
    reward: { experience: 25, currency: 5, items: { 'skitter-fang': 1 } },
  },
  'root-skitter': {
    id: 'root-skitter', name: 'Rootbound Skitter', mapId: 'forgotten-roots', x: 1760, y: 400,
    health: 42, damage: 10, speed: 72, aggroRange: 250, attackRange: 64,
    attackCooldownMs: 1200, telegraphMs: 700,
    reward: { experience: 20, currency: 4, items: { 'skitter-fang': 1 } },
  },
};

export function getEnemy(enemyId: string): EnemyDefinition {
  const enemy = ENEMY_CATALOG[enemyId];
  if (!enemy) throw new Error(`Unknown enemy ID: ${enemyId}`);
  return enemy;
}
