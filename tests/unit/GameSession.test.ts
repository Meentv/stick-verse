import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { SaveRepository } from '../../src/game/save/SaveRepository';
import { GameSession } from '../../src/game/state/GameSession';
import { SaveDataError, createDefaultAppearance } from '../../src/game/state/GameState';

describe('GameSession', () => {
  it('owns persistent updates and preserves the last valid state after a rejected mutation', () => {
    const session = new GameSession(new SaveRepository(new IDBFactory()));
    session.newGame(createDefaultAppearance());
    session.update((draft) => { draft.player.experience = 25; });
    expect(session.getSnapshot().state?.player.experience).toBe(25);

    expect(() => session.update((draft) => { draft.player.health = -10; })).toThrowError(SaveDataError);
    expect(session.getSnapshot().state?.player.experience).toBe(25);
    expect(session.getSnapshot().state?.player.health).toBe(100);
  });

  it('saves and loads through the same session boundary', async () => {
    const session = new GameSession(new SaveRepository(new IDBFactory()));
    session.newGame(createDefaultAppearance());
    session.update((draft) => {
      draft.player.appearance.name = 'Saved Hero';
      draft.player.location.x = 333;
    });
    await session.save('autosave');
    session.newGame(createDefaultAppearance());
    const result = await session.load('autosave');
    expect(result.state.player.appearance.name).toBe('Saved Hero');
    expect(session.getSnapshot().state?.player.location.x).toBe(333);
    expect(session.getSnapshot().saves).toHaveLength(1);
  });
});
