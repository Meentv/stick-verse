import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { createInitialState3D, type SaveEnvelope3D } from '../../src/game3d/state/GameState3D';
import { SaveStore3D } from '../../src/game3d/state/SaveStore3D';

interface StoredRecord {
  slot: string;
  envelope: SaveEnvelope3D;
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

describe('SaveStore3D', () => {
  let factory: IDBFactory;

  beforeEach(() => {
    factory = new IDBFactory();
    vi.stubGlobal('indexedDB', factory);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('round-trips validated local state, lists metadata, and deletes slots', async () => {
    const store = new SaveStore3D();
    const state = createInitialState3D();
    state.player.appearance.name = 'Local Traveller';
    state.player.playTimeSeconds = 12.5;
    await store.save('autosave', state);
    state.player.appearance.name = 'Changed after save';

    const loaded = await store.load('autosave');
    expect(loaded.state.player.appearance.name).toBe('Local Traveller');
    expect(loaded.state.player.playTimeSeconds).toBe(12.5);
    expect(await store.hasSave()).toBe(true);
    expect(await store.list()).toMatchObject([{ slot: 'autosave', questStage: 'meet-eira', playTimeSeconds: 12.5 }]);

    await store.delete('autosave');
    expect(await store.hasSave()).toBe(false);
    await expect(store.load('autosave')).rejects.toMatchObject({ code: 'missing' });
  });

  it('rejects invalid slots and invalid state before writing', async () => {
    const store = new SaveStore3D();
    const state = createInitialState3D();
    await expect(store.save('INVALID SLOT', state)).rejects.toMatchObject({ code: 'corrupt' });
    state.player.health = 500;
    await expect(store.save('autosave', state)).rejects.toMatchObject({ code: 'corrupt' });
    expect(await store.list()).toEqual([]);
  });

  it('loads and lists a raw schema-1 record through the appearance migration', async () => {
    const store = new SaveStore3D();
    await store.list();
    const current = createInitialState3D();
    const legacyPlayer: Record<string, unknown> = { ...current.player, name: 'Migrated Traveller' };
    delete legacyPlayer.appearance;
    const database = await request(factory.open('stickverse-3d', 1));
    const transaction = database.transaction('saves', 'readwrite');
    transaction.objectStore('saves').put({
      slot: 'autosave',
      envelope: {
        schemaVersion: 1,
        gameVersion: '0.4.0-3d.1',
        savedAt: '2026-12-18T12:00:00.000Z',
        state: { ...current, player: legacyPlayer },
      },
    });
    await transactionDone(transaction);
    database.close();

    const loaded = await store.load('autosave');
    expect(loaded.schemaVersion).toBe(4);
    expect(loaded.state.player.appearance.name).toBe('Migrated Traveller');
    expect(await store.list()).toMatchObject([{ slot: 'autosave', playerName: 'Migrated Traveller' }]);
  });

  it('rejects a corrupted stored envelope on load', async () => {
    const store = new SaveStore3D();
    await store.save('autosave', createInitialState3D());
    const database = await request(factory.open('stickverse-3d', 1));
    const transaction = database.transaction('saves', 'readwrite');
    const objectStore = transaction.objectStore('saves');
    const record = await request(objectStore.get('autosave') as IDBRequest<StoredRecord>);
    record.envelope.state.world.waystoneAwakened = true;
    objectStore.put(record);
    await transactionDone(transaction);
    database.close();

    await expect(store.load('autosave')).rejects.toMatchObject({ code: 'corrupt' });
  });
});
