import { describe, expect, it } from 'vitest';
import {
  createInitialState3D,
  createSaveEnvelope3D,
  DEFAULT_WORLD_MINUTES_3D,
  migrateSaveEnvelope3D,
  reduceGameEvent3D,
  WEAPON_DAMAGE_3D,
  validateGameState3D,
  validateSaveEnvelope3D,
} from '../../src/game3d/state/GameState3D';

describe('GameState3D quest gates', () => {
  it('does not allow combat, waystone, or gate events to bypass prerequisites', () => {
    const initial = createInitialState3D();
    initial.player.focus = 40;
    const earlyStone = reduceGameEvent3D(initial, { type: 'waystone-awakened' });
    expect(earlyStone.world.waystoneAwakened).toBe(false);
    expect(earlyStone.questStage).toBe('meet-eira');

    const earlyGate = reduceGameEvent3D(initial, { type: 'gate-entered' });
    expect(earlyGate.world.gateEntered).toBe(false);
    expect(earlyGate.questStage).toBe('meet-eira');

    const earlyEnemy = reduceGameEvent3D(initial, { type: 'enemy-defeated' });
    expect(earlyEnemy.world.enemyDefeated).toBe(false);
    expect(earlyEnemy.player.focus).toBe(40);
    expect(earlyEnemy.questStage).toBe('meet-eira');

    const metOnly = reduceGameEvent3D(initial, { type: 'met-eira' });
    const stoneWithoutEnemy = reduceGameEvent3D(metOnly, { type: 'waystone-awakened' });
    expect(stoneWithoutEnemy.world.waystoneAwakened).toBe(false);
    expect(stoneWithoutEnemy.questStage).toBe('defeat-briar');
  });

  it('derives every quest stage from real ordered events', () => {
    let state = createInitialState3D();
    state = reduceGameEvent3D(state, { type: 'met-eira' });
    expect(state.questStage).toBe('defeat-briar');
    state.player.focus = 40;
    state = reduceGameEvent3D(state, { type: 'enemy-defeated' });
    expect(state.questStage).toBe('awaken-stone');
    expect(state.player.focus).toBe(65);
    state = reduceGameEvent3D(state, { type: 'enemy-defeated' });
    expect(state.player.focus).toBe(65);
    state.player.focus = 40;
    state = reduceGameEvent3D(state, { type: 'waystone-awakened' });
    expect(state.questStage).toBe('enter-gate');
    state = reduceGameEvent3D(state, { type: 'gate-entered' });
    expect(state.questStage).toBe('complete');
    expect(state.world).toEqual({ eiraMet: true, enemyDefeated: true, waystoneAwakened: true, gateEntered: true, orrenMet: false, timeMinutes: DEFAULT_WORLD_MINUTES_3D });
    expect(validateGameState3D(state)).toEqual([]);
  });

  it('rejects impossible world flags, mismatched stages, and invalid positions', () => {
    const impossible = createInitialState3D();
    impossible.world.waystoneAwakened = true;
    expect(validateGameState3D(impossible).join(' ')).toContain('Waystone awakening requires');

    const impossibleGate = createInitialState3D();
    impossibleGate.world.gateEntered = true;
    impossibleGate.questStage = 'meet-eira';
    expect(validateGameState3D(impossibleGate).join(' ')).toContain('Gate entry requires');

    const mismatched = createInitialState3D();
    mismatched.questStage = 'complete';
    expect(validateGameState3D(mismatched).join(' ')).toContain('does not match');

    const outside = createInitialState3D();
    outside.player.position.z = -100;
    outside.player.health = Number.NaN;
    const errors = validateGameState3D(outside).join(' ');
    expect(errors).toContain('outside Havenwood');
    expect(errors).toContain('health must be between');
  });

  it('migrates schema-1 names and journey state into the current appearance/world-clock schema', () => {
    const current = createInitialState3D();
    current.player.appearance.name = 'Legacy Traveller';
    current.player.position = { x: 1.5, y: 0.9, z: 4 };
    const legacyPlayer: Record<string, unknown> = { ...current.player, name: 'Legacy Traveller' };
    delete legacyPlayer.appearance;
    const legacyWorld: Record<string, unknown> = { ...current.world };
    delete legacyWorld.timeMinutes;
    const legacy = {
      schemaVersion: 1,
      gameVersion: '0.4.0-3d.1',
      savedAt: '2026-12-18T12:00:00.000Z',
      state: { ...current, player: legacyPlayer, world: legacyWorld },
    };
    const migrated = migrateSaveEnvelope3D(legacy);
    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.state.world.timeMinutes).toBe(DEFAULT_WORLD_MINUTES_3D);
    expect(migrated.state.player.appearance.name).toBe('Legacy Traveller');
    expect(migrated.state.player.appearance.accessory).toBe('scarf');
    expect(migrated.state.player.position).toEqual({ x: 1.5, y: 0.9, z: 4 });
    expect(migrated.state.questStage).toBe('meet-eira');
    expect(validateSaveEnvelope3D(migrated)).toEqual([]);
    expect(legacy.state.player.name).toBe('Legacy Traveller');
    expect(legacy.state.player.appearance).toBeUndefined();
  });

  it('migrates schema-2 journeys and supplies later Orren/journal/world-clock defaults', () => {
    let current = createInitialState3D();
    current.player.appearance.name = 'Schema Two Traveller';
    current.player.position = { x: 2, y: 0.9, z: 7 };
    current.settings.muted = true;
    current = reduceGameEvent3D(current, { type: 'met-eira' });
    const previousState: Record<string, unknown> = { ...current, world: { ...current.world } };
    delete previousState.npcs;
    delete previousState.journal;
    delete (previousState.world as Record<string, unknown>).orrenMet;
    delete (previousState.world as Record<string, unknown>).timeMinutes;
    const migrated = migrateSaveEnvelope3D({
      schemaVersion: 2,
      gameVersion: '0.4.0-3d.2',
      savedAt: '2026-12-18T12:00:00.000Z',
      state: previousState,
    });
    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.state.world.timeMinutes).toBe(DEFAULT_WORLD_MINUTES_3D);
    expect(migrated.state.player.appearance.name).toBe('Schema Two Traveller');
    expect(migrated.state.player.position).toEqual({ x: 2, y: 0.9, z: 7 });
    expect(migrated.state.settings.muted).toBe(true);
    expect(migrated.state.questStage).toBe('defeat-briar');
    expect(migrated.state.world.orrenMet).toBe(false);
    expect(migrated.state.npcs).toEqual({});
    expect(migrated.state.journal).toEqual([]);
  });

  it('migrates raw schema-3 metadata and supplies the world clock without write-back', () => {
    const current = createInitialState3D();
    current.npcs.mira = { trust: 0, respect: 1, friendship: 0, rivalry: 0, uncertainty: 0, memories: ['mira-veyra-cost'] };
    current.journal = ['mira-veyra-cost'];
    const previousState: Record<string, unknown> = { ...current, world: { ...current.world } };
    delete (previousState.world as Record<string, unknown>).timeMinutes;
    const raw = {
      schemaVersion: 3,
      gameVersion: '0.4.0-3d.3',
      savedAt: '2026-12-18T12:00:00.000Z',
      state: previousState,
    };
    const migrated = migrateSaveEnvelope3D(raw);
    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.state.world.timeMinutes).toBe(DEFAULT_WORLD_MINUTES_3D);
    expect(migrated.state.npcs.mira?.respect).toBe(1);
    expect(migrated.state.journal).toEqual(['mira-veyra-cost']);
    expect(raw.schemaVersion).toBe(3);
    expect((previousState.world as Record<string, unknown>).timeMinutes).toBeUndefined();
    expect(validateSaveEnvelope3D(migrated)).toEqual([]);
  });

  it('rejects invalid relationship values, duplicate journal entries, and invalid world time', () => {
    const state = createInitialState3D();
    state.world.timeMinutes = Number.NaN;
    state.npcs.orren = { trust: Number.NaN, respect: 0, friendship: 0, rivalry: 0, uncertainty: 0, memories: ['same', 'same'] };
    state.journal = ['orren-expedition', 'orren-expedition'];
    const errors = validateGameState3D(state).join(' ');
    expect(errors).toContain('orren trust is invalid');
    expect(errors).toContain('orren memories are invalid');
    expect(errors).toContain('Journal entries are invalid');
    expect(errors).toContain('World time is invalid');
  });

  it('validates every creator option and keeps starting-weapon damage explicit', () => {
    const state = createInitialState3D();
    state.player.appearance.skinColor = 'red';
    state.player.appearance.hairStyle = 'invalid' as typeof state.player.appearance.hairStyle;
    expect(validateGameState3D(state).join(' ')).toContain('skinColor');
    expect(validateGameState3D(state).join(' ')).toContain('hairStyle');
    expect(WEAPON_DAMAGE_3D['training-blade']).toEqual({ light: 18, heavy: 34 });
    expect(WEAPON_DAMAGE_3D['acolyte-staff']).toEqual({ light: 14, heavy: 28 });
    expect(WEAPON_DAMAGE_3D.unarmed).toEqual({ light: 10, heavy: 20 });
  });

  it('creates validated, detached save envelopes and rejects unsupported schemas', () => {
    const state = createInitialState3D();
    const envelope = createSaveEnvelope3D(state, '2026-12-18T12:00:00.000Z');
    state.player.appearance.name = 'Changed later';
    expect(envelope.state.player.appearance.name).toBe('The Traveller');
    expect(validateSaveEnvelope3D(envelope)).toEqual([]);
    expect(validateSaveEnvelope3D({ ...envelope, schemaVersion: 99 })[0]).toContain('Unsupported');
    expect(validateSaveEnvelope3D({ ...envelope, savedAt: 'not-a-date' })[0]).toContain('timestamp');
  });
});
