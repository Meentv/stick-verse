import { describe, expect, it } from 'vitest';
import { completeQuest, progressObjective, questReadyToComplete, startQuest } from '../../src/game/quests/QuestSystem';
import { createDefaultAppearance, createNewGame } from '../../src/game/state/GameState';

describe('QuestSystem', () => {
  it('tracks objectives, turn-in readiness and one-time rewards', () => {
    const state = createNewGame(createDefaultAppearance());
    expect(startQuest(state, 'lost-field-notes')).toBe(true);
    expect(startQuest(state, 'lost-field-notes')).toBe(false);
    progressObjective(state, 'lost-field-notes', 'notes', 2);
    expect(questReadyToComplete(state, 'lost-field-notes')).toBe(false);
    expect(completeQuest(state, 'lost-field-notes')).toBe(false);
    progressObjective(state, 'lost-field-notes', 'notes', 5);
    expect(state.quests['lost-field-notes']?.objectives.notes).toBe(3);
    expect(questReadyToComplete(state, 'lost-field-notes')).toBe(true);
    expect(completeQuest(state, 'lost-field-notes')).toBe(true);
    const experience = state.player.experience;
    const currency = state.player.currency;
    expect(completeQuest(state, 'lost-field-notes')).toBe(false);
    expect(state.player.experience).toBe(experience);
    expect(state.player.currency).toBe(currency);
    expect(state.player.inventory['archive-lens']).toBe(1);
  });

  it('recognises items gathered before a quest starts', () => {
    const state = createNewGame(createDefaultAppearance());
    state.player.inventory['field-note'] = 1;
    state.player.inventory.silverleaf = 3;
    state.player.inventory['ancient-scrap'] = 2;
    startQuest(state, 'lost-field-notes');
    startQuest(state, 'mira-supplies');
    startQuest(state, 'kael-repair');
    expect(state.quests['lost-field-notes']?.objectives.notes).toBe(1);
    expect(state.quests['mira-supplies']?.objectives.herbs).toBe(3);
    expect(state.quests['kael-repair']?.objectives.scrap).toBe(2);
    expect(questReadyToComplete(state, 'mira-supplies')).toBe(true);
    expect(questReadyToComplete(state, 'kael-repair')).toBe(true);
  });

  it('applies Kael’s advertised permanent health reinforcement once', () => {
    const state = createNewGame(createDefaultAppearance());
    startQuest(state, 'kael-repair');
    progressObjective(state, 'kael-repair', 'scrap', 2);
    const oldMax = state.player.maxHealth;
    expect(completeQuest(state, 'kael-repair')).toBe(true);
    expect(state.player.maxHealth).toBe(oldMax + 10);
    expect(state.player.health).toBe(state.player.maxHealth);
  });
});
