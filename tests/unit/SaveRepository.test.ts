import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { SaveRepository } from '../../src/game/save/SaveRepository';
import { SaveDataError, createDefaultAppearance, createNewGame } from '../../src/game/state/GameState';
import type { SaveEnvelope } from '../../src/game/state/GameState';

interface StoredRecord {
  slot: string;
  envelope: SaveEnvelope;
  previous: SaveEnvelope | null;
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function corruptCurrent(factory: IDBFactory, slot: string): Promise<void> {
  const db = await request(factory.open('stickverse-local-saves', 1));
  const tx = db.transaction('slots', 'readwrite');
  const store = tx.objectStore('slots');
  const record = await request(store.get(slot) as IDBRequest<StoredRecord>);
  record.envelope = { ...record.envelope, state: { ...record.envelope.state, player: null } } as unknown as SaveEnvelope;
  store.put(record);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

describe('SaveRepository', () => {
  it('round-trips validated state through IndexedDB and lists metadata', async () => {
    const repository = new SaveRepository(new IDBFactory());
    const state = createNewGame(createDefaultAppearance());
    state.player.appearance.name = 'Aera';
    state.player.location.x = 420;
    state.world.flags['met-eira'] = true;

    await repository.save('autosave', state);
    const loaded = await repository.load('autosave');
    expect(loaded.recovered).toBe(false);
    expect(loaded.state.player.appearance.name).toBe('Aera');
    expect(loaded.state.player.location.x).toBe(420);
    expect(loaded.state.world.flags['met-eira']).toBe(true);
    expect(await repository.list()).toMatchObject([{ slot: 'autosave', playerName: 'Aera', valid: true }]);
  });

  it('recovers the previous known-good envelope when the current save is corrupt', async () => {
    const factory = new IDBFactory();
    const repository = new SaveRepository(factory);
    const first = createNewGame(createDefaultAppearance());
    first.player.appearance.name = 'First Safe Journey';
    await repository.save('autosave', first);
    const second = structuredClone(first);
    second.player.appearance.name = 'Second Journey';
    await repository.save('autosave', second);
    await corruptCurrent(factory, 'autosave');

    const recovered = await repository.load('autosave');
    expect(recovered.recovered).toBe(true);
    expect(recovered.state.player.appearance.name).toBe('First Safe Journey');
    expect((await repository.list())[0]).toMatchObject({ valid: false, hasRecovery: true });
  });

  it('handles missing data, deletion and invalid state without writing it', async () => {
    const repository = new SaveRepository(new IDBFactory());
    await expect(repository.load('missing')).rejects.toMatchObject({ code: 'missing' });
    const state = createNewGame(createDefaultAppearance());
    state.player.inventory['broken'] = -1;
    await expect(repository.save('autosave', state)).rejects.toMatchObject({ code: 'corrupt' });
    await expect(repository.list()).resolves.toEqual([]);

    const valid = createNewGame(createDefaultAppearance());
    await repository.save('slot-one', valid);
    await repository.delete('slot-one');
    await expect(repository.load('slot-one')).rejects.toMatchObject({ code: 'missing' });
    await expect(repository.save('INVALID SLOT', valid)).rejects.toBeInstanceOf(SaveDataError);
  });
});
