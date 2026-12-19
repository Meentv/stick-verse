import { describe, expect, it } from 'vitest';
import { findNearestInteraction } from '../../src/game/world/InteractionSystem';

describe('findNearestInteraction', () => {
  const targets = [
    { id: 'far', kind: 'npc' as const, label: 'Far', x: 500, y: 400 },
    { id: 'near', kind: 'npc' as const, label: 'Near', x: 120, y: 410 },
  ];

  it('selects the nearest target inside the interaction radius', () => {
    expect(findNearestInteraction(100, 400, targets)?.id).toBe('near');
    expect(findNearestInteraction(1000, 400, targets)).toBeNull();
  });

  it('supports different interaction radii', () => {
    expect(findNearestInteraction(195, 400, [{ ...targets[0]!, x: 170, radius: 20 }])).toBeNull();
    expect(findNearestInteraction(185, 400, [{ ...targets[0]!, x: 170, radius: 20 }])).not.toBeNull();
  });
});
