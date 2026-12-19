import type { DialogueView, EnemyRuntimeView, GameCommand, LocationView, MenuPanel, TrialRuntimeView } from './RuntimeTypes';

export type RuntimeStatus = 'loading' | 'ready' | 'error';

export interface PlayerRuntimeSnapshot {
  x: number;
  y: number;
  grounded: boolean;
}

export interface RuntimeSnapshot {
  status: RuntimeStatus;
  scene: string;
  player: PlayerRuntimeSnapshot;
  message: string;
  location: LocationView;
  prompt: string | null;
  interactionId: string | null;
  dialogue: DialogueView | null;
  menu: MenuPanel;
  notification: string | null;
  enemies: EnemyRuntimeView[];
  trial: TrialRuntimeView | null;
}

const INITIAL_SNAPSHOT: RuntimeSnapshot = {
  status: 'loading',
  scene: 'Boot',
  player: { x: 0, y: 0, grounded: false },
  message: 'Preparing Aetherion…',
  location: { mapId: 'test-chamber', name: 'Foundation Test Chamber', region: 'Prototype' },
  prompt: null,
  interactionId: null,
  dialogue: null,
  menu: 'none',
  notification: null,
  enemies: [],
  trial: null,
};

/** Typed ownership boundary between the Phaser runtime and React interface. */
export class GameBridge {
  private snapshot: RuntimeSnapshot = INITIAL_SNAPSHOT;
  private readonly listeners = new Set<() => void>();
  private readonly commandListeners = new Set<(command: GameCommand) => void>();

  getSnapshot = (): RuntimeSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  update(patch: Partial<RuntimeSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  updatePlayer(player: PlayerRuntimeSnapshot): void {
    this.update({ player });
  }

  send(command: GameCommand): void {
    this.commandListeners.forEach((listener) => listener(command));
  }

  onCommand(listener: (command: GameCommand) => void): () => void {
    this.commandListeners.add(listener);
    return () => this.commandListeners.delete(listener);
  }
}
