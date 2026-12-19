import { describe, expect, it } from 'vitest';
import { createDefaultAppearance, createNewGame } from '../../src/game/state/GameState';
import { awakenSignature, hasVeyraPulse, regenerateVeyra, spendVeyraPulse, VEYRA_PULSE_COST } from '../../src/game/veyra/VeyraSystem';

describe('Verdant Pulse progression and resource rules', () => {
  it('awakens once through the story system and never duplicates the ability', () => {
    const state = createNewGame(createDefaultAppearance());
    expect(hasVeyraPulse(state)).toBe(false);
    expect(spendVeyraPulse(state, 0)).toBe(false);
    expect(awakenSignature(state, 'verdant-pulse')).toBe(true);
    expect(state.player.signature).toBe('verdant-pulse');
    expect(state.player.awakening).toBe('resonance');
    expect(state.player.abilities).toEqual(['veyra-pulse']);
    expect(state.player.maxVeyra).toBe(60);
    expect(state.player.veyra).toBe(60);
    expect(awakenSignature(state, 'verdant-pulse')).toBe(false);
    expect(state.player.abilities).toEqual(['veyra-pulse']);
    expect(state.player.maxVeyra).toBe(60);
  });

  it('charges exactly one cost and enforces cooldown and insufficient Veyra', () => {
    const state = createNewGame(createDefaultAppearance());
    awakenSignature(state, 'verdant-pulse');
    expect(spendVeyraPulse(state, 0)).toBe(true);
    expect(state.player.veyra).toBe(60 - VEYRA_PULSE_COST);
    expect(spendVeyraPulse(state, 500)).toBe(false);
    expect(state.player.veyra).toBe(60 - VEYRA_PULSE_COST);
    state.player.veyra = VEYRA_PULSE_COST - 1;
    expect(spendVeyraPulse(state, 0)).toBe(false);
    expect(state.player.veyra).toBe(VEYRA_PULSE_COST - 1);
  });

  it('delays regeneration and restores Veyra only from active-frame delta', () => {
    const state = createNewGame(createDefaultAppearance());
    awakenSignature(state, 'verdant-pulse');
    spendVeyraPulse(state, 0);
    const expected = state.player.veyra;
    expect(regenerateVeyra(state, 500, 0)).toBe(500);
    expect(regenerateVeyra(state, 500, 500)).toBe(1000);
    expect(state.player.veyra).toBe(expected);
    regenerateVeyra(state, 200, 1000);
    expect(state.player.veyra).toBe(expected + 1);
    state.player.veyra = state.player.maxVeyra;
    regenerateVeyra(state, 1000, 5000);
    expect(state.player.veyra).toBe(state.player.maxVeyra);
  });
});
