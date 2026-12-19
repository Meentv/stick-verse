export const GAME_ACTIONS = [
  'left',
  'right',
  'up',
  'down',
  'jump',
  'attack',
  'heavy',
  'dodge',
  'block',
  'interact',
  'ability',
  'domain',
  'menu',
] as const;

export type GameAction = (typeof GAME_ACTIONS)[number];
export type InputState = Record<GameAction, boolean>;

const CODE_ACTIONS: Readonly<Record<string, GameAction>> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  KeyJ: 'attack',
  KeyK: 'heavy',
  KeyL: 'dodge',
  ShiftLeft: 'block',
  ShiftRight: 'block',
  KeyE: 'interact',
  KeyQ: 'ability',
  KeyR: 'domain',
  Escape: 'menu',
};

export function actionForCode(code: string): GameAction | undefined {
  return CODE_ACTIONS[code];
}

export function createInputState(): InputState {
  return Object.fromEntries(GAME_ACTIONS.map((action) => [action, false])) as InputState;
}

export function withAction(state: InputState, action: GameAction, down: boolean): InputState {
  if (state[action] === down) return state;
  return { ...state, [action]: down };
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

/** Keyboard and virtual-button input translated into game actions, never scattered key checks. */
export class ActionInput {
  private readonly down = createInputState();
  private readonly pressed = new Set<GameAction>();
  private attached = false;

  constructor(private readonly target: Window) {}

  attach(): void {
    if (this.attached) return;
    this.attached = true;
    this.target.addEventListener('keydown', this.onKeyDown, { passive: false });
    this.target.addEventListener('keyup', this.onKeyUp, { passive: false });
    this.target.addEventListener('blur', this.reset);
  }

  detach(): void {
    if (!this.attached) return;
    this.attached = false;
    this.target.removeEventListener('keydown', this.onKeyDown);
    this.target.removeEventListener('keyup', this.onKeyUp);
    this.target.removeEventListener('blur', this.reset);
    this.reset();
  }

  isDown(action: GameAction): boolean {
    return this.down[action];
  }

  consumePress(action: GameAction): boolean {
    const wasPressed = this.pressed.has(action);
    this.pressed.delete(action);
    return wasPressed;
  }

  setVirtual(action: GameAction, isDown: boolean): void {
    this.applyAction(action, isDown);
  }

  clearPresses(): void {
    this.pressed.clear();
  }

  reset = (): void => {
    GAME_ACTIONS.forEach((action) => { this.down[action] = false; });
    this.pressed.clear();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (isEditableTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
    const action = actionForCode(event.code);
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) this.applyAction(action, true);
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    if (isEditableTarget(event.target)) return;
    const action = actionForCode(event.code);
    if (!action) return;
    event.preventDefault();
    this.applyAction(action, false);
  };

  private applyAction(action: GameAction, isDown: boolean): void {
    if (isDown && !this.down[action]) this.pressed.add(action);
    this.down[action] = isDown;
  }
}
