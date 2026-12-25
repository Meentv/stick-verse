export const GAME_ACTIONS_3D = ['forward', 'back', 'left', 'right', 'jump', 'attack', 'heavy', 'dodge', 'block', 'pulse', 'interact'] as const;
export type GameAction3D = (typeof GAME_ACTIONS_3D)[number];

const KEY_MAP: Record<string, GameAction3D> = {
  KeyW: 'forward', ArrowUp: 'forward',
  KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
  Space: 'jump',
  KeyJ: 'attack',
  KeyK: 'heavy',
  ShiftLeft: 'dodge', ShiftRight: 'dodge',
  KeyB: 'block',
  KeyQ: 'pulse',
  KeyE: 'interact',
};

export class InputController3D {
  private readonly held = new Set<GameAction3D>();
  private readonly pressed = new Set<GameAction3D>();
  private readonly virtual = new Set<GameAction3D>();
  private pointerStart: { x: number; y: number; id: number } | null = null;
  private enabled = true;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onPause: () => void,
    private readonly onGesture: () => void = () => undefined,
  ) {
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp, { passive: false });
    window.addEventListener('blur', this.releaseAll);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerCancel);
    canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    this.onGesture();
    if (event.code === 'Escape') {
      event.preventDefault();
      if (!event.repeat) this.onPause();
      return;
    }
    const action = KEY_MAP[event.code];
    if (!action || !this.enabled) return;
    event.preventDefault();
    if (!event.repeat && !this.held.has(action)) this.pressed.add(action);
    this.held.add(action);
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    const action = KEY_MAP[event.code];
    if (!action) return;
    event.preventDefault();
    this.held.delete(action);
  };

  private onPointerDown = (event: PointerEvent): void => {
    this.onGesture();
    if (event.button === 2) {
      this.setVirtual('block', true);
      return;
    }
    if (event.button === 0) this.pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  };

  private onPointerUp = (event: PointerEvent): void => {
    if (event.button === 2) {
      this.setVirtual('block', false);
      return;
    }
    const start = this.pointerStart;
    this.pointerStart = null;
    if (!start || start.id !== event.pointerId || !this.enabled) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) this.press('attack');
  };

  private onPointerCancel = (): void => {
    this.pointerStart = null;
    this.setVirtual('block', false);
  };

  private onContextMenu = (event: MouseEvent): void => event.preventDefault();

  private releaseAll = (): void => {
    this.held.clear();
    this.virtual.clear();
    this.pressed.clear();
    this.pointerStart = null;
  };

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.releaseAll();
  }

  setVirtual(action: GameAction3D, down: boolean): void {
    if (!this.enabled && down) return;
    if (down) this.onGesture();
    if (down) {
      if (!this.virtual.has(action) && !this.held.has(action)) this.pressed.add(action);
      this.virtual.add(action);
    } else {
      this.virtual.delete(action);
    }
  }

  press(action: GameAction3D): void {
    if (this.enabled) this.pressed.add(action);
  }

  isDown(action: GameAction3D): boolean {
    return this.enabled && (this.held.has(action) || this.virtual.has(action));
  }

  consume(action: GameAction3D): boolean {
    if (!this.enabled || !this.pressed.has(action)) return false;
    this.pressed.delete(action);
    return true;
  }

  endStep(): void {
    this.pressed.clear();
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.releaseAll);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerCancel);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
    this.releaseAll();
  }
}
