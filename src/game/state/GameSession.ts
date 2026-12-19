import { SaveDataError, validateGameState } from './GameState';
import type { Appearance, GameState, StartingLocation } from './GameState';
import { createNewGame } from './GameState';
import type { LoadResult, SaveRepository, SaveSummary } from '../save/SaveRepository';

export interface SessionSnapshot {
  state: GameState | null;
  saves: SaveSummary[];
  busy: boolean;
  message: string;
  lastSavedAt: string | null;
}

/** Single authoritative owner of persistent session state. */
export class GameSession {
  private snapshot: SessionSnapshot = {
    state: null,
    saves: [],
    busy: false,
    message: 'No local journey loaded.',
    lastSavedAt: null,
  };
  private readonly listeners = new Set<() => void>();

  constructor(private readonly repository: SaveRepository) {}

  getSnapshot = (): SessionSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  newGame(appearance: Appearance, startingLocation?: StartingLocation): GameState {
    const state = createNewGame(appearance, startingLocation);
    this.patch({ state, message: 'New local journey created.', lastSavedAt: null });
    return state;
  }

  update(mutator: (draft: GameState) => void): GameState {
    if (!this.snapshot.state) throw new SaveDataError('missing', 'No journey is loaded.');
    const draft = structuredClone(this.snapshot.state);
    mutator(draft);
    const errors = validateGameState(draft);
    if (errors.length > 0) throw new SaveDataError('corrupt', `Invalid state change: ${errors.join(' ')}`);
    this.patch({ state: draft });
    return draft;
  }

  async save(slot = 'autosave'): Promise<void> {
    if (!this.snapshot.state) throw new SaveDataError('missing', 'No journey is loaded.');
    this.patch({ busy: true, message: 'Saving locally…' });
    try {
      const envelope = await this.repository.save(slot, this.snapshot.state);
      await this.refreshSaves();
      this.patch({ busy: false, message: 'Journey saved in this browser.', lastSavedAt: envelope.savedAt });
    } catch (error) {
      this.patch({ busy: false, message: this.errorMessage(error) });
      throw error;
    }
  }

  async load(slot = 'autosave'): Promise<LoadResult> {
    this.patch({ busy: true, message: 'Loading local journey…' });
    try {
      const result = await this.repository.load(slot);
      this.patch({
        state: result.state,
        busy: false,
        message: result.recovered ? 'Current save was damaged; the previous known-good save was recovered.' : 'Local journey loaded.',
        lastSavedAt: result.envelope.savedAt,
      });
      return result;
    } catch (error) {
      this.patch({ busy: false, message: this.errorMessage(error) });
      throw error;
    }
  }

  async delete(slot: string): Promise<void> {
    this.patch({ busy: true, message: 'Deleting local save…' });
    try {
      await this.repository.delete(slot);
      await this.refreshSaves();
      this.patch({ busy: false, message: 'Local save deleted.' });
    } catch (error) {
      this.patch({ busy: false, message: this.errorMessage(error) });
      throw error;
    }
  }

  report(message: string): void {
    this.patch({ busy: false, message });
  }

  async refreshSaves(): Promise<void> {
    try {
      const saves = await this.repository.list();
      this.patch({ saves });
    } catch (error) {
      this.patch({ message: this.errorMessage(error) });
    }
  }

  private patch(patch: Partial<SessionSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'An unexpected local-save error occurred.';
  }
}
