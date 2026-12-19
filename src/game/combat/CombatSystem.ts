import { grantExperience } from '../quests/QuestSystem';
import type { GameState } from '../state/GameState';

export interface EnemyReward {
  experience: number;
  currency: number;
  items?: Record<string, number>;
}

export interface EnemyDefinition {
  id: string;
  name: string;
  mapId: string;
  x: number;
  y: number;
  health: number;
  damage: number;
  speed: number;
  aggroRange: number;
  attackRange: number;
  attackCooldownMs: number;
  telegraphMs: number;
  requiresFlag?: string;
  reward: EnemyReward;
}

export function defeatFlag(mapId: string, enemyId: string): string {
  return `defeated:${mapId}:${enemyId}`;
}

export function playerAttackDamage(state: GameState, heavy = false): number {
  const weapon = state.player.equipment.weapon;
  const base = weapon === 'training-blade' ? 14 : weapon === 'acolyte-staff' ? 11 : 7;
  return Math.max(1, Math.round(base * (heavy ? 1.75 : 1)));
}

/** Returns actual health lost; dodging avoids the hit and blocking reduces it. */
export function damagePlayer(state: GameState, incoming: number, blocking: boolean, dodging: boolean): number {
  if (dodging || incoming <= 0 || state.player.health <= 0) return 0;
  const dealt = blocking ? Math.max(1, Math.ceil(incoming * 0.35)) : Math.max(1, Math.round(incoming));
  const previous = state.player.health;
  state.player.health = Math.max(0, previous - dealt);
  return previous - state.player.health;
}

/** Applies a normal enemy's persistent defeat and reward exactly once. */
export function applyEnemyDefeat(state: GameState, enemy: EnemyDefinition): boolean {
  const flag = defeatFlag(enemy.mapId, enemy.id);
  const rewardId = `enemy-reward:${enemy.mapId}:${enemy.id}`;
  if (state.world.flags[flag] === true || state.world.claimedRewards.includes(rewardId)) return false;
  state.world.flags[flag] = true;
  state.world.claimedRewards.push(rewardId);
  grantExperience(state, enemy.reward.experience);
  state.player.currency += enemy.reward.currency;
  for (const [itemId, count] of Object.entries(enemy.reward.items ?? {})) {
    state.player.inventory[itemId] = (state.player.inventory[itemId] ?? 0) + count;
  }
  return true;
}
