import { describe, expect, it } from 'vitest';
import {
  HAVENWOOD_JOURNAL_3D,
  KAEL_DIALOGUE_3D,
  MIRA_DIALOGUE_3D,
  applyHavenwoodChoice3D,
  havenwoodNode3D,
  havenwoodStartNode3D,
  visibleHavenwoodChoices3D,
  type HavenwoodNpc3D,
} from '../../src/game3d/dialogue/havenwoodDialogue3D';
import { createInitialState3D, DEFAULT_WORLD_MINUTES_3D, MAX_WORLD_MINUTES_3D, validateGameState3D } from '../../src/game3d/state/GameState3D';

describe('Havenwood Kael/Mira 3D interactions', () => {
  it('preserves Kael’s canon introduction and persists decline without inventing a quest', () => {
    const initial = createInitialState3D();
    expect(havenwoodStartNode3D('kael', initial)).toBe('intro');
    expect(KAEL_DIALOGUE_3D.intro.next).toBe('eira-line');
    expect(KAEL_DIALOGUE_3D['eira-line'].speaker).toBe('Eira');
    expect(KAEL_DIALOGUE_3D['kael-punchline'].next).toBe('offer');
    expect(visibleHavenwoodChoices3D('kael', initial, 'offer').map((choice) => choice.id)).toEqual(['decline-kael']);

    const declined = applyHavenwoodChoice3D('kael', initial, 'offer', 'decline-kael');
    expect(declined.applied).toBe(true);
    expect(declined.nextNode).toBe('declined');
    expect(declined.state.npcs.kael?.memories).toEqual([]);
    expect(declined.state.journal).toEqual([]);
    expect(havenwoodStartNode3D('kael', declined.state)).toBe('repeat');
    expect(initial.npcs.kael).toBeUndefined();
    expect(validateGameState3D(declined.state)).toEqual([]);

    const stale = applyHavenwoodChoice3D('kael', declined.state, 'offer', 'decline-kael');
    expect(stale.applied).toBe(false);
    expect(stale.state).toBe(declined.state);
  });

  it('applies Mira’s lore relationship and journal once and rejects stale choices', () => {
    const initial = createInitialState3D();
    const result = applyHavenwoodChoice3D('mira', initial, 'offer', 'ask-veyra');
    expect(result.applied).toBe(true);
    expect(result.nextNode).toBe('lore');
    expect(result.journalAdded).toBe(true);
    expect(result.state.npcs.mira).toMatchObject({ respect: 1, memories: ['mira-veyra-cost'] });
    expect(result.state.journal).toEqual(['mira-veyra-cost']);
    expect(initial.npcs.mira).toBeUndefined();
    expect(validateGameState3D(result.state)).toEqual([]);

    expect(visibleHavenwoodChoices3D('mira', result.state, 'offer').map((choice) => choice.id)).toEqual(['rest']);
    const stale = applyHavenwoodChoice3D('mira', result.state, 'offer', 'ask-veyra');
    expect(stale.applied).toBe(false);
    expect(stale.state.npcs.mira?.respect).toBe(1);
    expect(stale.state.journal).toEqual(['mira-veyra-cost']);
  });

  it('restores real resources through Mira without farming relationship or journal rewards', () => {
    const initial = createInitialState3D();
    initial.player.health = 37;
    initial.player.focus = 12;
    initial.player.stamina = 8;
    const rested = applyHavenwoodChoice3D('mira', initial, 'offer', 'rest');
    expect(rested.rested).toBe(true);
    expect(rested.nextNode).toBe('rested');
    expect(rested.state.player).toMatchObject({ health: 100, focus: 100, stamina: 100 });
    expect(rested.state.world.timeMinutes).toBe(DEFAULT_WORLD_MINUTES_3D + 30);
    expect(rested.state.npcs.mira?.memories).toEqual([]);
    expect(rested.state.journal).toEqual([]);
    expect(initial.player.health).toBe(37);

    const repeated = applyHavenwoodChoice3D('mira', rested.state, 'offer', 'rest');
    expect(repeated.applied).toBe(true);
    expect(repeated.state.npcs.mira).toEqual(rested.state.npcs.mira);
    expect(repeated.state.world.timeMinutes).toBe(DEFAULT_WORLD_MINUTES_3D + 60);
    expect(repeated.state.journal).toEqual([]);

    const cappedInitial = createInitialState3D();
    cappedInitial.world.timeMinutes = MAX_WORLD_MINUTES_3D - 10;
    const capped = applyHavenwoodChoice3D('mira', cappedInitial, 'offer', 'rest');
    expect(capped.state.world.timeMinutes).toBe(MAX_WORLD_MINUTES_3D);
  });

  it('does not expose unimplemented gathering, repair, or turn-in controls', () => {
    const state = createInitialState3D();
    const kaelChoices = visibleHavenwoodChoices3D('kael', state, 'offer').map((choice) => choice.id);
    const miraChoices = visibleHavenwoodChoices3D('mira', state, 'offer').map((choice) => choice.id);
    expect(kaelChoices).not.toContain('accept-kael');
    expect(kaelChoices).not.toContain('give-gears');
    expect(miraChoices).not.toContain('help-mira');
    expect(miraChoices).not.toContain('give-herbs');
  });

  it('has valid per-NPC node references and journal records', () => {
    const graphs: Record<HavenwoodNpc3D, Record<string, unknown>> = { kael: KAEL_DIALOGUE_3D, mira: MIRA_DIALOGUE_3D };
    for (const npc of ['kael', 'mira'] as const) {
      for (const [nodeId, value] of Object.entries(graphs[npc])) {
        const node = value as typeof KAEL_DIALOGUE_3D.intro;
        if (node.next) expect(havenwoodNode3D(npc, node.next), `${npc}/${nodeId}/next`).not.toBeNull();
        for (const choice of node.choices ?? []) {
          if (choice.next) expect(havenwoodNode3D(npc, choice.next), `${npc}/${nodeId}/${choice.id}`).not.toBeNull();
          if (choice.effects?.journal) expect(HAVENWOOD_JOURNAL_3D[choice.effects.journal]).toBeDefined();
        }
      }
    }
    expect(MIRA_DIALOGUE_3D.rested.text).toContain('health and Veyra are restored');
  });
});
