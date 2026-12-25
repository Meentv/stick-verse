import { describe, expect, it } from 'vitest';
import { createGroundTextureData, GROUND_TEXTURE_SIZE } from '../../src/game3d/world/groundTexture';

describe('Havenwood ground texture', () => {
  it('creates a complete opaque RGBA texture with restrained grayscale variation', () => {
    const data = createGroundTextureData();
    expect(data).toHaveLength(GROUND_TEXTURE_SIZE * GROUND_TEXTURE_SIZE * 4);
    const values = new Set<number>();
    for (let offset = 0; offset < data.length; offset += 4) {
      const value = data[offset];
      if (value === undefined) throw new Error('Incomplete RGBA pixel.');
      expect(value).toBe(data[offset + 1]);
      expect(data[offset + 1]).toBe(data[offset + 2]);
      expect(value).toBeGreaterThanOrEqual(228);
      expect(value).toBeLessThanOrEqual(255);
      expect(data[offset + 3]).toBe(255);
      values.add(value);
    }
    expect(values.size).toBeGreaterThan(8);
    expect(Math.min(...values)).toBeGreaterThanOrEqual(228);
    expect(Math.max(...values)).toBeLessThanOrEqual(255);
  });

  it('is deterministic for a seed and changes when the seed changes', () => {
    const first = createGroundTextureData(32, 0x1234);
    const repeated = createGroundTextureData(32, 0x1234);
    const different = createGroundTextureData(32, 0x5678);
    expect(repeated).toEqual(first);
    expect(different).not.toEqual(first);
  });

  it('rejects invalid texture sizes', () => {
    expect(() => createGroundTextureData(0)).toThrow(RangeError);
    expect(() => createGroundTextureData(2.5)).toThrow(RangeError);
  });
});
