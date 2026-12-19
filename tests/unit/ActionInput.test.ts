import { describe, expect, it } from 'vitest';
import { actionForCode, createInputState, withAction } from '../../src/game/input/ActionInput';

describe('ActionInput mappings', () => {
  it('maps keyboard codes to actions rather than gameplay key checks', () => {
    expect(actionForCode('KeyA')).toBe('left');
    expect(actionForCode('ArrowRight')).toBe('right');
    expect(actionForCode('Space')).toBe('jump');
    expect(actionForCode('KeyJ')).toBe('attack');
    expect(actionForCode('NotAKey')).toBeUndefined();
  });

  it('updates immutable action state without changing unrelated actions', () => {
    const initial = createInputState();
    const moving = withAction(initial, 'right', true);
    expect(moving.right).toBe(true);
    expect(moving.left).toBe(false);
    expect(initial.right).toBe(false);
    expect(withAction(moving, 'right', true)).toBe(moving);
  });

  it('supports every action needed by the control roadmap', () => {
    const state = createInputState();
    expect(Object.keys(state)).toEqual([
      'left', 'right', 'up', 'down', 'jump', 'attack', 'heavy',
      'dodge', 'block', 'interact', 'ability', 'domain', 'menu',
    ]);
  });
});
