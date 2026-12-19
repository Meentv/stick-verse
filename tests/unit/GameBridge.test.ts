import { describe, expect, it, vi } from 'vitest';
import { GameBridge } from '../../src/game/core/GameBridge';

describe('GameBridge', () => {
  it('publishes immutable runtime snapshots to React subscribers', () => {
    const bridge = new GameBridge();
    const listener = vi.fn();
    const unsubscribe = bridge.subscribe(listener);
    const before = bridge.getSnapshot();

    bridge.updatePlayer({ x: 120, y: 400, grounded: true });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(bridge.getSnapshot()).not.toBe(before);
    expect(bridge.getSnapshot().player).toEqual({ x: 120, y: 400, grounded: true });
    expect(before.player.x).toBe(0);

    unsubscribe();
    bridge.update({ message: 'Ready' });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
