import { describe, expect, it } from 'vitest';
import {
  SAVE_SCHEMA_VERSION,
  SaveDataError,
  createDefaultAppearance,
  createNewGame,
  validateGameState,
  validateSaveEnvelope,
} from '../../src/game/state/GameState';

describe('GameState validation', () => {
  it('accepts a new valid state and clones appearance data', () => {
    const appearance = createDefaultAppearance();
    const state = createNewGame(appearance);
    appearance.name = 'Changed outside';
    expect(validateGameState(state)).toEqual([]);
    expect(state.player.appearance.name).toBe('Prototype Traveller');
  });

  it('rejects invalid identity, stats, colours and inventory together', () => {
    const state = createNewGame(createDefaultAppearance()) as unknown as Record<string, any>;
    state.player.appearance.name = '';
    state.player.appearance.skinColor = 'red';
    state.player.health = 500;
    state.player.inventory['bad-item'] = -2;
    const errors = validateGameState(state);
    expect(errors.join(' ')).toContain('Character name');
    expect(errors.join(' ')).toContain('skinColor');
    expect(errors.join(' ')).toContain('Health exceeds');
    expect(errors.join(' ')).toContain('bad-item');
  });

  it('migrates version-1 appearances without losing established choices', () => {
    const current = createNewGame(createDefaultAppearance());
    const legacyAppearance = { ...createDefaultAppearance() } as Record<string, unknown>;
    for (const key of ['trouserColor', 'bootColor', 'gloveColor', 'headShape', 'facialStructure', 'eyeShape', 'eyebrows', 'mouth', 'hairAccessory', 'outfitStyle', 'cosmeticEffect', 'startingWeapon']) {
      delete legacyAppearance[key];
    }
    legacyAppearance.name = 'Legacy Hero';
    legacyAppearance.hairStyle = 'wave';
    const legacy = {
      schemaVersion: 1,
      gameVersion: '0.1.0',
      savedAt: new Date().toISOString(),
      state: { ...current, player: { ...current.player, appearance: legacyAppearance } },
    };
    const migrated = validateSaveEnvelope(legacy);
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(migrated.state.player.appearance.name).toBe('Legacy Hero');
    expect(migrated.state.player.appearance.hairStyle).toBe('wave');
    expect(migrated.state.player.appearance.headShape).toBe('round');
    expect(migrated.state.player.appearance.startingWeapon).toBe('training-blade');
  });

  it('validates Signature progression and still accepts schema-2 saves from game 0.2.0', () => {
    const state = createNewGame(createDefaultAppearance());
    state.player.signature = 'verdant-pulse';
    state.player.awakening = 'resonance';
    state.player.abilities.push('veyra-pulse');
    state.player.maxVeyra = 60;
    state.player.veyra = 60;
    expect(validateGameState(state)).toEqual([]);
    const previousGameSave = { schemaVersion: SAVE_SCHEMA_VERSION, gameVersion: '0.2.0', savedAt: new Date().toISOString(), state };
    expect(validateSaveEnvelope(previousGameSave).state.player.signature).toBe('verdant-pulse');
    const invalid = state as unknown as Record<string, any>;
    invalid.player.signature = 'not-a-signature';
    invalid.player.awakening = 'ascended';
    const errors = validateGameState(invalid).join(' ');
    expect(errors).toContain('Signature is invalid');
    expect(errors).toContain('Awakening stage is invalid');
  });

  it('rejects unsupported schema versions instead of applying them', () => {
    const state = createNewGame(createDefaultAppearance());
    const envelope = { schemaVersion: SAVE_SCHEMA_VERSION + 1, gameVersion: '99', savedAt: new Date().toISOString(), state };
    expect(() => validateSaveEnvelope(envelope)).toThrowError(SaveDataError);
    try {
      validateSaveEnvelope(envelope);
    } catch (error) {
      expect((error as SaveDataError).code).toBe('unsupported-version');
    }
  });
});
