import { describe, expect, it } from 'vitest';
import {
  ORREN_DIALOGUE_3D,
  ORREN_JOURNAL_3D,
  applyOrrenChoice3D,
  orrenStartNode3D,
  visibleOrrenChoices3D,
} from '../../src/game3d/dialogue/orrenDialogue3D';
import { createInitialState3D, validateGameState3D } from '../../src/game3d/state/GameState3D';

describe('Orren 3D dialogue and persistent relationships', () => {
  it('applies the canon expedition branch and records its journal entry once', () => {
    const initial = createInitialState3D();
    expect(orrenStartNode3D(initial)).toBe('intro');
    const result = applyOrrenChoice3D(initial, 'intro', 'ask-beyond');
    expect(result.applied).toBe(true);
    expect(result.nextNode).toBe('beyond');
    expect(result.journalAdded).toBe(true);
    expect(result.state.world.orrenMet).toBe(true);
    expect(result.state.npcs.orren).toMatchObject({ trust: 2, respect: 1, memories: ['orren-expedition'] });
    expect(result.state.journal).toEqual(['orren-expedition']);
    expect(initial.world.orrenMet).toBe(false);
    expect(initial.journal).toEqual([]);
    expect(validateGameState3D(result.state)).toEqual([]);

    const repeated = applyOrrenChoice3D(result.state, 'intro', 'ask-beyond');
    expect(repeated.applied).toBe(false);
    expect(repeated.state).toBe(result.state);
    expect(repeated.state.npcs.orren?.trust).toBe(2);
    expect(repeated.state.journal).toEqual(['orren-expedition']);
  });

  it('uses the repeat listening choice to reach the trusted branch without farming trust', () => {
    let state = applyOrrenChoice3D(createInitialState3D(), 'intro', 'ask-beyond').state;
    expect(orrenStartNode3D(state)).toBe('repeat');
    expect(visibleOrrenChoices3D(state, 'repeat').map((choice) => choice.id)).toEqual(['ask-road']);
    const listened = applyOrrenChoice3D(state, 'repeat', 'ask-road');
    state = listened.state;
    expect(listened.nextNode).toBe('road-response');
    expect(state.npcs.orren?.trust).toBe(3);
    expect(state.npcs.orren?.memories).toContain('orren-road-listened');
    expect(orrenStartNode3D(state)).toBe('trusted');
    expect(visibleOrrenChoices3D(state, 'repeat')).toEqual([]);
    const stale = applyOrrenChoice3D(state, 'repeat', 'ask-road');
    expect(stale.applied).toBe(false);
    expect(stale.state.npcs.orren?.trust).toBe(3);
  });

  it('keeps preparation and independent-map choices distinct', () => {
    const prepared = applyOrrenChoice3D(createInitialState3D(), 'intro', 'ask-danger');
    expect(prepared.nextNode).toBe('prepare');
    expect(prepared.state.npcs.orren).toMatchObject({ trust: 0, respect: 2, memories: ['orren-preparation'] });
    expect(prepared.state.journal).toEqual([]);

    const independent = applyOrrenChoice3D(createInitialState3D(), 'intro', 'leave-orren');
    expect(independent.nextNode).toBe('own-map');
    expect(independent.state.world.orrenMet).toBe(true);
    expect(independent.state.npcs.orren?.trust).toBe(0);
    expect(independent.state.journal).toEqual([]);
  });

  it('has valid node references and a journal record for every journal effect', () => {
    for (const [nodeId, node] of Object.entries(ORREN_DIALOGUE_3D)) {
      expect(node.speaker).toBe('Orren');
      expect(node.text.length).toBeGreaterThan(20);
      for (const choice of node.choices ?? []) {
        if (choice.next) expect(ORREN_DIALOGUE_3D[choice.next], `${nodeId}/${choice.id}`).toBeDefined();
        if (choice.effects?.journal) expect(ORREN_JOURNAL_3D[choice.effects.journal]).toBeDefined();
      }
    }
  });
});
