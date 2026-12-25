import {
  createSaveEnvelope3D,
  migrateSaveEnvelope3D,
  SaveDataError3D,
  type GameState3D,
  type SaveEnvelope3D,
} from './GameState3D';

const DATABASE_NAME = 'stickverse-3d';
const STORE_NAME = 'saves';
const DATABASE_VERSION = 1;

interface SaveRecord {
  slot: string;
  envelope: unknown;
}

export interface SaveSummary3D {
  slot: string;
  savedAt: string;
  playerName: string;
  questStage: string;
  playTimeSeconds: number;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB transaction was aborted.'));
  });
}

export class SaveStore3D {
  private database: Promise<IDBDatabase> | null = null;

  private open(): Promise<IDBDatabase> {
    if (this.database) return this.database;
    this.database = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new SaveDataError3D('storage', 'IndexedDB is unavailable in this browser.'));
        return;
      }
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, { keyPath: 'slot' });
      };
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => database.close();
        resolve(database);
      };
      request.onerror = () => reject(new SaveDataError3D('storage', request.error?.message ?? 'Could not open local 3D saves.'));
      request.onblocked = () => reject(new SaveDataError3D('storage', 'Local 3D save storage is blocked by another tab.'));
    });
    return this.database;
  }

  async save(slot: string, state: GameState3D): Promise<SaveEnvelope3D> {
    if (!/^[a-z0-9-]{1,32}$/.test(slot)) throw new SaveDataError3D('corrupt', 'Save slot name is invalid.');
    const envelope = createSaveEnvelope3D(state);
    try {
      const database = await this.open();
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put({ slot, envelope } satisfies SaveRecord);
      await transactionDone(transaction);
      return envelope;
    } catch (error) {
      if (error instanceof SaveDataError3D) throw error;
      throw new SaveDataError3D('storage', error instanceof Error ? error.message : 'Could not write the local 3D save.');
    }
  }

  async load(slot: string): Promise<SaveEnvelope3D> {
    try {
      const database = await this.open();
      const transaction = database.transaction(STORE_NAME, 'readonly');
      const record = await requestResult(transaction.objectStore(STORE_NAME).get(slot) as IDBRequest<SaveRecord | undefined>);
      await transactionDone(transaction);
      if (!record) throw new SaveDataError3D('missing', 'No local 3D save exists in this slot.');
      return migrateSaveEnvelope3D(record.envelope);
    } catch (error) {
      if (error instanceof SaveDataError3D) throw error;
      throw new SaveDataError3D('storage', error instanceof Error ? error.message : 'Could not read the local 3D save.');
    }
  }

  async list(): Promise<SaveSummary3D[]> {
    const database = await this.open();
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const records = await requestResult(transaction.objectStore(STORE_NAME).getAll() as IDBRequest<SaveRecord[]>);
    await transactionDone(transaction);
    return records.map((record) => {
      const envelope = migrateSaveEnvelope3D(record.envelope);
      return {
        slot: record.slot,
        savedAt: envelope.savedAt,
        playerName: envelope.state.player.appearance.name,
        questStage: envelope.state.questStage,
        playTimeSeconds: envelope.state.player.playTimeSeconds,
      };
    }).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  }

  async hasSave(slot = 'autosave'): Promise<boolean> {
    try {
      await this.load(slot);
      return true;
    } catch (error) {
      if (error instanceof SaveDataError3D && error.code === 'missing') return false;
      throw error;
    }
  }

  async delete(slot: string): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(slot);
    await transactionDone(transaction);
  }
}
