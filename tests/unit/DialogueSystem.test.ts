import { describe, expect, it } from 'vitest';
import { applyDialogueEffects } from '../../src/game/dialogue/DialogueSystem';
import { eiraDialogue } from '../../src/game/data/dialogue/eira';
import { kaelDialogue } from '../../src/game/data/dialogue/kael';
import { createDefaultAppearance, createNewGame } from '../../src/game/state/GameState';

describe('DialogueSystem', () => {
  it('applies Eira’s acceptance effects to real quest and relationship state', () => {
    const state = createNewGame(createDefaultAppearance());
    expect(eiraDialogue.start(state)).toBe('first');
    const accept = eiraDialogue.nodes.offer?.choices?.find((choice) => choice.id === 'accept');
    const messages = applyDialogueEffects(state, accept?.effects);
    expect(state.world.flags['awakening-started']).toBe(true);
    expect(state.quests.awakening?.status).toBe('active');
    expect(state.quests['lost-field-notes']?.status).toBe('active');
    expect(state.quests.awakening?.objectives.speak).toBe(1);
    expect(state.npcs.eira?.trust).toBe(2);
    expect(messages.join(' ')).toContain('Quest started');

    applyDialogueEffects(state, accept?.effects);
    expect(state.npcs.eira?.trust).toBe(2);
    expect(state.player.experience).toBe(0);
  });

  it('makes recovery real, repeatable and time-costing', () => {
    const state = createNewGame(createDefaultAppearance());
    state.player.health = 12;
    state.player.veyra = 0;
    const start = state.world.timeMinutes;
    const effects = [{ type: 'rest' as const }, { type: 'rest' as const }];
    applyDialogueEffects(state, effects);
    expect(state.player.health).toBe(state.player.maxHealth);
    expect(state.player.veyra).toBe(state.player.maxVeyra);
    expect(state.world.timeMinutes).toBe(start + 60);
  });

  it('turns in Kael’s pre-collected gears without duplicating the reinforcement', () => {
    const state = createNewGame(createDefaultAppearance());
    state.player.inventory['ancient-scrap'] = 2;
    const accept = kaelDialogue.nodes.offer?.choices?.find((choice) => choice.id === 'accept-kael');
    applyDialogueEffects(state, accept?.effects);
    expect(state.quests['kael-repair']?.objectives.scrap).toBe(2);
    expect(kaelDialogue.start(state)).toBe('turn-in');
    const turnIn = kaelDialogue.nodes['turn-in']?.choices?.find((choice) => choice.id === 'give-gears');
    applyDialogueEffects(state, turnIn?.effects);
    const maxHealth = state.player.maxHealth;
    const experience = state.player.experience;
    applyDialogueEffects(state, turnIn?.effects);
    expect(state.quests['kael-repair']?.status).toBe('completed');
    expect(state.player.maxHealth).toBe(maxHealth);
    expect(state.player.experience).toBe(experience);
    expect(state.player.inventory['kael-reinforcement']).toBe(1);
  });

  it('clamps relationships and remembers selected interactions once', () => {
    const state = createNewGame(createDefaultAppearance());
    const effects = [{ type: 'relationship' as const, npcId: 'eira', delta: { trust: 200 }, memory: 'test-memory', onceId: 'once' }];
    applyDialogueEffects(state, effects);
    applyDialogueEffects(state, effects);
    expect(state.npcs.eira?.trust).toBe(100);
    expect(state.npcs.eira?.memories).toEqual(['test-memory']);
  });
});
