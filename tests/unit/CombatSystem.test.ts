import { describe, expect, it } from 'vitest';
import { applyEnemyDefeat, damagePlayer, defeatFlag, playerAttackDamage } from '../../src/game/combat/CombatSystem';
import { ENEMY_CATALOG } from '../../src/game/data/enemies';
import { createDefaultAppearance, createNewGame } from '../../src/game/state/GameState';

describe('CombatSystem', () => {
  it('uses equipment for basic damage without choosing a Signature', () => {
    const state = createNewGame(createDefaultAppearance());
    expect(playerAttackDamage(state)).toBe(14);
    expect(playerAttackDamage(state, true)).toBe(25);
    state.player.equipment.weapon = null;
    expect(playerAttackDamage(state)).toBe(7);
    expect(state.player.signature).toBeNull();
  });

  it('applies dodge and block rules and never reduces health below zero', () => {
    const state = createNewGame(createDefaultAppearance());
    expect(damagePlayer(state, 12, false, true)).toBe(0);
    expect(state.player.health).toBe(100);
    expect(damagePlayer(state, 12, true, false)).toBe(5);
    expect(state.player.health).toBe(95);
    state.player.health = 3;
    expect(damagePlayer(state, 12, false, false)).toBe(3);
    expect(state.player.health).toBe(0);
  });

  it('grants an enemy reward and defeat flag exactly once', () => {
    const state = createNewGame(createDefaultAppearance());
    const enemy = ENEMY_CATALOG['moss-skitter']!;
    expect(applyEnemyDefeat(state, enemy)).toBe(true);
    const experience = state.player.experience;
    const currency = state.player.currency;
    expect(applyEnemyDefeat(state, enemy)).toBe(false);
    expect(state.player.experience).toBe(experience);
    expect(state.player.currency).toBe(currency);
    expect(state.player.inventory['skitter-fang']).toBe(1);
    expect(state.world.flags[defeatFlag(enemy.mapId, enemy.id)]).toBe(true);
  });
});
