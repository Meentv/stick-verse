import { describe, expect, it } from 'vitest';
import { MAP_CATALOG } from '../../src/game/data/maps';
import { NPC_CATALOG, npcPositionAtTime } from '../../src/game/data/npcs';
import { DIALOGUE_CATALOG } from '../../src/game/data/dialogue';
import { JOURNAL_CATALOG, QUEST_CATALOG } from '../../src/game/data/quests';
import { ENEMY_CATALOG } from '../../src/game/data/enemies';
import { BOSS_CATALOG } from '../../src/game/data/bosses';
import { ITEM_CATALOG } from '../../src/game/data/items';
import { createDefaultAppearance, createNewGame } from '../../src/game/state/GameState';

describe('content graph validation', () => {
  it('references only real maps, spawns, NPCs, dialogues and quest objectives', () => {
    for (const map of Object.values(MAP_CATALOG)) {
      if (map.bossId) {
        expect(BOSS_CATALOG[map.bossId], map.bossId).toBeDefined();
        expect(BOSS_CATALOG[map.bossId]?.mapId).toBe(map.id);
      }
      for (const enemyId of map.enemyIds) {
        const enemy = ENEMY_CATALOG[enemyId];
        expect(enemy, enemyId).toBeDefined();
        expect(enemy?.mapId).toBe(map.id);
        if (enemy?.requiresFlag) expect(map.mechanisms.some((mechanism) => mechanism.flag === enemy.requiresFlag && mechanism.enemyId === enemyId)).toBe(true);
      }
      for (const exit of map.exits) {
        expect(MAP_CATALOG[exit.targetMap], exit.id).toBeDefined();
        expect(MAP_CATALOG[exit.targetMap]?.spawns[exit.targetSpawn], exit.id).toBeDefined();
      }
      for (const npcId of map.npcIds) {
        expect(NPC_CATALOG[npcId]).toBeDefined();
        expect(DIALOGUE_CATALOG[NPC_CATALOG[npcId]?.dialogueId ?? '']).toBeDefined();
      }
      for (const collectible of map.collectibles) {
        if (collectible.objectiveId) {
          const quest = Object.values(QUEST_CATALOG).find((entry) => entry.objectives[collectible.objectiveId ?? '']);
          expect(quest, collectible.id).toBeDefined();
          expect(quest?.objectives[collectible.objectiveId]?.itemId, collectible.id).toBe(collectible.itemId);
        }
      }
      for (const mechanism of map.mechanisms) {
        if (mechanism.objective) expect(QUEST_CATALOG[mechanism.objective.questId]?.objectives[mechanism.objective.objectiveId]).toBeDefined();
        if (mechanism.dialogueId) expect(DIALOGUE_CATALOG[mechanism.dialogueId], mechanism.dialogueId).toBeDefined();
        if (mechanism.journalEntry) expect(JOURNAL_CATALOG[mechanism.journalEntry], mechanism.journalEntry).toBeDefined();
        if (mechanism.bossId) expect(BOSS_CATALOG[mechanism.bossId], mechanism.bossId).toBeDefined();
      }
      for (const seal of map.resonanceSeals ?? []) {
        expect(seal.requiredAbility).toBe('veyra-pulse');
        if (seal.journalEntry) expect(JOURNAL_CATALOG[seal.journalEntry], seal.journalEntry).toBeDefined();
      }
      const sequenceGroups = new Map<string, number[]>();
      for (const seal of map.resonanceSeals ?? []) {
        if (!seal.sequenceGroup || seal.sequenceIndex === undefined) continue;
        const indices = sequenceGroups.get(seal.sequenceGroup) ?? [];
        indices.push(seal.sequenceIndex);
        sequenceGroups.set(seal.sequenceGroup, indices);
      }
      for (const indices of sequenceGroups.values()) expect(new Set(indices).size).toBe(indices.length);
    }
  });

  it('validates combat stats and metadata for every inventory and reward item', () => {
    const state = createNewGame(createDefaultAppearance());
    const itemIds = new Set<string>([
      ...Object.keys(state.player.inventory),
      ...Object.values(state.player.equipment).filter((id): id is string => Boolean(id)),
    ]);
    const rewardGroups: Record<string, number>[] = [];
    for (const map of Object.values(MAP_CATALOG)) {
      map.collectibles.forEach((collectible) => itemIds.add(collectible.itemId));
      for (const seal of map.resonanceSeals ?? []) {
        if (seal.rewardItem) {
          itemIds.add(seal.rewardItem);
          expect(seal.journalEntry, `${seal.id} reward should also preserve its lore`).toBeDefined();
        }
      }
    }
    for (const enemy of Object.values(ENEMY_CATALOG)) {
      expect(enemy.health).toBeGreaterThan(0);
      expect(enemy.damage).toBeGreaterThan(0);
      expect(enemy.telegraphMs).toBeGreaterThan(0);
      expect(enemy.attackCooldownMs).toBeGreaterThanOrEqual(enemy.telegraphMs);
      rewardGroups.push(enemy.reward.items ?? {});
    }
    for (const boss of Object.values(BOSS_CATALOG)) {
      expect(boss.health).toBeGreaterThan(0);
      rewardGroups.push(boss.reward.items ?? {});
    }
    for (const quest of Object.values(QUEST_CATALOG)) {
      Object.values(quest.objectives).forEach((objective) => { if (objective.itemId) itemIds.add(objective.itemId); });
      rewardGroups.push(quest.rewards.items ?? {});
      expect(JOURNAL_CATALOG[`quest-complete:${quest.id}`], `quest-complete:${quest.id}`).toBeDefined();
    }
    rewardGroups.forEach((items) => {
      for (const [id, count] of Object.entries(items)) {
        itemIds.add(id);
        expect(Number.isInteger(count) && count > 0, id).toBe(true);
      }
    });
    itemIds.forEach((id) => expect(ITEM_CATALOG[id as keyof typeof ITEM_CATALOG], id).toBeDefined());
  });

  it('has valid dialogue start nodes and static next links', () => {
    const state = createNewGame(createDefaultAppearance());
    for (const dialogue of Object.values(DIALOGUE_CATALOG)) {
      expect(dialogue.nodes[dialogue.start(state)], dialogue.id).toBeDefined();
      for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
        if (node.next) expect(dialogue.nodes[node.next], `${dialogue.id}:${nodeId}`).toBeDefined();
        for (const choice of node.choices ?? []) {
          if (choice.next) expect(dialogue.nodes[choice.next], `${dialogue.id}:${nodeId}:${choice.id}`).toBeDefined();
        }
      }
    }
  });

  it('moves important NPCs at schedule boundaries and wraps midnight', () => {
    const eira = NPC_CATALOG.eira;
    expect(eira).toBeDefined();
    if (!eira) return;
    expect(npcPositionAtTime(eira, 8 * 60, { x: 0, y: 0 }).x).toBe(620);
    expect(npcPositionAtTime(eira, 12 * 60 + 30, { x: 0, y: 0 }).x).toBe(790);
    expect(npcPositionAtTime(eira, 23 * 60, { x: 0, y: 0 }).x).toBe(314);
    expect(npcPositionAtTime(eira, 24 * 60 + 8 * 60, { x: 0, y: 0 }).x).toBe(620);
  });
});
