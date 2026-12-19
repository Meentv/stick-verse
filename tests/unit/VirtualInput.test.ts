import { describe, expect, it, vi } from 'vitest';
import { ActionInput } from '../../src/game/input/ActionInput';

function fakeWindow() {
  const listeners = new Map<string, Set<(event: KeyboardEvent) => void>>();
  const target = {
    addEventListener: vi.fn((name: string, listener: (event: KeyboardEvent) => void) => {
      const entries = listeners.get(name) ?? new Set();
      entries.add(listener);
      listeners.set(name, entries);
    }),
    removeEventListener: vi.fn((name: string, listener: (event: KeyboardEvent) => void) => {
      listeners.get(name)?.delete(listener);
    }),
  };
  return { target: target as unknown as Window, listeners };
}

describe('ActionInput runtime', () => {
  it('retains a quick virtual jump press until the game consumes it', () => {
    const { target } = fakeWindow();
    const input = new ActionInput(target);
    input.setVirtual('jump', true);
    input.setVirtual('jump', false);
    expect(input.consumePress('jump')).toBe(true);
    expect(input.consumePress('jump')).toBe(false);
  });

  it('detaches listeners and resets held controls', () => {
    const { target, listeners } = fakeWindow();
    const input = new ActionInput(target);
    input.attach();
    input.setVirtual('right', true);
    expect(input.isDown('right')).toBe(true);
    input.detach();
    expect(input.isDown('right')).toBe(false);
    expect(listeners.get('keydown')?.size).toBe(0);
    expect(listeners.get('keyup')?.size).toBe(0);
  });
});
