import { QUEST_CATALOG } from '../data/quests';
import { addJournalOnce, completeQuest, grantExperience, progressObjective, startQuest } from '../quests/QuestSystem';
import type { GameState, RelationshipState } from '../state/GameState';
import type { DialogueEffect } from './DialogueTypes';

const clamp = (value: number): number => Math.max(0, Math.min(100, value));

export function defaultRelationship(): RelationshipState {
  return { trust: 0, respect: 0, friendship: 0, rivalry: 0, uncertainty: 50, memories: [] };
}

/** Applies writing-side effects to the authoritative draft and returns player-facing notifications. */
export function applyDialogueEffects(state: GameState, effects: DialogueEffect[] = []): string[] {
  const messages: string[] = [];
  for (const effect of effects) {
    const onceFlag = effect.onceId ? `dialogue-effect:${effect.onceId}` : null;
    if (onceFlag && state.world.flags[onceFlag] === true) continue;
    switch (effect.type) {
      case 'flag':
        state.world.flags[effect.flag] = effect.value;
        break;
      case 'relationship': {
        const relationship = state.npcs[effect.npcId] ?? defaultRelationship();
        for (const key of ['trust', 'respect', 'friendship', 'rivalry', 'uncertainty'] as const) {
          const delta = effect.delta[key];
          if (delta) relationship[key] = clamp(relationship[key] + delta);
        }
        if (effect.memory && !relationship.memories.includes(effect.memory)) relationship.memories.push(effect.memory);
        state.npcs[effect.npcId] = relationship;
        break;
      }
      case 'start-quest':
        if (startQuest(state, effect.questId)) messages.push(`Quest started: ${QUEST_CATALOG[effect.questId]?.title ?? effect.questId}`);
        break;
      case 'objective':
        progressObjective(state, effect.questId, effect.objectiveId, effect.amount);
        break;
      case 'complete-quest':
        if (completeQuest(state, effect.questId)) messages.push(`Quest complete: ${QUEST_CATALOG[effect.questId]?.title ?? effect.questId}`);
        break;
      case 'journal':
        addJournalOnce(state, effect.entryId);
        break;
      case 'experience':
        grantExperience(state, effect.amount);
        break;
      case 'rest':
        state.player.health = state.player.maxHealth;
        state.player.veyra = state.player.maxVeyra;
        state.world.timeMinutes = Math.min(7 * 24 * 60, state.world.timeMinutes + 30);
        messages.push('You recovered health and Veyra. Thirty minutes passed.');
        break;
    }
    if (onceFlag) state.world.flags[onceFlag] = true;
  }
  return messages;
}
