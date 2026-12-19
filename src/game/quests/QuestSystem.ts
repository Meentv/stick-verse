import { QUEST_CATALOG } from '../data/quests';
import type { GameState } from '../state/GameState';

export function addJournalOnce(state: GameState, entryId: string): boolean {
  if (state.journal.includes(entryId)) return false;
  state.journal.push(entryId);
  return true;
}

export function grantExperience(state: GameState, amount: number): number {
  if (amount <= 0) return 0;
  const previousLevel = state.player.level;
  state.player.experience += Math.floor(amount);
  const nextLevel = Math.min(50, 1 + Math.floor(state.player.experience / 100));
  if (nextLevel > previousLevel) {
    const levels = nextLevel - previousLevel;
    state.player.level = nextLevel;
    state.player.maxHealth += levels * 5;
    state.player.health = Math.min(state.player.maxHealth, state.player.health + levels * 5);
    state.player.maxVeyra += levels * 2;
    state.player.veyra = Math.min(state.player.maxVeyra, state.player.veyra + levels * 2);
  }
  return nextLevel - previousLevel;
}

export function startQuest(state: GameState, questId: string): boolean {
  const definition = QUEST_CATALOG[questId];
  if (!definition || state.quests[questId]) return false;
  state.quests[questId] = {
    status: 'active',
    objectives: Object.fromEntries(Object.entries(definition.objectives).map(([key, objective]) => {
      const itemProgress = objective.itemId ? state.player.inventory[objective.itemId] ?? 0 : 0;
      const flagProgress = objective.flag && state.world.flags[objective.flag] === true ? 1 : 0;
      return [key, Math.min(objective.target, Math.max(itemProgress, flagProgress))];
    })),
    startedAt: state.world.timeMinutes,
  };
  return true;
}

export function progressObjective(state: GameState, questId: string, objectiveId: string, amount = 1): boolean {
  const definition = QUEST_CATALOG[questId];
  const progress = state.quests[questId];
  const objective = definition?.objectives[objectiveId];
  if (!definition || !progress || progress.status !== 'active' || !objective) return false;
  const previous = progress.objectives[objectiveId] ?? 0;
  const next = Math.min(objective.target, previous + amount);
  if (next === previous) return false;
  progress.objectives[objectiveId] = next;
  return true;
}

export function questReadyToComplete(state: GameState, questId: string): boolean {
  const definition = QUEST_CATALOG[questId];
  const progress = state.quests[questId];
  if (!definition || !progress || progress.status !== 'active') return false;
  return Object.entries(definition.objectives).every(([key, objective]) => (progress.objectives[key] ?? 0) >= objective.target);
}

export function completeQuest(state: GameState, questId: string): boolean {
  const definition = QUEST_CATALOG[questId];
  const progress = state.quests[questId];
  if (!definition || !progress || !questReadyToComplete(state, questId)) return false;
  progress.status = 'completed';
  progress.completedAt = state.world.timeMinutes;
  const rewardId = `quest-reward:${questId}`;
  if (!state.world.claimedRewards.includes(rewardId)) {
    state.world.claimedRewards.push(rewardId);
    grantExperience(state, definition.rewards.experience);
    state.player.currency += definition.rewards.currency;
    for (const [itemId, count] of Object.entries(definition.rewards.items)) {
      state.player.inventory[itemId] = (state.player.inventory[itemId] ?? 0) + count;
    }
    if (definition.rewards.maxHealth) {
      state.player.maxHealth += definition.rewards.maxHealth;
      state.player.health += definition.rewards.maxHealth;
    }
    if (definition.rewards.maxVeyra) {
      state.player.maxVeyra += definition.rewards.maxVeyra;
      state.player.veyra += definition.rewards.maxVeyra;
    }
  }
  addJournalOnce(state, `quest-complete:${questId}`);
  return true;
}
