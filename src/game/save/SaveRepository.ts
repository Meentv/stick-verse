import {
  GAME_VERSION,
  SAVE_SCHEMA_VERSION,
  SaveDataError,
  validateGameState,
  validateSaveEnvelope,
} from '../state/GameState';
import type { GameState, SaveEnvelope } from '../state/GameState';

const DATABASE_NAME = 'stickverse-local-saves';
const DATABASE_VERSION = 1;
const STORE_NAME = 'slots';

interface SaveRecord {
  slot: string;
  envelope: SaveEnvelope;
  previous: SaveEnvelope | null;
}

export interface SaveSummary {
  slot: string;
  savedAt: string;
  playerName: string;
  mapId: string;
  valid: boolean;
  hasRecovery: boolean;
}

export interface LoadResult {
  state: GameState;
  envelope: SaveEnvelope;
  recovered: boolean;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new SaveDataError('storage', 'IndexedDB request failed.'));
  });
}

/** Versioned IndexedDB persistence with a previous-known-good envelope per slot. */
export class SaveRepository {
  private database: Promise<IDBDatabase> | null = null;

  constructor(private readonly factory: IDBFactory | undefined = globalThis.indexedDB) {}

  private open(): Promise<IDBDatabase> {
    const factory = this.factory;
    if (!factory) return Promise.reject(new SaveDataError('storage', 'IndexedDB is unavailable in this browser.'));
    if (!this.database) {
      this.database = new Promise((resolve, reject) => {
        const request = factory.open(DATABASE_NAME, DATABASE_VERSION);
        request.onupgradeneeded = () => {
          const database = request.result;
          if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, { keyPath: 'slot' });
        };
        request.onsuccess = () => {
          request.result.onversionchange = () => request.result.close();
          resolve(request.result);
        };
        request.onerror = () => reject(request.error ?? new SaveDataError('storage', 'Could not open local saves.'));
        request.onblocked = () => reject(new SaveDataError('storage', 'Local save upgrade is blocked by another tab.'));
      });
    }
    return this.database;
  }

  async save(slot: string, state: GameState): Promise<SaveEnvelope> {
    this.validateSlot(slot);
    const errors = validateGameState(state);
    if (errors.length > 0) throw new SaveDataError('corrupt', `Refusing to save invalid state: ${errors.join(' ')}`);
    const database = await this.open();
    const envelope: SaveEnvelope = {
      schemaVersion: SAVE_SCHEMA_VERSION,
      gameVersion: GAME_VERSION,
      savedAt: new Date().toISOString(),
      state: structuredClone(state),
    };

    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const currentRequest = store.get(slot);
      currentRequest.onsuccess = () => {
        const current = currentRequest.result as SaveRecord | undefined;
        let previous: SaveEnvelope | null = null;
        if (current) {
          try {
            previous = validateSaveEnvelope(current.envelope);
          } catch {
            previous = current.previous ? this.validOrNull(current.previous) : null;
          }
        }
        const record: SaveRecord = { slot, envelope, previous };
        store.put(record);
      };
      currentRequest.onerror = () => reject(currentRequest.error ?? new SaveDataError('storage', 'Could not read the previous save.'));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new SaveDataError('storage', 'Could not write local save.'));
      transaction.onabort = () => reject(transaction.error ?? new SaveDataError('storage', 'Local save write was aborted.'));
    });
    return envelope;
  }

  async load(slot: string): Promise<LoadResult> {
    this.validateSlot(slot);
    const record = await this.readRecord(slot);
    if (!record) throw new SaveDataError('missing', `Save slot ${slot} does not exist.`);
    try {
      const envelope = validateSaveEnvelope(record.envelope);
      return { state: envelope.state, envelope, recovered: false };
    } catch (currentError) {
      if (record.previous) {
        const previous = this.validOrNull(record.previous);
        if (previous) return { state: previous.state, envelope: previous, recovered: true };
      }
      throw currentError;
    }
  }

  async list(): Promise<SaveSummary[]> {
    const database = await this.open();
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const records = await requestResult(transaction.objectStore(STORE_NAME).getAll() as IDBRequest<SaveRecord[]>);
    return records.map((record) => {
      const current = this.validOrNull(record.envelope);
      const recovery = record.previous ? this.validOrNull(record.previous) : null;
      const envelope = current ?? recovery;
      return {
        slot: record.slot,
        savedAt: envelope?.savedAt ?? 'Unknown',
        playerName: envelope?.state.player.appearance.name ?? 'Recoverable data unavailable',
        mapId: envelope?.state.player.location.mapId ?? 'unknown',
        valid: current !== null,
        hasRecovery: recovery !== null,
      };
    }).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  }

  async delete(slot: string): Promise<void> {
    this.validateSlot(slot);
    const database = await this.open();
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(slot);
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new SaveDataError('storage', 'Could not delete save.'));
      transaction.onabort = () => reject(transaction.error ?? new SaveDataError('storage', 'Save deletion was aborted.'));
    });
  }

  private async readRecord(slot: string): Promise<SaveRecord | undefined> {
    const database = await this.open();
    const transaction = database.transaction(STORE_NAME, 'readonly');
    return requestResult(transaction.objectStore(STORE_NAME).get(slot) as IDBRequest<SaveRecord | undefined>);
  }

  private validOrNull(value: unknown): SaveEnvelope | null {
    try {
      return validateSaveEnvelope(value);
    } catch {
      return null;
    }
  }

  private validateSlot(slot: string): void {
    if (!/^[a-z0-9-]{1,32}$/.test(slot)) throw new SaveDataError('storage', 'Save slot ID is invalid.');
  }
}
