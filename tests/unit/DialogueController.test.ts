import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { GameBridge } from '../../src/game/core/GameBridge';
import { DialogueController } from '../../src/game/dialogue/DialogueController';
import { SaveRepository } from '../../src/game/save/SaveRepository';
import { createDefaultAppearance } from '../../src/game/state/GameState';
import { GameSession } from '../../src/game/state/GameSession';

function postChapterSession(notesActive: boolean): GameSession {
  const session = new GameSession(new SaveRepository(new IDBFactory()));
  session.newGame(createDefaultAppearance());
  session.update((draft) => {
    draft.world.flags['awakening-started'] = true;
    draft.world.flags['verdant-reach-complete'] = true;
    if (notesActive) draft.quests['lost-field-notes'] = { status: 'active', objectives: { notes: 0 }, startedAt: 0 };
  });
  return session;
}

describe('DialogueController conditional choices', () => {
  it('allows Continue when every conditional choice is filtered out', () => {
    const session = postChapterSession(false);
    const bridge = new GameBridge();
    const controller = new DialogueController(bridge, session);
    controller.start('eira-main');
    expect(bridge.getSnapshot().dialogue?.nodeId).toBe('post-chapter');
    expect(bridge.getSnapshot().dialogue?.choices).toEqual([]);
    expect(bridge.getSnapshot().dialogue?.canContinue).toBe(true);
    controller.handleCommand({ type: 'dialogue-advance' });
    expect(controller.active).toBe(false);
    expect(bridge.getSnapshot().dialogue).toBeNull();
  });

  it('requires an available conditional choice and then follows its real branch', () => {
    const session = postChapterSession(true);
    const bridge = new GameBridge();
    const controller = new DialogueController(bridge, session);
    controller.start('eira-main');
    expect(bridge.getSnapshot().dialogue?.choices.map((choice) => choice.id)).toEqual(['post-chapter-notes']);
    expect(bridge.getSnapshot().dialogue?.canContinue).toBe(false);
    controller.handleCommand({ type: 'dialogue-advance' });
    expect(controller.active).toBe(true);
    controller.handleCommand({ type: 'dialogue-choice', choiceId: 'post-chapter-notes' });
    expect(bridge.getSnapshot().dialogue?.nodeId).toBe('notes-progress');
    controller.handleCommand({ type: 'dialogue-advance' });
    expect(controller.active).toBe(false);
  });
});

describe('Orren repeat-dialogue boundaries', () => {
  function orrenSession(): GameSession {
    const session = new GameSession(new SaveRepository(new IDBFactory()));
    session.newGame(createDefaultAppearance());
    return session;
  }

  it('lets the trust-2 introduction path listen once and reach the trusted node', () => {
    const session = orrenSession();
    const bridge = new GameBridge();
    const controller = new DialogueController(bridge, session);
    controller.start('orren-main');
    controller.handleCommand({ type: 'dialogue-choice', choiceId: 'ask-beyond' });
    controller.handleCommand({ type: 'dialogue-advance' });
    controller.start('orren-main');
    expect(bridge.getSnapshot().dialogue?.nodeId).toBe('repeat');
    controller.handleCommand({ type: 'dialogue-choice', choiceId: 'ask-road' });
    expect(session.getSnapshot().state?.npcs.orren?.trust).toBe(3);
    controller.handleCommand({ type: 'dialogue-advance' });
    controller.start('orren-main');
    expect(bridge.getSnapshot().dialogue?.nodeId).toBe('trusted');
  });

  it('hides the one-time listening choice after an alternate introduction already used it', () => {
    const session = orrenSession();
    const bridge = new GameBridge();
    const controller = new DialogueController(bridge, session);
    controller.start('orren-main');
    controller.handleCommand({ type: 'dialogue-choice', choiceId: 'ask-danger' });
    controller.handleCommand({ type: 'dialogue-advance' });
    controller.start('orren-main');
    controller.handleCommand({ type: 'dialogue-choice', choiceId: 'ask-road' });
    expect(session.getSnapshot().state?.npcs.orren?.trust).toBe(1);
    controller.handleCommand({ type: 'dialogue-advance' });
    controller.start('orren-main');
    expect(bridge.getSnapshot().dialogue?.nodeId).toBe('repeat');
    expect(bridge.getSnapshot().dialogue?.choices).toEqual([]);
    expect(bridge.getSnapshot().dialogue?.canContinue).toBe(true);
    controller.handleCommand({ type: 'dialogue-advance' });
    expect(controller.active).toBe(false);
    expect(session.getSnapshot().state?.npcs.orren?.trust).toBe(1);
  });
});
